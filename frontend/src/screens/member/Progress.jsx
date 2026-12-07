import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Field, Stat, Chart, Toast, useToast, Loader } from '../../ui/components.jsx';
import { fmtDate, fmtDateShort } from '../../core/format.js';
import { bmi, bmiLabel } from '../../domain/plan.js';

export default function Progress({ user, onLogout }) {
  const [p, setP] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [form, setForm] = useState({ weight: '', waist: '', chest: '', arm: '' });
  const toast = useToast();

  const load = () => {
    api.getProfile().then(setP).catch(() => {});
    api.listSessions().then(setSessions).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  if (!p) return <Shell user={user} onLogout={onLogout} title="تقدمي"><Loader /></Shell>;

  const ms = p.measurements || [];
  const chart = ms.map((m) => ({ label: fmtDateShort(m.date), value: m.weight }));
  const delta = ms.length > 1 ? (ms[0].weight - p.weight).toFixed(1) : '0';
  const v = bmi(p.weight, p.height);

  const add = async () => {
    if (!form.weight) return toast.show('اكتب الوزن');
    try {
      const updated = await api.addMeasurement({ weight: Number(form.weight), waist: Number(form.waist) || 0, chest: Number(form.chest) || 0, arm: Number(form.arm) || 0 });
      setP(updated); setForm({ weight: '', waist: '', chest: '', arm: '' }); toast.show('تم تسجيل القياس');
    } catch (e) { toast.show(e.message); }
  };

  return (
    <Shell user={user} onLogout={onLogout} title="تقدمي" sub="الوزن والقياسات والتمارين المسجلة">
      <div className="grid g4">
        <Stat k="الوزن الحالي" v={p.weight + ' كجم'} sub={delta !== '0' ? 'نزلت ' + delta + ' كجم' : 'أول قياس'} />
        <Stat k="مؤشر الكتلة" v={v} sub={bmiLabel(v)} />
        <Stat k="تمارين مسجلة" v={sessions.length} sub="آخر 30 يوم" />
        <Stat k="قياسات" v={ms.length} sub="مسجلة" />
      </div>

      <div className="split mt">
        <Card>
          <CardHead title="تطور الوزن" />
          <Chart data={chart} format={(n) => n + 'كجم'} />
        </Card>
        <Card>
          <CardHead title="سجل قياس جديد" />
          <div className="form-grid">
            <Field label="الوزن (كجم)"><input className="input" type="number" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} /></Field>
            <Field label="الوسط (سم)"><input className="input" type="number" value={form.waist} onChange={(e) => setForm({ ...form, waist: e.target.value })} /></Field>
            <Field label="الصدر (سم)"><input className="input" type="number" value={form.chest} onChange={(e) => setForm({ ...form, chest: e.target.value })} /></Field>
            <Field label="الذراع (سم)"><input className="input" type="number" value={form.arm} onChange={(e) => setForm({ ...form, arm: e.target.value })} /></Field>
          </div>
          <Btn kind="primary" full onClick={add}>سجّل القياس</Btn>
        </Card>
      </div>

      <Card className="mt">
        <CardHead title="التمارين المسجلة" />
        {sessions.length ? sessions.slice(0, 8).map((s) => (
          <div className="item" key={s.id} style={{ marginBottom: 8 }}>
            <span className="thumb">{s.durationMin || 0}</span>
            <span><b>{s.dayTitle || 'تمرين'}</b><span>{fmtDate(s.date)} · {(s.exercises || []).length} تمارين · {s.durationMin || 0} دقيقة</span></span>
          </div>
        )) : <p className="small muted">مفيش تمارين مسجلة — سجّل أول تمرين من صفحة «تسجيل تمرين».</p>}
      </Card>
      <Toast text={toast.text} />
    </Shell>
  );
}
