import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, CardHead, Stat, Chart, Btn, Tag } from '../../ui/components.jsx';
import { money, fmtNum } from '../../core/format.js';
import { PLAN_LABEL } from '../../domain/reports.js';

export default function Reports({ user, onLogout }) {
  const [d, setD] = useState(null);
  useEffect(() => { api.dashboard().then(setD).catch(() => {}); }, []);
  if (!d) return <Shell user={user} onLogout={onLogout} title="التقارير">جاري التحميل...</Shell>;

  const profit = d.totalRevenue * 0.62; // تقدير: 62% صافي بعد المصاريف التشغيلية

  return (
    <Shell user={user} onLogout={onLogout} title="التقارير" sub="الأرباح والحضور والاشتراكات"
      actions={<Btn kind="primary" size="sm" onClick={() => window.print()}>تصدير / طباعة</Btn>}>
      <div className="grid g4">
        <Stat k="إجمالي الإيراد" v={money(d.totalRevenue)} />
        <Stat k="صافي تقديري" v={money(profit)} sub="بعد 38% مصاريف" />
        <Stat k="إيراد الشهر" v={money(d.monthRevenue)} />
        <Stat k="معدل الحضور" v={d.attendanceRate + '%'} />
      </div>

      <div className="split mt">
        <Card>
          <CardHead title="الإيراد الشهري" />
          <Chart data={d.revenueByMonth.map((r) => ({ label: r.month.slice(2), value: r.total }))} format={(n) => fmtNum(n)} />
        </Card>
        <Card>
          <CardHead title="الإيراد حسب النوع" />
          {d.revenueByType.map((r) => (
            <div className="row between" key={r.type} style={{ marginBottom: 10 }}>
              <span className="small">{r.type === 'subscription' ? 'اشتراكات' : r.type === 'session' ? 'جلسات' : 'خدمات'}</span>
              <b>{money(r.total)}</b>
            </div>
          ))}
          <div className="mt">
            <CardHead title="الاشتراكات" />
            {d.subscriptions.map((s) => <div className="row between" key={s.plan} style={{ marginBottom: 8 }}><span className="small">{PLAN_LABEL[s.plan] || s.plan}</span><Tag>{s.count}</Tag></div>)}
          </div>
        </Card>
      </div>
    </Shell>
  );
}
