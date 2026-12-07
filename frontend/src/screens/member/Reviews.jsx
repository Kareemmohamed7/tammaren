import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Field, Tag, Toast, useToast } from '../../ui/components.jsx';
import { fmtDate } from '../../core/format.js';

export default function Reviews({ user, onLogout }) {
  const [list, setList] = useState([]);
  const [members, setMembers] = useState([]);
  const [text, setText] = useState('');
  const [memberId, setMemberId] = useState('');
  const toast = useToast();
  const isTrainer = user.role === 'trainer' || user.role === 'admin';

  const load = () => api.listReviews().then(setList).catch(() => {});
  useEffect(() => {
    load();
    if (isTrainer) api.trainerMembers().then((m) => { setMembers(m); setMemberId(m[0] ? m[0].id : ''); }).catch(() => {});
  }, []);

  const submit = async () => {
    if (!text.trim() || !memberId) return toast.show('اختار عضو واكتب الملاحظة');
    try { await api.createReview({ memberId, text }); setText(''); toast.show('تم إرسال المراجعة'); load(); }
    catch (e) { toast.show(e.message); }
  };

  return (
    <Shell user={user} onLogout={onLogout} title="المراجعة الأسبوعية" sub={isTrainer ? 'إرسال ملاحظات للاعضاء' : 'ملاحظات مدربك على أدائك'}>
      <div className="split">
        <Card>
          <CardHead title="المراجعات" />
          {list.length ? list.map((n) => (
            <div className="item" key={n.id} style={{ marginBottom: 10, alignItems: 'flex-start' }}>
              <span className="thumb"><Tag tone="brand">أسبوع</Tag></span>
              <span style={{ flex: 1 }}><b>{n.trainerName || 'المدرب'}</b><span>{n.text}</span></span>
              <span className="end small muted">{fmtDate(n.date)}</span>
            </div>
          )) : <p className="small muted">مفيش مراجعات لسه.</p>}
        </Card>
        {isTrainer ? (
          <Card>
            <CardHead title="مراجعة جديدة" />
            <Field label="العضو">
              <select className="input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </Field>
            <div className="mt">
              <Field label="الملاحظات">
                <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="الأسبوع كان كويس، زوّدنا الوزن 5 كجم..." />
              </Field>
            </div>
            <Btn kind="primary" full onClick={submit}>إرسال</Btn>
          </Card>
        ) : (
          <Card>
            <CardHead title="ملاحظة" />
            <p className="small muted">المراجعة الأسبوعية بيبعتها مدربك بعد مراجعة تقدمك، وبتظهر هنا وفي الإشعارات.</p>
          </Card>
        )}
      </div>
      <Toast text={toast.text} />
    </Shell>
  );
}
