import { useState } from 'react';
import { getDemoStatus, purgeDemoData } from '../lib/registers';
import { useQuery } from '../lib/useQuery';
import { thDate } from './Pill';

/**
 * แถบเตือนว่าตัวเลขบนหน้าจอยังเป็นข้อมูลสาธิต
 *
 * ในระบบ ISO ข้อมูลคือ "หลักฐาน" — ถ้าข้อมูลที่แต่งขึ้นเพื่อดูหน้าตาระบบ
 * ปนกับของจริงจนแยกไม่ออก ผู้ตรวจอาจหยิบไปใช้เป็นหลักฐาน ซึ่งร้ายแรงกว่าไม่มีข้อมูลเลย
 * แถบนี้จึงติดอยู่ทุกหน้าและปิดไม่ได้ ตราบใดที่ยังมีข้อมูลสาธิตค้างอยู่ในฐาน
 */
export function DemoBanner({ isAdmin, onPurged }: { isAdmin: boolean; onPurged: () => void }) {
  const q = useQuery(() => getDemoStatus(), []);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!q.data?.is_active) return null;

  const purge = async () => {
    if (!window.confirm('ลบข้อมูลสาธิตทั้งหมดออกจากระบบ? ข้อมูลที่บันทึกเองภายหลังจะไม่ถูกแตะต้อง')) return;
    setBusy(true);
    setErr(null);
    try {
      await purgeDemoData();
      q.reload();
      onPurged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="demo-bar" role="status">
      <span className="demo-tag">ข้อมูลสาธิต</span>
      <span className="demo-text">
        ตัวเลขและรายการที่เห็นเป็นข้อมูลตัวอย่าง {q.data.rows_seeded} รายการ
        ที่โหลดไว้เมื่อ {thDate(q.data.seeded_at)} — <b>ยังไม่ใช่บันทึกจริงของโรงงาน</b> ใช้อ้างอิงกับผู้ตรวจไม่ได้
      </span>
      {isAdmin && (
        <button className="f" disabled={busy} onClick={() => void purge()}>
          {busy ? 'กำลังลบ…' : 'ลบข้อมูลสาธิตออก'}
        </button>
      )}
      {err && <span className="demo-err">{err}</span>}
    </div>
  );
}
