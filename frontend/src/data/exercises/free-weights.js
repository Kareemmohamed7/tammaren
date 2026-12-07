// أوزان حرة — كل تمرين له فيديو حقيقي محلي (public/media) وصورة غلاف
const CREDIT = 'فيديو: Wikimedia Commons — CC BY-SA';

export const FREE_WEIGHTS = [
  {
    id: 'barbell-squat', name: 'سكوات بالبار', nameEn: 'Barbell Back Squat',
    category: 'free', muscle: 'legs', equipment: 'بار + أوزان', level: 'intermediate',
    video: 'media/squat.mp4', poster: 'media/squat.jpg',
    sets: 4, reps: '8–10', rest: 120, weight: '60–80% من أقصى وزن',
    steps: ['قف والبار على أعلى الظهر مش على الرقبة', 'افتح رجليك بعرض الكتف شوية زيادة', 'انزل بالحوض لتحت لحد ما الفخذ يوازي الأرض', 'اطلع بدفع الأرض بكعبك مع شد البطن'],
    mistakes: ['نزول الركبة لجوّه بشكل مبالغ', 'تقويس الظهر تحت الحمل', 'رفع الكعب عن الأرض'],
    note: 'لو عندك ضغط مرتفع، خُد نفس طبيعي وما تحبسش النفس تحت الحمل.',
    alternatives: ['leg-press'],
    credit: CREDIT
  },
  {
    id: 'bench-press', name: 'بنش برس بالبار', nameEn: 'Barbell Bench Press',
    category: 'free', muscle: 'chest', equipment: 'بار + بنش', level: 'intermediate',
    video: 'media/bench-press.mp4', poster: 'media/bench-press.jpg',
    sets: 4, reps: '8–10', rest: 120, weight: '60–75% من أقصى وزن',
    steps: ['استلقي وثبّت الكتفين والرجلين على الأرض', 'قبضة أوسع من الكتف شوية', 'نزّل البار لحد منتصف الصدر بتحكم', 'ادفع لفوق من غير ما ترفع الحوض'],
    mistakes: ['رفع الحوض عن البنش', 'نزول البار على الرقبة', 'فتح الكوع لـ90 درجة بالكامل'],
    note: 'لو عندك ضغط مرتفع، ابدأ بأوزان خفيفة وكرر أكثر، وتوقف لو حسّيت بدوخة.',
    alternatives: ['push-up', 'incline-press'],
    credit: CREDIT
  },
  {
    id: 'deadlift', name: 'رفعة ميتة', nameEn: 'Deadlift',
    category: 'free', muscle: 'back', equipment: 'بار + أوزان', level: 'advanced',
    video: 'media/deadlift.mp4', poster: 'media/deadlift.jpg',
    sets: 3, reps: '5–6', rest: 150, weight: '70–80% من أقصى وزن',
    steps: ['البار قريب من السمانة', 'امسك البار وقفل ظهرك قبل الرفع', 'ادفع الأرض برجلك وارفع البار ملاصق لجسمك', 'انزل بنفس المسار ببطء'],
    mistakes: ['تقويس الظهر', 'رفع البار بعيد عن الجسم', 'الاعتماد على الظهر بدل الرجل'],
    note: 'لو عندك مشكلة في الضغط، خلي الوزن معتدل وخُد راحة كافية بين المجموعات.',
    alternatives: ['lat-pulldown'],
    credit: CREDIT
  },
  {
    id: 'shoulder-press', name: 'كتف برس بالبار', nameEn: 'Barbell Shoulder Press',
    category: 'free', muscle: 'shoulders', equipment: 'بار + أوزان', level: 'intermediate',
    video: 'media/shoulder-press.mp4', poster: 'media/shoulder-press.jpg',
    sets: 4, reps: '8–10', rest: 90, weight: 'وزن متوسط',
    steps: ['قف والبار عند أعلى الصدر', 'شد البطن وثبّت الحوض', 'ارفع البار لفوق لحد ما الكوع يقفل', 'نزّل بتحكم لنفس المكان'],
    mistakes: ['تقويس أسفل الظهر', 'استخدام دفعة من الرجل', 'نزول البار لتحت الرقبة'],
    note: 'لو عندك ضغط مرتفع، اطلع الزفير مع الرفع وما تحبسش النفس.',
    alternatives: ['db-shoulder-press'],
    credit: CREDIT
  },
  {
    id: 'db-shoulder-press', name: 'كتف برس بالدمبل', nameEn: 'Dumbbell Shoulder Press',
    category: 'free', muscle: 'shoulders', equipment: 'دمبل', level: 'beginner',
    video: 'media/db-shoulder-press.mp4', poster: 'media/db-shoulder-press.jpg',
    sets: 3, reps: '10–12', rest: 90, weight: 'دمبل متوسط',
    steps: ['اقعد على بنش بظهر مستقيم', 'الدمبل عند مستوى الأذن', 'ارفع لفوق من غير ما تقفل الكوع بقوة', 'نزّل ببطء'],
    mistakes: ['رفع الكتف ناحية الأذن', 'تسريع النزول', 'مدى حركة قصير'],
    note: 'مناسب كبداية لو الكتف حساس، ابدأ بوزن خفيف.',
    alternatives: ['shoulder-press'],
    credit: CREDIT
  },
  {
    id: 'ez-curl', name: 'بايسبس بالبار المتعرج', nameEn: 'EZ Bar Curl',
    category: 'free', muscle: 'arms', equipment: 'بار متعرج', level: 'beginner',
    video: 'media/ez-curl.mp4', poster: 'media/ez-curl.jpg',
    sets: 3, reps: '10–12', rest: 75, weight: 'وزن خفيف إلى متوسط',
    steps: ['قف والبار في إيدك بقبضة مريحة', 'الكوع ثابت جنب جسمك', 'اطلع البار بالبايسبس بس', 'نزّل ببطء لحد الامتداد الكامل'],
    mistakes: ['تحريك الكوع', 'استخدام دفعة من الظهر', 'نطاق حركة نصفي'],
    note: 'لو عندك سكر، خُد بالك من هبوط السكر بعد التمرين وخُد وجبة خفيفة بعده.',
    alternatives: ['pull-up'],
    credit: CREDIT
  },
  {
    id: 'farmer-walk', name: 'مشي المزارع', nameEn: 'Kettlebell Farmer Walk',
    category: 'free', muscle: 'full', equipment: 'كيتل بل', level: 'beginner',
    video: 'media/farmer-walk.mp4', poster: 'media/farmer-walk.jpg',
    sets: 3, reps: '30–40 متر', rest: 90, weight: 'وزنين متساويين',
    steps: ['امسك وزن في كل إيد', 'امشي بخطوة طبيعية وظهر مستقيم', 'ثبّت الكتف لتحت', 'حافظ على التنفس'],
    mistakes: ['ميل الجسم لجنب واحد', 'رفع الكتف', 'خطوات سريعة وغير ثابتة'],
    note: 'تمرين ضغط دم خفيف ومفيد للقلب، بس ابدأ بوزن صغير وقيس ضغطك قبل وبعد.',
    alternatives: ['kb-swing'],
    credit: CREDIT
  },
  {
    id: 'kb-swing', name: 'كيتل بل سوينج', nameEn: 'Kettlebell Swing',
    category: 'free', muscle: 'full', equipment: 'كيتل بل', level: 'intermediate',
    video: 'media/kb-swing.mp4', poster: 'media/kb-swing.jpg',
    sets: 4, reps: '12–15', rest: 90, weight: '12–16 كجم للبداية',
    steps: ['قف بمسافة أوسع من الكتف', 'الحركة من الحوض مش من الكوع', 'ادفع الحوض لقدام والكيتل يطلع لحد الصدر', 'خلي الظهر مستقيم طول الوقت'],
    mistakes: ['استخدام الكتف في الرفع', 'تقويس الظهر', 'نزول عميق بالركبة زي السكوات'],
    note: 'لو عندك ضغط مرتفع، خُد راحة أطول بين المجموعات وراقب التنفس.',
    alternatives: ['farmer-walk'],
    credit: CREDIT
  },
  {
    id: 'kb-snatch', name: 'كيتل بل سناتش', nameEn: 'Kettlebell Snatch',
    category: 'free', muscle: 'full', equipment: 'كيتل بل', level: 'advanced',
    video: 'media/kb-snatch.mp4', poster: 'media/kb-snatch.jpg',
    sets: 3, reps: '6–8 لكل إيد', rest: 120, weight: 'وزن خفيف',
    steps: ['ابدأ بتمرير الكيتل بين الرجلين', 'طلع بقوة من الحوض', 'لف الكيتل فوق الرأس بهدوء', 'نزّل بتحكم'],
    mistakes: ['ضرب الكيتل على الرسغ', 'الاعتماد على الكتف', 'فقدان التوازن'],
    note: 'مش تمرين بداية — اتعلمه مع مدرب الأول.',
    alternatives: ['kb-swing'],
    credit: CREDIT
  },
  {
    id: 'kb-swing-classic', name: 'كيتل بل سوينج (نسخة تقليدية)', nameEn: 'Conventional Kettlebell Swing',
    category: 'free', muscle: 'full', equipment: 'كيتل بل', level: 'beginner',
    video: 'media/kb-swing2.mp4', poster: 'media/kb-swing2.jpg',
    sets: 3, reps: '15', rest: 75, weight: '8–12 كجم للبداية',
    steps: ['قف والكيتل قدامك على الأرض', 'امسكه بإيدين وارجعه بين الرجلين', 'ادفع الحوض لقدام والكيتل يطلع لحد الصدر', 'خلي ظهرك مستقيم واتنفس'],
    mistakes: ['رفع بالكتف', 'تقويس الظهر', 'نزول بالركبة زي السكوات'],
    note: 'نسخة أهدى من السوينج العالي، مناسبة كبداية للكارديو والأوزان.',
    alternatives: ['kb-swing'],
    credit: CREDIT
  }
];
