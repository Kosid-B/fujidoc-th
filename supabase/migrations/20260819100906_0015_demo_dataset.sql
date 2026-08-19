-- =====================================================================
-- 0015 — ชุดข้อมูลสาธิต ที่ลบออกได้หมดและมองเห็นได้ว่าเป็นข้อมูลสาธิต
--
-- ทำไมต้องมี: ระบบที่เปิดมาแล้วว่างทุกหน้า ประเมินไม่ได้ว่าหน้าตาการใช้งานจริงเป็นยังไง
-- ทำไมต้องแยก: ข้อมูลใน ISO คือ "หลักฐาน" ถ้าปนกับของจริงแล้วแยกไม่ออก
--              ผู้ตรวจอาจหยิบข้อมูลที่แต่งขึ้นไปเป็นหลักฐาน ซึ่งร้ายแรงกว่าไม่มีข้อมูลเลย
--
-- กลไก: ทุกแถวถูกจดไว้ใน ems_demo_row → ลบออกได้ครบโดยไม่แตะข้อมูลจริงที่เพิ่มทีหลัง
--       และ ems_demo_status ให้หน้าจอขึ้นแถบเตือนตลอดเวลาที่ยังมีข้อมูลสาธิตอยู่
--
-- ไม่กรอกช่องผู้รับผิดชอบ (uuid ที่ชี้ไป users) โดยตั้งใจ — ยังไม่มีบัญชีพนักงานจริง
-- และไม่สร้างบัญชีปลอมขึ้นมาเพื่อความสวยงามของหน้าจอ
-- =====================================================================

create table if not exists public.ems_demo_row (
  table_name text not null,
  row_id     uuid not null,
  seeded_at  timestamptz not null default now(),
  primary key (table_name, row_id)
);
alter table public.ems_demo_row enable row level security;
drop policy if exists ems_demo_row_read on public.ems_demo_row;
create policy ems_demo_row_read on public.ems_demo_row
  for select to authenticated using (ems_private.ems_is_member());

create or replace view public.ems_demo_status
with (security_invoker = true) as
  select count(*)::bigint as rows_seeded,
         count(*) > 0      as is_active,
         min(seeded_at)    as seeded_at
    from public.ems_demo_row;

comment on view public.ems_demo_status is
  'ระบบกำลังแสดงข้อมูลสาธิตอยู่หรือไม่ · หน้าจอใช้ค่านี้ขึ้นแถบเตือน';

-- ─────────────────────────────────────────────────────────────────────
create or replace function public.ems_demo_seed()
returns bigint
language plpgsql
security definer
set search_path = public, ems_private, pg_temp
as $fn$
declare n bigint;
begin
  if not ems_private.ems_is_admin() then
    raise exception 'ต้องเป็นผู้ดูแลระบบ EMS จึงจะโหลดข้อมูลสาธิตได้';
  end if;
  if exists (select 1 from public.ems_demo_row) then
    raise exception 'มีข้อมูลสาธิตอยู่แล้ว — ลบด้วย ems_demo_purge() ก่อนถ้าจะโหลดใหม่';
  end if;

  -- 4.1 บริบทองค์กร
  insert into ems_context_issue (id, direction, topic, description, is_env_condition, env_condition, affects_outcome, reviewed_at) values
   ('dd000001-0000-4000-8000-000000000001','external','มาตรฐานน้ำทิ้งของกรมโรงงานเข้มขึ้น','ค่ามาตรฐานโลหะหนักในน้ำทิ้งถูกปรับลดในประกาศฉบับใหม่ มีผลกับกระบวนการชุบ',false,null,'ต้องปรับปรุงระบบบำบัดก่อนประกาศมีผล มิฉะนั้นจะปฏิบัติตามพันธะไม่ได้',current_date - 40),
   ('dd000001-0000-4000-8000-000000000002','external','ลูกค้าญี่ปุ่นขอข้อมูลคาร์บอนฟุตพริ้นท์รายชิ้น','ผู้ซื้อรายใหญ่เริ่มขอข้อมูลการปล่อยก๊าซเรือนกระจกต่อหน่วยสินค้า',false,null,'กระทบการรักษาคำสั่งซื้อ ต้องมีข้อมูลวัฏจักรชีวิตรองรับ',current_date - 30),
   ('dd000001-0000-4000-8000-000000000003','external','อุณหภูมิสูงขึ้นและภัยแล้งในพื้นที่','ปริมาณน้ำดิบในพื้นที่ลดลงต่อเนื่องในฤดูร้อน',true,'climate_change','กระทบความต่อเนื่องของกระบวนการล้างชิ้นงาน',current_date - 25),
   ('dd000001-0000-4000-8000-000000000004','external','พื้นที่ชุ่มน้ำใกล้จุดระบายน้ำ','แหล่งรับน้ำระบายอยู่ติดพื้นที่ที่มีความหลากหลายทางชีวภาพ',true,'biodiversity','เพิ่มความรุนแรงของผลกระทบหากเกิดเหตุน้ำเสียหลุดออก',null),
   ('dd000001-0000-4000-8000-000000000005','internal','เครื่องจักรชุบอายุเกิน 15 ปี','อัตราการรั่วซึมสูงขึ้นและใช้พลังงานมากกว่ารุ่นใหม่',false,null,'เพิ่มโอกาสเกิดเหตุฉุกเฉินและทำให้เป้าหมายลดพลังงานไม่บรรลุ',current_date - 18),
   ('dd000001-0000-4000-8000-000000000006','internal','อัตราการหมุนเวียนพนักงานหน้างานสูง','พนักงานใหม่เข้ามาแทนบ่อย ทำให้ความสม่ำเสมอของการปฏิบัติงานลดลง',false,null,null,null);

  -- 4.2 ผู้มีส่วนได้ส่วนเสีย
  insert into ems_interested_party (id, name, category, relevance) values
   ('dd000002-0000-4000-8000-000000000001','กรมโรงงานอุตสาหกรรม','หน่วยงานกำกับ','ออกใบอนุญาตและกำหนดมาตรฐานน้ำทิ้งและอากาศ'),
   ('dd000002-0000-4000-8000-000000000002','ชุมชนรอบโรงงาน','ชุมชน','ได้รับผลกระทบจากกลิ่นและเสียงจากกระบวนการผลิต'),
   ('dd000002-0000-4000-8000-000000000003','ลูกค้า OEM ญี่ปุ่น','ลูกค้า','กำหนดข้อกำหนดด้านสิ่งแวดล้อมในสัญญาจัดซื้อ'),
   ('dd000002-0000-4000-8000-000000000004','ผู้รับกำจัดกากอุตสาหกรรม','ผู้ส่งมอบ','รับขนและกำจัดของเสียอันตรายแทนองค์กร'),
   ('dd000002-0000-4000-8000-000000000005','พนักงาน','ภายใน','ปฏิบัติงานในพื้นที่ที่มีลักษณะปัญหามีนัยสำคัญ');

  insert into ems_party_need (id, party_id, need, becomes_obligation, decided_at) values
   ('dd000003-0000-4000-8000-000000000001','dd000002-0000-4000-8000-000000000001','ส่งรายงานผลตรวจวัดคุณภาพน้ำทิ้งทุก 6 เดือน',true,current_date - 88),
   ('dd000003-0000-4000-8000-000000000002','dd000002-0000-4000-8000-000000000002','แจ้งล่วงหน้าก่อนกิจกรรมที่อาจมีกลิ่นแรง',true,current_date - 88),
   ('dd000003-0000-4000-8000-000000000003','dd000002-0000-4000-8000-000000000003','รายงานคาร์บอนฟุตพริ้นท์รายผลิตภัณฑ์ภายในปี 2570',true,current_date - 30),
   ('dd000003-0000-4000-8000-000000000004','dd000002-0000-4000-8000-000000000005','ขอเพิ่มรอบอบรมการใช้สารเคมี',false,current_date - 60);

  -- 6.1.2 ลักษณะปัญหา
  insert into ems_aspect (id, code, activity, department, aspect, impact, is_beneficial, lifecycle_stage, condition, control_mode, significance, significance_note, communicated_at) values
   ('dd000004-0000-4000-8000-000000000001','ASP-ADIP-01','ล้างชิ้นงานหลังชุบ','ADIP','ใช้น้ำประปาปริมาณมาก','ลดปริมาณน้ำในแหล่งน้ำสาธารณะ',false,'production','normal','control','significant','ปริมาณสูงและอยู่ในพื้นที่เสี่ยงภัยแล้ง',current_date - 30),
   ('dd000004-0000-4000-8000-000000000002','ASP-ADIP-02','บ่อชุบผิวโลหะ','ADIP','น้ำเสียปนเปื้อนโลหะหนัก','ปนเปื้อนแหล่งน้ำและระบบนิเวศปลายน้ำ',false,'production','emergency','control','significant','ผลกระทบรุนแรงและมีกฎหมายกำกับโดยตรง',null),
   ('dd000004-0000-4000-8000-000000000003','ASP-HDR-01','ขึ้นรูปหัวด้วยเครื่องปั๊ม','HDR','ใช้น้ำมันหล่อเย็น','เกิดของเสียอันตรายประเภทน้ำมันใช้แล้ว',false,'production','normal','control','significant','ปริมาณสะสมสูงต่อปี',current_date - 28),
   ('dd000004-0000-4000-8000-000000000004','ASP-HDR-02','ขึ้นรูปหัวด้วยเครื่องปั๊ม','HDR','เสียงดังจากการปั๊มขึ้นรูป','รบกวนชุมชนรอบโรงงาน',false,'production','normal','control','not_significant',null,null),
   ('dd000004-0000-4000-8000-000000000005','ASP-WL-01','จัดเก็บสารเคมีในคลัง','WL','สารเคมีรั่วไหลจากภาชนะบรรจุ','ปนเปื้อนดินและน้ำใต้ดิน',false,'production','abnormal','control','significant','มีประวัติเกิดเหตุและกระทบดิน',current_date - 45),
   ('dd000004-0000-4000-8000-000000000006','ASP-PUR-01','ขนส่งกากอุตสาหกรรมโดยผู้รับเหมา','PUR','การปล่อยก๊าซจากการขนส่ง','เพิ่มก๊าซเรือนกระจก',false,'transport','normal','influence','pending',null,null),
   ('dd000004-0000-4000-8000-000000000007','ASP-PE-01','นำเศษโลหะกลับไปหลอมใหม่','PE','ส่งเศษโลหะเข้าสู่การรีไซเคิล','ลดการใช้ทรัพยากรใหม่',true,'end_of_life','normal','influence','not_significant',null,current_date - 50);

  -- 6.1.3 พันธะการปฏิบัติ
  insert into ems_compliance_obligation (id, code, type, title, source, how_it_applies, effective_from, next_review, party_need_id, active, category_code, doc_no, pending_update) values
   ('dd000005-0000-4000-8000-000000000001','LG-WW-001','legal','ประกาศกระทรวงอุตสาหกรรม เรื่อง มาตรฐานน้ำทิ้งจากโรงงาน','ราชกิจจานุเบกษา','กำหนดค่ามาตรฐานน้ำทิ้งจากบ่อชุบก่อนระบายออกสู่รางสาธารณะ',current_date - 800,current_date - 6,'dd000003-0000-4000-8000-000000000001',true,'WW','PD-EN-003',true),
   ('dd000005-0000-4000-8000-000000000002','LG-WW-002','legal','ประกาศกรมโรงงานฯ การรายงานผลตรวจวัดน้ำทิ้ง','กรมโรงงานอุตสาหกรรม','ต้องส่งรายงานทุก 6 เดือนผ่านระบบออนไลน์ของกรม',current_date - 700,current_date + 12,'dd000003-0000-4000-8000-000000000001',true,'WW',null,false),
   ('dd000005-0000-4000-8000-000000000003','LG-EV-001','legal','มาตรฐานการปล่อยอากาศเสียจากปล่องระบาย','ราชกิจจานุเบกษา','ครอบคลุมปล่องระบายจากบ่อชุบและห้องพ่นสี',current_date - 600,current_date + 60,null,true,'EV',null,false),
   ('dd000005-0000-4000-8000-000000000004','LG-WD-001','legal','การจัดการสิ่งปฏิกูลหรือวัสดุที่ไม่ใช้แล้ว','กรมโรงงานอุตสาหกรรม','ต้องขออนุญาตนำของเสียออกนอกโรงงานและเก็บใบกำกับการขนส่งไว้',current_date - 900,current_date + 95,null,true,'WD','PD-PU-006',false),
   ('dd000005-0000-4000-8000-000000000005','LG-CS-001','legal','การแจ้งข้อเท็จจริงการครอบครองวัตถุอันตราย','กรมโรงงานอุตสาหกรรม','สารเคมีในคลัง 6 รายการเข้าข่ายต้องแจ้งและต่ออายุตามรอบ',current_date - 500,current_date - 15,null,true,'CS',null,false),
   ('dd000005-0000-4000-8000-000000000006','OB-CU-001','other','ข้อกำหนดด้านสิ่งแวดล้อมของลูกค้า OEM','สัญญาจัดซื้อ','ต้องส่งข้อมูลคาร์บอนฟุตพริ้นท์รายผลิตภัณฑ์ให้ลูกค้าภายในปี 2570',current_date - 200,current_date + 30,'dd000003-0000-4000-8000-000000000003',true,'WD',null,false);

  insert into ems_compliance_evaluation (id, obligation_id, evaluated_at, is_compliant, evidence, gap, next_due) values
   ('dd000006-0000-4000-8000-000000000001','dd000005-0000-4000-8000-000000000001',current_date - 100,true,'ผลตรวจวัดจากแล็บภายนอกอยู่ในเกณฑ์ทุกพารามิเตอร์',null,current_date - 6),
   ('dd000006-0000-4000-8000-000000000002','dd000005-0000-4000-8000-000000000002',current_date - 95,false,'รายงานรอบล่าสุดส่งช้ากว่ากำหนด 9 วัน','ไม่มีระบบเตือนล่วงหน้าก่อนถึงกำหนดส่ง',current_date + 12),
   ('dd000006-0000-4000-8000-000000000003','dd000005-0000-4000-8000-000000000004',current_date - 80,true,'ใบกำกับการขนส่งครบทุกเที่ยวในไตรมาสที่ผ่านมา',null,current_date + 95);

  -- 6.1.4 ความเสี่ยงและโอกาส
  -- ไม่ใส่คอลัมน์ level เพราะฐานคำนวณเองจาก likelihood × severity (generated column)
  insert into ems_risk_opportunity (id, kind, title, description, from_issue_id, from_aspect_id, from_obligation_id, likelihood, severity, needs_action) values
   ('dd000007-0000-4000-8000-000000000001','risk','น้ำทิ้งเกินมาตรฐานใหม่หลังประกาศมีผล','ค่ามาตรฐานโลหะหนักถูกปรับลด ระบบบำบัดปัจจุบันอาจรองรับไม่ไหว','dd000001-0000-4000-8000-000000000001','dd000004-0000-4000-8000-000000000002','dd000005-0000-4000-8000-000000000001',4,5,true),
   ('dd000007-0000-4000-8000-000000000002','risk','ขาดแคลนน้ำใช้ในกระบวนการล้าง','ภัยแล้งในพื้นที่ทำให้ปริมาณน้ำไม่พอในช่วงฤดูร้อน','dd000001-0000-4000-8000-000000000003','dd000004-0000-4000-8000-000000000001',null,3,4,true),
   ('dd000007-0000-4000-8000-000000000003','risk','สารเคมีรั่วไหลจากภาชนะเก่าในคลัง','ภาชนะบางส่วนใช้งานเกินอายุที่ผู้ผลิตกำหนด',null,'dd000004-0000-4000-8000-000000000005','dd000005-0000-4000-8000-000000000005',3,4,true),
   ('dd000007-0000-4000-8000-000000000004','opportunity','ขายเศษโลหะเข้าสู่ระบบรีไซเคิลเป็นรายได้','ปริมาณเศษโลหะต่อเดือนมากพอที่จะทำสัญญาระยะยาว',null,'dd000004-0000-4000-8000-000000000007',null,4,2,false),
   ('dd000007-0000-4000-8000-000000000005','opportunity','ใช้ข้อมูลคาร์บอนเป็นจุดขายกับลูกค้าญี่ปุ่น','ลูกค้าเริ่มให้คะแนนผู้ส่งมอบจากข้อมูลสิ่งแวดล้อม','dd000001-0000-4000-8000-000000000002',null,null,3,3,true);

  -- 6.2 ตัวชี้วัดและวัตถุประสงค์
  insert into ems_indicator (id, code, name_th, type, unit, formula, data_source, why_from) values
   ('dd000008-0000-4000-8000-000000000001','IND-01','น้ำใช้ต่อชิ้นงาน','quantitative','ลิตร/ชิ้น','ปริมาณน้ำที่ใช้ในไลน์ล้าง ÷ จำนวนชิ้นงานที่ผ่านการล้าง','มิเตอร์น้ำไลน์ล้าง + ระบบนับชิ้นงาน','มาจากความเสี่ยงขาดแคลนน้ำ และลักษณะปัญหา ASP-ADIP-01'),
   ('dd000008-0000-4000-8000-000000000002','IND-02','ของเสียอันตรายต่อตันผลผลิต','quantitative','กก./ตัน','น้ำหนักของเสียอันตรายที่ส่งกำจัด ÷ น้ำหนักผลผลิต','ใบกำกับการขนส่งของเสีย + รายงานผลผลิตรายเดือน','มาจากลักษณะปัญหา ASP-HDR-01 และพันธะ LG-WD-001'),
   ('dd000008-0000-4000-8000-000000000003','IND-03','จำนวนเหตุสารเคมีรั่วไหล','quantitative','ครั้ง','นับจากบันทึกเหตุการณ์ที่เข้าเกณฑ์ต้องรายงาน','บันทึกเหตุการณ์ฉุกเฉิน','มาจากความเสี่ยงภาชนะเก่า และลักษณะปัญหา ASP-WL-01');

  insert into ems_objective (id, code, title, department, baseline, target, unit, indicator_id, period_start, period_end, consistent_with_policy, is_measurable, monitored, communicated_at, status) values
   ('dd000009-0000-4000-8000-000000000001','OBJ-2569-01','ลดปริมาณน้ำใช้ต่อชิ้นงานลง 15%','ADIP',2.4,2.04,'ลิตร/ชิ้น','dd000008-0000-4000-8000-000000000001',current_date - 200,current_date + 160,true,true,true,current_date - 190,'in_progress'),
   ('dd000009-0000-4000-8000-000000000002','OBJ-2569-02','ลดของเสียอันตรายต่อตันผลผลิตลง 10%','HDR',6.8,6.12,'กก./ตัน','dd000008-0000-4000-8000-000000000002',current_date - 200,current_date + 160,true,true,true,current_date - 190,'in_progress'),
   ('dd000009-0000-4000-8000-000000000003','OBJ-2569-03','ไม่มีเหตุสารเคมีรั่วไหลที่ต้องรายงาน','WL',2,0,'ครั้ง/ปี','dd000008-0000-4000-8000-000000000003',current_date - 200,current_date + 160,true,true,true,current_date - 190,'in_progress'),
   ('dd000009-0000-4000-8000-000000000004','OBJ-2569-04','พนักงานหน้างานเข้าใจลักษณะปัญหาที่มีนัยสำคัญของแผนกตนเอง','ISO',null,null,null,null,current_date - 200,current_date + 160,true,false,false,null,'planned');

  -- LCA
  insert into ems_lca_study (id, code, product, functional_unit, scope_note, period_start, period_end) values
   ('dd00000a-0000-4000-8000-000000000001','LCA-2569-01','หัวน็อตชุบสังกะสี รุ่น FR-1180','ต่อ 1,000 ชิ้นที่ส่งมอบ','ตั้งแต่รับวัตถุดิบถึงส่งมอบหน้าโรงงาน (cradle-to-gate)',current_date - 200,current_date - 20);

  insert into ems_lca_stage_impact (id, study_id, stage, aspect_id, indicator, unit, value, data_source, is_estimate, note) values
   ('dd00000b-0000-4000-8000-000000000001','dd00000a-0000-4000-8000-000000000001','raw_material',null,'ก๊าซเรือนกระจก','kgCO₂e',412,'ข้อมูลจากผู้ส่งมอบเหล็ก (EPD ปี 2568)',false,null),
   ('dd00000b-0000-4000-8000-000000000002','dd00000a-0000-4000-8000-000000000001','production','dd000004-0000-4000-8000-000000000002','ก๊าซเรือนกระจก','kgCO₂e',186,'บิลค่าไฟ + ค่าการปล่อยของ กฟผ.',false,null),
   ('dd00000b-0000-4000-8000-000000000003','dd00000a-0000-4000-8000-000000000001','production','dd000004-0000-4000-8000-000000000001','การใช้น้ำ','ม³',2.4,'มิเตอร์น้ำไลน์ล้าง',false,null),
   ('dd00000b-0000-4000-8000-000000000004','dd00000a-0000-4000-8000-000000000001','transport',null,'ก๊าซเรือนกระจก','kgCO₂e',38,'ประมาณจากระยะทางเฉลี่ยและค่ามาตรฐานการปล่อย',true,'ยังไม่ได้ข้อมูลจริงจากผู้ขนส่ง'),
   ('dd00000b-0000-4000-8000-000000000005','dd00000a-0000-4000-8000-000000000001','end_of_life','dd000004-0000-4000-8000-000000000007','ของเสียฝังกลบ','กก.',11,'ประมาณจากอัตรารีไซเคิลเฉลี่ยของอุตสาหกรรม',true,'รอข้อมูลจริงจากผู้รับกำจัด');

  -- 8.1 การควบคุมการปฏิบัติงาน
  insert into ems_operational_control (id, process_name, department, aspect_id, operating_criteria, control_method, hierarchy, lifecycle_stage) values
   ('dd00000c-0000-4000-8000-000000000001','ชุบผิวและล้างชิ้นงาน','ADIP','dd000004-0000-4000-8000-000000000002','ค่า pH น้ำก่อนระบาย 6.5–8.5 · ตรวจทุก 4 ชั่วโมง','ระบบบำบัดอัตโนมัติ + บันทึกค่าโดยผู้ปฏิบัติงาน','engineering','production'),
   ('dd00000c-0000-4000-8000-000000000002','จัดเก็บสารเคมี','WL','dd000004-0000-4000-8000-000000000005','ทุกภาชนะต้องมีถาดรองรับไม่น้อยกว่า 110% ของปริมาตร','ตรวจพื้นที่ประจำสัปดาห์ตามแบบ FM-EN-012','engineering','production'),
   ('dd00000c-0000-4000-8000-000000000003','ล้างชิ้นงาน','ADIP','dd000004-0000-4000-8000-000000000001','ใช้หัวพ่นอัตราไหลไม่เกิน 4 ลิตร/นาที','ปิดวาล์วเมื่อไม่ใช้งาน + สอนงานประจำกะ','administrative','production'),
   ('dd00000c-0000-4000-8000-000000000004','จัดการของเสียอันตราย','WL','dd000004-0000-4000-8000-000000000003','แยกประเภทตามรหัสของเสีย · เก็บในโรงงานไม่เกิน 90 วัน','พื้นที่จัดเก็บเฉพาะ + ทะเบียนคุมปริมาณ','substitution','end_of_life');

  -- 8.2 ภาวะฉุกเฉิน
  insert into ems_emergency_scenario (id, code, title, aspect_id, potential_impact, prevention_plan, response_plan, test_frequency_months, last_reviewed_at) values
   ('dd00000d-0000-4000-8000-000000000001','EM-001','สารเคมีหกรั่วไหลในคลังวัตถุดิบ','dd000004-0000-4000-8000-000000000005','ปนเปื้อนดินและน้ำใต้ดิน · อันตรายต่อผู้ปฏิบัติงาน','ถาดรองรับ 110% + ตรวจพื้นที่ประจำสัปดาห์','ใช้ชุดดูดซับ · กั้นพื้นที่ · แจ้งหัวหน้ากะทันที',6,current_date - 70),
   ('dd00000d-0000-4000-8000-000000000002','EM-002','น้ำเสียจากบ่อชุบล้นลงรางระบาย','dd000004-0000-4000-8000-000000000002','โลหะหนักลงสู่แหล่งน้ำสาธารณะ','เซ็นเซอร์ระดับน้ำ + สัญญาณเตือน','ปิดวาล์วระบาย · สูบกลับเข้าระบบบำบัด · เก็บตัวอย่างน้ำ',12,current_date - 200),
   ('dd00000d-0000-4000-8000-000000000003','EM-003','เพลิงไหม้บริเวณจัดเก็บน้ำมันใช้แล้ว','dd000004-0000-4000-8000-000000000003','ควันพิษกระทบชุมชน · น้ำดับเพลิงปนเปื้อน','แยกพื้นที่จัดเก็บ · ห้ามงานความร้อนในรัศมี 10 เมตร','ใช้ถังดับเพลิงชนิดโฟม · แจ้งหน่วยดับเพลิง · กักน้ำดับเพลิง',12,null),
   ('dd00000d-0000-4000-8000-000000000004','EM-004','ระบบบำบัดน้ำเสียหยุดทำงาน','dd000004-0000-4000-8000-000000000002','น้ำทิ้งไม่ผ่านเกณฑ์ถูกระบายออก','บำรุงรักษาเชิงป้องกันรายเดือน','หยุดไลน์ชุบ · กักน้ำในบ่อสำรอง · แจ้งกรมโรงงานหากเกิน 24 ชม.',null,null);

  insert into ems_emergency_event (id, scenario_id, is_drill, occurred_at, participants, outcome, lessons, plan_revised, revised_at) values
   ('dd00000e-0000-4000-8000-000000000001','dd00000d-0000-4000-8000-000000000001',true,now() - interval '70 days','กะเช้า 18 คน','ควบคุมพื้นที่ได้ใน 6 นาที','ชุดดูดซับวางไกลจุดเสี่ยงเกินไป',true,current_date - 65),
   ('dd00000e-0000-4000-8000-000000000002','dd00000d-0000-4000-8000-000000000002',false,now() - interval '200 days','กะดึก','น้ำล้น 40 ลิตร กักคืนได้ทั้งหมด ไม่มีการระบายออกนอกโรงงาน','เซ็นเซอร์ระดับน้ำไม่ส่งสัญญาณเสียงในห้องควบคุม',false,null);

  -- 8.1 ผู้ส่งมอบภายนอก
  insert into ems_external_provider (id, name, provided_what, control_mode, env_requirements, communicated_at, evaluated_at, evaluation_result, active) values
   ('dd00000f-0000-4000-8000-000000000001','บจก. รักษ์สิ่งแวดล้อม เซอร์วิส','ขนส่งและกำจัดกากอุตสาหกรรม','control','ต้องมีใบอนุญาต วก.2 และส่งใบกำกับการขนส่งคืนภายใน 7 วัน',current_date - 120,current_date - 60,'ผ่าน · มีข้อสังเกตเรื่องความล่าช้าของเอกสาร',true),
   ('dd00000f-0000-4000-8000-000000000002','บจก. เคมีภัณฑ์อุตสาหกรรมไทย','สารเคมีสำหรับกระบวนการชุบ','influence','ต้องแนบเอกสารข้อมูลความปลอดภัยฉบับล่าสุดทุกครั้งที่ส่งมอบ',current_date - 150,current_date - 90,'ผ่าน',true),
   ('dd00000f-0000-4000-8000-000000000003','หจก. ช่างรับเหมาซ่อมบำรุง','งานซ่อมบำรุงเครื่องจักรในพื้นที่ผลิต','control',null,null,null,null,true);

  -- 9.1.1 เครื่องมือวัดและแผนเฝ้าติดตาม
  insert into ems_measuring_equipment (id, code, name, location, calibrated_at, calibration_due, certificate_no, active) values
   ('dd000010-0000-4000-8000-000000000001','EQ-004','เครื่องวัดค่า pH น้ำทิ้ง','บ่อบำบัดสุดท้าย',current_date - 368,current_date - 3,'CAL-2568-441',true),
   ('dd000010-0000-4000-8000-000000000002','EQ-011','มิเตอร์น้ำไลน์ล้าง','ไลน์ล้าง ADIP',current_date - 120,current_date + 245,'CAL-2569-118',true),
   ('dd000010-0000-4000-8000-000000000003','EQ-017','เครื่องชั่งของเสียอันตราย','คลังของเสีย',current_date - 200,current_date + 25,'CAL-2569-072',true),
   ('dd000010-0000-4000-8000-000000000004','EQ-023','เครื่องวัดความดังเสียง','ห้องเครื่องมือ',current_date - 330,current_date + 35,null,true);

  insert into ems_monitoring_plan (id, what, method, criteria, indicator_id, frequency, analysis_when, equipment_id, aspect_id, active) values
   ('dd000011-0000-4000-8000-000000000001','ค่า pH น้ำทิ้งก่อนระบาย','เครื่องวัด pH แบบต่อเนื่อง','6.5–8.5',null,'ทุก 4 ชั่วโมง','สรุปรายสัปดาห์','dd000010-0000-4000-8000-000000000001','dd000004-0000-4000-8000-000000000002',true),
   ('dd000011-0000-4000-8000-000000000002','ปริมาณน้ำใช้ไลน์ล้าง','อ่านมิเตอร์น้ำ','ไม่เกิน 2.04 ลิตร/ชิ้น','dd000008-0000-4000-8000-000000000001','รายวัน','สรุปรายเดือน','dd000010-0000-4000-8000-000000000002','dd000004-0000-4000-8000-000000000001',true),
   ('dd000011-0000-4000-8000-000000000003','ปริมาณของเสียอันตรายส่งกำจัด','ชั่งน้ำหนักตามใบกำกับการขนส่ง','ไม่เกิน 6.12 กก./ตัน','dd000008-0000-4000-8000-000000000002','ทุกครั้งที่ขนออก','สรุปรายเดือน','dd000010-0000-4000-8000-000000000003','dd000004-0000-4000-8000-000000000003',true),
   ('dd000011-0000-4000-8000-000000000004','คุณภาพอากาศจากปล่องระบาย','จ้างห้องปฏิบัติการภายนอกตรวจวัด',null,null,'ทุก 6 เดือน','เมื่อได้ผลจากห้องปฏิบัติการ',null,null,true);

  insert into ems_monitoring_result (id, plan_id, measured_at, value, text_value, meets_criteria, analysis) values
   ('dd000012-0000-4000-8000-000000000001','dd000011-0000-4000-8000-000000000001',now() - interval '1 day',7.4,null,true,null),
   ('dd000012-0000-4000-8000-000000000002','dd000011-0000-4000-8000-000000000001',now() - interval '2 days',8.9,null,false,'เกินเกณฑ์ช่วงกะดึก · เปิดเรื่องความไม่สอดคล้องแล้ว'),
   ('dd000012-0000-4000-8000-000000000003','dd000011-0000-4000-8000-000000000002',now() - interval '3 days',2.18,null,false,'สูงกว่าเป้า 7% · รอผลจากหัวพ่นชุดใหม่'),
   ('dd000012-0000-4000-8000-000000000004','dd000011-0000-4000-8000-000000000003',now() - interval '8 days',5.9,null,true,null),
   ('dd000012-0000-4000-8000-000000000005','dd000011-0000-4000-8000-000000000004',now() - interval '40 days',null,'ทุกพารามิเตอร์ต่ำกว่าเกณฑ์',true,'ผลจากห้องปฏิบัติการภายนอก เลขที่รายงาน 2569/1180');

  -- 9.2 ตรวจติดตามภายใน
  insert into ems_audit_programme (id, year, title, frequency, methods, considered_importance, considered_changes, considered_prior_results) values
   ('dd000013-0000-4000-8000-000000000001',2569,'โปรแกรมตรวจติดตามภายใน ปี 2569','ปีละ 2 รอบ','สัมภาษณ์ · ตรวจเอกสาร · ตรวจพื้นที่',true,true,true),
   ('dd000013-0000-4000-8000-000000000002',2568,'โปรแกรมตรวจติดตามภายใน ปี 2568','ปีละ 1 รอบ','ตรวจเอกสาร · ตรวจพื้นที่',true,false,false);

  insert into ems_audit (id, programme_id, code, objective, criteria, scope, planned_date, actual_date, status, reported_at) values
   ('dd000014-0000-4000-8000-000000000001','dd000013-0000-4000-8000-000000000001','IA-2569-01','ยืนยันความสอดคล้องข้อ 6 และ 8 ในสายการผลิต','ISO 14001:2026 · ระเบียบปฏิบัติภายใน','ADIP · HDR · NNC',current_date - 60,current_date - 58,'reported',current_date - 50),
   ('dd000014-0000-4000-8000-000000000002','dd000013-0000-4000-8000-000000000001','IA-2569-02','ยืนยันความสอดคล้องข้อ 9 และ 10','ISO 14001:2026','WL · PE · PUR · ISO',current_date + 41,null,'planned',null);

  insert into ems_audit_finding (id, audit_id, clause_no, kind, statement, evidence, area, standard) values
   ('dd000015-0000-4000-8000-000000000001','dd000014-0000-4000-8000-000000000001','8.1','minor_nc','ถังขยะอันตรายไม่ติดป้ายชี้บ่งตามที่กำหนดใน WI-WL-009','ตรวจพบ 3 ถังที่จุดรวบรวมโซน B','คลังของเสีย','ISO14001'),
   ('dd000015-0000-4000-8000-000000000002','dd000014-0000-4000-8000-000000000001','8.1','minor_nc','เศษโลหะจากไลน์ CNC ปนกับขยะทั่วไปที่จุดรวบรวม','ถ่ายภาพจุดรวบรวมเวลา 10:20 น.','NNC','ISO14001'),
   ('dd000015-0000-4000-8000-000000000003','dd000014-0000-4000-8000-000000000001','7.3','observation','พนักงานใหม่ 2 คนตอบไม่ได้ว่าลักษณะปัญหาที่มีนัยสำคัญของแผนกคืออะไร','สัมภาษณ์หน้างาน','ADIP','ISO14001'),
   ('dd000015-0000-4000-8000-000000000004','dd000014-0000-4000-8000-000000000001','6.2','ofi','ควรแสดงความคืบหน้าวัตถุประสงค์ที่บอร์ดหน้างานให้เห็นทุกกะ',null,'ADIP','ISO14001'),
   ('dd000015-0000-4000-8000-000000000005','dd000014-0000-4000-8000-000000000001','8.2','conformity','แผนตอบสนองภาวะฉุกเฉินติดตั้งครบทุกจุดเสี่ยงและมีการซ้อมตามรอบ','ตรวจพื้นที่ + บันทึกการซ้อม','คลังวัตถุดิบ','ISO14001');

  -- 10.2 ความไม่สอดคล้อง
  insert into ems_nonconformity (id, code, source, audit_finding_id, clause_no, description, detected_at, correction, consequences_handled, cause_analysis, similar_checked, status, standard) values
   ('dd000016-0000-4000-8000-000000000001','NC-2569-031','ตรวจพื้นที่ประจำสัปดาห์',null,'8.1','น้ำล้างชิ้นงานจากบ่อชุบรั่วลงรางระบายก่อนเข้าระบบบำบัด',current_date - 2,null,null,null,false,'open','ISO14001'),
   ('dd000016-0000-4000-8000-000000000002','NC-2569-030','ตรวจพื้นที่ประจำสัปดาห์',null,'8.1','ถังเก็บน้ำมันหล่อเย็นใช้แล้วไม่มีถาดรองรับการรั่วไหล',current_date - 5,null,null,null,false,'open','ISO14001'),
   ('dd000016-0000-4000-8000-000000000003','NC-2569-028','ประเมินการปฏิบัติตามกฎหมาย',null,'6.1.3','รายงานตรวจวัดคุณภาพอากาศปล่องส่งช้ากว่ากำหนดของกรมโรงงาน',current_date - 11,'ส่งรายงานย้อนหลังพร้อมหนังสือชี้แจงแล้ว','ยืนยันกับกรมโรงงานว่าไม่มีบทลงโทษเพิ่มเติม',null,false,'corrected','ISO14001'),
   ('dd000016-0000-4000-8000-000000000004','NC-2569-027','ตรวจติดตามภายใน','dd000015-0000-4000-8000-000000000001','8.1','ถังขยะอันตรายไม่ติดป้ายชี้บ่งตามที่กำหนด',current_date - 9,'ติดป้ายครบทุกถังแล้ว','ตรวจสอบว่าไม่มีของเสียถูกส่งออกผิดประเภท',null,false,'corrected','ISO14001'),
   ('dd000016-0000-4000-8000-000000000005','NC-2569-024','ตรวจติดตามภายใน','dd000015-0000-4000-8000-000000000002','8.1','เศษโลหะจากไลน์ CNC ปนกับขยะทั่วไปที่จุดรวบรวม',current_date - 16,'คัดแยกใหม่ทั้งหมดแล้ว','ชั่งปริมาณที่ปนและแจ้งผู้รับกำจัด','จุดรวบรวมไม่มีถังแยกประเภทและป้ายไม่ชัดเจน',false,'cause_analysed','ISO14001'),
   ('dd000016-0000-4000-8000-000000000006','NC-2569-022','ทะเบียนเครื่องมือวัด',null,'9.1.1','เครื่องวัดค่า pH น้ำทิ้งเลยกำหนดสอบเทียบ 3 เดือน',current_date - 38,'ส่งสอบเทียบแล้ว','ทบทวนผลวัดย้อนหลังที่อ้างอิงเครื่องนี้','ไม่มีระบบเตือนล่วงหน้าก่อนครบกำหนดสอบเทียบ',false,'cause_analysed','ISO14001'),
   ('dd000016-0000-4000-8000-000000000007','NC-2569-019','ผู้ส่งมอบภายนอก',null,'8.1','ผู้รับเหมาขนกากอุตสาหกรรมไม่ได้ส่งใบกำกับการขนส่งคืน',current_date - 24,'ทวงใบกำกับครบทุกเที่ยวแล้ว','ยืนยันปลายทางกำจัดกับผู้รับเหมา','สัญญาไม่ได้ระบุกำหนดเวลาส่งคืนเอกสาร',true,'ca_implemented','ISO14001'),
   ('dd000016-0000-4000-8000-000000000008','NC-2569-015','แผนภาวะฉุกเฉิน',null,'8.2','ซ้อมแผนรับเหตุสารเคมีหกยังไม่ครบทุกกะตามแผนประจำปี',current_date - 31,'จัดซ้อมกะดึกเพิ่มแล้ว','ไม่มีผลกระทบต่อสิ่งแวดล้อมที่ต้องจัดการ','แผนซ้อมไม่ได้แยกตามกะการทำงาน',true,'ca_implemented','ISO14001'),
   ('dd000016-0000-4000-8000-000000000009','NC-2569-011','ตรวจติดตามภายใน',null,'6.2','เปลี่ยนหัวพ่นล้างเป็นแบบประหยัดน้ำ รอวัดผลการใช้น้ำ 1 เดือน',current_date - 45,'เปลี่ยนครบทุกจุดแล้ว','ไม่มีผลกระทบค้างอยู่','หัวพ่นเดิมมีอัตราไหลสูงเกินความจำเป็น',true,'verified','ISO14001'),
   ('dd000016-0000-4000-8000-00000000000a','NC-2569-004','ตรวจติดตามภายใน',null,'8.1','ติดตั้งถาดรองสารเคมีคลังวัตถุดิบ ยืนยันผลแล้วไม่เกิดซ้ำ',current_date - 68,'ติดตั้งครบทุกภาชนะแล้ว','ทำความสะอาดพื้นที่ที่ปนเปื้อนแล้ว','ไม่มีข้อกำหนดเรื่องถาดรองในวิธีปฏิบัติงานคลัง',true,'closed','ISO14001');

  insert into ems_corrective_action (id, nc_id, action, due_date, completed_at, effectiveness_review, reviewed_at, is_effective) values
   ('dd000017-0000-4000-8000-000000000001','dd000016-0000-4000-8000-000000000007','แก้สัญญาให้ระบุกำหนดส่งใบกำกับภายใน 7 วัน',current_date + 5,null,null,null,null),
   ('dd000017-0000-4000-8000-000000000002','dd000016-0000-4000-8000-000000000008','ปรับแผนซ้อมให้ครอบคลุมทุกกะการทำงาน',current_date - 1,current_date - 3,null,null,null),
   ('dd000017-0000-4000-8000-000000000003','dd000016-0000-4000-8000-000000000009','เปลี่ยนหัวพ่นประหยัดน้ำทั้งไลน์',current_date - 20,current_date - 22,'ปริมาณน้ำลดลง 18% เทียบกับเดือนก่อนหน้า',current_date - 5,true),
   ('dd000017-0000-4000-8000-000000000004','dd000016-0000-4000-8000-00000000000a','เพิ่มข้อกำหนดถาดรองใน WI-WL-009',current_date - 60,current_date - 62,'ตรวจพื้นที่ 3 รอบติดกันไม่พบการรั่วไหลซ้ำ',current_date - 40,true);

  -- 9.3 ทบทวนของฝ่ายบริหาร
  insert into ems_management_review (id, code, held_at, attendees, input_prior_actions, input_changes, input_objectives_status, input_performance, input_resources, input_improvement_ops, out_conclusion, out_improvement_decisions, out_change_decisions, out_unmet_objective_actions) values
   ('dd000018-0000-4000-8000-000000000001','MR-2569-01',current_date - 120,'กรรมการผู้จัดการ · ผู้จัดการทุกแผนก · ผู้แทนฝ่ายบริหาร','ติดตามการดำเนินการจากการทบทวนปี 2568 ครบทั้ง 6 รายการ','ประกาศมาตรฐานน้ำทิ้งฉบับใหม่ · ลูกค้าญี่ปุ่นขอข้อมูลคาร์บอน','บรรลุ 2 จาก 4 วัตถุประสงค์','ค่า pH เกินเกณฑ์ 2 ครั้งในรอบ · ของเสียอันตรายลดลง 8%','ขออนุมัติงบปรับปรุงระบบบำบัด 1.2 ล้านบาท','เปลี่ยนหัวพ่นประหยัดน้ำทั้งไลน์','ระบบยังเหมาะสมและมีประสิทธิผล แต่ต้องเร่งเรื่องระบบบำบัด','อนุมัติเปลี่ยนหัวพ่นทั้งไลน์ภายในไตรมาสหน้า','เพิ่มรอบตรวจติดตามภายในเป็นปีละ 2 รอบ','มอบหมายแผนก ISO ทบทวนวิธีวัดวัตถุประสงค์ที่ยังวัดผลไม่ได้');

  -- จดทะเบียนทุกแถวที่เพิ่งสร้าง
  insert into ems_demo_row (table_name, row_id)
  select 'ems_context_issue', id from ems_context_issue where id::text like 'dd%'
  union all select 'ems_interested_party', id from ems_interested_party where id::text like 'dd%'
  union all select 'ems_party_need', id from ems_party_need where id::text like 'dd%'
  union all select 'ems_aspect', id from ems_aspect where id::text like 'dd%'
  union all select 'ems_compliance_obligation', id from ems_compliance_obligation where id::text like 'dd%'
  union all select 'ems_compliance_evaluation', id from ems_compliance_evaluation where id::text like 'dd%'
  union all select 'ems_risk_opportunity', id from ems_risk_opportunity where id::text like 'dd%'
  union all select 'ems_indicator', id from ems_indicator where id::text like 'dd%'
  union all select 'ems_objective', id from ems_objective where id::text like 'dd%'
  union all select 'ems_lca_study', id from ems_lca_study where id::text like 'dd%'
  union all select 'ems_lca_stage_impact', id from ems_lca_stage_impact where id::text like 'dd%'
  union all select 'ems_operational_control', id from ems_operational_control where id::text like 'dd%'
  union all select 'ems_emergency_scenario', id from ems_emergency_scenario where id::text like 'dd%'
  union all select 'ems_emergency_event', id from ems_emergency_event where id::text like 'dd%'
  union all select 'ems_external_provider', id from ems_external_provider where id::text like 'dd%'
  union all select 'ems_measuring_equipment', id from ems_measuring_equipment where id::text like 'dd%'
  union all select 'ems_monitoring_plan', id from ems_monitoring_plan where id::text like 'dd%'
  union all select 'ems_monitoring_result', id from ems_monitoring_result where id::text like 'dd%'
  union all select 'ems_audit_programme', id from ems_audit_programme where id::text like 'dd%'
  union all select 'ems_audit', id from ems_audit where id::text like 'dd%'
  union all select 'ems_audit_finding', id from ems_audit_finding where id::text like 'dd%'
  union all select 'ems_nonconformity', id from ems_nonconformity where id::text like 'dd%'
  union all select 'ems_corrective_action', id from ems_corrective_action where id::text like 'dd%'
  union all select 'ems_management_review', id from ems_management_review where id::text like 'dd%';

  select count(*) into n from ems_demo_row;
  return n;
end $fn$;

-- ─────────────────────────────────────────────────────────────────────
create or replace function public.ems_demo_purge()
returns bigint
language plpgsql
security definer
set search_path = public, ems_private, pg_temp
as $fn$
declare n bigint; t text;
  -- เรียงย้อนลำดับการอ้างอิง เพื่อไม่ให้ติด foreign key ตอนลบ
  order_of_removal text[] := array[
    'ems_management_review','ems_corrective_action','ems_nonconformity','ems_audit_finding','ems_audit',
    'ems_audit_programme','ems_monitoring_result','ems_monitoring_plan','ems_measuring_equipment',
    'ems_external_provider','ems_emergency_event','ems_emergency_scenario','ems_operational_control',
    'ems_lca_stage_impact','ems_lca_study','ems_objective','ems_indicator','ems_risk_opportunity',
    'ems_compliance_evaluation','ems_compliance_obligation','ems_aspect','ems_party_need',
    'ems_interested_party','ems_context_issue'];
begin
  if not ems_private.ems_is_admin() then
    raise exception 'ต้องเป็นผู้ดูแลระบบ EMS จึงจะลบข้อมูลสาธิตได้';
  end if;

  select count(*) into n from ems_demo_row;
  foreach t in array order_of_removal loop
    execute format(
      'delete from public.%I where id in (select row_id from public.ems_demo_row where table_name = %L)', t, t);
  end loop;
  delete from ems_demo_row;
  return n;
end $fn$;

comment on function public.ems_demo_seed  is 'โหลดข้อมูลสาธิต · ผู้ดูแลเท่านั้น · ทุกแถวถูกจดไว้ใน ems_demo_row';
comment on function public.ems_demo_purge is 'ลบข้อมูลสาธิตออกทั้งหมด · ไม่แตะข้อมูลจริงที่เพิ่มเข้ามาทีหลัง';

revoke all on function public.ems_demo_seed()  from public, anon;
revoke all on function public.ems_demo_purge() from public, anon;
grant execute on function public.ems_demo_seed()  to authenticated;
grant execute on function public.ems_demo_purge() to authenticated;
