// كاليسثينيس — وزن الجسم، فيديوهات حقيقية
const CREDIT = 'فيديو: Wikimedia Commons — CC BY / CC BY-SA';

export const CALISTHENICS = [
  {
    id: 'push-up', name: 'ضغط أرض', nameEn: 'Push-up',
    category: 'calisthenics', muscle: 'chest', equipment: 'وزن الجسم', level: 'beginner',
    video: 'media/push-up.mp4', poster: 'media/push-up.jpg',
    sets: 3, reps: '10–15', rest: 60, weight: 'وزن الجسم',
    steps: ['كفوف تحت الكتف بمسافة أوسع شوية', 'جسمك خط مستقيم من الرأس للكعب', 'انزل لحد ما الصدر يقرب من الأرض', 'اطلع من غير ما ترفع الحوض'],
    mistakes: ['رفع الحوض لفوق', 'نزول نصفي', 'فتح الكوع لـ90 درجة'],
    note: 'لو عندك ضغط مرتفع، اتنفس بانتظام وما تحبسش نفسك.',
    alternatives: ['incline-press', 'bench-press'],
    credit: CREDIT
  },
  {
    id: 'pull-up', name: 'عقلة', nameEn: 'Pull-up',
    category: 'calisthenics', muscle: 'back', equipment: 'عقلة', level: 'advanced',
    video: 'media/pull-up.mp4', poster: 'media/pull-up.jpg',
    sets: 3, reps: '5–8', rest: 120, weight: 'وزن الجسم',
    steps: ['امسك البار بقبضة أوسع من الكتف', 'اسحب جسمك لحد ما ذقنك تعدي البار', 'نزّل بتحكم للامتداد الكامل', 'ما تتأرجحش'],
    mistakes: ['التأرجح', 'مدى حركة قصير', 'شد الرقبة لقدام'],
    note: 'لو مش قادر تعمل عقلة كاملة، استخدم مساعدة أو بديل السحب الأمامي.',
    alternatives: ['lat-pulldown'],
    credit: CREDIT
  },
  {
    id: 'leg-raises', name: 'رفع الرجلين معلّق', nameEn: 'Hanging Leg Raises',
    category: 'calisthenics', muscle: 'core', equipment: 'عقلة', level: 'intermediate',
    video: 'media/leg-raises.mp4', poster: 'media/leg-raises.jpg',
    sets: 3, reps: '8–12', rest: 75, weight: 'وزن الجسم',
    steps: ['امسك البار واتدلع بثبات', 'ارفع رجلك لفوق بتحكم', 'اثبت ثانية في الأعلى', 'نزّل ببطء من غير تأرجح'],
    mistakes: ['التأرجح', 'استخدام الدفع', 'رفع نصفي'],
    note: 'لو عندك ضغط، خُد راحة كافية بين المجموعات.',
    alternatives: ['sprawl'],
    credit: CREDIT
  },
  {
    id: 'burpee', name: 'بيربي', nameEn: 'Burpee',
    category: 'calisthenics', muscle: 'full', equipment: 'وزن الجسم', level: 'intermediate',
    video: 'media/burpee.mp4', poster: 'media/burpee.jpg',
    sets: 4, reps: '10–12', rest: 75, weight: 'وزن الجسم',
    steps: ['من الوقوف، انزل بكفوفك على الأرض', 'ارمي رجلك للخلف لوضع البلانك', 'اعمل ضغط صغير لو تقدر', 'ارجع واقف واقفز'],
    mistakes: ['تقويس الظهر', 'ترك الحوض ينزل في البلانك', 'سرعة من غير تحكم'],
    note: 'تمرين كارديو قوي — لو عندك ضغط مرتفع، خليه ببطء وخُد راحة أطول.',
    alternatives: ['sprawl', 'push-up'],
    credit: CREDIT
  },
  {
    id: 'sprawl', name: 'سبرول (بديل البيربي)', nameEn: 'Sprawl',
    category: 'calisthenics', muscle: 'full', equipment: 'وزن الجسم', level: 'beginner',
    video: 'media/sprawl.mp4', poster: 'media/sprawl.jpg',
    sets: 3, reps: '8–10', rest: 75, weight: 'وزن الجسم',
    steps: ['من الوقوف، حط كفوفك على الأرض', 'ارمي رجلك للخلف لوضع البلانك', 'ارجع رجلك تحت جسمك', 'قف من غير قفزة'],
    mistakes: ['هبوط الحوض', 'خطوات سريعة', 'توقف التنفس'],
    note: 'بديل أقل شدة من البيربي، مناسب لو الوزن عالي أو الضغط مش مستقر.',
    alternatives: ['burpee'],
    credit: CREDIT
  }
];
