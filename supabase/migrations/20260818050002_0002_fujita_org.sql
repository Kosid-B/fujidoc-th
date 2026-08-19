-- =====================================================================
-- FujiDoc-TH-System · migration 0002_fujita_org
-- โครงสร้างองค์กรจริงของ Fujita Rashi (Thailand) Co., Ltd.
-- อ้างจากผังองค์กร FM-HR-019 REV.00 ฉบับลงนาม 9 April 2026
--
-- ⚠️ ไฟล์นี้ seed เฉพาะ "โครงสร้าง" (สายบังคับบัญชา · แผนก · ระดับตำแหน่ง)
--    ไม่ใส่ชื่อพนักงานจริง เพราะ:
--      1. ชื่อ+รูป = ข้อมูลส่วนบุคคลตาม PDPA — ไม่ควรอยู่ใน git repo
--      2. ผังองค์กรอัปเดตปีละครั้ง (เม.ย.) ตามหมายเหตุในผัง — ถ้า hardcode ชื่อไว้
--         ข้อมูลจะเก่าทันทีและไม่มีใครรู้ว่าเก่า
--      3. ชื่อจริงควรมาจากบัญชีผู้ใช้ (auth.users) ตอนคนล็อกอินจริง
--    → ดูบล็อกท้ายไฟล์ถ้าต้องการ map คนเข้าตำแหน่ง
-- =====================================================================

-- ระดับตำแหน่งจริงของ Fujita (ผังแบ่ง 4 ระดับ: Manager / Asst. / Supervisor / Leader)
create type ems_job_level as enum (
  'president',
  'gm',            -- General Manager / GM Machine Sales / Plant Manager
  'manager',
  'asst_manager',
  'supervisor',
  'leader',
  'operator'
);

-- สายงานหลัก 3 สาย ตามที่ผังแบ่งใต้ President
create type ems_org_line as enum ('admin', 'machine_sales', 'plant');

create table ems_department (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,      -- ใช้เป็นรหัสกลางของเอกสารด้วย เช่น FM-HR-019 → HR
  name_en     text not null,
  name_th     text,
  parent_id   uuid references ems_department(id) on delete restrict,
  org_line    ems_org_line not null,
  -- ⭐ แผนกที่มีกระบวนการผลิต = จุดที่ลักษณะปัญหาสิ่งแวดล้อม (6.1.2) เกิดจริง
  is_production boolean not null default false,
  sort_order  int not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
comment on table ems_department is 'แผนกตามผังองค์กร FM-HR-019 · code ใช้ร่วมกับรหัสเอกสารของระบบควบคุมเอกสาร';

alter table ems_department enable row level security;
create policy "ems_department_read"   on ems_department for select using (ems_is_member());
create policy "ems_department_insert" on ems_department for insert with check (ems_is_admin());
create policy "ems_department_update" on ems_department for update using (ems_is_admin()) with check (ems_is_admin());
create policy "ems_department_delete" on ems_department for delete using (ems_is_admin());

-- ผูกสมาชิกเข้ากับแผนกและระดับตำแหน่งจริง
alter table ems_member add column department_id uuid references ems_department(id);
alter table ems_member add column job_level ems_job_level;
alter table ems_member add column reports_to uuid references ems_member(user_id);

-- ---------------------------------------------------------------------
-- SEED แผนก — ตามผังองค์กรฉบับ 9 April 2026
-- ---------------------------------------------------------------------

-- สายบริหาร (ใต้ General Manager)
insert into ems_department (code, name_en, name_th, org_line, is_production, sort_order) values
('ISO',  'ISO',        'ระบบมาตรฐาน ISO',      'admin', false, 10),
('HRGA', 'HR & GA',    'ทรัพยากรบุคคลและธุรการ', 'admin', false, 20),
('ACC',  'Accounting', 'บัญชีและการเงิน',       'admin', false, 30),
('PUR',  'Purchasing', 'จัดซื้อ',              'admin', false, 40),
('SAL',  'Sales',      'ขาย',                  'admin', false, 50);

-- แผนกย่อยสายบริหาร
insert into ems_department (code, name_en, name_th, parent_id, org_line, is_production, sort_order)
select v.code, v.en, v.th, d.id, 'admin', false, v.ord
from (values
  ('HR',   'HR',   'บุคคล',      'HRGA', 21),
  ('GA',   'GA',   'ธุรการ',     'HRGA', 22),
  ('ACC1', 'ACC 1','บัญชี 1',    'ACC',  31),
  ('ACC2', 'ACC 2','บัญชี 2',    'ACC',  32),
  ('IT',   'IT',   'เทคโนโลยีสารสนเทศ', 'PUR', 41)
) as v(code, en, th, parent_code, ord)
join ems_department d on d.code = v.parent_code;

-- สายขายเครื่องจักร (ใต้ GM Machine Sales)
insert into ems_department (code, name_en, name_th, org_line, is_production, sort_order) values
('MSAL', 'Machine Sales', 'ขายเครื่องจักร', 'machine_sales', false, 60);

-- สายโรงงาน (ใต้ Plant Manager) — ⭐ is_production = true คือแหล่งกำเนิด aspect
insert into ems_department (code, name_en, name_th, org_line, is_production, sort_order) values
('QA',   'QA, QC',                       'ประกันและควบคุมคุณภาพ',      'plant', false, 70),
('PCWL', 'PC & WL',                      'วางแผนการผลิตและคลังสินค้า',  'plant', true,  80),
('MTN',  'Maintenance',                  'ซ่อมบำรุง',                  'plant', true,  90),
('HRAI', 'Header Rolling, Assy Dip, Inlet','ขึ้นรูป ชุบ และ Inlet',      'plant', true, 100),
('NNC',  'Nut nozzle, CNC',              'นัตนอซเซิลและ CNC',           'plant', true, 110),
('PE',   'PE',                           'วิศวกรรมการผลิต',             'plant', true, 120),
('TIE',  'TIE',                          'วิศวกรรมเครื่องมือ',           'plant', true, 130);

-- แผนกย่อยสายโรงงาน
insert into ems_department (code, name_en, name_th, parent_id, org_line, is_production, sort_order)
select v.code, v.en, v.th, d.id, 'plant', v.prod, v.ord
from (values
  ('QAQC', 'QA/QC',           'QA/QC',            'QA',   false, 71),
  ('QCV',  'QC Visual check', 'ตรวจสอบด้วยสายตา',  'QA',   false, 72),
  ('PC',   'PC',              'วางแผนการผลิต',     'PCWL', false, 81),
  ('WL',   'WL',              'คลังสินค้า',        'PCWL', true,  82),
  ('HDR',  'Header Rolling',  'ขึ้นรูปหัว',        'HRAI', true, 101),
  ('ADIP', 'Assy Dip',        'ประกอบและชุบ',      'HRAI', true, 102),
  ('INL',  'Inlet',           'Inlet',            'HRAI', true, 103)
) as v(code, en, th, parent_code, prod, ord)
join ems_department d on d.code = v.parent_code;

-- ---------------------------------------------------------------------
-- VIEW: ผังองค์กรแบบ recursive (ใช้วาดต้นไม้บนหน้าเว็บได้เลย)
-- ---------------------------------------------------------------------
create or replace view ems_department_tree as
with recursive t as (
  select id, code, name_en, name_th, parent_id, org_line, is_production,
         sort_order, 1 as depth, code::text as path
  from ems_department where parent_id is null and active
  union all
  select d.id, d.code, d.name_en, d.name_th, d.parent_id, d.org_line, d.is_production,
         d.sort_order, t.depth + 1, t.path || ' > ' || d.code
  from ems_department d join t on d.parent_id = t.id where d.active
)
select * from t order by org_line, path;

-- ---------------------------------------------------------------------
-- VIEW: แผนกผลิตที่ยังไม่มีลักษณะปัญหาสิ่งแวดล้อมในทะเบียน
-- ข้อ 6.1.2 ครอบคลุมทุกกิจกรรมในขอบเขต — แผนกผลิตที่ว่างเปล่า = ช่องว่างที่ผู้ตรวจจะเจอแน่
-- ---------------------------------------------------------------------
create or replace view ems_dept_without_aspect as
select d.code, d.name_en, d.name_th
from ems_department d
where d.active and d.is_production
  and not exists (select 1 from ems_aspect a where a.department = d.code)
order by d.sort_order;
comment on view ems_dept_without_aspect is '6.1.2 แผนกผลิตที่ยังไม่ได้ชี้บ่งลักษณะปัญหาสิ่งแวดล้อม';

-- ---------------------------------------------------------------------
-- (ทางเลือก) map คนจริงเข้าตำแหน่ง — รันเองในเครื่อง อย่า commit ถ้าไม่จำเป็น
-- ---------------------------------------------------------------------
-- insert into ems_member (user_id, full_name, department_id, job_level, role)
-- select u.id, 'ชื่อ-นามสกุล', d.id, 'manager', 'emr'
-- from auth.users u, ems_department d
-- where u.email = 'xxx@fujita-rashi.co.th' and d.code = 'ISO';
