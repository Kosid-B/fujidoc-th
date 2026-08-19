import { useState } from 'react';
import {
  getApprovalGate, getCheckSummary, getFindings, runFileCheck, runMetaCheck,
} from '../lib/emsApi';
import type { Database } from '../lib/database.types';
import { useQuery } from '../lib/useQuery';
import { Failed, Loading, Empty } from '../components/State';
import { Pill, thDate } from '../components/Pill';
import { Section, Why } from './_shared';
import type { PageProps } from './_shared';

type Finding = Database['public']['Tables']['document_check_findings']['Row'];

const SEV: Record<string, { tone: 'stop' | 'warn' | 'info'; label: string }> = {
  blocker: { tone: 'stop', label: 'ต้องแก้ก่อนอนุมัติ' },
  major:   { tone: 'warn', label: 'ต้องแก้' },
  minor:   { tone: 'info', label: 'ควรปรับ' },
};

export default function Check(_props: PageProps) {
  const q = useQuery(() => getCheckSummary(), []);
  const [openId, setOpenId] = useState<string | null>(null);

  if (q.loading) return <Loading what="ผลตรวจเอกสาร" />;
  if (q.error) return <Failed error={q.error} onRetry={q.reload} />;

  const rows = q.data ?? [];

  return (
    <>
      <Why>
        ทุกครั้งที่มีการอัปโหลดฉบับใหม่ ระบบจะตรวจให้เองสองชั้น — ชั้นทะเบียน (ข้อมูลที่กรอกครบและถูกกติกาไหม)
        และชั้นเนื้อในไฟล์ (เปิดไฟล์อ่านจริง) ทุกข้อที่ตรวจพบจะบอกทั้ง <b>ปัญหาคืออะไร</b> และ <b>ต้องแก้อย่างไร</b>{' '}
        เอกสารที่ยังมีข้อบกพร่องระดับ “ต้องแก้ก่อนอนุมัติ” จะถูกฐานข้อมูลปฏิเสธการอนุมัติ ไม่ใช่แค่เตือนบนหน้าจอ
      </Why>

      {rows.length === 0 ? (
        <Empty title="ยังไม่มีเอกสารที่ถูกตรวจ">
          เมื่ออัปโหลดฉบับแรกเข้าระบบ ผลตรวจจะขึ้นที่นี่ทันทีโดยไม่ต้องสั่ง
        </Empty>
      ) : (
        <Section title="เอกสารที่ตรวจแล้ว" clause="เรียงจากคะแนนน้อยไปมาก">
          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 130 }}>เลขที่</th>
                  <th>ชื่อเอกสาร</th>
                  <th style={{ width: 70 }}>ฉบับ</th>
                  <th style={{ width: 90 }}>คะแนน</th>
                  <th style={{ width: 200 }}>ข้อบกพร่อง</th>
                  <th style={{ width: 120 }}>ตรวจเมื่อ</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr
                    key={r.revision_id ?? ''}
                    onClick={() => setOpenId(r.revision_id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="mono">{r.document_no}</td>
                    <td>{r.title_th}</td>
                    <td className="mono">{r.revision_label}</td>
                    <td className="mono">
                      <Pill tone={Number(r.compliance_score ?? 0) >= 90 ? 'ok' : Number(r.compliance_score ?? 0) >= 70 ? 'warn' : 'stop'}>
                        {Number(r.compliance_score ?? 0).toFixed(0)}%
                      </Pill>
                    </td>
                    <td>
                      {Number(r.blocker ?? 0) > 0 && <Pill tone="stop">ต้องแก้ก่อนอนุมัติ {r.blocker}</Pill>}{' '}
                      {Number(r.major ?? 0) > 0 && <Pill tone="warn">ต้องแก้ {r.major}</Pill>}{' '}
                      {Number(r.minor ?? 0) > 0 && <Pill tone="info">ควรปรับ {r.minor}</Pill>}
                      {!Number(r.blocker ?? 0) && !Number(r.major ?? 0) && !Number(r.minor ?? 0) && (
                        <Pill tone="ok">ผ่านทุกข้อ</Pill>
                      )}
                    </td>
                    <td className="mono">{thDate(r.checked_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      <div className={`scrim ${openId ? 'on' : ''}`} onClick={() => setOpenId(null)} />
      <aside className={`panel ${openId ? 'open' : ''}`} aria-hidden={!openId}>
        {openId && <FindingPanel revisionId={openId} onClose={() => setOpenId(null)} onChanged={q.reload} />}
      </aside>
    </>
  );
}

function FindingPanel({
  revisionId, onClose, onChanged,
}: { revisionId: string; onClose: () => void; onChanged: () => void }) {
  const q = useQuery(async () => {
    const [findings, gate] = await Promise.all([
      getFindings(revisionId),
      getApprovalGate(revisionId),
    ]);
    return { findings, gate };
  }, [revisionId]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const recheck = async (mode: 'meta' | 'file') => {
    setBusy(mode);
    setMsg(null);
    try {
      if (mode === 'meta') await runMetaCheck(revisionId);
      else await runFileCheck(revisionId);
      q.reload();
      onChanged();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <div className="p-h">
        <div>
          <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 600 }}>
            {q.data?.gate?.document_no ?? '…'} · {q.data?.gate?.revision_label ?? ''}
          </div>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>
            {q.data?.gate?.title_th ?? 'กำลังโหลด…'}
          </h2>
        </div>
        <button className="p-x" onClick={onClose} aria-label="ปิด">×</button>
      </div>

      <div className="p-b">
        {q.loading && <p className="sub">กำลังโหลดผลตรวจ…</p>}
        {q.error && <div className="blocked">{q.error}</div>}

        {q.data && (
          <>
            {q.data.gate ? (
              <div className={q.data.gate.can_approve ? 'fx' : 'blocked'}
                   style={q.data.gate.can_approve ? { borderLeftColor: 'var(--ok)' } : undefined}>
                {q.data.gate.gate_reason}
              </div>
            ) : (
              // ไม่มีแถวใน document_approval_gate = ฉบับนี้ยังไม่เคยถูกตรวจ
              // ไม่ใช่ "อนุมัติได้" — ต้องแยกสองอย่างนี้ให้ขาด
              <div className="blocked">ยังไม่มีผลตรวจของฉบับนี้ — กดตรวจด้านล่างก่อนจึงจะบอกได้ว่าอนุมัติได้หรือไม่</div>
            )}

            {q.data.findings.length === 0 ? (
              <p className="sub">ไม่พบข้อบกพร่อง</p>
            ) : (
              q.data.findings
                .slice()
                .sort((a, b) => rank(a) - rank(b))
                .map(f => <FindingCard key={f.id} f={f} />)
            )}
          </>
        )}

        {msg && <div className="blocked">{msg}</div>}
      </div>

      <div className="p-f">
        <button className="f" disabled={busy !== null} onClick={() => void recheck('meta')}>
          {busy === 'meta' ? 'กำลังตรวจ…' : 'ตรวจชั้นทะเบียนอีกครั้ง'}
        </button>
        <button className="f" disabled={busy !== null} onClick={() => void recheck('file')}>
          {busy === 'file' ? 'กำลังเปิดไฟล์…' : 'เปิดไฟล์ตรวจเนื้อในอีกครั้ง'}
        </button>
      </div>
    </>
  );
}

const rank = (f: Finding) =>
  f.severity === 'blocker' ? 0 : f.severity === 'major' ? 1 : 2;

function FindingCard({ f }: { f: Finding }) {
  const sev = SEV[f.severity] ?? SEV.minor;
  const color = sev?.tone === 'stop' ? 'var(--stop)' : sev?.tone === 'warn' ? 'var(--warn)' : 'var(--steel)';
  return (
    <div className="fx" style={{ borderLeftColor: color }}>
      <div className="fx-h">
        <span className="fx-c" style={{ color }}>{f.item_code}</span>
        <Pill tone={sev?.tone ?? 'info'}>{sev?.label}</Pill>
      </div>
      <div className="fx-p">{f.problem_th}</div>
      <div className="fx-f">{f.fix_th}</div>
      {f.evidence && (
        <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 6 }}>
          {f.evidence}
        </div>
      )}
    </div>
  );
}
