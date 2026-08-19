import { useState } from 'react';
import { listLegalCategories, listObligations } from '../lib/emsApi';
import { getPeopleMap, listComplianceEvaluations, personName } from '../lib/registers';
import { Register, FilterBar } from '../components/Register';
import { Pill, thDate, daysTone } from '../components/Pill';
import { Data, Section, Why } from './_shared';
import { OBLIGATION_TYPE } from '../lib/labels';
import type { PageProps } from './_shared';

const daysUntil = (d: string | null) =>
  d === null ? null : Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);

export default function Legal(_p: PageProps) {
  const [cat, setCat] = useState<string | null>(null);
  return (
    <>
      <Why>
        ทะเบียนนี้แบ่ง 11 หมวดตามโครงที่ใช้อยู่จริงในงานที่ปรึกษา — น้ำ อากาศ ของเสีย สารเคมี ฯลฯ
        ข้อ 9.1.2 บังคับให้ <b>ประเมินการปฏิบัติตาม</b> เป็นรอบ ไม่ใช่แค่มีรายการกฎหมายไว้เฉย ๆ
        รายการที่เลยกำหนดทบทวนจะถูกนับเป็นช่องว่างที่ผู้ตรวจจะเจอทันที
      </Why>
      <Data
        what="ทะเบียนพันธะ"
        load={async () => ({
          cats: await listLegalCategories(),
          obs: await listObligations(),
          evals: await listComplianceEvaluations(),
          people: await getPeopleMap(),
        })}
      >
        {({ cats, obs, evals, people }) => {
          const rows = cat ? obs.filter(o => o.category_code === cat) : obs;
          const lastEval = (id: string) => evals.find(e => e.obligation_id === id) ?? null;
          return (
            <>
              <div style={{ margin: '0 -22px 14px' }}>
                <FilterBar
                  label="หมวด"
                  value={cat}
                  onChange={setCat}
                  options={[
                    { value: null, label: `ทุกหมวด (${obs.length})` },
                    ...cats.map(c => ({
                      value: c.code,
                      label: `${c.name_th} (${obs.filter(o => o.category_code === c.code).length})`,
                    })),
                  ]}
                  tally={`แสดง ${rows.length} รายการ`}
                />
              </div>

              <Register
                rows={rows}
                rowKey={r => r.id}
                empty="ยังไม่มีพันธะในหมวดนี้"
                emptyHint="พันธะไม่ได้มีแค่กฎหมาย — ข้อกำหนดของลูกค้าและข้อตกลงที่องค์กรสมัครใจรับก็นับด้วย"
                cols={[
                  { head: 'รหัส', width: 110, mono: true, cell: r => r.code },
                  { head: 'หมวด', width: 90, cell: r =>
                    cats.find(c => c.code === r.category_code)?.name_th ?? r.category_code ?? '—' },
                  { head: 'เรื่อง', cell: r => r.title },
                  { head: 'ชนิด', width: 110, cell: r => OBLIGATION_TYPE[r.type] },
                  { head: 'แหล่งที่มา', width: 190, cell: r => r.source ?? '—' },
                  { head: 'ใช้กับเราอย่างไร', width: 240, cell: r => r.how_it_applies ?? (
                    <Pill tone="warn">ยังไม่ระบุ</Pill>
                  ) },
                  { head: 'ผู้รับผิดชอบ', width: 150, cell: r => personName(people, r.responsible) },
                  { head: 'ประเมินล่าสุด', width: 140, cell: r => {
                    const e = lastEval(r.id);
                    if (!e) return <Pill tone="stop">ยังไม่เคยประเมิน</Pill>;
                    return e.is_compliant
                      ? <Pill tone="ok">ปฏิบัติตาม · {thDate(e.evaluated_at)}</Pill>
                      : <Pill tone="stop">ไม่เป็นไปตาม</Pill>;
                  } },
                  { head: 'ทบทวนถัดไป', width: 130, mono: true, cell: r => {
                    const d = daysUntil(r.next_review);
                    return <Pill tone={daysTone(d)}>{thDate(r.next_review)}</Pill>;
                  } },
                  { head: 'มีการแก้ไข', width: 110, cell: r =>
                    r.pending_update ? <Pill tone="warn">รอปรับตาม</Pill> : '—' },
                ]}
              />

              <Section title="ประวัติการประเมินการปฏิบัติตาม" clause="9.1.2">
                <Register
                  rows={evals.slice(0, 50)}
                  rowKey={r => r.id}
                  empty="ยังไม่มีการประเมิน"
                  cols={[
                    { head: 'เมื่อ', width: 120, mono: true, cell: r => thDate(r.evaluated_at) },
                    { head: 'พันธะ', width: 240, cell: r =>
                      obs.find(o => o.id === r.obligation_id)?.title ?? '—' },
                    { head: 'ผล', width: 110, cell: r =>
                      r.is_compliant ? <Pill tone="ok">เป็นไปตาม</Pill> : <Pill tone="stop">ไม่เป็นไปตาม</Pill> },
                    { head: 'หลักฐาน', cell: r => r.evidence ?? '—' },
                    { head: 'ช่องว่าง', cell: r => r.gap ?? '—' },
                    { head: 'ผู้ประเมิน', width: 150, cell: r => personName(people, r.evaluated_by) },
                  ]}
                />
              </Section>
            </>
          );
        }}
      </Data>
    </>
  );
}
