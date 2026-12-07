import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Card, CardHead, Tag, Btn, Toast, useToast } from '../../ui/components.jsx';
import { fmtDate, money } from '../../core/format.js';
import { PLAN_LABEL } from '../../domain/reports.js';

export default function Subscriptions({ user, onLogout }) {
  const [list, setList] = useState([]);
  const [members, setMembers] = useState([]);
  const toast = useToast();
  const load = () => { api.listSubscriptions().then(setList).catch(() => {}); api.listMembers().then(setMembers).catch(() => {}); };
  useEffect(() => { load(); }, []);

  const renew = async (memberId, plan) => {
    try { await api.renewSubscription(memberId, plan); toast.show('تم تجديد الاشتراك'); load(); }
    catch (e) { toast.show(e.message); }
  };

  return (
    <Shell user={user} onLogout={onLogout} title="الاشتراكات" sub={list.length + ' اشتراك'}>
      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>العضو</th><th>النوع</th><th>السعر</th><th>من</th><th>إلى</th><th>الحالة</th><th>تجديد</th></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td><b>{s.memberName}</b></td>
                  <td>{PLAN_LABEL[s.plan] || s.plan}</td>
                  <td>{money(s.price)}</td>
                  <td>{fmtDate(s.start)}</td>
                  <td>{fmtDate(s.end)}</td>
                  <td><Tag tone={s.status === 'active' ? 'ok' : 'bad'}>{s.status === 'active' ? 'نشط' : 'منتهي'}</Tag></td>
                  <td>
                    <div className="pill-row">
                      <Btn size="sm" onClick={() => renew(s.memberId, 'monthly')}>شهري</Btn>
                      <Btn size="sm" onClick={() => renew(s.memberId, 'quarterly')}>3 شهور</Btn>
                      <Btn size="sm" onClick={() => renew(s.memberId, 'yearly')}>سنوي</Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Toast text={toast.text} />
    </Shell>
  );
}
