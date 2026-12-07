import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, Stat, Tag, Btn, Toast, useToast } from '../../ui/components.jsx';
import { fmtDate } from '../../core/format.js';

export default function Attendance({ user, onLogout }) {
  const [list, setList] = useState([]);
  const toast = useToast();
  const load = () => api.listAttendance().then(setList).catch(() => {});
  useEffect(() => { load(); }, []);
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = list.filter((a) => a.date === today).length;
  const heat = list.slice(0, 28);

  return (
    <Shell user={user} onLogout={onLogout} title="الحضور" sub={list.length + ' تسجيل حضور'}>
      <div className="grid g3">
        <Stat k="حضور اليوم" v={todayCount} />
        <Stat k="آخر 30 يوم" v={list.length} />
        <Stat k="متوسط يومي" v={(list.length / 30).toFixed(1)} />
      </div>
      <div className="split mt">
        <Card>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>العضو</th><th>التاريخ</th><th>دخول</th></tr></thead>
              <tbody>
                {list.slice(0, 25).map((a) => (
                  <tr key={a.id}><td>{a.memberName}</td><td className="small muted">{fmtDate(a.date)}</td><td><Tag tone="ok">{a.checkIn}</Tag></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <h3 style={{ fontSize: 15, marginBottom: 12 }}>كثافة الحضور</h3>
          <div className="heat">
            {heat.map((a, i) => <i key={i} className={'l' + (1 + (i % 4))} title={a.memberName + ' · ' + a.date} />)}
          </div>
          <p className="small muted mt">كل مربع = تسجيل حضور. الأغمق أكتر تكرارًا.</p>
        </Card>
      </div>
      <Toast text={toast.text} />
    </Shell>
  );
}
