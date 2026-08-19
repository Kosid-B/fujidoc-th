export type Tone = 'ok' | 'warn' | 'stop' | 'info' | 'mute';

export function Pill({ tone = 'mute', children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`pill p-${tone}`}>{children}</span>;
}

/** วันที่ในระบบใช้รูปแบบไทยทั้งหมด เพื่อให้อ่านตรงกับเอกสารกระดาษที่ใช้อยู่ */
export const thDate = (v: string | null | undefined) =>
  v ? new Date(v).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

export const daysTone = (daysLeft: number | null): Tone =>
  daysLeft === null ? 'mute' : daysLeft < 0 ? 'stop' : daysLeft <= 30 ? 'warn' : 'ok';
