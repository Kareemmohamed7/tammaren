import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Tag, VideoPlayer, Loader } from '../../ui/components.jsx';
import { navigate } from '../../core/router.js';
import { byId, MUSCLES, LEVELS, CATEGORIES } from '../../data/exercises/index.js';

export default function Exercise({ user, onLogout, route }) {
  const id = route.params.get('id');
  const [list, setList] = useState(null);
  useEffect(() => { api.listExercises().then(setList).catch(() => {}); }, []);
  const e = list ? byId(id) : null;

  if (!e) return <Shell user={user} onLogout={onLogout} title="تمرين"><Loader /></Shell>;

  return (
    <Shell user={user} onLogout={onLogout} title={e.name} sub={e.nameEn}
      actions={<Btn kind="primary" size="sm" onClick={() => navigate('session', { exercise: e.id })}>ابدأ التمرين</Btn>}>
      <div className="split">
        <div className="stack">
          <Card className="tight">
            <VideoPlayer src={e.video} poster={e.poster} title={e.name} embed={e.embedUrl} />
            <div className="row wrap mt" style={{ gap: 8 }}>
              <Tag tone="brand">{CATEGORIES.find((c) => c.id === e.category)?.name}</Tag>
              <Tag>{MUSCLES.find((m) => m.id === e.muscle)?.name}</Tag>
              <Tag>{e.equipment}</Tag>
              <Tag tone={LEVELS[e.level].tone}>{LEVELS[e.level].name}</Tag>
            </div>
            <div className="grid g4 mt" style={{ gap: 10 }}>
              <div className="card tight stat"><span className="k">مجموعات</span><span className="v">{e.sets}</span></div>
              <div className="card tight stat"><span className="k">تكرارات</span><span className="v" style={{ fontSize: 18 }}>{e.reps}</span></div>
              <div className="card tight stat"><span className="k">راحة</span><span className="v" style={{ fontSize: 18 }}>{e.rest} ث</span></div>
              <div className="card tight stat"><span className="k">الوزن</span><span className="v" style={{ fontSize: 13 }}>{e.weight}</span></div>
            </div>
          </Card>

          <Card>
            <CardHead title="خطوات التنفيذ" />
            <ol style={{ paddingInlineStart: 20, margin: 0, fontSize: 14, lineHeight: 2 }}>
              {e.steps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </Card>

          <Card>
            <CardHead title="أخطاء شائعة" />
            {e.mistakes.map((m, i) => <p key={i} className="small" style={{ color: 'var(--danger-fg)', marginBottom: 6 }}>✕ {m}</p>)}
          </Card>
        </div>

        <div className="stack">
          <Card>
            <CardHead title="ملاحظة لخطتك" />
            <p className="small">{e.note}</p>
            <p className="tiny muted mt8">التوصيات عامة وآمنة ومش بديل عن المختص.</p>
          </Card>
          <Card>
            <CardHead title="بدائل أسهل" />
            {(e.alternatives || []).map((altId) => {
              const a = byId(altId);
              if (!a) return null;
              return (
                <div className="item" key={altId} style={{ marginBottom: 8, cursor: 'pointer' }} onClick={() => navigate('exercise', { id: a.id })}>
                  <span className="thumb" style={{ overflow: 'hidden', padding: 0 }}><img className="avatar-img" src={a.poster} alt="" /></span>
                  <span><b>{a.name}</b><span>{a.equipment}</span></span>
                </div>
              );
            })}
          </Card>
          <Card>
            <CardHead title="المصدر" />
            <p className="tiny muted">{e.credit} — الفيديو محفوظ مع التطبيق وبيشتغل من غير إنترنت.</p>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
