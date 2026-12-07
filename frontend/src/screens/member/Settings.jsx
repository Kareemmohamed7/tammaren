import { useState } from 'react';
import Shell from '../../ui/shell.jsx';
import { api, API_MODE } from '../../api/index.js';
import { Btn, Card, CardHead, Tag, Toast, useToast } from '../../ui/components.jsx';
import { BRAND, CONFIG } from '../../core/config.js';

export default function Settings({ user, onLogout }) {
  const toast = useToast();
  const [dark] = useState(true);
  return (
    <Shell user={user} onLogout={onLogout} title="الإعدادات">
      <div className="split">
        <Card>
          <CardHead title="الحساب" />
          <div className="kv">
            <dt>الاسم</dt><dd>{user.name}</dd>
            <dt>البريد</dt><dd>{user.email}</dd>
            <dt>الدور</dt><dd>{user.role}</dd>
            <dt>الهاتف</dt><dd>{BRAND.supportPhone}</dd>
          </div>
        </Card>
        <div className="stack">
          <Card>
            <CardHead title="التطبيق" />
            <div className="row between"><span className="small">اسم المشروع</span><Tag tone="brand">{BRAND.name} · {BRAND.nameLatin}</Tag></div>
            <div className="row between mt8"><span className="small">طبقة البيانات</span><Tag>{API_MODE === 'http' ? 'API حقيقي' : 'وضع تجريبي (mock)'}</Tag></div>
            <div className="row between mt8"><span className="small">الوضع الليلي</span><Tag tone="ok">{dark ? 'مفعّل' : 'مقفول'}</Tag></div>
          </Card>
          <Card>
            <CardHead title="إعادة ضبط البيانات التجريبية" />
            <p className="small muted">بيمسح كل التعديلات المحلية ويرجع البيانات الأصلية.</p>
            <Btn kind="danger" onClick={async () => { await api.resetDemo(); toast.show('تمت إعادة الضبط — سجّل دخول من جديد'); setTimeout(() => onLogout(), 800); }}>إعادة ضبط</Btn>
          </Card>
        </div>
      </div>
      <Toast text={toast.text} />
    </Shell>
  );
}
