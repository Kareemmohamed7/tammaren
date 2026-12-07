import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, Tag, Loader } from '../../ui/components.jsx';
import { navigate } from '../../core/router.js';
import { money } from '../../core/format.js';

export default function Trainers({ user, onLogout }) {
  const [list, setList] = useState(null);
  useEffect(() => { api.listTrainers().then(setList).catch(() => {}); }, []);
  return (
    <Shell user={user} onLogout={onLogout} title="المدربين" sub="بيانات كل مدرب ومواعيده وأسعاره">
      {!list ? <Loader /> : (
        <div className="grid g3">
          {list.map((t) => (
            <Card key={t.id} className="tight">
              <div style={{ height: 170, borderRadius: 14, overflow: 'hidden', marginBottom: 12 }}>
                <img src={t.image} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <b style={{ fontSize: 15 }}>{t.name}</b>
              <div className="small muted">{t.title}</div>
              <div className="row wrap mt8" style={{ gap: 6 }}>
                <Tag tone="brand">{t.years} سنة خبرة</Tag>
                <Tag tone="gold">★ {t.rating}</Tag>
                <Tag>{money(t.price)} / جلسة</Tag>
              </div>
              <p className="small muted mt8" style={{ minHeight: 58 }}>{t.bio}</p>
              <div className="row mt" style={{ gap: 8 }}>
                <Btn kind="primary" size="sm" onClick={() => navigate('trainer', { id: t.id })}>الملف والحجز</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Shell>
  );
}
