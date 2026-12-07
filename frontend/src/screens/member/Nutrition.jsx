import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, CardHead, Stat, Bar, Tag } from '../../ui/components.jsx';
import { dailyCalories } from '../../domain/plan.js';
import { fmtNum } from '../../core/format.js';

const MEALS = [
  { name: 'الفطار', kcal: .25, items: ['3 بيض مسلوق', 'نص رغيف بلدي', 'كوب لبن', 'خيار وطماطم'] },
  { name: 'الغداء', kcal: .35, items: ['150 جم فراخ مشوية', 'كوب رز أو مكرونة', 'سلطة خضراء', 'زبادي'] },
  { name: 'سناك', kcal: .15, items: ['حفنة مكسرات', 'فاكهة', 'قهوة بدون سكر'] },
  { name: 'العشاء', kcal: .25, items: ['علبة تونة أو جبن قريش', 'خضار سوتيه', 'نص رغيف'] }
];

export default function Nutrition({ user, onLogout }) {
  const [p, setP] = useState(null);
  useEffect(() => { api.getProfile().then(setP).catch(() => {}); }, []);
  const kcal = p ? dailyCalories(p) : 2000;
  const protein = p ? Math.round(p.weight * 1.4) : 100;
  const water = p ? Math.round(p.weight * 35) : 2500;

  return (
    <Shell user={user} onLogout={onLogout} title="التغذية" sub="أرقام تقديرية عامة — مش بديل عن أخصائي تغذية">
      <div className="grid g4">
        <Stat k="سعرات يومية" v={fmtNum(kcal)} sub="تقدير حسب وزنك وهدفك" />
        <Stat k="بروتين" v={protein + ' جم'} sub="1.4 جم لكل كيلو" />
        <Stat k="مياه" v={fmtNum(water) + ' مل'} sub="حوالي 8 أكواب" />
        <Stat k="الهدف" v={p ? (p.goal === 'fatloss' ? 'تنشيف' : p.goal === 'muscle' ? 'تضخيم' : p.goal === 'strength' ? 'قوة' : 'لياقة') : '—'} />
      </div>

      <div className="split mt">
        <Card>
          <CardHead title="توزيع الوجبات" />
          {MEALS.map((m) => (
            <div key={m.name} style={{ marginBottom: 16 }}>
              <div className="row between"><b style={{ fontSize: 14 }}>{m.name}</b><Tag>{fmtNum(Math.round(kcal * m.kcal))} سعرة</Tag></div>
              <p className="small muted" style={{ marginTop: 4 }}>{m.items.join(' · ')}</p>
              <div className="mt8"><Bar value={m.kcal * 100} tone="teal" /></div>
            </div>
          ))}
        </Card>
        <div className="stack">
          <Card>
            <CardHead title="قواعد بسيطة" />
            <p className="small" style={{ lineHeight: 2 }}>
              • بروتين في كل وجبة.<br />
              • خضار في نص الطبق.<br />
              • قلل السكر والمقليات.<br />
              • اشرب مياه قبل الأكل.<br />
              • لو عندك سكر أو ضغط، خطة الأكل لازم يظبطها طبيبك.
            </p>
          </Card>
          <Card>
            <CardHead title="ممنوعات لازم تعرفها" />
            <p className="small muted">أنا مش بديل عن أخصائي تغذية أو طبيب. أي دايت قاسي أو مكمل لازم يكون بموافقة مختص، خصوصًا مع الضغط والسكر.</p>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
