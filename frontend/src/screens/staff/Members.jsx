import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, CardHead, Tag, Btn, Toast, useToast } from '../../ui/components.jsx';
import { fmtDate, money } from '../../core/format.js';

export default function Members({ user, onLogout }) {
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  const toast = useToast();
  const isTrainer = user.role === 'trainer';
  const load = () => (isTrainer ? api.trainerMembers() : api.listMembers()).then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  const filtered = list.filter((m) => !q || m.name.includes(q));

  return (
    <Shell user={user} onLogout={onLogout} title="الأعضاء" sub={filtered.length + ' عضو'}>
      <Card>
        <div className="row wrap" style={{ gap: 10 }}>
          <input className="input" style={{ flex: 1, minWidth: 180 }} placeholder="ابحث بالاسم..." value={q} onChange={(e) => setQ(e.target.value)} />
          {!isTrainer ? <Btn size="sm" onClick={() => api.checkIn(list[0]?.id).then(() => { toast.show('تم تسجيل حضور'); load(); })}>تسجيل حضور أول عضو</Btn> : null}
        </div>
        <div className="table-wrap mt">
          <table className="table">
            <thead><tr><th>الاسم</th><th>الهدف</th><th>المستوى</th><th>الحالة</th><th>المدرب</th><th>الاشتراك</th></tr></thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td><b>{m.name}</b><div className="tiny muted">{m.phone}</div></td>
                  <td>{m.goal}</td>
                  <td>{m.level}</td>
                  <td>{(m.conditions || []).map((c) => <Tag key={c} tone={c === 'none' ? undefined : 'gold'}>{c}</Tag>)}</td>
                  <td>{m.trainerName || '—'}</td>
                  <td>{m.subscription ? <Tag tone={m.subscription.status === 'active' ? 'ok' : 'bad'}>{m.subscription.status === 'active' ? 'نشط' : 'منتهي'}</Tag> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Toast text={toast.text} />
    </Shell>
  );
}
