import { getCheckSummary } from '../lib/emsApi';
import {
  getPeopleMap, listDiCoverage, listEmergencyEvents, listEmergencyScenarios,
  listExternalProviders, listOperationalControls, personName,
} from '../lib/registers';
import { Register } from '../components/Register';
import { Pill, thDate } from '../components/Pill';
import { Data, Section, Why } from './_shared';
import { CONTROL_MODE, DOC_STATUS, HIERARCHY, LIFECYCLE } from '../lib/labels';
import type { PageProps } from './_shared';

export function Controls(_p: PageProps) {
  return (
    <>
      <Why>
        ฉบับ 2026 เพิ่มหมายเหตุเรื่อง <b>ลำดับชั้นของการควบคุม</b> ไว้ในข้อ 8.1 —
        การกำจัดที่ต้นเหตุมีน้ำหนักกว่าการใส่อุปกรณ์ป้องกัน และการใส่อุปกรณ์มีน้ำหนักกว่าการเขียนวิธีปฏิบัติ
        คอลัมน์ “ลำดับชั้น” จึงไม่ใช่ป้ายกำกับเฉย ๆ แต่คือคำตอบว่าเราเลือกควบคุมที่ระดับไหนและทำไม
      </Why>
      <Data
        what="การควบคุมการปฏิบัติงาน"
        load={async () => ({ rows: await listOperationalControls(), people: await getPeopleMap() })}
      >
        {({ rows, people }) => (
          <Register
            rows={rows}
            rowKey={r => r.id}
            empty="ยังไม่ได้กำหนดการควบคุม"
            emptyHint="ลักษณะปัญหาที่มีนัยสำคัญทุกรายการควรมีการควบคุมอย่างน้อยหนึ่งอย่างผูกอยู่"
            cols={[
              { head: 'กระบวนการ', width: 190, cell: r => r.process_name },
              { head: 'แผนก', width: 80, cell: r => r.department ?? '—' },
              { head: 'เกณฑ์การปฏิบัติงาน', cell: r => r.operating_criteria ?? (
                <Pill tone="warn">ยังไม่กำหนดเกณฑ์</Pill>
              ) },
              { head: 'วิธีควบคุม', cell: r => r.control_method ?? '—' },
              { head: 'ลำดับชั้น', width: 165, cell: r => r.hierarchy
                  ? <Pill tone={HIERARCHY[r.hierarchy].rank <= 2 ? 'ok' : 'info'}>
                      {HIERARCHY[r.hierarchy].rank}. {HIERARCHY[r.hierarchy].label}
                    </Pill>
                  : <Pill tone="warn">ยังไม่ระบุ</Pill> },
              { head: 'ช่วงวัฏจักร', width: 130, cell: r => r.lifecycle_stage ? LIFECYCLE[r.lifecycle_stage] : '—' },
              { head: 'ผู้รับผิดชอบ', width: 150, cell: r => personName(people, r.responsible) },
            ]}
          />
        )}
      </Data>
    </>
  );
}

export function Documents(_p: PageProps) {
  return (
    <>
      <Why>
        ฉบับ 2026 เขียนคำว่า “ต้องมีเอกสารสารสนเทศพร้อมใช้” ไว้กระจายอยู่ 17 จุดทั่วมาตรฐาน
        ตารางล่างบอกว่าจุดไหนมีเอกสารผูกอยู่แล้ว และจุดไหนยังว่าง — จุดที่ว่างคือสิ่งที่ผู้ตรวจจะขอดูแล้วเราหยิบให้ไม่ได้
      </Why>
      <Data
        what="ทะเบียนเอกสาร"
        load={async () => ({ cov: await listDiCoverage(), sum: await getCheckSummary() })}
      >
        {({ cov, sum }) => (
          <>
            <Section title="ข้อกำหนดที่ต้องมีเอกสาร" clause="7.5 · ครบ 17 จุด">
              <Register
                rows={cov}
                rowKey={(r, i) => `${r.clause_no}-${i}`}
                empty="ไม่มีข้อมูลข้อกำหนด"
                cols={[
                  { head: 'ข้อ', width: 90, mono: true, cell: r => r.clause_no },
                  { head: 'หัวข้อ', width: 250, cell: r => r.title_th },
                  { head: 'ต้องมีเอกสารอะไร', cell: r => r.di_summary_th ?? '—' },
                  { head: 'สถานะ', width: 130, cell: r =>
                    r.has_linked_document
                      ? <Pill tone="ok">มีเอกสารผูกแล้ว</Pill>
                      : <Pill tone="stop">ยังไม่มี</Pill> },
                ]}
              />
            </Section>

            <Section title="ฉบับล่าสุดและผลตรวจ" clause="7.5.2 · 7.5.3">
              <Register
                rows={sum}
                rowKey={(r, i) => r.revision_id ?? String(i)}
                empty="ยังไม่มีเอกสารในระบบ"
                cols={[
                  { head: 'เลขที่', width: 130, mono: true, cell: r => r.document_no },
                  { head: 'ชื่อเอกสาร', cell: r => r.title_th },
                  { head: 'ฉบับ', width: 70, mono: true, cell: r => r.revision_label },
                  { head: 'สถานะ', width: 110, cell: r => r.status ? DOC_STATUS[r.status] : '—' },
                  { head: 'คะแนน', width: 80, mono: true, cell: r =>
                    `${Number(r.compliance_score ?? 0).toFixed(0)}%` },
                  { head: 'ต้องแก้ก่อนอนุมัติ', width: 140, mono: true, cell: r =>
                    Number(r.blocker ?? 0) > 0 ? <Pill tone="stop">{r.blocker}</Pill> : '—' },
                ]}
              />
            </Section>
          </>
        )}
      </Data>
    </>
  );
}

export function Emergency(_p: PageProps) {
  return (
    <>
      <Why>
        ข้อ 8.2 ไม่ได้จบที่การมีแผน — ต้อง <b>ทดสอบตามรอบ</b> และต้องทบทวนแผนหลังเกิดเหตุจริงหรือหลังซ้อม
        แผนที่เขียนไว้แล้วไม่เคยซ้อม คือสิ่งที่ผู้ตรวจจะจับได้เร็วที่สุดในหมวดนี้
      </Why>
      <Data
        what="แผนภาวะฉุกเฉิน"
        load={async () => ({
          sc: await listEmergencyScenarios(),
          ev: await listEmergencyEvents(),
          people: await getPeopleMap(),
        })}
      >
        {({ sc, ev, people }) => (
          <>
            <Section title="สถานการณ์ที่เตรียมไว้" clause="8.2">
              <Register
                rows={sc}
                rowKey={r => r.id}
                empty="ยังไม่มีสถานการณ์ฉุกเฉินในทะเบียน"
                emptyHint="สถานการณ์ควรมาจากลักษณะปัญหาที่ประเมินไว้ในสภาวะฉุกเฉิน ไม่ใช่คิดขึ้นใหม่แยกกัน"
                cols={[
                  { head: 'รหัส', width: 100, mono: true, cell: r => r.code },
                  { head: 'สถานการณ์', width: 220, cell: r => r.title },
                  { head: 'ผลกระทบที่อาจเกิด', cell: r => r.potential_impact ?? '—' },
                  { head: 'รอบทดสอบ', width: 110, mono: true, cell: r =>
                    r.test_frequency_months ? `${r.test_frequency_months} เดือน` : <Pill tone="warn">ยังไม่กำหนด</Pill> },
                  { head: 'ซ้อม/ทบทวนล่าสุด', width: 150, mono: true, cell: r => {
                    const last = ev.filter(e => e.scenario_id === r.id)[0];
                    return last ? thDate(last.occurred_at) : <Pill tone="stop">ยังไม่เคยซ้อม</Pill>;
                  } },
                  { head: 'ผู้รับผิดชอบ', width: 150, cell: r => personName(people, r.responsible) },
                ]}
              />
            </Section>

            <Section title="เหตุการณ์และการซ้อม" clause="8.2 · ต้องทบทวนแผนหลังเกิดเหตุ">
              <Register
                rows={ev}
                rowKey={r => r.id}
                empty="ยังไม่มีบันทึกการซ้อมหรือเหตุการณ์"
                cols={[
                  { head: 'เมื่อ', width: 120, mono: true, cell: r => thDate(r.occurred_at) },
                  { head: 'ชนิด', width: 100, cell: r =>
                    r.is_drill ? <Pill tone="info">ซ้อม</Pill> : <Pill tone="stop">เหตุจริง</Pill> },
                  { head: 'สถานการณ์', width: 200, cell: r =>
                    sc.find(s => s.id === r.scenario_id)?.title ?? '—' },
                  { head: 'ผล', cell: r => r.outcome ?? '—' },
                  { head: 'บทเรียน', cell: r => r.lessons ?? '—' },
                  { head: 'ปรับแผนแล้ว', width: 120, cell: r =>
                    r.plan_revised ? <Pill tone="ok">{thDate(r.revised_at)}</Pill> : <Pill tone="warn">ยังไม่ปรับ</Pill> },
                ]}
              />
            </Section>
          </>
        )}
      </Data>
    </>
  );
}

export function Providers(_p: PageProps) {
  return (
    <>
      <Why>
        ฉบับ 2026 เปลี่ยนคำจาก “outsourced” เป็น <b>“จัดหาจากภายนอก” (externally provided)</b> ซึ่งกว้างกว่าเดิม —
        ครอบคลุมทั้งผู้รับเหมา ผู้ขนส่งของเสีย และผู้ให้บริการที่กระทบสิ่งแวดล้อม
        ทุกรายต้องได้รับการสื่อสารข้อกำหนดของเรา และต้องถูกประเมิน ไม่ใช่แค่มีชื่ออยู่ในทะเบียน
      </Why>
      <Data what="ผู้ส่งมอบภายนอก" load={() => listExternalProviders()}>
        {rows => (
          <Register
            rows={rows}
            rowKey={r => r.id}
            empty="ยังไม่มีผู้ส่งมอบในทะเบียน"
            cols={[
              { head: 'ชื่อ', width: 220, cell: r => r.name },
              { head: 'ให้บริการอะไร', width: 200, cell: r => r.provided_what },
              { head: 'วิธีควบคุม', width: 140, cell: r => CONTROL_MODE[r.control_mode] },
              { head: 'ข้อกำหนดด้านสิ่งแวดล้อม', cell: r => r.env_requirements ?? (
                <Pill tone="warn">ยังไม่กำหนด</Pill>
              ) },
              { head: 'สื่อสารแล้ว', width: 120, mono: true, cell: r =>
                r.communicated_at ? thDate(r.communicated_at) : <Pill tone="stop">ยังไม่สื่อสาร</Pill> },
              { head: 'ประเมินล่าสุด', width: 130, mono: true, cell: r =>
                r.evaluated_at ? thDate(r.evaluated_at) : <Pill tone="warn">ยังไม่ประเมิน</Pill> },
              { head: 'ผลประเมิน', width: 150, cell: r => r.evaluation_result ?? '—' },
            ]}
          />
        )}
      </Data>
    </>
  );
}
