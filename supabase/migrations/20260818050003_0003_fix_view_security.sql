-- =====================================================================
-- FujiDoc-TH-System · migration 0003_fix_view_security
-- แก้ Supabase Security Advisor: "Security Definer View"
--
-- ปัญหา:
--   ใน PostgreSQL view จะทำงานด้วยสิทธิ์ของ "เจ้าของ view" ไม่ใช่ "คนที่ query"
--   view ที่สร้างโดย postgres/supabase_admin จึงมองข้าม RLS ของตารางข้างใต้ทั้งหมด
--   ⇒ ใครก็ตามที่ยิง REST API ของ Supabase มาที่ view นี้ได้ จะเห็นข้อมูลทั้งตาราง
--     แม้ RLS จะบล็อกเขาไว้ตอนอ่านตารางตรง ๆ ก็ตาม
--
-- วิธีแก้: PostgreSQL 15+ มีตัวเลือก security_invoker
--   ตั้งเป็น true แล้ว view จะตรวจสิทธิ์ + RLS ด้วยตัวตนของ "คน query" แทน
--
-- พิสูจน์แล้วบน PostgreSQL 16:
--   ก่อนแก้ : role ที่ RLS บล็อก (อ่านตารางได้ 0 แถว) กลับอ่าน view ได้ 26 แถว
--   หลังแก้ : อ่าน view ได้ 0 แถว เท่ากับตาราง
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. แก้ view ของระบบ EMS (จาก migration 0001 และ 0002)
-- ---------------------------------------------------------------------
alter view ems_di_coverage         set (security_invoker = true);
alter view ems_gap_alert           set (security_invoker = true);
alter view ems_department_tree     set (security_invoker = true);
alter view ems_dept_without_aspect set (security_invoker = true);

-- ---------------------------------------------------------------------
-- 2. แก้ view ของ FujiDoc เดิมที่ Security Advisor ฟ้อง
--    ⚠️ ถ้าชื่อ view ไม่ตรง ให้ดูรายการที่ยังค้างจากข้อ 4 ด้านล่าง
-- ---------------------------------------------------------------------
do $$
begin
  if exists (
    select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = 'v_documents_overdue_review' and c.relkind = 'v'
  ) then
    execute 'alter view public.v_documents_overdue_review set (security_invoker = true)';
    raise notice 'แก้ v_documents_overdue_review แล้ว';
  else
    raise notice 'ไม่พบ v_documents_overdue_review ใน schema public — ข้าม';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 3. กวาดทุก view ที่เหลือใน public ให้เป็น security_invoker ทั้งหมด
--    ⚠️ ต้องข้าม view ที่เป็นของ extension (เช่น postgis/citext) และตัวที่เราไม่ได้เป็นเจ้าของ
--       ไม่งั้นจะได้ ERROR 42501 "must be owner of ..."
-- ---------------------------------------------------------------------
do $$
declare v record; n int := 0;
begin
  for v in
    select c.relname
    from pg_class c join pg_namespace n2 on n2.oid = c.relnamespace
    where n2.nspname = 'public' and c.relkind = 'v'
      and coalesce((select option_value from pg_options_to_table(c.reloptions)
                    where option_name = 'security_invoker'), 'false') <> 'true'
      -- ข้าม object ที่ติดตั้งมากับ extension (เราแก้ไม่ได้ และไม่ใช่ของเรา)
      and not exists (select 1 from pg_depend d
                      where d.objid = c.oid and d.classid = 'pg_class'::regclass and d.deptype = 'e')
      -- ข้ามตัวที่เราไม่ได้เป็นเจ้าของ
      and pg_has_role(current_user, c.relowner, 'USAGE')
  loop
    execute format('alter view public.%I set (security_invoker = true)', v.relname);
    n := n + 1;
  end loop;
  raise notice 'ตั้ง security_invoker เพิ่มอีก % view', n;
end $$;

-- ---------------------------------------------------------------------
-- 4. 🔒 กลไกกันพลาดซ้ำ — view ตรวจสอบตัวเอง
--    ต้องคืน 0 แถวเสมอ ถ้ามีแถว = มีคนสร้าง view ใหม่โดยลืมตั้ง security_invoker
--    เอาไปใส่ใน CI / รันก่อน deploy ได้: select count(*) from ems_insecure_views;
-- ---------------------------------------------------------------------
create or replace view ems_insecure_views
with (security_invoker = true) as
select
  c.relname as view_name,
  pg_get_userbyid(c.relowner) as owner,
  'view นี้ยังไม่ได้ตั้ง security_invoker = true → มองข้าม RLS ของตารางข้างใต้' as problem
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'v'
  and c.relname <> 'ems_insecure_views'
  and coalesce((select option_value from pg_options_to_table(c.reloptions)
                where option_name = 'security_invoker'), 'false') <> 'true';

comment on view ems_insecure_views is
  'กลไกกันพลาด: ต้องคืน 0 แถวเสมอ · ถ้ามีแถว = มี view ที่ bypass RLS อยู่ในระบบ';

-- ---------------------------------------------------------------------
-- 5. ตัด anon ออกจาก view ทั้งหมด (กันชั้นที่สอง)
--    ระบบนี้ใช้ภายในบริษัท ไม่มีหน้าสาธารณะ → ผู้ใช้ที่ยังไม่ล็อกอินไม่ควรอ่านอะไรได้เลย
-- ---------------------------------------------------------------------
do $$
declare v record;
begin
  for v in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind = 'v'
             and not exists (select 1 from pg_depend d
                             where d.objid = c.oid and d.classid = 'pg_class'::regclass and d.deptype = 'e')
             and pg_has_role(current_user, c.relowner, 'USAGE')
  loop
    execute format('revoke all on public.%I from anon', v.relname);
  end loop;
exception when undefined_object then
  raise notice 'ไม่มี role anon (ไม่ได้รันบน Supabase) — ข้าม';
end $$;

-- ---------------------------------------------------------------------
-- 6. ปิดช่องรั่วชั้นที่สอง: view ที่สร้างจาก EXISTS/NOT EXISTS
--
--    ⚠️ security_invoker อย่างเดียวกันไม่ได้ เพราะ ems_gap_alert ไม่ได้ "ดึงแถว" ออกมา
--    แต่ตอบว่า "มี/ไม่มี" — พอ RLS บล็อกจนมองไม่เห็นอะไรเลย ทุกเงื่อนไข NOT EXISTS
--    จะกลายเป็นจริงหมด ⇒ คนนอกยิง API มาก็ยังได้ข้อความกลับไป (และคนในที่ RLS
--    จำกัดบางส่วนจะเห็น alert ที่ผิดความจริงด้วย)
--
--    แก้ด้วยการใส่ยาม ems_is_member() ครอบทั้ง view
-- ---------------------------------------------------------------------
create or replace view ems_gap_alert
with (security_invoker = true) as
select g.clause_no, g.issue
from (
    select '4.1' as clause_no, 'ยังไม่ได้ระบุสภาวะแวดล้อม (climate change / biodiversity / ecosystem) ตามที่ฉบับ 2026 บังคับ' as issue
    where not exists (select 1 from ems_context_issue where is_env_condition)
  union all
    select '4.3', 'ขอบเขต EMS ยังไม่มีฉบับปัจจุบัน'
    where not exists (select 1 from ems_scope where is_current)
  union all
    select '4.3', 'ขอบเขต EMS ยังไม่ได้เผยแพร่ให้ผู้มีส่วนได้ส่วนเสียเข้าถึง'
    where exists (select 1 from ems_scope where is_current and (public_url is null or public_url = ''))
  union all
    select '5.2', 'นโยบายสิ่งแวดล้อมยังไม่ครบพันธะบังคับ 3 ข้อ'
    where exists (select 1 from ems_policy where is_current
                  and not (commit_protect_env and commit_obligations and commit_improvement))
  union all
    select '5.3', 'ยังไม่ได้มอบหมายผู้รับผิดชอบตามข้อ 5.3 a) หรือ b)'
    where not exists (select 1 from ems_role_assignment where is_conformity_owner)
       or not exists (select 1 from ems_role_assignment where is_reporting_owner)
  union all
    select '6.1.2', 'มีลักษณะปัญหาที่ยังไม่ได้ตัดสินนัยสำคัญ'
    where exists (select 1 from ems_aspect where significance = 'pending')
  union all
    select '6.1.2', 'ยังไม่ได้ระบุสถานการณ์ฉุกเฉินในทะเบียนลักษณะปัญหา'
    where not exists (select 1 from ems_aspect where condition = 'emergency')
  union all
    select '6.2.2', 'มีวัตถุประสงค์ที่ยังไม่ผูกตัวชี้วัด'
    where exists (select 1 from ems_objective where indicator_id is null)
  union all
    select '8.2', 'มีสถานการณ์ฉุกเฉินที่ยังไม่เคยซ้อมแผน'
    where exists (select 1 from ems_emergency_scenario s
                  where not exists (select 1 from ems_emergency_event e where e.scenario_id = s.id))
  union all
    select '9.1.1', 'มีเครื่องมือวัดที่เลยกำหนดสอบเทียบ'
    where exists (select 1 from ems_measuring_equipment where active and calibration_due < current_date)
  union all
    select '10.2', 'มีการแก้ไขที่ยังไม่ได้ทบทวนประสิทธิผล'
    where exists (select 1 from ems_corrective_action where completed_at is not null and reviewed_at is null)
) g
where ems_is_member();   -- ⬅️ ยาม: ไม่ใช่สมาชิก = ไม่ได้อะไรกลับไปเลย

comment on view ems_gap_alert is
  '9.x ช่องว่างที่ผู้ตรวจจะเจอ — คำนวณสดจากข้อมูลจริง · gate ด้วย ems_is_member()';

do $$
begin
  execute 'revoke all on ems_gap_alert from anon';
exception when undefined_object then null;
end $$;
