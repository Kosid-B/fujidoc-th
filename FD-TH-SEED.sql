-- FujiDoc (TH) seed data v1.0
-- Run after FD-TH-SCHEMA.sql
-- Site: Fujita Rashi Thailand

BEGIN;

INSERT INTO sites (id, code, name_th, name_en, timezone)
VALUES (
  'a0000000-0000-4000-8000-000000000001',
  'TH',
  'ฟูจิตะ ราชิ ประเทศไทย',
  'Fujita Rashi Thailand',
  'Asia/Bangkok'
) ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (site_id, code, name_th, name_en) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'QA',  'ประกันคุณภาพ', 'Quality Assurance'),
  ('a0000000-0000-4000-8000-000000000001', 'PRD', 'ผลิต', 'Production'),
  ('a0000000-0000-4000-8000-000000000001', 'MNT', 'ซ่อมบำรุง', 'Maintenance'),
  ('a0000000-0000-4000-8000-000000000001', 'EHS', 'สิ่งแวดล้อม ความปลอดภัย', 'EHS'),
  ('a0000000-0000-4000-8000-000000000001', 'HR',  'ทรัพยากรบุคคล', 'Human Resources'),
  ('a0000000-0000-4000-8000-000000000001', 'SAL', 'ขาย', 'Sales'),
  ('a0000000-0000-4000-8000-000000000001', 'ENG', 'วิศวกรรม', 'Engineering'),
  ('a0000000-0000-4000-8000-000000000001', 'WH',  'คลังสินค้า', 'Warehouse'),
  ('a0000000-0000-4000-8000-000000000001', 'PUR', 'จัดซื้อ', 'Purchasing'),
  ('a0000000-0000-4000-8000-000000000001', 'IT',  'เทคโนโลยีสารสนเทศ', 'IT'),
  ('a0000000-0000-4000-8000-000000000001', 'ADM', 'บริหาร', 'Administration')
ON CONFLICT DO NOTHING;

INSERT INTO positions (site_id, code, name_th, name_en, role_key) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'PLANT_MGR', 'ผู้จัดการโรงงาน', 'Plant Manager', 'plant_mgr'),
  ('a0000000-0000-4000-8000-000000000001', 'QA_MGR', 'ผู้จัดการ QA', 'QA Manager', 'approver'),
  ('a0000000-0000-4000-8000-000000000001', 'EHS_MGR', 'ผู้จัดการ EHS', 'EHS Manager', 'approver'),
  ('a0000000-0000-4000-8000-000000000001', 'DEPT_MGR', 'ผู้จัดการแผนก', 'Department Manager', 'approver'),
  ('a0000000-0000-4000-8000-000000000001', 'DC', 'ผู้ควบคุมเอกสาร', 'Document Controller', 'dc'),
  ('a0000000-0000-4000-8000-000000000001', 'PROCESS_OWNER', 'เจ้าของกระบวนการ', 'Process Owner', 'reviewer'),
  ('a0000000-0000-4000-8000-000000000001', 'QA_ENG', 'วิศวกรคุณภาพ', 'QA Engineer', 'author'),
  ('a0000000-0000-4000-8000-000000000001', 'SUPERVISOR', 'หัวหน้างาน', 'Supervisor', 'reviewer'),
  ('a0000000-0000-4000-8000-000000000001', 'ENGINEER', 'วิศวกร', 'Engineer', 'author'),
  ('a0000000-0000-4000-8000-000000000001', 'STAFF', 'พนักงาน', 'Staff', 'reader'),
  ('a0000000-0000-4000-8000-000000000001', 'ADMIN', 'ผู้ดูแลระบบ', 'System Admin', 'admin'),
  ('a0000000-0000-4000-8000-000000000001', 'AUDITOR', 'ผู้ตรวจติดตาม', 'Auditor', 'auditor')
ON CONFLICT DO NOTHING;

INSERT INTO document_types (code, name_th, name_en, default_level, is_external, is_record) VALUES
  ('POL', 'นโยบาย', 'Policy', 'L1', false, false),
  ('MAN', 'คู่มือ', 'Manual', 'L1', false, false),
  ('PRO', 'ขั้นตอนการปฏิบัติ', 'Procedure', 'L2', false, false),
  ('WI',  'วิธีปฏิบัติงาน', 'Work Instruction', 'L3', false, false),
  ('FM',  'แบบฟอร์ม', 'Form/Template', 'L4', false, false),
  ('REC', 'บันทึก (หลักฐาน)', 'Record', 'L4', false, true),
  ('EXT', 'เอกสารภายนอก', 'External Document', 'L2', true, false),
  ('DWG', 'แบบ/สเปก', 'Drawing/Spec', 'L3', false, false)
ON CONFLICT (code) DO NOTHING;

INSERT INTO numbering_rules (site_id, pattern, seq_padding, revision_style)
VALUES ('a0000000-0000-4000-8000-000000000001', '{SITE}-{DEPT}-{TYPE}-{SEQ}', 3, 'numeric')
ON CONFLICT (site_id) DO NOTHING;

INSERT INTO system_settings (site_id) VALUES ('a0000000-0000-4000-8000-000000000001')
ON CONFLICT (site_id) DO NOTHING;

INSERT INTO iso_clauses (standard, clause_code, title_en, title_th) VALUES
  ('ISO9001', '4.1', 'Understanding the organization and its context', 'บริบทขององค์กร'),
  ('ISO9001', '4.2', 'Understanding the needs and expectations of interested parties', 'ผู้มีส่วนได้ส่วนเสีย'),
  ('ISO9001', '4.3', 'Determining the scope of the quality management system', 'ขอบเขต QMS'),
  ('ISO9001', '4.4', 'Quality management system and its processes', 'ระบบและกระบวนการ'),
  ('ISO9001', '5.1', 'Leadership and commitment', 'ภาวะผู้นำ'),
  ('ISO9001', '5.2', 'Policy', 'นโยบาย'),
  ('ISO9001', '5.3', 'Organizational roles, responsibilities and authorities', 'บทบาทหน้าที่'),
  ('ISO9001', '6.1', 'Actions to address risks and opportunities', 'ความเสี่ยงและโอกาส'),
  ('ISO9001', '6.2', 'Quality objectives and planning to achieve them', 'วัตถุประสงค์คุณภาพ'),
  ('ISO9001', '7.1', 'Resources', 'ทรัพยากร'),
  ('ISO9001', '7.2', 'Competence', 'สมรรถนะ'),
  ('ISO9001', '7.3', 'Awareness', 'ความตระหนัก'),
  ('ISO9001', '7.4', 'Communication', 'การสื่อสาร'),
  ('ISO9001', '7.5', 'Documented information', 'สารสนเทศที่เป็นเอกสาร'),
  ('ISO9001', '7.5.1', 'General', 'ทั่วไป'),
  ('ISO9001', '7.5.2', 'Creating and updating', 'การจัดทำและปรับปรุง'),
  ('ISO9001', '7.5.3', 'Control of documented information', 'การควบคุมสารสนเทศที่เป็นเอกสาร'),
  ('ISO9001', '8.1', 'Operational planning and control', 'การวางแผนและควบคุมการปฏิบัติงาน'),
  ('ISO9001', '8.2', 'Requirements for products and services', 'ข้อกำหนดผลิตภัณฑ์และบริการ'),
  ('ISO9001', '8.3', 'Design and development', 'การออกแบบและพัฒนา'),
  ('ISO9001', '8.4', 'Control of externally provided processes, products and services', 'ผู้ส่งมอบภายนอก'),
  ('ISO9001', '8.5', 'Production and service provision', 'การผลิตและบริการ'),
  ('ISO9001', '8.6', 'Release of products and services', 'การปล่อยผลิตภัณฑ์'),
  ('ISO9001', '8.7', 'Control of nonconforming outputs', 'ผลลัพธ์ที่ไม่เป็นไปตามข้อกำหนด'),
  ('ISO9001', '9.1', 'Monitoring, measurement, analysis and evaluation', 'การเฝ้าติดตาม วัด วิเคราะห์'),
  ('ISO9001', '9.2', 'Internal audit', 'การตรวจติดตามภายใน'),
  ('ISO9001', '9.3', 'Management review', 'การทบทวนโดยฝ่ายบริหาร'),
  ('ISO9001', '10.1', 'General improvement', 'การปรับปรุงทั่วไป'),
  ('ISO9001', '10.2', 'Nonconformity and corrective action', 'สิ่งที่ไม่เป็นไปตามข้อกำหนดและการปฏิบัติการแก้ไข'),
  ('ISO9001', '10.3', 'Continual improvement', 'การปรับปรุงอย่างต่อเนื่อง'),
  ('ISO14001', '4.1', 'Understanding the organization and its context', 'บริบทขององค์กร'),
  ('ISO14001', '4.2', 'Understanding the needs and expectations of interested parties', 'ผู้มีส่วนได้ส่วนเสีย'),
  ('ISO14001', '4.3', 'Determining the scope of the EMS', 'ขอบเขต EMS'),
  ('ISO14001', '5.2', 'Environmental policy', 'นโยบายสิ่งแวดล้อม'),
  ('ISO14001', '6.1', 'Actions to address risks and opportunities', 'ความเสี่ยงและโอกาส'),
  ('ISO14001', '7.5', 'Documented information', 'สารสนเทศที่เป็นเอกสาร'),
  ('ISO14001', '7.5.2', 'Creating and updating', 'การจัดทำและปรับปรุง'),
  ('ISO14001', '7.5.3', 'Control of documented information', 'การควบคุมสารสนเทศที่เป็นเอกสาร'),
  ('ISO14001', '8.1', 'Operational planning and control', 'การวางแผนและควบคุมการปฏิบัติงาน'),
  ('ISO14001', '9.2', 'Internal audit', 'การตรวจติดตามภายใน'),
  ('ISO14001', '9.3', 'Management review', 'การทบทวนโดยฝ่ายบริหาร'),
  ('ISO14001', '10.2', 'Nonconformity and corrective action', 'สิ่งที่ไม่เป็นไปตามข้อกำหนด')
ON CONFLICT DO NOTHING;

INSERT INTO processes (site_id, code, name_th, name_en) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'DOC', 'การควบคุมเอกสาร', 'Document Control'),
  ('a0000000-0000-4000-8000-000000000001', 'PRD', 'การผลิต', 'Production'),
  ('a0000000-0000-4000-8000-000000000001', 'QA',  'การประกันคุณภาพ', 'Quality Assurance'),
  ('a0000000-0000-4000-8000-000000000001', 'EHS', 'การจัดการสิ่งแวดล้อม', 'Environmental Management'),
  ('a0000000-0000-4000-8000-000000000001', 'PUR', 'การจัดซื้อ', 'Purchasing'),
  ('a0000000-0000-4000-8000-000000000001', 'HR',  'ทรัพยากรบุคคล', 'HR'),
  ('a0000000-0000-4000-8000-000000000001', 'MNT', 'ซ่อมบำรุง', 'Maintenance')
ON CONFLICT DO NOTHING;

-- Checklist template v1
INSERT INTO checklist_templates (id, site_id, code, name_th, version_no, is_active)
VALUES (
  'b0000000-0000-4000-8000-000000000001',
  'a0000000-0000-4000-8000-000000000001',
  'DOC_GATE_V1',
  'เกณฑ์ตรวจเอกสารก่อนอนุมัติ (ISO 7.5 + องค์กร)',
  1,
  true
) ON CONFLICT DO NOTHING;

INSERT INTO checklist_items (template_id, layer, item_code, statement_th, statement_en, is_required, applies_filter, sort_order) VALUES
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A1', 'มีหมายเลข ชื่อ วันที่ ผู้จัดทำครบ', 'Identification complete', true, '{}', 1),
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A2', 'ระบุรูปแบบ/สื่อ และไฟล์อ่านได้', 'Format/media defined and legible', true, '{}', 2),
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A3', 'มีผู้ทบทวน/ผู้อนุมัติตาม matrix', 'Review and approval appropriate', true, '{}', 3),
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A4', 'กำหนดการแจกจ่าย/การเข้าถึง', 'Distribution/access defined', true, '{}', 4),
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A5', 'มีการควบคุมรุ่นและการเปลี่ยนแปลง', 'Version/change control present', true, '{}', 5),
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A6', 'กำหนดระยะเก็บและวิธีทำลาย/เก็บถาวร', 'Retention and disposition defined', true, '{}', 6),
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A7', 'เอกสารภายนอกระบุแหล่งและวิธีควบคุม', 'External origin identified/controlled', true, '{"external": true}', 7),
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A8', 'บันทึกหลักฐานถูกล็อกไม่ให้แก้หลังอนุมัติ', 'Records protected from alteration', true, '{"record": true}', 8),
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A9', 'เชื่อมโยงกระบวนการและ/หรือข้อ ISO', 'Process/clause linked', true, '{}', 9),
  ('b0000000-0000-4000-8000-000000000001', 'A_ISO', 'A10', 'ภาษาเหมาะสมกับการใช้งานที่ไทย', 'Language suitable for TH site', true, '{}', 10),
  ('b0000000-0000-4000-8000-000000000001', 'B_ORG', 'B1', 'เอกสาร L2+ มีวัตถุประสงค์ ขอบเขต นิยาม ขั้นตอน บันทึก', 'L2+ structure complete', true, '{"levels": ["L1","L2"]}', 11),
  ('b0000000-0000-4000-8000-000000000001', 'B_ORG', 'B2', 'WI ผลิตมีจุด QC และข้อควรระวังความปลอดภัย', 'Production WI has QC and safety', true, '{"dept": "PRD", "types": ["WI"]}', 12),
  ('b0000000-0000-4000-8000-000000000001', 'B_ORG', 'B3', 'เอกสาร EMS เชื่อม aspect และ/หรือกฎหมาย', 'EMS links aspect/legal', true, '{"system": ["ems","integrated"]}', 13),
  ('b0000000-0000-4000-8000-000000000001', 'B_ORG', 'B4', 'หัวเอกสารตรงกับทะเบียน', 'Header matches register', true, '{}', 14),
  ('b0000000-0000-4000-8000-000000000001', 'B_ORG', 'B5', 'ประเมินผลกระทบการฝึกอบรมแล้ว', 'Training impact assessed', true, '{"levels": ["L1","L2","L3"]}', 15),
  ('b0000000-0000-4000-8000-000000000001', 'B_ORG', 'B6', 'เอกสารลูกค้าแท็กชื่อลูกค้า', 'Customer-required tagged', true, '{"customer_required": true}', 16),
  ('b0000000-0000-4000-8000-000000000001', 'B_ORG', 'B7', 'วันทบทวนถัดไปหลังวันบังคับใช้', 'Next review after effective', true, '{}', 17),
  ('b0000000-0000-4000-8000-000000000001', 'B_ORG', 'B8', 'ไฟล์หลักภาษาญี่ปุ่นมีสรุป TH หรือ EN', 'JA file has TH/EN summary', true, '{"ja_primary": true}', 18);

-- Approval matrix version 1 (roles as role_key strings — map in app)
INSERT INTO approval_matrix_versions (id, site_id, version_no, notes)
VALUES (
  'c0000000-0000-4000-8000-000000000001',
  'a0000000-0000-4000-8000-000000000001',
  1,
  'Initial TH matrix — confirm with QA workshop'
) ON CONFLICT DO NOTHING;

-- Note: document_type_id must be resolved in app or via subselect after types exist.
-- Example rules using subselects:
INSERT INTO approval_matrix_rules (
  matrix_version_id, document_type_id, level, system_scope,
  author_role_key, reviewer1_role_key, reviewer2_role_key, approver_role_key,
  sod_required, multi_reviewer, review_sla_days, approve_sla_days
)
SELECT
  'c0000000-0000-4000-8000-000000000001',
  dt.id,
  v.level::doc_level,
  v.system_scope::system_scope,
  v.author_role_key,
  v.reviewer1_role_key,
  NULLIF(v.reviewer2_role_key, ''),
  v.approver_role_key,
  true,
  v.multi_reviewer::multi_reviewer_mode,
  v.review_sla_days,
  v.approve_sla_days
FROM (VALUES
  ('POL', 'L1', 'integrated', 'author', 'approver', '', 'plant_mgr', 'none', 5, 3),
  ('MAN', 'L1', 'qms', 'author', 'approver', '', 'plant_mgr', 'none', 5, 3),
  ('PRO', 'L2', 'qms', 'author', 'reviewer', 'dc', 'approver', 'sequence', 5, 3),
  ('PRO', 'L2', 'ems', 'author', 'reviewer', 'dc', 'approver', 'sequence', 5, 3),
  ('WI',  'L3', 'qms', 'author', 'reviewer', '', 'approver', 'none', 3, 2),
  ('FM',  'L4', 'integrated', 'author', 'reviewer', '', 'dc', 'none', 3, 2),
  ('REC', 'L4', 'qms', 'author', 'reviewer', '', 'approver', 'none', 2, 2),
  ('EXT', 'L2', 'integrated', 'dc', 'reviewer', '', 'approver', 'none', 5, 3),
  ('DWG', 'L3', 'qms', 'author', 'reviewer', '', 'approver', 'none', 5, 3)
) AS v(type_code, level, system_scope, author_role_key, reviewer1_role_key, reviewer2_role_key, approver_role_key, multi_reviewer, review_sla_days, approve_sla_days)
JOIN document_types dt ON dt.code = v.type_code;

INSERT INTO sla_policies (site_id, name, review_days, approve_days, reminder_days)
VALUES (
  'a0000000-0000-4000-8000-000000000001',
  'Default TH',
  5, 3, ARRAY[90,30,7]
) ON CONFLICT DO NOTHING;

COMMIT;

-- Optional admin user: create via app with password hash; do not store plaintext here.
