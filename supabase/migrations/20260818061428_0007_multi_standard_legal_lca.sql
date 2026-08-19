-- =====================================================================
-- 0007_multi_standard_legal_lca
-- จัดโครง FujiDoc ให้ล้อกับโปรเจกต์โรงไฟฟ้าโรจนะ (Vite+React+TS · 21 หน้า)
--
-- 3 ช่องว่างที่พบจากการเทียบ:
--   (1) โรจนะทำ ISO 14001 + ISO 9001 พร้อมกัน (มี lib/qms.ts) แต่ ems_clause ของผม
--       ผูกกับ ISO 14001 อย่างเดียว และใช้ clause_no เป็น PK เดี่ยว
--       ⇒ ใส่ ISO 9001 ไม่ได้เลยเพราะเลขข้อชนกัน (ทั้งสองมาตรฐานมีข้อ 4.1, 10.2)
--       ⚠️ ตารางทุกตัวยังว่าง = แก้ตอนนี้ฟรี · แก้ทีหลังต้องย้ายข้อมูลจริง
--   (2) โรจนะมีทะเบียนกฎหมายจัดหมวด 11 หมวดพร้อมรหัสนำหน้า (FB/SO/SM/RD/FP/EV/CS/CC/WW/WD/TR)
--       ⇒ ems_compliance_obligation ยังไม่มีหมวด เอาโครงของโรจนะมาใช้ได้เลย
--   (3) โรจนะมีโมดูล LCA (pages/Lca.tsx + lib/lca.ts + เทสต์) — ของผมไม่มี
--       ทั้งที่ ISO 14001 ข้อ 6.1.2 และ 8.1 บังคับให้พิจารณา "มุมมองวัฏจักรชีวิต"
-- =====================================================================

-- ── (1) รองรับหลายมาตรฐาน ───────────────────────────────────────────
alter table ems_clause add column if not exists standard text not null default 'ISO14001';
alter table ems_clause add constraint ems_clause_standard_ck
  check (standard in ('ISO14001','ISO9001','ISO45001','ISO50001'));

-- ปลด FK ทุกตัวที่ชี้มา ems_clause (ชื่อ constraint อาจต่างกัน จึงค้นเอาแทนการเดา)
do $$
declare c record;
begin
  for c in select conname, conrelid::regclass as tbl from pg_constraint
           where confrelid = 'public.ems_clause'::regclass and contype = 'f'
  loop execute format('alter table %s drop constraint %I', c.tbl, c.conname); end loop;
end $$;

-- เปลี่ยน PK เป็น (มาตรฐาน, เลขข้อ)
do $$
declare pk text;
begin
  select conname into pk from pg_constraint
   where conrelid = 'public.ems_clause'::regclass and contype = 'p';
  if pk is not null then execute format('alter table ems_clause drop constraint %I', pk); end if;
end $$;
alter table ems_clause add primary key (standard, clause_no);

-- ตารางที่อ้างข้อกำหนดต้องระบุด้วยว่าอ้างของมาตรฐานไหน
alter table ems_document_link add column if not exists standard text not null default 'ISO14001';
alter table ems_audit_finding add column if not exists standard text not null default 'ISO14001';
alter table ems_nonconformity add column if not exists standard text not null default 'ISO14001';

alter table ems_clause add constraint ems_clause_parent_fk
  foreign key (standard, parent_no) references ems_clause(standard, clause_no);
alter table ems_document_link add constraint ems_document_link_clause_fk
  foreign key (standard, clause_no) references ems_clause(standard, clause_no);
alter table ems_audit_finding add constraint ems_audit_finding_clause_fk
  foreign key (standard, clause_no) references ems_clause(standard, clause_no);
alter table ems_nonconformity add constraint ems_nonconformity_clause_fk
  foreign key (standard, clause_no) references ems_clause(standard, clause_no);

comment on column ems_clause.standard is 'มาตรฐานที่ข้อนี้สังกัด — โรงไฟฟ้าโรจนะทำ 14001+9001 คู่กัน FujiDoc จึงต้องรองรับตั้งแต่ต้น';

-- ── (2) หมวดกฎหมาย ตามที่โรจนะจัดไว้จริง ─────────────────────────────
create table if not exists ems_legal_category (
  code        text primary key,          -- รหัสนำหน้าเลขที่กฎหมาย เช่น FB01, SO12
  name_en     text not null,
  name_th     text not null,
  sort_order  int not null,
  active      boolean not null default true
);
comment on table ems_legal_category is 'หมวดกฎหมาย 11 หมวด ยกโครงจากทะเบียนกฎหมายของโรงไฟฟ้าโรจนะ (โฟลเดอร์ กฎหมาย/)';

insert into ems_legal_category (code, name_en, name_th, sort_order) values
 ('FB','Factory',                 'โรงงาน',                        1),
 ('SO','Occupational Health',     'อาชีวอนามัยและความปลอดภัย',      2),
 ('SM','Crane, Forklift, Boiler', 'ปั้นจั่น รถยก และหม้อไอน้ำ',      3),
 ('RD','Radiation',               'รังสี',                          4),
 ('FP','Fire Protection',         'ป้องกันอัคคีภัย',                 5),
 ('EV','Energy',                  'พลังงาน',                        6),
 ('CS','Confined Space',          'ที่อับอากาศ',                     7),
 ('CC','Chemical',                'สารเคมีและวัตถุอันตราย',          8),
 ('WW','Water Pollution',         'มลพิษทางน้ำ',                    9),
 ('WD','Waste, Smell and Sewage', 'ของเสีย กลิ่น และน้ำเสีย',       10),
 ('TR','Transport',               'การขนส่ง',                      11)
on conflict (code) do nothing;

alter table ems_compliance_obligation add column if not exists category_code text references ems_legal_category(code);
alter table ems_compliance_obligation add column if not exists doc_no text;   -- FB01, SO12 …
alter table ems_compliance_obligation add column if not exists pending_update boolean not null default false;
comment on column ems_compliance_obligation.pending_update is 'ตรงกับโฟลเดอร์ "รออัพเดทกฎหมาย" ของโรจนะ — กฎหมายที่รู้ว่าเปลี่ยนแล้วแต่ยังไม่ได้ทบทวน';

-- ── (3) โมดูล LCA (มุมมองวัฏจักรชีวิต ข้อ 6.1.2 · 8.1) ────────────────
create table if not exists ems_lca_study (
  id           uuid primary key default gen_random_uuid(),
  code         text unique,
  product      text not null,              -- ผลิตภัณฑ์/บริการที่ศึกษา
  functional_unit text not null,           -- หน่วยเชิงหน้าที่ เช่น "สลักเกลียว 1,000 ชิ้น"
  scope_note   text,                       -- cradle-to-gate / cradle-to-grave
  period_start date, period_end date,
  responsible  uuid references ems_member(user_id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
comment on table ems_lca_study is 'การประเมินวัฏจักรชีวิต — ล้อกับ pages/Lca.tsx ของโรจนะ';

create table if not exists ems_lca_stage_impact (
  id          uuid primary key default gen_random_uuid(),
  study_id    uuid not null references ems_lca_study(id) on delete cascade,
  stage       ems_lifecycle_stage not null,
  aspect_id   uuid references ems_aspect(id),      -- โยงกลับทะเบียน 6.1.2
  indicator   text not null,                       -- เช่น การใช้น้ำ / พลังงาน / ของเสีย
  unit        text not null,
  value       numeric,
  data_source text not null,                       -- ⭐ บังคับ: ตัวเลข LCA ที่ไม่มีแหล่ง = ตอบผู้ตรวจไม่ได้
  is_estimate boolean not null default false,
  note        text,
  created_at  timestamptz not null default now(),
  unique (study_id, stage, indicator)
);
comment on table ems_lca_stage_impact is 'ผลกระทบรายขั้นวัฏจักรชีวิต — บังคับระบุแหล่งข้อมูลเสมอ';

-- RLS ให้ตารางใหม่ (นโยบายเดียวกับ 0001)
-- helper อยู่ที่ ems_private หลังรัน 0005 · ถ้ายังไม่ได้รันจะอยู่ที่ public
-- ตรวจว่าอยู่ที่ไหนแล้วค่อยประกอบชื่อ ดีกว่าดักด้วย exception (ชื่อ exception เดาผิดได้)
do $$
declare
  t text;
  pfx text;
begin
  select case when exists (
      select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'ems_private' and p.proname = 'ems_is_member')
    then 'ems_private.' else '' end
  into pfx;

  foreach t in array array['ems_legal_category','ems_lca_study','ems_lca_stage_impact'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "%s_read"   on %I for select using (%sems_is_member())', t, t, pfx);
    execute format('create policy "%s_insert" on %I for insert with check (%sems_can_write())', t, t, pfx);
    execute format('create policy "%s_update" on %I for update using (%sems_can_write()) with check (%sems_can_write())', t, t, pfx, pfx);
    execute format('create policy "%s_delete" on %I for delete using (%sems_is_admin())', t, t, pfx);
  end loop;

  if exists (select 1 from pg_roles where rolname = 'anon') then
    foreach t in array array['ems_legal_category','ems_lca_study','ems_lca_stage_impact'] loop
      execute format('revoke all on %I from anon', t);
    end loop;
  end if;
  raise notice 'ตั้ง RLS ให้ 3 ตารางใหม่ · helper prefix = %', coalesce(nullif(pfx,''),'public');
end $$;

create trigger ems_lca_study_touch before update on ems_lca_study
  for each row execute function ems_touch_updated_at();
