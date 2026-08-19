// ข้อมูลจำลองสำหรับทดสอบหน้าจอบนเบราว์เซอร์
//
// ⚠️ เหตุผลที่ไฟล์นี้เป็น .ts และอยู่ใต้ src/ ทั้งที่ใช้เฉพาะในสคริปต์ทดสอบ:
// ตัวตรวจชนิดข้อมูลจะบังคับให้ทุกแถวมีหน้าตาตรงกับตารางจริงในฐาน
//
// ก่อนหน้านี้ไฟล์จำลองเป็น .mjs ที่เขียนอะไรก็ได้ ผลคือมันกุค่าผิดชนิด
// (significance: true ทั้งที่ฐานเก็บเป็น enum สามค่า · responsible: 'หัวหน้าแผนก ADIP'
//  ทั้งที่ฐานเก็บเป็น uuid) แล้ว "ปิดบั๊กของหน้าจอเอาไว้เอง" —
// เทสต์ผ่านสวยงามทั้งที่ของจริงแสดงผลผิด
import type { Database } from '../lib/database.types';

type T = Database['public']['Tables'];
type V = Database['public']['Views'];

const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
const date = (n: number) => day(n).slice(0, 10);
const STAMP = day(-200);

const USER = 'aaaaaaaa-0000-4000-8000-00000000000f';

export const FIXTURE_USER = { id: USER, email: 'somchai@fujita-rashi.co.th' };

export const MEMBER: T['ems_member']['Row'] = {
  user_id: USER, full_name: 'สมชาย ผู้ดูแลระบบ', department: 'ISO', role: 'admin',
  active: true, created_at: STAMP, department_id: null, job_level: 'manager', reports_to: null,
};

export const FIXTURES = {
  users: [{ id: USER, full_name_th: 'สมชาย ผู้ดูแลระบบ' }],

  ems_member: [MEMBER],

  ems_demo_status: {
    rows_seeded: 99, is_active: true, seeded_at: day(-1),
  } satisfies V['ems_demo_status']['Row'],

  ems_andon: {
    nc_open: 9, nc_late: 3, ca_unverified: 1, aspect_pending: 1, dept_no_aspect: 6,
    overdue_total: 3, due_30d: 3, doc_blockers: 1, gap_alerts: 7,
  } satisfies V['ems_andon']['Row'],

  ems_dashboard: [
    { sort_order: 1, module_key: 'context', title_th: 'บริบทองค์กร', clause_no: '4.1', page: 'context', total: 6, attention: 2, attention_label: 'ที่เป็นสภาวะแวดล้อม', ok_percent: 67, tone: 'stop' },
    { sort_order: 2, module_key: 'party', title_th: 'ผู้มีส่วนได้ส่วนเสีย', clause_no: '4.2', page: 'party', total: 5, attention: 3, attention_label: 'ที่ยกเป็นพันธะแล้ว', ok_percent: 40, tone: 'stop' },
    { sort_order: 3, module_key: 'aspect', title_th: 'ลักษณะปัญหาสิ่งแวดล้อม', clause_no: '6.1.2', page: 'aspects', total: 7, attention: 1, attention_label: 'ยังไม่ตัดสินนัยสำคัญ', ok_percent: 86, tone: 'warn' },
    { sort_order: 4, module_key: 'legal', title_th: 'พันธะการปฏิบัติ', clause_no: '6.1.3', page: 'legal', total: 6, attention: 1, attention_label: 'รออัปเดตฉบับแก้ไข', ok_percent: 83, tone: 'warn' },
    { sort_order: 5, module_key: 'risk', title_th: 'ความเสี่ยงและโอกาส', clause_no: '6.1.4', page: 'risk', total: 5, attention: 4, attention_label: 'ยังไม่มีแผนรองรับ', ok_percent: 20, tone: 'stop' },
    { sort_order: 6, module_key: 'objective', title_th: 'วัตถุประสงค์และตัวชี้วัด', clause_no: '6.2', page: 'obj', total: 4, attention: 1, attention_label: 'ยังไม่ผูกตัวชี้วัด', ok_percent: 75, tone: 'warn' },
    { sort_order: 7, module_key: 'document', title_th: 'ทะเบียนเอกสาร', clause_no: '7.5', page: 'docs', total: 4, attention: 1, attention_label: 'ที่ต้องแก้ก่อนอนุมัติ', ok_percent: 75, tone: 'warn' },
    { sort_order: 8, module_key: 'emergency', title_th: 'เตรียมพร้อมภาวะฉุกเฉิน', clause_no: '8.2', page: 'emerg', total: 4, attention: 2, attention_label: 'ยังไม่เคยซ้อม', ok_percent: 50, tone: 'stop' },
    { sort_order: 9, module_key: 'calibration', title_th: 'สอบเทียบเครื่องมือวัด', clause_no: '9.1.1', page: 'cal', total: 4, attention: 1, attention_label: 'เลยกำหนดสอบเทียบ', ok_percent: 75, tone: 'warn' },
    { sort_order: 10, module_key: 'audit', title_th: 'ตรวจติดตามภายใน', clause_no: '9.2', page: 'audit', total: 2, attention: 1, attention_label: 'ยังไม่รายงานผล', ok_percent: 50, tone: 'stop' },
    { sort_order: 11, module_key: 'capa', title_th: 'การแก้ไขและป้องกัน', clause_no: '10.2', page: 'capa', total: 10, attention: 9, attention_label: 'ที่ยังไม่ปิด', ok_percent: 10, tone: 'stop' },
  ] satisfies V['ems_dashboard']['Row'][],

  ems_gap_alert: [
    { clause_no: '4.3', issue: 'ขอบเขต EMS ยังไม่มีฉบับปัจจุบัน' },
    { clause_no: '5.3', issue: 'ยังไม่ได้มอบหมายผู้รับผิดชอบตามข้อ 5.3 a) หรือ b)' },
    { clause_no: '6.1.2', issue: 'มีลักษณะปัญหาที่ยังไม่ได้ตัดสินนัยสำคัญ' },
    { clause_no: '8.2', issue: 'มีสถานการณ์ฉุกเฉินที่ยังไม่เคยซ้อมแผน' },
    { clause_no: '9.1.1', issue: 'มีเครื่องมือวัดที่เลยกำหนดสอบเทียบ' },
  ] satisfies V['ems_gap_alert']['Row'][],

  ems_due_soon: [
    { kind: 'ทบทวนพันธะการปฏิบัติ', clause_no: '6.1.3', page: 'legal', ref_code: 'LG-CS-001', title: 'การแจ้งข้อเท็จจริงการครอบครองวัตถุอันตราย', department: null, due_date: date(-15), days_left: -15 },
    { kind: 'สอบเทียบเครื่องมือ', clause_no: '9.1.1', page: 'cal', ref_code: 'EQ-004', title: 'เครื่องวัดค่า pH น้ำทิ้ง', department: 'บ่อบำบัดสุดท้าย', due_date: date(-3), days_left: -3 },
    { kind: 'ทบทวนพันธะการปฏิบัติ', clause_no: '6.1.3', page: 'legal', ref_code: 'LG-WW-002', title: 'ประกาศกรมโรงงานฯ การรายงานผลตรวจวัดน้ำทิ้ง', department: null, due_date: date(12), days_left: 12 },
    { kind: 'ตรวจติดตามภายใน', clause_no: '9.2', page: 'audit', ref_code: 'IA-2569-02', title: 'ยืนยันความสอดคล้องข้อ 9 และ 10', department: 'WL · PE · PUR · ISO', due_date: date(41), days_left: 41 },
  ] satisfies V['ems_due_soon']['Row'][],

  ems_context_issue: [
    { id: 'dd01', direction: 'external', topic: 'มาตรฐานน้ำทิ้งของกรมโรงงานเข้มขึ้น', description: 'ค่ามาตรฐานโลหะหนักในน้ำทิ้งถูกปรับลดในประกาศฉบับใหม่ มีผลกับกระบวนการชุบ', is_env_condition: false, env_condition: null, affects_outcome: 'ต้องปรับปรุงระบบบำบัดก่อนประกาศมีผล มิฉะนั้นจะปฏิบัติตามพันธะไม่ได้', reviewed_at: date(-40), created_by: null, created_at: STAMP, updated_at: STAMP },
    { id: 'dd03', direction: 'external', topic: 'อุณหภูมิสูงขึ้นและภัยแล้งในพื้นที่', description: 'ปริมาณน้ำดิบในพื้นที่ลดลงต่อเนื่องในฤดูร้อน', is_env_condition: true, env_condition: 'climate_change', affects_outcome: 'กระทบความต่อเนื่องของกระบวนการล้างชิ้นงาน', reviewed_at: date(-25), created_by: null, created_at: STAMP, updated_at: STAMP },
    { id: 'dd04', direction: 'external', topic: 'พื้นที่ชุ่มน้ำใกล้จุดระบายน้ำ', description: 'แหล่งรับน้ำระบายอยู่ติดพื้นที่ที่มีความหลากหลายทางชีวภาพ', is_env_condition: true, env_condition: 'biodiversity', affects_outcome: 'เพิ่มความรุนแรงของผลกระทบหากเกิดเหตุน้ำเสียหลุดออก', reviewed_at: null, created_by: null, created_at: STAMP, updated_at: STAMP },
    { id: 'dd06', direction: 'internal', topic: 'อัตราการหมุนเวียนพนักงานหน้างานสูง', description: 'พนักงานใหม่เข้ามาแทนบ่อย ทำให้ความสม่ำเสมอของการปฏิบัติงานลดลง', is_env_condition: false, env_condition: null, affects_outcome: null, reviewed_at: null, created_by: null, created_at: STAMP, updated_at: STAMP },
  ] satisfies T['ems_context_issue']['Row'][],

  ems_interested_party: [
    { id: 'pp1', name: 'กรมโรงงานอุตสาหกรรม', category: 'หน่วยงานกำกับ', relevance: 'ออกใบอนุญาตและกำหนดมาตรฐานน้ำทิ้งและอากาศ', created_at: STAMP },
    { id: 'pp3', name: 'ลูกค้า OEM ญี่ปุ่น', category: 'ลูกค้า', relevance: 'กำหนดข้อกำหนดด้านสิ่งแวดล้อมในสัญญาจัดซื้อ', created_at: STAMP },
  ] satisfies T['ems_interested_party']['Row'][],

  ems_party_need: [
    { id: 'pn1', party_id: 'pp1', need: 'ส่งรายงานผลตรวจวัดคุณภาพน้ำทิ้งทุก 6 เดือน', becomes_obligation: true, decided_by: USER, decided_at: date(-88), created_at: STAMP },
    { id: 'pn4', party_id: 'pp3', need: 'ขอเพิ่มรอบอบรมการใช้สารเคมี', becomes_obligation: false, decided_by: null, decided_at: date(-60), created_at: STAMP },
  ] satisfies T['ems_party_need']['Row'][],

  ems_department_tree: [
    { id: 'd1', code: 'ISO', name_en: 'ISO', name_th: 'ระบบมาตรฐาน ISO', parent_id: null, org_line: 'admin', is_production: false, sort_order: 10, depth: 1, path: 'ISO' },
    { id: 'd2', code: 'QA', name_en: 'QA, QC', name_th: 'ประกันและควบคุมคุณภาพ', parent_id: null, org_line: 'plant', is_production: false, sort_order: 70, depth: 1, path: 'QA' },
    { id: 'd3', code: 'NNC', name_en: 'Nut nozzle, CNC', name_th: 'นัตนอซเซิลและ CNC', parent_id: null, org_line: 'plant', is_production: true, sort_order: 80, depth: 1, path: 'NNC' },
    { id: 'd4', code: 'MTN', name_en: 'Maintenance', name_th: 'ซ่อมบำรุง', parent_id: null, org_line: 'plant', is_production: true, sort_order: 90, depth: 1, path: 'MTN' },
  ] satisfies V['ems_department_tree']['Row'][],

  ems_dept_without_aspect: [
    { code: 'NNC', name_en: 'Nut nozzle, CNC', name_th: 'นัตนอซเซิลและ CNC' },
    { code: 'MTN', name_en: 'Maintenance', name_th: 'ซ่อมบำรุง' },
  ] satisfies V['ems_dept_without_aspect']['Row'][],

  processes: [
    { id: 'pr1', site_id: 's1', code: 'EHS', name_th: 'การจัดการสิ่งแวดล้อม', name_en: 'Environmental Management', is_active: true },
    { id: 'pr2', site_id: 's1', code: 'PRD', name_th: 'การผลิต', name_en: 'Production', is_active: true },
  ] satisfies T['processes']['Row'][],

  ems_aspect: [
    { id: 'as1', code: 'ASP-ADIP-01', activity: 'ล้างชิ้นงานหลังชุบ', department: 'ADIP', aspect: 'ใช้น้ำประปาปริมาณมาก', impact: 'ลดปริมาณน้ำในแหล่งน้ำสาธารณะ', is_beneficial: false, lifecycle_stage: 'production', condition: 'normal', control_mode: 'control', significance: 'significant', significance_note: 'ปริมาณสูงและอยู่ในพื้นที่เสี่ยงภัยแล้ง', communicated_at: date(-30), created_by: null, created_at: STAMP, updated_at: STAMP },
    { id: 'as2', code: 'ASP-ADIP-02', activity: 'บ่อชุบผิวโลหะ', department: 'ADIP', aspect: 'น้ำเสียปนเปื้อนโลหะหนัก', impact: 'ปนเปื้อนแหล่งน้ำและระบบนิเวศปลายน้ำ', is_beneficial: false, lifecycle_stage: 'production', condition: 'emergency', control_mode: 'control', significance: 'significant', significance_note: 'ผลกระทบรุนแรงและมีกฎหมายกำกับโดยตรง', communicated_at: null, created_by: null, created_at: STAMP, updated_at: STAMP },
    { id: 'as4', code: 'ASP-HDR-02', activity: 'ขึ้นรูปหัวด้วยเครื่องปั๊ม', department: 'HDR', aspect: 'เสียงดังจากการปั๊มขึ้นรูป', impact: 'รบกวนชุมชนรอบโรงงาน', is_beneficial: false, lifecycle_stage: 'production', condition: 'normal', control_mode: 'control', significance: 'not_significant', significance_note: null, communicated_at: null, created_by: null, created_at: STAMP, updated_at: STAMP },
    { id: 'as6', code: 'ASP-PUR-01', activity: 'ขนส่งกากอุตสาหกรรมโดยผู้รับเหมา', department: 'PUR', aspect: 'การปล่อยก๊าซจากการขนส่ง', impact: 'เพิ่มก๊าซเรือนกระจก', is_beneficial: false, lifecycle_stage: 'transport', condition: 'normal', control_mode: 'influence', significance: 'pending', significance_note: null, communicated_at: null, created_by: null, created_at: STAMP, updated_at: STAMP },
    { id: 'as7', code: 'ASP-PE-01', activity: 'นำเศษโลหะกลับไปหลอมใหม่', department: 'PE', aspect: 'ส่งเศษโลหะเข้าสู่การรีไซเคิล', impact: 'ลดการใช้ทรัพยากรใหม่', is_beneficial: true, lifecycle_stage: 'end_of_life', condition: 'normal', control_mode: 'influence', significance: 'not_significant', significance_note: null, communicated_at: date(-50), created_by: null, created_at: STAMP, updated_at: STAMP },
  ] satisfies T['ems_aspect']['Row'][],

  ems_legal_category: [
    { code: 'WW', name_en: 'Wastewater', name_th: 'น้ำเสีย', sort_order: 1, active: true },
    { code: 'EV', name_en: 'Air Emission', name_th: 'อากาศ', sort_order: 2, active: true },
    { code: 'WD', name_en: 'Waste Disposal', name_th: 'ของเสีย', sort_order: 3, active: true },
    { code: 'CS', name_en: 'Chemical Safety', name_th: 'สารเคมี', sort_order: 4, active: true },
  ] satisfies T['ems_legal_category']['Row'][],

  ems_compliance_obligation: [
    { id: 'ob1', code: 'LG-WW-001', type: 'legal', title: 'ประกาศกระทรวงอุตสาหกรรม เรื่อง มาตรฐานน้ำทิ้งจากโรงงาน', source: 'ราชกิจจานุเบกษา', reference_url: null, how_it_applies: 'กำหนดค่ามาตรฐานน้ำทิ้งจากบ่อชุบก่อนระบายออกสู่รางสาธารณะ', responsible: USER, effective_from: date(-800), next_review: date(-6), party_need_id: 'pn1', active: true, created_at: STAMP, updated_at: STAMP, category_code: 'WW', doc_no: 'PD-EN-003', pending_update: true },
    { id: 'ob5', code: 'LG-CS-001', type: 'legal', title: 'การแจ้งข้อเท็จจริงการครอบครองวัตถุอันตราย', source: 'กรมโรงงานอุตสาหกรรม', reference_url: null, how_it_applies: 'สารเคมีในคลัง 6 รายการเข้าข่ายต้องแจ้งและต่ออายุตามรอบ', responsible: null, effective_from: date(-500), next_review: date(-15), party_need_id: null, active: true, created_at: STAMP, updated_at: STAMP, category_code: 'CS', doc_no: null, pending_update: false },
    { id: 'ob6', code: 'OB-CU-001', type: 'other', title: 'ข้อกำหนดด้านสิ่งแวดล้อมของลูกค้า OEM', source: 'สัญญาจัดซื้อ', reference_url: null, how_it_applies: 'ต้องส่งข้อมูลคาร์บอนฟุตพริ้นท์รายผลิตภัณฑ์ให้ลูกค้าภายในปี 2570', responsible: USER, effective_from: date(-200), next_review: date(30), party_need_id: null, active: true, created_at: STAMP, updated_at: STAMP, category_code: 'WD', doc_no: null, pending_update: false },
  ] satisfies T['ems_compliance_obligation']['Row'][],

  ems_compliance_evaluation: [
    { id: 'ev1', obligation_id: 'ob1', evaluated_at: date(-100), is_compliant: true, evidence: 'ผลตรวจวัดจากแล็บภายนอกอยู่ในเกณฑ์ทุกพารามิเตอร์', gap: null, action_id: null, next_due: date(-6), evaluated_by: USER, created_at: STAMP },
    { id: 'ev2', obligation_id: 'ob5', evaluated_at: date(-95), is_compliant: false, evidence: 'รายงานรอบล่าสุดส่งช้ากว่ากำหนด 9 วัน', gap: 'ไม่มีระบบเตือนล่วงหน้าก่อนถึงกำหนดส่ง', action_id: null, next_due: date(12), evaluated_by: null, created_at: STAMP },
  ] satisfies T['ems_compliance_evaluation']['Row'][],

  ems_risk_opportunity: [
    { id: 'rk1', kind: 'risk', title: 'น้ำทิ้งเกินมาตรฐานใหม่หลังประกาศมีผล', description: 'ค่ามาตรฐานโลหะหนักถูกปรับลด ระบบบำบัดปัจจุบันอาจรองรับไม่ไหว', from_issue_id: 'dd01', from_party_need_id: null, from_aspect_id: 'as2', from_obligation_id: 'ob1', likelihood: 4, severity: 5, level: 20, needs_action: true, created_at: STAMP, updated_at: STAMP },
    { id: 'rk4', kind: 'opportunity', title: 'ขายเศษโลหะเข้าสู่ระบบรีไซเคิลเป็นรายได้', description: 'ปริมาณเศษโลหะต่อเดือนมากพอที่จะทำสัญญาระยะยาว', from_issue_id: null, from_party_need_id: null, from_aspect_id: 'as7', from_obligation_id: null, likelihood: 4, severity: 2, level: 8, needs_action: false, created_at: STAMP, updated_at: STAMP },
  ] satisfies T['ems_risk_opportunity']['Row'][],

  ems_indicator: [
    { id: 'in1', code: 'IND-01', name_th: 'น้ำใช้ต่อชิ้นงาน', type: 'quantitative', unit: 'ลิตร/ชิ้น', formula: 'ปริมาณน้ำที่ใช้ในไลน์ล้าง ÷ จำนวนชิ้นงานที่ผ่านการล้าง', data_source: 'มิเตอร์น้ำไลน์ล้าง + ระบบนับชิ้นงาน', why_from: 'มาจากความเสี่ยงขาดแคลนน้ำ และลักษณะปัญหา ASP-ADIP-01', created_at: STAMP },
  ] satisfies T['ems_indicator']['Row'][],

  ems_objective: [
    { id: 'oj1', code: 'OBJ-2569-01', title: 'ลดปริมาณน้ำใช้ต่อชิ้นงานลง 15%', department: 'ADIP', baseline: 2.4, target: 2.04, unit: 'ลิตร/ชิ้น', indicator_id: 'in1', period_start: date(-200), period_end: date(160), consistent_with_policy: true, is_measurable: true, monitored: true, communicated_at: date(-190), updated_note: null, status: 'in_progress', created_at: STAMP, updated_at: STAMP },
    { id: 'oj4', code: 'OBJ-2569-04', title: 'พนักงานหน้างานเข้าใจลักษณะปัญหาที่มีนัยสำคัญของแผนกตนเอง', department: 'ISO', baseline: null, target: null, unit: null, indicator_id: null, period_start: date(-200), period_end: date(160), consistent_with_policy: true, is_measurable: false, monitored: false, communicated_at: null, updated_note: null, status: 'planned', created_at: STAMP, updated_at: STAMP },
  ] satisfies T['ems_objective']['Row'][],

  ems_lca_study: [
    { id: 'lc1', code: 'LCA-2569-01', product: 'หัวน็อตชุบสังกะสี รุ่น FR-1180', functional_unit: 'ต่อ 1,000 ชิ้นที่ส่งมอบ', scope_note: 'ตั้งแต่รับวัตถุดิบถึงส่งมอบหน้าโรงงาน (cradle-to-gate)', period_start: date(-200), period_end: date(-20), responsible: null, created_at: STAMP, updated_at: STAMP },
  ] satisfies T['ems_lca_study']['Row'][],

  ems_lca_stage_impact: [
    { id: 'li1', study_id: 'lc1', stage: 'raw_material', aspect_id: null, indicator: 'ก๊าซเรือนกระจก', unit: 'kgCO₂e', value: 412, data_source: 'ข้อมูลจากผู้ส่งมอบเหล็ก (EPD ปี 2568)', is_estimate: false, note: null, created_at: STAMP },
    { id: 'li4', study_id: 'lc1', stage: 'transport', aspect_id: null, indicator: 'ก๊าซเรือนกระจก', unit: 'kgCO₂e', value: 38, data_source: 'ประมาณจากระยะทางเฉลี่ยและค่ามาตรฐานการปล่อย', is_estimate: true, note: 'ยังไม่ได้ข้อมูลจริงจากผู้ขนส่ง', created_at: STAMP },
  ] satisfies T['ems_lca_stage_impact']['Row'][],

  ems_operational_control: [
    { id: 'oc1', process_name: 'ชุบผิวและล้างชิ้นงาน', department: 'ADIP', aspect_id: 'as2', operating_criteria: 'ค่า pH น้ำก่อนระบาย 6.5–8.5 · ตรวจทุก 4 ชั่วโมง', control_method: 'ระบบบำบัดอัตโนมัติ + บันทึกค่าโดยผู้ปฏิบัติงาน', hierarchy: 'engineering', lifecycle_stage: 'production', responsible: USER, created_at: STAMP, updated_at: STAMP },
    { id: 'oc3', process_name: 'ล้างชิ้นงาน', department: 'ADIP', aspect_id: 'as1', operating_criteria: 'ใช้หัวพ่นอัตราไหลไม่เกิน 4 ลิตร/นาที', control_method: 'ปิดวาล์วเมื่อไม่ใช้งาน + สอนงานประจำกะ', hierarchy: 'administrative', lifecycle_stage: 'production', responsible: null, created_at: STAMP, updated_at: STAMP },
    { id: 'oc4', process_name: 'จัดการของเสียอันตราย', department: 'WL', aspect_id: 'as7', operating_criteria: 'แยกประเภทตามรหัสของเสีย · เก็บในโรงงานไม่เกิน 90 วัน', control_method: 'พื้นที่จัดเก็บเฉพาะ + ทะเบียนคุมปริมาณ', hierarchy: null, lifecycle_stage: 'end_of_life', responsible: null, created_at: STAMP, updated_at: STAMP },
  ] satisfies T['ems_operational_control']['Row'][],

  ems_emergency_scenario: [
    { id: 'es1', code: 'EM-001', title: 'สารเคมีหกรั่วไหลในคลังวัตถุดิบ', aspect_id: 'as2', potential_impact: 'ปนเปื้อนดินและน้ำใต้ดิน · อันตรายต่อผู้ปฏิบัติงาน', prevention_plan: 'ถาดรองรับ 110% + ตรวจพื้นที่ประจำสัปดาห์', response_plan: 'ใช้ชุดดูดซับ · กั้นพื้นที่ · แจ้งหัวหน้ากะทันที', test_frequency_months: 6, last_reviewed_at: date(-70), responsible: USER, created_at: STAMP, updated_at: STAMP },
    { id: 'es4', code: 'EM-004', title: 'ระบบบำบัดน้ำเสียหยุดทำงาน', aspect_id: 'as2', potential_impact: 'น้ำทิ้งไม่ผ่านเกณฑ์ถูกระบายออก', prevention_plan: 'บำรุงรักษาเชิงป้องกันรายเดือน', response_plan: 'หยุดไลน์ชุบ · กักน้ำในบ่อสำรอง · แจ้งกรมโรงงานหากเกิน 24 ชม.', test_frequency_months: null, last_reviewed_at: null, responsible: null, created_at: STAMP, updated_at: STAMP },
  ] satisfies T['ems_emergency_scenario']['Row'][],

  ems_emergency_event: [
    { id: 'ee1', scenario_id: 'es1', is_drill: true, occurred_at: day(-70), participants: 'กะเช้า 18 คน', outcome: 'ควบคุมพื้นที่ได้ใน 6 นาที', lessons: 'ชุดดูดซับวางไกลจุดเสี่ยงเกินไป', plan_revised: true, revised_at: date(-65), created_at: STAMP },
    { id: 'ee2', scenario_id: 'es4', is_drill: false, occurred_at: day(-200), participants: 'กะดึก', outcome: 'น้ำล้น 40 ลิตร กักคืนได้ทั้งหมด', lessons: 'เซ็นเซอร์ระดับน้ำไม่ส่งสัญญาณเสียงในห้องควบคุม', plan_revised: false, revised_at: null, created_at: STAMP },
  ] satisfies T['ems_emergency_event']['Row'][],

  ems_external_provider: [
    { id: 'ep1', name: 'บจก. รักษ์สิ่งแวดล้อม เซอร์วิส', provided_what: 'ขนส่งและกำจัดกากอุตสาหกรรม', control_mode: 'control', env_requirements: 'ต้องมีใบอนุญาต วก.2 และส่งใบกำกับการขนส่งคืนภายใน 7 วัน', communicated_at: date(-120), evaluated_at: date(-60), evaluation_result: 'ผ่าน · มีข้อสังเกตเรื่องความล่าช้าของเอกสาร', active: true, created_at: STAMP },
    { id: 'ep3', name: 'หจก. ช่างรับเหมาซ่อมบำรุง', provided_what: 'งานซ่อมบำรุงเครื่องจักรในพื้นที่ผลิต', control_mode: 'influence', env_requirements: null, communicated_at: null, evaluated_at: null, evaluation_result: null, active: true, created_at: STAMP },
  ] satisfies T['ems_external_provider']['Row'][],

  ems_measuring_equipment: [
    { id: 'eq1', code: 'EQ-004', name: 'เครื่องวัดค่า pH น้ำทิ้ง', location: 'บ่อบำบัดสุดท้าย', calibrated_at: date(-368), calibration_due: date(-3), certificate_no: 'CAL-2568-441', active: true, created_at: STAMP },
    { id: 'eq4', code: 'EQ-023', name: 'เครื่องวัดความดังเสียง', location: 'ห้องเครื่องมือ', calibrated_at: date(-330), calibration_due: date(35), certificate_no: null, active: true, created_at: STAMP },
  ] satisfies T['ems_measuring_equipment']['Row'][],

  ems_monitoring_plan: [
    { id: 'mp1', what: 'ค่า pH น้ำทิ้งก่อนระบาย', method: 'เครื่องวัด pH แบบต่อเนื่อง', criteria: '6.5–8.5', indicator_id: null, frequency: 'ทุก 4 ชั่วโมง', analysis_when: 'สรุปรายสัปดาห์', equipment_id: 'eq1', aspect_id: 'as2', responsible: USER, active: true, created_at: STAMP },
    { id: 'mp4', what: 'คุณภาพอากาศจากปล่องระบาย', method: 'จ้างห้องปฏิบัติการภายนอกตรวจวัด', criteria: null, indicator_id: null, frequency: 'ทุก 6 เดือน', analysis_when: 'เมื่อได้ผลจากห้องปฏิบัติการ', equipment_id: null, aspect_id: null, responsible: null, active: true, created_at: STAMP },
  ] satisfies T['ems_monitoring_plan']['Row'][],

  ems_monitoring_result: [
    { id: 'mr2', plan_id: 'mp1', measured_at: day(-2), value: 8.9, text_value: null, meets_criteria: false, analysis: 'เกินเกณฑ์ช่วงกะดึก · เปิดเรื่องความไม่สอดคล้องแล้ว', recorded_by: null, created_at: STAMP },
    { id: 'mr5', plan_id: 'mp4', measured_at: day(-40), value: null, text_value: 'ทุกพารามิเตอร์ต่ำกว่าเกณฑ์', meets_criteria: true, analysis: 'ผลจากห้องปฏิบัติการภายนอก เลขที่รายงาน 2569/1180', recorded_by: null, created_at: STAMP },
  ] satisfies T['ems_monitoring_result']['Row'][],

  ems_audit_programme: [
    { id: 'ap1', year: 2569, title: 'โปรแกรมตรวจติดตามภายใน ปี 2569', frequency: 'ปีละ 2 รอบ', methods: 'สัมภาษณ์ · ตรวจเอกสาร · ตรวจพื้นที่', considered_importance: true, considered_changes: true, considered_prior_results: true, approved_by: USER, created_at: STAMP },
    { id: 'ap2', year: 2568, title: 'โปรแกรมตรวจติดตามภายใน ปี 2568', frequency: 'ปีละ 1 รอบ', methods: 'ตรวจเอกสาร · ตรวจพื้นที่', considered_importance: true, considered_changes: false, considered_prior_results: false, approved_by: null, created_at: STAMP },
  ] satisfies T['ems_audit_programme']['Row'][],

  ems_audit: [
    { id: 'au1', programme_id: 'ap1', code: 'IA-2569-01', objective: 'ยืนยันความสอดคล้องข้อ 6 และ 8 ในสายการผลิต', criteria: 'ISO 14001:2026 · ระเบียบปฏิบัติภายใน', scope: 'ADIP · HDR · NNC', lead_auditor: USER, planned_date: date(-60), actual_date: date(-58), status: 'reported', reported_at: date(-50), created_at: STAMP },
    { id: 'au2', programme_id: 'ap1', code: 'IA-2569-02', objective: 'ยืนยันความสอดคล้องข้อ 9 และ 10', criteria: 'ISO 14001:2026', scope: 'WL · PE · PUR · ISO', lead_auditor: null, planned_date: date(41), actual_date: null, status: 'planned', reported_at: null, created_at: STAMP },
  ] satisfies T['ems_audit']['Row'][],

  ems_audit_finding: [
    { id: 'af1', audit_id: 'au1', clause_no: '8.1', kind: 'minor_nc', statement: 'ถังขยะอันตรายไม่ติดป้ายชี้บ่งตามที่กำหนดใน WI-WL-009', evidence: 'ตรวจพบ 3 ถังที่จุดรวบรวมโซน B', area: 'คลังของเสีย', created_at: STAMP, standard: 'ISO14001' },
    { id: 'af4', audit_id: 'au1', clause_no: '6.2', kind: 'ofi', statement: 'ควรแสดงความคืบหน้าวัตถุประสงค์ที่บอร์ดหน้างานให้เห็นทุกกะ', evidence: null, area: 'ADIP', created_at: STAMP, standard: 'ISO14001' },
    { id: 'af5', audit_id: 'au1', clause_no: '8.2', kind: 'conformity', statement: 'แผนตอบสนองภาวะฉุกเฉินติดตั้งครบทุกจุดเสี่ยงและมีการซ้อมตามรอบ', evidence: 'ตรวจพื้นที่ + บันทึกการซ้อม', area: 'คลังวัตถุดิบ', created_at: STAMP, standard: 'ISO14001' },
  ] satisfies T['ems_audit_finding']['Row'][],

  ems_nonconformity: [
    { id: 'nc1', code: 'NC-2569-031', source: 'ตรวจพื้นที่ประจำสัปดาห์', audit_finding_id: null, clause_no: '8.1', description: 'น้ำล้างชิ้นงานจากบ่อชุบรั่วลงรางระบายก่อนเข้าระบบบำบัด', detected_at: date(-2), correction: null, consequences_handled: null, cause_analysis: null, similar_checked: false, status: 'open', responsible: USER, created_at: STAMP, updated_at: STAMP, standard: 'ISO14001' },
    { id: 'nc3', code: 'NC-2569-028', source: 'ประเมินการปฏิบัติตามกฎหมาย', audit_finding_id: null, clause_no: '6.1.3', description: 'รายงานตรวจวัดคุณภาพอากาศปล่องส่งช้ากว่ากำหนดของกรมโรงงาน', detected_at: date(-11), correction: 'ส่งรายงานย้อนหลังพร้อมหนังสือชี้แจงแล้ว', consequences_handled: 'ยืนยันกับกรมโรงงานว่าไม่มีบทลงโทษเพิ่มเติม', cause_analysis: null, similar_checked: false, status: 'corrected', responsible: null, created_at: STAMP, updated_at: STAMP, standard: 'ISO14001' },
    { id: 'nc5', code: 'NC-2569-024', source: 'ตรวจติดตามภายใน', audit_finding_id: 'af1', clause_no: '8.1', description: 'เศษโลหะจากไลน์ CNC ปนกับขยะทั่วไปที่จุดรวบรวม', detected_at: date(-16), correction: 'คัดแยกใหม่ทั้งหมดแล้ว', consequences_handled: 'ชั่งปริมาณที่ปนและแจ้งผู้รับกำจัด', cause_analysis: 'จุดรวบรวมไม่มีถังแยกประเภทและป้ายไม่ชัดเจน', similar_checked: false, status: 'cause_analysed', responsible: USER, created_at: STAMP, updated_at: STAMP, standard: 'ISO14001' },
    { id: 'nc7', code: 'NC-2569-019', source: 'ผู้ส่งมอบภายนอก', audit_finding_id: null, clause_no: '8.1', description: 'ผู้รับเหมาขนกากอุตสาหกรรมไม่ได้ส่งใบกำกับการขนส่งคืน', detected_at: date(-24), correction: 'ทวงใบกำกับครบทุกเที่ยวแล้ว', consequences_handled: 'ยืนยันปลายทางกำจัดกับผู้รับเหมา', cause_analysis: 'สัญญาไม่ได้ระบุกำหนดเวลาส่งคืนเอกสาร', similar_checked: true, status: 'ca_implemented', responsible: null, created_at: STAMP, updated_at: STAMP, standard: 'ISO14001' },
    { id: 'nc9', code: 'NC-2569-011', source: 'ตรวจติดตามภายใน', audit_finding_id: null, clause_no: '6.2', description: 'เปลี่ยนหัวพ่นล้างเป็นแบบประหยัดน้ำ รอวัดผลการใช้น้ำ 1 เดือน', detected_at: date(-45), correction: 'เปลี่ยนครบทุกจุดแล้ว', consequences_handled: 'ไม่มีผลกระทบค้างอยู่', cause_analysis: 'หัวพ่นเดิมมีอัตราไหลสูงเกินความจำเป็น', similar_checked: true, status: 'verified', responsible: USER, created_at: STAMP, updated_at: STAMP, standard: 'ISO14001' },
    { id: 'nca', code: 'NC-2569-004', source: 'ตรวจติดตามภายใน', audit_finding_id: null, clause_no: '8.1', description: 'ติดตั้งถาดรองสารเคมีคลังวัตถุดิบ ยืนยันผลแล้วไม่เกิดซ้ำ', detected_at: date(-68), correction: 'ติดตั้งครบทุกภาชนะแล้ว', consequences_handled: 'ทำความสะอาดพื้นที่ที่ปนเปื้อนแล้ว', cause_analysis: 'ไม่มีข้อกำหนดเรื่องถาดรองในวิธีปฏิบัติงานคลัง', similar_checked: true, status: 'closed', responsible: null, created_at: STAMP, updated_at: STAMP, standard: 'ISO14001' },
  ] satisfies T['ems_nonconformity']['Row'][],

  ems_corrective_action: [
    { id: 'ca1', nc_id: 'nc7', action: 'แก้สัญญาให้ระบุกำหนดส่งใบกำกับภายใน 7 วัน', responsible: null, due_date: date(5), completed_at: null, effectiveness_review: null, reviewed_at: null, is_effective: null, ems_change_id: null, created_at: STAMP },
    { id: 'ca3', nc_id: 'nc9', action: 'เปลี่ยนหัวพ่นประหยัดน้ำทั้งไลน์', responsible: USER, due_date: date(-20), completed_at: date(-22), effectiveness_review: 'ปริมาณน้ำลดลง 18% เทียบกับเดือนก่อนหน้า', reviewed_at: date(-5), is_effective: true, ems_change_id: null, created_at: STAMP },
  ] satisfies T['ems_corrective_action']['Row'][],

  ems_management_review: [
    { id: 'mv1', code: 'MR-2569-01', held_at: date(-120), attendees: 'กรรมการผู้จัดการ · ผู้จัดการทุกแผนก · ผู้แทนฝ่ายบริหาร', input_prior_actions: 'ติดตามการดำเนินการจากการทบทวนปี 2568 ครบทั้ง 6 รายการ', input_changes: 'ประกาศมาตรฐานน้ำทิ้งฉบับใหม่ · ลูกค้าญี่ปุ่นขอข้อมูลคาร์บอน', input_objectives_status: 'บรรลุ 2 จาก 4 วัตถุประสงค์', input_performance: 'ค่า pH เกินเกณฑ์ 2 ครั้งในรอบ · ของเสียอันตรายลดลง 8%', input_resources: 'ขออนุมัติงบปรับปรุงระบบบำบัด 1.2 ล้านบาท', input_communications: null, input_improvement_ops: 'เปลี่ยนหัวพ่นประหยัดน้ำทั้งไลน์', out_conclusion: 'ระบบยังเหมาะสมและมีประสิทธิผล แต่ต้องเร่งเรื่องระบบบำบัด', out_improvement_decisions: 'อนุมัติเปลี่ยนหัวพ่นทั้งไลน์ภายในไตรมาสหน้า', out_change_decisions: 'เพิ่มรอบตรวจติดตามภายในเป็นปีละ 2 รอบ', out_unmet_objective_actions: 'มอบหมายแผนก ISO ทบทวนวิธีวัดวัตถุประสงค์ที่ยังวัดผลไม่ได้', out_integration_ops: null, out_strategic_implications: null, chaired_by: USER, created_at: STAMP },
  ] satisfies T['ems_management_review']['Row'][],

  ems_di_coverage: [
    { clause_no: '4.3', title_th: 'ขอบเขตของระบบการจัดการสิ่งแวดล้อม', di_summary_th: 'ขอบเขตต้องเป็นเอกสารและเปิดให้ผู้มีส่วนได้ส่วนเสียเข้าถึงได้', module_key: 'scope', has_linked_document: false },
    { clause_no: '6.1.2', title_th: 'ลักษณะปัญหาสิ่งแวดล้อม', di_summary_th: 'ลักษณะปัญหา เกณฑ์ความมีนัยสำคัญ และผลการประเมิน', module_key: 'aspect', has_linked_document: true },
    { clause_no: '9.1.2', title_th: 'การประเมินการปฏิบัติตาม', di_summary_th: 'หลักฐานผลการประเมินการปฏิบัติตามพันธะ', module_key: 'legal', has_linked_document: false },
  ] satisfies V['ems_di_coverage']['Row'][],

  document_check_summary: [
    { revision_id: 'rv1', document_no: 'PD-EN-003', title_th: 'การควบคุมคุณภาพน้ำทิ้ง', revision_label: 'Rev.02', status: 'in_review', compliance_score: 62, blocker: 1, major: 2, minor: 1, checked_at: day(-1) },
    { revision_id: 'rv3', document_no: 'FM-EN-012', title_th: 'แบบบันทึกตรวจพื้นที่ด้านสิ่งแวดล้อม', revision_label: 'Rev.01', status: 'approved', compliance_score: 100, blocker: 0, major: 0, minor: 0, checked_at: day(-6) },
  ] satisfies V['document_check_summary']['Row'][],

  document_check_findings: [
    { id: 'fd1', revision_id: 'rv1', item_code: 'B3', layer: 'B_ORG', severity: 'blocker', problem_th: 'เอกสารยังไม่ผูกกับข้อกำหนด ISO 14001 ข้อใดเลย', fix_th: 'เลือกข้อกำหนดที่เอกสารนี้รองรับอย่างน้อย 1 ข้อ ในหน้าทะเบียนเอกสาร', evidence: 'document_clause_links = 0', checked_at: day(-1) },
    { id: 'fd2', revision_id: 'rv1', item_code: 'A2', layer: 'A_ISO', severity: 'major', problem_th: 'ไฟล์เป็นภาพสแกน ไม่มีชั้นข้อความให้ค้นหาได้', fix_th: 'ส่งไฟล์ต้นฉบับที่แปลงจากไฟล์งานโดยตรง หรือทำ OCR ก่อนอัปโหลด', evidence: 'อ่านได้ 14 ตัวอักษรต่อหน้า จาก 6 หน้า', checked_at: day(-1) },
    { id: 'fd3', revision_id: 'rv1', item_code: 'B4', layer: 'B_ORG', severity: 'major', problem_th: 'หัวกระดาษในไฟล์เขียนว่า PD-EN-3 ไม่ตรงกับเลขที่ในทะเบียน', fix_th: 'แก้หัวกระดาษให้เป็น PD-EN-003 ให้ตรงกับทะเบียน แล้วอัปโหลดใหม่', evidence: "พบ 'PD-EN-3 Rev.02' ที่หน้า 1", checked_at: day(-1) },
    { id: 'fd4', revision_id: 'rv1', item_code: 'A7', layer: 'A_ISO', severity: 'minor', problem_th: 'ไม่ได้ระบุผู้ทบทวนก่อนอนุมัติ', fix_th: 'กรอกชื่อผู้ทบทวนในข้อมูลฉบับแก้ไข', evidence: null, checked_at: day(-1) },
  ] satisfies T['document_check_findings']['Row'][],

  document_approval_gate: {
    revision_id: 'rv1', document_no: 'PD-EN-003', title_th: 'การควบคุมคุณภาพน้ำทิ้ง',
    revision_label: 'Rev.02', status: 'in_review', compliance_score: 62, blockers: 1, majors: 2,
    can_approve: false,
    gate_reason: 'อนุมัติไม่ได้ — มีข้อบกพร่องระดับต้องแก้ก่อนอนุมัติ 1 ข้อ ต้องแก้ให้ครบก่อน',
  } satisfies V['document_approval_gate']['Row'],
};
