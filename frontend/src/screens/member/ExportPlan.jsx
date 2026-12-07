import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Tag, Loader } from '../../ui/components.jsx';
import { EXERCISES } from '../../data/exercises/index.js';
import { BRAND } from '../../core/config.js';
import { fmtDate } from '../../core/format.js';

export default function ExportPlan({ user, onLogout }) {
  const [plan, setPlan] = useState(null);
  const [p, setP] = useState(null);
  useEffect(() => {
    api.getPlan().then(setPlan).catch(() => {});
    api.getProfile().then(setP).catch(() => {});
  }, []);

  if (!plan || !p) return <Shell user={user} onLogout={onLogout} title="تصدير الخطة"><Loader /></Shell>;

  return (
    <Shell user={user} onLogout={onLogout} title="تصدير الخطة PDF" sub="نسخة نظيفة تطبعها وتوديها للطبيب"
      actions={<Btn kind="primary" size="sm" className="no-print" onClick={() => window.print()}>اطبع / احفظ PDF</Btn>}>
      <Card>
        <div className="row between">
          <div>
            <h2 style={{ fontSize: 22 }}>{BRAND.name} — خطة تدريب</h2>
            <p className="small muted">{p.name} · {p.age} سنة · {p.height} سم · {p.weight} كجم · {fmtDate(new Date().toISOString())}</p>
          </div>
          <Tag tone="brand">{plan.goalName}</Tag>
        </div>

        <div className="grid g4 mt">
          <div className="card tight stat"><span className="k">الأيام</span><span className="v">{plan.daysPerWeek}</span></div>
          <div className="card tight stat"><span className="k">سعرات</span><span className="v" style={{ fontSize: 18 }}>{plan.dailyCalories}</span></div>
          <div className="card tight stat"><span className="k">بروتين</span><span className="v" style={{ fontSize: 18 }}>{plan.protein} جم</span></div>
          <div className="card tight stat"><span className="k">مؤشر الكتلة</span><span className="v">{plan.bmi}</span></div>
        </div>

        {plan.days.map((d) => (
          <div key={d.id} className="mt24">
            <h3 style={{ fontSize: 16 }}>{d.day} — {d.title}</h3>
            <table className="table mt8">
              <thead><tr><th>التمرين</th><th>مجموعات</th><th>تكرارات</th><th>راحة</th></tr></thead>
              <tbody>
                {d.exercises.map((x) => {
                  const e = EXERCISES.find((y) => y.id === x.exerciseId);
                  return <tr key={x.exerciseId}><td>{e ? e.name : x.exerciseId}</td><td>{x.sets}</td><td>{x.reps}</td><td>{x.rest} ث</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        ))}

        <div className="mt24">
          <h3 style={{ fontSize: 15 }}>ملاحظات صحية</h3>
          {plan.notes.map((n, i) => <p key={i} className="small" style={{ marginTop: 6 }}>• {n}</p>)}
          <p className="tiny muted mt">الحالة الصحية المسجلة: {(p.conditions || []).join(', ') || 'لا يوجد'} — الخطة عامة وآمنة ومش بديل عن الطبيب المختص.</p>
        </div>
      </Card>
      <p className="tiny muted mt no-print">للحفظ كـ PDF: اضغط «اطبع / احفظ PDF» واختار «حفظ كـ PDF» من نافذة الطباعة.</p>
    </Shell>
  );
}
