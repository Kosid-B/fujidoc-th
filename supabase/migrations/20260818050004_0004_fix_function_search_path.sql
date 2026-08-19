-- =====================================================================
-- FujiDoc-TH-System · migration 0004_fix_function_search_path
-- แก้ Supabase Security Advisor: "Function Search Path Mutable"
--
-- ปัญหา:
--   ฟังก์ชันที่ไม่ตรึง search_path จะใช้ search_path ของ "คนที่เรียก" ตอนรัน
--   ถ้าฟังก์ชันนั้นเป็น SECURITY DEFINER (รันด้วยสิทธิ์เจ้าของ = สิทธิ์สูง)
--   ผู้ใช้ที่สร้าง object ได้ สามารถสร้างตาราง/ฟังก์ชันชื่อซ้ำ ดันขึ้นหน้า search_path
--   แล้วทำให้โค้ดของตัวเองถูกรันด้วยสิทธิ์ของเจ้าของฟังก์ชัน
--
-- พิสูจน์แล้วบน PostgreSQL 16 (ฟังก์ชัน SECURITY DEFINER ที่เขียน insert แบบไม่ระบุ schema):
--   ก่อนแก้ : บันทึกลง atk.audit_log ของผู้โจมตี — ตารางจริงได้ 0 แถว
--   หลังแก้ : บันทึกลง public.audit_log ตัวจริง ✅
--
-- ⚠️ อ่านก่อนรัน:
--   การตรึง search_path เปลี่ยนพฤติกรรมของฟังก์ชันที่มีอยู่ ถ้าฟังก์ชันเดิมเรียก
--   object ที่อยู่นอก public โดยไม่ระบุ schema มันจะพังทันที
--   ไฟล์นี้จึงใส่ schema 'extensions' ไว้ด้วย (Supabase เก็บ pgcrypto/uuid-ossp/pg_trgm ที่นั่น)
--   → หลังรัน ต้องทดสอบงานเอกสารจริง 1 รอบ (สร้าง/แก้/อนุมัติ/ดู audit log)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. แก้ฟังก์ชันของ EMS ที่ตกหล่นจาก migration 0001
--    (helper 3 ตัวตั้งไว้แล้ว แต่ trigger function ลืม)
--    pg_temp ต้องอยู่ "ท้ายสุด" เสมอ — ไม่งั้น PostgreSQL ค้น temp schema ก่อน
--    ⇒ ผู้ใช้สร้าง temp table ชื่อซ้ำมาแย่งได้
-- ---------------------------------------------------------------------
alter function ems_touch_updated_at() set search_path = public, pg_temp;
alter function ems_is_member()        set search_path = public, pg_temp;
alter function ems_can_write()        set search_path = public, pg_temp;
alter function ems_is_admin()         set search_path = public, pg_temp;

-- ---------------------------------------------------------------------
-- 2. แก้ prevent_audit_mutation ของ FujiDoc ที่ Advisor ฟ้อง
--    ห่อด้วย IF EXISTS + วนทุก overload (ฟังก์ชันชื่อเดียวกันอาจมีหลาย signature)
-- ---------------------------------------------------------------------
do $$
declare f record; n int := 0;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
    where ns.nspname = 'public' and p.proname = 'prevent_audit_mutation'
  loop
    execute format('alter function %s set search_path = public, pg_temp', f.sig);
    n := n + 1;
  end loop;
  if n = 0 then
    raise notice 'ไม่พบ prevent_audit_mutation — ข้าม (ยังไม่ได้ apply schema ของ FujiDoc?)';
  else
    raise notice 'แก้ prevent_audit_mutation แล้ว % ตัว', n;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 3. กวาดทุกฟังก์ชันใน public ที่ยังไม่ได้ตั้ง search_path
--
--    ⚠️ ต้องข้าม 3 กลุ่ม ไม่งั้นได้ ERROR 42501 "must be owner of function ..."
--      (ก) ฟังก์ชันที่ติดตั้งมากับ extension — เช่น citext ลง texticlike ไว้ใน public
--          เจ้าของคือ superuser ของแพลตฟอร์ม เราแก้ไม่ได้ และไม่ใช่ความรับผิดชอบเรา
--      (ข) ฟังก์ชันที่เราไม่ได้เป็นเจ้าของด้วยเหตุอื่น
--      (ค) ฟังก์ชันภาษา c / internal — ตั้ง search_path ไม่มีความหมาย
--          (บทเรียน: ตัวกรอง "ไม่ใช่ภาษา c" อย่างเดียวไม่พอ — texticlike เป็นภาษา 'internal')
-- ---------------------------------------------------------------------
do $$
declare
  f record;
  path_expr text;
  n_def int := 0;
  n_inv int := 0;
  n_skip int := 0;
begin
  select case when exists (select 1 from pg_namespace where nspname = 'extensions')
              then 'public, extensions, pg_temp'
              else 'public, pg_temp' end
    into path_expr;

  select count(*) into n_skip
  from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
  where ns.nspname = 'public' and p.proconfig is null
    and exists (select 1 from pg_depend d
                where d.objid = p.oid and d.classid = 'pg_proc'::regclass and d.deptype = 'e');

  for f in
    select p.oid::regprocedure as sig, p.prosecdef
    from pg_proc p
    join pg_namespace ns on ns.oid = p.pronamespace
    join pg_language l on l.oid = p.prolang
    where ns.nspname = 'public'
      and p.prokind in ('f','p')
      and p.proconfig is null
      and l.lanname not in ('c', 'internal')
      and not exists (select 1 from pg_depend d
                      where d.objid = p.oid and d.classid = 'pg_proc'::regclass and d.deptype = 'e')
      and pg_has_role(current_user, p.proowner, 'USAGE')
    order by p.prosecdef desc
  loop
    execute format('alter function %s set search_path = %s', f.sig, path_expr);
    if f.prosecdef then n_def := n_def + 1; else n_inv := n_inv + 1; end if;
  end loop;

  raise notice 'ตรึง search_path = % · SECURITY DEFINER % ตัว · invoker % ตัว · ข้ามฟังก์ชันของ extension % ตัว',
               path_expr, n_def, n_inv, n_skip;
end $$;

-- ---------------------------------------------------------------------
-- 4. 🔒 กลไกกันพลาดซ้ำ — รวมทั้ง view และ function ไว้ที่เดียว
--    ต้องคืน 0 แถวเสมอ · เอาไปวางใน CI ก่อน deploy:
--        select count(*) from ems_security_check;   -- ต้องได้ 0
-- ---------------------------------------------------------------------
drop view if exists ems_insecure_views;

create or replace view ems_security_check
with (security_invoker = true) as
-- (ก) view ที่ยัง bypass RLS
select
  'view'::text        as object_type,
  c.relname::text     as object_name,
  pg_get_userbyid(c.relowner)::text as owner,
  'ไม่ได้ตั้ง security_invoker = true → มองข้าม RLS ของตารางข้างใต้'::text as problem
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'v'
  and c.relname <> 'ems_security_check'
  and coalesce((select option_value from pg_options_to_table(c.reloptions)
                where option_name = 'security_invoker'), 'false') <> 'true'
  and not exists (select 1 from pg_depend d
                  where d.objid = c.oid and d.classid = 'pg_class'::regclass and d.deptype = 'e')

union all
-- (ข) ฟังก์ชันที่ยังไม่ตรึง search_path
select
  case when p.prosecdef then 'function (SECURITY DEFINER)' else 'function' end,
  p.oid::regprocedure::text,
  pg_get_userbyid(p.proowner)::text,
  case when p.prosecdef
       then 'ไม่ได้ตรึง search_path + รันด้วยสิทธิ์เจ้าของ → ถูกยึดสิทธิ์ได้'
       else 'ไม่ได้ตรึง search_path' end
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prokind in ('f','p')
  and p.prolang in (select oid from pg_language where lanname not in ('c','internal'))
  -- ข้ามฟังก์ชันของ extension (เช่น citext) — เราแก้ไม่ได้ ไม่ควรค้างเป็นปัญหาตลอดไป
  and not exists (select 1 from pg_depend d
                  where d.objid = p.oid and d.classid = 'pg_proc'::regclass and d.deptype = 'e')
  and (p.proconfig is null
       or not exists (select 1 from unnest(p.proconfig) cfg where cfg like 'search\_path=%'))

union all
-- (ค) ตารางใน public ที่ยังไม่เปิด RLS
select
  'table', c.relname::text, pg_get_userbyid(c.relowner)::text,
  'ยังไม่เปิด Row Level Security → ใครยิง REST API มาก็อ่านได้'
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
  and not exists (select 1 from pg_depend d
                  where d.objid = c.oid and d.classid = 'pg_class'::regclass and d.deptype = 'e');

comment on view ems_security_check is
  'กลไกกันพลาด: ต้องคืน 0 แถวเสมอ · ตรวจ 3 อย่าง — view bypass RLS · function ไม่ตรึง search_path · ตารางไม่เปิด RLS';

do $$
begin
  execute 'revoke all on ems_security_check from anon';
exception when undefined_object then null;
end $$;
