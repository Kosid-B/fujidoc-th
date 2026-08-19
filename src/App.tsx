import { useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { Database } from './lib/database.types';
import { supabase, isConfigured, getAndon, getMyMembership } from './lib/emsApi';
import { useQuery } from './lib/useQuery';
import { PAGE_TITLE, isPageKey, type PageKey } from './nav';
import { Rail } from './components/Rail';
import { Andon } from './components/Andon';
import { SignIn } from './components/SignIn';
import { NotMember } from './components/NotMember';
import { Failed } from './components/State';
import { PAGES } from './pages';

const readHash = (): PageKey => {
  const h = window.location.hash.replace(/^#\/?/, '');
  return isPageKey(h) ? h : 'dash';
};

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState<PageKey>(readHash);

  useEffect(() => {
    if (!isConfigured) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // ปุ่มย้อนกลับของเบราว์เซอร์ต้องทำงาน — ผู้ใช้กดมันโดยสัญชาตญาณ
  // ถ้าย้อนกลับแล้วหลุดออกจากระบบทั้งหน้า จะเสียงานที่ค้างอยู่
  useEffect(() => {
    const onPop = () => setPage(readHash());
    window.addEventListener('hashchange', onPop);
    return () => window.removeEventListener('hashchange', onPop);
  }, []);

  const go = (p: PageKey) => {
    window.location.hash = `/${p}`;
    setPage(p);
  };

  if (!isConfigured) return <NotConfigured />;
  if (!ready) return <div className="empty"><p>กำลังตรวจสอบการเข้าสู่ระบบ…</p></div>;
  if (!session) return <SignIn />;

  return <Shell page={page} onGo={go} session={session} />;
}

function Shell({ page, onGo, session }: { page: PageKey; onGo: (p: PageKey) => void; session: Session }) {
  // ตรวจสิทธิ์ก่อนดึงข้อมูลใด ๆ — ถ้าไม่ใช่สมาชิก ทุก query จะคืน 0 แถวโดยไม่ error
  // ปล่อยให้เข้าไปแล้วเห็นจอว่าง = ผู้ใช้เข้าใจผิดว่าระบบไม่มีข้อมูล
  const member = useQuery(() => getMyMembership(), []);
  const andon = useQuery(() => getAndon(), []);
  const [title, subtitle] = PAGE_TITLE[page];
  const Page = PAGES[page];

  const badges = useMemo(() => {
    const a = andon.data;
    if (!a) return {};
    return {
      capa: Number(a.nc_late ?? 0) || undefined,
      check: Number(a.doc_blockers ?? 0) || undefined,
    } as Partial<Record<PageKey, number>>;
  }, [andon.data]);

  const email = session.user.email ?? '';
  const initials = email.slice(0, 2).toUpperCase();

  if (member.loading) return <div className="empty"><p>กำลังตรวจสอบสิทธิ์…</p></div>;
  if (member.error) return <Failed error={member.error} onRetry={member.reload} />;
  if (!member.data) return <NotMember email={email} />;

  return (
    <>
      <Rail page={page} onGo={onGo} badges={badges} />
      <div className="main">
        <header className="head">
          <div>
            <h1>{title}</h1>
            <div className="head-c">{subtitle}</div>
          </div>
          <div className="grow" />
          <div className="who">
            <div className="avatar" aria-hidden="true">{initials}</div>
            <div>
              <div className="who-n">{member.data.full_name || email}</div>
              <div className="who-r">
                {ROLE_TH[member.data.role] ?? member.data.role}
                {member.data.department ? ` · ${member.data.department}` : ''}
                {' · '}
                <button
                  style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer',
                           textDecoration: 'underline', font: 'inherit', color: 'inherit' }}
                  onClick={() => void supabase.auth.signOut()}
                >
                  ออกจากระบบ
                </button>
              </div>
            </div>
          </div>
        </header>

        {andon.data && <Andon row={andon.data} />}
        {andon.error && !andon.data && (
          <Failed error={andon.error} onRetry={andon.reload} />
        )}

        <div className="body">
          <Page onGo={onGo} reloadAndon={andon.reload} />
        </div>
      </div>
    </>
  );
}

function NotConfigured() {
  return (
    <div style={{ gridColumn: '1 / -1', display: 'grid', placeItems: 'center', minHeight: '100dvh', padding: 20 }}>
      <div className="card" style={{ maxWidth: 460 }}>
        <div className="card-h"><h1 className="card-t" style={{ fontSize: 16 }}>ยังไม่ได้ตั้งค่าการเชื่อมต่อฐานข้อมูล</h1></div>
        <p className="sub">
          คัดลอก <code className="mono">.env.example</code> เป็น <code className="mono">.env</code>{' '}
          แล้วใส่ค่า <code className="mono">VITE_SUPABASE_ANON_KEY</code> จากหน้า Project Settings ของ Supabase
        </p>
        <p className="sub" style={{ marginTop: 10 }}>
          จากนั้นสั่ง <code className="mono">npm run dev</code> ใหม่ — Vite อ่านไฟล์ .env ตอนเริ่มเท่านั้น
        </p>
      </div>
    </div>
  );
}


/** ชื่อบทบาทภาษาไทย · ถ้าฐานเพิ่มบทบาทใหม่ ตัวตรวจชนิดข้อมูลจะฟ้องที่นี่ก่อน */
const ROLE_TH: Record<Database['public']['Enums']['ems_member_role'], string> = {
  admin: 'ผู้ดูแลระบบ',
  emr: 'ตัวแทนฝ่ายบริหาร',
  auditor: 'ผู้ตรวจติดตาม',
  manager: 'ผู้จัดการ',
  staff: 'พนักงาน',
};
