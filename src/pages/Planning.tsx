import { useState } from 'react';
import { listAspects, getDeptWithoutAspect } from '../lib/emsApi';
import {
  listIndicators, listLcaImpacts, listLcaStudies, listObjectives, listRisks,
} from '../lib/registers';
import { Register, FilterBar } from '../components/Register';
import { Pill, thDate } from '../components/Pill';
import { Data, Section, Why } from './_shared';
import { CONDITION, CONTROL_MODE, LIFECYCLE, RISK_KIND, SIGNIFICANCE } from '../lib/labels';
import type { PageProps } from './_shared';

export function Aspects(_p: PageProps) {
  const [dept, setDept] = useState<string | null>(null);
  return (
    <>
      <Why>
        ข้อ 6.1.2 บังคับให้พิจารณา <b>ตลอดวัฏจักรชีวิต</b> ไม่ใช่เฉพาะขั้นตอนที่เกิดในโรงงาน
        และต้องรวมสภาวะผิดปกติกับสถานการณ์ฉุกเฉินที่คาดการณ์ได้ ไม่ใช่เฉพาะการทำงานปกติ
        ลักษณะปัญหาที่ประเมินว่ามีนัยสำคัญต้องถูกสื่อสารให้ผู้เกี่ยวข้องรู้ ไม่ใช่เก็บไว้ในแฟ้ม
      </Why>
      <Data
        what="ทะเบียนลักษณะปัญหา"
        load={async () => ({ all: await listAspects(), gaps: await getDeptWithoutAspect() })}
      >
        {({ all, gaps }) => {
          const depts = [...new Set(all.map(a => a.department).filter(Boolean))] as string[];
          const rows = dept ? all.filter(a => a.department === dept) : all;
          return (
            <>
              {gaps.length > 0 && (
                <div className="blocked" style={{ marginBottom: 14 }}>
                  ยังไม่ครอบคลุมทุกแผนกผลิต — ขาด {gaps.map(g => g.code).join(' · ')}
                </div>
              )}
              {depts.length > 1 && (
                <div style={{ margin: '0 -22px 14px' }}>
                  <FilterBar
                    label="แผนก"
                    value={dept}
                    onChange={setDept}
                    options={[{ value: null, label: 'ทุกแผนก' }, ...depts.map(d => ({ value: d, label: d }))]}
                    tally={`${rows.length} จาก ${all.length} รายการ`}
                  />
                </div>
              )}
              <Register
                rows={rows}
                rowKey={r => r.id}
                empty="ยังไม่มีลักษณะปัญหาในทะเบียน"
                emptyHint="เริ่มจากกิจกรรมที่ใช้น้ำ ใช้สารเคมี หรือเกิดของเสีย แล้วระบุว่ากระทบสิ่งแวดล้อมอย่างไร"
                cols={[
                  { head: 'รหัส', width: 100, mono: true, cell: r => r.code },
                  { head: 'แผนก', width: 80, cell: r => r.department ?? '—' },
                  { head: 'กิจกรรม', width: 180, cell: r => r.activity },
                  { head: 'ลักษณะปัญหา', cell: r => r.aspect },
                  { head: 'ผลกระทบ', cell: r => r.impact },
                  { head: 'ช่วงวัฏจักร', width: 130, cell: r => LIFECYCLE[r.lifecycle_stage] },
                  { head: 'สภาวะ', width: 100, cell: r => (
                    <Pill tone={CONDITION[r.condition].tone}>{CONDITION[r.condition].label}</Pill>
                  ) },
                  { head: 'การควบคุม', width: 120, cell: r => CONTROL_MODE[r.control_mode] },
                  { head: 'นัยสำคัญ', width: 120, cell: r => (
                    <Pill tone={SIGNIFICANCE[r.significance].tone}>{SIGNIFICANCE[r.significance].label}</Pill>
                  ) },
                  { head: 'สื่อสารแล้ว', width: 125, mono: true, cell: r =>
                    r.significance === 'significant' && !r.communicated_at
                      ? <Pill tone="warn">ยังไม่สื่อสาร</Pill>
                      : thDate(r.communicated_at) },
                ]}
              />
            </>
          );
        }}
      </Data>
    </>
  );
}

export function Risks(_p: PageProps) {
  return (
    <>
      <Why>
        ข้อ 6.1.4 (ฉบับ 2026 แยกออกมาเป็นข้อของตัวเอง) — ความเสี่ยงและโอกาสต้องมี <b>ที่มา</b> เสมอ
        คือมาจากประเด็นบริบท ความต้องการของผู้มีส่วนได้ส่วนเสีย ลักษณะปัญหา หรือพันธะการปฏิบัติ
        ฐานข้อมูลบังคับเงื่อนไขนี้ไว้ จึงบันทึกความเสี่ยงลอย ๆ ที่ไม่รู้ว่ามาจากไหนไม่ได้
      </Why>
      <Data what="ความเสี่ยงและโอกาส" load={() => listRisks()}>
        {rows => (
          <Register
            rows={rows}
            rowKey={r => r.id}
            empty="ยังไม่มีความเสี่ยงหรือโอกาสในทะเบียน"
            cols={[
              { head: 'ประเภท', width: 110, cell: r =>
                <Pill tone={RISK_KIND[r.kind].tone}>{RISK_KIND[r.kind].label}</Pill> },
              { head: 'เรื่อง', width: 260, cell: r => r.title },
              { head: 'รายละเอียด', cell: r => r.description ?? '—' },
              { head: 'โอกาสเกิด', width: 90, mono: true, cell: r => r.likelihood ?? '—' },
              { head: 'ความรุนแรง', width: 95, mono: true, cell: r => r.severity ?? '—' },
              { head: 'ระดับ', width: 80, mono: true, cell: r => r.level ?? '—' },
              { head: 'ต้องลงมือ', width: 100, cell: r =>
                r.needs_action ? <Pill tone="stop">ต้องมีแผน</Pill> : <Pill tone="mute">เฝ้าดู</Pill> },
            ]}
          />
        )}
      </Data>
    </>
  );
}

export function Objectives(_p: PageProps) {
  return (
    <>
      <Why>
        ข้อ 6.2 บังคับว่าวัตถุประสงค์ต้อง <b>วัดผลได้ถ้าทำได้จริง</b> และต้องถูกเฝ้าติดตาม
        ฉบับ 2026 เพิ่มนิยามคำว่า “ตัวชี้วัด” เข้ามาโดยเฉพาะ — ตัวชี้วัดทุกตัวในระบบนี้ต้องบอกได้ว่า
        มาจากความเสี่ยงหรือคุณค่าอะไร ไม่ใช่ KPI ที่ตั้งขึ้นมาลอย ๆ ให้ดูดี
      </Why>
      <Data
        what="วัตถุประสงค์"
        load={async () => ({ objs: await listObjectives(), inds: await listIndicators() })}
      >
        {({ objs, inds }) => (
          <>
            <Section title="วัตถุประสงค์ด้านสิ่งแวดล้อม" clause="6.2.1">
              <Register
                rows={objs}
                rowKey={r => r.id}
                empty="ยังไม่ได้ตั้งวัตถุประสงค์"
                cols={[
                  { head: 'รหัส', width: 100, mono: true, cell: r => r.code },
                  { head: 'วัตถุประสงค์', cell: r => r.title },
                  { head: 'แผนก', width: 80, cell: r => r.department ?? '—' },
                  { head: 'ฐาน', width: 80, mono: true, cell: r => r.baseline ?? '—' },
                  { head: 'เป้า', width: 80, mono: true, cell: r => r.target ?? '—' },
                  { head: 'หน่วย', width: 80, cell: r => r.unit ?? '—' },
                  { head: 'วัดผลได้', width: 100, cell: r =>
                    r.is_measurable ? <Pill tone="ok">วัดได้</Pill> : <Pill tone="warn">ยังวัดไม่ได้</Pill> },
                  { head: 'เฝ้าติดตาม', width: 100, cell: r =>
                    r.monitored ? <Pill tone="ok">มี</Pill> : <Pill tone="stop">ยังไม่มี</Pill> },
                ]}
              />
            </Section>

            <Section title="ตัวชี้วัด" clause="3.4.7 · นิยามใหม่ในฉบับ 2026">
              <Register
                rows={inds}
                rowKey={r => r.id}
                empty="ยังไม่มีตัวชี้วัด"
                emptyHint="ระบบตั้งใจไม่เติมตัวชี้วัดสำเร็จรูปให้ เพราะตัวชี้วัดที่ลอกมาตอบผู้ตรวจไม่ได้ว่าทำไมถึงวัดตัวนี้"
                cols={[
                  { head: 'รหัส', width: 100, mono: true, cell: r => r.code },
                  { head: 'ชื่อ', width: 220, cell: r => r.name_th },
                  { head: 'หน่วย', width: 90, cell: r => r.unit ?? '—' },
                  { head: 'สูตร', cell: r => r.formula ?? '—' },
                  { head: 'แหล่งข้อมูล', width: 160, cell: r => r.data_source },
                  { head: 'มาจากอะไร', width: 230, cell: r => r.why_from },
                ]}
              />
            </Section>
          </>
        )}
      </Data>
    </>
  );
}

export function Lca(_p: PageProps) {
  return (
    <>
      <Why>
        มุมมองวัฏจักรชีวิตไม่ได้บังคับให้ทำ LCA เต็มรูปแบบ แต่ถ้าทำ ตัวเลขทุกตัวต้องบอกได้ว่ามาจากไหน
        ฐานข้อมูลจึงบังคับให้ทุกแถวระบุแหล่งข้อมูล และแยกให้ชัดว่าค่าไหนคือค่าประมาณ
      </Why>
      <Data
        what="การประเมินวัฏจักรชีวิต"
        load={async () => ({ studies: await listLcaStudies(), impacts: await listLcaImpacts() })}
      >
        {({ studies, impacts }) => (
          <>
            <Section title="การศึกษา" clause="ขอบเขตและหน่วยหน้าที่">
              <Register
                rows={studies}
                rowKey={r => r.id}
                empty="ยังไม่มีการศึกษาวัฏจักรชีวิต"
                cols={[
                  { head: 'รหัส', width: 100, mono: true, cell: r => r.code },
                  { head: 'ผลิตภัณฑ์', width: 200, cell: r => r.product },
                  { head: 'หน่วยหน้าที่', width: 170, cell: r => r.functional_unit },
                  { head: 'ขอบเขต', cell: r => r.scope_note ?? '—' },
                ]}
              />
            </Section>

            <Section title="ผลกระทบรายช่วง" clause="ทุกค่าต้องมีแหล่งข้อมูล">
              <Register
                rows={impacts}
                rowKey={r => r.id}
                empty="ยังไม่มีข้อมูลผลกระทบ"
                cols={[
                  { head: 'ช่วง', width: 150, cell: r => LIFECYCLE[r.stage] },
                  { head: 'ตัวชี้วัด', width: 180, cell: r => r.indicator },
                  { head: 'ค่า', width: 110, mono: true, cell: r => r.value ?? '—' },
                  { head: 'หน่วย', width: 90, cell: r => r.unit ?? '—' },
                  { head: 'แหล่งข้อมูล', cell: r => r.data_source },
                  { head: 'ชนิดค่า', width: 110, cell: r =>
                    r.is_estimate ? <Pill tone="warn">ค่าประมาณ</Pill> : <Pill tone="ok">วัดจริง</Pill> },
                ]}
              />
            </Section>
          </>
        )}
      </Data>
    </>
  );
}
