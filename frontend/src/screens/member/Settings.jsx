import { useState } from 'react';
import { useTheme } from '../../ui/theme.js';
import Shell from '../../ui/shell.jsx';
import { api, apiMode } from '../../api/index.js';
import { Btn, Card, CardHead, Tag, Toast, useToast } from '../../ui/components.jsx';
import { BRAND, CONFIG } from '../../core/config.js';

export default function Settings({ user, onLogout }) {
  const toast = useToast();
  const [theme, setTheme] = useTheme();
  const dark = theme === 'dark';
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
            <div className="row between mt8"><span className="small">طبقة البيانات</span><Tag>{apiMode() === 'http' ? 'API حقيقي' : 'وضع تجريبي (mock)'}</Tag></div>
            <div className="row between mt8">
              <span className="small">المظهر</span>
              <span className="row" style={{ gap: 10, alignItems: 'center' }}>
                <span className="small muted">{dark ? 'ليلي' : 'نهاري'}</span>
                <button className={'switch' + (dark ? ' on' : '')} onClick={() => setTheme(dark ? 'light' : 'dark')}
                  aria-label="تبديل المظهر" aria-pressed={dark} />
              </span>
            </div>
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
