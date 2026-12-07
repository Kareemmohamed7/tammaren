import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, Stat, Tag } from '../../ui/components.jsx';
import { fmtDate, money } from '../../core/format.js';

export default function Payments({ user, onLogout }) {
  const [list, setList] = useState([]);
  useEffect(() => { api.listPayments().then(setList).catch(() => {}); }, []);
  const total = list.reduce((s, p) => s + Number(p.amount), 0);
  return (
    <Shell user={user} onLogout={onLogout} title="المدفوعات" sub={list.length + ' عملية'}>
      <div className="grid g3">
        <Stat k="إجمالي المدفوعات" v={money(total)} />
        <Stat k="عدد العمليات" v={list.length} />
        <Stat k="متوسط الفاتورة" v={money(list.length ? total / list.length : 0)} />
      </div>
      <Card className="mt">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>الفاتورة</th><th>العضو</th><th>النوع</th><th>الطريقة</th><th>المبلغ</th><th>التاريخ</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td className="tiny">{p.invoice}</td>
                  <td>{p.memberName}</td>
                  <td><Tag>{p.type === 'subscription' ? 'اشتراك' : p.type === 'session' ? 'جلسة' : 'خدمة'}</Tag></td>
                  <td>{p.method}</td>
                  <td><b>{money(p.amount)}</b></td>
                  <td className="small muted">{fmtDate(p.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </Shell>
  );
}
