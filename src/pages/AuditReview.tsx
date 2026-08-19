import { listAuditFindings, listAuditProgrammes, listAudits, listManagementReviews } from '../lib/registers';
import { Register } from '../components/Register';
import { Pill, thDate } from '../components/Pill';
import { Data, Section, Why } from './_shared';
import type { PageProps } from './_shared';
import type { Database } from '../lib/database.types';

/** ค่าจริงของ enum ในฐาน — ถ้ามาตรฐานเพิ่มชนิดใหม่ ตัวตรวจชนิดข้อมูลจะฟ้องที่นี่ก่อน */
const FINDING_KIND: Record<
  Database['public']['Enums']['ems_finding_kind'],
  { label: string; tone: 'stop' | 'warn' | 'info' | 'ok' }
> = {
  major_nc:    { label: 'ข้อบกพร่องหลัก', tone: 'stop' },
  minor_nc:    { label: 'ข้อบกพร่องรอง', tone: 'warn' },
  observation: { label: 'ข้อสังเกต',      tone: 'warn' },
  ofi:         { label: 'โอกาสปรับปรุง',  tone: 'info' },
  conformity:  { label: 'เป็นไปตาม',      tone: 'ok' },
};

export function InternalAudit(_p: PageProps) {
  return (
    <>
      <Why>
        ข้อ 9.2.2 บังคับว่าแผนการตรวจต้องคำนึงถึง <b>ความสำคัญของกระบวนการ · การเปลี่ยนแปลง · ผลการตรวจครั้งก่อน</b>
        แผนที่ตรวจทุกแผนกเท่ากันทุกปีโดยไม่ดูสามข้อนี้ คือแผนที่ตอบข้อกำหนดไม่ได้ แม้จะตรวจครบก็ตาม
      </Why>
      <Data
        what="การตรวจติดตามภายใน"
        load={async () => ({
          progs: await listAuditProgrammes(),
          audits: await listAudits(),
          findings: await listAuditFindings(),
        })}
      >
        {({ progs, audits, findings }) => (
          <>
            <Section title="แผนการตรวจประจำปี" clause="9.2.2">
              <Register
                rows={progs}
                rowKey={r => r.id}
                empty="ยังไม่มีแผนการตรวจ"
                cols={[
                  { head: 'ปี', width: 80, mono: true, cell: r => r.year },
                  { head: 'ชื่อแผน', width: 220, cell: r => r.title ?? '—' },
                  { head: 'ความถี่', width: 120, cell: r => r.frequency ?? '—' },
                  { head: 'วิธีการ', width: 150, cell: r => r.methods ?? '—' },
                  { head: 'คำนึงถึงความสำคัญ', width: 145, cell: r =>
                    r.considered_importance ? <Pill tone="ok">ใช่</Pill> : <Pill tone="stop">ยังไม่ได้</Pill> },
                  { head: 'คำนึงถึงการเปลี่ยนแปลง', width: 165, cell: r =>
                    r.considered_changes ? <Pill tone="ok">ใช่</Pill> : <Pill tone="stop">ยังไม่ได้</Pill> },
                  { head: 'คำนึงถึงผลครั้งก่อน', width: 150, cell: r =>
                    r.considered_prior_results ? <Pill tone="ok">ใช่</Pill> : <Pill tone="stop">ยังไม่ได้</Pill> },
                ]}
              />
            </Section>

            <Section title="รอบการตรวจ" clause="9.2.2 c) · d)">
              <Register
                rows={audits}
                rowKey={r => r.id}
                empty="ยังไม่มีรอบการตรวจ"
                cols={[
                  { head: 'รหัส', width: 110, mono: true, cell: r => r.code },
                  { head: 'วัตถุประสงค์', width: 200, cell: r => r.objective ?? '—' },
                  { head: 'ขอบเขต', cell: r => r.scope ?? '—' },
                  { head: 'ผู้ตรวจนำ', width: 140, cell: r => r.lead_auditor ?? '—' },
                  { head: 'กำหนด', width: 115, mono: true, cell: r => thDate(r.planned_date) },
                  { head: 'ตรวจจริง', width: 115, mono: true, cell: r => thDate(r.actual_date) },
                  { head: 'สถานะ', width: 110, cell: r => r.status },
                  { head: 'สิ่งที่พบ', width: 90, mono: true, cell: r =>
                    findings.filter(f => f.audit_id === r.id).length },
                ]}
              />
            </Section>

            <Section title="สิ่งที่พบจากการตรวจ" clause="ทุกข้อบกพร่องต้องไปต่อที่ข้อ 10.2">
              <Register
                rows={findings}
                rowKey={r => r.id}
                empty="ยังไม่มีสิ่งที่พบ"
                cols={[
                  { head: 'ข้อ', width: 90, mono: true, cell: r => r.clause_no ?? '—' },
                  { head: 'ชนิด', width: 130, cell: r => (
                    <Pill tone={FINDING_KIND[r.kind].tone}>{FINDING_KIND[r.kind].label}</Pill>
                  ) },
                  { head: 'ข้อความ', cell: r => r.statement },
                  { head: 'หลักฐาน', cell: r => r.evidence ?? '—' },
                  { head: 'พื้นที่', width: 120, cell: r => r.area ?? '—' },
                ]}
              />
            </Section>
          </>
        )}
      </Data>
    </>
  );
}

const INPUTS: { key: 'input_prior_actions' | 'input_changes' | 'input_objectives_status' | 'input_performance' | 'input_resources' | 'input_communications' | 'input_improvement_ops'; label: string }[] = [
  { key: 'input_prior_actions',     label: 'a) สถานะการดำเนินการจากการทบทวนครั้งก่อน' },
  { key: 'input_changes',           label: 'b) การเปลี่ยนแปลงของประเด็นภายใน/ภายนอก' },
  { key: 'input_objectives_status', label: 'c) ระดับที่บรรลุวัตถุประสงค์' },
  { key: 'input_performance',       label: 'd) สมรรถนะด้านสิ่งแวดล้อม' },
  { key: 'input_resources',         label: 'e) ความพอเพียงของทรัพยากร' },
  { key: 'input_communications',    label: 'f) การสื่อสารจากผู้มีส่วนได้ส่วนเสีย' },
  { key: 'input_improvement_ops',   label: 'g) โอกาสในการปรับปรุง' },
];

const OUTPUTS: { key: 'out_conclusion' | 'out_improvement_decisions' | 'out_change_decisions' | 'out_unmet_objective_actions' | 'out_integration_ops' | 'out_strategic_implications'; label: string }[] = [
  { key: 'out_conclusion',              label: 'ข้อสรุปความเหมาะสม เพียงพอ และประสิทธิผล' },
  { key: 'out_improvement_decisions',   label: 'การตัดสินใจเรื่องโอกาสปรับปรุง' },
  { key: 'out_change_decisions',        label: 'การตัดสินใจเรื่องการเปลี่ยนแปลงระบบ' },
  { key: 'out_unmet_objective_actions', label: 'การดำเนินการเมื่อไม่บรรลุวัตถุประสงค์' },
  { key: 'out_integration_ops',         label: 'โอกาสผนวกระบบเข้ากับกระบวนการธุรกิจ' },
  { key: 'out_strategic_implications',  label: 'นัยต่อทิศทางเชิงกลยุทธ์' },
];

export function ManagementReview(_p: PageProps) {
  return (
    <>
      <Why>
        ฉบับ 2026 แยกข้อ 9.3 ออกเป็น 9.3.1 ทั่วไป · 9.3.2 ข้อมูลนำเข้า · 9.3.3 ผลลัพธ์
        ข้อมูลนำเข้ามี 7 หัวข้อและผลลัพธ์มี 6 หัวข้อ ระบบตรวจให้ทีละหัวข้อว่ามีบันทึกจริงไหม
        เพราะรายงานการประชุมที่ครอบคลุมไม่ครบคือข้อบกพร่องที่พบบ่อยที่สุดในหมวดนี้
      </Why>
      <Data what="การทบทวนของฝ่ายบริหาร" load={() => listManagementReviews()}>
        {rows =>
          rows.length === 0 ? (
            <div className="empty">
              <h3>ยังไม่มีการทบทวนของฝ่ายบริหาร</h3>
              <p>ข้อ 9.3 บังคับให้ทบทวนตามช่วงเวลาที่วางแผนไว้ — การไม่เคยทบทวนเลยเป็นข้อบกพร่องหลัก</p>
            </div>
          ) : (
            <>
              {rows.map(r => {
                const missIn = INPUTS.filter(i => !r[i.key]);
                const missOut = OUTPUTS.filter(o => !r[o.key]);
                return (
                  <div className="card" key={r.id} style={{ marginBottom: 14 }}>
                    <div className="card-h">
                      <span className="card-t">{r.code} · {thDate(r.held_at)}</span>
                      <span className="card-c">ประธาน {r.chaired_by ?? '—'}</span>
                    </div>
                    <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                      <div>
                        <div className="fld">ข้อมูลนำเข้า · 9.3.2</div>
                        {INPUTS.map(i => (
                          <div key={i.key} style={{ fontSize: 12.5, marginTop: 4 }}>
                            {r[i.key] ? '✓' : '·'} {i.label}
                          </div>
                        ))}
                      </div>
                      <div>
                        <div className="fld">ผลลัพธ์ · 9.3.3</div>
                        {OUTPUTS.map(o => (
                          <div key={o.key} style={{ fontSize: 12.5, marginTop: 4 }}>
                            {r[o.key] ? '✓' : '·'} {o.label}
                          </div>
                        ))}
                      </div>
                    </div>
                    {(missIn.length > 0 || missOut.length > 0) && (
                      <div className="blocked" style={{ marginTop: 12 }}>
                        ยังขาด {missIn.length} หัวข้อนำเข้า และ {missOut.length} หัวข้อผลลัพธ์ —
                        ผู้ตรวจจะขอดูหลักฐานของหัวข้อที่ยังไม่มีบันทึก
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )
        }
      </Data>
    </>
  );
}
