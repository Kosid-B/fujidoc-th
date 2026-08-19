-- 0006_dedupe_checklist_items
-- พบว่า checklist_items ทุกข้อถูกบันทึกซ้ำ 2 ครั้ง (36 แถว = 18 ข้อ × 2) จาก seed ที่รันซ้ำ
-- ผลถ้าไม่แก้: เอกสารทุกฉบับจะขึ้นคำถามให้ตอบ 36 ข้อแทน 18
delete from checklist_items a
using checklist_items b
where a.template_id = b.template_id and a.item_code = b.item_code and a.ctid > b.ctid;

-- กลไกกันซ้ำถาวร — seed รันกี่รอบก็ได้ผลเท่าเดิม
alter table checklist_items
  add constraint checklist_items_template_code_uniq unique (template_id, item_code);
