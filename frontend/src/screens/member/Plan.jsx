import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Tag, Toast, useToast, Loader, Empty } from '../../ui/components.jsx';
import { navigate } from '../../core/router.js';
import { EXERCISES } from '../../data/exercises/index.js';
import { fmtNum } from '../../core/format.js';

export default function Plan({ user, onLogout }) {
  const [plan, setPlan] = useState(null);
  const [busy, setBusy] = useState(false);
  const [day, setDay] = useState(0);
  const toast = useToast();

  useEffect(() => { api.getPlan().then(setPlan).catch(() => {}); }, []);

  const gen = async () => {
    setBusy(true);
    try { const p = await api.generatePlan(); setPlan(p); setDay(0); toast.show('تم توليد الخطة على أساس بياناتك'); }
    catch (e) { toast.show(e.message); }
    finally { setBusy(false); }
  };

  const active = plan && plan.days[day];

  return (
    <Shell user={user} onLogout={onLogout} title="خطتي التدريبية" sub={plan ? plan.goalName + ' · ' + plan.daysPerWeek + ' أيام في الأسبوع' : 'لسه مفيش خطة'}
      actions={<Btn kind="primary" size="sm" onClick={gen} disabled={busy}>{busy ? 'جاري التوليد...' : (plan ? 'ولّد من جديد' : 'ولّد الخطة')}</Btn>}>
      {!plan ? (
        <Empty text="مفيش خطة متولدة لسه. الخطة بتتبني من سنك ووزنك وطولك وهدفك وحالتك الصحية."
          action={<Btn kind="primary" onClick={gen} disabled={busy}>{busy ? '...' : 'ولّد الخطة'}</Btn>} />
      ) : (
        <div className="split">
          <div className="stack">
            <Card>
              <div className="days">
                {plan.days.map((d, i) => (
                  <div key={d.id} className={'day' + (i === day ? ' on' : '')} onClick={() => setDay(i)}>
                    <span>{d.day}</span><b>{d.exercises.length}</b>
                  </div>
                ))}
              </div>
              {active ? (
                <div className="mt">
                  <div className="row between">
                    <h3>{active.title}</h3>
                    <Tag tone="brand">{active.exercises.length} تمارين</Tag>
                  </div>
                  {active.exercises.map((x) => {
                    const e = EXERCISES.find((y) => y.id === x.exerciseId);
                    if (!e) return null;
                    return (
                      <div className="item mt8" key={x.exerciseId} style={{ cursor: 'pointer' }} onClick={() => navigate('exercise', { id: e.id })}>
                        <span className="thumb" style={{ overflow: 'hidden', padding: 0 }}><img className="avatar-img" src={e.poster} alt="" /></span>
                        <span style={{ flex: 1 }}><b>{e.name}</b><span>{x.sets} × {x.reps} · راحة {x.rest} ث</span></span>
                        <span className="end"><Tag>{e.equipment}</Tag></span>
                      </div>
                    );
                  })}
                  <div className="row mt">
                    <Btn kind="primary" onClick={() => navigate('session', { day: active.id })}>ابدأ تمرين النهارده</Btn>
                    <Btn kind="ghost" onClick={() => navigate('export')}>تصدير PDF</Btn>
                  </div>
                </div>
              ) : null}
            </Card>
          </div>
          <div className="stack">
            <Card>
              <CardHead title="ملخص" />
              <div className="kv">
                <dt>الهدف</dt><dd>{plan.goalName}</dd>
                <dt>الأيام</dt><dd>{plan.daysPerWeek}</dd>
                <dt>سعرات يومية</dt><dd>{fmtNum(plan.dailyCalories)}</dd>
                <dt>بروتين</dt><dd>{plan.protein} جم</dd>
                <dt>مؤشر الكتلة</dt><dd>{plan.bmi}</dd>
              </div>
            </Card>
            <Card>
              <CardHead title="ملاحظات مهمة" />
              {plan.notes.map((n, i) => <p className="small muted" key={i} style={{ marginBottom: 8 }}>• {n}</p>)}
            </Card>
          </div>
        </div>
      )}
      <Toast text={toast.text} />
    </Shell>
  );
}
