-- =====================================================================
-- 0014 — ย้ายระบบผู้ใช้มาที่ Supabase Auth (ทางเลือก ก) + เปิด RLS ให้ตารางระบบเดิม
--
-- ปัญหาที่แก้ 2 เรื่อง:
--
-- 1) ระบบผู้ใช้ซ้อนกันอยู่ 2 ชุด
--    public.users มี password_hash ของตัวเองและไม่ผูกกับ auth.users
--    แต่ ems_member ผูกกับ auth.users ⇒ ถ้า login ด้วยระบบเดิม auth.uid() = null
--    แล้ว RLS ของ EMS จะไม่ให้ใครเข้าเลยแม้แต่คนเดียว
--
-- 2) ตารางระบบเดิม 29 ตาราง "เปิด RLS ไว้แต่ไม่มี policy สักข้อ"
--    ผลคือปฏิเสธทุก request ที่มาทาง API เงียบ ๆ — ไม่ error แต่ได้ 0 แถวเสมอ
--    หน้าจอจะแสดงว่า "ยังไม่มีข้อมูล" ทั้งที่ความจริงคือ "ไม่มีสิทธิ์"
--    (ตอนทำ migration ก่อนหน้าไม่เจอ เพราะ ems_security_check ตรวจแค่ว่า "เปิด RLS หรือยัง"
--     ไม่ได้ตรวจว่า "เปิดแล้วมี policy ไหม" — ส่วนท้ายของไฟล์นี้เติมการตรวจนั้นเข้าไป)
--
-- ปลอดภัยที่จะรันตอนนี้เพราะทั้ง public.users, auth.users, ems_member ยังว่างทั้งหมด
-- ไม่มีข้อมูลผู้ใช้ให้ย้าย
-- =====================================================================

-- ─────────────────────────────────────────────────────────────────────
-- ส่วนที่ 1 · public.users.id = auth.users.id
-- ─────────────────────────────────────────────────────────────────────
-- ตาราง 14 ตารางอ้าง public.users(id) อยู่แล้ว (documents.created_by ฯลฯ)
-- การทำให้ id ตัวเดียวกับ auth.users แปลว่าทุก FK เหล่านั้นชี้ไปที่ auth.uid() ทันที
-- โดยไม่ต้องแก้ตารางไหนเลย
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.users'::regclass and conname = 'users_id_fkey'
  ) then
    alter table public.users
      add constraint users_id_fkey foreign key (id) references auth.users(id) on delete cascade;
  end if;
end $$;

-- คอลัมน์รหัสผ่านของระบบเดิม — ตรวจแล้วว่าไม่มีฟังก์ชันไหนอ้างถึง
-- ต้องลบทิ้ง ไม่ใช่ปล่อยว่างไว้ เพราะคอลัมน์ที่ยังอยู่คือคำเชิญให้มีคนเขียนทางเข้าที่สอง
alter table public.users drop column if exists password_hash;
alter table public.users drop column if exists failed_logins;
alter table public.users drop column if exists locked_until;

comment on table public.users is
  'ข้อมูลผู้ใช้ฝั่งแอป · id = auth.users.id เสมอ · การยืนยันตัวตนทั้งหมดเป็นหน้าที่ของ Supabase Auth';

-- ─────────────────────────────────────────────────────────────────────
-- ส่วนที่ 2 · สมัคร/ถูกเชิญเข้า Supabase Auth แล้วได้แถวใน public.users อัตโนมัติ
-- ─────────────────────────────────────────────────────────────────────
-- จงใจ "ไม่" สร้าง ems_member ให้อัตโนมัติ
-- ถ้าสร้างให้ = ใครสมัครได้ก็เห็นข้อมูลสิ่งแวดล้อมทั้งบริษัท
-- การเป็นสมาชิกต้องถูกมอบให้ ไม่ใช่ได้มาเพราะสมัคร
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.users (id, email, full_name_th, status)
  values (
    new.id,
    new.email,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    'active'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- ─────────────────────────────────────────────────────────────────────
-- ส่วนที่ 3 · การมอบสิทธิ์สมาชิก
-- ─────────────────────────────────────────────────────────────────────
create or replace function public.ems_grant_membership(
  p_email      text,
  p_role       ems_member_role default 'staff',
  p_department text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, ems_private, pg_temp
as $$
declare
  v_uid  uuid;
  v_name text;
begin
  if not ems_private.ems_is_admin() then
    raise exception 'ต้องเป็นผู้ดูแลระบบ EMS (role admin หรือ emr) จึงจะเพิ่มสมาชิกได้';
  end if;

  select u.id, u.full_name_th into v_uid, v_name
  from public.users u where u.email = p_email::citext;

  if v_uid is null then
    raise exception 'ยังไม่มีผู้ใช้อีเมล % ในระบบ — ต้องเชิญเข้า Supabase Auth ก่อน', p_email;
  end if;

  insert into public.ems_member (user_id, full_name, department, role, active)
  values (v_uid, v_name, p_department, p_role, true)
  on conflict (user_id) do update
    set role = excluded.role,
        department = coalesce(excluded.department, ems_member.department),
        active = true;

  return v_uid;
end $$;

comment on function public.ems_grant_membership is
  'เพิ่ม/ปรับสิทธิ์สมาชิก EMS · เรียกได้เฉพาะผู้ดูแล (service-role เขียนลงตารางตรง ๆ ได้อยู่แล้ว)';

-- ผู้ดูแลคนแรก — ไก่กับไข่: ยังไม่มีใครเป็น admin จึงยังไม่มีใครแต่งตั้งใครได้
-- ปลดล็อกด้วยเงื่อนไขที่จริงได้ครั้งเดียวเท่านั้น:
--   ยังไม่มีสมาชิกสักคน  และ  ทั้งระบบมีผู้ใช้อยู่คนเดียวคือคนที่เรียก
create or replace function public.ems_bootstrap_admin()
returns uuid
language plpgsql
security definer
set search_path = public, ems_private, pg_temp
as $$
declare
  v_uid    uuid := auth.uid();
  v_name   text;
  n_member int;
  n_auth   int;
begin
  if v_uid is null then
    raise exception 'ต้องเข้าสู่ระบบก่อน';
  end if;

  select count(*) into n_member from public.ems_member;
  if n_member > 0 then
    raise exception 'มีสมาชิกในระบบแล้ว % คน — ให้ผู้ดูแลเดิมเพิ่มสมาชิกผ่าน ems_grant_membership()', n_member;
  end if;

  select count(*) into n_auth from auth.users;
  if n_auth <> 1 then
    raise exception 'ใช้ได้เฉพาะตอนที่ระบบมีผู้ใช้คนเดียว (ตอนนี้มี % คน) — ให้ผู้ดูแลเพิ่มสมาชิกด้วย service-role แทน', n_auth;
  end if;

  select u.full_name_th into v_name from public.users u where u.id = v_uid;

  insert into public.ems_member (user_id, full_name, role, active)
  values (v_uid, coalesce(v_name, 'ผู้ดูแลระบบ'), 'admin', true);

  return v_uid;
end $$;

comment on function public.ems_bootstrap_admin is
  'ตั้งผู้ดูแลคนแรก · ทำได้ครั้งเดียวตอนระบบยังไม่มีสมาชิกและมีผู้ใช้อยู่คนเดียว';

revoke all on function public.ems_grant_membership(text, ems_member_role, text) from public, anon;
revoke all on function public.ems_bootstrap_admin() from public, anon;
grant execute on function public.ems_grant_membership(text, ems_member_role, text) to authenticated;
grant execute on function public.ems_bootstrap_admin() to authenticated;

-- ─────────────────────────────────────────────────────────────────────
-- ส่วนที่ 4 · policy ให้ตารางระบบเดิม
-- ─────────────────────────────────────────────────────────────────────
-- แบ่ง 5 ชั้นตามลักษณะข้อมูล ไม่ได้ให้สิทธิ์เท่ากันหมด
do $$
declare
  t text;
  -- ข้อมูลตั้งต้น: ทุกคนที่เป็นสมาชิกอ่านได้ · แก้ได้เฉพาะผู้ดูแล
  reference_tables text[] := array[
    'sites','departments','positions','document_types','numbering_rules','iso_clauses',
    'processes','checklist_templates','checklist_items','approval_matrix_versions',
    'approval_matrix_rules','sla_policies','system_settings','distribution_rules'
  ];
  -- ข้อมูลที่ใช้ทำงานประจำวัน: สมาชิกอ่านได้ · เขียนได้เฉพาะระดับที่กำหนดใน ems_can_write()
  operational_tables text[] := array[
    'documents','document_revisions','document_clause_links','document_relations',
    'document_sequences','workflow_instances','workflow_tasks','checklist_results',
    'import_batches','kiosk_tokens','user_assignments'
  ];
begin
  foreach t in array reference_tables loop
    execute format('drop policy if exists %I on public.%I', t || '_read', t);
    execute format('drop policy if exists %I on public.%I', t || '_write', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (ems_private.ems_is_member())',
      t || '_read', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (ems_private.ems_is_admin()) with check (ems_private.ems_is_admin())',
      t || '_write', t);
  end loop;

  foreach t in array operational_tables loop
    execute format('drop policy if exists %I on public.%I', t || '_read', t);
    execute format('drop policy if exists %I on public.%I', t || '_write', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (ems_private.ems_is_member())',
      t || '_read', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (ems_private.ems_can_write()) with check (ems_private.ems_can_write())',
      t || '_write', t);
  end loop;
end $$;

-- ข้อมูลส่วนตัว: เห็นเฉพาะของตัวเอง ไม่ว่าจะเป็นผู้ดูแลหรือไม่
drop policy if exists notifications_own on public.notifications;
create policy notifications_own on public.notifications
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ทะเบียนผู้ใช้: สมาชิกเห็นรายชื่อกันได้ (ต้องรู้ว่าใครรับผิดชอบอะไร)
-- แต่แก้ได้เฉพาะแถวของตัวเอง — ยกเว้นผู้ดูแล
-- ไม่มี policy insert/delete โดยตั้งใจ: แถวเกิดจาก trigger ตอนสมัคร และหายไปพร้อม auth.users
drop policy if exists users_read on public.users;
drop policy if exists users_update_self on public.users;
create policy users_read on public.users
  for select to authenticated using (ems_private.ems_is_member());
create policy users_update_self on public.users
  for update to authenticated
  using (id = auth.uid() or ems_private.ems_is_admin())
  with check (id = auth.uid() or ems_private.ems_is_admin());

-- บันทึกร่องรอย: เขียนเพิ่มได้ อ่านได้เฉพาะผู้ดูแล
-- ไม่มี policy update/delete — ตรงกับ trigger ที่บังคับว่า audit_events แก้ไม่ได้
drop policy if exists audit_events_read on public.audit_events;
drop policy if exists audit_events_insert on public.audit_events;
create policy audit_events_read on public.audit_events
  for select to authenticated using (ems_private.ems_is_admin());
create policy audit_events_insert on public.audit_events
  for insert to authenticated with check (ems_private.ems_is_member());

drop policy if exists access_logs_read on public.access_logs;
drop policy if exists access_logs_insert on public.access_logs;
create policy access_logs_read on public.access_logs
  for select to authenticated using (ems_private.ems_is_admin());
create policy access_logs_insert on public.access_logs
  for insert to authenticated with check (ems_private.ems_is_member());

-- ─────────────────────────────────────────────────────────────────────
-- ส่วนที่ 5 · เติมการตรวจที่ขาดไปให้ ems_security_check
-- ─────────────────────────────────────────────────────────────────────
-- ของเดิมตรวจ 3 อย่าง: view ที่ไม่ได้ตั้ง security_invoker · function ที่ไม่ตรึง search_path
-- · ตารางที่ยังไม่เปิด RLS
-- ที่หลุดคือกรณี "เปิด RLS แล้วแต่ไม่มี policy" ซึ่งอันตรายกว่าเพราะไม่มีอาการ:
-- ไม่ error ไม่มี warning แค่คืน 0 แถวตลอดกาล
--
-- เงื่อนไขที่ใช้จับต้องแม่น ไม่งั้นจะเตือนผิด — "RLS เปิด + 0 policy" บางทีตั้งใจ
-- (ปิดตายแล้วเข้าผ่าน rpc เท่านั้น) จึงบวกเงื่อนไขว่า authenticated ยังมีสิทธิ์ SELECT อยู่ด้วย
-- สองอย่างนี้พร้อมกัน = ผิดเสมอ (ถ้าตั้งใจปิดตายต้อง revoke สิทธิ์ทิ้งไปแล้ว)
create or replace view public.ems_security_check
with (security_invoker = true) as
  select 'view'::text as object_type,
         c.relname::text as object_name,
         pg_get_userbyid(c.relowner)::text as owner,
         'ไม่ได้ตั้ง security_invoker = true → มองข้าม RLS ของตารางข้างใต้'::text as problem
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'v' and c.relname <> 'ems_security_check'
     and coalesce((select option_value from pg_options_to_table(c.reloptions)
                    where option_name = 'security_invoker'), 'false') <> 'true'
     and not exists (select 1 from pg_depend d
                      where d.objid = c.oid and d.classid = 'pg_class'::regclass::oid and d.deptype = 'e')

  union all
  select case when p.prosecdef then 'function (SECURITY DEFINER)' else 'function' end,
         p.oid::regprocedure::text,
         pg_get_userbyid(p.proowner)::text,
         case when p.prosecdef
              then 'ไม่ได้ตรึง search_path + รันด้วยสิทธิ์เจ้าของ → ถูกยึดสิทธิ์ได้'
              else 'ไม่ได้ตรึง search_path' end
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prokind in ('f','p')
     and p.prolang in (select oid from pg_language where lanname not in ('c','internal'))
     and not exists (select 1 from pg_depend d
                      where d.objid = p.oid and d.classid = 'pg_proc'::regclass::oid and d.deptype = 'e')
     and (p.proconfig is null
          or not exists (select 1 from unnest(p.proconfig) cfg where cfg like 'search\_path=%'))

  union all
  select 'table',
         c.relname::text,
         pg_get_userbyid(c.relowner)::text,
         'ยังไม่เปิด Row Level Security → ใครยิง REST API มาก็อ่านได้'
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
     and not exists (select 1 from pg_depend d
                      where d.objid = c.oid and d.classid = 'pg_class'::regclass::oid and d.deptype = 'e')

  union all
  select 'table',
         c.relname::text,
         pg_get_userbyid(c.relowner)::text,
         'เปิด RLS แล้วแต่ไม่มี policy สักข้อ ทั้งที่ยังให้สิทธิ์ authenticated อยู่ → คืน 0 แถวเงียบ ๆ'
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity
     and not exists (select 1 from pg_policy p where p.polrelid = c.oid)
     and has_table_privilege('authenticated', c.oid, 'SELECT')
     and not exists (select 1 from pg_depend d
                      where d.objid = c.oid and d.classid = 'pg_class'::regclass::oid and d.deptype = 'e');

comment on view public.ems_security_check is
  'ต้องคืน 0 แถวเสมอ · ตรวจ 4 อย่าง: view ข้าม RLS · function ไม่ตรึง search_path · ตารางไม่เปิด RLS · ตารางเปิด RLS แต่ไม่มี policy';
