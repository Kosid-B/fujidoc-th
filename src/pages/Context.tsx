import { listContextIssues, listParties, listPartyNeeds } from '../lib/registers';
import { Register } from '../components/Register';
import { Pill, thDate } from '../components/Pill';
import { Data, Section, Why } from './_shared';
import { ENV_CONDITION, ISSUE_DIRECTION } from '../lib/labels';
import type { PageProps } from './_shared';

export function ContextIssues(_p: PageProps) {
  return (
    <>
      <Why>
        ข้อ 4.1 ฉบับ 2026 ระบุชัดว่าต้องพิจารณา <b>สภาพแวดล้อมที่องค์กรได้รับผลกระทบ</b> ด้วย ไม่ใช่เฉพาะที่องค์กรไปกระทบ
        — รวมถึงการเปลี่ยนแปลงสภาพภูมิอากาศ ความหลากหลายทางชีวภาพ และระบบนิเวศ
        ประเด็นที่ไม่ได้ทำเครื่องหมายว่ากระทบผลลัพธ์ของระบบ จะไม่ถูกนำไปสร้างความเสี่ยงในข้อ 6.1
      </Why>
      <Data what="ประเด็นบริบท" load={() => listContextIssues()}>
        {rows => (
          <Register
            rows={rows}
            rowKey={r => r.id}
            empty="ยังไม่ได้บันทึกประเด็นบริบท"
            emptyHint="เริ่มจากประเด็นภายนอกที่บังคับให้เราต้องเปลี่ยนวิธีทำงาน เช่น กฎหมายใหม่ หรือข้อกำหนดของลูกค้า"
            cols={[
              { head: 'ทิศทาง', width: 90, cell: r => (
                <Pill tone={r.direction === 'external' ? 'info' : 'mute'}>
                  {ISSUE_DIRECTION[r.direction]}
                </Pill>
              ) },
              { head: 'ประเด็น', width: 220, cell: r => r.topic },
              { head: 'รายละเอียด', cell: r => r.description ?? '—' },
              { head: 'สภาพแวดล้อม', width: 175, cell: r =>
                r.is_env_condition && r.env_condition
                  ? <Pill tone="ok">{ENV_CONDITION[r.env_condition]}</Pill>
                  : '—' },
              { head: 'กระทบผลลัพธ์อย่างไร', cell: r =>
                r.affects_outcome ?? <Pill tone="mute">ไม่ได้ระบุว่ากระทบ</Pill> },
              { head: 'ทบทวนล่าสุด', width: 115, mono: true, cell: r => thDate(r.reviewed_at) },
            ]}
          />
        )}
      </Data>
    </>
  );
}

export function Parties(_p: PageProps) {
  return (
    <>
      <Why>
        ข้อ 4.2 ไม่ได้บังคับให้รับทุกความต้องการมาเป็นพันธะ แต่บังคับให้ <b>ตัดสินใจอย่างชัดเจน</b> ว่าอันไหนรับ
        อันที่รับแล้วจะกลายเป็นพันธะการปฏิบัติในข้อ 6.1.3 โดยอัตโนมัติ
      </Why>
      <Data
        what="ผู้มีส่วนได้ส่วนเสีย"
        load={async () => ({ parties: await listParties(), needs: await listPartyNeeds() })}
      >
        {({ parties, needs }) => (
          <>
            <Section title="ผู้มีส่วนได้ส่วนเสีย" clause="4.2 a)">
              <Register
                rows={parties}
                rowKey={r => r.id}
                empty="ยังไม่ได้ระบุผู้มีส่วนได้ส่วนเสีย"
                cols={[
                  { head: 'ชื่อ', width: 240, cell: r => r.name },
                  { head: 'ประเภท', width: 160, cell: r => r.category },
                  { head: 'เกี่ยวข้องอย่างไร', cell: r => r.relevance ?? '—' },
                  { head: 'ความต้องการที่บันทึก', width: 130, mono: true,
                    cell: r => needs.filter(n => n.party_id === r.id).length },
                ]}
              />
            </Section>

            <Section title="ความต้องการและความคาดหวัง" clause="4.2 b) · c)">
              <Register
                rows={needs}
                rowKey={r => r.id}
                empty="ยังไม่ได้บันทึกความต้องการ"
                emptyHint="ถ้าไม่มีรายการนี้เลย ผู้ตรวจจะถามว่าพันธะในข้อ 6.1.3 มาจากไหน"
                cols={[
                  { head: 'จาก', width: 200,
                    cell: r => parties.find(p => p.id === r.party_id)?.name ?? '—' },
                  { head: 'ความต้องการ', cell: r => r.need },
                  { head: 'รับเป็นพันธะ', width: 110, cell: r =>
                    r.becomes_obligation ? <Pill tone="ok">รับ</Pill> : <Pill tone="mute">ไม่รับ</Pill> },
                  { head: 'ผู้ตัดสิน', width: 140, cell: r => r.decided_by ?? '—' },
                  { head: 'เมื่อ', width: 110, mono: true, cell: r => thDate(r.decided_at) },
                ]}
              />
            </Section>
          </>
        )}
      </Data>
    </>
  );
}
