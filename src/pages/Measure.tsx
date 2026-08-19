import {
  getPeopleMap, listEquipment, listIndicators, listMonitoringPlans, listMonitoringResults, personName,
} from '../lib/registers';
import { Register } from '../components/Register';
import { Pill, thDate, daysTone } from '../components/Pill';
import { Data, Section, Why } from './_shared';
import type { PageProps } from './_shared';

const daysUntil = (d: string | null) =>
  d === null ? null : Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);

export function Monitoring(_p: PageProps) {
  return (
    <>
      <Why>
        ข้อ 9.1.1 บังคับให้ระบุ 4 อย่างล่วงหน้า — วัดอะไร วัดด้วยวิธีไหน เกณฑ์ตัดสินคืออะไร และจะวิเคราะห์ผลเมื่อไร
        การวัดโดยไม่มีเกณฑ์ไว้ก่อน ทำให้ตอบไม่ได้ว่าผลที่ได้ “ผ่าน” หรือ “ไม่ผ่าน”
      </Why>
      <Data
        what="แผนและผลตรวจวัด"
        load={async () => ({
          plans: await listMonitoringPlans(),
          results: await listMonitoringResults(),
          inds: await listIndicators(),
          people: await getPeopleMap(),
        })}
      >
        {({ plans, results, inds, people }) => (
          <>
            <Section title="แผนการเฝ้าติดตาม" clause="9.1.1">
              <Register
                rows={plans}
                rowKey={r => r.id}
                empty="ยังไม่มีแผนการเฝ้าติดตาม"
                cols={[
                  { head: 'วัดอะไร', width: 200, cell: r => r.what },
                  { head: 'วิธี', width: 170, cell: r => r.method ?? <Pill tone="warn">ยังไม่ระบุ</Pill> },
                  { head: 'เกณฑ์', width: 170, cell: r => r.criteria ?? <Pill tone="warn">ยังไม่มีเกณฑ์</Pill> },
                  { head: 'ตัวชี้วัด', width: 160, cell: r =>
                    inds.find(i => i.id === r.indicator_id)?.name_th ?? '—' },
                  { head: 'ความถี่', width: 110, cell: r => r.frequency ?? '—' },
                  { head: 'วิเคราะห์เมื่อ', width: 130, cell: r => r.analysis_when ?? '—' },
                  { head: 'ผู้รับผิดชอบ', width: 150, cell: r => personName(people, r.responsible) },
                ]}
              />
            </Section>

            <Section title="ผลตรวจวัดล่าสุด" clause="แสดง 200 รายการล่าสุด">
              <Register
                rows={results}
                rowKey={r => r.id}
                empty="ยังไม่มีผลตรวจวัด"
                cols={[
                  { head: 'เมื่อ', width: 130, mono: true, cell: r => thDate(r.measured_at) },
                  { head: 'รายการ', width: 220, cell: r =>
                    plans.find(p => p.id === r.plan_id)?.what ?? '—' },
                  { head: 'ค่า', width: 110, mono: true, cell: r => r.value ?? r.text_value ?? '—' },
                  { head: 'ผ่านเกณฑ์', width: 110, cell: r =>
                    r.meets_criteria === null ? <Pill tone="mute">ยังไม่ตัดสิน</Pill>
                    : r.meets_criteria ? <Pill tone="ok">ผ่าน</Pill> : <Pill tone="stop">ไม่ผ่าน</Pill> },
                  { head: 'การวิเคราะห์', cell: r => r.analysis ?? '—' },
                ]}
              />
            </Section>
          </>
        )}
      </Data>
    </>
  );
}

export function Calibration(_p: PageProps) {
  return (
    <>
      <Why>
        เครื่องมือที่เลยกำหนดสอบเทียบทำให้ผลวัดทั้งชุดใช้อ้างอิงไม่ได้ — และถ้าผลวัดนั้นถูกใช้ยืนยัน
        การปฏิบัติตามกฎหมายในข้อ 9.1.2 ปัญหาจะลามไปทั้งสาย ไม่ได้จบที่เครื่องมือตัวเดียว
      </Why>
      <Data what="เครื่องมือวัด" load={() => listEquipment()}>
        {rows => (
          <Register
            rows={rows}
            rowKey={r => r.id}
            empty="ยังไม่มีเครื่องมือวัดในทะเบียน"
            cols={[
              { head: 'รหัส', width: 110, mono: true, cell: r => r.code },
              { head: 'เครื่องมือ', width: 220, cell: r => r.name },
              { head: 'ตำแหน่งติดตั้ง', width: 160, cell: r => r.location ?? '—' },
              { head: 'สอบเทียบล่าสุด', width: 130, mono: true, cell: r => thDate(r.calibrated_at) },
              { head: 'ครบกำหนด', width: 150, mono: true, cell: r => {
                const d = daysUntil(r.calibration_due);
                return (
                  <Pill tone={daysTone(d)}>
                    {r.calibration_due
                      ? (d !== null && d < 0 ? `เลย ${-d} วัน` : thDate(r.calibration_due))
                      : 'ยังไม่กำหนด'}
                  </Pill>
                );
              } },
              { head: 'ใบรับรอง', width: 150, mono: true, cell: r => r.certificate_no ?? (
                <Pill tone="warn">ยังไม่มีเลขที่</Pill>
              ) },
            ]}
          />
        )}
      </Data>
    </>
  );
}
