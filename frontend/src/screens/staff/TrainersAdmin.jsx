import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, CardHead, Tag, Btn, Toast, Field, Modal } from '../../ui/components.jsx';
import { money } from '../../core/format.js';

const EMPTY = { name: '', specialty: '', phone: '', image: '', bio: '', services: ['training'] };

export default function TrainersAdmin({ user, onLogout }) {
  const [list, setList] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [blocked, setBlocked] = useState(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const rows = await api.listTrainersAdmin();
    setList(rows);
  };

  useEffect(() => {
    load().catch(() => {});
    api.listServices().then(setServices).catch(() => {});
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const toggleService = (id) => setForm((f) => ({
    ...f,
    services: f.services.includes(id) ? f.services.filter((s) => s !== id) : [...f.services, id]
  }));

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    const local = [];
    if (form.name.trim().length < 3) local.push('اسم المدرب مطلوب (٣ حروف على الأقل)');
    if (!form.specialty.trim()) local.push('التخصص مطلوب');
    const digits = String(form.phone).replace(/\D/g, '');
    if (digits.length < 10) local.push('رقم الموبايل مطلوب ويكون أرقام صحيحة (مثال: 01012345678)');
    if (!form.services.length) local.push('اختار خدمة واحدة على الأقل يقدر المدرب يقدمها');
    if (local.length) { setErrors(local); return; }
    setSaving(true);
    try {
      await api.addTrainer({ ...form, phone: digits });
      setForm(EMPTY);
      setOpen(false);
      await load();
      setMsg('تمت إضافة المدرب، وبقى ظاهر في صفحة الحجز للأعضاء');
    } catch (err) {
      setErrors(err && err.errors && err.errors.length ? err.errors : [err?.message || 'مش قدرنا نضيف المدرب، جرّب تاني']);
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async () => {
    if (!confirm) return;
    try {
      await api.deleteTrainer(confirm.id);
      setConfirm(null);
      await load();
      setMsg('تم حذف المدرب');
    } catch (err) {
      setBlocked({ trainer: confirm, message: err?.message || 'مش ممكن نحذف المدرب دلوقتي' });
    }
  };

  const doDeactivate = async () => {
    if (!blocked) return;
    try {
      await api.deactivateTrainer(blocked.trainer.id);
      setBlocked(null);
      setConfirm(null);
      await load();
      setMsg('تم إيقاف المدرب مؤقتًا، وحجوزاته القديمة محفوظة');
    } catch (err) {
      setMsg(err?.message || 'مش قدرنا نوقف المدرب، جرّب تاني');
    }
  };

  const svcName = (id) => (services.find((s) => s.id === id) || {}).name || id;

  return (
    <Shell user={user} onLogout={onLogout} title="إدارة المدربين" sub={list.length + ' مدرب'}>
      <Toast text={msg} />

      <Card>
        <CardHead
          title="المدربين"
          more={<Btn kind="brand" onClick={() => { setForm(EMPTY); setErrors([]); setOpen(true); }}>+ إضافة مدرب</Btn>}
        />
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>المدرب</th><th>التخصص</th><th>الخدمات</th><th>الخبرة</th><th>التقييم</th><th>السعر</th><th>الأعضاء</th><th>الحالة</th><th></th></tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <td>
                    <b>{t.name}</b>
                    <div className="tiny muted">{t.title}</div>
                    {t.phone ? <div className="tiny muted">{t.phone}</div> : null}
                  </td>
                  <td>{t.specialty}</td>
                  <td>
                    {(t.services && t.services.length ? t.services : ['training']).map((s) => (
                      <Tag key={s} tone="brand">{svcName(s)}</Tag>
                    ))}
                  </td>
                  <td>{t.years} سنة</td>
                  <td><Tag tone="gold">★ {t.rating}</Tag></td>
                  <td>{money(t.price)}</td>
                  <td><Tag tone="brand">{t.membersCount}</Tag></td>
                  <td>{t.active === false ? <Tag>موقوف</Tag> : <Tag tone="green">نشط</Tag>}</td>
                  <td>
                    <Btn kind="ghost" size="sm" onClick={() => { setBlocked(null); setConfirm(t); }}>حذف</Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {open ? (
        <Modal
          title="إضافة مدرب جديد"
          onClose={() => setOpen(false)}
          footer={(
            <>
              <Btn kind="soft" onClick={() => setOpen(false)}>إلغاء</Btn>
              <Btn kind="brand" onClick={submit} disabled={saving}>{saving ? 'بيتحفظ…' : 'حفظ المدرب'}</Btn>
            </>
          )}
        >
          <form onSubmit={submit}>
            {errors.length ? (
              <div className="alert danger" role="alert">
                <b>مش قدرنا نحفظ:</b>
                <ul>{errors.map((er) => <li key={er}>{er}</li>)}</ul>
              </div>
            ) : null}
            <Field label="اسم المدرب *">
              <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="مثال: كابتن كريم سيد" />
            </Field>
            <Field label="التخصص *" hint="مثال: قوة وحديد، كاليسثينيس، تأهيل حركي">
              <input className="input" value={form.specialty} onChange={(e) => set('specialty', e.target.value)} />
            </Field>
            <Field label="رقم الموبايل *">
              <input className="input" inputMode="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="01012345678" />
            </Field>
            <Field label="صورة المدرب" hint="مسار صورة أو رابط">
              <input className="input" value={form.image} onChange={(e) => set('image', e.target.value)} placeholder="img/trainer-1.jpg" />
            </Field>
            <Field label="نبذة قصيرة">
              <textarea className="input" rows="3" value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="خبرته وأسلوبه في التدريب" />
            </Field>
            <Field label="الخدمات اللي يقدمها *">
              <div className="row wrap">
                {services.map((s) => (
                  <Btn
                    key={s.id}
                    kind={form.services.includes(s.id) ? 'brand' : 'soft'}
                    size="sm"
                    onClick={() => toggleService(s.id)}
                  >
                    {s.name}
                  </Btn>
                ))}
              </div>
            </Field>
          </form>
        </Modal>
      ) : null}

      {confirm ? (
        <Modal
          title="تأكيد حذف المدرب"
          onClose={() => setConfirm(null)}
          footer={(
            <>
              <Btn kind="soft" onClick={() => setConfirm(null)}>إلغاء</Btn>
              <Btn kind="danger" onClick={doDelete}>احذف المدرب نهائيًا</Btn>
            </>
          )}
        >
          <p>متأكد إنك عايز تحذف <b>{confirm.name}</b>؟ الحذف مش بيترجع، وسجل المدرب هيختفي من القوائم.</p>
          {blocked ? (
            <div className="alert danger" role="alert">
              <p>{blocked.message}</p>
              <Btn kind="soft" onClick={doDeactivate}>أوقف المدرب مؤقتًا بدل الحذف</Btn>
            </div>
          ) : null}
        </Modal>
      ) : null}
    </Shell>
  );
}
