import { listDepartmentTree, listProcesses } from '../lib/registers';
import { getDeptWithoutAspect } from '../lib/emsApi';
import { Register } from '../components/Register';
import { Pill } from '../components/Pill';
import { Data, Section, Why } from './_shared';
import { ORG_LINE } from '../lib/labels';
import type { PageProps } from './_shared';

export function Departments(_p: PageProps) {
  return (
    <>
      <Why>
        โครงสร้างนี้มาจากผังองค์กร FM-HR-019 และใช้เป็น <b>ขอบเขต</b> ของทะเบียนลักษณะปัญหา —
        แผนกผลิตที่ยังไม่มีลักษณะปัญหาแม้แต่รายการเดียว แปลว่าข้อ 6.1.2 ยังครอบคลุมไม่ครบ
        (ระบบไม่เก็บชื่อพนักงานรายบุคคลไว้ในผังนี้)
      </Why>
      <Data
        what="โครงสร้างแผนก"
        load={async () => ({ tree: await listDepartmentTree(), gaps: await getDeptWithoutAspect() })}
      >
        {({ tree, gaps }) => {
          const gapCodes = new Set(gaps.map(g => g.code));
          return (
            <>
              {gaps.length > 0 && (
                <div className="blocked" style={{ marginBottom: 14 }}>
                  แผนกผลิต {gaps.length} แผนกยังไม่มีลักษณะปัญหาสิ่งแวดล้อม — ข้อ 6.1.2 ยังไม่ครอบคลุมทั้งขอบเขต
                </div>
              )}
              <Register
                rows={tree}
                rowKey={r => r.id ?? ''}
                empty="ยังไม่มีข้อมูลแผนก"
                cols={[
                  { head: 'รหัส', width: 90, mono: true, cell: r => (
                    <span style={{ paddingLeft: (Number(r.depth ?? 0)) * 12 }}>{r.code}</span>
                  ) },
                  { head: 'ชื่อแผนก (ไทย)', cell: r => r.name_th },
                  { head: 'ชื่อแผนก (อังกฤษ)', cell: r => r.name_en ?? '—' },
                  { head: 'สายงาน', width: 140, cell: r => r.org_line ? ORG_LINE[r.org_line] : '—' },
                  { head: 'ผลิต', width: 80, cell: r => r.is_production ? <Pill tone="info">ผลิต</Pill> : '—' },
                  { head: '6.1.2', width: 130, cell: r =>
                    r.is_production
                      ? (gapCodes.has(r.code ?? '')
                          ? <Pill tone="stop">ยังไม่ประเมิน</Pill>
                          : <Pill tone="ok">ประเมินแล้ว</Pill>)
                      : '—' },
                ]}
              />
            </>
          );
        }}
      </Data>
    </>
  );
}

export function Processes(_p: PageProps) {
  return (
    <>
      <Why>
        กระบวนการที่ประกาศไว้ที่นี่คือสิ่งที่ผู้ตรวจจะใช้เดินตามรอย — ถ้ามีกระบวนการที่ทำจริงแต่ไม่มีในทะเบียน
        เอกสารของกระบวนการนั้นจะไม่มีเจ้าของและไม่มีรอบทบทวน
      </Why>
      <Section title="ทะเบียนกระบวนการ" clause="4.4">
        <Data what="กระบวนการ" load={() => listProcesses()}>
          {rows => (
            <Register
              rows={rows}
              rowKey={r => r.id}
              empty="ยังไม่มีกระบวนการในทะเบียน"
              cols={[
                { head: 'รหัส', width: 100, mono: true, cell: r => r.code },
                { head: 'ชื่อกระบวนการ', cell: r => r.name_th ?? r.name_en ?? '—' },
                { head: 'ใช้งาน', width: 90, cell: r => r.is_active ? <Pill tone="ok">ใช้อยู่</Pill> : <Pill tone="mute">ยกเลิก</Pill> },
              ]}
            />
          )}
        </Data>
      </Section>
    </>
  );
}
