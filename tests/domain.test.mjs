import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'frontend', 'src');

const { EXERCISES, byId, CATEGORIES, MUSCLES } = await import(path.join(SRC, 'data/exercises/index.js'));
const { generatePlan, bmi, bmiLabel, dailyCalories, GOALS } = await import(path.join(SRC, 'domain/plan.js'));
const { assistantEngine } = await import(path.join(SRC, 'domain/assistant.js'));
const { revenueByMonth, revenueByType, attendanceRate, subscriptionsBreakdown } = await import(path.join(SRC, 'domain/reports.js'));

const profile = { name: 'كريم', age: 24, height: 176, weight: 82, goal: 'fatloss', level: 'beginner', conditions: ['bp'], daysPerWeek: 4 };

test('كل تمرين له فيديو وصورة موجودين فعلًا على الديسك', () => {
  for (const e of EXERCISES) {
    const v = path.join(ROOT, 'frontend', 'public', e.video);
    const p = path.join(ROOT, 'frontend', 'public', e.poster);
    assert.ok(fs.existsSync(v), 'فيديو مفقود: ' + e.video);
    assert.ok(fs.existsSync(p), 'صورة مفقودة: ' + e.poster);
    assert.ok(fs.statSync(v).size > 20000, 'فيديو صغير أو تالف: ' + e.video);
  }
});

test('كل تمرين مربوط بقسم وعضلة ومستوى معروفين، والمعرفات فريدة', () => {
  const ids = new Set();
  for (const e of EXERCISES) {
    assert.ok(!ids.has(e.id), 'معرف مكرر: ' + e.id);
    ids.add(e.id);
    assert.ok(CATEGORIES.some((c) => c.id === e.category), 'قسم غلط: ' + e.category);
    assert.ok(MUSCLES.some((m) => m.id === e.muscle), 'عضلة غلط: ' + e.muscle);
    assert.ok(['beginner', 'intermediate', 'advanced'].includes(e.level), 'مستوى غلط');
    assert.ok(Array.isArray(e.steps) && e.steps.length >= 3, 'خطوات ناقصة: ' + e.id);
    assert.ok(Array.isArray(e.mistakes) && e.mistakes.length >= 2, 'أخطاء ناقصة: ' + e.id);
  }
});

test('كل بديل مذكور موجود في المكتبة', () => {
  for (const e of EXERCISES) {
    for (const a of e.alternatives || []) assert.ok(byId(a), 'بديل غير موجود: ' + a + ' في ' + e.id);
  }
});

test('مؤشر كتلة الجسم والحسابات الأساسية', () => {
  assert.equal(bmi(82, 176), 26.5);
  assert.equal(bmiLabel(26.5), 'زيادة وزن');
  assert.ok(dailyCalories(profile) > 1500 && dailyCalories(profile) < 4000);
  const fat = dailyCalories({ ...profile, goal: 'fatloss' });
  const muscle = dailyCalories({ ...profile, goal: 'muscle' });
  assert.ok(muscle > fat, 'التضخيم لازم سعرات أعلى من التنشيف');
});

test('الخطة بتتولد بعدد الأيام المطلوب وكل تمارينها موجودة', () => {
  const plan = generatePlan(profile);
  assert.equal(plan.days.length, 4);
  assert.equal(plan.goalName, GOALS.fatloss.name);
  for (const d of plan.days) {
    assert.ok(d.exercises.length >= 3);
    for (const x of d.exercises) assert.ok(byId(x.exerciseId), 'تمرين غير موجود: ' + x.exerciseId);
  }
});

test('الضغط المرتفع يمنع التمارين المتقدمة ويضيف ملاحظة', () => {
  const plan = generatePlan(profile);
  for (const d of plan.days) for (const x of d.exercises) assert.notEqual(byId(x.exerciseId).level, 'advanced');
  assert.ok(plan.notes.some((n) => n.includes('ضغط')));
});

test('مشكلة الركبة تستبعد السكوات بالبار وتمديد الرجل', () => {
  const plan = generatePlan({ ...profile, conditions: ['knee'] });
  const ids = plan.days.flatMap((d) => d.exercises.map((x) => x.exerciseId));
  assert.ok(!ids.includes('barbell-squat'));
  assert.ok(!ids.includes('leg-extension'));
});

test('المساعد بيرد على أسئلة الحالة الصحية والخطة', () => {
  const bp = assistantEngine.answer('أتمرن إزاي وأنا عندي ضغط؟', {});
  assert.match(bp.text, /ضغط/);
  const plan = generatePlan(profile);
  const p = assistantEngine.answer('إيه خطتي؟', { profile, plan });
  assert.match(p.text, /خطتك/);
  assert.equal(p.source, 'plan');
});

test('المساعد بيرجع تنبيه أمان للسؤال الطبي المجهول', () => {
  const r = assistantEngine.answer('عندي سؤال غريب خالص عن حاجة مش موجودة', {});
  assert.match(r.text, /مش بديل|طبيب|مختص/);
});

test('تقارير الإيراد والحضور بتتحسب صح', () => {
  const payments = [
    { amount: 100, date: '2026-10-03', type: 'subscription' },
    { amount: 50, date: '2026-10-19', type: 'session' },
    { amount: 200, date: '2026-11-01', type: 'subscription' }
  ];
  const months = revenueByMonth(payments);
  assert.equal(months.length, 2);
  assert.equal(months[0].total, 150);
  assert.equal(months[1].total, 200);
  const types = revenueByType(payments);
  assert.equal(types.find((t) => t.type === 'subscription').total, 300);
  const today = new Date().toISOString().slice(0, 10);
  const rate = attendanceRate([{ date: today }, { date: today }], 2);
  assert.ok(rate > 0 && rate <= 100);
  assert.equal(subscriptionsBreakdown([{ plan: 'monthly' }, { plan: 'monthly' }, { plan: 'yearly' }]).length, 2);
});
