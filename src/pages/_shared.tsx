import type { ReactNode } from 'react';
import { useQuery } from '../lib/useQuery';
import { Failed, Loading } from '../components/State';
import type { PageKey } from '../nav';

export type PageProps = {
  onGo: (p: PageKey) => void;
  reloadAndon: () => void;
};

/** ห่อการโหลดข้อมูลไว้ที่เดียว เพื่อให้ทุกหน้าแสดงสถานะกำลังโหลด/ผิดพลาดเหมือนกัน */
export function Data<T>({
  what, load, children,
}: {
  what: string;
  load: () => Promise<T>;
  children: (data: T, reload: () => void) => ReactNode;
}) {
  const q = useQuery(load, []);
  if (q.loading) return <Loading what={what} />;
  if (q.error) return <Failed error={q.error} onRetry={q.reload} />;
  if (q.data === null) return null;
  return <>{children(q.data, q.reload)}</>;
}

export function Section({ title, clause, children }: { title: string; clause?: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 22 }}>
      <div className="card-h" style={{ marginBottom: 10 }}>
        <h2 className="card-t" style={{ fontSize: 14 }}>{title}</h2>
        {clause && <span className="card-c">{clause}</span>}
      </div>
      {children}
    </section>
  );
}

/** กล่องอธิบายว่าทำไมหน้านี้ถึงมีอยู่ — เขียนเป็นสิ่งที่ผู้ตรวจจะถาม ไม่ใช่คำอธิบายฟีเจอร์ */
export function Why({ children }: { children: ReactNode }) {
  return (
    <p className="sub" style={{ marginBottom: 12, maxWidth: '78ch' }}>{children}</p>
  );
}
