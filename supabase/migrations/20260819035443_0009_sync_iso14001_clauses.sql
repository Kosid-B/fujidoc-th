-- 0009_sync_iso14001_clauses
-- iso_clauses (ตารางที่ document_clause_links ชี้ไป) มี ISO14001 แค่ 12 จาก 49 ข้อ
-- ที่ขาดคือข้อที่เอกสาร EMS ส่วนใหญ่ตอบ: 6.1.2 · 6.1.3 · 8.2 · 9.1.1 · 10.1
-- ⇒ ผูกเอกสารเข้าข้อเหล่านี้ไม่ได้ และกฎ A9/B3 ใน 0008 ตรวจได้ไม่ครบตามเจตนา
insert into iso_clauses (standard, clause_code, title_th, title_en)
select c.standard, c.clause_no, c.title_th, c.title_en
from ems_clause c
where c.standard = 'ISO14001'
  and not exists (select 1 from iso_clauses i
                  where i.standard = c.standard and i.clause_code = c.clause_no);

-- 🔒 ต้องคืน 0 แถวเสมอ — ถ้ามีแถว = ทะเบียนข้อกำหนดสองตารางไม่ตรงกันอีก
create or replace view ems_clause_sync_gap
with (security_invoker = true) as
select 'ขาดใน iso_clauses'::text as problem, c.standard, c.clause_no as clause_code, c.title_th
from ems_clause c
where not exists (select 1 from iso_clauses i
                  where i.standard = c.standard and i.clause_code = c.clause_no)
union all
select 'ขาดใน ems_clause', i.standard, i.clause_code, i.title_th
from iso_clauses i
where i.standard = 'ISO14001'
  and not exists (select 1 from ems_clause c
                  where c.standard = i.standard and c.clause_no = i.clause_code);

comment on view ems_clause_sync_gap is
  'กลไกกันพลาด: ต้องคืน 0 แถวเสมอ · ถ้ามีแถว = ทะเบียนข้อกำหนดสองตารางไม่ตรงกัน';
do $$ begin execute 'revoke all on ems_clause_sync_gap from anon';
exception when undefined_object then null; end $$;
