import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { navigate } from '../../core/router.js';
import { Btn, Card, CardHead, Stat, Tag, Bar, Loader } from '../../ui/components.jsx';
import { I } from '../../ui/icons.jsx';
import { bmi, bmiLabel } from '../../domain/plan.js';
import { fmtNum, money, fmtDate } from '../../core/format.js';
import { EXERCISES } from '../../data/exercises/index.js';

export default function Home({ user, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    Promise.all([api.getProfile(), api.getPlan(), api.listBookings(), api.notifications()])
      .then(([p, pl, b, n]) => { setProfile(p); setPlan(pl); setBookings(b); setNotes(n); })
      .catch(() => {});
  }, []);

  const today = new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  const b = profile ? bmi(profile.weight, profile.height) : 0;
  const nextBooking = bookings.filter((x) => x.status !== 'cancelled')[0];
  const todayPlan = plan ? plan.days[new Date().getDay() % plan.days.length] : null;

  return (
    <Shell user={user} onLogout={onLogout} title={'أهلاً ' + (user.name || '')} sub={today}
      actions={<Btn kind="primary" size="sm" onClick={() => navigate('session')} icon={<I.timer size={16} />}>ابدأ تمرين</Btn>}>
      {!profile ? <Loader lines={5} /> : (
        <>
          <div className="hero">
            <img className="hero-img" src="img/hero-gym.jpg" alt="" />
            <div className="hero-in">
              <Tag tone="brand">خطة {plan ? plan.goalName : 'لسه مش متولدة'}</Tag>
              <h2 className="mt8">{todayPlan ? 'النهارده: ' + todayPlan.title : 'ابدأ بولّد خطتك'}</h2>
              <p>{todayPlan ? todayPlan.exercises.length + ' تمارين في انتظارك — التمرين بياخد حوالي 45 دقيقة.' : 'كمّل ملفك الشخصي واضغط توليد الخطة عشان تبدأ.'}</p>
              <div className="row wrap">
                <Btn kind="primary" onClick={() => navigate(todayPlan ? 'session' : 'profile')}>
                  {todayPlan ? 'ابدأ التمرين' : 'كمّل ملفك'}
                </Btn>
                <Btn kind="ghost" onClick={() => navigate('plan')}>شوف الخطة</Btn>
              </div>
            </div>
          </div>

          <div className="grid g4 mt">
            <Stat k="الوزن الحالي" v={profile.weight + ' كجم'} sub={'آخر تحديث ' + fmtDate((profile.measurements || []).slice(-1)[0]?.date)} />
            <Stat k="مؤشر كتلة الجسم" v={b} sub={bmiLabel(b)} />
            <Stat k="الاشتراك" v={profile.subscription ? (profile.subscription.status === 'active' ? 'نشط' : 'منتهي') : '—'} sub={profile.subscription ? 'لحد ' + fmtDate(profile.subscription.end) : ''} />
            <Stat k="سعرات اليوم" v={plan ? fmtNum(plan.dailyCalories) : '—'} sub={plan ? 'بروتين ' + plan.protein + ' جم' : 'توليد الخطة يحسبها'} />
          </div>

          <div className="split mt">
            <div className="stack">
              <Card>
                <CardHead title="تمارين النهارده" more="كل الخطة" onMore={() => navigate('plan')} />
                {todayPlan ? todayPlan.exercises.slice(0, 5).map((ex) => {
                  const e = EXERCISES.find((x) => x.id === ex.exerciseId);
                  if (!e) return null;
                  return (
                    <div className="item" key={ex.exerciseId} style={{ marginBottom: 8, cursor: 'pointer' }} onClick={() => navigate('exercise', { id: e.id })}>
                      <span className="thumb"><I.dumbbell size={18} /></span>
                      <span style={{ flex: 1 }}>
                        <b>{e.name}</b>
                        <span>{ex.sets} مجموعات × {ex.reps} · راحة {ex.rest} ث</span>
                      </span>
                      <span className="end"><Tag>{e.muscle === 'full' ? 'كامل الجسم' : e.muscle}</Tag></span>
                    </div>
                  );
                }) : <p className="small muted">لسه مفيش خطة. اضغط «توليد الخطة».</p>}
              </Card>

              <Card>
                <CardHead title="آخر مراجعة من المدرب" more="كل المراجعات" onMore={() => navigate('reviews')} />
                {notes && notes.length ? (
                  <div className="item">
                    <span className="thumb"><I.star size={18} /></span>
                    <span style={{ flex: 1 }}><b>{notes[0].title}</b><span>{notes[0].body}</span></span>
                    <span className="end small muted">{fmtDate(notes[0].date)}</span>
                  </div>
                ) : <p className="small muted">مفيش مراجعات لسه.</p>}
              </Card>
            </div>

            <div className="stack">
              <Card>
                <CardHead title="حجزك الجاي" more="الحجز" onMore={() => navigate('booking')} />
                {nextBooking ? (
                  <>
                    <b style={{ fontSize: 15 }}>{nextBooking.service === 'training' ? 'جلسة تدريب شخصي' : nextBooking.service === 'spa' ? 'سبا' : nextBooking.service === 'massage' ? 'مساج' : 'حجامة'}</b>
                    <p className="small muted">{nextBooking.trainerName} · {fmtDate(nextBooking.date)} · {nextBooking.time}</p>
                    <div className="row between mt8"><Tag tone="brand">{nextBooking.code}</Tag><span className="small">{money(nextBooking.price)}</span></div>
                  </>
                ) : (
                  <>
                    <p className="small muted">مفيش حجز قادم.</p>
                    <Btn kind="primary" size="sm" onClick={() => navigate('booking')}>احجز جلسة</Btn>
                  </>
                )}
              </Card>

              <Card>
                <CardHead title="تقدمك" more="التفاصيل" onMore={() => navigate('progress')} />
                <div className="row between"><span className="small muted">من أول قياس</span><b>{profile.measurements && profile.measurements.length > 1 ? (profile.measurements[0].weight - profile.weight).toFixed(1) + ' كجم' : '—'}</b></div>
                <div className="mt8"><Bar value={plan ? 65 : 20} /></div>
                <p className="tiny muted mt8">الهدف: {plan ? plan.goalName : 'لسه'}</p>
              </Card>

              <Card>
                <CardHead title="اختصارات" />
                <div className="pill-row">
                  <Btn size="sm" onClick={() => navigate('library')}>مكتبة التمارين</Btn>
                  <Btn size="sm" onClick={() => navigate('assistant')}>اسأل المساعد</Btn>
                  <Btn size="sm" onClick={() => navigate('trainers')}>المدربين</Btn>
                  <Btn size="sm" onClick={() => navigate('export')}>تصدير الخطة PDF</Btn>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}
