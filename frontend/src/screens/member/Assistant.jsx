import { useEffect, useRef, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, Btn, Tag } from '../../ui/components.jsx';
import { SUGGESTED_QUESTIONS, assistantEngine } from '../../domain/assistant.js';

export default function Assistant({ user, onLogout }) {
  const [msgs, setMsgs] = useState([{ role: 'bot', text: 'أهلاً! أنا مساعدك الرياضي. اسألني عن خطتك، التغذية، أو أي تمرين — وبجاوبك من بياناتك ومن قاعدة معرفة مكتوبة، بدون إنترنت.', source: 'assistant' }]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [ctx, setCtx] = useState({});
  const endRef = useRef(null);

  useEffect(() => {
    Promise.all([api.getProfile(), api.getPlan()]).then(([profile, plan]) => setCtx({ profile, plan })).catch(() => {});
  }, []);
  useEffect(() => { endRef.current && endRef.current.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = async (text) => {
    const question = (text || q).trim();
    if (!question || busy) return;
    setQ('');
    setMsgs((m) => [...m, { role: 'user', text: question }]);
    setBusy(true);
    try {
      const r = await api.askAssistant(question, ctx);
      setMsgs((m) => [...m, { role: 'bot', text: r.text, source: r.source }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: 'bot', text: 'حصل خطأ: ' + e.message }]);
    } finally { setBusy(false); }
  };

  return (
    <Shell user={user} onLogout={onLogout} title="المساعد الذكي" sub="معرفي — بيشتغل بدون إنترنت وبدون تكلفة">
      <div className="split">
        <Card>
          <div className="chat-log">
            {msgs.map((m, i) => (
              <div key={i} className={'msg ' + (m.role === 'user' ? 'user' : 'bot')}>
                {m.text}
                {m.source ? <span className="src">المصدر: {m.source}</span> : null}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="chat-input">
            <input className="input" placeholder="اكتب سؤالك..." value={q} onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') send(); }} />
            <Btn kind="primary" onClick={() => send()} disabled={busy}>{busy ? '...' : 'إرسال'}</Btn>
          </div>
          <div className="quick-ask">
            {SUGGESTED_QUESTIONS.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}
          </div>
        </Card>
        <div className="stack">
          <Card>
            <Tag tone="brand">محرك: {assistantEngine.label}</Tag>
            <p className="small muted mt8">المساعد بيقرأ من بياناتك (الوزن، الطول، الحالة، الخطة) ومن قاعدة معرفة مكتوبة للتمارين والتغذية. المحرك قابل للتبديل بمحرك ذكاء اصطناعي لاحقًا من غير تغيير الشاشة.</p>
          </Card>
          <Card>
            <p className="small" style={{ color: 'var(--gold)' }}>تنبيه: كل الردود عامة وآمنة ومش بديل عن الطبيب أو أخصائي التغذية. أي ألم حاد أو دوخة = وقف التمرين وراجع مختص.</p>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
