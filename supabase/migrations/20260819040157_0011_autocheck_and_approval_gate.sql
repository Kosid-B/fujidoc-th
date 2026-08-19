-- 0011_autocheck_and_approval_gate
-- ปัญหาหลัง 0008: เครื่องตรวจต้องมีคน "เรียก" ถึงทำงาน
--   ถ้าหน้าจอลืมเรียก หรือมีคนแก้ผ่าน SQL/import ระบบจะไม่ตรวจเลย
--   = ช่องว่างเดิม "โค้ดถูก" ไม่เท่ากับ "โค้ดถูกเรียกใช้"
-- ย้ายการบังคับใช้ลงฐานข้อมูล ซึ่งเลี่ยงไม่ได้ไม่ว่าจะเข้ามาทางไหน
create or replace function fn_revision_autocheck()
returns trigger language plpgsql security invoker
set search_path = public, extensions, pg_temp
as $fn$
declare v_blockers text; v_n int;
begin
  -- run_document_check() เขียนคะแนนกลับลงตารางเดิม → จะปลุก trigger ตัวเองซ้ำ
  if pg_trigger_depth() > 1 then return null; end if;

  perform run_document_check(new.id);

  if new.status = 'approved'
     and (tg_op = 'INSERT' or coalesce(old.status::text,'') <> 'approved') then
    select count(*), string_agg('  • ' || item_code || ' — ' || problem_th, E'\n' order by item_code)
      into v_n, v_blockers
      from document_check_findings
     where revision_id = new.id and severity = 'blocker';
    if v_n > 0 then
      raise exception E'อนุมัติเอกสารนี้ยังไม่ได้ — มีข้อบกพร่องที่ต้องแก้ก่อน % เรื่อง\n%\n\nแก้ให้ครบแล้วบันทึกอีกครั้ง ระบบจะตรวจใหม่ให้เอง', v_n, v_blockers
        using errcode = 'check_violation',
              hint = 'ดูรายละเอียดและวิธีแก้ทั้งหมดได้ที่หน้า "ตรวจไฟล์ที่อัปโหลด"';
    end if;
  end if;
  return null;
end $fn$;

drop trigger if exists trg_revision_autocheck on document_revisions;
create trigger trg_revision_autocheck
  after insert or update on document_revisions
  for each row execute function fn_revision_autocheck();

-- หน้าจอใช้ดูว่ากดอนุมัติได้หรือยัง — ตรรกะเดียวกับ trigger จึงไม่มีทางบอกไม่ตรงกัน
create or replace view document_approval_gate
with (security_invoker = true) as
select r.id as revision_id, d.document_no, d.title_th, r.revision_label, r.status, r.compliance_score,
  count(f.id) filter (where f.severity = 'blocker') as blockers,
  count(f.id) filter (where f.severity = 'major')   as majors,
  (count(f.id) filter (where f.severity = 'blocker') = 0) as can_approve,
  case when count(f.id) filter (where f.severity = 'blocker') = 0 then 'อนุมัติได้'
       else 'ต้องแก้ ' || count(f.id) filter (where f.severity = 'blocker') || ' เรื่องก่อน' end as gate_reason
from document_revisions r
join documents d on d.id = r.document_id
left join document_check_findings f on f.revision_id = r.id
group by r.id, d.document_no, d.title_th, r.revision_label, r.status, r.compliance_score;

do $$ begin execute 'revoke all on document_approval_gate from anon';
exception when undefined_object then null; end $$;
