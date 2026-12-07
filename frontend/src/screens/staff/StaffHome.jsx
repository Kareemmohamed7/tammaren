import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, CardHead, Stat, Chart, Tag, Loader, Btn } from '../../ui/components.jsx';
import { navigate } from '../../core/router.js';
import { money, fmtNum } from '../../core/format.js';
import { PLAN_LABEL } from '../../domain/reports.js';

export default function StaffHome({ user, onLogout }) {
  const [d, setD] = useState(null);
  const [members, setMembers] = useState([]);
  useEffect(() => {
    api.dashboard().then(setD).catch(() => {});
    if (user.role === 'trainer') api.trainerMembers().then(setMembers).catch(() => {});
  }, [user.role]);

  const title = user.role === 'trainer' ? 'لوحة المدرب' : user.role === 'owner' ? 'لوحة الجيم' : 'لوحة النظام';

  if (user.role === 'trainer') {
    return (
      <Shell user={user} onLogout={onLogout} title={title} sub="أعضاؤك ومراجعاتهم">
        <div className="grid g3">
          <Stat k="أعضائي" v={members.length} sub="عضو مسند لك" />
          <Stat k="مراجعات" v={members.filter((m) => m.plan).length} sub="عندهم خطة" />
          <Stat k="آخر تمرين" v={members[0] && members[0].lastSession ? members[0].lastSession.date : '—'} />
        </div>
        <Card className="mt">
          <CardHead title="الأعضاء" more="الكل" onMore={() => navigate('members')} />
          {members.slice(0, 6).map((m) => (
            <div className="item" key={m.id} style={{ marginBottom: 8 }}>
              <span className="thumb">{m.avatar}</span>
              <span><b>{m.name}</b><span>{m.goal} · {m.level} · {m.conditions.join(', ')}</span></span>
              <span className="end"><Tag tone={m.plan ? 'ok' : 'gold'}>{m.plan ? 'خطة موجودة' : 'محتاج خطة'}</Tag></span>
            </div>
          ))}
        </Card>
      </Shell>
    );
  }

  return (
    <Shell user={user} onLogout={onLogout} title={title} sub="نظرة شاملة على الجيم">
      {!d ? <Loader lines={4} /> : (
        <>
          <div className="grid g4">
            <Stat k="الأعضاء" v={d.members} sub={d.activeSubscriptions + ' اشتراك نشط'} />
            <Stat k="إيراد الشهر" v={money(d.monthRevenue)} sub={'الإجمالي ' + money(d.totalRevenue)} />
            <Stat k="حضور اليوم" v={d.todayAttendance} sub={'معدل ' + d.attendanceRate + '%'} />
            <Stat k="حجوزات" v={d.bookings} sub="نشطة" />
          </div>
          <div className="split mt">
            <Card>
              <CardHead title="الإيراد الشهري" more="التقارير" onMore={() => navigate('reports')} />
              <Chart data={d.revenueByMonth.map((r) => ({ label: r.month.slice(2), value: r.total }))} format={(n) => fmtNum(n)} />
            </Card>
            <div className="stack">
              <Card>
                <CardHead title="الاشتراكات" more="إدارة" onMore={() => navigate('subscriptions')} />
                {d.subscriptions.map((s) => (
                  <div className="row between" key={s.plan} style={{ marginBottom: 8 }}>
                    <span className="small">{PLAN_LABEL[s.plan] || s.plan}</span><Tag>{s.count}</Tag>
                  </div>
                ))}
              </Card>
              <Card>
                <CardHead title="إجراءات سريعة" />
                <div className="pill-row">
                  <Btn size="sm" onClick={() => navigate('members')}>الأعضاء</Btn>
                  <Btn size="sm" onClick={() => navigate('payments')}>المدفوعات</Btn>
                  <Btn size="sm" onClick={() => navigate('attendance')}>الحضور</Btn>
                  <Btn size="sm" onClick={() => navigate('reports')}>التقارير</Btn>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </Shell>
  );
}
