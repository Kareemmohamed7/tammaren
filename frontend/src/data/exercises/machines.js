// أجهزة وكابل — فيديوهات حقيقية محلية
const CREDIT = 'فيديو: Wikimedia Commons — CC BY / CC BY-SA';

export const MACHINES = [
  {
    id: 'lat-pulldown', name: 'سحب أمامي (لات بول داون)', nameEn: 'Lat Pulldown',
    category: 'machines', muscle: 'back', equipment: 'جهاز كابل', level: 'beginner',
    video: 'media/lat-pulldown.mp4', poster: 'media/lat-pulldown.jpg',
    sets: 4, reps: '10–12', rest: 90, weight: 'وزن متوسط',
    steps: ['اقعد وثبّت الفخذ تحت الوسادة', 'امسك البار بقبضة أوسع من الكتف', 'اسحب البار لحد أعلى الصدر', 'ارجع ببطء من غير ما تفلت الوزن'],
    mistakes: ['السحب للخلف ورا الرقبة', 'استخدام تمايل الجسم', 'رفع الكتف ناحية الأذن'],
    note: 'لو عندك ضغط مرتفع، ما تحبسش النفس وقت السحب.',
    alternatives: ['pull-up'],
    credit: CREDIT
  },
  {
    id: 'leg-press', name: 'ليج برس 45 درجة', nameEn: '45° Leg Press',
    category: 'machines', muscle: 'legs', equipment: 'جهاز ليج برس', level: 'beginner',
    video: 'media/leg-press.mp4', poster: 'media/leg-press.jpg',
    sets: 4, reps: '10–12', rest: 120, weight: 'وزن متوسط إلى ثقيل',
    steps: ['اقعد وظهرك ملاصق للظهرية', 'حط رجلك بعرض الكتف على المنصة', 'انزل بتحكم لحد زاوية 90 درجة', 'ادفع من غير ما تقفل الركبة بقوة'],
    mistakes: ['رفع الحوض عن المقعد', 'قفل الركبة بعنف', 'نزول أعمق من المدى المريح'],
    note: 'لو عندك ضغط، اطلع الزفير مع الدفع.',
    alternatives: ['barbell-squat'],
    credit: CREDIT
  },
  {
    id: 'leg-extension', name: 'تمديد الرجل', nameEn: 'Leg Extension',
    category: 'machines', muscle: 'legs', equipment: 'جهاز', level: 'beginner',
    video: 'media/leg-extension.mp4', poster: 'media/leg-extension.jpg',
    sets: 3, reps: '12–15', rest: 75, weight: 'وزن خفيف',
    steps: ['اضبط المقعد بحيث الركبة على المحور', 'مد الرجل لفوق بتحكم', 'اثبت ثانية في الأعلى', 'نزّل ببطء'],
    mistakes: ['دفع الوزن بالجسم', 'مد سريع', 'وزن كبير يسبب ألم في الركبة'],
    note: 'مناسب كتمرين عزل بعد التمارين المركبة.',
    alternatives: ['leg-press'],
    credit: CREDIT
  },
  {
    id: 'incline-press', name: 'بنش مايل (إنكلاين)', nameEn: 'Incline Press',
    category: 'machines', muscle: 'chest', equipment: 'جهاز / بار', level: 'intermediate',
    video: 'media/incline-press.mp4', poster: 'media/incline-press.jpg',
    sets: 3, reps: '10–12', rest: 100, weight: 'وزن متوسط',
    steps: ['اضبط البنش على ميل 30–45 درجة', 'امسك البار بعرض الكتف', 'نزّل لحد أعلى الصدر', 'ادفع لفوق بتحكم'],
    mistakes: ['ميل كبير يحوّل التمرين للكتف', 'نزول البار على الرقبة', 'رفع الحوض'],
    note: 'بيشتغل أعلى الصدر أكتر من البنش المستوي.',
    alternatives: ['bench-press', 'push-up'],
    credit: CREDIT
  }
];
