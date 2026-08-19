import { useState } from 'react';
import { bootstrapAdmin, supabase } from '../lib/emsApi';

/**
 * เข้าสู่ระบบได้แล้ว แต่ยังไม่ได้เป็นสมาชิก EMS
 *
 * จอนี้มีอยู่เพราะถ้าไม่มี ผู้ใช้จะเห็นทุกหน้าว่างเปล่าแล้วสรุปเองว่า "ระบบยังไม่มีข้อมูล"
 * ทั้งที่ความจริงคือ "ยังไม่ได้รับสิทธิ์" — เข้าใจผิดแบบนี้ทำให้แจ้งปัญหาผิดเรื่องและเสียเวลาไล่หา
 */
export function NotMember({ email }: { email: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const claim = async () => {
    setBusy(true);
    setErr(null);
    try {
      await bootstrapAdmin();
      window.location.reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  return (
    <div style={{ gridColumn: '1 / -1', display: 'grid', placeItems: 'center', minHeight: '100dvh', padding: 20 }}>
      <div className="card" style={{ maxWidth: 480 }}>
        <div className="card-h">
          <h1 className="card-t" style={{ fontSize: 16 }}>บัญชีนี้ยังไม่ได้เป็นสมาชิกระบบ</h1>
        </div>
        <p className="sub">
          เข้าสู่ระบบด้วย <b>{email}</b> สำเร็จแล้ว แต่ยังไม่ได้รับสิทธิ์เข้าถึงข้อมูลการจัดการสิ่งแวดล้อม
        </p>
        <p className="sub" style={{ marginTop: 10 }}>
          การเป็นสมาชิกต้องถูกมอบให้โดยผู้ดูแล ไม่ได้มาพร้อมการสมัคร — ติดต่อแผนก ISO เพื่อขอสิทธิ์
        </p>

        <div className="fx" style={{ marginTop: 16, borderLeftColor: 'var(--steel)' }}>
          <div className="fx-p">ถ้านี่คือการติดตั้งระบบครั้งแรก</div>
          <div className="fx-f">
            ตั้งตัวเองเป็นผู้ดูแลได้เมื่อระบบยังไม่มีสมาชิกเลย และอีเมลต้องอยู่ในโดเมนของบริษัท
            หลังจากมีผู้ดูแลคนแรกแล้ว การเพิ่มสมาชิกต้องผ่านผู้ดูแลเท่านั้น
          </div>
          <button className="go" style={{ marginTop: 12 }} disabled={busy} onClick={() => void claim()}>
            {busy ? 'กำลังตั้งค่า…' : 'ตั้งบัญชีนี้เป็นผู้ดูแลคนแรก'}
          </button>
        </div>

        {err && <div className="blocked" style={{ marginTop: 12 }}>{err}</div>}

        <button
          className="f"
          style={{ marginTop: 16 }}
          onClick={() => void supabase.auth.signOut()}
        >
          ออกจากระบบ
        </button>
      </div>
    </div>
  );
}
