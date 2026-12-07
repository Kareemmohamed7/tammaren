import { KB } from '../data/knowledge.js';
import { EXERCISES, byId } from '../data/exercises/index.js';
import { bmi, bmiLabel, planSummary } from './plan.js';

// محرك المساعد المعرفي — يشتغل بدون إنترنت وبدون مفتاح API
// أي محرك تاني (LLM) يركب مكانه بنفس التوقيع: answer(question, context) => {text, source}
export const assistantEngine = {
  id: 'knowledge-base',
  label: 'مساعد معرفي محلي',
  answer(question, ctx = {}) {
    const q = String(question || '').trim();
    if (!q) return { text: 'اكتب سؤالك وأنا أجاوب من بياناتك وخطتك.', source: 'assistant' };
    const norm = q.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    const has = (word) => norm.includes(word.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'));

    const hit = KB.find((k) => k.keywords.some(has));
    if (hit && hit.id === 'plan') {
      const p = ctx.plan;
      if (!p) return { text: 'لسه مفيش خطة متولدة. افتح صفحة «خطتي التدريبية» وولد الخطة من بياناتك وأنا أشرحها لك.', source: 'plan' };
      const days = p.days.map((d) => `${d.day}: ${d.title} — ${d.exercises.length} تمارين`).join('\n');
      return { text: `${planSummary(p)}\n\n${days}\n\n${p.notes.slice(0, 2).join('\n')}`, source: 'plan' };
    }
    if (hit) return { text: hit.answer, source: 'kb:' + hit.id };

    // أسئلة عن تمرين معين بالاسم
    const ex = EXERCISES.find((e) => has(e.name) || (e.nameEn && norm.includes(e.nameEn.toLowerCase().replace(/[^a-z ]/g, ''))));
    if (ex) {
      return {
        text: `${ex.name}: ${ex.sets} مجموعات × ${ex.reps}، راحة ${ex.rest} ثانية.\nخطوات: ${ex.steps.join(' — ')}.\nأخطاء شائعة: ${ex.mistakes.join(' — ')}.\n${ex.note}`,
        source: 'exercise:' + ex.id
      };
    }
    if (has('وزني') || has('وزن') || has('طولي') || has('bmi') || has('كتله')) {
      const p = ctx.profile;
      if (!p) return { text: 'لسه مفيش بيانات. كمّل ملفك الشخصي وأنا أحسب لك مؤشر الكتلة والسعرات.', source: 'profile' };
      const v = bmi(p.weight, p.height);
      return { text: `وزنك ${p.weight} كجم وطولك ${p.height} سم، ومؤشر كتلة الجسم ${v} (${bmiLabel(v)}). سعراتك اليومية المقترحة حوالي ${ctx.plan ? ctx.plan.dailyCalories : '—'} سعرة، والبروتين ${ctx.plan ? ctx.plan.protein : Math.round(p.weight * 1.4)} جرام. ده تقدير عام ومش تشخيص طبي.`, source: 'profile' };
    }
    return {
      text: 'مش لاقي إجابة مباشرة للسؤال ده في قاعدة المعرفة. جرّب تسأل عن: التمرين الصح لحالتك، البروتين، الراحة بين المجموعات، التخسيس أو التضخيم، أو حجز جلسة. ولو السؤال طبي، لازم ترجع لطبيبك — أنا مساعد رياضي مش بديل عن المختص.',
      source: 'fallback'
    };
  }
};

export const SUGGESTED_QUESTIONS = [
  'إيه الخطة المناسبة لوزني؟',
  'كم بروتين أحتاج في اليوم؟',
  'أتمرن إزاي وأنا عندي ضغط؟',
  'كم راحة بين المجموعات؟',
  'عايز أخس، أبدأ إزاي؟'
];
