-- =====================================================================
-- 0016 — เงื่อนไข "ตั้งผู้ดูแลคนแรก" ที่ทนต่อบัญชีตกค้าง
--
-- ของเดิมกำหนดว่าทั้งระบบต้องมีผู้ใช้อยู่คนเดียว ซึ่งพังทันทีที่มีบัญชีใดก็ตาม
-- เคยถูกสร้างขึ้นมาก่อน — และบัญชีแบบนั้นลบทิ้งไม่ได้ด้วย เพราะมันทิ้งร่องรอยไว้ใน
-- audit_events ซึ่งออกแบบให้เขียนได้อย่างเดียว (ถ้าลบได้ก็ไม่ใช่ร่องรอยตรวจสอบอีกต่อไป)
--
-- เงื่อนไขใหม่: ยังไม่มีสมาชิกสักคน และอีเมลของผู้เรียกต้องอยู่ในโดเมนของบริษัท
-- โดเมนเก็บใน system_settings.config เพื่อให้เปลี่ยนได้โดยไม่ต้องแก้โค้ด
-- กันกรณีเปิดให้สมัครเองแล้วมีคนนอกชิงกดปุ่มก่อนเจ้าของระบบ
-- =====================================================================

update public.system_settings
   set config = coalesce(config, '{}'::jsonb) || jsonb_build_object('bootstrap_email_domain', 'fujita-rashi.co.th')
 where config -> 'bootstrap_email_domain' is null;

create or replace function public.ems_bootstrap_admin()
returns uuid
language plpgsql
security definer
set search_path = public, ems_private, pg_temp
as $fn$
declare
  v_uid    uuid := auth.uid();
  v_email  text;
  v_name   text;
  v_domain text;
  n_member int;
begin
  if v_uid is null then
    raise exception 'ต้องเข้าสู่ระบบก่อน';
  end if;

  select count(*) into n_member from public.ems_member;
  if n_member > 0 then
    raise exception 'มีสมาชิกในระบบแล้ว % คน — ให้ผู้ดูแลเดิมเพิ่มสมาชิกผ่าน ems_grant_membership()', n_member;
  end if;

  select u.email::text, u.full_name_th into v_email, v_name
  from public.users u where u.id = v_uid;

  select s.config ->> 'bootstrap_email_domain' into v_domain
  from public.system_settings s limit 1;

  if v_domain is null or v_domain = '' then
    raise exception 'ยังไม่ได้ตั้งโดเมนอีเมลของบริษัทใน system_settings.config → bootstrap_email_domain';
  end if;

  if v_email is null or lower(split_part(v_email, '@', 2)) <> lower(v_domain) then
    raise exception 'ตั้งผู้ดูแลคนแรกได้เฉพาะอีเมลในโดเมน @% เท่านั้น', v_domain;
  end if;

  insert into public.ems_member (user_id, full_name, role, active)
  values (v_uid, coalesce(v_name, 'ผู้ดูแลระบบ'), 'admin', true);

  return v_uid;
end $fn$;

comment on function public.ems_bootstrap_admin is
  'ตั้งผู้ดูแลคนแรก · ทำได้เมื่อยังไม่มีสมาชิกเลย และอีเมลอยู่ในโดเมนของบริษัท';

-- ให้ service-role เรียกข้อมูลสาธิตได้โดยไม่ต้องสร้างบัญชีพนักงานปลอมขึ้นมาก่อน
-- (auth.uid() เป็น null เฉพาะตอนที่ไม่ได้เรียกในนามผู้ใช้ปลายทาง — anon ถูก revoke ไปแล้ว)
create or replace function public.ems_demo_seed_allowed()
returns boolean
language sql
stable
security definer
set search_path = public, ems_private, pg_temp
as $$ select auth.uid() is null or ems_private.ems_is_admin(); $$;

revoke all on function public.ems_demo_seed_allowed() from public, anon;
grant execute on function public.ems_demo_seed_allowed() to authenticated;

do $$
declare src text;
begin
  foreach src in array array['ems_demo_seed','ems_demo_purge'] loop
    execute replace(
      pg_get_functiondef((src || '()')::regprocedure),
      'if not ems_private.ems_is_admin() then',
      'if not public.ems_demo_seed_allowed() then');
  end loop;
end $$;
