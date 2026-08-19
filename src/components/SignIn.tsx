import { useState } from 'react';
import { supabase } from '../lib/emsApi';

export function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErr(error.message);
    setBusy(false);
  };

  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', padding: 20 }}>
      <form className="card" style={{ width: 340, maxWidth: '100%' }} onSubmit={submit}>
        <div className="card-h">
          <h1 className="card-t" style={{ fontSize: 16 }}>เข้าสู่ระบบ FujiDoc</h1>
        </div>
        <p className="sub" style={{ marginBottom: 14 }}>
          ระบบการจัดการสิ่งแวดล้อม · Fujita Rashi (Thailand)
        </p>

        <label className="fld" htmlFor="em">อีเมล</label>
        <input
          id="em" type="email" required autoComplete="username"
          value={email} onChange={e => setEmail(e.target.value)}
          style={inputStyle}
        />

        <label className="fld" htmlFor="pw" style={{ marginTop: 12, display: 'block' }}>รหัสผ่าน</label>
        <input
          id="pw" type="password" required autoComplete="current-password"
          value={password} onChange={e => setPassword(e.target.value)}
          style={inputStyle}
        />

        {err && <div className="blocked" style={{ marginTop: 12 }}>{err}</div>}

        <button className="go" style={{ marginTop: 16 }} disabled={busy}>
          {busy ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
        </button>
      </form>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%', minHeight: 40, padding: '8px 10px', fontSize: 14,
  fontFamily: 'inherit', color: 'var(--ink)',
  background: 'var(--panel-2)', border: '1px solid var(--line-strong)',
  borderRadius: 'var(--r)',
};
