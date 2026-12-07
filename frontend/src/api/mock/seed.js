import { TRAINERS } from '../../data/trainers.js';
import { generatePlan } from '../../domain/plan.js';

const iso = (d) => new Date(d).toISOString();
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
const monthsAgo = (n) => { const d = new Date(); d.setMonth(d.getMonth() - n); return d; };

export function buildSeed() {
  const trainers = TRAINERS.map((t, i) => ({
    ...t,
    userId: 'u-t' + (i + 1)
  }));

  const users = [
    { id: 'u-admin', name: 'مدير النظام', email: 'admin@smartgym.app', password: '123456', role: 'admin' },
    { id: 'u-owner', name: 'صاحب الجيم', email: 'owner@smartgym.app', password: '123456', role: 'owner' },
    ...trainers.map((t) => ({ id: t.userId, name: t.name, email: t.id + '@smartgym.app', password: '123456', role: 'trainer', trainerId: t.id })),
    { id: 'u-m1', name: 'كريم محمد', email: 'member@smartgym.app', password: '123456', role: 'member', memberId: 'm1' }
  ];

  const members = [
    {
      id: 'm1', userId: 'u-m1', name: 'كريم محمد', phone: '0106 864 2659',
      age: 24, height: 176, weight: 82, goal: 'fatloss', level: 'beginner',
      conditions: ['bp'], daysPerWeek: 4, trainerId: 't1',
      joinedAt: iso(monthsAgo(2)), avatar: 'ك',
      measurements: [
        { date: daysAgo(56), weight: 88, waist: 98, chest: 104, arm: 34 },
        { date: daysAgo(28), weight: 85, waist: 95, chest: 103, arm: 34.5 },
        { date: daysAgo(0), weight: 82, waist: 92, chest: 103, arm: 35 }
      ]
    }
  ];

  const names = ['أحمد فتحي', 'محمود سيد', 'مصطفى علي', 'حسن إبراهيم', 'عمر خالد', 'طارق ياسر', 'زياد منير', 'سيف عادل'];
  names.forEach((n, i) => {
    members.push({
      id: 'm' + (i + 2), userId: 'u-m' + (i + 2), name: n, phone: '011' + (10000000 + i * 1234),
      age: 22 + (i % 9), height: 168 + (i % 12), weight: 68 + i * 3,
      goal: ['fatloss', 'muscle', 'fitness', 'strength'][i % 4], level: ['beginner', 'intermediate', 'advanced'][i % 3],
      conditions: i % 3 === 0 ? ['none'] : i % 3 === 1 ? ['bp'] : ['diabetes'],
      daysPerWeek: 3 + (i % 3), trainerId: trainers[i % trainers.length].id,
      joinedAt: iso(monthsAgo(1 + (i % 5))), avatar: n[0],
      measurements: [{ date: daysAgo(30), weight: 68 + i * 3, waist: 88 + i, chest: 100, arm: 33 }]
    });
  });
  members.forEach((m) => users.push({ id: m.userId, name: m.name, email: m.id + '@smartgym.app', password: '123456', role: 'member', memberId: m.id }));

  const plans = ['monthly', 'quarterly', 'yearly'];
  const prices = { monthly: 600, quarterly: 1600, yearly: 5500 };
  const subscriptions = members.map((m, i) => {
    if (m.id === 'm1') { // m1_active
      const st = new Date(); st.setDate(st.getDate() - 20);
      const en = new Date(); en.setDate(en.getDate() + 10);
      return { id: 'sub1', memberId: 'm1', plan: 'monthly', price: 600, start: st.toISOString().slice(0, 10), end: en.toISOString().slice(0, 10), status: 'active' };
    }
    const plan = plans[i % 3];
    const start = monthsAgo((i % 3) + 1);
    const end = new Date(start);
    if (plan === 'monthly') end.setMonth(end.getMonth() + 1);
    if (plan === 'quarterly') end.setMonth(end.getMonth() + 3);
    if (plan === 'yearly') end.setFullYear(end.getFullYear() + 1);
    return {
      id: 'sub' + (i + 1), memberId: m.id, plan, price: prices[plan],
      start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10),
      status: end > new Date() ? 'active' : 'expired'
    };
  });

  const payments = [];
  let payId = 1;
  for (let m = 3; m >= 0; m--) {
    members.forEach((member, i) => {
      if ((i + m) % 3 === 0) return;
      payments.push({
        id: 'pay' + payId++, memberId: member.id, amount: 400 + ((i * 37 + m * 53) % 600),
        method: ['كاش', 'فيزا', 'محفظة'][(i + m) % 3], type: ['subscription', 'session', 'service'][(i + m) % 3],
        date: new Date(monthsAgo(m).getFullYear(), monthsAgo(m).getMonth(), 5 + ((i * 3) % 20)).toISOString().slice(0, 10),
        invoice: 'INV-' + String(1000 + payId)
      });
    });
  }

  const attendance = [];
  for (let d = 0; d < 30; d++) {
    members.forEach((member, i) => {
      if ((d + i) % 3 === 0) {
        attendance.push({ id: 'att' + d + '-' + i, memberId: member.id, date: daysAgo(d), checkIn: '18:' + String(10 + (i * 7) % 45).padStart(2, '0') });
      }
    });
  }

  const bookings = [
    { id: 'b1', memberId: 'm1', trainerId: 't1', service: 'training', date: daysAgo(-2), time: '18:00', status: 'confirmed', code: 'SG-4821', price: 250 },
    { id: 'b2', memberId: 'm1', trainerId: null, service: 'massage', date: daysAgo(-5), time: '20:00', status: 'pending', code: 'SG-4822', price: 400 }
  ];

  const sessions = [
    {
      id: 's1', memberId: 'm1', date: daysAgo(2), dayTitle: 'كامل الجسم', durationMin: 52,
      exercises: [{ exerciseId: 'leg-press', sets: [{ reps: 12, weight: 40 }, { reps: 12, weight: 40 }, { reps: 10, weight: 45 }] }],
      note: 'التمرين كان كويس، ضغط الدم 125/80 قبل وبعد.'
    }
  ];

  const notes = [
    { id: 'n1', memberId: 'm1', trainerId: 't1', date: daysAgo(4), type: 'weekly-review', text: 'الأسبوع الأول كويس. زوّدنا الليج برس 5 كجم وخفضنا الراحة لـ90 ثانية. راقب الضغط قبل التمرين.' }
  ];

  const notifications = [
    { id: 'no1', memberId: 'm1', title: 'تجديد الاشتراك', body: 'اشتراكك الشهري بيخلص بعد 6 أيام.', date: daysAgo(0), read: false },
    { id: 'no2', memberId: 'm1', title: 'مراجعة المدرب', body: 'كابتن أحمد بعت لك مراجعة الأسبوع.', date: daysAgo(4), read: false }
  ];

  const m1 = members.find((m) => m.id === 'm1');
  const plan = { ...generatePlan(m1), memberId: 'm1' };
  return { users, members, trainers, subscriptions, payments, bookings, attendance, sessions, notes, notifications, plans: [plan] };
}
