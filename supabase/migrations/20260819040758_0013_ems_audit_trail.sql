-- 0013_ems_audit_trail
-- FujiDoc มี audit_events (append-only) + prevent_audit_mutation อยู่แล้ว แต่ไม่มีอะไรเขียนลงไป
-- ผู้ตรวจถามเสมอว่า "ใครแก้ ตอนไหน จากอะไรเป็นอะไร" — ทะเบียนที่แก้ได้โดยไม่ทิ้งร่องรอยตอบไม่ได้
-- ⚠️ audit_events เปิด RLS ไม่มี policy → ต้องเป็น SECURITY DEFINER และเก็บใน ems_private
--    เพื่อไม่ให้เรียกผ่าน REST API ได้
create or replace function ems_private.ems_audit()
returns trigger language plpgsql security definer
set search_path = public, ems_private, pg_temp
as $fn$
declare v_action audit_action; v_id text; v_changed jsonb; v_old jsonb; v_new jsonb;
begin
  if tg_op = 'INSERT' then
    v_action := 'create'; v_id := new.id::text; v_new := to_jsonb(new);
  elsif tg_op = 'UPDATE' then
    v_action := 'update'; v_id := new.id::text;
    v_old := to_jsonb(old); v_new := to_jsonb(new);
    select jsonb_object_agg(k, jsonb_build_object('from', v_old->k, 'to', v_new->k))
      into v_changed from jsonb_object_keys(v_new) k
     where v_old->k is distinct from v_new->k and k not in ('updated_at');
    if v_changed is null then return null; end if;   -- แตะแล้วไม่มีอะไรเปลี่ยน = ไม่บันทึก
  else
    v_action := 'disposition'; v_id := old.id::text; v_old := to_jsonb(old);
  end if;
  insert into audit_events (actor_user_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), v_action, tg_table_name, v_id,
    case tg_op when 'UPDATE' then jsonb_build_object('changed', v_changed)
               when 'INSERT' then jsonb_build_object('created', v_new - 'id')
               else jsonb_build_object('deleted', v_old - 'id') end);
  return null;
end $fn$;

-- ไม่ติดทุกตาราง — ตารางอ้างอิงอย่าง ems_clause แทบไม่เปลี่ยน
-- ถ้าบันทึกทุกอย่าง audit trail จะรกจนหาของจริงไม่เจอ
do $$
declare t text;
begin
  foreach t in array array[
    'ems_context_issue','ems_interested_party','ems_party_need','ems_scope','ems_policy',
    'ems_role_assignment','ems_significance_criteria','ems_aspect','ems_aspect_score',
    'ems_compliance_obligation','ems_risk_opportunity','ems_action','ems_indicator',
    'ems_objective','ems_change','ems_operational_control','ems_external_provider',
    'ems_emergency_scenario','ems_emergency_event','ems_measuring_equipment',
    'ems_monitoring_plan','ems_compliance_evaluation','ems_audit','ems_audit_finding',
    'ems_management_review','ems_nonconformity','ems_corrective_action',
    'ems_lca_study','ems_lca_stage_impact'
  ] loop
    execute format('drop trigger if exists trg_audit_%s on %I', t, t);
    execute format('create trigger trg_audit_%s after insert or update or delete on %I
                      for each row execute function ems_private.ems_audit()', t, t);
  end loop;
end $$;

create or replace view ems_audit_trail
with (security_invoker = true) as
select a.occurred_at, a.action::text as action, a.entity_type, a.entity_id,
  coalesce(u.full_name_th, u.full_name_en, '(ระบบ)') as actor,
  case a.action
    when 'create' then 'สร้างใหม่'
    when 'update' then (select string_agg(k, ', ') from jsonb_object_keys(a.metadata->'changed') k)
    when 'disposition' then 'ลบออกจากทะเบียน'
    else a.action::text end as summary_th,
  a.metadata
from audit_events a
left join users u on u.id = a.actor_user_id
where a.entity_type like 'ems\_%'
order by a.occurred_at desc;

do $$ begin execute 'revoke all on ems_audit_trail from anon';
exception when undefined_object then null; end $$;
