-- 0005_harden_ems_helpers_and_anon_grants
-- (1) ย้าย helper ของ EMS ออกจาก schema public
--     Advisor ฟ้องว่า ems_is_member/ems_can_write/ems_is_admin เรียกได้ผ่าน /rest/v1/rpc/...
--     ⚠️ วิธีที่ Advisor แนะนำ (revoke EXECUTE) ใช้ไม่ได้ — ทดสอบแล้ว: RLS policy ต้องใช้
--        สิทธิ์ EXECUTE ของคนที่ query ⇒ revoke แล้วแอปอ่านอะไรไม่ได้เลย
--     วิธีที่ถูก: ย้ายไป schema ที่ PostgREST ไม่เปิด · policy ตามไปเองเพราะผูกด้วย OID
-- (2) ตัดสิทธิ์ anon ออกจากทุกตารางใน public (ตรวจพบว่า anon มีสิทธิ์เต็มทุกตาราง)
create schema if not exists ems_private;

do $$
declare f text;
begin
  foreach f in array array['ems_is_member','ems_can_write','ems_is_admin'] loop
    if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname = f) then
      execute format('alter function public.%I() set schema ems_private', f);
    end if;
  end loop;
end $$;

grant usage on schema ems_private to authenticated;
revoke all on schema ems_private from anon, public;

alter function ems_private.ems_is_member() set search_path = public, ems_private, pg_temp;
alter function ems_private.ems_can_write() set search_path = public, ems_private, pg_temp;
alter function ems_private.ems_is_admin()  set search_path = public, ems_private, pg_temp;

revoke all on all tables    in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke all on all functions in schema public from anon;
alter default privileges in schema public revoke all on tables    from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke all on functions from anon;
