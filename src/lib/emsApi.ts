// =====================================================================
// src/lib/emsApi.ts
// ชั้นเรียกข้อมูล EMS — ครอบ view/function ที่มีอยู่จริงในฐาน FujiDoc-TH
// ทุกชื่อในไฟล์นี้ตรวจกับฐานจริงแล้ว (project omlpdijziztrtwznrodw)
//
// หลักที่ยึด: หน้าจอไม่คำนวณตัวเลขเอง — ดึงจาก view ที่ฐานคำนวณให้
//   ถ้าปล่อยให้แต่ละหน้าคำนวณเอง สุดท้ายตัวเลขจะไม่ตรงกันระหว่างหน้า
//   และตรรกะจะไม่ตรงกับ trigger ที่บังคับใช้จริงในฐาน
// =====================================================================
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const URL = import.meta.env.VITE_SUPABASE_URL ?? '';
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

/** ยังไม่ได้ตั้งค่า .env — หน้าจอต้องบอกให้ชัด ไม่ใช่จอขาวโดยไม่มีคำอธิบาย */
export const isConfigured = URL !== '' && KEY !== '';

// ใส่ค่าหลอกเมื่อยังไม่ตั้งค่า เพื่อให้ createClient ไม่โยน error ตอน import
// (ทุกการเรียกจะล้มเหลวอยู่ดี แต่ล้มแบบที่จับได้และอธิบายผู้ใช้ได้)
export const supabase = createClient<Database>(
  isConfigured ? URL : 'http://localhost:54321',
  isConfigured ? KEY : 'anon',
);

type Tables = Database['public']['Tables'];
type Views  = Database['public']['Views'];
type Enums  = Database['public']['Enums'];

// ─────────────────────────────────────────────────────────────────────
// ⚠️ ค่าสถานะ CAPA — ต้องใช้ค่าเหล่านี้เท่านั้น
// ต้นแบบ HTML ใช้คีย์ย่อ (corr / cause / ca / ver) ซึ่ง "บันทึกลงฐานไม่ได้"
// จะได้ error: invalid input value for enum ems_nc_status
// ─────────────────────────────────────────────────────────────────────
export const NC_FLOW = [
  { key: 'open',           label: 'เปิด',                clause: 'ตรวจพบ / แจ้งเรื่อง',        wip: null },
  { key: 'corrected',      label: 'แก้เฉพาะหน้า',        clause: '10.2 a) ควบคุมและแก้ไข',     wip: 4 },
  { key: 'cause_analysed', label: 'หาสาเหตุ',            clause: '10.2 b) วิเคราะห์สาเหตุ',    wip: 3 },
  { key: 'ca_implemented', label: 'แก้ที่สาเหตุ',         clause: '10.2 c) ลงมือแก้ไข',         wip: 4 },
  { key: 'verified',       label: 'ทบทวนประสิทธิผล',     clause: '10.2 d) พิสูจน์ว่าได้ผลจริง', wip: 3 },
  { key: 'closed',         label: 'ปิด',                 clause: 'ยืนยันว่าไม่เกิดซ้ำ',        wip: null },
] as const satisfies ReadonlyArray<{
  key: Enums['ems_nc_status']; label: string; clause: string; wip: number | null;
}>;

export const nextNcStatus = (s: Enums['ems_nc_status']) => {
  const i = NC_FLOW.findIndex(x => x.key === s);
  return i >= 0 && i < NC_FLOW.length - 1 ? NC_FLOW[i + 1].key : null;
};

const unwrap = <T,>(r: { data: T | null; error: { message: string } | null }): T => {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
};

// ── ตัวตนและสิทธิ์ ───────────────────────────────────────────────────
// ⚠️ "เข้าสู่ระบบได้" ≠ "เป็นสมาชิก EMS"
// การสมัคร/ถูกเชิญเข้า Supabase Auth สร้างแถวใน public.users ให้อัตโนมัติ
// แต่ "ไม่" สร้าง ems_member ให้ เพราะถ้าสร้างให้ ใครสมัครได้ก็เห็นข้อมูลทั้งบริษัท
// หน้าจอจึงต้องแยกสองสถานะนี้ ไม่งั้นผู้ใช้จะเห็นจอว่างแล้วคิดว่าระบบยังไม่มีข้อมูล
export const getMyMembership = async (): Promise<Tables['ems_member']['Row'] | null> => {
  const { data: auth } = await supabase.auth.getUser();
  const uid = auth.user?.id;
  if (!uid) return null;
  const r = await supabase.from('ems_member').select('*').eq('user_id', uid).maybeSingle();
  if (r.error) throw new Error(r.error.message);
  return r.data;
};

/** ตั้งผู้ดูแลคนแรก — ฐานอนุญาตครั้งเดียวตอนระบบยังไม่มีสมาชิกและมีผู้ใช้อยู่คนเดียว */
export const bootstrapAdmin = async () => {
  const { data, error } = await supabase.rpc('ems_bootstrap_admin');
  if (error) throw new Error(error.message);
  return data;
};

/** เพิ่ม/ปรับสิทธิ์สมาชิก — ฐานปฏิเสธถ้าคนเรียกไม่ใช่ผู้ดูแล */
export const grantMembership = async (
  email: string,
  role: Enums['ems_member_role'] = 'staff',
  department?: string,
) => {
  const { data, error } = await supabase.rpc('ems_grant_membership', {
    p_email: email, p_role: role, p_department: department ?? undefined,
  });
  if (error) throw new Error(error.message);
  return data;
};

// ── หัวจอ · ใช้ได้ทุกหน้า ────────────────────────────────────────────
export const getAndon = async (): Promise<Views['ems_andon']['Row']> =>
  unwrap(await supabase.from('ems_andon').select('*').single());

export const getDashboard = async (): Promise<Views['ems_dashboard']['Row'][]> =>
  unwrap(await supabase.from('ems_dashboard').select('*').order('sort_order'));

/** ทุกอย่างใน EMS ที่มีกำหนดเวลา · days_left ติดลบ = เลยกำหนด */
export const getDueSoon = async (withinDays = 60): Promise<Views['ems_due_soon']['Row'][]> =>
  unwrap(await supabase.from('ems_due_soon').select('*')
    .lte('days_left', withinDays).order('days_left'));

/** ช่องว่างที่ผู้ตรวจจะเจอ — คำนวณสดจากข้อมูลจริง ไม่ใช่ checklist ที่ติ๊กเอง */
export const getGapAlerts = async (): Promise<Views['ems_gap_alert']['Row'][]> =>
  unwrap(await supabase.from('ems_gap_alert').select('*'));

// ── 6.1.2 ลักษณะปัญหาสิ่งแวดล้อม ─────────────────────────────────────
export const listAspects = async (deptCode?: string) => {
  let q = supabase.from('ems_aspect').select('*').order('code');
  if (deptCode) q = q.eq('department', deptCode);
  return unwrap(await q) as Tables['ems_aspect']['Row'][];
};

/** แผนกผลิตที่ยังไม่มีลักษณะปัญหาเลย = ข้อ 6.1.2 ยังไม่ครอบคลุมทั้งขอบเขต */
export const getDeptWithoutAspect = async () =>
  unwrap(await supabase.from('ems_dept_without_aspect').select('*'));

// ── 6.1.3 พันธะการปฏิบัติ ────────────────────────────────────────────
export const listLegalCategories = async () =>
  unwrap(await supabase.from('ems_legal_category').select('*').eq('active', true).order('sort_order'));

export const listObligations = async (categoryCode?: string) => {
  let q = supabase.from('ems_compliance_obligation').select('*').eq('active', true).order('code');
  if (categoryCode) q = q.eq('category_code', categoryCode);
  return unwrap(await q) as Tables['ems_compliance_obligation']['Row'][];
};

// ── 10.2 การแก้ไขและป้องกัน ──────────────────────────────────────────
// หมายเหตุ: ems_nonconformity ไม่มีคอลัมน์ department — เรื่องผูกกับข้อกำหนดและผู้รับผิดชอบ
// ไม่ได้ผูกกับแผนกโดยตรง ถ้าอยากกรองตามแผนกต้องไล่ผ่าน ems_aspect หรือ ems_audit_finding
export const listNonconformities = async () =>
  unwrap(await supabase.from('ems_nonconformity').select('*')
    .order('detected_at', { ascending: false })) as Tables['ems_nonconformity']['Row'][];

/**
 * ย้าย NC ไปขั้นถัดไป
 * ⚠️ ตรวจ WIP limit ฝั่ง client ก่อนเรียก — ฐานยังไม่ได้บังคับ WIP
 *    (WIP เป็นข้อตกลงการทำงาน ไม่ใช่ข้อกำหนด ISO จึงไม่ควรตรึงลง schema)
 */
export const advanceNc = async (id: string, to: Enums['ems_nc_status']) =>
  unwrap(await supabase.from('ems_nonconformity').update({ status: to }).eq('id', id).select().single());

/** นับงานในคอลัมน์เดียว — ต้องนับจากทั้งโรงงานเสมอ ไม่ใช่เฉพาะที่กรองแผนกอยู่
 *  ไม่งั้นตัวเลข WIP จะหลอกให้คิดว่าช่องยังว่าง */
export const wipCount = (
  rows: Tables['ems_nonconformity']['Row'][],
  key: Enums['ems_nc_status'],
) => rows.filter(r => r.status === key).length;

// ── 7.5 เอกสาร + การตรวจอัตโนมัติ ────────────────────────────────────
export const getCheckSummary = async () =>
  unwrap(await supabase.from('document_check_summary').select('*').order('compliance_score'));

export const getFindings = async (revisionId: string) =>
  unwrap(await supabase.from('document_check_findings').select('*')
    .eq('revision_id', revisionId)) as Tables['document_check_findings']['Row'][];

/** ตรวจชั้นทะเบียน (13 ข้อ) — ปกติ trigger รันให้เองตอนบันทึกอยู่แล้ว */
export const runMetaCheck = async (revisionId: string) =>
  unwrap(await supabase.rpc('run_document_check', { p_revision_id: revisionId }));

/** ตรวจชั้นเนื้อในไฟล์ (A2 · B1 · B2 · B4) ผ่าน Edge Function */
export const runFileCheck = async (revisionId: string) => {
  const { data, error } = await supabase.functions.invoke('check-revision-file', {
    body: { revision_id: revisionId },
  });
  if (error) throw error;
  return data as { ok: boolean; findings_count: number; pages?: number };
};

/**
 * อนุมัติได้หรือยัง — ใช้ตรรกะเดียวกับ trigger ในฐาน
 * จึงไม่มีทางที่หน้าจอบอก "อนุมัติได้" แล้วกดจริงไม่ผ่าน
 */
// maybeSingle ไม่ใช่ single โดยตั้งใจ: ฉบับที่ยังไม่เคยถูกตรวจจะไม่มีแถวในนี้
// ถ้าใช้ single จะโยน error แล้วหน้าจอจะแสดงว่า "ดึงข้อมูลไม่สำเร็จ"
// ทั้งที่ความจริงคือ "ยังไม่ได้ตรวจ" — คนละเรื่องกัน
export const getApprovalGate = async (
  revisionId: string,
): Promise<Views['document_approval_gate']['Row'] | null> => {
  const r = await supabase.from('document_approval_gate').select('*')
    .eq('revision_id', revisionId).maybeSingle();
  if (r.error) throw new Error(r.error.message);
  return r.data;
};

// ── ร่องรอยการแก้ไข ─────────────────────────────────────────────────
export const getAuditTrail = async (limit = 100) =>
  unwrap(await supabase.from('ems_audit_trail').select('*').limit(limit));

// ── กลไกกันพลาด · ควรเรียกใน CI หรือหน้า admin ─────────────────────
/** ต้องได้ [] เสมอ — ถ้ามีแถว แปลว่ามี view/function/ตารางที่เปิดช่องโหว่ */
export const securityCheck = async () =>
  unwrap(await supabase.from('ems_security_check').select('*'));

/** ต้องได้ [] เสมอ — ถ้ามีแถว แปลว่าทะเบียนข้อกำหนดสองตารางไม่ตรงกัน */
export const clauseSyncCheck = async () =>
  unwrap(await supabase.from('ems_clause_sync_gap').select('*'));
