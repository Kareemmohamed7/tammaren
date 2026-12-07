import { useEffect, useMemo, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Chip, Card, Tag, Loader } from '../../ui/components.jsx';
import { navigate } from '../../core/router.js';
import { MUSCLES, CATEGORIES, LEVELS } from '../../data/exercises/index.js';

export default function Library({ user, onLogout }) {
  const [list, setList] = useState(null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [muscle, setMuscle] = useState('all');

  useEffect(() => { api.listExercises().then(setList).catch(() => {}); }, []);

  const filtered = useMemo(() => {
    if (!list) return [];
    return list.filter((e) => {
      if (cat !== 'all' && e.category !== cat) return false;
      if (muscle !== 'all' && e.muscle !== muscle) return false;
      if (q && !(e.name.includes(q) || (e.nameEn || '').toLowerCase().includes(q.toLowerCase()))) return false;
      return true;
    });
  }, [list, q, cat, muscle]);

  return (
    <Shell user={user} onLogout={onLogout} title="مكتبة التمارين" sub={(list ? list.length : '...') + ' تمرين — كل تمرين بفيديو حقيقي'}>
      <Card className="tight">
        <div className="row wrap" style={{ gap: 10 }}>
          <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder="ابحث باسم التمرين أو العضلة..." value={q} onChange={(e) => setQ(e.target.value)} />
          <Tag>{filtered.length} نتيجة</Tag>
        </div>
        <div className="chips mt">
          <Chip on={cat === 'all'} onClick={() => setCat('all')}>الكل</Chip>
          {CATEGORIES.map((c) => <Chip key={c.id} on={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</Chip>)}
        </div>
        <div className="chips mt8">
          <Chip small on={muscle === 'all'} onClick={() => setMuscle('all')}>كل العضلات</Chip>
          {MUSCLES.map((m) => <Chip small key={m.id} on={muscle === m.id} onClick={() => setMuscle(m.id)}>{m.name}</Chip>)}
        </div>
      </Card>

      {!list ? <div className="mt"><Loader lines={4} /></div> : (
        <div className="grid g3 mt">
          {filtered.map((e) => (
            <a className="card tight" key={e.id} style={{ display: 'block', cursor: 'pointer' }} onClick={() => navigate('exercise', { id: e.id })}>
              <div style={{ height: 118, borderRadius: 13, overflow: 'hidden', marginBottom: 10, background: 'var(--surface-deep)', position: 'relative' }}>
                <img src={e.poster} alt={e.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,.18)' }}>
                  <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--brand)', display: 'grid', placeItems: 'center', color: 'var(--brand-ink)', fontSize: 15 }}>▶</span>
                </span>
              </div>
              <b style={{ fontSize: 14 }}>{e.name}</b>
              <div className="small muted">{MUSCLES.find((m) => m.id === e.muscle)?.name} · {e.nameEn}</div>
              <div className="row between mt8" style={{ gap: 6 }}>
                <Tag>{e.equipment}</Tag>
                <Tag tone={LEVELS[e.level].tone}>{LEVELS[e.level].name}</Tag>
              </div>
            </a>
          ))}
        </div>
      )}
      {list && !filtered.length ? <div className="card mt" style={{ textAlign: 'center', color: 'var(--muted)' }}>مفيش تمرين مطابق للفلتر ده.</div> : null}
    </Shell>
  );
}
