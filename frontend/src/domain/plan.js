import { EXERCISES, byId } from '../data/exercises/index.js';

export const GOALS = {
  fatloss: { name: 'تنشيف وحرق دهون', kcal: -400, days: 4 },
  muscle: { name: 'تضخيم وبناء عضل', kcal: +250, days: 5 },
  strength: { name: 'قوة', kcal: +100, days: 4 },
  fitness: { name: 'لياقة عامة', kcal: 0, days: 3 }
};

export const CONDITIONS = [
  { id: 'bp', name: 'ضغط دم مرتفع' },
  { id: 'diabetes', name: 'سكري' },
  { id: 'back', name: 'مشكلة في الظهر' },
  { id: 'knee', name: 'مشكلة في الركبة' },
  { id: 'none', name: 'لا يوجد' }
];

export const bmi = (weight, heightCm) => {
  const h = Number(heightCm) / 100;
  if (!h || !weight) return 0;
  return Number((Number(weight) / (h * h)).toFixed(1));
};

export const bmiLabel = (v) => {
  if (!v) return '—';
  if (v < 18.5) return 'نقص وزن';
  if (v < 25) return 'وزن طبيعي';
  if (v < 30) return 'زيادة وزن';
  return 'سمنة';
};

export const dailyCalories = (p) => {
  // معادلة تقريبية (Mifflin-St Jeor للرجال) + معامل نشاط متوسط
  const w = Number(p.weight) || 70, h = Number(p.height) || 175, a = Number(p.age) || 25;
  const bmr = 10 * w + 6.25 * h - 5 * a + 5;
  const tdee = bmr * 1.45;
  const goal = GOALS[p.goal] || GOALS.fitness;
  return Math.round((tdee + goal.kcal) / 50) * 50;
};

const DAY_NAMES = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

// استبعاد التمارين اللي ما تناسبش الحالة أو المستوى
function allowed(ex, p) {
  const cond = p.conditions || [];
  if (cond.includes('knee') && ['barbell-squat', 'leg-extension', 'burpee'].includes(ex.id)) return false;
  if (cond.includes('back') && ['deadlift'].includes(ex.id)) return false;
  if (cond.includes('bp') && ex.level === 'advanced') return false;
  if (p.level === 'beginner' && ex.level === 'advanced') return false;
  return true;
}

function pick(ids, p) {
  return ids.map(byId).filter((e) => e && allowed(e, p));
}

const SPLITS = {
  full: [
    { title: 'كامل الجسم', ids: ['barbell-squat', 'bench-press', 'lat-pulldown', 'shoulder-press', 'leg-raises', 'farmer-walk'] },
    { title: 'كامل الجسم — تنويع', ids: ['leg-press', 'incline-press', 'lat-pulldown', 'db-shoulder-press', 'push-up', 'kb-swing'] },
    { title: 'كامل الجسم + كارديو', ids: ['leg-extension', 'pull-up', 'push-up', 'ez-curl', 'boxing-bag'] }
  ],
  push: [
    { title: 'صدر + كتف + ترايسبس', ids: ['bench-press', 'incline-press', 'db-shoulder-press', 'push-up', 'shoulder-press'] },
    { title: 'ظهر + بايسبس', ids: ['lat-pulldown', 'pull-up', 'deadlift', 'ez-curl', 'deadlift'] },
    { title: 'أرجل + بطن', ids: ['barbell-squat', 'leg-press', 'leg-extension', 'leg-raises', 'farmer-walk'] },
    { title: 'كارديو وحركة', ids: ['boxing-bag', 'burpee', 'kb-swing', 'kb-windmill'] }
  ],
  upper: [
    { title: 'الجزء العلوي', ids: ['bench-press', 'lat-pulldown', 'db-shoulder-press', 'deadlift', 'ez-curl', 'push-up'] },
    { title: 'الجزء السفلي', ids: ['barbell-squat', 'leg-press', 'leg-extension', 'leg-raises', 'farmer-walk'] },
    { title: 'كامل الجسم خفيف', ids: ['push-up', 'pull-up', 'kb-swing', 'sprawl'] }
  ]
};

export function generatePlan(profile) {
  const goal = GOALS[profile.goal] ? profile.goal : 'fitness';
  const goalCfg = GOALS[goal];
  const daysWanted = Math.min(6, Math.max(2, Number(profile.daysPerWeek) || goalCfg.days));
  const splitKey = daysWanted >= 4 ? (goal === 'muscle' || goal === 'strength' ? 'push' : 'upper') : 'full';
  const split = SPLITS[splitKey];
  const days = [];
  for (let i = 0; i < daysWanted; i++) {
    const tpl = split[i % split.length];
    const list = pick(tpl.ids, profile);
    if (!list.length) continue;
    days.push({
      id: 'd' + (i + 1),
      day: DAY_NAMES[i % DAY_NAMES.length],
      title: tpl.title,
      exercises: list.map((e) => ({
        exerciseId: e.id,
        sets: profile.level === 'beginner' ? 3 : 4,
        reps: e.reps,
        rest: e.rest
      }))
    });
  }

  const notes = [];
  const cond = profile.conditions || [];
  if (cond.includes('bp')) notes.push('الخطة معدّلة لضغط الدم: أوزان معتدلة، راحة أطول، ومن غير حبس نفس. قيس ضغطك قبل وبعد التمرين.');
  if (cond.includes('diabetes')) notes.push('خُد وجبة خفيفة قبل التمرين، وخُد معاك حاجة سكرية سريعة، وامشي 10 دقايق بعد الأكل.');
  if (cond.includes('back')) notes.push('استبعدنا الرفعة الميتة والسحب الأرضي. ركّز على تقوية عضلات وسط الجسم.');
  if (cond.includes('knee')) notes.push('استبعدنا السكوات بالبار وتمديد الرجل. البديل: ليج برس بمدى مريح.');
  if (profile.level === 'beginner') notes.push('أول أسبوعين وزن خفيف وتركيز على الحركة الصح. الزيادة 5% أسبوعيًا كحد أقصى.');
  notes.push('التوصيات عامة وآمنة ومش بديل عن استشارة الطبيب أو المختص.');

  return {
    id: 'plan-' + Date.now(),
    createdAt: new Date().toISOString(),
    goal,
    goalName: goalCfg.name,
    daysPerWeek: days.length,
    bmi: bmi(profile.weight, profile.height),
    dailyCalories: dailyCalories(profile),
    protein: Math.round((Number(profile.weight) || 70) * 1.4),
    days,
    notes
  };
}

export function planSummary(plan) {
  if (!plan) return 'مفيش خطة متولدة لحد الآن.';
  return `خطتك الحالية: ${plan.goalName} — ${plan.daysPerWeek} أيام في الأسبوع، سعرات يومية حوالي ${plan.dailyCalories} وسعرات بروتين ${plan.protein} جرام.`;
}
