import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Tag, Loader } from '../../ui/components.jsx';
import { navigate } from '../../core/router.js';
import { money } from '../../core/format.js';

export default function TrainerPage({ user, onLogout, route }) {
  const id = route.params.get('id');
  const [list, setList] = useState(null);
  useEffect(() => { api.listTrainers().then(setList).catch(() => {}); }, []);
  const t = list ? list.find((x) => x.id === id) : null;
  if (!t) return <Shell user={user} onLogout={onLogout} title="مدرب"><Loader /></Shell>;

  return (
    <Shell user={user} onLogout={onLogout} title={t.name} sub={t.title}>
      <div className="split">
        <div className="stack">
          <Card>
            <div className="row wrap" style={{ gap: 16, alignItems: 'flex-start' }}>
              <img src={t.image} alt={t.name} style={{ width: 150, height: 150, objectFit: 'cover', borderRadius: 16 }} />
              <div style={{ flex: 1, minWidth: 200 }}>
                <div className="row wrap" style={{ gap: 6 }}>
                  <Tag tone="brand">{t.specialty}</Tag><Tag tone="gold">★ {t.rating}</Tag><Tag>{t.sessions} جلسة</Tag>
                </div>
                <p className="small muted mt8">{t.bio}</p>
                <div className="pill-row mt8">{t.certs.map((c) => <Tag key={c}>{c}</Tag>)}</div>
              </div>
            </div>
          </Card>
          <Card>
            <CardHead title="مواعيد متاحة" />
            {t.availability.map((a) => (
              <div key={a.day} style={{ marginBottom: 12 }}>
                <b className="small">{a.day}</b>
                <div className="slots mt8">
                  {a.slots.map((s) => <div className="slot" key={s} onClick={() => navigate('booking', { trainer: t.id, time: s })}>{s}</div>)}
                </div>
              </div>
            ))}
          </Card>
        </div>
        <Card>
          <CardHead title="احجز معاه" />
          <p className="small muted">سعر الجلسة {money(t.price)} — بتتأكد فورًا بعد الحجز.</p>
          <Btn kind="primary" full onClick={() => navigate('booking', { trainer: t.id })}>احجز جلسة</Btn>
          <Btn kind="ghost" full onClick={() => navigate('trainers')}>رجوع للمدربين</Btn>
        </Card>
      </div>
    </Shell>
  );
}
