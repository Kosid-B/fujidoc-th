import { useMemo, useState } from 'react';
import {
  NC_FLOW, advanceNc, listNonconformities, nextNcStatus, supabase, wipCount,
} from '../lib/emsApi';
import { getPeopleMap, personName } from '../lib/registers';
import type { Database } from '../lib/database.types';
import { useQuery } from '../lib/useQuery';
import { Failed, Loading } from '../components/State';
import { thDate } from '../components/Pill';
import type { PageProps } from './_shared';

type Nc = Database['public']['Tables']['ems_nonconformity']['Row'];
type Ca = Database['public']['Tables']['ems_corrective_action']['Row'];

const ageDays = (iso: string | null) =>
  iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000) : 0;

/**
 * เงื่อนไขก่อนย้ายไปขั้นถัดไป — มาจากข้อ 10.2 โดยตรง
 * เหตุผลที่ "ห้ามข้าม" ไม่ใช่ความเข้มงวดของระบบ แต่เพราะถ้าข้ามได้
 * เรื่องจะถูกปิดโดยที่ยังไม่มีใครหาสาเหตุ แล้วปัญหาเดิมจะกลับมาอีก
 */
function blockers(nc: Nc, cas: Ca[]): string[] {
  const mine = cas.filter(c => c.nc_id === nc.id);
  switch (nc.status) {
    case 'open':
      return [
        !nc.correction && 'ยังไม่บันทึกการแก้ไขเฉพาะหน้า (10.2 a — ต้องควบคุมและแก้ไขก่อน)',
        !nc.consequences_handled && 'ยังไม่ยืนยันว่าจัดการผลกระทบที่เกิดขึ้นแล้ว (10.2 a)',
      ].filter((x): x is string => Boolean(x));
    case 'corrected':
      return [!nc.cause_analysis && 'ยังไม่บันทึกผลวิเคราะห์สาเหตุที่แท้จริง (10.2 b)']
        .filter((x): x is string => Boolean(x));
    case 'cause_analysed':
      return [mine.length === 0 && 'ยังไม่มีการแก้ไขที่สาเหตุสักรายการ (10.2 c)']
        .filter((x): x is string => Boolean(x));
    case 'ca_implemented':
      return [
        mine.some(c => !c.completed_at) && 'ยังมีการแก้ไขที่ยังทำไม่เสร็จ',
        mine.length > 0 && !mine.some(c => c.is_effective) && 'ยังไม่มีการยืนยันว่าการแก้ไขได้ผลจริง (10.2 d)',
      ].filter((x): x is string => Boolean(x));
    case 'verified':
      return [!nc.similar_checked && 'ยังไม่ตรวจว่าปัญหาแบบเดียวกันมีที่อื่นอีกหรือไม่ (10.2 b)']
        .filter((x): x is string => Boolean(x));
    default:
      return [];
  }
}

export default function Capa({ reloadAndon }: PageProps) {
  const q = useQuery(async () => {
    const [ncs, cas, people] = await Promise.all([
      listNonconformities(),
      supabase.from('ems_corrective_action').select('*').then(r => {
        if (r.error) throw new Error(r.error.message);
        return (r.data ?? []) as Ca[];
      }),
      getPeopleMap(),
    ]);
    return { ncs, cas, people };
  }, []);

  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);

  const ncs = q.data?.ncs ?? [];
  const cas = q.data?.cas ?? [];
  const people = q.data?.people ?? new Map<string, string>();
  const current = useMemo(() => ncs.find(n => n.id === openId) ?? null, [ncs, openId]);

  if (q.loading) return <Loading what="ทะเบียนความไม่สอดคล้อง" />;
  if (q.error) return <Failed error={q.error} onRetry={q.reload} />;

  const move = async (nc: Nc) => {
    const to = nextNcStatus(nc.status);
    if (!to) return;
    const target = NC_FLOW.find(f => f.key === to);
    // WIP นับจากทั้งโรงงานเสมอ ไม่ใช่เฉพาะที่กรองอยู่ — ไม่งั้นตัวเลขจะหลอกว่าช่องยังว่าง
    if (target?.wip != null && wipCount(ncs, to) >= target.wip) {
      setToast({ text: `ช่อง "${target.label}" เต็มแล้ว (${target.wip} เรื่อง) — ปิดเรื่องที่ค้างอยู่ก่อน`, bad: true });
      return;
    }
    setBusy(true);
    try {
      await advanceNc(nc.id, to);
      setToast({ text: `ย้าย ${nc.code} ไป "${target?.label}" แล้ว` });
      q.reload();
      reloadAndon();
    } catch (e) {
      setToast({ text: e instanceof Error ? e.message : String(e), bad: true });
    } finally {
      setBusy(false);
      setTimeout(() => setToast(null), 3200);
    }
  };

  const currentBlockers = current ? blockers(current, cas) : [];
  const currentNext = current ? nextNcStatus(current.status) : null;

  return (
    <>
      <div className="board" style={{ padding: 0 }}>
        {NC_FLOW.map(col => {
          const rows = ncs.filter(n => n.status === col.key);
          const over = col.wip != null && rows.length > col.wip;
          const full = col.wip != null && rows.length === col.wip;
          return (
            <div className="col" key={col.key}>
              <div className="col-h">
                <div className="col-top">
                  <span className="col-n">{col.label}</span>
                  <span className={`wip mono ${over ? 'over' : full ? 'full' : ''}`}>
                    {rows.length}{col.wip != null ? ` / ${col.wip}` : ''}
                  </span>
                </div>
                <div className="col-c">{col.clause}</div>
              </div>
              <div className="col-b">
                {rows.length === 0 && <div className="hint">ยังไม่มีเรื่องในขั้นนี้</div>}
                {rows.map(nc => {
                  const age = ageDays(nc.detected_at);
                  const late = age > 30 && nc.status !== 'closed';
                  return (
                    <button
                      key={nc.id}
                      className={`kc ${late ? 'late' : ''} ${openId === nc.id ? 'on' : ''}`}
                      onClick={() => setOpenId(nc.id)}
                    >
                      <span className="kc-id mono">{nc.code}</span>
                      <span className="kc-t">{nc.description}</span>
                      <span className="kc-f">
                        <span className="pill p-mute">{nc.clause_no ?? nc.standard}</span>
                        <span className={`age mono ${late ? 'late' : ''}`}>{age} วัน</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className={`scrim ${current ? 'on' : ''}`} onClick={() => setOpenId(null)} />

      <aside className={`panel ${current ? 'open' : ''}`} aria-hidden={!current}>
        {current && (
          <>
            <div className="p-h">
              <div>
                <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 600 }}>
                  {current.code}
                </div>
                <h2 style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{current.description}</h2>
              </div>
              <button className="p-x" onClick={() => setOpenId(null)} aria-label="ปิด">×</button>
            </div>

            <div className="p-b">
              <div>
                <div className="fld">พบจาก</div>
                <div className="val">{current.source}</div>
              </div>
              <div>
                <div className="fld">ผู้รับผิดชอบ</div>
                <div className="val">{personName(people, current.responsible)}</div>
              </div>
              <div>
                <div className="fld">วันที่ตรวจพบ</div>
                <div className="val mono">{thDate(current.detected_at)}</div>
              </div>

              <div className="steps">
                {NC_FLOW.map((s, i) => {
                  const at = NC_FLOW.findIndex(f => f.key === current.status);
                  const cls = i < at ? 'done' : i === at ? 'now' : 'todo';
                  return (
                    <div className={`step ${cls}`} key={s.key}>
                      <span className="step-i">{i < at ? '✓' : i + 1}</span>
                      <span>
                        {s.label}
                        <span className="step-c">{s.clause}</span>
                      </span>
                    </div>
                  );
                })}
              </div>

              {current.correction && (
                <div><div className="fld">การแก้ไขเฉพาะหน้า</div><div className="val">{current.correction}</div></div>
              )}
              {current.cause_analysis && (
                <div><div className="fld">สาเหตุที่แท้จริง</div><div className="val">{current.cause_analysis}</div></div>
              )}
            </div>

            <div className="p-f">
              {currentBlockers.map(b => <div className="blocked" key={b}>{b}</div>)}
              <button
                className="go"
                disabled={busy || !currentNext || currentBlockers.length > 0}
                onClick={() => void move(current)}
              >
                {currentNext
                  ? `ย้ายไป "${NC_FLOW.find(f => f.key === currentNext)?.label}"`
                  : 'เรื่องนี้ปิดแล้ว'}
              </button>
            </div>
          </>
        )}
      </aside>

      {toast && <div className={`toast on ${toast.bad ? 'bad' : ''}`} role="status">{toast.text}</div>}
    </>
  );
}
