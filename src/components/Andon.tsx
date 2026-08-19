import type { Database } from '../lib/database.types';

type Row = Database['public']['Views']['ems_andon']['Row'];

/**
 * แถบสัญญาณ — เอาแนวคิดอันดงของสายการผลิตมาใช้กับระบบเอกสาร
 * หลักคือ "ปัญหาต้องมองเห็นได้โดยไม่ต้องเปิดหา" จึงติดไว้ทุกหน้า ไม่ใช่เฉพาะหน้าภาพรวม
 * ตัวเลขทุกตัวมาจาก view ems_andon ที่ฐานคำนวณให้ หน้าจอไม่คำนวณเองเพื่อไม่ให้ตัวเลขต่างกันระหว่างหน้า
 */
const LAMPS: { key: keyof Row; label: string; stopAbove?: number; warnAbove?: number }[] = [
  { key: 'nc_late',       label: 'เรื่องค้างเกินกำหนด',      stopAbove: 0 },
  { key: 'doc_blockers',  label: 'เอกสารติดข้อบกพร่อง',      stopAbove: 0 },
  { key: 'overdue_total', label: 'เลยกำหนดทั้งระบบ',         stopAbove: 0 },
  { key: 'gap_alerts',    label: 'ช่องว่างที่ผู้ตรวจจะเจอ',   stopAbove: 0 },
  { key: 'dept_no_aspect',label: 'แผนกผลิตที่ยังไม่ประเมิน', warnAbove: 0 },
  { key: 'nc_open',       label: 'เรื่องที่ยังไม่ปิด',         warnAbove: 0 },
  { key: 'ca_unverified', label: 'รอพิสูจน์ว่าแก้ได้ผล',      warnAbove: 0 },
  { key: 'aspect_pending',label: 'ลักษณะปัญหารอสื่อสาร',     warnAbove: 0 },
  { key: 'due_30d',       label: 'ครบกำหนดใน 30 วัน',        warnAbove: 0 },
];

export function Andon({ row }: { row: Row }) {
  return (
    <div className="andon" role="group" aria-label="สัญญาณสถานะระบบ">
      {LAMPS.map(l => {
        const n = Number(row[l.key] ?? 0);
        const tone =
          l.stopAbove !== undefined && n > l.stopAbove ? 'is-stop'
          : l.warnAbove !== undefined && n > l.warnAbove ? 'is-warn'
          : 'is-ok';
        return (
          <div className={`lamp ${tone}`} key={String(l.key)}>
            <span className="bulb" aria-hidden="true" />
            <span>
              <span className="lamp-n mono">{n}</span>
              <span className="lamp-l">{l.label}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
