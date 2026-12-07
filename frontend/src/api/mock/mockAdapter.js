import { buildSeed } from './seed.js';
import { db, session as sessionStore } from '../../core/store.js';
import { EXERCISES } from '../../data/exercises/index.js';
import { TRAINERS, SERVICES } from '../../data/trainers.js';
import { generatePlan } from '../../domain/plan.js';
import { assistantEngine } from '../../domain/assistant.js';
import { revenueByMonth, revenueByType, attendanceRate, subscriptionsBreakdown } from '../../domain/reports.js';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));

// كل استدعاء بيمر من هنا: تحقق صلاحية + قراءة/كتابة قاعدة البيانات المحلية
export class MockAdapter {
  constructor() {
    if (!db.exists()) db.write(buildSeed());
    this.mode = 'mock';
  }

  get data() { return db.read() || buildSeed(); }
  save(next) { db.write(next); return next; }

  actor() {
    const s = sessionStore.get();
    if (!s) throw new Error('UNAUTHENTICATED');
    return s;
  }

  requireRole(roles) {
    const a = this.actor();
    if (!roles.includes(a.role)) throw new Error('FORBIDDEN');
    return a;
  }

  // ---------- auth ----------
  async login(email, password) {
    await wait();
    const data = this.data;
    const user = data.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase().trim());
    if (!user || user.password !== password) throw new Error('بيانات الدخول غير صحيحة');
    const s = { userId: user.id, name: user.name, email: user.email, role: user.role, memberId: user.memberId || null, trainerId: user.trainerId || null };
    sessionStore.set(s);
    return s;
  }

  async me() { return sessionStore.get(); }

  async logout() { sessionStore.clear(); return true; }

  async demoAccounts() {
    await wait(0);
    return [
      { role: 'member', email: 'member@smartgym.app', label: 'عضو' },
      { role: 'trainer', email: 't1@smartgym.app', label: 'مدرب' },
      { role: 'owner', email: 'owner@smartgym.app', label: 'صاحب الجيم' },
      { role: 'admin', email: 'admin@smartgym.app', label: 'مدير النظام' }
    ];
  }

  // ---------- member ----------
  async getProfile() {
    const a = this.requireRole(['member']);
    const m = this.data.members.find((x) => x.id === a.memberId);
    const sub = this.data.subscriptions.find((s) => s.memberId === a.memberId);
    const trainer = this.data.trainers.find((t) => t.id === m.trainerId) || null;
    return { ...m, subscription: sub || null, trainer };
  }

  async updateProfile(patch) {
    const a = this.requireRole(['member']);
    const data = this.data;
    const i = data.members.findIndex((x) => x.id === a.memberId);
    data.members[i] = { ...data.members[i], ...patch };
    this.save(data);
    return data.members[i];
  }

  async addMeasurement(m) {
    const a = this.requireRole(['member']);
    const data = this.data;
    const i = data.members.findIndex((x) => x.id === a.memberId);
    data.members[i].measurements = [...(data.members[i].measurements || []), { date: new Date().toISOString().slice(0, 10), ...m }];
    data.members[i].weight = Number(m.weight) || data.members[i].weight;
    this.save(data);
    return data.members[i];
  }

  async getPlan() {
    const a = this.requireRole(['member']);
    const p = this.data.plans.find((x) => x.memberId === a.memberId);
    return p || null;
  }

  async generatePlan() {
    const a = this.requireRole(['member']);
    const data = this.data;
    const m = data.members.find((x) => x.id === a.memberId);
    const plan = generatePlan(m);
    data.plans = data.plans.filter((p) => p.memberId !== a.memberId);
    data.plans.push({ ...plan, memberId: a.memberId });
    this.save(data);
    return plan;
  }

  async listExercises() { await wait(0); return EXERCISES; }

  async listTrainers() { await wait(0); return this.data.trainers.filter((t) => t.active !== false); }

  async listServices() { await wait(0); return SERVICES; }

  async listBookings() {
    const a = this.requireRole(['member', 'trainer', 'owner', 'admin']);
    const data = this.data;
    let list = data.bookings;
    if (a.role === 'member') list = list.filter((b) => b.memberId === a.memberId);
    if (a.role === 'trainer') list = list.filter((b) => b.trainerId === a.trainerId);
    return list.map((b) => ({
      ...b,
      memberName: (data.members.find((m) => m.id === b.memberId) || {}).name,
      trainerName: (data.trainers.find((t) => t.id === b.trainerId) || {}).name || 'الفريق'
    }));
  }

  async createBooking(payload) {
    const a = this.requireRole(['member']);
    await wait(200);
    const data = this.data;
    const clash = data.bookings.find((b) => b.trainerId === payload.trainerId && b.date === payload.date && b.time === payload.time && b.status !== 'cancelled');
    if (clash) throw new Error('الميعاد ده محجوز، اختار وقت تاني');
    const svc = SERVICES.find((s) => s.id === payload.service) || SERVICES[0];
    const b = {
      id: 'b' + Date.now(), memberId: a.memberId, trainerId: payload.trainerId || null,
      service: payload.service, date: payload.date, time: payload.time,
      status: 'confirmed', code: 'SG-' + Math.floor(1000 + Math.random() * 9000), price: svc.price
    };
    data.bookings.push(b);
    data.payments.push({ id: 'pay' + Date.now(), memberId: a.memberId, amount: svc.price, method: 'محفظة', type: 'service', date: payload.date, invoice: 'INV-' + Math.floor(2000 + Math.random() * 8000) });
    this.save(data);
    return b;
  }

  async cancelBooking(id) {
    const a = this.requireRole(['member', 'admin', 'owner']);
    const data = this.data;
    const b = data.bookings.find((x) => x.id === id);
    if (!b) throw new Error('الحجز غير موجود');
    if (a.role === 'member' && b.memberId !== a.memberId) throw new Error('FORBIDDEN');
    b.status = 'cancelled';
    this.save(data);
    return b;
  }

  // ---------- workout logging ----------
  async logSession(payload) {
    const a = this.requireRole(['member']);
    const data = this.data;
    const s = { id: 's' + Date.now(), memberId: a.memberId, date: new Date().toISOString().slice(0, 10), ...payload };
    data.sessions.push(s);
    data.attendance.push({ id: 'att' + Date.now(), memberId: a.memberId, date: s.date, checkIn: new Date().toTimeString().slice(0, 5) });
    this.save(data);
    return s;
  }

  async listSessions() {
    const a = this.requireRole(['member', 'trainer', 'owner', 'admin']);
    const data = this.data;
    let list = data.sessions;
    if (a.role === 'member') list = list.filter((s) => s.memberId === a.memberId);
    return list.slice().sort((x, y) => (x.date < y.date ? 1 : -1));
  }

  // ---------- trainer review ----------
  async listReviews() {
    const a = this.requireRole(['member', 'trainer', 'owner', 'admin']);
    const data = this.data;
    let list = data.notes.filter((n) => n.type === 'weekly-review');
    if (a.role === 'member') list = list.filter((n) => n.memberId === a.memberId);
    if (a.role === 'trainer') list = list.filter((n) => n.trainerId === a.trainerId);
    return list.map((n) => ({ ...n, trainerName: (data.trainers.find((t) => t.id === n.trainerId) || {}).name }));
  }

  async createReview(payload) {
    const a = this.requireRole(['trainer', 'admin']);
    const data = this.data;
    const n = { id: 'n' + Date.now(), trainerId: a.trainerId || payload.trainerId, date: new Date().toISOString().slice(0, 10), type: 'weekly-review', ...payload };
    data.notes.push(n);
    data.notifications.push({ id: 'no' + Date.now(), memberId: payload.memberId, title: 'مراجعة أسبوعية جديدة', body: 'المدرب بعت لك ملاحظات الأسبوع.', date: n.date, read: false });
    this.save(data);
    return n;
  }

  // ---------- trainer scope ----------
  async trainerMembers() {
    const a = this.requireRole(['trainer', 'admin', 'owner']);
    const data = this.data;
    let list = data.members;
    if (a.role === 'trainer') list = list.filter((m) => m.trainerId === a.trainerId);
    return list.map((m) => ({
      ...m,
      plan: data.plans.find((p) => p.memberId === m.id) || null,
      lastSession: (data.sessions.filter((s) => s.memberId === m.id).sort((x, y) => (x.date < y.date ? 1 : -1))[0]) || null
    }));
  }

  // ---------- admin / owner ----------
  async dashboard() {
    const a = this.requireRole(['admin', 'owner', 'trainer']);
    const data = this.data;
    const active = data.subscriptions.filter((s) => s.status === 'active').length;
    const month = new Date().toISOString().slice(0, 7);
    const monthRevenue = data.payments.filter((p) => p.date.startsWith(month)).reduce((s, p) => s + Number(p.amount), 0);
    return {
      members: data.members.length,
      trainers: data.trainers.length,
      activeSubscriptions: active,
      monthRevenue,
      totalRevenue: data.payments.reduce((s, p) => s + Number(p.amount), 0),
      attendanceRate: attendanceRate(data.attendance, data.members.length),
      todayAttendance: data.attendance.filter((x) => x.date === new Date().toISOString().slice(0, 10)).length,
      bookings: data.bookings.filter((b) => b.status !== 'cancelled').length,
      revenueByMonth: revenueByMonth(data.payments),
      revenueByType: revenueByType(data.payments),
      subscriptions: subscriptionsBreakdown(data.subscriptions)
    };
  }

  async listMembers() {
    this.requireRole(['admin', 'owner', 'trainer']);
    const data = this.data;
    return data.members.map((m) => ({
      ...m,
      subscription: data.subscriptions.find((s) => s.memberId === m.id) || null,
      trainerName: (data.trainers.find((t) => t.id === m.trainerId) || {}).name || '—'
    }));
  }

  async listSubscriptions() {
    this.requireRole(['admin', 'owner']);
    const data = this.data;
    return data.subscriptions.map((s) => ({ ...s, memberName: (data.members.find((m) => m.id === s.memberId) || {}).name }));
  }

  async renewSubscription(memberId, plan) {
    this.requireRole(['admin', 'owner']);
    const data = this.data;
    const prices = { monthly: 600, quarterly: 1600, yearly: 5500 };
    const start = new Date();
    const end = new Date();
    if (plan === 'monthly') end.setMonth(end.getMonth() + 1);
    if (plan === 'quarterly') end.setMonth(end.getMonth() + 3);
    if (plan === 'yearly') end.setFullYear(end.getFullYear() + 1);
    let sub = data.subscriptions.find((s) => s.memberId === memberId);
    const payload = { memberId, plan, price: prices[plan] || 600, start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10), status: 'active' };
    if (sub) Object.assign(sub, payload);
    else { sub = { id: 'sub' + Date.now(), ...payload }; data.subscriptions.push(sub); }
    data.payments.push({ id: 'pay' + Date.now(), memberId, amount: payload.price, method: 'كاش', type: 'subscription', date: payload.start, invoice: 'INV-' + Math.floor(3000 + Math.random() * 6000) });
    this.save(data);
    return sub;
  }

  async listPayments() {
    this.requireRole(['admin', 'owner']);
    const data = this.data;
    return data.payments.map((p) => ({ ...p, memberName: (data.members.find((m) => m.id === p.memberId) || {}).name }))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  async listAttendance() {
    this.requireRole(['admin', 'owner', 'trainer']);
    const data = this.data;
    return data.attendance.map((a) => ({ ...a, memberName: (data.members.find((m) => m.id === a.memberId) || {}).name }))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  async checkIn(memberId) {
    this.requireRole(['admin', 'owner', 'trainer']);
    const data = this.data;
    const rec = { id: 'att' + Date.now(), memberId, date: new Date().toISOString().slice(0, 10), checkIn: new Date().toTimeString().slice(0, 5) };
    data.attendance.push(rec);
    this.save(data);
    return rec;
  }

  async listTrainersAdmin() {
    this.requireRole(['admin', 'owner']);
    const data = this.data;
    return data.trainers.map((t) => ({ ...t, membersCount: data.members.filter((m) => m.trainerId === t.id).length }));
  }

  async addTrainer(payload) {
    this.requireRole(['admin', 'owner']);
    await wait(120);
    const name = String(payload?.name || '').trim();
    const specialty = String(payload?.specialty || '').trim();
    const phone = String(payload?.phone || '').replace(/\D/g, '');
    const services = Array.isArray(payload?.services) && payload.services.length ? payload.services : ['training'];
    const errors = [];
    if (name.length < 3) errors.push('اسم المدرب مطلوب (٣ حروف على الأقل)');
    if (!specialty) errors.push('التخصص مطلوب');
    if (phone.length < 10) errors.push('رقم الموبايل مطلوب ويكون أرقام صحيحة (مثال: 01012345678)');
    if (errors.length) {
      const err = new Error(errors[0]);
      err.code = 'validation';
      err.errors = errors;
      throw err;
    }
    const data = this.data;
    const days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    const trainer = {
      id: 't' + Date.now(),
      name,
      title: specialty,
      specialty,
      phone,
      bio: String(payload?.bio || '').trim() || 'مدرب جديد في فريق تمرّن.',
      image: String(payload?.image || '').trim() || 'img/trainer-1.jpg',
      years: 0,
      rating: 5,
      sessions: 0,
      price: Number(payload?.price) > 0 ? Number(payload.price) : 250,
      certs: [],
      services,
      active: true,
      availability: days.map((day) => ({ day, slots: ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'] }))
    };
    data.trainers.push(trainer);
    this.save(data);
    return trainer;
  }

  async deleteTrainer(id) {
    this.requireRole(['admin', 'owner']);
    await wait(120);
    const data = this.data;
    const trainer = data.trainers.find((t) => t.id === id);
    if (!trainer) throw new Error('المدرب غير موجود بالفعل');
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = data.bookings.filter((b) => b.trainerId === id && b.status !== 'cancelled' && String(b.date) >= today);
    if (upcoming.length) {
      const err = new Error('مش ممكن نحذف ' + trainer.name + ': عنده ' + upcoming.length + ' حجز قادم. تقدر توقفه مؤقتًا بدل الحذف عشان تاريخه يفضل محفوظ.');
      err.code = 'has_upcoming';
      err.upcoming = upcoming.length;
      throw err;
    }
    data.trainers = data.trainers.filter((t) => t.id !== id);
    data.members.forEach((m) => { if (m.trainerId === id) m.trainerId = null; });
    this.save(data);
    return { deleted: true };
  }

  async deactivateTrainer(id) {
    this.requireRole(['admin', 'owner']);
    await wait(120);
    const data = this.data;
    const trainer = data.trainers.find((t) => t.id === id);
    if (!trainer) throw new Error('المدرب غير موجود بالفعل');
    trainer.active = false;
    this.save(data);
    return { deactivated: true, id };
  }

  // ---------- assistant ----------
  async askAssistant(question, context) {
    await wait(250);
    return assistantEngine.answer(question, context || {});
  }

  async notifications() {
    const a = this.requireRole(['member']);
    return this.data.notifications.filter((n) => n.memberId === a.memberId).sort((x, y) => (x.date < y.date ? 1 : -1));
  }

  async resetDemo() { db.reset(); sessionStore.clear(); return true; }
}
