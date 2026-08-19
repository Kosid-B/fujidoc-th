-- =====================================================================
-- FujiDoc-TH-System · migration 0001_ems_schema
-- ระบบ EMS ตามข้อกำหนด ISO 14001:2026 (ฉบับที่ 4, เม.ย. 2026)
-- โหมด: บริษัทเดียว (single-tenant) · ต่อยอดจากระบบควบคุมเอกสารเดิม
--
-- หลักการออกแบบ:
--   1. ทุกตาราง prefix 'ems_' เพื่อไม่ชนกับ schema เดิมของ FujiDoc
--   2. ทุกจุดที่มาตรฐานบังคับ "documented information" = 1 ตาราง
--   3. ข้อ 7.5 (ควบคุมเอกสาร) ไม่สร้างใหม่ — ใช้ของเดิม ผูกผ่าน ems_document_link
--   4. seed เก็บเฉพาะ "เลขข้อ + ชื่อหัวข้อ + สรุปสิ่งที่ต้องมีหลักฐาน"
--      ซึ่งเรียบเรียงขึ้นเอง ไม่ใช่การคัดลอกข้อความจากตัวมาตรฐาน (ลิขสิทธิ์ ISO)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. ENUM
-- ---------------------------------------------------------------------

-- ทิศทางของประเด็นบริบท (4.1)
create type ems_issue_direction as enum ('internal', 'external');

-- ประเภทสภาวะแวดล้อมที่ข้อ 4.1 ระบุให้ต้องพิจารณา
-- (2026 ยกระดับจาก note ในฉบับ 2015 ขึ้นมาเป็นข้อความบังคับ)
create type ems_env_condition as enum (
  'pollution',        -- ระดับมลพิษ
  'resources',        -- ความพร้อมของทรัพยากรธรรมชาติ
  'climate_change',   -- การเปลี่ยนแปลงสภาพภูมิอากาศ
  'biodiversity',     -- ความหลากหลายทางชีวภาพ
  'ecosystem',        -- สุขภาพของระบบนิเวศ
  'other'
);

-- ขั้นตอนวัฏจักรชีวิต (3.3.3 / 6.1.2)
create type ems_lifecycle_stage as enum (
  'raw_material',     -- ได้มาซึ่งวัตถุดิบ
  'design',           -- ออกแบบ
  'production',       -- ผลิต
  'transport',        -- ขนส่ง/ส่งมอบ
  'use',              -- การใช้งาน
  'end_of_life',      -- จัดการเมื่อสิ้นอายุ
  'disposal'          -- กำจัดขั้นสุดท้าย
);

-- สภาวะการดำเนินงานที่ต้องพิจารณาตอนชี้บ่งลักษณะปัญหา (6.1.2 a-c)
create type ems_operating_condition as enum ('normal', 'abnormal', 'emergency');

-- องค์กร "ควบคุมได้" หรือ "มีอิทธิพลต่อ" (6.1.2 / 8.1)
create type ems_control_mode as enum ('control', 'influence');

create type ems_significance as enum ('pending', 'significant', 'not_significant');

-- พันธะการปฏิบัติ (6.1.3) — กฎหมาย หรือ ข้อกำหนดอื่นที่องค์กรเลือกปฏิบัติเอง
create type ems_obligation_type as enum ('legal', 'other');

create type ems_risk_kind as enum ('risk', 'opportunity');

create type ems_action_status as enum ('planned', 'in_progress', 'done', 'cancelled');

-- ชนิดตัวชี้วัด ตามนิยามใหม่ 3.4.7 (อ้าง ISO 14031:2021) ที่เพิ่มเข้ามาในฉบับ 2026
create type ems_indicator_type as enum ('quantitative', 'qualitative', 'binary');

create type ems_comm_direction as enum ('internal', 'external_out', 'external_in');

-- ลำดับชั้นการควบคุม — NOTE ใหม่ในข้อ 8.1 ของฉบับ 2026
create type ems_control_hierarchy as enum ('elimination', 'substitution', 'engineering', 'administrative');

create type ems_audit_status as enum ('planned', 'in_progress', 'reported', 'closed');
create type ems_finding_kind as enum ('major_nc', 'minor_nc', 'observation', 'ofi', 'conformity');

create type ems_nc_status as enum (
  'open',            -- เพิ่งเปิด
  'corrected',       -- แก้เฉพาะหน้าแล้ว (10.2 a)
  'cause_analysed',  -- วิเคราะห์สาเหตุแล้ว (10.2 b)
  'ca_implemented',  -- ลงมือแก้ที่สาเหตุแล้ว (10.2 c)
  'verified',        -- ทบทวนประสิทธิผลแล้ว (10.2 d)
  'closed'
);

create type ems_member_role as enum (
  'admin',    -- ผู้ดูแลระบบ
  'emr',      -- ตัวแทนฝ่ายบริหารด้านสิ่งแวดล้อม (5.3 b)
  'auditor',  -- ผู้ตรวจติดตามภายใน (9.2)
  'manager',  -- หัวหน้าหน่วยงาน
  'staff'     -- ผู้ใช้ทั่วไป
);

-- ---------------------------------------------------------------------
-- 1. สมาชิก + สิทธิ์  (โหมดบริษัทเดียว — ไม่มีตาราง organizations)
--    ⚠️ TODO: ถ้า FujiDoc มีตาราง users/profiles อยู่แล้ว ให้ยุบตารางนี้รวมกัน
-- ---------------------------------------------------------------------
create table ems_member (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  department  text,
  role        ems_member_role not null default 'staff',
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
comment on table ems_member is 'ผู้ใช้ระบบ EMS + บทบาท (โหมดบริษัทเดียว)';

-- helper: ใช้ใน RLS ทุกตาราง · SECURITY DEFINER เพื่อไม่ให้ RLS เรียกวนตัวเอง
create or replace function ems_is_member() returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (select 1 from ems_member m where m.user_id = auth.uid() and m.active);
$$;

create or replace function ems_can_write() returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from ems_member m
    where m.user_id = auth.uid() and m.active
      and m.role in ('admin', 'emr', 'manager')
  );
$$;

create or replace function ems_is_admin() returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from ems_member m
    where m.user_id = auth.uid() and m.active and m.role in ('admin', 'emr')
  );
$$;

-- ---------------------------------------------------------------------
-- 2. ทะเบียนข้อกำหนด — โครงข้อ 4-10 ของ ISO 14001:2026
--    ใช้เป็น "แกนกลาง" ให้ทุกโมดูลอ้างกลับได้ว่าตอบข้อไหน
-- ---------------------------------------------------------------------
create table ems_clause (
  clause_no    text primary key,           -- '6.1.2'
  parent_no    text references ems_clause(clause_no),
  title_th     text not null,
  title_en     text not null,
  sort_key     text not null,              -- เรียงลำดับให้ 6.1.10 มาหลัง 6.1.2
  requires_di  boolean not null default false,  -- ข้อนี้บังคับให้มี documented information ไหม
  di_summary_th text,                      -- สรุป (เรียบเรียงเอง) ว่าต้องมีหลักฐานอะไร
  module_key   text                        -- โมดูลในระบบที่รับผิดชอบข้อนี้
);
comment on table ems_clause is 'โครงข้อกำหนด ISO 14001:2026 ข้อ 4-10 — เก็บเลขข้อและหัวข้อเท่านั้น ไม่เก็บเนื้อความมาตรฐาน (ลิขสิทธิ์ ISO)';

-- ---------------------------------------------------------------------
-- 3. บริบทองค์กร (4.1) + ผู้มีส่วนได้ส่วนเสีย (4.2) + ขอบเขต (4.3)
-- ---------------------------------------------------------------------
create table ems_context_issue (
  id             uuid primary key default gen_random_uuid(),
  direction      ems_issue_direction not null,
  topic          text not null,
  description    text,
  -- ⭐ ฉบับ 2026 บังคับว่าประเด็นต้องรวม "สภาวะแวดล้อม" ไม่ใช่แค่ประเด็นธุรกิจ
  is_env_condition boolean not null default false,
  env_condition  ems_env_condition,
  affects_outcome text,          -- กระทบความสามารถบรรลุผลลัพธ์ EMS อย่างไร
  reviewed_at    date,
  created_by     uuid references ems_member(user_id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint ems_context_env_pair check (
    (is_env_condition and env_condition is not null) or
    (not is_env_condition and env_condition is null)
  )
);
comment on table ems_context_issue is '4.1 ประเด็นภายใน/ภายนอก รวมสภาวะแวดล้อม (climate change / biodiversity / ecosystem)';

create table ems_interested_party (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  category    text,        -- ลูกค้า / ชุมชน / ผู้ส่งมอบ / หน่วยงานกำกับ / NGO / ผู้ลงทุน / พนักงาน
  relevance   text,        -- เกี่ยวข้องกับ EMS อย่างไร
  created_at  timestamptz not null default now()
);
comment on table ems_interested_party is '4.2 a) ผู้มีส่วนได้ส่วนเสียที่เกี่ยวข้องกับ EMS';

create table ems_party_need (
  id            uuid primary key default gen_random_uuid(),
  party_id      uuid not null references ems_interested_party(id) on delete cascade,
  need          text not null,
  -- 4.2 c) ความต้องการข้อไหนที่องค์กร "ตัดสินใจปฏิบัติตาม" จะกลายเป็นพันธะการปฏิบัติ
  becomes_obligation boolean not null default false,
  decided_by    uuid references ems_member(user_id),
  decided_at    date,
  created_at    timestamptz not null default now()
);
comment on table ems_party_need is '4.2 b),c) ความต้องการของผู้มีส่วนได้ส่วนเสีย และข้อที่ยกระดับเป็นพันธะการปฏิบัติ';

create table ems_scope (
  id             uuid primary key default gen_random_uuid(),
  version        int not null,
  statement      text not null,
  boundaries     text,       -- 4.3 c) หน่วยงาน หน้าที่ ขอบเขตทางกายภาพ
  activities     text,       -- 4.3 d) กิจกรรม ผลิตภัณฑ์ บริการ
  control_influence text,    -- 4.3 e) อำนาจควบคุม/อิทธิพลตลอดวัฏจักรชีวิต
  -- ⚠️ 4.3 บังคับว่าขอบเขต "ต้องเผยแพร่ให้ผู้มีส่วนได้ส่วนเสียเข้าถึงได้"
  public_url     text,
  effective_from date not null,
  is_current     boolean not null default false,
  approved_by    uuid references ems_member(user_id),
  created_at     timestamptz not null default now()
);
create unique index ems_scope_one_current on ems_scope(is_current) where is_current;
comment on table ems_scope is '4.3 ขอบเขต EMS — ต้องมีเป็นเอกสารและเปิดให้ผู้มีส่วนได้ส่วนเสียเข้าถึง';

-- ---------------------------------------------------------------------
-- 4. ภาวะผู้นำ (5.2 นโยบาย · 5.3 บทบาทและอำนาจ)
-- ---------------------------------------------------------------------
create table ems_policy (
  id            uuid primary key default gen_random_uuid(),
  version       int not null,
  body          text not null,
  -- 5.2 c),d),e) พันธะที่นโยบายต้องมี — เก็บเป็น flag เพื่อให้ระบบเตือนได้ว่าขาดข้อไหน
  commit_protect_env      boolean not null default false, -- ปกป้องสิ่งแวดล้อม + ป้องกันมลพิษ
  commit_specific         text[],                          -- พันธะเฉพาะตามบริบท เช่น climate mitigation, biodiversity
  commit_obligations      boolean not null default false, -- ปฏิบัติตามพันธะการปฏิบัติ
  commit_improvement      boolean not null default false, -- ปรับปรุงอย่างต่อเนื่อง
  approved_by   uuid references ems_member(user_id),
  approved_at   date,
  communicated_at date,      -- 5.2 สื่อสารภายในองค์กรแล้วเมื่อไหร่
  public_url    text,        -- 5.2 เปิดให้ผู้มีส่วนได้ส่วนเสียเข้าถึง
  is_current    boolean not null default false,
  created_at    timestamptz not null default now()
);
create unique index ems_policy_one_current on ems_policy(is_current) where is_current;
comment on table ems_policy is '5.2 นโยบายสิ่งแวดล้อม + ตรวจครบพันธะ 3 ข้อบังคับ';

create table ems_role_assignment (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references ems_member(user_id) on delete cascade,
  role_title  text not null,
  responsibility text not null,
  authority   text,
  -- 5.3 a),b) สองหน้าที่ที่ผู้บริหารสูงสุด "ต้อง" มอบหมายให้มีผู้รับผิดชอบชัดเจน
  is_conformity_owner boolean not null default false,
  is_reporting_owner  boolean not null default false,
  assigned_at date,
  created_at  timestamptz not null default now()
);
comment on table ems_role_assignment is '5.3 บทบาท ความรับผิดชอบ และอำนาจหน้าที่';

-- ---------------------------------------------------------------------
-- 5. การวางแผน (6.1.2 ลักษณะปัญหา · 6.1.3 พันธะ · 6.1.4 เสี่ยง/โอกาส · 6.1.5 แผน)
-- ---------------------------------------------------------------------

-- 6.1.2 เกณฑ์ตัดสินนัยสำคัญ — มาตรฐานบังคับให้ "เกณฑ์" เองต้องเป็นเอกสารด้วย
create table ems_significance_criteria (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,     -- 'SEV' / 'FREQ' / 'LEGAL' / 'STAKEHOLDER'
  name_th     text not null,
  description text,
  scale_min   int not null default 1,
  scale_max   int not null default 5,
  weight      numeric not null default 1,
  threshold   numeric,                  -- คะแนนรวมเกินเท่าไหร่ = มีนัยสำคัญ
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
comment on table ems_significance_criteria is '6.1.2 เกณฑ์ที่ใช้ตัดสินนัยสำคัญ — ตัวเกณฑ์เองต้องเป็นเอกสาร';

create table ems_aspect (
  id            uuid primary key default gen_random_uuid(),
  code          text unique,
  activity      text not null,           -- กิจกรรม/ผลิตภัณฑ์/บริการ
  department    text,
  aspect        text not null,           -- ลักษณะปัญหาสิ่งแวดล้อม (3.2.2)
  impact        text not null,           -- ผลกระทบสิ่งแวดล้อม (3.2.4)
  is_beneficial boolean not null default false,  -- ผลกระทบ "เชิงบวก" ก็ต้องบันทึกได้
  lifecycle_stage ems_lifecycle_stage not null,
  condition     ems_operating_condition not null,
  control_mode  ems_control_mode not null,
  significance  ems_significance not null default 'pending',
  significance_note text,
  communicated_at date,                  -- 6.1.2 ต้องสื่อสาร aspect ที่มีนัยสำคัญให้ทุกระดับ
  created_by    uuid references ems_member(user_id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index ems_aspect_sig on ems_aspect(significance) where significance = 'significant';
comment on table ems_aspect is '6.1.2 ทะเบียนลักษณะปัญหาและผลกระทบสิ่งแวดล้อม (พิจารณาตลอดวัฏจักรชีวิต)';

create table ems_aspect_score (
  aspect_id   uuid not null references ems_aspect(id) on delete cascade,
  criteria_id uuid not null references ems_significance_criteria(id) on delete restrict,
  score       numeric not null,
  rationale   text,
  primary key (aspect_id, criteria_id)
);
comment on table ems_aspect_score is 'คะแนนแต่ละเกณฑ์ — ทำให้ตอบผู้ตรวจได้ว่า "ตัดสินว่ามีนัยสำคัญเพราะอะไร"';

create table ems_compliance_obligation (
  id            uuid primary key default gen_random_uuid(),
  code          text unique,
  type          ems_obligation_type not null,
  title         text not null,
  source        text,                    -- ชื่อกฎหมาย/ประกาศ/สัญญา/ข้อตกลงชุมชน
  reference_url text,
  how_it_applies text not null,          -- 6.1.3 b) ใช้กับองค์กรอย่างไร
  responsible   uuid references ems_member(user_id),
  effective_from date,
  next_review   date,
  party_need_id uuid references ems_party_need(id),  -- มาจากความต้องการของ stakeholder ข้อไหน
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
comment on table ems_compliance_obligation is '6.1.3 ทะเบียนพันธะการปฏิบัติ (กฎหมาย + ข้อกำหนดอื่นที่เลือกปฏิบัติ)';

create table ems_obligation_aspect (
  obligation_id uuid not null references ems_compliance_obligation(id) on delete cascade,
  aspect_id     uuid not null references ems_aspect(id) on delete cascade,
  primary key (obligation_id, aspect_id)
);

-- 6.1.4 ยกขึ้นเป็นข้อของตัวเองในฉบับ 2026 (ฉบับ 2015 กระจายอยู่ใน 6.1.1)
create table ems_risk_opportunity (
  id           uuid primary key default gen_random_uuid(),
  kind         ems_risk_kind not null,
  title        text not null,
  description  text,
  -- ที่มา: ต้องสาวกลับไปได้ว่ามาจาก 4.1 / 4.2 / 6.1.2 / 6.1.3 ข้อไหน
  from_issue_id      uuid references ems_context_issue(id),
  from_party_need_id uuid references ems_party_need(id),
  from_aspect_id     uuid references ems_aspect(id),
  from_obligation_id uuid references ems_compliance_obligation(id),
  likelihood   int check (likelihood between 1 and 5),
  severity     int check (severity between 1 and 5),
  level        int generated always as (likelihood * severity) stored,
  needs_action boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  -- บังคับให้ทุกความเสี่ยงมี "ที่มา" อย่างน้อย 1 แหล่ง (กันความเสี่ยงลอยที่ตอบผู้ตรวจไม่ได้)
  constraint ems_ro_has_source check (
    from_issue_id is not null or from_party_need_id is not null
    or from_aspect_id is not null or from_obligation_id is not null
  )
);
comment on table ems_risk_opportunity is '6.1.4 ความเสี่ยงและโอกาส — บังคับให้ระบุที่มาเสมอ';

-- 6.1.5 แผนปฏิบัติ (ฉบับ 2015 คือข้อ 6.1.4)
create table ems_action (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text,
  -- 6.1.5 a) ต้องมาจาก aspect ที่มีนัยสำคัญ / พันธะ / ความเสี่ยงโอกาส
  from_aspect_id     uuid references ems_aspect(id),
  from_obligation_id uuid references ems_compliance_obligation(id),
  from_risk_id       uuid references ems_risk_opportunity(id),
  objective_id  uuid,                    -- FK เพิ่มทีหลัง (ตาราง objective อยู่ถัดไป)
  responsible   uuid references ems_member(user_id),
  resources     text,                    -- 6.2.2 b) ทรัพยากรที่ต้องใช้
  due_date      date,
  status        ems_action_status not null default 'planned',
  -- 6.1.5 b)2) ต้องระบุว่าจะประเมินประสิทธิผลของการกระทำนี้อย่างไร
  effectiveness_method text,
  effectiveness_result text,
  evaluated_at  date,
  completed_at  date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint ems_action_has_source check (
    from_aspect_id is not null or from_obligation_id is not null
    or from_risk_id is not null or objective_id is not null
  )
);
comment on table ems_action is '6.1.5 การวางแผนการปฏิบัติ — ทุกแผนต้องสาวกลับไปหาต้นเหตุได้';

-- ---------------------------------------------------------------------
-- 6. วัตถุประสงค์ + ตัวชี้วัด (6.2) — 2026 เน้น indicator เป็นนิยามใหม่ 3.4.7
-- ---------------------------------------------------------------------
create table ems_indicator (
  id           uuid primary key default gen_random_uuid(),
  code         text unique,
  name_th      text not null,
  type         ems_indicator_type not null default 'quantitative',
  unit         text,
  formula      text,
  data_source  text,                     -- ข้อมูลมาจากไหน (ตอบผู้ตรวจได้ว่าเลขเชื่อถือได้ไหม)
  -- ⭐ บังคับสายโซ่: ตัวชี้วัดต้องบอกได้ว่ามาจากความเสี่ยง/aspect/พันธะอะไร
  why_from     text not null,
  created_at   timestamptz not null default now()
);
comment on table ems_indicator is '3.4.7 / 6.2.2 e) / 9.1.1 c) ตัวชี้วัด — บังคับมี why_from เสมอ';

create table ems_objective (
  id            uuid primary key default gen_random_uuid(),
  code          text unique,
  title         text not null,
  department    text,
  baseline      numeric,
  target        numeric,
  unit          text,
  indicator_id  uuid references ems_indicator(id),
  period_start  date not null,
  period_end    date not null,
  -- 6.2.1 a)-f) เงื่อนไขที่วัตถุประสงค์ต้องผ่านครบ
  consistent_with_policy boolean not null default false,
  is_measurable boolean not null default true,
  monitored     boolean not null default false,
  communicated_at date,
  updated_note  text,
  status        ems_action_status not null default 'planned',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
comment on table ems_objective is '6.2.1 วัตถุประสงค์ด้านสิ่งแวดล้อม';

alter table ems_action
  add constraint ems_action_objective_fk
  foreign key (objective_id) references ems_objective(id) on delete set null;

create table ems_objective_progress (
  id           uuid primary key default gen_random_uuid(),
  objective_id uuid not null references ems_objective(id) on delete cascade,
  as_of        date not null,
  value        numeric not null,
  note         text,
  recorded_by  uuid references ems_member(user_id),
  created_at   timestamptz not null default now(),
  unique (objective_id, as_of)
);

-- ---------------------------------------------------------------------
-- 7. การวางแผนการเปลี่ยนแปลง (6.3) — 🆕 ข้อใหม่ในฉบับ 2026
-- ---------------------------------------------------------------------
create table ems_change (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  reason         text not null,          -- ที่มาของความจำเป็นต้องเปลี่ยน
  is_internal    boolean not null default true,
  description    text,
  impact_on_ems  text not null,          -- กระทบ EMS อย่างไร
  -- ต้องบริหารการเปลี่ยนแปลงให้ยังบรรลุผลลัพธ์ EMS ได้
  planned_actions text,
  new_aspects_reviewed boolean not null default false,  -- ทบทวน aspect ใหม่แล้วหรือยัง (โยง 6.1.2 b)
  resources      text,
  responsible    uuid references ems_member(user_id),
  planned_date   date,
  completed_at   date,
  status         ems_action_status not null default 'planned',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
comment on table ems_change is '6.3 การวางแผนการเปลี่ยนแปลง — ข้อใหม่ที่เพิ่มเข้ามาในฉบับ 2026';

-- ---------------------------------------------------------------------
-- 8. การสนับสนุน (7.2 ความสามารถ · 7.3 ความตระหนัก · 7.4 การสื่อสาร · 7.5 เอกสาร)
-- ---------------------------------------------------------------------
create table ems_competence_requirement (
  id          uuid primary key default gen_random_uuid(),
  role_title  text not null,
  department  text,
  competence  text not null,             -- 7.2 a) ความสามารถที่จำเป็น
  basis       text,                      -- 7.2 b) การศึกษา/ฝึกอบรม/ประสบการณ์
  affects_performance boolean not null default true,
  created_at  timestamptz not null default now()
);

create table ems_competence_record (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references ems_member(user_id) on delete cascade,
  requirement_id uuid references ems_competence_requirement(id),
  method        text,                    -- อบรม / พี่เลี้ยง / จ้างคนที่มีความสามารถ
  completed_at  date,
  expires_at    date,
  evidence_doc_id uuid,                  -- ผูกไฟล์หลักฐานผ่าน ems_document_link
  -- 7.2 d) ต้องประเมินประสิทธิผลของการกระทำที่ใช้เพิ่มความสามารถ
  effectiveness_result text,
  evaluated_at  date,
  created_at    timestamptz not null default now()
);
comment on table ems_competence_record is '7.2 หลักฐานความสามารถ + ผลการประเมินประสิทธิผล';

create table ems_awareness_record (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references ems_member(user_id) on delete cascade,
  -- 7.3 a)-d) หัวข้อที่ทุกคนต้องรับรู้
  knows_policy         boolean not null default false,
  knows_significant_aspects boolean not null default false,
  knows_contribution   boolean not null default false,
  knows_consequences   boolean not null default false,
  session_date date,
  note        text,
  created_at  timestamptz not null default now()
);

create table ems_communication (
  id           uuid primary key default gen_random_uuid(),
  direction    ems_comm_direction not null,
  subject      text not null,             -- 7.4.1 a) สื่อสารเรื่องอะไร
  occurred_at  timestamptz not null,      -- b) เมื่อไหร่
  audience     text not null,             -- c) กับใคร
  channel      text not null,             -- d) ด้วยวิธีไหน
  content      text,
  driven_by_obligation_id uuid references ems_compliance_obligation(id),
  -- 7.4.1 องค์กร "ต้องตอบ" การสื่อสารที่เกี่ยวข้อง — เก็บสายการตอบกลับ
  responds_to  uuid references ems_communication(id),
  responded_at timestamptz,
  created_by   uuid references ems_member(user_id),
  created_at   timestamptz not null default now()
);
comment on table ems_communication is '7.4 ทะเบียนการสื่อสารภายใน/ภายนอก + หลักฐานการตอบกลับ';

-- 7.5 ควบคุมเอกสาร — ⚠️ ไม่สร้างตารางเอกสารใหม่ FujiDoc มีอยู่แล้ว
-- ตารางนี้ทำหน้าที่ "สะพาน" ผูกเรคคอร์ด EMS เข้ากับเอกสารที่ถูกควบคุมในระบบเดิม
create table ems_document_link (
  id            uuid primary key default gen_random_uuid(),
  entity_table  text not null,            -- 'ems_aspect' / 'ems_audit' / ...
  entity_id     uuid not null,
  document_id   uuid not null,            -- ⚠️ TODO: เพิ่ม FK ไปตารางเอกสารของ FujiDoc เมื่อเห็น schema จริง
  link_role     text,                     -- 'procedure' / 'record' / 'evidence' / 'form'
  clause_no     text references ems_clause(clause_no),
  created_at    timestamptz not null default now(),
  unique (entity_table, entity_id, document_id, link_role)
);
create index ems_doc_link_entity on ems_document_link(entity_table, entity_id);
comment on table ems_document_link is '7.5 สะพานเชื่อมเรคคอร์ด EMS กับระบบควบคุมเอกสารเดิมของ FujiDoc';

-- ---------------------------------------------------------------------
-- 9. การดำเนินการ (8.1 ควบคุมการปฏิบัติงาน · 8.2 ภาวะฉุกเฉิน)
-- ---------------------------------------------------------------------
create table ems_operational_control (
  id            uuid primary key default gen_random_uuid(),
  process_name  text not null,
  department    text,
  aspect_id     uuid references ems_aspect(id),
  operating_criteria text not null,       -- 8.1 เกณฑ์ดำเนินงาน
  control_method text,
  -- NOTE ใหม่ในฉบับ 2026: ลำดับชั้นการควบคุม
  hierarchy     ems_control_hierarchy,
  lifecycle_stage ems_lifecycle_stage,
  responsible   uuid references ems_member(user_id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
comment on table ems_operational_control is '8.1 การควบคุมการปฏิบัติงาน + ลำดับชั้นการควบคุม';

create table ems_external_provider (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  provided_what text not null,            -- กระบวนการ/ผลิตภัณฑ์/บริการที่จัดหาจากภายนอก
  control_mode  ems_control_mode not null,
  -- 8.1 b),c) ต้องกำหนดข้อกำหนดด้านสิ่งแวดล้อมสำหรับการจัดซื้อ และสื่อสารให้ผู้ส่งมอบทราบ
  env_requirements text,
  communicated_at date,
  evaluated_at  date,
  evaluation_result text,
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);
comment on table ems_external_provider is '8.1 ผู้ส่งมอบภายนอก (ฉบับ 2026 เปลี่ยนจาก outsourced เป็น externally provided)';

create table ems_emergency_scenario (
  id            uuid primary key default gen_random_uuid(),
  code          text unique,
  title         text not null,
  aspect_id     uuid references ems_aspect(id),   -- 6.1.2 ระบุสถานการณ์ฉุกเฉินจากทะเบียน aspect
  potential_impact text not null,
  prevention_plan  text,                  -- 8.2 a) แผนป้องกัน/ลดผลกระทบ
  response_plan    text not null,         -- 8.2 b) แผนตอบสนอง
  test_frequency_months int,              -- 8.2 d) ต้องทดสอบเป็นระยะ
  last_reviewed_at date,
  responsible   uuid references ems_member(user_id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table ems_emergency_event (
  id            uuid primary key default gen_random_uuid(),
  scenario_id   uuid references ems_emergency_scenario(id),
  is_drill      boolean not null default true,   -- true = ซ้อมแผน, false = เหตุเกิดจริง
  occurred_at   timestamptz not null,
  participants  text,
  outcome       text,
  lessons       text,
  -- 8.2 e) หลังซ้อมหรือหลังเกิดเหตุจริง ต้องทบทวนและปรับปรุงแผน
  plan_revised  boolean not null default false,
  revised_at    date,
  created_at    timestamptz not null default now()
);
comment on table ems_emergency_event is '8.2 d),e) บันทึกการซ้อมแผนและเหตุฉุกเฉินจริง + การทบทวนแผนหลังเกิดเหตุ';

-- ---------------------------------------------------------------------
-- 10. การประเมินสมรรถนะ (9.1 เฝ้าระวัง · 9.2 ตรวจติดตาม · 9.3 ทบทวนฝ่ายบริหาร)
-- ---------------------------------------------------------------------
create table ems_measuring_equipment (
  id            uuid primary key default gen_random_uuid(),
  code          text unique not null,
  name          text not null,
  location      text,
  -- 9.1.1 ต้องมั่นใจว่าเครื่องมือได้รับการสอบเทียบหรือทวนสอบ
  calibrated_at date,
  calibration_due date,
  certificate_no text,
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

create table ems_monitoring_plan (
  id            uuid primary key default gen_random_uuid(),
  what          text not null,            -- 9.1.1 a) ต้องเฝ้าระวัง/วัดอะไร
  method        text not null,            -- b) วิธีการที่ให้ผลถูกต้อง
  criteria      text,                     -- c) เกณฑ์ประเมินสมรรถนะ
  indicator_id  uuid references ems_indicator(id),
  frequency     text not null,            -- d) เมื่อไหร่
  analysis_when text,                     -- e) วิเคราะห์และประเมินผลเมื่อไหร่
  equipment_id  uuid references ems_measuring_equipment(id),
  aspect_id     uuid references ems_aspect(id),
  responsible   uuid references ems_member(user_id),
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);
comment on table ems_monitoring_plan is '9.1.1 แผนเฝ้าระวัง วัด วิเคราะห์ และประเมินผล';

create table ems_monitoring_result (
  id           uuid primary key default gen_random_uuid(),
  plan_id      uuid not null references ems_monitoring_plan(id) on delete cascade,
  measured_at  timestamptz not null,
  value        numeric,
  text_value   text,
  meets_criteria boolean,
  analysis     text,
  recorded_by  uuid references ems_member(user_id),
  created_at   timestamptz not null default now()
);

create table ems_compliance_evaluation (
  id            uuid primary key default gen_random_uuid(),
  obligation_id uuid not null references ems_compliance_obligation(id) on delete cascade,
  evaluated_at  date not null,
  is_compliant  boolean not null,
  evidence      text,
  gap           text,
  action_id     uuid references ems_action(id),   -- 9.1.2 b) ถ้าไม่ผ่านต้องมีการกระทำ
  next_due      date,                             -- 9.1.2 a) ความถี่ในการประเมิน
  evaluated_by  uuid references ems_member(user_id),
  created_at    timestamptz not null default now()
);
comment on table ems_compliance_evaluation is '9.1.2 การประเมินการปฏิบัติตามพันธะการปฏิบัติ';

create table ems_audit_programme (
  id           uuid primary key default gen_random_uuid(),
  year         int not null,
  title        text not null,
  frequency    text,
  methods      text,
  -- 9.2.2 ต้องพิจารณาความสำคัญด้านสิ่งแวดล้อม การเปลี่ยนแปลง และผลการตรวจครั้งก่อน
  considered_importance boolean not null default false,
  considered_changes    boolean not null default false,
  considered_prior_results boolean not null default false,
  approved_by  uuid references ems_member(user_id),
  created_at   timestamptz not null default now(),
  unique (year, title)
);

create table ems_audit (
  id            uuid primary key default gen_random_uuid(),
  programme_id  uuid not null references ems_audit_programme(id) on delete cascade,
  code          text unique,
  objective     text not null,            -- 9.2.2 a) วัตถุประสงค์
  criteria      text not null,            -- เกณฑ์การตรวจ
  scope         text not null,            -- ขอบเขต
  lead_auditor  uuid references ems_member(user_id),
  planned_date  date,
  actual_date   date,
  status        ems_audit_status not null default 'planned',
  reported_at   date,                     -- 9.2.2 c) รายงานผลให้ผู้บริหารที่เกี่ยวข้อง
  created_at    timestamptz not null default now()
);

create table ems_audit_finding (
  id          uuid primary key default gen_random_uuid(),
  audit_id    uuid not null references ems_audit(id) on delete cascade,
  clause_no   text references ems_clause(clause_no),
  kind        ems_finding_kind not null,
  statement   text not null,
  evidence    text,
  area        text,
  created_at  timestamptz not null default now()
);

create table ems_management_review (
  id            uuid primary key default gen_random_uuid(),
  code          text unique,
  held_at       date not null,
  attendees     text,
  -- 9.3.2 a)-g) หัวข้อนำเข้าที่ต้องครบ (เก็บเป็น flag + เนื้อหา เพื่อให้ระบบเตือนได้ว่าขาดข้อไหน)
  input_prior_actions      text,
  input_changes            text,
  input_objectives_status  text,
  input_performance        text,
  input_resources          text,
  input_communications     text,
  input_improvement_ops    text,
  -- 9.3.3 a)-f) ผลลัพธ์ที่ต้องมี
  out_conclusion           text,
  out_improvement_decisions text,
  out_change_decisions     text,
  out_unmet_objective_actions text,
  out_integration_ops      text,
  out_strategic_implications text,
  chaired_by    uuid references ems_member(user_id),
  created_at    timestamptz not null default now()
);
comment on table ems_management_review is '9.3 ทบทวนฝ่ายบริหาร — 2026 แยกเป็น 9.3.1/9.3.2 input/9.3.3 result';

-- ---------------------------------------------------------------------
-- 11. การปรับปรุง (10.1 ปรับปรุงต่อเนื่อง · 10.2 NC/CA)
--     ⚠️ ฉบับ 2026 สลับลำดับ: 10.1 = ปรับปรุงต่อเนื่อง, 10.2 = NC/CA (2015 กลับกัน)
-- ---------------------------------------------------------------------
create table ems_nonconformity (
  id            uuid primary key default gen_random_uuid(),
  code          text unique,
  source        text,                     -- audit / compliance_eval / complaint / emergency / monitoring
  audit_finding_id uuid references ems_audit_finding(id),
  clause_no     text references ems_clause(clause_no),
  description   text not null,
  detected_at   date not null,
  -- 10.2 a) ตอบสนองทันที
  correction    text,
  consequences_handled text,              -- a)2) จัดการผลที่ตามมา รวมบรรเทาผลกระทบสิ่งแวดล้อม
  -- 10.2 b) หาสาเหตุ
  cause_analysis text,
  similar_checked boolean not null default false,  -- b)3) ตรวจว่ามีที่อื่นอีกไหม
  status        ems_nc_status not null default 'open',
  responsible   uuid references ems_member(user_id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table ems_corrective_action (
  id            uuid primary key default gen_random_uuid(),
  nc_id         uuid not null references ems_nonconformity(id) on delete cascade,
  action        text not null,            -- 10.2 c)
  responsible   uuid references ems_member(user_id),
  due_date      date,
  completed_at  date,
  -- 10.2 d) ต้องทบทวนประสิทธิผลของการแก้ไข — จุดที่ระบบส่วนใหญ่ตกหล่น
  effectiveness_review text,
  reviewed_at   date,
  is_effective  boolean,
  -- 10.2 e) เปลี่ยนแปลง EMS ถ้าจำเป็น
  ems_change_id uuid references ems_change(id),
  created_at    timestamptz not null default now()
);
comment on table ems_corrective_action is '10.2 c)-e) การแก้ไข + ทบทวนประสิทธิผล + เปลี่ยนแปลง EMS';

create table ems_improvement (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  source       text,                      -- มาจาก clause 9 หรือ 10.2
  benefit      text,
  responsible  uuid references ems_member(user_id),
  status       ems_action_status not null default 'planned',
  completed_at date,
  created_at   timestamptz not null default now()
);
comment on table ems_improvement is '10.1 โอกาสปรับปรุงอย่างต่อเนื่อง';

-- ---------------------------------------------------------------------
-- 12. trigger updated_at
-- ---------------------------------------------------------------------
create or replace function ems_touch_updated_at() returns trigger
  language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'ems_context_issue','ems_aspect','ems_compliance_obligation','ems_risk_opportunity',
    'ems_action','ems_objective','ems_change','ems_operational_control',
    'ems_emergency_scenario','ems_nonconformity'
  ] loop
    execute format(
      'create trigger %I_touch before update on %I for each row execute function ems_touch_updated_at()',
      t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 13. RLS — เปิดทุกตาราง (Supabase เปิด REST API สาธารณะ ถ้าไม่มี RLS = ใครก็อ่านได้)
--     อ่าน: สมาชิกที่ active ทุกคน · เขียน: admin / emr / manager · ลบ: admin / emr
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'ems_member','ems_clause','ems_context_issue','ems_interested_party','ems_party_need',
    'ems_scope','ems_policy','ems_role_assignment','ems_significance_criteria','ems_aspect',
    'ems_aspect_score','ems_compliance_obligation','ems_obligation_aspect','ems_risk_opportunity',
    'ems_action','ems_indicator','ems_objective','ems_objective_progress','ems_change',
    'ems_competence_requirement','ems_competence_record','ems_awareness_record','ems_communication',
    'ems_document_link','ems_operational_control','ems_external_provider','ems_emergency_scenario',
    'ems_emergency_event','ems_measuring_equipment','ems_monitoring_plan','ems_monitoring_result',
    'ems_compliance_evaluation','ems_audit_programme','ems_audit','ems_audit_finding',
    'ems_management_review','ems_nonconformity','ems_corrective_action','ems_improvement'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "%s_read"   on %I for select using (ems_is_member())', t, t);
    execute format('create policy "%s_insert" on %I for insert with check (ems_can_write())', t, t);
    execute format('create policy "%s_update" on %I for update using (ems_can_write()) with check (ems_can_write())', t, t);
    execute format('create policy "%s_delete" on %I for delete using (ems_is_admin())', t, t);
  end loop;
end $$;

-- ems_member แก้ได้เฉพาะ admin (กันคนเลื่อนขั้นตัวเอง)
drop policy "ems_member_insert" on ems_member;
drop policy "ems_member_update" on ems_member;
create policy "ems_member_insert" on ems_member for insert with check (ems_is_admin());
create policy "ems_member_update" on ems_member for update using (ems_is_admin()) with check (ems_is_admin());

-- ems_clause = ข้อมูลอ้างอิง แก้ได้เฉพาะ admin
drop policy "ems_clause_insert" on ems_clause;
drop policy "ems_clause_update" on ems_clause;
create policy "ems_clause_insert" on ems_clause for insert with check (ems_is_admin());
create policy "ems_clause_update" on ems_clause for update using (ems_is_admin()) with check (ems_is_admin());

-- ---------------------------------------------------------------------
-- 14. SEED — โครงข้อกำหนด ISO 14001:2026 ข้อ 4-10
--     เก็บเฉพาะเลขข้อ ชื่อหัวข้อ และสรุปสิ่งที่ต้องมีหลักฐาน (เรียบเรียงขึ้นเอง)
--     ❌ ห้ามเติมเนื้อความเต็มของมาตรฐานลงตารางนี้ — ละเมิดลิขสิทธิ์ ISO
-- ---------------------------------------------------------------------
insert into ems_clause (clause_no, parent_no, title_th, title_en, sort_key, requires_di, di_summary_th, module_key) values
('4',     null,  'บริบทขององค์กร', 'Context of the organization', '04.00.00', false, null, null),
('4.1',   '4',   'การเข้าใจองค์กรและบริบท', 'Understanding the organization and its context', '04.01.00', false, null, 'context_issue'),
('4.2',   '4',   'การเข้าใจความต้องการและความคาดหวังของผู้มีส่วนได้ส่วนเสีย', 'Needs and expectations of interested parties', '04.02.00', false, null, 'interested_party'),
('4.3',   '4',   'การกำหนดขอบเขตของระบบการจัดการสิ่งแวดล้อม', 'Determining the scope of the EMS', '04.03.00', true,  'ขอบเขต EMS ต้องเป็นเอกสาร และต้องเปิดให้ผู้มีส่วนได้ส่วนเสียเข้าถึงได้', 'scope'),
('4.4',   '4',   'ระบบการจัดการสิ่งแวดล้อม', 'Environmental management system', '04.04.00', false, null, null),

('5',     null,  'ภาวะผู้นำ', 'Leadership', '05.00.00', false, null, null),
('5.1',   '5',   'ภาวะผู้นำและความมุ่งมั่น', 'Leadership and commitment', '05.01.00', false, null, 'role_assignment'),
('5.2',   '5',   'นโยบายสิ่งแวดล้อม', 'Environmental policy', '05.02.00', true,  'นโยบายต้องเป็นเอกสาร สื่อสารภายในองค์กร และเปิดให้ผู้มีส่วนได้ส่วนเสียเข้าถึง', 'policy'),
('5.3',   '5',   'บทบาท ความรับผิดชอบ และอำนาจหน้าที่', 'Roles, responsibilities and authorities', '05.03.00', false, null, 'role_assignment'),

('6',     null,  'การวางแผน', 'Planning', '06.00.00', false, null, null),
('6.1',   '6',   'การดำเนินการกับความเสี่ยงและโอกาส', 'Actions to address risks and opportunities', '06.01.00', false, null, null),
('6.1.1', '6.1', 'ทั่วไป', 'General', '06.01.01', true,  'กระบวนการของข้อ 6.1.2-6.1.5 ต้องเป็นเอกสารเท่าที่จำเป็นให้มั่นใจว่าทำตามแผนจริง', null),
('6.1.2', '6.1', 'ลักษณะปัญหาสิ่งแวดล้อม', 'Environmental aspects', '06.01.02', true,  'ต้องมีเอกสาร 3 อย่าง: ทะเบียนลักษณะปัญหาและผลกระทบ · เกณฑ์ตัดสินนัยสำคัญ · รายการที่มีนัยสำคัญ', 'aspect'),
('6.1.3', '6.1', 'พันธะการปฏิบัติ', 'Compliance obligations', '06.01.03', true,  'ทะเบียนพันธะการปฏิบัติต้องเป็นเอกสาร', 'obligation'),
('6.1.4', '6.1', 'ความเสี่ยงและโอกาส', 'Risks and opportunities', '06.01.04', true,  'ความเสี่ยงและโอกาสที่ต้องจัดการต้องเป็นเอกสาร', 'risk_opportunity'),
('6.1.5', '6.1', 'การวางแผนการปฏิบัติ', 'Planning action', '06.01.05', false, null, 'action'),
('6.2',   '6',   'วัตถุประสงค์ด้านสิ่งแวดล้อมและการวางแผนเพื่อบรรลุ', 'Environmental objectives and planning', '06.02.00', false, null, null),
('6.2.1', '6.2', 'วัตถุประสงค์ด้านสิ่งแวดล้อม', 'Environmental objectives', '06.02.01', true,  'วัตถุประสงค์ต้องเป็นเอกสาร วัดผลได้ ติดตาม สื่อสาร และปรับปรุงให้ทันสมัย', 'objective'),
('6.2.2', '6.2', 'การวางแผนเพื่อบรรลุวัตถุประสงค์', 'Planning actions to achieve objectives', '06.02.02', false, null, 'objective'),
('6.3',   '6',   'การวางแผนการเปลี่ยนแปลง', 'Planning of changes', '06.03.00', false, null, 'change'),

('7',     null,  'การสนับสนุน', 'Support', '07.00.00', false, null, null),
('7.1',   '7',   'ทรัพยากร', 'Resources', '07.01.00', false, null, null),
('7.2',   '7',   'ความสามารถ', 'Competence', '07.02.00', true,  'ต้องมีหลักฐานความสามารถของบุคลากร', 'competence'),
('7.3',   '7',   'ความตระหนัก', 'Awareness', '07.03.00', false, null, 'awareness'),
('7.4',   '7',   'การสื่อสาร', 'Communication', '07.04.00', false, null, null),
('7.4.1', '7.4', 'ทั่วไป', 'General', '07.04.01', true,  'ต้องมีหลักฐานการสื่อสาร รวมถึงการตอบกลับการสื่อสารที่เกี่ยวข้อง', 'communication'),
('7.4.2', '7.4', 'การสื่อสารภายใน', 'Internal communication', '07.04.02', false, null, 'communication'),
('7.4.3', '7.4', 'การสื่อสารภายนอก', 'External communication', '07.04.03', false, null, 'communication'),
('7.5',   '7',   'เอกสารสารสนเทศ', 'Documented information', '07.05.00', false, null, 'document'),
('7.5.1', '7.5', 'ทั่วไป', 'General', '07.05.01', true,  'ต้องมีเอกสารตามที่มาตรฐานกำหนด และที่องค์กรเห็นว่าจำเป็นต่อประสิทธิผล', 'document'),
('7.5.2', '7.5', 'การจัดทำและปรับปรุงเอกสาร', 'Creating and updating', '07.05.02', false, null, 'document'),
('7.5.3', '7.5', 'การควบคุมเอกสาร', 'Control of documented information', '07.05.03', false, null, 'document'),

('8',     null,  'การดำเนินการ', 'Operation', '08.00.00', false, null, null),
('8.1',   '8',   'การวางแผนและควบคุมการปฏิบัติงาน', 'Operational planning and control', '08.01.00', true,  'กระบวนการต้องเป็นเอกสารเท่าที่จำเป็นให้มั่นใจว่าทำตามแผนจริง', 'operational_control'),
('8.2',   '8',   'การเตรียมพร้อมและตอบสนองภาวะฉุกเฉิน', 'Emergency preparedness and response', '08.02.00', true,  'กระบวนการต้องเป็นเอกสารเท่าที่จำเป็นให้มั่นใจว่าทำตามแผนจริง', 'emergency'),

('9',     null,  'การประเมินสมรรถนะ', 'Performance evaluation', '09.00.00', false, null, null),
('9.1',   '9',   'การเฝ้าระวัง วัด วิเคราะห์ และประเมินผล', 'Monitoring, measurement, analysis and evaluation', '09.01.00', false, null, null),
('9.1.1', '9.1', 'ทั่วไป', 'General', '09.01.01', true,  'ต้องมีหลักฐานผลการเฝ้าระวัง วัด วิเคราะห์ และประเมินผล', 'monitoring'),
('9.1.2', '9.1', 'การประเมินการปฏิบัติตามพันธะ', 'Evaluation of compliance', '09.01.02', true,  'ต้องมีหลักฐานผลการประเมินการปฏิบัติตามพันธะการปฏิบัติ', 'compliance_eval'),
('9.2',   '9',   'การตรวจติดตามภายใน', 'Internal audit', '09.02.00', false, null, null),
('9.2.1', '9.2', 'ทั่วไป', 'General', '09.02.01', false, null, 'audit'),
('9.2.2', '9.2', 'โปรแกรมการตรวจติดตามภายใน', 'Internal audit programme', '09.02.02', true,  'ต้องมีเอกสาร 3 อย่าง: โปรแกรมการตรวจ · หลักฐานการดำเนินตามโปรแกรม · หลักฐานผลการตรวจ', 'audit'),
('9.3',   '9',   'การทบทวนของฝ่ายบริหาร', 'Management review', '09.03.00', false, null, null),
('9.3.1', '9.3', 'ทั่วไป', 'General', '09.03.01', false, null, 'management_review'),
('9.3.2', '9.3', 'ข้อมูลนำเข้าการทบทวน', 'Management review inputs', '09.03.02', false, null, 'management_review'),
('9.3.3', '9.3', 'ผลลัพธ์การทบทวน', 'Management review results', '09.03.03', true,  'ต้องมีหลักฐานผลลัพธ์ของการทบทวนฝ่ายบริหาร', 'management_review'),

('10',    null,  'การปรับปรุง', 'Improvement', '10.00.00', false, null, null),
('10.1',  '10',  'การปรับปรุงอย่างต่อเนื่อง', 'Continual improvement', '10.01.00', false, null, 'improvement'),
('10.2',  '10',  'สิ่งที่ไม่เป็นไปตามข้อกำหนดและการแก้ไข', 'Nonconformity and corrective action', '10.02.00', true,  'ต้องมีหลักฐานลักษณะของสิ่งที่ไม่เป็นไปตามข้อกำหนดและการกระทำที่ตามมา รวมถึงผลของการแก้ไข', 'nonconformity');

-- เกณฑ์ตัดสินนัยสำคัญตั้งต้น — ⚠️ ตั้งใจไม่ใส่ค่าน้ำหนัก/threshold สำเร็จรูป
-- เพราะเกณฑ์ที่ไม่ได้มาจากบริบทของบริษัทเอง จะตอบผู้ตรวจไม่ได้ว่า "ทำไมถึงใช้เกณฑ์นี้"
insert into ems_significance_criteria (code, name_th, description, threshold) values
('SEV',         'ความรุนแรงของผลกระทบ', 'ผลกระทบต่อสิ่งแวดล้อมรุนแรงเพียงใด', null),
('FREQ',        'ความถี่/โอกาสเกิด',    'เกิดบ่อยแค่ไหน หรือมีโอกาสเกิดมากน้อยเพียงใด', null),
('LEGAL',       'ข้อผูกพันทางกฎหมาย',   'มีกฎหมายหรือพันธะการปฏิบัติควบคุมอยู่หรือไม่', null),
('STAKEHOLDER', 'ความกังวลของผู้มีส่วนได้ส่วนเสีย', 'ชุมชนหรือผู้มีส่วนได้ส่วนเสียให้ความสำคัญเพียงใด', null);

-- ---------------------------------------------------------------------
-- 15. VIEW ตรวจสุขภาพระบบ — "สิ่งที่ผู้ตรวจจะเจอ"
-- ---------------------------------------------------------------------
create or replace view ems_di_coverage as
select
  c.clause_no,
  c.title_th,
  c.di_summary_th,
  c.module_key,
  exists (
    select 1 from ems_document_link dl where dl.clause_no = c.clause_no
  ) as has_linked_document
from ems_clause c
where c.requires_di
order by c.sort_key;
comment on view ems_di_coverage is 'ข้อที่บังคับให้มีเอกสาร 17 จุด + ผูกเอกสารจริงแล้วหรือยัง';

create or replace view ems_gap_alert as
  select '4.1' as clause_no, 'ยังไม่ได้ระบุสภาวะแวดล้อม (climate change / biodiversity / ecosystem) ตามที่ฉบับ 2026 บังคับ' as issue
  where not exists (select 1 from ems_context_issue where is_env_condition)
union all
  select '4.3', 'ขอบเขต EMS ยังไม่มีฉบับปัจจุบัน'
  where not exists (select 1 from ems_scope where is_current)
union all
  select '4.3', 'ขอบเขต EMS ยังไม่ได้เผยแพร่ให้ผู้มีส่วนได้ส่วนเสียเข้าถึง'
  where exists (select 1 from ems_scope where is_current and (public_url is null or public_url = ''))
union all
  select '5.2', 'นโยบายสิ่งแวดล้อมยังไม่ครบพันธะบังคับ 3 ข้อ'
  where exists (select 1 from ems_policy where is_current
                and not (commit_protect_env and commit_obligations and commit_improvement))
union all
  select '5.3', 'ยังไม่ได้มอบหมายผู้รับผิดชอบตามข้อ 5.3 a) หรือ b)'
  where not exists (select 1 from ems_role_assignment where is_conformity_owner)
     or not exists (select 1 from ems_role_assignment where is_reporting_owner)
union all
  select '6.1.2', 'มีลักษณะปัญหาที่ยังไม่ได้ตัดสินนัยสำคัญ'
  where exists (select 1 from ems_aspect where significance = 'pending')
union all
  select '6.1.2', 'ยังไม่ได้ระบุสถานการณ์ฉุกเฉินในทะเบียนลักษณะปัญหา'
  where not exists (select 1 from ems_aspect where condition = 'emergency')
union all
  select '6.2.2', 'มีวัตถุประสงค์ที่ยังไม่ผูกตัวชี้วัด'
  where exists (select 1 from ems_objective where indicator_id is null)
union all
  select '8.2', 'มีสถานการณ์ฉุกเฉินที่ยังไม่เคยซ้อมแผน'
  where exists (select 1 from ems_emergency_scenario s
                where not exists (select 1 from ems_emergency_event e where e.scenario_id = s.id))
union all
  select '9.1.1', 'มีเครื่องมือวัดที่เลยกำหนดสอบเทียบ'
  where exists (select 1 from ems_measuring_equipment where active and calibration_due < current_date)
union all
  select '10.2', 'มีการแก้ไขที่ยังไม่ได้ทบทวนประสิทธิผล'
  where exists (select 1 from ems_corrective_action where completed_at is not null and reviewed_at is null);
comment on view ems_gap_alert is 'ช่องว่างที่ผู้ตรวจจะเจอ — คำนวณสดจากข้อมูลจริง ไม่ใช่ checklist ที่ติ๊กเอง';
