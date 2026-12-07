import { useEffect, useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api } from '../../api/index.js';
import { Btn, Card, CardHead, Tag, Toast, useToast } from '../../ui/components.jsx';
import { navigate } from '../../core/router.js';
import { money, fmtDate } from '../../core/format.js';

const SERVICE = { training: 'تدريب شخصي', spa: 'سبا', massage: 'مساج', hijama: 'حجامة' };

export default function Bookings({ user, onLogout }) {
  const [list, setList] = useState([]);
  const toast = useToast();
  const load = () => api.listBookings().then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    try { await api.cancelBooking(id); toast.show('تم إلغاء الحجز'); load(); }
    catch (e) { toast.show(e.message); }
  };

  return (
    <Shell user={user} onLogout={onLogout} title="حجوزاتي" sub={list.length + ' حجز'}
      actions={<Btn kind="primary" size="sm" onClick={() => navigate('booking')}>حجز جديد</Btn>}>
      <Card>
        {list.length ? list.map((b) => (
          <div className="item" key={b.id} style={{ marginBottom: 10 }}>
            <span className="thumb">{(b.time || '').slice(0, 2)}</span>
            <span style={{ flex: 1 }}>
              <b>{SERVICE[b.service] || b.service} — {b.memberName || user.name}</b>
              <span>{b.trainerName} · {fmtDate(b.date)} · {b.time} · {money(b.price)}</span>
            </span>
            <span className="end">
              <Tag tone={b.status === 'confirmed' ? 'ok' : b.status === 'cancelled' ? 'danger' : 'gold'}>{b.status === 'confirmed' ? 'مؤكد' : b.status === 'cancelled' ? 'ملغي' : 'قيد التأكيد'}</Tag>
              {b.status !== 'cancelled' ? <div className="mt8"><Btn size="sm" onClick={() => cancel(b.id)}>إلغاء</Btn></div> : null}
            </span>
          </div>
        )) : <p className="small muted">مفيش حجوزات.</p>}
      </Card>
      <Toast text={toast.text} />
    </Shell>
  );
}
