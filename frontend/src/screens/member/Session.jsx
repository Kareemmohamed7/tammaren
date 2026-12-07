import { useEffect, useMemo, useRef, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Tag, Toast, useToast, Field, Loader } from '../../ui/components.jsx';
import { EXERCISES } from '../../data/exercises/index.js';
import { navigate } from '../../core/router.js';

export default function Session({ user, onLogout, route }) {
  const [plan, setPlan] = useState(null);
  const [dayIdx, setDayIdx] = useState(0);
  const [log, setLog] = useState({});
  const [rest, setRest] = useState(0);
  const [running, setRunning] = useState(false);
  const [startedAt] = useState(Date.now());
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const timer = useRef(null);

  useEffect(() => { api.getPlan().then((p) => { setPlan(p); if (p) setDayIdx(Math.max(0, p.days.findIndex((d) => d.id === route.params.get('day')))); }).catch(() => {}); }, []);

  useEffect(() => {
    if (!running) return;
    timer.current = setInterval(() => {
      setRest((r) => {
        if (r <= 1) { clearInterval(timer.current); setRunning(false); return 0; }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(timer.current);
  }, [running]);

  const day = plan && plan.days[dayIdx];
  const exId = route.params.get('exercise');

  const setEntry = (id, patch) => setLog((l) => ({ ...l, [id]: { ...(l[id] || { sets: [] }), ...patch } }));

  const addSet = (id, reps, weight, restSec) => {
    const cur = log[id] || { sets: [] };
    setEntry(id, { sets: [...cur.sets, { reps: Number(reps), weight: Number(weight) }] });
    setRest(Number(restSec) || 90); setRunning(true);
  };

  const finish = async () => {
    setBusy(true);
    try {
      const exercises = Object.entries(log).filter(([, v]) => v.sets.length).map(([exerciseId, v]) => ({ exerciseId, sets: v.sets }));
      await api.logSession({
        dayTitle: day ? day.title : 'تمرين حر',
        durationMin: Math.max(1, Math.round((Date.now() - startedAt) / 60000)),
        exercises, note
      });
      toast.show('تم تسجيل التمرين — تحفيز!');
      setTimeout(() => navigate('progress'), 800);
    } catch (e) { toast.show(e.message); }
    finally { setBusy(false); }
  };

  if (!plan) return <Shell user={user} onLogout={onLogout} title="تسجيل تمرين"><Loader /></Shell>;

  const list = exId ? [{ exerciseId: exId, sets: 3, reps: '10–12', rest: 90 }] : (day ? day.exercises : []);

  return (
    <Shell user={user} onLogout={onLogout} title="تسجيل التمرين" sub={day ? day.title : 'تمرين حر'}
      actions={<Btn kind="primary" size="sm" onClick={finish} disabled={busy}>إنهاء وحفظ</Btn>}>
      {!exId ? (
        <div className="days" style={{ marginBottom: 14 }}>
          {plan.days.map((d, i) => <div key={d.id} className={'day' + (i === dayIdx ? ' on' : '')} onClick={() => setDayIdx(i)}><span>{d.day}</span><b>{d.exercises.length}</b></div>)}
        </div>
      ) : null}

      <div className="split">
        <div className="stack">
          {list.map((row) => {
            const e = EXERCISES.find((x) => x.id === row.exerciseId);
            if (!e) return null;
            const entry = log[e.id] || { sets: [] };
            return (
              <Card key={e.id}>
                <div className="row between">
                  <div>
                    <b style={{ fontSize: 15 }}>{e.name}</b>
                    <div className="small muted">{row.sets} مجموعات × {row.reps} · راحة {row.rest} ث</div>
                  </div>
                  <Tag tone="brand">{entry.sets.length}/{row.sets}</Tag>
                </div>
                <div className="row wrap mt" style={{ gap: 8 }}>
                  <input className="input" style={{ width: 90 }} type="number" placeholder="تكرار" id={'r-' + e.id} />
                  <input className="input" style={{ width: 90 }} type="number" placeholder="وزن" id={'w-' + e.id} />
                  <Btn size="sm" kind="primary" onClick={() => {
                    const r = document.getElementById('r-' + e.id).value;
                    const w = document.getElementById('w-' + e.id).value;
                    if (!r) return toast.show('اكتب عدد التكرارات');
                    addSet(e.id, r, w, row.rest);
                    document.getElementById('r-' + e.id).value = '';
                  }}>سجّل مجموعة</Btn>
                  <Btn size="sm" onClick={() => navigate('exercise', { id: e.id })}>شوف الفيديو</Btn>
                </div>
                {entry.sets.length ? (
                  <div className="row wrap mt8" style={{ gap: 6 }}>
                    {entry.sets.map((s, i) => <Tag key={i}>مجموعة {i + 1}: {s.reps} × {s.weight || 0} كجم</Tag>)}
                  </div>
                ) : null}
              </Card>
            );
          })}
          <Card>
            <CardHead title="ملاحظة على التمرين" />
            <textarea className="input" placeholder="مثال: الضغط كان 130/85 قبل التمرين، الراحة كانت كويسة..." value={note} onChange={(e) => setNote(e.target.value)} />
          </Card>
        </div>

        <div className="stack">
          <div className="timer">
            <span className="small muted">مؤقت الراحة</span>
            <span className="clock">{String(Math.floor(rest / 60)).padStart(2, '0')}:{String(rest % 60).padStart(2, '0')}</span>
            <div className="bar"><i style={{ width: (running ? (rest / 90) * 100 : 0) + '%' }} /></div>
            <div className="row" style={{ gap: 8 }}>
              <Btn size="sm" onClick={() => { setRest(90); setRunning(true); }}>90 ث</Btn>
              <Btn size="sm" onClick={() => { setRest(120); setRunning(true); }}>120 ث</Btn>
              <Btn size="sm" onClick={() => { setRest(0); setRunning(false); }}>تصفير</Btn>
            </div>
          </div>
          <Card>
            <CardHead title="ملخص التمرين" />
            <div className="kv">
              <dt>المدة</dt><dd>{Math.max(1, Math.round((Date.now() - startedAt) / 60000))} دقيقة</dd>
              <dt>تمارين مسجلة</dt><dd>{Object.values(log).filter((v) => v.sets.length).length}</dd>
              <dt>مجموعات</dt><dd>{Object.values(log).reduce((s, v) => s + v.sets.length, 0)}</dd>
            </div>
            <Btn kind="primary" full onClick={finish} disabled={busy}>{busy ? '...' : 'إنهاء وحفظ التمرين'}</Btn>
          </Card>
        </div>
      </div>
      <Toast text={toast.text} />
    </Shell>
  );
}
