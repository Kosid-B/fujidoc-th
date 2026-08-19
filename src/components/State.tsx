import type { ReactNode } from 'react';

export function Loading({ what }: { what: string }) {
  return (
    <div className="empty" role="status" aria-live="polite">
      <p>กำลังโหลด{what}…</p>
    </div>
  );
}

export function Failed({ error, onRetry }: { error: string; onRetry?: () => void }) {
  // ข้อความจากฐานเป็นภาษาอังกฤษเสมอ จึงต้องมีคำอธิบายภาษาไทยกำกับว่าให้ทำอะไรต่อ
  const isAuth = /jwt|permission denied|row-level security|not authenticated/i.test(error);
  return (
    <div className="empty" role="alert">
      <h3>{isAuth ? 'บัญชีนี้ยังไม่มีสิทธิ์ดูข้อมูลส่วนนี้' : 'ดึงข้อมูลไม่สำเร็จ'}</h3>
      <p>
        {isAuth
          ? 'ต้องถูกเพิ่มเป็นสมาชิกระบบการจัดการสิ่งแวดล้อมก่อน จึงจะเห็นข้อมูล — ติดต่อแผนก ISO'
          : 'ข้อมูลยังไม่ถูกเปลี่ยนแปลง ลองใหม่ได้ทันที'}
      </p>
      <p className="mono" style={{ marginTop: 10, fontSize: 11.5, color: 'var(--ink-3)' }}>{error}</p>
      {onRetry && (
        <button className="f" style={{ marginTop: 12 }} onClick={onRetry}>ลองใหม่</button>
      )}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children && <p>{children}</p>}
    </div>
  );
}
