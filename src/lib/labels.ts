// คำแปลของค่าที่ฐานเก็บเป็น enum
//
// ประกาศเป็น Record<Enum, string> ทุกตัวโดยตั้งใจ — ถ้ามาตรฐานหรือฐานเพิ่มค่าใหม่
// ตัวตรวจชนิดข้อมูลจะฟ้องที่ไฟล์นี้ก่อน แทนที่จะไปโผล่เป็นคำภาษาอังกฤษดิบ ๆ บนหน้าจอ
// (เคยพลาด: significance เป็น enum 3 ค่า แต่หน้าจอเช็คแบบ boolean
//  ทำให้ค่า 'not_significant' ซึ่งเป็นสตริงที่ truthy ขึ้นว่า "มีนัยสำคัญ" ทุกแถว)
import type { Database } from './database.types';

type E = Database['public']['Enums'];

export const SIGNIFICANCE: Record<E['ems_significance'], { label: string; tone: 'stop' | 'mute' | 'warn' }> = {
  significant:     { label: 'มีนัยสำคัญ',   tone: 'stop' },
  not_significant: { label: 'ไม่มีนัยสำคัญ', tone: 'mute' },
  pending:         { label: 'ยังไม่ประเมิน', tone: 'warn' },
};

export const LIFECYCLE: Record<E['ems_lifecycle_stage'], string> = {
  raw_material: 'วัตถุดิบ',
  design:       'ออกแบบ',
  production:   'การผลิต',
  transport:    'ขนส่ง',
  use:          'การใช้งาน',
  end_of_life:  'สิ้นอายุการใช้งาน',
  disposal:     'การกำจัด',
};

export const CONDITION: Record<E['ems_operating_condition'], { label: string; tone: 'mute' | 'warn' | 'stop' }> = {
  normal:    { label: 'ปกติ',    tone: 'mute' },
  abnormal:  { label: 'ผิดปกติ', tone: 'warn' },
  emergency: { label: 'ฉุกเฉิน', tone: 'stop' },
};

export const CONTROL_MODE: Record<E['ems_control_mode'], string> = {
  control:   'ควบคุมโดยตรง',
  influence: 'มีอิทธิพลต่อ',
};

/** ลำดับชั้นของการควบคุม — เรียงจากได้ผลมากไปน้อยตามหมายเหตุในข้อ 8.1 */
export const HIERARCHY: Record<E['ems_control_hierarchy'], { label: string; rank: number }> = {
  elimination:    { label: 'กำจัดที่ต้นเหตุ',   rank: 1 },
  substitution:   { label: 'ใช้สิ่งอื่นแทน',     rank: 2 },
  engineering:    { label: 'ควบคุมทางวิศวกรรม', rank: 3 },
  administrative: { label: 'การบริหารจัดการ',   rank: 4 },
};

export const ENV_CONDITION: Record<E['ems_env_condition'], string> = {
  pollution:      'มลพิษ',
  resources:      'ทรัพยากร',
  climate_change: 'การเปลี่ยนแปลงสภาพภูมิอากาศ',
  biodiversity:   'ความหลากหลายทางชีวภาพ',
  ecosystem:      'ระบบนิเวศ',
  other:          'อื่น ๆ',
};

export const ISSUE_DIRECTION: Record<E['ems_issue_direction'], string> = {
  internal: 'ภายใน',
  external: 'ภายนอก',
};

export const RISK_KIND: Record<E['ems_risk_kind'], { label: string; tone: 'warn' | 'ok' }> = {
  risk:        { label: 'ความเสี่ยง', tone: 'warn' },
  opportunity: { label: 'โอกาส',      tone: 'ok' },
};

export const OBLIGATION_TYPE: Record<E['ems_obligation_type'], string> = {
  legal: 'กฎหมาย',
  other: 'ข้อกำหนดอื่น',
};

export const ACTION_STATUS: Record<E['ems_action_status'], { label: string; tone: 'mute' | 'info' | 'ok' }> = {
  planned:     { label: 'วางแผนไว้',  tone: 'mute' },
  in_progress: { label: 'กำลังทำ',    tone: 'info' },
  done:        { label: 'เสร็จแล้ว',  tone: 'ok' },
  cancelled:   { label: 'ยกเลิก',     tone: 'mute' },
};

export const AUDIT_STATUS: Record<E['ems_audit_status'], { label: string; tone: 'mute' | 'info' | 'ok' }> = {
  planned:     { label: 'วางแผนไว้', tone: 'mute' },
  in_progress: { label: 'กำลังตรวจ', tone: 'info' },
  reported:    { label: 'รายงานแล้ว', tone: 'ok' },
  closed:      { label: 'ปิดแล้ว',   tone: 'ok' },
};

export const FINDING_KIND: Record<E['ems_finding_kind'], { label: string; tone: 'stop' | 'warn' | 'info' | 'ok' }> = {
  major_nc:    { label: 'ข้อบกพร่องหลัก', tone: 'stop' },
  minor_nc:    { label: 'ข้อบกพร่องรอง', tone: 'warn' },
  observation: { label: 'ข้อสังเกต',      tone: 'warn' },
  ofi:         { label: 'โอกาสปรับปรุง',  tone: 'info' },
  conformity:  { label: 'เป็นไปตาม',      tone: 'ok' },
};

export const MEMBER_ROLE: Record<E['ems_member_role'], string> = {
  admin:   'ผู้ดูแลระบบ',
  emr:     'ตัวแทนฝ่ายบริหาร',
  auditor: 'ผู้ตรวจติดตาม',
  manager: 'ผู้จัดการ',
  staff:   'พนักงาน',
};

export const DOC_STATUS: Record<E['doc_status'], string> = {
  draft:            'ร่าง',
  in_review:        'กำลังทบทวน',
  pending_approval: 'รออนุมัติ',
  approved:         'อนุมัติแล้ว',
  under_revision:   'กำลังแก้ไข',
  obsolete:         'ยกเลิกใช้',
  suspended:        'ระงับใช้',
};

export const ORG_LINE: Record<E['ems_org_line'], string> = {
  admin:         'สำนักงาน',
  machine_sales: 'ขายเครื่องจักร',
  plant:         'โรงงาน',
};
