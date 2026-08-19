-- =====================================================================
-- 0008_document_auto_check
-- "ระบบตรวจไฟล์ที่อัปโหลดว่าเป็นไปตาม ISO 14001 และเกณฑ์ขององค์กรหรือไม่
--  แล้วบอกว่าต้องแก้อะไร"
--
-- แนวคิด: checklist_items 18 ข้อ (A_ISO 10 + B_ORG 8) มีอยู่แล้ว แต่เป็นการ "ติ๊กมือ"
--         ไฟล์นี้เพิ่มเครื่องตรวจอัตโนมัติที่ให้ผลเหมือนเดิมทุกครั้ง
--
-- ⚠️ ตั้งใจไม่ใช้ AI ในชั้นนี้ — ผลตรวจต้องเอาไปยันกับผู้ตรวจได้
--    ถ้าตรวจ 2 ครั้งได้คนละคำตอบ มันใช้เป็นหลักฐานไม่ได้
--    งานที่ต้องใช้วิจารณญาณจริง ๆ ยังเป็น manual (และควรเป็นแบบนั้น)
-- =====================================================================

create type check_mode as enum (
  'auto_meta',   -- ตรวจจากข้อมูลทะเบียนได้ทันที ไม่ต้องเปิดไฟล์
  'auto_file',   -- ต้องแตะเนื้อในไฟล์ (ทำใน Edge Function ขั้นถัดไป)
  'manual'       -- ต้องใช้วิจารณญาณคน
);

create type finding_severity as enum ('blocker','major','minor');

alter table checklist_items add column if not exists check_mode check_mode not null default 'manual';
alter table checklist_items add column if not exists auto_rule text;

-- สิ่งที่ต้องดำเนินการแก้ไข — 1 แถว = 1 เรื่องที่ผู้ใช้ต้องลงมือทำ
create table if not exists document_check_findings (
  id           uuid primary key default gen_random_uuid(),
  revision_id  uuid not null references document_revisions(id) on delete cascade,
  item_code    text not null,
  layer        checklist_layer not null,
  severity     finding_severity not null,
  problem_th   text not null,     -- เจออะไร
  fix_th       text not null,     -- ต้องทำอะไรถึงจะผ่าน  ⭐ ไม่มีข้อไหนที่บอกปัญหาโดยไม่บอกทางแก้
  evidence     text,              -- ค่าที่ระบบเห็นจริงตอนตรวจ
  checked_at   timestamptz not null default now(),
  unique (revision_id, item_code)
);
comment on table document_check_findings is 'ผลตรวจเอกสารอัตโนมัติ — ทุกแถวต้องมีทั้ง "เจออะไร" และ "ต้องแก้ยังไง"';

create index if not exists document_check_findings_rev on document_check_findings(revision_id);

-- ── กำหนดว่าข้อไหนตรวจอัตโนมัติได้ ─────────────────────────────────
update checklist_items set check_mode='auto_meta', auto_rule='A1_identification' where item_code='A1';
update checklist_items set check_mode='auto_file', auto_rule='A2_readable'       where item_code='A2';
update checklist_items set check_mode='auto_meta', auto_rule='A3_approval'       where item_code='A3';
update checklist_items set check_mode='auto_meta', auto_rule='A4_distribution'   where item_code='A4';
update checklist_items set check_mode='auto_meta', auto_rule='A5_version'        where item_code='A5';
update checklist_items set check_mode='auto_meta', auto_rule='A6_retention'      where item_code='A6';
update checklist_items set check_mode='auto_meta', auto_rule='A7_external'       where item_code='A7';
update checklist_items set check_mode='auto_meta', auto_rule='A8_record_locked'  where item_code='A8';
update checklist_items set check_mode='auto_meta', auto_rule='A9_clause_link'    where item_code='A9';
update checklist_items set check_mode='auto_meta', auto_rule='A10_language'      where item_code='A10';
update checklist_items set check_mode='auto_file', auto_rule='B1_structure'      where item_code='B1';
update checklist_items set check_mode='auto_file', auto_rule='B2_wi_qc_safety'   where item_code='B2';
update checklist_items set check_mode='auto_meta', auto_rule='B3_ems_link'       where item_code='B3';
update checklist_items set check_mode='auto_file', auto_rule='B4_header_match'   where item_code='B4';
update checklist_items set check_mode='auto_meta', auto_rule='B5_training'       where item_code='B5';
update checklist_items set check_mode='manual'                                    where item_code='B6';
update checklist_items set check_mode='auto_meta', auto_rule='B7_review_date'    where item_code='B7';
update checklist_items set check_mode='auto_meta', auto_rule='B8_ja_summary'     where item_code='B8';

-- ── เครื่องตรวจ (ชั้น metadata) ────────────────────────────────────
create or replace function check_document_revision(p_revision_id uuid)
returns table (item_code text, severity finding_severity, problem_th text, fix_th text)
language plpgsql
security invoker
set search_path = public, extensions, pg_temp
as $fn$
declare
  r record; d record; is_rec boolean;
  n_clause int; n_ems_clause int; n_dist int;
begin
  select * into r from document_revisions where id = p_revision_id;
  if not found then raise exception 'ไม่พบรุ่นเอกสาร %', p_revision_id; end if;
  select * into d from documents where id = r.document_id;
  select dt.is_record into is_rec from document_types dt where dt.id = d.document_type_id;

  select count(*) into n_clause from document_clause_links l where l.document_id = d.id;
  select count(*) into n_ems_clause from document_clause_links l
    join iso_clauses c on c.id = l.iso_clause_id
   where l.document_id = d.id and c.standard = 'ISO14001';
  select count(*) into n_dist from distribution_rules x where x.document_id = d.id;

  delete from document_check_findings f where f.revision_id = p_revision_id;

  -- A1 · ระบุเอกสารได้ครบ (ISO 14001:2026 ข้อ 7.5.2 a — ชื่อ วันที่ ผู้จัดทำ เลขอ้างอิง)
  if d.document_no is null or d.title_th is null or btrim(d.title_th) = ''
     or r.author_user_id is null or d.effective_date is null then
    return query select 'A1'::text, 'blocker'::finding_severity,
      'ข้อมูลระบุเอกสารไม่ครบ — ข้อ 7.5.2 a) บังคับให้มีเลขที่ ชื่อเรื่อง วันที่ และผู้จัดทำ'::text,
      ('เติมส่วนที่ขาด: ' || concat_ws(', ',
        case when d.document_no is null then 'เลขที่เอกสาร' end,
        case when d.title_th is null or btrim(d.title_th)='' then 'ชื่อเรื่องภาษาไทย' end,
        case when d.effective_date is null then 'วันที่มีผลบังคับใช้' end,
        case when r.author_user_id is null then 'ผู้จัดทำ' end))::text;
  end if;

  -- A3 · ผ่านผู้ทบทวน/อนุมัติจริง
  if r.status = 'approved' and (r.approved_by is null or r.approved_at is null) then
    return query select 'A3'::text, 'blocker'::finding_severity,
      'สถานะเป็น "อนุมัติแล้ว" แต่ไม่มีบันทึกว่าใครอนุมัติหรืออนุมัติเมื่อไหร่'::text,
      'ส่งเข้าเส้นทางอนุมัติใหม่ให้ผู้มีอำนาจตาม approval matrix ลงนาม — สถานะอนุมัติที่ไม่มีผู้ลงนามใช้เป็นหลักฐานไม่ได้'::text;
  end if;

  -- A4 · กำหนดการแจกจ่าย/การเข้าถึง (7.5.3 การเข้าถึงและการแจกจ่าย)
  if r.status = 'approved' and n_dist = 0 then
    return query select 'A4'::text, 'major'::finding_severity,
      'อนุมัติแล้วแต่ยังไม่ได้กำหนดว่าใครต้องได้รับเอกสารนี้'::text,
      'เพิ่มกฎการแจกจ่ายให้ครบทุกแผนก/ตำแหน่งที่ต้องใช้งานเอกสารนี้'::text;
  end if;

  -- A5 · ควบคุมรุ่นและการเปลี่ยนแปลง (7.5.3 control of changes)
  if r.revision_label is null or btrim(r.revision_label) = '' then
    return query select 'A5'::text, 'blocker'::finding_severity,
      'ไม่มีเลขรุ่น (revision)'::text,
      'กำหนดเลขรุ่นตามรูปแบบที่ตั้งไว้ในกฎการออกเลข'::text;
  elsif r.supersedes_revision_id is not null
        and (r.change_summary is null or btrim(r.change_summary) = '') then
    return query select 'A5'::text, 'major'::finding_severity,
      'เป็นรุ่นที่แก้ไขจากรุ่นก่อน แต่ไม่ได้ระบุว่าเปลี่ยนอะไร'::text,
      'เขียนสรุปการเปลี่ยนแปลงว่าแก้หัวข้อไหน เพราะอะไร — ผู้ตรวจจะถามว่าเปลี่ยนแล้วกระทบใครบ้าง'::text;
  end if;

  -- A6 · ระยะเก็บและวิธีทำลาย (7.5.3 retention and disposition)
  if d.retention_years is null or d.disposition_method is null then
    return query select 'A6'::text, 'major'::finding_severity,
      'ยังไม่ได้กำหนดระยะเวลาเก็บหรือวิธีจัดการเมื่อครบกำหนด'::text,
      'ระบุจำนวนปีที่ต้องเก็บ และวิธีทำลาย/เก็บถาวรเมื่อครบกำหนด'::text;
  end if;

  -- A7 · เอกสารภายนอก (7.5.3 documented information of external origin)
  if d.is_external and (d.external_source is null or btrim(d.external_source) = '') then
    return query select 'A7'::text, 'blocker'::finding_severity,
      'ทำเครื่องหมายว่าเป็นเอกสารภายนอก แต่ไม่ได้ระบุแหล่งที่มา'::text,
      'ระบุว่ามาจากใคร (ลูกค้า/หน่วยงานราชการ/ผู้ส่งมอบ) และควบคุมการปรับปรุงอย่างไร'::text;
  end if;

  -- A8 · บันทึกต้องล็อกหลังอนุมัติ
  if coalesce(is_rec,false) and r.status = 'approved' and coalesce(r.is_immutable,false) = false then
    return query select 'A8'::text, 'blocker'::finding_severity,
      'เป็นบันทึก (หลักฐาน) ที่อนุมัติแล้วแต่ยังแก้ไขได้'::text,
      'ล็อกไฟล์รุ่นนี้ไม่ให้แก้ — บันทึกที่แก้ย้อนหลังได้ใช้เป็นหลักฐานต่อผู้ตรวจไม่ได้'::text;
  end if;

  -- A9 · เชื่อมโยงกระบวนการหรือข้อกำหนด
  if n_clause = 0 and d.process_id is null then
    return query select 'A9'::text, 'major'::finding_severity,
      'เอกสารนี้ไม่ได้ผูกกับกระบวนการหรือข้อกำหนดข้อใดเลย'::text,
      'ผูกกับข้อกำหนดที่เอกสารนี้ตอบ หรือกระบวนการที่ใช้งาน — ไม่งั้นตอบไม่ได้ว่าทำไมต้องมีเอกสารฉบับนี้'::text;
  end if;

  -- A10 · ภาษาที่ใช้งานได้ที่หน้างานไทย
  if not ('th' = any(coalesce(d.language_codes, array[]::text[]))) then
    return query select 'A10'::text, 'minor'::finding_severity,
      'ไม่มีฉบับภาษาไทย'::text,
      'เพิ่มฉบับหรือสรุปภาษาไทย — ผู้ปฏิบัติงานหน้างานต้องอ่านเข้าใจจึงจะทำตามได้'::text;
  end if;

  -- B3 · เอกสารสายสิ่งแวดล้อมต้องโยงกลับ aspect หรือกฎหมาย (6.1.2 / 6.1.3)
  if d.system_scope in ('ems','integrated') and n_ems_clause = 0 then
    return query select 'B3'::text, 'major'::finding_severity,
      'เป็นเอกสารระบบสิ่งแวดล้อม แต่ไม่ได้โยงกลับไปข้อกำหนด ISO 14001 ข้อใดเลย'::text,
      'ผูกกับข้อกำหนด ISO 14001 ที่เอกสารนี้ตอบ และกับลักษณะปัญหาสิ่งแวดล้อมหรือกฎหมายที่เกี่ยวข้อง'::text;
  end if;

  -- B5 · ประเมินผลกระทบการฝึกอบรม (7.2 c)
  if d.training_impact is null then
    return query select 'B5'::text, 'minor'::finding_severity,
      'ยังไม่ได้ประเมินว่าเอกสารนี้กระทบการฝึกอบรมหรือไม่'::text,
      'ระบุว่าต้องอบรมใหม่ไหม ถ้าต้อง ให้ระบุว่าใครต้องอบรมและเมื่อไหร่'::text;
  elsif d.training_impact and (d.training_impact_note is null or btrim(d.training_impact_note) = '') then
    return query select 'B5'::text, 'major'::finding_severity,
      'ระบุว่ากระทบการฝึกอบรม แต่ไม่ได้บอกว่าต้องทำอะไร'::text,
      'ระบุว่าใครต้องอบรม หัวข้ออะไร และต้องเสร็จเมื่อไหร่'::text;
  end if;

  -- B7 · วันทบทวนถัดไปต้องอยู่หลังวันบังคับใช้
  if d.next_review_date is not null and d.effective_date is not null
     and d.next_review_date <= d.effective_date then
    return query select 'B7'::text, 'major'::finding_severity,
      'วันทบทวนถัดไปอยู่ก่อนหรือตรงกับวันบังคับใช้'::text,
      ('แก้วันทบทวนให้อยู่หลัง ' || d.effective_date::text || ' ตามรอบทบทวนที่กำหนดไว้')::text;
  elsif d.next_review_date is null and d.status = 'approved' then
    return query select 'B7'::text, 'minor'::finding_severity,
      'อนุมัติแล้วแต่ไม่ได้กำหนดวันทบทวนถัดไป'::text,
      'กำหนดวันทบทวนถัดไป — เอกสารที่ไม่มีวันทบทวนจะกลายเป็นเอกสารตายในระบบ'::text;
  end if;

  -- B8 · ไฟล์หลักภาษาญี่ปุ่นต้องมีสรุป TH/EN (บริษัทญี่ปุ่นในไทย)
  if 'ja' = any(coalesce(d.language_codes, array[]::text[]))
     and not ('th' = any(coalesce(d.language_codes, array[]::text[]))
           or 'en' = any(coalesce(d.language_codes, array[]::text[]))) then
    return query select 'B8'::text, 'major'::finding_severity,
      'มีเฉพาะฉบับภาษาญี่ปุ่น'::text,
      'เพิ่มสรุปภาษาไทยหรืออังกฤษ ให้ผู้ปฏิบัติงานที่อ่านญี่ปุ่นไม่ได้ใช้งานได้'::text;
  end if;
end $fn$;

comment on function check_document_revision(uuid) is
  'ตรวจเอกสาร 1 รุ่นตามกฎ ISO 7.5 + เกณฑ์องค์กร (ชั้น metadata) · deterministic ไม่ใช้ AI';

-- บันทึกผลลงตาราง แล้วอัปเดตคะแนนความสอดคล้อง
create or replace function run_document_check(p_revision_id uuid)
returns table (severity finding_severity, n bigint)
language plpgsql
security invoker
set search_path = public, extensions, pg_temp
as $fn$
declare v_total int; v_bad int;
begin
  insert into document_check_findings (revision_id, item_code, layer, severity, problem_th, fix_th)
  select p_revision_id, c.item_code,
         case when c.item_code like 'A%' then 'A_ISO' else 'B_ORG' end::checklist_layer,
         c.severity, c.problem_th, c.fix_th
  from check_document_revision(p_revision_id) c;

  select count(*) into v_total from checklist_items where check_mode = 'auto_meta' and is_enabled;
  select count(*) into v_bad   from document_check_findings where revision_id = p_revision_id;

  update document_revisions
     set compliance_score = case when v_total = 0 then null
                                 else round(100.0 * (v_total - least(v_bad, v_total)) / v_total) end
   where id = p_revision_id;

  return query
    select f.severity, count(*) from document_check_findings f
    where f.revision_id = p_revision_id group by f.severity order by 1;
end $fn$;

-- มุมมองสรุปให้หน้าจอ "ตรวจไฟล์ที่อัปโหลด"
create or replace view document_check_summary
with (security_invoker = true) as
select
  r.id as revision_id, d.document_no, d.title_th, r.revision_label, r.status,
  r.compliance_score,
  count(f.id) filter (where f.severity = 'blocker') as blocker,
  count(f.id) filter (where f.severity = 'major')   as major,
  count(f.id) filter (where f.severity = 'minor')   as minor,
  max(f.checked_at) as checked_at
from document_revisions r
join documents d on d.id = r.document_id
left join document_check_findings f on f.revision_id = r.id
group by r.id, d.document_no, d.title_th, r.revision_label, r.status, r.compliance_score;

-- RLS
alter table document_check_findings enable row level security;
do $$
declare pfx text;
begin
  select case when exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
                           where n.nspname='ems_private' and p.proname='ems_is_member')
              then 'ems_private.' else '' end into pfx;
  execute format('create policy dcf_read   on document_check_findings for select using (%sems_is_member())', pfx);
  execute format('create policy dcf_write  on document_check_findings for insert with check (%sems_is_member())', pfx);
  execute format('create policy dcf_update on document_check_findings for update using (%sems_can_write()) with check (%sems_can_write())', pfx, pfx);
  execute format('create policy dcf_delete on document_check_findings for delete using (%sems_can_write())', pfx);
end $$;
do $$ begin
  execute 'revoke all on document_check_findings from anon';
  execute 'revoke all on document_check_summary from anon';
exception when undefined_object then null; end $$;
