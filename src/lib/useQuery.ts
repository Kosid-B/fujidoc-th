import { useCallback, useEffect, useState } from 'react';

export type QueryState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
};

/**
 * ดึงข้อมูลหนึ่งชุด พร้อมสถานะกำลังโหลด/ผิดพลาด
 *
 * สาเหตุที่แยก error ออกมาแสดงเสมอ แทนที่จะ console.error เงียบ ๆ:
 * ถ้า RLS ปฏิเสธ ผู้ใช้จะเห็นหน้าว่างเปล่าและเข้าใจว่า "ยังไม่มีข้อมูล"
 * ทั้งที่ความจริงคือ "คุณไม่มีสิทธิ์" — สองอย่างนี้ต้องแยกให้ออก
 */
export function useQuery<T>(fn: () => Promise<T>, deps: unknown[] = []): QueryState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    run().then(
      d => { if (alive) { setData(d); setLoading(false); } },
      (e: unknown) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      },
    );
    return () => { alive = false; };
  }, [run, tick]);

  return { data, error, loading, reload: () => setTick(t => t + 1) };
}
