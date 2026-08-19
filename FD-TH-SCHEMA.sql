-- FujiDoc (TH) — PostgreSQL schema v1.0
-- Site: Fujita Rashi Thailand (FRT) | Internal Document Control
-- Compatible with Supabase (Postgres 15+/17)
-- Numbering pattern (FRT actual): PD-{DEPT}-{SEQ}
-- Run this first, then FD-TH-SEED.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

-- ========== ENUMS ==========
DO $$ BEGIN
  CREATE TYPE user_status AS ENUM ('active', 'inactive', 'locked');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE doc_status AS ENUM (
    'draft', 'in_review', 'pending_approval', 'approved',
    'under_revision', 'obsolete', 'suspended'
  );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE doc_level AS ENUM ('L1', 'L2', 'L3', 'L4');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE system_scope AS ENUM ('qms', 'ems', 'iatf', 'integrated', 'other');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE confidentiality AS ENUM ('internal', 'restricted', 'public_internal');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE workflow_task_type AS ENUM ('review', 'approve');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled', 'skipped');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE checklist_layer AS ENUM ('A_ISO', 'B_ORG');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE checklist_result AS ENUM ('pass', 'fail', 'na', 'blank');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE multi_reviewer_mode AS ENUM ('none', 'parallel', 'sequence');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE distribution_target_type AS ENUM ('department', 'position', 'user');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE notification_channel AS ENUM ('in_app', 'email');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE audit_action AS ENUM (
    'create', 'update', 'submit', 'review_pass', 'review_reject',
    'approve', 'reject', 'obsolete', 'download', 'view', 'export',
    'login', 'logout', 'permission_change', 'config_change', 'import',
    'disposition', 'override_sod'
  );
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- ========== ORG ==========
CREATE TABLE IF NOT EXISTS sites (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code       TEXT NOT NULL UNIQUE,
  name_th    TEXT NOT NULL,
  name_en    TEXT,
  timezone   TEXT NOT NULL DEFAULT 'Asia/Bangkok',
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS departments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id    UUID NOT NULL REFERENCES sites(id),
  code       TEXT NOT NULL,
  name_th    TEXT NOT NULL,
  name_en    TEXT,
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (site_id, code)
);

CREATE TABLE IF NOT EXISTS positions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id    UUID NOT NULL REFERENCES sites(id),
  code       TEXT NOT NULL,
  name_th    TEXT NOT NULL,
  name_en    TEXT,
  role_key   TEXT NOT NULL,   -- admin, dc, author, reviewer, approver, reader, auditor, plant_mgr
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (site_id, code)
);

CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         CITEXT NOT NULL UNIQUE,
  password_hash TEXT,
  full_name_th  TEXT NOT NULL,
  full_name_en  TEXT,
  status        user_status NOT NULL DEFAULT 'active',
  locale        TEXT NOT NULL DEFAULT 'th',
  failed_logins INT NOT NULL DEFAULT 0,
  locked_until  TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_assignments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  site_id       UUID NOT NULL REFERENCES sites(id),
  department_id UUID NOT NULL REFERENCES departments(id),
  position_id   UUID NOT NULL REFERENCES positions(id),
  is_primary    BOOLEAN NOT NULL DEFAULT TRUE,
  valid_from    DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_to      DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_user_assignments_user ON user_assignments(user_id);

-- ========== CONFIG ==========
CREATE TABLE IF NOT EXISTS document_types (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code          TEXT NOT NULL UNIQUE,   -- POL, MAN, PRO, WI, FM, REC, EXT, DWG
  name_th       TEXT NOT NULL,
  name_en       TEXT,
  default_level doc_level,
  is_external   BOOLEAN NOT NULL DEFAULT FALSE,
  is_record     BOOLEAN NOT NULL DEFAULT FALSE,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS numbering_rules (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id               UUID NOT NULL REFERENCES sites(id),
  pattern               TEXT NOT NULL DEFAULT 'PD-{DEPT}-{SEQ}',
  seq_padding           INT NOT NULL DEFAULT 3,
  revision_style        TEXT NOT NULL DEFAULT 'numeric',
  allow_manual_override BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (site_id)
);

CREATE TABLE IF NOT EXISTS document_sequences (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id          UUID NOT NULL REFERENCES sites(id),
  department_id    UUID NOT NULL REFERENCES departments(id),
  document_type_id UUID NOT NULL REFERENCES document_types(id),
  next_seq         INT NOT NULL DEFAULT 1,
  UNIQUE (site_id, department_id, document_type_id)
);

CREATE TABLE IF NOT EXISTS approval_matrix_versions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id        UUID NOT NULL REFERENCES sites(id),
  version_no     INT NOT NULL,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes          TEXT,
  created_by     UUID REFERENCES users(id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (site_id, version_no)
);

CREATE TABLE IF NOT EXISTS approval_matrix_rules (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matrix_version_id  UUID NOT NULL REFERENCES approval_matrix_versions(id) ON DELETE CASCADE,
  document_type_id   UUID NOT NULL REFERENCES document_types(id),
  level              doc_level NOT NULL,
  system_scope       system_scope NOT NULL,
  author_role_key    TEXT NOT NULL,
  reviewer1_role_key TEXT NOT NULL,
  reviewer2_role_key TEXT,
  approver_role_key  TEXT NOT NULL,
  sod_required       BOOLEAN NOT NULL DEFAULT TRUE,
  multi_reviewer     multi_reviewer_mode NOT NULL DEFAULT 'none',
  review_sla_days    INT NOT NULL DEFAULT 5,
  approve_sla_days   INT NOT NULL DEFAULT 3,
  is_active          BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX IF NOT EXISTS idx_matrix_rules_lookup
  ON approval_matrix_rules(matrix_version_id, document_type_id, level, system_scope);

CREATE TABLE IF NOT EXISTS checklist_templates (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id    UUID NOT NULL REFERENCES sites(id),
  code       TEXT NOT NULL,
  name_th    TEXT NOT NULL,
  version_no INT NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (site_id, code, version_no)
);

CREATE TABLE IF NOT EXISTS checklist_items (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id    UUID NOT NULL REFERENCES checklist_templates(id) ON DELETE CASCADE,
  layer          checklist_layer NOT NULL,
  item_code      TEXT NOT NULL,
  statement_th   TEXT NOT NULL,
  statement_en   TEXT,
  is_required    BOOLEAN NOT NULL DEFAULT TRUE,
  applies_filter JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order     INT NOT NULL DEFAULT 0,
  is_enabled     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS iso_clauses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  standard    TEXT NOT NULL,   -- ISO9001, ISO14001, IATF16949
  clause_code TEXT NOT NULL,
  title_en    TEXT,
  title_th    TEXT,
  UNIQUE (standard, clause_code)
);

CREATE TABLE IF NOT EXISTS processes (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id   UUID NOT NULL REFERENCES sites(id),
  code      TEXT NOT NULL,
  name_th   TEXT NOT NULL,
  name_en   TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (site_id, code)
);

CREATE TABLE IF NOT EXISTS sla_policies (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id           UUID NOT NULL REFERENCES sites(id),
  name              TEXT NOT NULL,
  review_days       INT NOT NULL DEFAULT 5,
  approve_days      INT NOT NULL DEFAULT 3,
  reminder_days     INT[] NOT NULL DEFAULT ARRAY[90,30,7],
  business_calendar TEXT NOT NULL DEFAULT 'TH',
  UNIQUE (site_id, name)
);

CREATE TABLE IF NOT EXISTS system_settings (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id                 UUID NOT NULL REFERENCES sites(id) UNIQUE,
  max_file_mb             INT NOT NULL DEFAULT 50,
  allowed_mime            TEXT[] NOT NULL DEFAULT ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/png', 'image/jpeg'
  ],
  watermark_controlled    TEXT NOT NULL DEFAULT 'CONTROLLED COPY',
  watermark_draft         TEXT NOT NULL DEFAULT 'DRAFT — NOT FOR USE',
  watermark_obsolete      TEXT NOT NULL DEFAULT 'OBSOLETE',
  default_retention_years INT NOT NULL DEFAULT 5,
  session_minutes         INT NOT NULL DEFAULT 480,
  lockout_attempts        INT NOT NULL DEFAULT 5,
  config                  JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== DOCUMENTS ==========
CREATE TABLE IF NOT EXISTS documents (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id              UUID NOT NULL REFERENCES sites(id),
  document_no          TEXT NOT NULL,
  title_th             TEXT NOT NULL,
  title_en             TEXT,
  title_ja             TEXT,
  document_type_id     UUID NOT NULL REFERENCES document_types(id),
  level                doc_level NOT NULL,
  system_scope         system_scope NOT NULL DEFAULT 'integrated',
  owner_department_id  UUID NOT NULL REFERENCES departments(id),
  process_id           UUID REFERENCES processes(id),
  language_codes       TEXT[] NOT NULL DEFAULT ARRAY['th'],
  confidentiality      confidentiality NOT NULL DEFAULT 'internal',
  is_external          BOOLEAN NOT NULL DEFAULT FALSE,
  external_source      TEXT,
  customer_tag         TEXT,
  status               doc_status NOT NULL DEFAULT 'draft',
  current_revision_id  UUID,
  retention_years      INT,
  disposition_method   TEXT,
  legal_hold           BOOLEAN NOT NULL DEFAULT FALSE,
  next_review_date     DATE,
  effective_date       DATE,
  training_impact      BOOLEAN,
  training_impact_note TEXT,
  created_by           UUID REFERENCES users(id),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (site_id, document_no)
);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(site_id, status);
CREATE INDEX IF NOT EXISTS idx_documents_owner ON documents(owner_department_id);
CREATE INDEX IF NOT EXISTS idx_documents_next_review ON documents(next_review_date);

CREATE TABLE IF NOT EXISTS document_revisions (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id            UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  revision_label         TEXT NOT NULL,
  change_summary         TEXT,
  status                 doc_status NOT NULL DEFAULT 'draft',
  file_storage_key       TEXT,
  file_name              TEXT,
  file_mime              TEXT,
  file_size_bytes        BIGINT,
  file_sha256            TEXT,
  format_note            TEXT,
  is_immutable           BOOLEAN NOT NULL DEFAULT FALSE,
  compliance_score       NUMERIC(5,2),
  checklist_template_id  UUID REFERENCES checklist_templates(id),
  matrix_rule_id         UUID REFERENCES approval_matrix_rules(id),
  author_user_id         UUID REFERENCES users(id),
  submitted_at           TIMESTAMPTZ,
  approved_at            TIMESTAMPTZ,
  approved_by            UUID REFERENCES users(id),
  effective_date         DATE,
  obsolete_at            TIMESTAMPTZ,
  obsolete_reason        TEXT,
  supersedes_revision_id UUID REFERENCES document_revisions(id),
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (document_id, revision_label)
);
CREATE INDEX IF NOT EXISTS idx_revisions_doc ON document_revisions(document_id);

DO $$ BEGIN
  ALTER TABLE documents
    ADD CONSTRAINT fk_documents_current_revision
    FOREIGN KEY (current_revision_id) REFERENCES document_revisions(id);
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE TABLE IF NOT EXISTS document_clause_links (
  document_id   UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  iso_clause_id UUID NOT NULL REFERENCES iso_clauses(id) ON DELETE CASCADE,
  PRIMARY KEY (document_id, iso_clause_id)
);

CREATE TABLE IF NOT EXISTS document_relations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id         UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  related_document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  relation_type       TEXT NOT NULL,
  CHECK (document_id <> related_document_id)
);

-- ========== WORKFLOW ==========
CREATE TABLE IF NOT EXISTS workflow_instances (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id    UUID NOT NULL REFERENCES documents(id),
  revision_id    UUID NOT NULL REFERENCES document_revisions(id),
  matrix_rule_id UUID REFERENCES approval_matrix_rules(id),
  state          doc_status NOT NULL,
  started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at   TIMESTAMPTZ,
  created_by     UUID REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS idx_workflow_rev ON workflow_instances(revision_id);

CREATE TABLE IF NOT EXISTS workflow_tasks (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id       UUID NOT NULL REFERENCES workflow_instances(id) ON DELETE CASCADE,
  task_type         workflow_task_type NOT NULL,
  assignee_user_id  UUID REFERENCES users(id),
  assignee_role_key TEXT,
  sequence_no       INT NOT NULL DEFAULT 1,
  status            task_status NOT NULL DEFAULT 'pending',
  due_at            TIMESTAMPTZ,
  started_at        TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ,
  decision_comment  TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON workflow_tasks(assignee_user_id, status);

CREATE TABLE IF NOT EXISTS checklist_results (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id        UUID NOT NULL REFERENCES workflow_instances(id) ON DELETE CASCADE,
  revision_id        UUID NOT NULL REFERENCES document_revisions(id),
  checklist_item_id  UUID NOT NULL REFERENCES checklist_items(id),
  item_code_snapshot TEXT NOT NULL,
  statement_snapshot TEXT NOT NULL,
  layer              checklist_layer NOT NULL,
  is_required        BOOLEAN NOT NULL,
  result             checklist_result NOT NULL DEFAULT 'blank',
  comment            TEXT,
  answered_by        UUID REFERENCES users(id),
  answered_at        TIMESTAMPTZ,
  UNIQUE (workflow_id, checklist_item_id)
);

-- ========== DISTRIBUTION & ACCESS ==========
CREATE TABLE IF NOT EXISTS distribution_rules (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id   UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  revision_id   UUID REFERENCES document_revisions(id),
  target_type   distribution_target_type NOT NULL,
  department_id UUID REFERENCES departments(id),
  position_id   UUID REFERENCES positions(id),
  user_id       UUID REFERENCES users(id),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_distribution_doc ON distribution_rules(document_id);

CREATE TABLE IF NOT EXISTS kiosk_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  token       TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  label       TEXT,
  workstation TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_by  UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS access_logs (
  id          BIGSERIAL PRIMARY KEY,
  document_id UUID REFERENCES documents(id),
  revision_id UUID REFERENCES document_revisions(id),
  user_id     UUID REFERENCES users(id),
  action      TEXT NOT NULL,
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_access_logs_doc ON access_logs(document_id, created_at DESC);

-- ========== NOTIFICATIONS & AUDIT ==========
CREATE TABLE IF NOT EXISTS notifications (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel      notification_channel NOT NULL DEFAULT 'in_app',
  title        TEXT NOT NULL,
  body         TEXT,
  link_path    TEXT,
  is_read      BOOLEAN NOT NULL DEFAULT FALSE,
  email_status TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

CREATE TABLE IF NOT EXISTS audit_events (
  id            BIGSERIAL PRIMARY KEY,
  occurred_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  actor_user_id UUID REFERENCES users(id),
  site_id       UUID REFERENCES sites(id),
  action        audit_action NOT NULL,
  entity_type   TEXT NOT NULL,
  entity_id     TEXT,
  document_id   UUID,
  revision_id   UUID,
  ip_address    INET,
  metadata      JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_audit_occurred ON audit_events(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_doc ON audit_events(document_id);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_events(actor_user_id);

-- Append-only guard on audit_events
CREATE OR REPLACE FUNCTION prevent_audit_mutation()
RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  RAISE EXCEPTION 'audit_events is append-only';
END;
$fn$;

DROP TRIGGER IF EXISTS trg_audit_no_update ON audit_events;
CREATE TRIGGER trg_audit_no_update
  BEFORE UPDATE OR DELETE ON audit_events
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_mutation();

-- ========== IMPORT STAGING ==========
CREATE TABLE IF NOT EXISTS import_batches (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id      UUID NOT NULL REFERENCES sites(id),
  file_name    TEXT,
  uploaded_by  UUID REFERENCES users(id),
  status       TEXT NOT NULL DEFAULT 'pending',
  total_rows   INT,
  success_rows INT,
  error_rows   INT,
  error_report JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== VIEWS ==========
CREATE OR REPLACE VIEW v_documents_overdue_review AS
SELECT d.* FROM documents d
WHERE d.status = 'approved'
  AND d.next_review_date IS NOT NULL
  AND d.next_review_date < CURRENT_DATE;

CREATE OR REPLACE VIEW v_open_tasks AS
SELECT t.*, w.document_id, w.revision_id, d.document_no, d.title_th
FROM workflow_tasks t
JOIN workflow_instances w ON w.id = t.workflow_id
JOIN documents d ON d.id = w.document_id
WHERE t.status IN ('pending', 'in_progress');

COMMENT ON TABLE documents IS 'Master Document Register header';
COMMENT ON TABLE document_revisions IS 'Versioned files; immutable after approve';
COMMENT ON TABLE checklist_results IS 'Snapshotted ISO 7.5 + org rule evidence';
COMMENT ON TABLE audit_events IS 'Append-only compliance trail';

-- Done. Next: run FD-TH-SEED.sql
