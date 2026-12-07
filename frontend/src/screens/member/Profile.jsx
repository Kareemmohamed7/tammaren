import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Field, Tag, Toast, useToast, Loader } from '../../ui/components.jsx';
import { GOALS, CONDITIONS, bmi, bmiLabel } from '../../domain/plan.js';
import { navigate } from '../../core/router.js';
import { fmtDate } from '../../core/format.js';

export default function Profile({ user, onLogout }) {
  const [p, setP] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => { api.getProfile().then(setP).catch(() => {}); }, []);
  if (!p) return <Shell user={user} onLogout={onLogout} title="ملفي الشخصي"><Loader /></Shell>;

  const set = (k, v) => setP({ ...p, [k]: v });
  const toggleCond = (id) => {
    const has = (p.conditions || []).includes(id);
    set('conditions', has ? p.conditions.filter((c) => c !== id) : [...(p.conditions || []).filter((c) => c !== 'none'), id]);
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.updateProfile({
        name: p.name, age: Number(p.age), height: Number(p.height), weight: Number(p.weight),
        goal: p.goal, level: p.level, daysPerWeek: Number(p.daysPerWeek), conditions: p.conditions, phone: p.phone
      });
      toast.show('تم حفظ البيانات');
    } catch (e) { toast.show(e.message); }
    finally { setSaving(false); }
  };

  const v = bmi(p.weight, p.height);

  return (
    <Shell user={user} onLogout={onLogout} title="ملفي الشخصي" sub="البيانات دي اللي الخطة بتتبني عليها"
      actions={<Btn kind="primary" size="sm" onClick={save} disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ'}</Btn>}>
      <div className="split">
        <Card>
          <CardHead title="البيانات الأساسية" />
          <div className="form-grid">
            <Field label="الاسم"><input className="input" value={p.name} onChange={(e) => set('name', e.target.value)} /></Field>
            <Field label="الموبايل"><input className="input" value={p.phone || ''} onChange={(e) => set('phone', e.target.value)} /></Field>
            <Field label="السن"><input className="input" type="number" value={p.age} onChange={(e) => set('age', e.target.value)} /></Field>
            <Field label="الطول (سم)"><input className="input" type="number" value={p.height} onChange={(e) => set('height', e.target.value)} /></Field>
            <Field label="الوزن (كجم)"><input className="input" type="number" value={p.weight} onChange={(e) => set('weight', e.target.value)} /></Field>
            <Field label="أيام التمرين في الأسبوع"><input className="input" type="number" min="2" max="6" value={p.daysPerWeek} onChange={(e) => set('daysPerWeek', e.target.value)} /></Field>
            <Field label="الهدف">
              <select className="input" value={p.goal} onChange={(e) => set('goal', e.target.value)}>
                {Object.entries(GOALS).map(([k, g]) => <option key={k} value={k}>{g.name}</option>)}
              </select>
            </Field>
            <Field label="المستوى">
              <select className="input" value={p.level} onChange={(e) => set('level', e.target.value)}>
                <option value="beginner">مبتدئ</option>
                <option value="intermediate">متوسط</option>
                <option value="advanced">متقدم</option>
              </select>
            </Field>
            <div className="full">
              <Field label="الحالة الصحية (بتعدّل الخطة)">
                <div className="pill-row">
                  {CONDITIONS.map((c) => (
                    <button type="button" key={c.id} className={'chip' + ((p.conditions || []).includes(c.id) ? ' on' : '')} onClick={() => toggleCond(c.id)}>{c.name}</button>
                  ))}
                </div>
              </Field>
            </div>
          </div>
          <div className="row mt" style={{ gap: 10 }}>
            <Btn kind="primary" onClick={save} disabled={saving}>حفظ البيانات</Btn>
            <Btn kind="ghost" onClick={() => navigate('plan')}>روح للخطة</Btn>
          </div>
        </Card>

        <div className="stack">
          <Card>
            <CardHead title="مؤشر كتلة الجسم" />
            <div className="row" style={{ gap: 16 }}>
              <div className="ring" style={{ '--p': Math.min(100, Math.round((v / 40) * 100)) }}>
                <div className="inner"><div><b>{v || '—'}</b><span>{bmiLabel(v)}</span></div></div>
              </div>
              <div className="small muted">الوزن {p.weight} كجم · الطول {p.height} سم<br />المؤشر تقدير عام ومش تشخيص طبي.</div>
            </div>
          </Card>
          <Card>
            <CardHead title="القياسات" />
            {(p.measurements || []).slice().reverse().slice(0, 4).map((m) => (
              <div className="item" key={m.date} style={{ marginBottom: 8 }}>
                <span className="thumb">{m.weight}</span>
                <span><b>{m.weight} كجم</b><span>وسط {m.waist} · صدر {m.chest} · ذراع {m.arm}</span></span>
                <span className="end small muted">{fmtDate(m.date)}</span>
              </div>
            ))}
            <Btn size="sm" onClick={() => navigate('progress')}>إضافة قياس جديد</Btn>
          </Card>
          <Card>
            <CardHead title="المدرب" />
            {p.trainer ? (
              <div className="item">
                <span className="thumb" style={{ overflow: 'hidden' }}><img className="avatar-img" src={p.trainer.image} alt="" /></span>
                <span><b>{p.trainer.name}</b><span>{p.trainer.title}</span></span>
                <span className="end"><Btn size="sm" onClick={() => navigate('trainer', { id: p.trainer.id })}>الملف</Btn></span>
              </div>
            ) : <p className="small muted">مفيش مدرب متخصص لسه.</p>}
          </Card>
        </div>
      </div>
      <Toast text={toast.text} />
    </Shell>
  );
}
