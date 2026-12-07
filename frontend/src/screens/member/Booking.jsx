import { useEffect, useMemo, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Chip, Field, Tag, Toast, useToast } from '../../ui/components.jsx';
import { navigate } from '../../core/router.js';
import { money, todayISO } from '../../core/format.js';

export default function Booking({ user, onLogout, route }) {
  const [services, setServices] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [service, setService] = useState('training');
  const [trainerId, setTrainerId] = useState(route.params.get('trainer') || '');
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState(route.params.get('time') || '');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api.listServices().then(setServices).catch(() => {});
    api.listTrainers().then((list) => {
      setTrainers(list);
      setTrainerId((cur) => cur || (list[0] ? list[0].id : ''));
    }).catch(() => {});
  }, []);

  const trainer = trainers.find((t) => t.id === trainerId);

  // لو اليوم الحالي مفيش فيه مواعيد، ننقل لأقرب يوم متاح للمدرب
  const slotsFor = (t, d) => {
    if (!t) return [];
    const dayName = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][new Date(d).getDay()];
    const row = t.availability.find((a) => a.day === dayName);
    return row ? row.slots : [];
  };

  useEffect(() => {
    if (service !== 'training' || !trainer) return;
    if (slotsFor(trainer, date).length) return;
    for (let i = 1; i <= 7; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      if (slotsFor(trainer, iso).length) { setDate(iso); setTime(''); break; }
    }
  }, [trainerId, service, date]);
  const svc = services.find((s) => s.id === service);
  const slots = useMemo(() => {
    if (service !== 'training') return ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
    return slotsFor(trainer, date);
  }, [service, trainer, date]);

  const submit = async () => {
    if (!time) return toast.show('اختار وقت الأول');
    setBusy(true);
    try {
      const b = await api.createBooking({ service, trainerId: service === 'training' ? trainerId : null, date, time });
      toast.show('تم الحجز — كود ' + b.code);
      setTimeout(() => navigate('bookings'), 900);
    } catch (e) { toast.show(e.message); }
    finally { setBusy(false); }
  };

  return (
    <Shell user={user} onLogout={onLogout} title="الحجز" sub="تدريب شخصي · سبا · مساج · حجامة">
      <div className="split">
        <Card>
          <CardHead title="1. اختار الخدمة" />
          <div className="chips">
            {services.map((s) => <Chip key={s.id} on={service === s.id} onClick={() => { setService(s.id); setTime(''); }}>{s.name}</Chip>)}
          </div>
          {svc ? <p className="small muted mt8">{svc.desc} — {money(svc.price)} · {svc.minutes} دقيقة</p> : null}

          {service === 'training' ? (
            <div className="mt24">
              <CardHead title="2. اختار المدرب" />
              <div className="chips">
                {trainers.map((t) => <Chip key={t.id} on={trainerId === t.id} onClick={() => { setTrainerId(t.id); setTime(''); }}>{t.name}</Chip>)}
              </div>
            </div>
          ) : null}

          <div className="mt24">
            <CardHead title={service === 'training' ? '3. اليوم والوقت' : '2. اليوم والوقت'} />
            <Field label="التاريخ"><input className="input" type="date" value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }} /></Field>
            <div className="slots mt">
              {slots.length ? slots.map((s) => (
                <div key={s} className={'slot' + (time === s ? ' on' : '')} onClick={() => setTime(s)}>{s}</div>
              )) : <p className="small muted">مفيش مواعيد متاحة للمدرب في اليوم ده — جرّب يوم تاني.</p>}
            </div>
          </div>
        </Card>

        <Card>
          <CardHead title="ملخص الحجز" />
          <div className="kv">
            <dt>الخدمة</dt><dd>{svc ? svc.name : '—'}</dd>
            <dt>المدرب</dt><dd>{trainer ? trainer.name : (service === 'training' ? 'اختار مدرب' : 'الفريق')}</dd>
            <dt>التاريخ</dt><dd>{date}</dd>
            <dt>الوقت</dt><dd>{time || '—'}</dd>
            <dt>السعر</dt><dd>{svc ? money(svc.price) : '—'}</dd>
          </div>
          <Btn kind="primary" full disabled={busy} onClick={submit}>{busy ? 'جاري الحجز...' : 'تأكيد الحجز'}</Btn>
          <p className="tiny muted mt8">الحجز بيتم فورًا لو الوقت متاح. تقدر تلغيه من «حجوزاتي».</p>
        </Card>
      </div>
      <Toast text={toast.text} />
    </Shell>
  );
}
