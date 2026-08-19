import { getDashboard, getDueSoon, getGapAlerts } from '../lib/emsApi';
import { Register } from '../components/Register';
import { Pill, thDate, daysTone } from '../components/Pill';
import { Data, Section } from './_shared';
import { isPageKey, type PageKey } from '../nav';
import type { PageProps } from './_shared';

export default function Dashboard({ onGo }: PageProps) {
  return (
    <>
      <Section title="ความคืบหน้าตามข้อกำหนด" clause="คำนวณสดจากข้อมูลจริง ไม่ใช่การติ๊กเอง">
        <Data what="ความคืบหน้า" load={() => getDashboard()}>
          {rows => (
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(232px,1fr))' }}>
              {rows.map(r => {
                const pct = Number(r.ok_percent ?? 0);
                const tone = r.tone === 'stop' ? 'is-stop' : r.tone === 'warn' ? 'is-warn' : 'is-ok';
                const page = r.page ?? '';
                return (
                  <button
                    key={r.module_key}
                    className="card"
                    style={{ textAlign: 'left', cursor: isPageKey(page) ? 'pointer' : 'default' }}
                    onClick={() => { if (isPageKey(page)) onGo(page as PageKey); }}
                  >
                    <div className="card-h">
                      <span className="card-t">{r.title_th}</span>
                      <span className="card-c mono">{r.clause_no}</span>
                    </div>
                    <div className="big mono">{r.total ?? 0}</div>
                    <div className="sub">
                      {Number(r.attention ?? 0) > 0
                        ? `${r.attention} ${r.attention_label ?? 'ต้องดำเนินการ'}`
                        : 'ไม่มีรายการค้าง'}
                    </div>
                    <div className={`meter ${tone}`}><i style={{ width: `${pct}%` }} /></div>
                  </button>
                );
              })}
            </div>
          )}
        </Data>
      </Section>

      <Section title="ช่องว่างที่ผู้ตรวจจะเจอ" clause="เทียบข้อกำหนดกับข้อมูลที่มีจริง">
        <Data what="ช่องว่าง" load={() => getGapAlerts()}>
          {rows => (
            <Register
              rows={rows}
              rowKey={(r, i) => `${r.clause_no}-${i}`}
              empty="ไม่พบช่องว่าง"
              emptyHint="ทุกข้อกำหนดที่ระบบตรวจได้อัตโนมัติมีข้อมูลรองรับครบแล้ว"
              cols={[
                { head: 'ข้อ', mono: true, width: 90, cell: r => r.clause_no },
                { head: 'สิ่งที่ยังขาด', cell: r => r.issue },
              ]}
            />
          )}
        </Data>
      </Section>

      <Section title="ครบกำหนดภายใน 60 วัน" clause="รวมทุกโมดูลที่มีวันกำหนด">
        <Data what="กำหนดเวลา" load={() => getDueSoon(60)}>
          {rows => (
            <Register
              rows={rows}
              rowKey={(r, i) => `${r.kind}-${r.ref_code}-${i}`}
              empty="ไม่มีรายการครบกำหนดใน 60 วัน"
              cols={[
                { head: 'เหลือ', mono: true, width: 92, cell: r => (
                  <Pill tone={daysTone(r.days_left)}>
                    {r.days_left === null ? '—' : r.days_left < 0 ? `เลย ${-r.days_left} วัน` : `${r.days_left} วัน`}
                  </Pill>
                ) },
                { head: 'ประเภท', width: 150, cell: r => r.kind },
                { head: 'รหัส', mono: true, width: 120, cell: r => r.ref_code },
                { head: 'เรื่อง', cell: r => r.title },
                { head: 'แผนก', width: 90, cell: r => r.department ?? '—' },
                { head: 'กำหนด', mono: true, width: 110, cell: r => thDate(r.due_date) },
              ]}
            />
          )}
        </Data>
      </Section>
    </>
  );
}
