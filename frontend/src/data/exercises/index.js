import { FREE_WEIGHTS } from './free-weights.js';
import { MACHINES } from './machines.js';
import { CALISTHENICS } from './calisthenics.js';
import { CARDIO } from './cardio.js';
import { SPORTS } from './sports.js';
import { MOBILITY } from './mobility.js';
import { CATALOG_EXTRA } from './catalog-extra.js';
import { VIDEO } from './videos.js';
import { LEVELS } from './muscles.js';

// التمارين الإضافية بتدخل المكتبة بس لو عندها فيديو متأكد منه — مفيش تمرين بفيديو ميت.
const EXTRA = CATALOG_EXTRA
  .filter((x) => VIDEO[x.id] && VIDEO[x.id].type === 'embed')
  .map((x) => ({
    id: x.id,
    name: x.name,
    nameEn: x.nameEn,
    category: x.category,
    muscle: x.muscle,
    equipment: x.equipment,
    level: LEVELS[x.level] ? x.level : 'beginner',
    sets: x.sets,
    reps: x.reps,
    rest: x.rest,
    weight: 'حسب المستوى',
    steps: x.steps,
    mistakes: x.mistakes,
    note: x.note,
    embedUrl: VIDEO[x.id].src,
    poster: 'https://i.ytimg.com/vi/' + VIDEO[x.id].src.split('/embed/')[1] + '/mqdefault.jpg'
  }));

const ALL = [...MACHINES, ...FREE_WEIGHTS, ...CALISTHENICS, ...CARDIO, ...SPORTS, ...MOBILITY, ...EXTRA];

// قاعدة صارمة: أي تمرين بدون فيديو محلي أو مشغل مش بيتعرضش أصلاً.
export const EXERCISES = ALL.filter((e) => Boolean(e.video) || Boolean(e.embedUrl));

export const byId = (id) => EXERCISES.find((e) => e.id === id) || null;
export { MUSCLES, CATEGORIES, LEVELS } from './muscles.js';
