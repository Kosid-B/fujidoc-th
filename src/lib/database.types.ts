export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      access_logs: {
        Row: {
          action: string
          created_at: string
          document_id: string | null
          id: number
          ip_address: unknown
          revision_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          document_id?: string | null
          id?: number
          ip_address?: unknown
          revision_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          document_id?: string | null
          id?: number
          ip_address?: unknown
          revision_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "access_logs_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_logs_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "v_documents_overdue_review"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_logs_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_approval_gate"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "access_logs_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_check_summary"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "access_logs_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_matrix_rules: {
        Row: {
          approve_sla_days: number
          approver_role_key: string
          author_role_key: string
          document_type_id: string
          id: string
          is_active: boolean
          level: Database["public"]["Enums"]["doc_level"]
          matrix_version_id: string
          multi_reviewer: Database["public"]["Enums"]["multi_reviewer_mode"]
          review_sla_days: number
          reviewer1_role_key: string
          reviewer2_role_key: string | null
          sod_required: boolean
          system_scope: Database["public"]["Enums"]["system_scope"]
        }
        Insert: {
          approve_sla_days?: number
          approver_role_key: string
          author_role_key: string
          document_type_id: string
          id?: string
          is_active?: boolean
          level: Database["public"]["Enums"]["doc_level"]
          matrix_version_id: string
          multi_reviewer?: Database["public"]["Enums"]["multi_reviewer_mode"]
          review_sla_days?: number
          reviewer1_role_key: string
          reviewer2_role_key?: string | null
          sod_required?: boolean
          system_scope: Database["public"]["Enums"]["system_scope"]
        }
        Update: {
          approve_sla_days?: number
          approver_role_key?: string
          author_role_key?: string
          document_type_id?: string
          id?: string
          is_active?: boolean
          level?: Database["public"]["Enums"]["doc_level"]
          matrix_version_id?: string
          multi_reviewer?: Database["public"]["Enums"]["multi_reviewer_mode"]
          review_sla_days?: number
          reviewer1_role_key?: string
          reviewer2_role_key?: string | null
          sod_required?: boolean
          system_scope?: Database["public"]["Enums"]["system_scope"]
        }
        Relationships: [
          {
            foreignKeyName: "approval_matrix_rules_document_type_id_fkey"
            columns: ["document_type_id"]
            isOneToOne: false
            referencedRelation: "document_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_matrix_rules_matrix_version_id_fkey"
            columns: ["matrix_version_id"]
            isOneToOne: false
            referencedRelation: "approval_matrix_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_matrix_versions: {
        Row: {
          created_at: string
          created_by: string | null
          effective_from: string
          id: string
          notes: string | null
          site_id: string
          version_no: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          effective_from?: string
          id?: string
          notes?: string | null
          site_id: string
          version_no: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          effective_from?: string
          id?: string
          notes?: string | null
          site_id?: string
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "approval_matrix_versions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_matrix_versions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          action: Database["public"]["Enums"]["audit_action"]
          actor_user_id: string | null
          document_id: string | null
          entity_id: string | null
          entity_type: string
          id: number
          ip_address: unknown
          metadata: Json
          occurred_at: string
          revision_id: string | null
          site_id: string | null
        }
        Insert: {
          action: Database["public"]["Enums"]["audit_action"]
          actor_user_id?: string | null
          document_id?: string | null
          entity_id?: string | null
          entity_type: string
          id?: number
          ip_address?: unknown
          metadata?: Json
          occurred_at?: string
          revision_id?: string | null
          site_id?: string | null
        }
        Update: {
          action?: Database["public"]["Enums"]["audit_action"]
          actor_user_id?: string | null
          document_id?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: number
          ip_address?: unknown
          metadata?: Json
          occurred_at?: string
          revision_id?: string | null
          site_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_events_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      checklist_items: {
        Row: {
          applies_filter: Json
          auto_rule: string | null
          check_mode: Database["public"]["Enums"]["check_mode"]
          id: string
          is_enabled: boolean
          is_required: boolean
          item_code: string
          layer: Database["public"]["Enums"]["checklist_layer"]
          sort_order: number
          statement_en: string | null
          statement_th: string
          template_id: string
        }
        Insert: {
          applies_filter?: Json
          auto_rule?: string | null
          check_mode?: Database["public"]["Enums"]["check_mode"]
          id?: string
          is_enabled?: boolean
          is_required?: boolean
          item_code: string
          layer: Database["public"]["Enums"]["checklist_layer"]
          sort_order?: number
          statement_en?: string | null
          statement_th: string
          template_id: string
        }
        Update: {
          applies_filter?: Json
          auto_rule?: string | null
          check_mode?: Database["public"]["Enums"]["check_mode"]
          id?: string
          is_enabled?: boolean
          is_required?: boolean
          item_code?: string
          layer?: Database["public"]["Enums"]["checklist_layer"]
          sort_order?: number
          statement_en?: string | null
          statement_th?: string
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklist_items_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "checklist_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      checklist_results: {
        Row: {
          answered_at: string | null
          answered_by: string | null
          checklist_item_id: string
          comment: string | null
          id: string
          is_required: boolean
          item_code_snapshot: string
          layer: Database["public"]["Enums"]["checklist_layer"]
          result: Database["public"]["Enums"]["checklist_result"]
          revision_id: string
          statement_snapshot: string
          workflow_id: string
        }
        Insert: {
          answered_at?: string | null
          answered_by?: string | null
          checklist_item_id: string
          comment?: string | null
          id?: string
          is_required: boolean
          item_code_snapshot: string
          layer: Database["public"]["Enums"]["checklist_layer"]
          result?: Database["public"]["Enums"]["checklist_result"]
          revision_id: string
          statement_snapshot: string
          workflow_id: string
        }
        Update: {
          answered_at?: string | null
          answered_by?: string | null
          checklist_item_id?: string
          comment?: string | null
          id?: string
          is_required?: boolean
          item_code_snapshot?: string
          layer?: Database["public"]["Enums"]["checklist_layer"]
          result?: Database["public"]["Enums"]["checklist_result"]
          revision_id?: string
          statement_snapshot?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklist_results_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checklist_results_checklist_item_id_fkey"
            columns: ["checklist_item_id"]
            isOneToOne: false
            referencedRelation: "checklist_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checklist_results_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_approval_gate"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "checklist_results_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_check_summary"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "checklist_results_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checklist_results_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflow_instances"
            referencedColumns: ["id"]
          },
        ]
      }
      checklist_templates: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name_th: string
          site_id: string
          version_no: number
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name_th: string
          site_id: string
          version_no: number
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name_th?: string
          site_id?: string
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "checklist_templates_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name_en: string | null
          name_th: string
          site_id: string
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name_en?: string | null
          name_th: string
          site_id: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name_en?: string | null
          name_th?: string
          site_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      distribution_rules: {
        Row: {
          created_at: string
          department_id: string | null
          document_id: string
          id: string
          position_id: string | null
          revision_id: string | null
          target_type: Database["public"]["Enums"]["distribution_target_type"]
          user_id: string | null
        }
        Insert: {
          created_at?: string
          department_id?: string | null
          document_id: string
          id?: string
          position_id?: string | null
          revision_id?: string | null
          target_type: Database["public"]["Enums"]["distribution_target_type"]
          user_id?: string | null
        }
        Update: {
          created_at?: string
          department_id?: string | null
          document_id?: string
          id?: string
          position_id?: string | null
          revision_id?: string | null
          target_type?: Database["public"]["Enums"]["distribution_target_type"]
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "distribution_rules_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distribution_rules_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distribution_rules_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "v_documents_overdue_review"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distribution_rules_position_id_fkey"
            columns: ["position_id"]
            isOneToOne: false
            referencedRelation: "positions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distribution_rules_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_approval_gate"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "distribution_rules_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_check_summary"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "distribution_rules_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distribution_rules_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      document_check_findings: {
        Row: {
          checked_at: string
          evidence: string | null
          fix_th: string
          id: string
          item_code: string
          layer: Database["public"]["Enums"]["checklist_layer"]
          problem_th: string
          revision_id: string
          severity: Database["public"]["Enums"]["finding_severity"]
        }
        Insert: {
          checked_at?: string
          evidence?: string | null
          fix_th: string
          id?: string
          item_code: string
          layer: Database["public"]["Enums"]["checklist_layer"]
          problem_th: string
          revision_id: string
          severity: Database["public"]["Enums"]["finding_severity"]
        }
        Update: {
          checked_at?: string
          evidence?: string | null
          fix_th?: string
          id?: string
          item_code?: string
          layer?: Database["public"]["Enums"]["checklist_layer"]
          problem_th?: string
          revision_id?: string
          severity?: Database["public"]["Enums"]["finding_severity"]
        }
        Relationships: [
          {
            foreignKeyName: "document_check_findings_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_approval_gate"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "document_check_findings_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_check_summary"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "document_check_findings_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      document_clause_links: {
        Row: {
          document_id: string
          iso_clause_id: string
        }
        Insert: {
          document_id: string
          iso_clause_id: string
        }
        Update: {
          document_id?: string
          iso_clause_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_clause_links_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_clause_links_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "v_documents_overdue_review"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_clause_links_iso_clause_id_fkey"
            columns: ["iso_clause_id"]
            isOneToOne: false
            referencedRelation: "iso_clauses"
            referencedColumns: ["id"]
          },
        ]
      }
      document_relations: {
        Row: {
          document_id: string
          id: string
          related_document_id: string
          relation_type: string
        }
        Insert: {
          document_id: string
          id?: string
          related_document_id: string
          relation_type: string
        }
        Update: {
          document_id?: string
          id?: string
          related_document_id?: string
          relation_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_relations_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_relations_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "v_documents_overdue_review"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_relations_related_document_id_fkey"
            columns: ["related_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_relations_related_document_id_fkey"
            columns: ["related_document_id"]
            isOneToOne: false
            referencedRelation: "v_documents_overdue_review"
            referencedColumns: ["id"]
          },
        ]
      }
      document_revisions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          author_user_id: string | null
          change_summary: string | null
          checklist_template_id: string | null
          compliance_score: number | null
          created_at: string
          document_id: string
          effective_date: string | null
          file_mime: string | null
          file_name: string | null
          file_sha256: string | null
          file_size_bytes: number | null
          file_storage_key: string | null
          format_note: string | null
          id: string
          is_immutable: boolean
          matrix_rule_id: string | null
          obsolete_at: string | null
          obsolete_reason: string | null
          revision_label: string
          status: Database["public"]["Enums"]["doc_status"]
          submitted_at: string | null
          supersedes_revision_id: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          author_user_id?: string | null
          change_summary?: string | null
          checklist_template_id?: string | null
          compliance_score?: number | null
          created_at?: string
          document_id: string
          effective_date?: string | null
          file_mime?: string | null
          file_name?: string | null
          file_sha256?: string | null
          file_size_bytes?: number | null
          file_storage_key?: string | null
          format_note?: string | null
          id?: string
          is_immutable?: boolean
          matrix_rule_id?: string | null
          obsolete_at?: string | null
          obsolete_reason?: string | null
          revision_label: string
          status?: Database["public"]["Enums"]["doc_status"]
          submitted_at?: string | null
          supersedes_revision_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          author_user_id?: string | null
          change_summary?: string | null
          checklist_template_id?: string | null
          compliance_score?: number | null
          created_at?: string
          document_id?: string
          effective_date?: string | null
          file_mime?: string | null
          file_name?: string | null
          file_sha256?: string | null
          file_size_bytes?: number | null
          file_storage_key?: string | null
          format_note?: string | null
          id?: string
          is_immutable?: boolean
          matrix_rule_id?: string | null
          obsolete_at?: string | null
          obsolete_reason?: string | null
          revision_label?: string
          status?: Database["public"]["Enums"]["doc_status"]
          submitted_at?: string | null
          supersedes_revision_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_revisions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_revisions_author_user_id_fkey"
            columns: ["author_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_revisions_checklist_template_id_fkey"
            columns: ["checklist_template_id"]
            isOneToOne: false
            referencedRelation: "checklist_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_revisions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_revisions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "v_documents_overdue_review"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_revisions_matrix_rule_id_fkey"
            columns: ["matrix_rule_id"]
            isOneToOne: false
            referencedRelation: "approval_matrix_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_revisions_supersedes_revision_id_fkey"
            columns: ["supersedes_revision_id"]
            isOneToOne: false
            referencedRelation: "document_approval_gate"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "document_revisions_supersedes_revision_id_fkey"
            columns: ["supersedes_revision_id"]
            isOneToOne: false
            referencedRelation: "document_check_summary"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "document_revisions_supersedes_revision_id_fkey"
            columns: ["supersedes_revision_id"]
            isOneToOne: false
            referencedRelation: "document_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      document_sequences: {
        Row: {
          department_id: string
          document_type_id: string
          id: string
          next_seq: number
          site_id: string
        }
        Insert: {
          department_id: string
          document_type_id: string
          id?: string
          next_seq?: number
          site_id: string
        }
        Update: {
          department_id?: string
          document_type_id?: string
          id?: string
          next_seq?: number
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_sequences_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_sequences_document_type_id_fkey"
            columns: ["document_type_id"]
            isOneToOne: false
            referencedRelation: "document_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_sequences_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      document_types: {
        Row: {
          code: string
          default_level: Database["public"]["Enums"]["doc_level"] | null
          id: string
          is_active: boolean
          is_external: boolean
          is_record: boolean
          name_en: string | null
          name_th: string
        }
        Insert: {
          code: string
          default_level?: Database["public"]["Enums"]["doc_level"] | null
          id?: string
          is_active?: boolean
          is_external?: boolean
          is_record?: boolean
          name_en?: string | null
          name_th: string
        }
        Update: {
          code?: string
          default_level?: Database["public"]["Enums"]["doc_level"] | null
          id?: string
          is_active?: boolean
          is_external?: boolean
          is_record?: boolean
          name_en?: string | null
          name_th?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          confidentiality: Database["public"]["Enums"]["confidentiality"]
          created_at: string
          created_by: string | null
          current_revision_id: string | null
          customer_tag: string | null
          disposition_method: string | null
          document_no: string
          document_type_id: string
          effective_date: string | null
          external_source: string | null
          id: string
          is_external: boolean
          language_codes: string[]
          legal_hold: boolean
          level: Database["public"]["Enums"]["doc_level"]
          next_review_date: string | null
          owner_department_id: string
          process_id: string | null
          retention_years: number | null
          site_id: string
          status: Database["public"]["Enums"]["doc_status"]
          system_scope: Database["public"]["Enums"]["system_scope"]
          title_en: string | null
          title_ja: string | null
          title_th: string
          training_impact: boolean | null
          training_impact_note: string | null
          updated_at: string
        }
        Insert: {
          confidentiality?: Database["public"]["Enums"]["confidentiality"]
          created_at?: string
          created_by?: string | null
          current_revision_id?: string | null
          customer_tag?: string | null
          disposition_method?: string | null
          document_no: string
          document_type_id: string
          effective_date?: string | null
          external_source?: string | null
          id?: string
          is_external?: boolean
          language_codes?: string[]
          legal_hold?: boolean
          level: Database["public"]["Enums"]["doc_level"]
          next_review_date?: string | null
          owner_department_id: string
          process_id?: string | null
          retention_years?: number | null
          site_id: string
          status?: Database["public"]["Enums"]["doc_status"]
          system_scope?: Database["public"]["Enums"]["system_scope"]
          title_en?: string | null
          title_ja?: string | null
          title_th: string
          training_impact?: boolean | null
          training_impact_note?: string | null
          updated_at?: string
        }
        Update: {
          confidentiality?: Database["public"]["Enums"]["confidentiality"]
          created_at?: string
          created_by?: string | null
          current_revision_id?: string | null
          customer_tag?: string | null
          disposition_method?: string | null
          document_no?: string
          document_type_id?: string
          effective_date?: string | null
          external_source?: string | null
          id?: string
          is_external?: boolean
          language_codes?: string[]
          legal_hold?: boolean
          level?: Database["public"]["Enums"]["doc_level"]
          next_review_date?: string | null
          owner_department_id?: string
          process_id?: string | null
          retention_years?: number | null
          site_id?: string
          status?: Database["public"]["Enums"]["doc_status"]
          system_scope?: Database["public"]["Enums"]["system_scope"]
          title_en?: string | null
          title_ja?: string | null
          title_th?: string
          training_impact?: boolean | null
          training_impact_note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_document_type_id_fkey"
            columns: ["document_type_id"]
            isOneToOne: false
            referencedRelation: "document_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_owner_department_id_fkey"
            columns: ["owner_department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "processes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_documents_current_revision"
            columns: ["current_revision_id"]
            isOneToOne: false
            referencedRelation: "document_approval_gate"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "fk_documents_current_revision"
            columns: ["current_revision_id"]
            isOneToOne: false
            referencedRelation: "document_check_summary"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "fk_documents_current_revision"
            columns: ["current_revision_id"]
            isOneToOne: false
            referencedRelation: "document_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_action: {
        Row: {
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          effectiveness_method: string | null
          effectiveness_result: string | null
          evaluated_at: string | null
          from_aspect_id: string | null
          from_obligation_id: string | null
          from_risk_id: string | null
          id: string
          objective_id: string | null
          resources: string | null
          responsible: string | null
          status: Database["public"]["Enums"]["ems_action_status"]
          title: string
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          effectiveness_method?: string | null
          effectiveness_result?: string | null
          evaluated_at?: string | null
          from_aspect_id?: string | null
          from_obligation_id?: string | null
          from_risk_id?: string | null
          id?: string
          objective_id?: string | null
          resources?: string | null
          responsible?: string | null
          status?: Database["public"]["Enums"]["ems_action_status"]
          title: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          effectiveness_method?: string | null
          effectiveness_result?: string | null
          evaluated_at?: string | null
          from_aspect_id?: string | null
          from_obligation_id?: string | null
          from_risk_id?: string | null
          id?: string
          objective_id?: string | null
          resources?: string | null
          responsible?: string | null
          status?: Database["public"]["Enums"]["ems_action_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_action_from_aspect_id_fkey"
            columns: ["from_aspect_id"]
            isOneToOne: false
            referencedRelation: "ems_aspect"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_action_from_obligation_id_fkey"
            columns: ["from_obligation_id"]
            isOneToOne: false
            referencedRelation: "ems_compliance_obligation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_action_from_risk_id_fkey"
            columns: ["from_risk_id"]
            isOneToOne: false
            referencedRelation: "ems_risk_opportunity"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_action_objective_fk"
            columns: ["objective_id"]
            isOneToOne: false
            referencedRelation: "ems_objective"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_action_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_aspect: {
        Row: {
          activity: string
          aspect: string
          code: string | null
          communicated_at: string | null
          condition: Database["public"]["Enums"]["ems_operating_condition"]
          control_mode: Database["public"]["Enums"]["ems_control_mode"]
          created_at: string
          created_by: string | null
          department: string | null
          id: string
          impact: string
          is_beneficial: boolean
          lifecycle_stage: Database["public"]["Enums"]["ems_lifecycle_stage"]
          significance: Database["public"]["Enums"]["ems_significance"]
          significance_note: string | null
          updated_at: string
        }
        Insert: {
          activity: string
          aspect: string
          code?: string | null
          communicated_at?: string | null
          condition: Database["public"]["Enums"]["ems_operating_condition"]
          control_mode: Database["public"]["Enums"]["ems_control_mode"]
          created_at?: string
          created_by?: string | null
          department?: string | null
          id?: string
          impact: string
          is_beneficial?: boolean
          lifecycle_stage: Database["public"]["Enums"]["ems_lifecycle_stage"]
          significance?: Database["public"]["Enums"]["ems_significance"]
          significance_note?: string | null
          updated_at?: string
        }
        Update: {
          activity?: string
          aspect?: string
          code?: string | null
          communicated_at?: string | null
          condition?: Database["public"]["Enums"]["ems_operating_condition"]
          control_mode?: Database["public"]["Enums"]["ems_control_mode"]
          created_at?: string
          created_by?: string | null
          department?: string | null
          id?: string
          impact?: string
          is_beneficial?: boolean
          lifecycle_stage?: Database["public"]["Enums"]["ems_lifecycle_stage"]
          significance?: Database["public"]["Enums"]["ems_significance"]
          significance_note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_aspect_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_aspect_score: {
        Row: {
          aspect_id: string
          criteria_id: string
          rationale: string | null
          score: number
        }
        Insert: {
          aspect_id: string
          criteria_id: string
          rationale?: string | null
          score: number
        }
        Update: {
          aspect_id?: string
          criteria_id?: string
          rationale?: string | null
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "ems_aspect_score_aspect_id_fkey"
            columns: ["aspect_id"]
            isOneToOne: false
            referencedRelation: "ems_aspect"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_aspect_score_criteria_id_fkey"
            columns: ["criteria_id"]
            isOneToOne: false
            referencedRelation: "ems_significance_criteria"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_audit: {
        Row: {
          actual_date: string | null
          code: string | null
          created_at: string
          criteria: string
          id: string
          lead_auditor: string | null
          objective: string
          planned_date: string | null
          programme_id: string
          reported_at: string | null
          scope: string
          status: Database["public"]["Enums"]["ems_audit_status"]
        }
        Insert: {
          actual_date?: string | null
          code?: string | null
          created_at?: string
          criteria: string
          id?: string
          lead_auditor?: string | null
          objective: string
          planned_date?: string | null
          programme_id: string
          reported_at?: string | null
          scope: string
          status?: Database["public"]["Enums"]["ems_audit_status"]
        }
        Update: {
          actual_date?: string | null
          code?: string | null
          created_at?: string
          criteria?: string
          id?: string
          lead_auditor?: string | null
          objective?: string
          planned_date?: string | null
          programme_id?: string
          reported_at?: string | null
          scope?: string
          status?: Database["public"]["Enums"]["ems_audit_status"]
        }
        Relationships: [
          {
            foreignKeyName: "ems_audit_lead_auditor_fkey"
            columns: ["lead_auditor"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ems_audit_programme_id_fkey"
            columns: ["programme_id"]
            isOneToOne: false
            referencedRelation: "ems_audit_programme"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_audit_finding: {
        Row: {
          area: string | null
          audit_id: string
          clause_no: string | null
          created_at: string
          evidence: string | null
          id: string
          kind: Database["public"]["Enums"]["ems_finding_kind"]
          standard: string
          statement: string
        }
        Insert: {
          area?: string | null
          audit_id: string
          clause_no?: string | null
          created_at?: string
          evidence?: string | null
          id?: string
          kind: Database["public"]["Enums"]["ems_finding_kind"]
          standard?: string
          statement: string
        }
        Update: {
          area?: string | null
          audit_id?: string
          clause_no?: string | null
          created_at?: string
          evidence?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["ems_finding_kind"]
          standard?: string
          statement?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_audit_finding_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "ems_audit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_audit_finding_clause_fk"
            columns: ["standard", "clause_no"]
            isOneToOne: false
            referencedRelation: "ems_clause"
            referencedColumns: ["standard", "clause_no"]
          },
        ]
      }
      ems_audit_programme: {
        Row: {
          approved_by: string | null
          considered_changes: boolean
          considered_importance: boolean
          considered_prior_results: boolean
          created_at: string
          frequency: string | null
          id: string
          methods: string | null
          title: string
          year: number
        }
        Insert: {
          approved_by?: string | null
          considered_changes?: boolean
          considered_importance?: boolean
          considered_prior_results?: boolean
          created_at?: string
          frequency?: string | null
          id?: string
          methods?: string | null
          title: string
          year: number
        }
        Update: {
          approved_by?: string | null
          considered_changes?: boolean
          considered_importance?: boolean
          considered_prior_results?: boolean
          created_at?: string
          frequency?: string | null
          id?: string
          methods?: string | null
          title?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "ems_audit_programme_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_awareness_record: {
        Row: {
          created_at: string
          id: string
          knows_consequences: boolean
          knows_contribution: boolean
          knows_policy: boolean
          knows_significant_aspects: boolean
          note: string | null
          session_date: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          knows_consequences?: boolean
          knows_contribution?: boolean
          knows_policy?: boolean
          knows_significant_aspects?: boolean
          note?: string | null
          session_date?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          knows_consequences?: boolean
          knows_contribution?: boolean
          knows_policy?: boolean
          knows_significant_aspects?: boolean
          note?: string | null
          session_date?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_awareness_record_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_change: {
        Row: {
          completed_at: string | null
          created_at: string
          description: string | null
          id: string
          impact_on_ems: string
          is_internal: boolean
          new_aspects_reviewed: boolean
          planned_actions: string | null
          planned_date: string | null
          reason: string
          resources: string | null
          responsible: string | null
          status: Database["public"]["Enums"]["ems_action_status"]
          title: string
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          impact_on_ems: string
          is_internal?: boolean
          new_aspects_reviewed?: boolean
          planned_actions?: string | null
          planned_date?: string | null
          reason: string
          resources?: string | null
          responsible?: string | null
          status?: Database["public"]["Enums"]["ems_action_status"]
          title: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          impact_on_ems?: string
          is_internal?: boolean
          new_aspects_reviewed?: boolean
          planned_actions?: string | null
          planned_date?: string | null
          reason?: string
          resources?: string | null
          responsible?: string | null
          status?: Database["public"]["Enums"]["ems_action_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_change_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_clause: {
        Row: {
          clause_no: string
          di_summary_th: string | null
          module_key: string | null
          parent_no: string | null
          requires_di: boolean
          sort_key: string
          standard: string
          title_en: string
          title_th: string
        }
        Insert: {
          clause_no: string
          di_summary_th?: string | null
          module_key?: string | null
          parent_no?: string | null
          requires_di?: boolean
          sort_key: string
          standard?: string
          title_en: string
          title_th: string
        }
        Update: {
          clause_no?: string
          di_summary_th?: string | null
          module_key?: string | null
          parent_no?: string | null
          requires_di?: boolean
          sort_key?: string
          standard?: string
          title_en?: string
          title_th?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_clause_parent_fk"
            columns: ["standard", "parent_no"]
            isOneToOne: false
            referencedRelation: "ems_clause"
            referencedColumns: ["standard", "clause_no"]
          },
        ]
      }
      ems_communication: {
        Row: {
          audience: string
          channel: string
          content: string | null
          created_at: string
          created_by: string | null
          direction: Database["public"]["Enums"]["ems_comm_direction"]
          driven_by_obligation_id: string | null
          id: string
          occurred_at: string
          responded_at: string | null
          responds_to: string | null
          subject: string
        }
        Insert: {
          audience: string
          channel: string
          content?: string | null
          created_at?: string
          created_by?: string | null
          direction: Database["public"]["Enums"]["ems_comm_direction"]
          driven_by_obligation_id?: string | null
          id?: string
          occurred_at: string
          responded_at?: string | null
          responds_to?: string | null
          subject: string
        }
        Update: {
          audience?: string
          channel?: string
          content?: string | null
          created_at?: string
          created_by?: string | null
          direction?: Database["public"]["Enums"]["ems_comm_direction"]
          driven_by_obligation_id?: string | null
          id?: string
          occurred_at?: string
          responded_at?: string | null
          responds_to?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_communication_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ems_communication_driven_by_obligation_id_fkey"
            columns: ["driven_by_obligation_id"]
            isOneToOne: false
            referencedRelation: "ems_compliance_obligation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_communication_responds_to_fkey"
            columns: ["responds_to"]
            isOneToOne: false
            referencedRelation: "ems_communication"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_competence_record: {
        Row: {
          completed_at: string | null
          created_at: string
          effectiveness_result: string | null
          evaluated_at: string | null
          evidence_doc_id: string | null
          expires_at: string | null
          id: string
          method: string | null
          requirement_id: string | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          effectiveness_result?: string | null
          evaluated_at?: string | null
          evidence_doc_id?: string | null
          expires_at?: string | null
          id?: string
          method?: string | null
          requirement_id?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          effectiveness_result?: string | null
          evaluated_at?: string | null
          evidence_doc_id?: string | null
          expires_at?: string | null
          id?: string
          method?: string | null
          requirement_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_competence_record_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "ems_competence_requirement"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_competence_record_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_competence_requirement: {
        Row: {
          affects_performance: boolean
          basis: string | null
          competence: string
          created_at: string
          department: string | null
          id: string
          role_title: string
        }
        Insert: {
          affects_performance?: boolean
          basis?: string | null
          competence: string
          created_at?: string
          department?: string | null
          id?: string
          role_title: string
        }
        Update: {
          affects_performance?: boolean
          basis?: string | null
          competence?: string
          created_at?: string
          department?: string | null
          id?: string
          role_title?: string
        }
        Relationships: []
      }
      ems_compliance_evaluation: {
        Row: {
          action_id: string | null
          created_at: string
          evaluated_at: string
          evaluated_by: string | null
          evidence: string | null
          gap: string | null
          id: string
          is_compliant: boolean
          next_due: string | null
          obligation_id: string
        }
        Insert: {
          action_id?: string | null
          created_at?: string
          evaluated_at: string
          evaluated_by?: string | null
          evidence?: string | null
          gap?: string | null
          id?: string
          is_compliant: boolean
          next_due?: string | null
          obligation_id: string
        }
        Update: {
          action_id?: string | null
          created_at?: string
          evaluated_at?: string
          evaluated_by?: string | null
          evidence?: string | null
          gap?: string | null
          id?: string
          is_compliant?: boolean
          next_due?: string | null
          obligation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_compliance_evaluation_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "ems_action"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_compliance_evaluation_evaluated_by_fkey"
            columns: ["evaluated_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ems_compliance_evaluation_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "ems_compliance_obligation"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_compliance_obligation: {
        Row: {
          active: boolean
          category_code: string | null
          code: string | null
          created_at: string
          doc_no: string | null
          effective_from: string | null
          how_it_applies: string
          id: string
          next_review: string | null
          party_need_id: string | null
          pending_update: boolean
          reference_url: string | null
          responsible: string | null
          source: string | null
          title: string
          type: Database["public"]["Enums"]["ems_obligation_type"]
          updated_at: string
        }
        Insert: {
          active?: boolean
          category_code?: string | null
          code?: string | null
          created_at?: string
          doc_no?: string | null
          effective_from?: string | null
          how_it_applies: string
          id?: string
          next_review?: string | null
          party_need_id?: string | null
          pending_update?: boolean
          reference_url?: string | null
          responsible?: string | null
          source?: string | null
          title: string
          type: Database["public"]["Enums"]["ems_obligation_type"]
          updated_at?: string
        }
        Update: {
          active?: boolean
          category_code?: string | null
          code?: string | null
          created_at?: string
          doc_no?: string | null
          effective_from?: string | null
          how_it_applies?: string
          id?: string
          next_review?: string | null
          party_need_id?: string | null
          pending_update?: boolean
          reference_url?: string | null
          responsible?: string | null
          source?: string | null
          title?: string
          type?: Database["public"]["Enums"]["ems_obligation_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_compliance_obligation_category_code_fkey"
            columns: ["category_code"]
            isOneToOne: false
            referencedRelation: "ems_legal_category"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ems_compliance_obligation_party_need_id_fkey"
            columns: ["party_need_id"]
            isOneToOne: false
            referencedRelation: "ems_party_need"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_compliance_obligation_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_context_issue: {
        Row: {
          affects_outcome: string | null
          created_at: string
          created_by: string | null
          description: string | null
          direction: Database["public"]["Enums"]["ems_issue_direction"]
          env_condition: Database["public"]["Enums"]["ems_env_condition"] | null
          id: string
          is_env_condition: boolean
          reviewed_at: string | null
          topic: string
          updated_at: string
        }
        Insert: {
          affects_outcome?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          direction: Database["public"]["Enums"]["ems_issue_direction"]
          env_condition?:
            | Database["public"]["Enums"]["ems_env_condition"]
            | null
          id?: string
          is_env_condition?: boolean
          reviewed_at?: string | null
          topic: string
          updated_at?: string
        }
        Update: {
          affects_outcome?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          direction?: Database["public"]["Enums"]["ems_issue_direction"]
          env_condition?:
            | Database["public"]["Enums"]["ems_env_condition"]
            | null
          id?: string
          is_env_condition?: boolean
          reviewed_at?: string | null
          topic?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_context_issue_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_corrective_action: {
        Row: {
          action: string
          completed_at: string | null
          created_at: string
          due_date: string | null
          effectiveness_review: string | null
          ems_change_id: string | null
          id: string
          is_effective: boolean | null
          nc_id: string
          responsible: string | null
          reviewed_at: string | null
        }
        Insert: {
          action: string
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          effectiveness_review?: string | null
          ems_change_id?: string | null
          id?: string
          is_effective?: boolean | null
          nc_id: string
          responsible?: string | null
          reviewed_at?: string | null
        }
        Update: {
          action?: string
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          effectiveness_review?: string | null
          ems_change_id?: string | null
          id?: string
          is_effective?: boolean | null
          nc_id?: string
          responsible?: string | null
          reviewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ems_corrective_action_ems_change_id_fkey"
            columns: ["ems_change_id"]
            isOneToOne: false
            referencedRelation: "ems_change"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_corrective_action_nc_id_fkey"
            columns: ["nc_id"]
            isOneToOne: false
            referencedRelation: "ems_nonconformity"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_corrective_action_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_demo_row: {
        Row: {
          row_id: string
          seeded_at: string
          table_name: string
        }
        Insert: {
          row_id: string
          seeded_at?: string
          table_name: string
        }
        Update: {
          row_id?: string
          seeded_at?: string
          table_name?: string
        }
        Relationships: []
      }
      ems_department: {
        Row: {
          active: boolean
          code: string
          created_at: string
          id: string
          is_production: boolean
          name_en: string
          name_th: string | null
          org_line: Database["public"]["Enums"]["ems_org_line"]
          parent_id: string | null
          sort_order: number
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          id?: string
          is_production?: boolean
          name_en: string
          name_th?: string | null
          org_line: Database["public"]["Enums"]["ems_org_line"]
          parent_id?: string | null
          sort_order?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          id?: string
          is_production?: boolean
          name_en?: string
          name_th?: string | null
          org_line?: Database["public"]["Enums"]["ems_org_line"]
          parent_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "ems_department_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "ems_department"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_document_link: {
        Row: {
          clause_no: string | null
          created_at: string
          document_id: string
          entity_id: string
          entity_table: string
          id: string
          link_role: string | null
          standard: string
        }
        Insert: {
          clause_no?: string | null
          created_at?: string
          document_id: string
          entity_id: string
          entity_table: string
          id?: string
          link_role?: string | null
          standard?: string
        }
        Update: {
          clause_no?: string | null
          created_at?: string
          document_id?: string
          entity_id?: string
          entity_table?: string
          id?: string
          link_role?: string | null
          standard?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_document_link_clause_fk"
            columns: ["standard", "clause_no"]
            isOneToOne: false
            referencedRelation: "ems_clause"
            referencedColumns: ["standard", "clause_no"]
          },
        ]
      }
      ems_emergency_event: {
        Row: {
          created_at: string
          id: string
          is_drill: boolean
          lessons: string | null
          occurred_at: string
          outcome: string | null
          participants: string | null
          plan_revised: boolean
          revised_at: string | null
          scenario_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_drill?: boolean
          lessons?: string | null
          occurred_at: string
          outcome?: string | null
          participants?: string | null
          plan_revised?: boolean
          revised_at?: string | null
          scenario_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_drill?: boolean
          lessons?: string | null
          occurred_at?: string
          outcome?: string | null
          participants?: string | null
          plan_revised?: boolean
          revised_at?: string | null
          scenario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ems_emergency_event_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "ems_emergency_scenario"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_emergency_scenario: {
        Row: {
          aspect_id: string | null
          code: string | null
          created_at: string
          id: string
          last_reviewed_at: string | null
          potential_impact: string
          prevention_plan: string | null
          response_plan: string
          responsible: string | null
          test_frequency_months: number | null
          title: string
          updated_at: string
        }
        Insert: {
          aspect_id?: string | null
          code?: string | null
          created_at?: string
          id?: string
          last_reviewed_at?: string | null
          potential_impact: string
          prevention_plan?: string | null
          response_plan: string
          responsible?: string | null
          test_frequency_months?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          aspect_id?: string | null
          code?: string | null
          created_at?: string
          id?: string
          last_reviewed_at?: string | null
          potential_impact?: string
          prevention_plan?: string | null
          response_plan?: string
          responsible?: string | null
          test_frequency_months?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_emergency_scenario_aspect_id_fkey"
            columns: ["aspect_id"]
            isOneToOne: false
            referencedRelation: "ems_aspect"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_emergency_scenario_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_external_provider: {
        Row: {
          active: boolean
          communicated_at: string | null
          control_mode: Database["public"]["Enums"]["ems_control_mode"]
          created_at: string
          env_requirements: string | null
          evaluated_at: string | null
          evaluation_result: string | null
          id: string
          name: string
          provided_what: string
        }
        Insert: {
          active?: boolean
          communicated_at?: string | null
          control_mode: Database["public"]["Enums"]["ems_control_mode"]
          created_at?: string
          env_requirements?: string | null
          evaluated_at?: string | null
          evaluation_result?: string | null
          id?: string
          name: string
          provided_what: string
        }
        Update: {
          active?: boolean
          communicated_at?: string | null
          control_mode?: Database["public"]["Enums"]["ems_control_mode"]
          created_at?: string
          env_requirements?: string | null
          evaluated_at?: string | null
          evaluation_result?: string | null
          id?: string
          name?: string
          provided_what?: string
        }
        Relationships: []
      }
      ems_improvement: {
        Row: {
          benefit: string | null
          completed_at: string | null
          created_at: string
          description: string | null
          id: string
          responsible: string | null
          source: string | null
          status: Database["public"]["Enums"]["ems_action_status"]
          title: string
        }
        Insert: {
          benefit?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          responsible?: string | null
          source?: string | null
          status?: Database["public"]["Enums"]["ems_action_status"]
          title: string
        }
        Update: {
          benefit?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          responsible?: string | null
          source?: string | null
          status?: Database["public"]["Enums"]["ems_action_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_improvement_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_indicator: {
        Row: {
          code: string | null
          created_at: string
          data_source: string | null
          formula: string | null
          id: string
          name_th: string
          type: Database["public"]["Enums"]["ems_indicator_type"]
          unit: string | null
          why_from: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          data_source?: string | null
          formula?: string | null
          id?: string
          name_th: string
          type?: Database["public"]["Enums"]["ems_indicator_type"]
          unit?: string | null
          why_from: string
        }
        Update: {
          code?: string | null
          created_at?: string
          data_source?: string | null
          formula?: string | null
          id?: string
          name_th?: string
          type?: Database["public"]["Enums"]["ems_indicator_type"]
          unit?: string | null
          why_from?: string
        }
        Relationships: []
      }
      ems_interested_party: {
        Row: {
          category: string | null
          created_at: string
          id: string
          name: string
          relevance: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          name: string
          relevance?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          name?: string
          relevance?: string | null
        }
        Relationships: []
      }
      ems_lca_stage_impact: {
        Row: {
          aspect_id: string | null
          created_at: string
          data_source: string
          id: string
          indicator: string
          is_estimate: boolean
          note: string | null
          stage: Database["public"]["Enums"]["ems_lifecycle_stage"]
          study_id: string
          unit: string
          value: number | null
        }
        Insert: {
          aspect_id?: string | null
          created_at?: string
          data_source: string
          id?: string
          indicator: string
          is_estimate?: boolean
          note?: string | null
          stage: Database["public"]["Enums"]["ems_lifecycle_stage"]
          study_id: string
          unit: string
          value?: number | null
        }
        Update: {
          aspect_id?: string | null
          created_at?: string
          data_source?: string
          id?: string
          indicator?: string
          is_estimate?: boolean
          note?: string | null
          stage?: Database["public"]["Enums"]["ems_lifecycle_stage"]
          study_id?: string
          unit?: string
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ems_lca_stage_impact_aspect_id_fkey"
            columns: ["aspect_id"]
            isOneToOne: false
            referencedRelation: "ems_aspect"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_lca_stage_impact_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "ems_lca_study"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_lca_study: {
        Row: {
          code: string | null
          created_at: string
          functional_unit: string
          id: string
          period_end: string | null
          period_start: string | null
          product: string
          responsible: string | null
          scope_note: string | null
          updated_at: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          functional_unit: string
          id?: string
          period_end?: string | null
          period_start?: string | null
          product: string
          responsible?: string | null
          scope_note?: string | null
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          functional_unit?: string
          id?: string
          period_end?: string | null
          period_start?: string | null
          product?: string
          responsible?: string | null
          scope_note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_lca_study_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_legal_category: {
        Row: {
          active: boolean
          code: string
          name_en: string
          name_th: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          code: string
          name_en: string
          name_th: string
          sort_order: number
        }
        Update: {
          active?: boolean
          code?: string
          name_en?: string
          name_th?: string
          sort_order?: number
        }
        Relationships: []
      }
      ems_management_review: {
        Row: {
          attendees: string | null
          chaired_by: string | null
          code: string | null
          created_at: string
          held_at: string
          id: string
          input_changes: string | null
          input_communications: string | null
          input_improvement_ops: string | null
          input_objectives_status: string | null
          input_performance: string | null
          input_prior_actions: string | null
          input_resources: string | null
          out_change_decisions: string | null
          out_conclusion: string | null
          out_improvement_decisions: string | null
          out_integration_ops: string | null
          out_strategic_implications: string | null
          out_unmet_objective_actions: string | null
        }
        Insert: {
          attendees?: string | null
          chaired_by?: string | null
          code?: string | null
          created_at?: string
          held_at: string
          id?: string
          input_changes?: string | null
          input_communications?: string | null
          input_improvement_ops?: string | null
          input_objectives_status?: string | null
          input_performance?: string | null
          input_prior_actions?: string | null
          input_resources?: string | null
          out_change_decisions?: string | null
          out_conclusion?: string | null
          out_improvement_decisions?: string | null
          out_integration_ops?: string | null
          out_strategic_implications?: string | null
          out_unmet_objective_actions?: string | null
        }
        Update: {
          attendees?: string | null
          chaired_by?: string | null
          code?: string | null
          created_at?: string
          held_at?: string
          id?: string
          input_changes?: string | null
          input_communications?: string | null
          input_improvement_ops?: string | null
          input_objectives_status?: string | null
          input_performance?: string | null
          input_prior_actions?: string | null
          input_resources?: string | null
          out_change_decisions?: string | null
          out_conclusion?: string | null
          out_improvement_decisions?: string | null
          out_integration_ops?: string | null
          out_strategic_implications?: string | null
          out_unmet_objective_actions?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ems_management_review_chaired_by_fkey"
            columns: ["chaired_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_measuring_equipment: {
        Row: {
          active: boolean
          calibrated_at: string | null
          calibration_due: string | null
          certificate_no: string | null
          code: string
          created_at: string
          id: string
          location: string | null
          name: string
        }
        Insert: {
          active?: boolean
          calibrated_at?: string | null
          calibration_due?: string | null
          certificate_no?: string | null
          code: string
          created_at?: string
          id?: string
          location?: string | null
          name: string
        }
        Update: {
          active?: boolean
          calibrated_at?: string | null
          calibration_due?: string | null
          certificate_no?: string | null
          code?: string
          created_at?: string
          id?: string
          location?: string | null
          name?: string
        }
        Relationships: []
      }
      ems_member: {
        Row: {
          active: boolean
          created_at: string
          department: string | null
          department_id: string | null
          full_name: string
          job_level: Database["public"]["Enums"]["ems_job_level"] | null
          reports_to: string | null
          role: Database["public"]["Enums"]["ems_member_role"]
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          department?: string | null
          department_id?: string | null
          full_name: string
          job_level?: Database["public"]["Enums"]["ems_job_level"] | null
          reports_to?: string | null
          role?: Database["public"]["Enums"]["ems_member_role"]
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          department?: string | null
          department_id?: string | null
          full_name?: string
          job_level?: Database["public"]["Enums"]["ems_job_level"] | null
          reports_to?: string | null
          role?: Database["public"]["Enums"]["ems_member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_member_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "ems_department"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_member_reports_to_fkey"
            columns: ["reports_to"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_monitoring_plan: {
        Row: {
          active: boolean
          analysis_when: string | null
          aspect_id: string | null
          created_at: string
          criteria: string | null
          equipment_id: string | null
          frequency: string
          id: string
          indicator_id: string | null
          method: string
          responsible: string | null
          what: string
        }
        Insert: {
          active?: boolean
          analysis_when?: string | null
          aspect_id?: string | null
          created_at?: string
          criteria?: string | null
          equipment_id?: string | null
          frequency: string
          id?: string
          indicator_id?: string | null
          method: string
          responsible?: string | null
          what: string
        }
        Update: {
          active?: boolean
          analysis_when?: string | null
          aspect_id?: string | null
          created_at?: string
          criteria?: string | null
          equipment_id?: string | null
          frequency?: string
          id?: string
          indicator_id?: string | null
          method?: string
          responsible?: string | null
          what?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_monitoring_plan_aspect_id_fkey"
            columns: ["aspect_id"]
            isOneToOne: false
            referencedRelation: "ems_aspect"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_monitoring_plan_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "ems_measuring_equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_monitoring_plan_indicator_id_fkey"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "ems_indicator"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_monitoring_plan_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_monitoring_result: {
        Row: {
          analysis: string | null
          created_at: string
          id: string
          measured_at: string
          meets_criteria: boolean | null
          plan_id: string
          recorded_by: string | null
          text_value: string | null
          value: number | null
        }
        Insert: {
          analysis?: string | null
          created_at?: string
          id?: string
          measured_at: string
          meets_criteria?: boolean | null
          plan_id: string
          recorded_by?: string | null
          text_value?: string | null
          value?: number | null
        }
        Update: {
          analysis?: string | null
          created_at?: string
          id?: string
          measured_at?: string
          meets_criteria?: boolean | null
          plan_id?: string
          recorded_by?: string | null
          text_value?: string | null
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ems_monitoring_result_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "ems_monitoring_plan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_monitoring_result_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_nonconformity: {
        Row: {
          audit_finding_id: string | null
          cause_analysis: string | null
          clause_no: string | null
          code: string | null
          consequences_handled: string | null
          correction: string | null
          created_at: string
          description: string
          detected_at: string
          id: string
          responsible: string | null
          similar_checked: boolean
          source: string | null
          standard: string
          status: Database["public"]["Enums"]["ems_nc_status"]
          updated_at: string
        }
        Insert: {
          audit_finding_id?: string | null
          cause_analysis?: string | null
          clause_no?: string | null
          code?: string | null
          consequences_handled?: string | null
          correction?: string | null
          created_at?: string
          description: string
          detected_at: string
          id?: string
          responsible?: string | null
          similar_checked?: boolean
          source?: string | null
          standard?: string
          status?: Database["public"]["Enums"]["ems_nc_status"]
          updated_at?: string
        }
        Update: {
          audit_finding_id?: string | null
          cause_analysis?: string | null
          clause_no?: string | null
          code?: string | null
          consequences_handled?: string | null
          correction?: string | null
          created_at?: string
          description?: string
          detected_at?: string
          id?: string
          responsible?: string | null
          similar_checked?: boolean
          source?: string | null
          standard?: string
          status?: Database["public"]["Enums"]["ems_nc_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_nonconformity_audit_finding_id_fkey"
            columns: ["audit_finding_id"]
            isOneToOne: false
            referencedRelation: "ems_audit_finding"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_nonconformity_clause_fk"
            columns: ["standard", "clause_no"]
            isOneToOne: false
            referencedRelation: "ems_clause"
            referencedColumns: ["standard", "clause_no"]
          },
          {
            foreignKeyName: "ems_nonconformity_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_objective: {
        Row: {
          baseline: number | null
          code: string | null
          communicated_at: string | null
          consistent_with_policy: boolean
          created_at: string
          department: string | null
          id: string
          indicator_id: string | null
          is_measurable: boolean
          monitored: boolean
          period_end: string
          period_start: string
          status: Database["public"]["Enums"]["ems_action_status"]
          target: number | null
          title: string
          unit: string | null
          updated_at: string
          updated_note: string | null
        }
        Insert: {
          baseline?: number | null
          code?: string | null
          communicated_at?: string | null
          consistent_with_policy?: boolean
          created_at?: string
          department?: string | null
          id?: string
          indicator_id?: string | null
          is_measurable?: boolean
          monitored?: boolean
          period_end: string
          period_start: string
          status?: Database["public"]["Enums"]["ems_action_status"]
          target?: number | null
          title: string
          unit?: string | null
          updated_at?: string
          updated_note?: string | null
        }
        Update: {
          baseline?: number | null
          code?: string | null
          communicated_at?: string | null
          consistent_with_policy?: boolean
          created_at?: string
          department?: string | null
          id?: string
          indicator_id?: string | null
          is_measurable?: boolean
          monitored?: boolean
          period_end?: string
          period_start?: string
          status?: Database["public"]["Enums"]["ems_action_status"]
          target?: number | null
          title?: string
          unit?: string | null
          updated_at?: string
          updated_note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ems_objective_indicator_id_fkey"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "ems_indicator"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_objective_progress: {
        Row: {
          as_of: string
          created_at: string
          id: string
          note: string | null
          objective_id: string
          recorded_by: string | null
          value: number
        }
        Insert: {
          as_of: string
          created_at?: string
          id?: string
          note?: string | null
          objective_id: string
          recorded_by?: string | null
          value: number
        }
        Update: {
          as_of?: string
          created_at?: string
          id?: string
          note?: string | null
          objective_id?: string
          recorded_by?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "ems_objective_progress_objective_id_fkey"
            columns: ["objective_id"]
            isOneToOne: false
            referencedRelation: "ems_objective"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_objective_progress_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_obligation_aspect: {
        Row: {
          aspect_id: string
          obligation_id: string
        }
        Insert: {
          aspect_id: string
          obligation_id: string
        }
        Update: {
          aspect_id?: string
          obligation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_obligation_aspect_aspect_id_fkey"
            columns: ["aspect_id"]
            isOneToOne: false
            referencedRelation: "ems_aspect"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_obligation_aspect_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "ems_compliance_obligation"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_operational_control: {
        Row: {
          aspect_id: string | null
          control_method: string | null
          created_at: string
          department: string | null
          hierarchy: Database["public"]["Enums"]["ems_control_hierarchy"] | null
          id: string
          lifecycle_stage:
            | Database["public"]["Enums"]["ems_lifecycle_stage"]
            | null
          operating_criteria: string
          process_name: string
          responsible: string | null
          updated_at: string
        }
        Insert: {
          aspect_id?: string | null
          control_method?: string | null
          created_at?: string
          department?: string | null
          hierarchy?:
            | Database["public"]["Enums"]["ems_control_hierarchy"]
            | null
          id?: string
          lifecycle_stage?:
            | Database["public"]["Enums"]["ems_lifecycle_stage"]
            | null
          operating_criteria: string
          process_name: string
          responsible?: string | null
          updated_at?: string
        }
        Update: {
          aspect_id?: string | null
          control_method?: string | null
          created_at?: string
          department?: string | null
          hierarchy?:
            | Database["public"]["Enums"]["ems_control_hierarchy"]
            | null
          id?: string
          lifecycle_stage?:
            | Database["public"]["Enums"]["ems_lifecycle_stage"]
            | null
          operating_criteria?: string
          process_name?: string
          responsible?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_operational_control_aspect_id_fkey"
            columns: ["aspect_id"]
            isOneToOne: false
            referencedRelation: "ems_aspect"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_operational_control_responsible_fkey"
            columns: ["responsible"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_party_need: {
        Row: {
          becomes_obligation: boolean
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          need: string
          party_id: string
        }
        Insert: {
          becomes_obligation?: boolean
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          need: string
          party_id: string
        }
        Update: {
          becomes_obligation?: boolean
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          need?: string
          party_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_party_need_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ems_party_need_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "ems_interested_party"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_policy: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          body: string
          commit_improvement: boolean
          commit_obligations: boolean
          commit_protect_env: boolean
          commit_specific: string[] | null
          communicated_at: string | null
          created_at: string
          id: string
          is_current: boolean
          public_url: string | null
          version: number
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          body: string
          commit_improvement?: boolean
          commit_obligations?: boolean
          commit_protect_env?: boolean
          commit_specific?: string[] | null
          communicated_at?: string | null
          created_at?: string
          id?: string
          is_current?: boolean
          public_url?: string | null
          version: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string
          commit_improvement?: boolean
          commit_obligations?: boolean
          commit_protect_env?: boolean
          commit_specific?: string[] | null
          communicated_at?: string | null
          created_at?: string
          id?: string
          is_current?: boolean
          public_url?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "ems_policy_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_risk_opportunity: {
        Row: {
          created_at: string
          description: string | null
          from_aspect_id: string | null
          from_issue_id: string | null
          from_obligation_id: string | null
          from_party_need_id: string | null
          id: string
          kind: Database["public"]["Enums"]["ems_risk_kind"]
          level: number | null
          likelihood: number | null
          needs_action: boolean
          severity: number | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          from_aspect_id?: string | null
          from_issue_id?: string | null
          from_obligation_id?: string | null
          from_party_need_id?: string | null
          id?: string
          kind: Database["public"]["Enums"]["ems_risk_kind"]
          level?: number | null
          likelihood?: number | null
          needs_action?: boolean
          severity?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          from_aspect_id?: string | null
          from_issue_id?: string | null
          from_obligation_id?: string | null
          from_party_need_id?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["ems_risk_kind"]
          level?: number | null
          likelihood?: number | null
          needs_action?: boolean
          severity?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_risk_opportunity_from_aspect_id_fkey"
            columns: ["from_aspect_id"]
            isOneToOne: false
            referencedRelation: "ems_aspect"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_risk_opportunity_from_issue_id_fkey"
            columns: ["from_issue_id"]
            isOneToOne: false
            referencedRelation: "ems_context_issue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_risk_opportunity_from_obligation_id_fkey"
            columns: ["from_obligation_id"]
            isOneToOne: false
            referencedRelation: "ems_compliance_obligation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ems_risk_opportunity_from_party_need_id_fkey"
            columns: ["from_party_need_id"]
            isOneToOne: false
            referencedRelation: "ems_party_need"
            referencedColumns: ["id"]
          },
        ]
      }
      ems_role_assignment: {
        Row: {
          assigned_at: string | null
          authority: string | null
          created_at: string
          id: string
          is_conformity_owner: boolean
          is_reporting_owner: boolean
          responsibility: string
          role_title: string
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          authority?: string | null
          created_at?: string
          id?: string
          is_conformity_owner?: boolean
          is_reporting_owner?: boolean
          responsibility: string
          role_title: string
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          authority?: string | null
          created_at?: string
          id?: string
          is_conformity_owner?: boolean
          is_reporting_owner?: boolean
          responsibility?: string
          role_title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ems_role_assignment_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_scope: {
        Row: {
          activities: string | null
          approved_by: string | null
          boundaries: string | null
          control_influence: string | null
          created_at: string
          effective_from: string
          id: string
          is_current: boolean
          public_url: string | null
          statement: string
          version: number
        }
        Insert: {
          activities?: string | null
          approved_by?: string | null
          boundaries?: string | null
          control_influence?: string | null
          created_at?: string
          effective_from: string
          id?: string
          is_current?: boolean
          public_url?: string | null
          statement: string
          version: number
        }
        Update: {
          activities?: string | null
          approved_by?: string | null
          boundaries?: string | null
          control_influence?: string | null
          created_at?: string
          effective_from?: string
          id?: string
          is_current?: boolean
          public_url?: string | null
          statement?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "ems_scope_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "ems_member"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ems_significance_criteria: {
        Row: {
          active: boolean
          code: string
          created_at: string
          description: string | null
          id: string
          name_th: string
          scale_max: number
          scale_min: number
          threshold: number | null
          weight: number
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          description?: string | null
          id?: string
          name_th: string
          scale_max?: number
          scale_min?: number
          threshold?: number | null
          weight?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          name_th?: string
          scale_max?: number
          scale_min?: number
          threshold?: number | null
          weight?: number
        }
        Relationships: []
      }
      import_batches: {
        Row: {
          created_at: string
          error_report: Json | null
          error_rows: number | null
          file_name: string | null
          id: string
          site_id: string
          status: string
          success_rows: number | null
          total_rows: number | null
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          error_report?: Json | null
          error_rows?: number | null
          file_name?: string | null
          id?: string
          site_id: string
          status?: string
          success_rows?: number | null
          total_rows?: number | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          error_report?: Json | null
          error_rows?: number | null
          file_name?: string | null
          id?: string
          site_id?: string
          status?: string
          success_rows?: number | null
          total_rows?: number | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "import_batches_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "import_batches_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      iso_clauses: {
        Row: {
          clause_code: string
          id: string
          standard: string
          title_en: string | null
          title_th: string | null
        }
        Insert: {
          clause_code: string
          id?: string
          standard: string
          title_en?: string | null
          title_th?: string | null
        }
        Update: {
          clause_code?: string
          id?: string
          standard?: string
          title_en?: string | null
          title_th?: string | null
        }
        Relationships: []
      }
      kiosk_tokens: {
        Row: {
          created_at: string
          created_by: string | null
          document_id: string
          id: string
          is_active: boolean
          label: string | null
          token: string
          workstation: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          document_id: string
          id?: string
          is_active?: boolean
          label?: string | null
          token?: string
          workstation?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          document_id?: string
          id?: string
          is_active?: boolean
          label?: string | null
          token?: string
          workstation?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kiosk_tokens_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kiosk_tokens_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kiosk_tokens_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "v_documents_overdue_review"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          email_status: string | null
          id: string
          is_read: boolean
          link_path: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          email_status?: string | null
          id?: string
          is_read?: boolean
          link_path?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          email_status?: string | null
          id?: string
          is_read?: boolean
          link_path?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      numbering_rules: {
        Row: {
          allow_manual_override: boolean
          created_at: string
          id: string
          pattern: string
          revision_style: string
          seq_padding: number
          site_id: string
          updated_at: string
        }
        Insert: {
          allow_manual_override?: boolean
          created_at?: string
          id?: string
          pattern?: string
          revision_style?: string
          seq_padding?: number
          site_id: string
          updated_at?: string
        }
        Update: {
          allow_manual_override?: boolean
          created_at?: string
          id?: string
          pattern?: string
          revision_style?: string
          seq_padding?: number
          site_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "numbering_rules_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      positions: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name_en: string | null
          name_th: string
          role_key: string
          site_id: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name_en?: string | null
          name_th: string
          role_key: string
          site_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name_en?: string | null
          name_th?: string
          role_key?: string
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "positions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      processes: {
        Row: {
          code: string
          id: string
          is_active: boolean
          name_en: string | null
          name_th: string
          site_id: string
        }
        Insert: {
          code: string
          id?: string
          is_active?: boolean
          name_en?: string | null
          name_th: string
          site_id: string
        }
        Update: {
          code?: string
          id?: string
          is_active?: boolean
          name_en?: string | null
          name_th?: string
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "processes_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      sites: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name_en: string | null
          name_th: string
          timezone: string
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name_en?: string | null
          name_th: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name_en?: string | null
          name_th?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      sla_policies: {
        Row: {
          approve_days: number
          business_calendar: string
          id: string
          name: string
          reminder_days: number[]
          review_days: number
          site_id: string
        }
        Insert: {
          approve_days?: number
          business_calendar?: string
          id?: string
          name: string
          reminder_days?: number[]
          review_days?: number
          site_id: string
        }
        Update: {
          approve_days?: number
          business_calendar?: string
          id?: string
          name?: string
          reminder_days?: number[]
          review_days?: number
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sla_policies_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          allowed_mime: string[]
          config: Json
          default_retention_years: number
          id: string
          lockout_attempts: number
          max_file_mb: number
          session_minutes: number
          site_id: string
          updated_at: string
          watermark_controlled: string
          watermark_draft: string
          watermark_obsolete: string
        }
        Insert: {
          allowed_mime?: string[]
          config?: Json
          default_retention_years?: number
          id?: string
          lockout_attempts?: number
          max_file_mb?: number
          session_minutes?: number
          site_id: string
          updated_at?: string
          watermark_controlled?: string
          watermark_draft?: string
          watermark_obsolete?: string
        }
        Update: {
          allowed_mime?: string[]
          config?: Json
          default_retention_years?: number
          id?: string
          lockout_attempts?: number
          max_file_mb?: number
          session_minutes?: number
          site_id?: string
          updated_at?: string
          watermark_controlled?: string
          watermark_draft?: string
          watermark_obsolete?: string
        }
        Relationships: [
          {
            foreignKeyName: "system_settings_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      user_assignments: {
        Row: {
          created_at: string
          department_id: string
          id: string
          is_primary: boolean
          position_id: string
          site_id: string
          user_id: string
          valid_from: string
          valid_to: string | null
        }
        Insert: {
          created_at?: string
          department_id: string
          id?: string
          is_primary?: boolean
          position_id: string
          site_id: string
          user_id: string
          valid_from?: string
          valid_to?: string | null
        }
        Update: {
          created_at?: string
          department_id?: string
          id?: string
          is_primary?: boolean
          position_id?: string
          site_id?: string
          user_id?: string
          valid_from?: string
          valid_to?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_assignments_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_assignments_position_id_fkey"
            columns: ["position_id"]
            isOneToOne: false
            referencedRelation: "positions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_assignments_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          email: string
          full_name_en: string | null
          full_name_th: string
          id: string
          last_login_at: string | null
          locale: string
          status: Database["public"]["Enums"]["user_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name_en?: string | null
          full_name_th: string
          id?: string
          last_login_at?: string | null
          locale?: string
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name_en?: string | null
          full_name_th?: string
          id?: string
          last_login_at?: string | null
          locale?: string
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
        }
        Relationships: []
      }
      workflow_instances: {
        Row: {
          completed_at: string | null
          created_by: string | null
          document_id: string
          id: string
          matrix_rule_id: string | null
          revision_id: string
          started_at: string
          state: Database["public"]["Enums"]["doc_status"]
        }
        Insert: {
          completed_at?: string | null
          created_by?: string | null
          document_id: string
          id?: string
          matrix_rule_id?: string | null
          revision_id: string
          started_at?: string
          state: Database["public"]["Enums"]["doc_status"]
        }
        Update: {
          completed_at?: string | null
          created_by?: string | null
          document_id?: string
          id?: string
          matrix_rule_id?: string | null
          revision_id?: string
          started_at?: string
          state?: Database["public"]["Enums"]["doc_status"]
        }
        Relationships: [
          {
            foreignKeyName: "workflow_instances_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_instances_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_instances_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "v_documents_overdue_review"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_instances_matrix_rule_id_fkey"
            columns: ["matrix_rule_id"]
            isOneToOne: false
            referencedRelation: "approval_matrix_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_instances_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_approval_gate"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "workflow_instances_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_check_summary"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "workflow_instances_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_tasks: {
        Row: {
          assignee_role_key: string | null
          assignee_user_id: string | null
          completed_at: string | null
          created_at: string
          decision_comment: string | null
          due_at: string | null
          id: string
          sequence_no: number
          started_at: string | null
          status: Database["public"]["Enums"]["task_status"]
          task_type: Database["public"]["Enums"]["workflow_task_type"]
          workflow_id: string
        }
        Insert: {
          assignee_role_key?: string | null
          assignee_user_id?: string | null
          completed_at?: string | null
          created_at?: string
          decision_comment?: string | null
          due_at?: string | null
          id?: string
          sequence_no?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          task_type: Database["public"]["Enums"]["workflow_task_type"]
          workflow_id: string
        }
        Update: {
          assignee_role_key?: string | null
          assignee_user_id?: string | null
          completed_at?: string | null
          created_at?: string
          decision_comment?: string | null
          due_at?: string | null
          id?: string
          sequence_no?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          task_type?: Database["public"]["Enums"]["workflow_task_type"]
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_tasks_assignee_user_id_fkey"
            columns: ["assignee_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_tasks_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflow_instances"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      document_approval_gate: {
        Row: {
          blockers: number | null
          can_approve: boolean | null
          compliance_score: number | null
          document_no: string | null
          gate_reason: string | null
          majors: number | null
          revision_id: string | null
          revision_label: string | null
          status: Database["public"]["Enums"]["doc_status"] | null
          title_th: string | null
        }
        Relationships: []
      }
      document_check_summary: {
        Row: {
          blocker: number | null
          checked_at: string | null
          compliance_score: number | null
          document_no: string | null
          major: number | null
          minor: number | null
          revision_id: string | null
          revision_label: string | null
          status: Database["public"]["Enums"]["doc_status"] | null
          title_th: string | null
        }
        Relationships: []
      }
      ems_andon: {
        Row: {
          aspect_pending: number | null
          ca_unverified: number | null
          dept_no_aspect: number | null
          doc_blockers: number | null
          due_30d: number | null
          gap_alerts: number | null
          nc_late: number | null
          nc_open: number | null
          overdue_total: number | null
        }
        Relationships: []
      }
      ems_audit_trail: {
        Row: {
          action: string | null
          actor: string | null
          entity_id: string | null
          entity_type: string | null
          metadata: Json | null
          occurred_at: string | null
          summary_th: string | null
        }
        Relationships: []
      }
      ems_clause_sync_gap: {
        Row: {
          clause_code: string | null
          problem: string | null
          standard: string | null
          title_th: string | null
        }
        Relationships: []
      }
      ems_dashboard: {
        Row: {
          attention: number | null
          attention_label: string | null
          clause_no: string | null
          module_key: string | null
          ok_percent: number | null
          page: string | null
          sort_order: number | null
          title_th: string | null
          tone: string | null
          total: number | null
        }
        Relationships: []
      }
      ems_demo_status: {
        Row: {
          is_active: boolean | null
          rows_seeded: number | null
          seeded_at: string | null
        }
        Relationships: []
      }
      ems_department_tree: {
        Row: {
          code: string | null
          depth: number | null
          id: string | null
          is_production: boolean | null
          name_en: string | null
          name_th: string | null
          org_line: Database["public"]["Enums"]["ems_org_line"] | null
          parent_id: string | null
          path: string | null
          sort_order: number | null
        }
        Relationships: []
      }
      ems_dept_without_aspect: {
        Row: {
          code: string | null
          name_en: string | null
          name_th: string | null
        }
        Insert: {
          code?: string | null
          name_en?: string | null
          name_th?: string | null
        }
        Update: {
          code?: string | null
          name_en?: string | null
          name_th?: string | null
        }
        Relationships: []
      }
      ems_di_coverage: {
        Row: {
          clause_no: string | null
          di_summary_th: string | null
          has_linked_document: boolean | null
          module_key: string | null
          title_th: string | null
        }
        Insert: {
          clause_no?: string | null
          di_summary_th?: string | null
          has_linked_document?: never
          module_key?: string | null
          title_th?: string | null
        }
        Update: {
          clause_no?: string | null
          di_summary_th?: string | null
          has_linked_document?: never
          module_key?: string | null
          title_th?: string | null
        }
        Relationships: []
      }
      ems_due_soon: {
        Row: {
          clause_no: string | null
          days_left: number | null
          department: string | null
          due_date: string | null
          kind: string | null
          page: string | null
          ref_code: string | null
          title: string | null
        }
        Relationships: []
      }
      ems_gap_alert: {
        Row: {
          clause_no: string | null
          issue: string | null
        }
        Relationships: []
      }
      ems_security_check: {
        Row: {
          object_name: string | null
          object_type: string | null
          owner: string | null
          problem: string | null
        }
        Relationships: []
      }
      v_documents_overdue_review: {
        Row: {
          confidentiality: Database["public"]["Enums"]["confidentiality"] | null
          created_at: string | null
          created_by: string | null
          current_revision_id: string | null
          customer_tag: string | null
          disposition_method: string | null
          document_no: string | null
          document_type_id: string | null
          effective_date: string | null
          external_source: string | null
          id: string | null
          is_external: boolean | null
          language_codes: string[] | null
          legal_hold: boolean | null
          level: Database["public"]["Enums"]["doc_level"] | null
          next_review_date: string | null
          owner_department_id: string | null
          process_id: string | null
          retention_years: number | null
          site_id: string | null
          status: Database["public"]["Enums"]["doc_status"] | null
          system_scope: Database["public"]["Enums"]["system_scope"] | null
          title_en: string | null
          title_ja: string | null
          title_th: string | null
          training_impact: boolean | null
          training_impact_note: string | null
          updated_at: string | null
        }
        Insert: {
          confidentiality?:
            | Database["public"]["Enums"]["confidentiality"]
            | null
          created_at?: string | null
          created_by?: string | null
          current_revision_id?: string | null
          customer_tag?: string | null
          disposition_method?: string | null
          document_no?: string | null
          document_type_id?: string | null
          effective_date?: string | null
          external_source?: string | null
          id?: string | null
          is_external?: boolean | null
          language_codes?: string[] | null
          legal_hold?: boolean | null
          level?: Database["public"]["Enums"]["doc_level"] | null
          next_review_date?: string | null
          owner_department_id?: string | null
          process_id?: string | null
          retention_years?: number | null
          site_id?: string | null
          status?: Database["public"]["Enums"]["doc_status"] | null
          system_scope?: Database["public"]["Enums"]["system_scope"] | null
          title_en?: string | null
          title_ja?: string | null
          title_th?: string | null
          training_impact?: boolean | null
          training_impact_note?: string | null
          updated_at?: string | null
        }
        Update: {
          confidentiality?:
            | Database["public"]["Enums"]["confidentiality"]
            | null
          created_at?: string | null
          created_by?: string | null
          current_revision_id?: string | null
          customer_tag?: string | null
          disposition_method?: string | null
          document_no?: string | null
          document_type_id?: string | null
          effective_date?: string | null
          external_source?: string | null
          id?: string | null
          is_external?: boolean | null
          language_codes?: string[] | null
          legal_hold?: boolean | null
          level?: Database["public"]["Enums"]["doc_level"] | null
          next_review_date?: string | null
          owner_department_id?: string | null
          process_id?: string | null
          retention_years?: number | null
          site_id?: string | null
          status?: Database["public"]["Enums"]["doc_status"] | null
          system_scope?: Database["public"]["Enums"]["system_scope"] | null
          title_en?: string | null
          title_ja?: string | null
          title_th?: string | null
          training_impact?: boolean | null
          training_impact_note?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_document_type_id_fkey"
            columns: ["document_type_id"]
            isOneToOne: false
            referencedRelation: "document_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_owner_department_id_fkey"
            columns: ["owner_department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "processes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_documents_current_revision"
            columns: ["current_revision_id"]
            isOneToOne: false
            referencedRelation: "document_approval_gate"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "fk_documents_current_revision"
            columns: ["current_revision_id"]
            isOneToOne: false
            referencedRelation: "document_check_summary"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "fk_documents_current_revision"
            columns: ["current_revision_id"]
            isOneToOne: false
            referencedRelation: "document_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      v_open_tasks: {
        Row: {
          assignee_role_key: string | null
          assignee_user_id: string | null
          completed_at: string | null
          created_at: string | null
          decision_comment: string | null
          document_id: string | null
          document_no: string | null
          due_at: string | null
          id: string | null
          revision_id: string | null
          sequence_no: number | null
          started_at: string | null
          status: Database["public"]["Enums"]["task_status"] | null
          task_type: Database["public"]["Enums"]["workflow_task_type"] | null
          title_th: string | null
          workflow_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workflow_instances_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_instances_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "v_documents_overdue_review"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_instances_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_approval_gate"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "workflow_instances_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_check_summary"
            referencedColumns: ["revision_id"]
          },
          {
            foreignKeyName: "workflow_instances_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "document_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_tasks_assignee_user_id_fkey"
            columns: ["assignee_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_tasks_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflow_instances"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      check_document_revision: {
        Args: { p_revision_id: string }
        Returns: {
          fix_th: string
          item_code: string
          problem_th: string
          severity: Database["public"]["Enums"]["finding_severity"]
        }[]
      }
      ems_bootstrap_admin: { Args: never; Returns: string }
      ems_demo_purge: { Args: never; Returns: number }
      ems_demo_seed: { Args: never; Returns: number }
      ems_grant_membership: {
        Args: {
          p_department?: string
          p_email: string
          p_role?: Database["public"]["Enums"]["ems_member_role"]
        }
        Returns: string
      }
      run_document_check: {
        Args: { p_revision_id: string }
        Returns: {
          n: number
          severity: Database["public"]["Enums"]["finding_severity"]
        }[]
      }
    }
    Enums: {
      audit_action:
        | "create"
        | "update"
        | "submit"
        | "review_pass"
        | "review_reject"
        | "approve"
        | "reject"
        | "obsolete"
        | "download"
        | "view"
        | "export"
        | "login"
        | "logout"
        | "permission_change"
        | "config_change"
        | "import"
        | "disposition"
        | "override_sod"
      check_mode: "auto_meta" | "auto_file" | "manual"
      checklist_layer: "A_ISO" | "B_ORG"
      checklist_result: "pass" | "fail" | "na" | "blank"
      confidentiality: "internal" | "restricted" | "public_internal"
      distribution_target_type: "department" | "position" | "user"
      doc_level: "L1" | "L2" | "L3" | "L4"
      doc_status:
        | "draft"
        | "in_review"
        | "pending_approval"
        | "approved"
        | "under_revision"
        | "obsolete"
        | "suspended"
      ems_action_status: "planned" | "in_progress" | "done" | "cancelled"
      ems_audit_status: "planned" | "in_progress" | "reported" | "closed"
      ems_comm_direction: "internal" | "external_out" | "external_in"
      ems_control_hierarchy:
        | "elimination"
        | "substitution"
        | "engineering"
        | "administrative"
      ems_control_mode: "control" | "influence"
      ems_env_condition:
        | "pollution"
        | "resources"
        | "climate_change"
        | "biodiversity"
        | "ecosystem"
        | "other"
      ems_finding_kind:
        | "major_nc"
        | "minor_nc"
        | "observation"
        | "ofi"
        | "conformity"
      ems_indicator_type: "quantitative" | "qualitative" | "binary"
      ems_issue_direction: "internal" | "external"
      ems_job_level:
        | "president"
        | "gm"
        | "manager"
        | "asst_manager"
        | "supervisor"
        | "leader"
        | "operator"
      ems_lifecycle_stage:
        | "raw_material"
        | "design"
        | "production"
        | "transport"
        | "use"
        | "end_of_life"
        | "disposal"
      ems_member_role: "admin" | "emr" | "auditor" | "manager" | "staff"
      ems_nc_status:
        | "open"
        | "corrected"
        | "cause_analysed"
        | "ca_implemented"
        | "verified"
        | "closed"
      ems_obligation_type: "legal" | "other"
      ems_operating_condition: "normal" | "abnormal" | "emergency"
      ems_org_line: "admin" | "machine_sales" | "plant"
      ems_risk_kind: "risk" | "opportunity"
      ems_significance: "pending" | "significant" | "not_significant"
      finding_severity: "blocker" | "major" | "minor"
      multi_reviewer_mode: "none" | "parallel" | "sequence"
      notification_channel: "in_app" | "email"
      system_scope: "qms" | "ems" | "iatf" | "integrated" | "other"
      task_status:
        | "pending"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "skipped"
      user_status: "active" | "inactive" | "locked"
      workflow_task_type: "review" | "approve"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      audit_action: [
        "create",
        "update",
        "submit",
        "review_pass",
        "review_reject",
        "approve",
        "reject",
        "obsolete",
        "download",
        "view",
        "export",
        "login",
        "logout",
        "permission_change",
        "config_change",
        "import",
        "disposition",
        "override_sod",
      ],
      check_mode: ["auto_meta", "auto_file", "manual"],
      checklist_layer: ["A_ISO", "B_ORG"],
      checklist_result: ["pass", "fail", "na", "blank"],
      confidentiality: ["internal", "restricted", "public_internal"],
      distribution_target_type: ["department", "position", "user"],
      doc_level: ["L1", "L2", "L3", "L4"],
      doc_status: [
        "draft",
        "in_review",
        "pending_approval",
        "approved",
        "under_revision",
        "obsolete",
        "suspended",
      ],
      ems_action_status: ["planned", "in_progress", "done", "cancelled"],
      ems_audit_status: ["planned", "in_progress", "reported", "closed"],
      ems_comm_direction: ["internal", "external_out", "external_in"],
      ems_control_hierarchy: [
        "elimination",
        "substitution",
        "engineering",
        "administrative",
      ],
      ems_control_mode: ["control", "influence"],
      ems_env_condition: [
        "pollution",
        "resources",
        "climate_change",
        "biodiversity",
        "ecosystem",
        "other",
      ],
      ems_finding_kind: [
        "major_nc",
        "minor_nc",
        "observation",
        "ofi",
        "conformity",
      ],
      ems_indicator_type: ["quantitative", "qualitative", "binary"],
      ems_issue_direction: ["internal", "external"],
      ems_job_level: [
        "president",
        "gm",
        "manager",
        "asst_manager",
        "supervisor",
        "leader",
        "operator",
      ],
      ems_lifecycle_stage: [
        "raw_material",
        "design",
        "production",
        "transport",
        "use",
        "end_of_life",
        "disposal",
      ],
      ems_member_role: ["admin", "emr", "auditor", "manager", "staff"],
      ems_nc_status: [
        "open",
        "corrected",
        "cause_analysed",
        "ca_implemented",
        "verified",
        "closed",
      ],
      ems_obligation_type: ["legal", "other"],
      ems_operating_condition: ["normal", "abnormal", "emergency"],
      ems_org_line: ["admin", "machine_sales", "plant"],
      ems_risk_kind: ["risk", "opportunity"],
      ems_significance: ["pending", "significant", "not_significant"],
      finding_severity: ["blocker", "major", "minor"],
      multi_reviewer_mode: ["none", "parallel", "sequence"],
      notification_channel: ["in_app", "email"],
      system_scope: ["qms", "ems", "iatf", "integrated", "other"],
      task_status: [
        "pending",
        "in_progress",
        "completed",
        "cancelled",
        "skipped",
      ],
      user_status: ["active", "inactive", "locked"],
      workflow_task_type: ["review", "approve"],
    },
  },
} as const
