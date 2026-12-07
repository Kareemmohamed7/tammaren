import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, Tag, Btn, Toast, useToast } from '../../ui/components.jsx';
import { money } from '../../core/format.js';

export default function TrainersAdmin({ user, onLogout }) {
  const [list, setList] = useState([]);
  useEffect(() => { api.listTrainersAdmin().then(setList).catch(() => {}); }, []);
  return (
    <Shell user={user} onLogout={onLogout} title="إدارة المدربين" sub={list.length + ' مدرب'}>
      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>المدرب</th><th>التخصص</th><th>الخبرة</th><th>التقييم</th><th>السعر</th><th>الأعضاء</th></tr></thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <td><b>{t.name}</b><div className="tiny muted">{t.title}</div></td>
                  <td>{t.specialty}</td>
                  <td>{t.years} سنة</td>
                  <td><Tag tone="gold">★ {t.rating}</Tag></td>
                  <td>{money(t.price)}</td>
                  <td><Tag tone="brand">{t.membersCount}</Tag></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </Shell>
  );
}
