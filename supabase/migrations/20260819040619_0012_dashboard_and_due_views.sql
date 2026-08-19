-- 0012_dashboard_and_due_views
-- ชั้นข้อมูลให้หน้าจอผูกจริง แทนที่ตัวเลขในต้นแบบที่ยัง hardcode
-- ทุกอย่างใน ISO 14001 ที่ "มีกำหนดเวลา" รวมมาที่รายการเดียว
-- และแถบอันดงคำนวณสดจากข้อมูลจริง ไม่ใช่ตัวเลขที่ใครไปพิมพ์ไว้

create or replace view ems_due_soon
with (security_invoker = true) as
select 'สอบเทียบเครื่องมือ'::text as kind, '9.1.1'::text as clause_no, 'cal'::text as page,
       e.code as ref_code, e.name as title, e.location as department,
       e.calibration_due as due_date, (e.calibration_due - current_date) as days_left
from ems_measuring_equipment e
where e.active and e.calibration_due is not null
union all
select 'ทบทวนเอกสาร', '7.5', 'docs', d.document_no, d.title_th,
       (select dep.name_th from departments dep where dep.id = d.owner_department_id),
       d.next_review_date, (d.next_review_date - current_date)
from documents d
where d.next_review_date is not null and d.status <> 'obsolete'
union all
select 'ทบทวนพันธะการปฏิบัติ', '6.1.3', 'legal', coalesce(o.doc_no, o.code), o.title, null,
       o.next_review, (o.next_review - current_date)
from ems_compliance_obligation o
where o.active and o.next_review is not null
union all
select 'ซ้อมแผนภาวะฉุกเฉิน', '8.2', 'emerg', s.code, s.title, null,
       (coalesce(max(ev.occurred_at)::date, s.created_at::date)
         + (s.test_frequency_months || ' months')::interval)::date,
       ((coalesce(max(ev.occurred_at)::date, s.created_at::date)
         + (s.test_frequency_months || ' months')::interval)::date - current_date)
from ems_emergency_scenario s
left join ems_emergency_event ev on ev.scenario_id = s.id
where s.test_frequency_months is not null
group by s.id, s.code, s.title, s.test_frequency_months, s.created_at
union all
select 'แผนปฏิบัติ', '6.1.5', 'risk', left(a.id::text, 8), a.title, null,
       a.due_date, (a.due_date - current_date)
from ems_action a
where a.status in ('planned','in_progress') and a.due_date is not null
union all
select 'ตรวจติดตามภายใน', '9.2', 'audit', au.code, au.objective, au.scope,
       au.planned_date, (au.planned_date - current_date)
from ems_audit au
where au.status in ('planned','in_progress') and au.planned_date is not null
union all
select 'วัตถุประสงค์หมดรอบ', '6.2', 'obj', o.code, o.title, o.department,
       o.period_end, (o.period_end - current_date)
from ems_objective o
where o.status in ('planned','in_progress');

comment on view ems_due_soon is
  'รวมทุกอย่างใน EMS ที่มีกำหนดเวลาไว้ที่เดียว · days_left ติดลบ = เลยกำหนดแล้ว';

create or replace view ems_andon
with (security_invoker = true) as
select
  (select count(*) from ems_nonconformity where status <> 'closed')                as nc_open,
  (select count(*) from ems_nonconformity
    where status <> 'closed' and detected_at < current_date - 30)                   as nc_late,
  (select count(*) from ems_corrective_action
    where completed_at is not null and reviewed_at is null)                         as ca_unverified,
  (select count(*) from ems_aspect where significance = 'pending')                  as aspect_pending,
  (select count(*) from ems_department d
    where d.active and d.is_production
      and not exists (select 1 from ems_aspect a where a.department = d.code))      as dept_no_aspect,
  (select count(*) from ems_due_soon where days_left < 0)                           as overdue_total,
  (select count(*) from ems_due_soon where days_left between 0 and 30)              as due_30d,
  (select count(*) from document_check_findings where severity = 'blocker')         as doc_blockers,
  (select count(*) from ems_gap_alert)                                              as gap_alerts;

comment on view ems_andon is 'ตัวเลขหัวจอทุกหน้า — หน้าจอไม่ต้องคำนวณเอง จึงไม่มีทางคำนวณต่างกัน';

create or replace view ems_dashboard
with (security_invoker = true) as
with m(sort_order, module_key, title_th, clause_no, page, total, attention, attention_label) as (
  values
   (1,'context','บริบทองค์กร','4.1','context',
      (select count(*) from ems_context_issue),
      (select count(*) from ems_context_issue where is_env_condition),'ที่เป็นสภาวะแวดล้อม'),
   (2,'party','ผู้มีส่วนได้ส่วนเสีย','4.2','party',
      (select count(*) from ems_interested_party),
      (select count(*) from ems_party_need where becomes_obligation),'ที่ยกเป็นพันธะแล้ว'),
   (3,'aspect','ลักษณะปัญหาสิ่งแวดล้อม','6.1.2','aspects',
      (select count(*) from ems_aspect),
      (select count(*) from ems_aspect where significance = 'pending'),'ยังไม่ตัดสินนัยสำคัญ'),
   (4,'legal','พันธะการปฏิบัติ','6.1.3','legal',
      (select count(*) from ems_compliance_obligation where active),
      (select count(*) from ems_compliance_obligation where active and pending_update),'รออัปเดตฉบับแก้ไข'),
   (5,'risk','ความเสี่ยงและโอกาส','6.1.4','risk',
      (select count(*) from ems_risk_opportunity),
      (select count(*) from ems_risk_opportunity r where r.needs_action
        and not exists (select 1 from ems_action a where a.from_risk_id = r.id)),'ยังไม่มีแผนรองรับ'),
   (6,'objective','วัตถุประสงค์และตัวชี้วัด','6.2','obj',
      (select count(*) from ems_objective),
      (select count(*) from ems_objective where indicator_id is null),'ยังไม่ผูกตัวชี้วัด'),
   (7,'document','ทะเบียนเอกสาร','7.5','docs',
      (select count(*) from documents where status <> 'obsolete'),
      (select count(distinct revision_id) from document_check_findings where severity = 'blocker'),
      'ที่ต้องแก้ก่อนอนุมัติ'),
   (8,'emergency','เตรียมพร้อมภาวะฉุกเฉิน','8.2','emerg',
      (select count(*) from ems_emergency_scenario),
      (select count(*) from ems_emergency_scenario s
        where not exists (select 1 from ems_emergency_event e where e.scenario_id = s.id)),'ยังไม่เคยซ้อม'),
   (9,'calibration','สอบเทียบเครื่องมือวัด','9.1.1','cal',
      (select count(*) from ems_measuring_equipment where active),
      (select count(*) from ems_measuring_equipment
        where active and calibration_due < current_date),'เลยกำหนดสอบเทียบ'),
   (10,'audit','ตรวจติดตามภายใน','9.2','audit',
      (select count(*) from ems_audit),
      (select count(*) from ems_audit where status in ('planned','in_progress')),'ยังไม่รายงานผล'),
   (11,'capa','การแก้ไขและป้องกัน','10.2','capa',
      (select count(*) from ems_nonconformity),
      (select count(*) from ems_nonconformity where status <> 'closed'),'ที่ยังไม่ปิด')
)
select m.*,
       case when m.total = 0 then null
            else round(100.0 * (m.total - least(m.attention, m.total)) / m.total) end as ok_percent,
       case when m.attention = 0 then 'ok'
            when m.attention::numeric / greatest(m.total,1) > 0.3 then 'stop' else 'warn' end as tone
from m order by m.sort_order;

comment on view ems_dashboard is 'การ์ดโมดูลหน้าภาพรวม — นับสดจากตารางจริงทุกครั้งที่เปิดหน้า';

do $$
declare v text;
begin
  foreach v in array array['ems_due_soon','ems_andon','ems_dashboard'] loop
    execute format('revoke all on %I from anon', v);
  end loop;
exception when undefined_object then null;
end $$;
