const CREDIT = 'فيديو: Wikimedia Commons — CC BY-SA';

export const SPORTS = [
  {
    id: 'freestyle-swim', name: 'سباحة حرة', nameEn: 'Front Crawl',
    category: 'sports', muscle: 'full', equipment: 'حمام سباحة', level: 'intermediate',
    video: 'media/freestyle.mp4', poster: 'media/freestyle.jpg',
    sets: 6, reps: '50 متر', rest: 45, weight: '—',
    steps: ['خُد نفس لجنبك مش لقدام', 'لف الجسم مع الذراع', 'ادفع الماء من تحت', 'خلي رجلك حركة صغيرة مستمرة'],
    mistakes: ['رفع الرأس عالي', 'حبس النفس لفترة طويلة', 'رجول مش مرتخية'],
    note: 'السباحة من أفضل التمارين لو عندك مشاكل في المفاصل. لو عندك سكر، خُد حاجة خفيفة قبل النزول.',
    alternatives: ['butterfly-swim'],
    credit: CREDIT
  },
  {
    id: 'butterfly-swim', name: 'سباحة فراشة', nameEn: 'Butterfly Stroke',
    category: 'sports', muscle: 'full', equipment: 'حمام سباحة', level: 'advanced',
    video: 'media/butterfly.mp4', poster: 'media/butterfly.jpg',
    sets: 4, reps: '25 متر', rest: 60, weight: '—',
    steps: ['حركة موحدة بالإيدين', 'طلّع الكتف من الماء بسرعة', 'حركة دلفين بسيطة من الحوض', 'خُد نفس في التوقيت الصح'],
    mistakes: ['رفع الرأس لقدام', 'حركة رجل من الركبة بس', 'إجهاد سريع بدون تسخين'],
    note: 'تمرين شدة عالية — مش مناسب للبداية.',
    alternatives: ['freestyle-swim'],
    credit: CREDIT
  }
];
