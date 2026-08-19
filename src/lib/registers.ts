// ชั้นเรียกทะเบียนแต่ละเล่ม — บาง ๆ ตั้งใจ
// เขียนแยกทีละตารางแทนการทำ generic เพราะชนิดข้อมูลที่ generate มาจากฐาน
// จะถูกตรวจจริงเฉพาะตอนที่ระบุชื่อตารางเป็นค่าคงที่เท่านั้น
import { supabase } from './emsApi';
import type { Database } from './database.types';

type Tables = Database['public']['Tables'];
type Views = Database['public']['Views'];

const unwrap = <T,>(r: { data: T | null; error: { message: string } | null }): T => {
  if (r.error) throw new Error(r.error.message);
  return (r.data ?? []) as T;
};

// ── 4.x บริบท ────────────────────────────────────────────────────────
export const listContextIssues = async () =>
  unwrap(await supabase.from('ems_context_issue').select('*').order('direction')) as Tables['ems_context_issue']['Row'][];

export const listParties = async () =>
  unwrap(await supabase.from('ems_interested_party').select('*').order('category')) as Tables['ems_interested_party']['Row'][];

export const listPartyNeeds = async () =>
  unwrap(await supabase.from('ems_party_need').select('*')) as Tables['ems_party_need']['Row'][];

export const listDepartmentTree = async () =>
  unwrap(await supabase.from('ems_department_tree').select('*').order('sort_order')) as Views['ems_department_tree']['Row'][];

export const listProcesses = async () =>
  unwrap(await supabase.from('processes').select('*')) as Tables['processes']['Row'][];

// ── 6.x การวางแผน ────────────────────────────────────────────────────
export const listRisks = async () =>
  unwrap(await supabase.from('ems_risk_opportunity').select('*').order('level', { ascending: false })) as Tables['ems_risk_opportunity']['Row'][];

export const listObjectives = async () =>
  unwrap(await supabase.from('ems_objective').select('*').order('code')) as Tables['ems_objective']['Row'][];

export const listIndicators = async () =>
  unwrap(await supabase.from('ems_indicator').select('*').order('code')) as Tables['ems_indicator']['Row'][];

export const listLcaStudies = async () =>
  unwrap(await supabase.from('ems_lca_study').select('*').order('code')) as Tables['ems_lca_study']['Row'][];

export const listLcaImpacts = async () =>
  unwrap(await supabase.from('ems_lca_stage_impact').select('*')) as Tables['ems_lca_stage_impact']['Row'][];

export const listComplianceEvaluations = async () =>
  unwrap(await supabase.from('ems_compliance_evaluation').select('*').order('evaluated_at', { ascending: false })) as Tables['ems_compliance_evaluation']['Row'][];

// ── 8.x การปฏิบัติ ───────────────────────────────────────────────────
export const listOperationalControls = async () =>
  unwrap(await supabase.from('ems_operational_control').select('*').order('process_name')) as Tables['ems_operational_control']['Row'][];

export const listEmergencyScenarios = async () =>
  unwrap(await supabase.from('ems_emergency_scenario').select('*').order('code')) as Tables['ems_emergency_scenario']['Row'][];

export const listEmergencyEvents = async () =>
  unwrap(await supabase.from('ems_emergency_event').select('*').order('occurred_at', { ascending: false })) as Tables['ems_emergency_event']['Row'][];

export const listExternalProviders = async () =>
  unwrap(await supabase.from('ems_external_provider').select('*').order('name')) as Tables['ems_external_provider']['Row'][];

// ── 9.x ตรวจวัด ──────────────────────────────────────────────────────
export const listMonitoringPlans = async () =>
  unwrap(await supabase.from('ems_monitoring_plan').select('*').order('what')) as Tables['ems_monitoring_plan']['Row'][];

export const listMonitoringResults = async () =>
  unwrap(await supabase.from('ems_monitoring_result').select('*').order('measured_at', { ascending: false }).limit(200)) as Tables['ems_monitoring_result']['Row'][];

export const listEquipment = async () =>
  unwrap(await supabase.from('ems_measuring_equipment').select('*').order('calibration_due')) as Tables['ems_measuring_equipment']['Row'][];

export const listAuditProgrammes = async () =>
  unwrap(await supabase.from('ems_audit_programme').select('*').order('year', { ascending: false })) as Tables['ems_audit_programme']['Row'][];

export const listAudits = async () =>
  unwrap(await supabase.from('ems_audit').select('*').order('planned_date', { ascending: false })) as Tables['ems_audit']['Row'][];

export const listAuditFindings = async () =>
  unwrap(await supabase.from('ems_audit_finding').select('*')) as Tables['ems_audit_finding']['Row'][];

export const listManagementReviews = async () =>
  unwrap(await supabase.from('ems_management_review').select('*').order('held_at', { ascending: false })) as Tables['ems_management_review']['Row'][];

export const listDiCoverage = async () =>
  unwrap(await supabase.from('ems_di_coverage').select('*').order('clause_no')) as Views['ems_di_coverage']['Row'][];

// ── ชื่อคนจาก uuid ───────────────────────────────────────────────────
// ตารางส่วนใหญ่เก็บผู้รับผิดชอบเป็น uuid ที่ชี้ไป users ไม่ใช่ข้อความ
// ถ้าหน้าจอพิมพ์ค่าดิบออกมา ผู้ใช้จะเห็น uuid ยาว ๆ แทนชื่อคน
let peopleCache: Promise<Map<string, string>> | null = null;

export const getPeopleMap = (): Promise<Map<string, string>> => {
  if (!peopleCache) {
    peopleCache = (async () => {
      const r = await supabase.from('users').select('id, full_name_th');
      if (r.error) throw new Error(r.error.message);
      return new Map<string, string>((r.data ?? []).map(u => [u.id, u.full_name_th]));
    })();
  }
  return peopleCache;
};

/** แยก "ยังไม่ได้มอบหมาย" ออกจาก "มอบหมายแล้วแต่หาชื่อไม่เจอ" — คนละปัญหากัน */
export const personName = (people: Map<string, string>, id: string | null): string =>
  id === null ? 'ยังไม่ได้มอบหมาย' : (people.get(id) ?? 'ผู้ใช้ที่ถูกลบไปแล้ว');

// ── สถานะข้อมูลสาธิต ─────────────────────────────────────────────────
export const getDemoStatus = async () => {
  const r = await supabase.from('ems_demo_status').select('*').maybeSingle();
  if (r.error) throw new Error(r.error.message);
  return r.data;
};

export const purgeDemoData = async () => {
  const { data, error } = await supabase.rpc('ems_demo_purge');
  if (error) throw new Error(error.message);
  return data as number;
};

export const seedDemoData = async () => {
  const { data, error } = await supabase.rpc('ems_demo_seed');
  if (error) throw new Error(error.message);
  return data as number;
};
