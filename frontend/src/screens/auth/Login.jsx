import { useEffect, useState } from 'react';
import { api } from '../../api/index.js';
import { BRAND } from '../../core/config.js';
import { Btn, Field } from '../../ui/components.jsx';
import { I } from '../../ui/icons.jsx';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('member@smartgym.app');
  const [password, setPassword] = useState('123456');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [demos, setDemos] = useState([]);

  useEffect(() => { api.demoAccounts().then(setDemos).catch(() => {}); }, []);

  const submit = async (e, mail, pass) => {
    e && e.preventDefault && e.preventDefault();
    const useEmail = mail || email;
    const usePass = pass || password;
    setBusy(true); setErr('');
    try {
      const user = await api.login(useEmail, usePass);
      onLogin(user);
    } catch (e2) {
      setErr(e2.message || 'تعذر الدخول');
    } finally { setBusy(false); }
  };

  const quick = (acc) => { setEmail(acc.email); setPassword('123456'); submit(null, acc.email, '123456'); };

  return (
    <div className="center-page">
      <div className="card" style={{ maxWidth: 940, width: '100%', padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }} className="login-grid">
          <div style={{ position: 'relative', minHeight: 420 }} className="login-art">
            <img src="img/hero-gym.jpg" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: .55 }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(7,11,16,.95),rgba(7,11,16,.25))' }} />
            <div style={{ position: 'relative', padding: 26, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
              <div className="brand" style={{ padding: 0 }}>
                <span className="brand-mark"><I.dumbbell size={22} /></span>
                <span><span className="brand-name">{BRAND.name}</span><span className="brand-sub">{BRAND.nameLatin}</span></span>
              </div>
              <div>
                <h2 style={{ fontSize: 24 }}>{BRAND.tagline}</h2>
                <p className="small" style={{ color: 'var(--muted)', marginTop: 6 }}>
                  اشتراكات، تمارين، تغذية، مدربين وحجوزات — في نظام واحد لأربع أدوار: عضو، مدرب، صاحب جيم، ومدير نظام.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={submit} style={{ padding: 26 }}>
            <h1 style={{ fontSize: 20 }}>تسجيل الدخول</h1>
            <p className="small muted" style={{ marginBottom: 18 }}>ادخل ببيانات حسابك في الجيم</p>
            <div className="stack">
              <Field label="البريد الإلكتروني">
                <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="username" />
              </Field>
              <Field label="كلمة المرور">
                <input className="input" value={password} onChange={(e) => setPassword(e.target.value)} type="password" autoComplete="current-password" />
              </Field>
              {err ? <div className="err">{err}</div> : null}
              <Btn kind="primary" type="submit" disabled={busy}>{busy ? 'جاري الدخول...' : 'دخول'}</Btn>
            </div>

            <div className="mt24">
              <span className="nav-label" style={{ padding: 0 }}>حسابات تجريبية — اضغط للدخول</span>
              <div className="pill-row mt8">
                {demos.map((d) => (
                  <button key={d.role} type="button" className="chip" onClick={() => quick(d)}>{d.label}</button>
                ))}
              </div>
              <p className="tiny muted mt8">كلمة المرور لكل الحسابات التجريبية: 123456</p>
            </div>
          </form>
        </div>
      </div>
      <style>{`@media (max-width:786px){.login-grid{grid-template-columns:1fr !important}.login-art{min-height:180px !important}}`}</style>
    </div>
  );
}
