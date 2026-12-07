import { useEffect, useState } from 'react';
import { I } from './icons.jsx';
import { BRAND } from '../core/config.js';
import { navigate, currentRoute } from '../core/router.js';
import { api } from '../api/index.js';
import { useTheme } from './theme.js';

export const NAV = {
  member: [
    { group: 'التطبيق', items: [
      { id: 'home', label: 'الرئيسية', icon: 'home' },
      { id: 'plan', label: 'خطتي التدريبية', icon: 'plan' },
      { id: 'library', label: 'مكتبة التمارين', icon: 'dumbbell' },
      { id: 'nutrition', label: 'التغذية', icon: 'nutrition' },
      { id: 'trainers', label: 'المدربين', icon: 'users' },
      { id: 'booking', label: 'الحجز', icon: 'calendar' },
      { id: 'assistant', label: 'المساعد الذكي', icon: 'chat' },
      { id: 'session', label: 'تسجيل تمرين', icon: 'timer' },
      { id: 'progress', label: 'تقدمي', icon: 'chart' }
    ] },
    { group: 'الحساب', items: [
      { id: 'reviews', label: 'مراجعة المدرب', icon: 'star' },
      { id: 'settings', label: 'الإعدادات', icon: 'settings' }
    ] }
  ],
  trainer: [
    { group: 'المدرب', items: [
      { id: 'home', label: 'لوحة المدرب', icon: 'home' },
      { id: 'members', label: 'الأعضاء', icon: 'users' },
      { id: 'reviews', label: 'المراجعات', icon: 'star' },
      { id: 'bookings', label: 'مواعيدي', icon: 'calendar' },
      { id: 'settings', label: 'الإعدادات', icon: 'settings' }
    ] }
  ],
  owner: [
    { group: 'الإدارة', items: [
      { id: 'home', label: 'لوحة الجيم', icon: 'home' },
      { id: 'members', label: 'الأعضاء', icon: 'users' },
      { id: 'subscriptions', label: 'الاشتراكات', icon: 'card' },
      { id: 'payments', label: 'المدفوعات', icon: 'money' },
      { id: 'attendance', label: 'الحضور', icon: 'clock' },
      { id: 'reports', label: 'التقارير', icon: 'chart' },
      { id: 'settings', label: 'الإعدادات', icon: 'settings' }
    ] }
  ],
  admin: [
    { group: 'النظام', items: [
      { id: 'home', label: 'لوحة النظام', icon: 'home' },
      { id: 'members', label: 'الأعضاء', icon: 'users' },
      { id: 'trainers', label: 'المدربين', icon: 'shield' },
      { id: 'subscriptions', label: 'الاشتراكات', icon: 'card' },
      { id: 'payments', label: 'المدفوعات', icon: 'money' },
      { id: 'attendance', label: 'الحضور', icon: 'clock' },
      { id: 'reports', label: 'التقارير', icon: 'chart' },
      { id: 'settings', label: 'الإعدادات', icon: 'settings' }
    ] }
  ]
};

const ROLE_LABEL = { member: 'عضو', trainer: 'مدرب', owner: 'صاحب الجيم', admin: 'مدير النظام' };

export default function Shell({ user, onLogout, title, sub, actions, children }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useTheme();
  const route = currentRoute();
  const groups = NAV[user.role] || [];

  useEffect(() => { setOpen(false); }, [route.path]);

  const logout = async () => { await api.logout(); onLogout(); };

  return (
    <div className="shell">
      <aside className={'side' + (open ? ' open' : '')}>
        <a className="brand" onClick={() => navigate('home')} style={{ cursor: 'pointer' }}>
          <span className="brand-mark"><I.dumbbell size={22} /></span>
          <span>
            <span className="brand-name">{BRAND.name}</span>
            <span className="brand-sub">{BRAND.nameLatin} — {BRAND.tagline}</span>
          </span>
        </a>
        <nav className="nav">
          {groups.map((g) => (
            <div key={g.group}>
              <span className="nav-label">{g.group}</span>
              {g.items.map((it) => {
                const Icon = I[it.icon] || I.home;
                const active = route.path === it.id || (it.id === 'home' && route.path === 'home');
                return (
                  <a key={it.id} className={active ? 'active' : ''} onClick={() => navigate(it.id)} style={{ cursor: 'pointer' }}>
                    <Icon /><span>{it.label}</span>
                  </a>
                );
              })}
            </div>
          ))}
          <a onClick={logout} style={{ cursor: 'pointer' }}><I.logout /><span>خروج</span></a>
        </nav>
        <div className="side-foot">
          <div className="user-chip">
            <span className="avatar">{(user.name || '?')[0]}</span>
            <span>
              <b>{user.name}</b>
              <span>{ROLE_LABEL[user.role]}</span>
            </span>
          </div>
        </div>
      </aside>
      <div className={'scrim' + (open ? ' on' : '')} onClick={() => setOpen(false)} />
      <main>
        <div className="wrap">
          <header className="topbar">
            <button className="menu-btn" onClick={() => setOpen(true)} aria-label="القائمة"><I.menu size={22} /></button>
            <div className="page-title">
              <h1>{title}</h1>
              {sub ? <p>{sub}</p> : null}
            </div>
            <div className="top-actions">
              {actions}
              <button className="icon-btn theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
                title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}>
                {theme === 'dark' ? <I.sun /> : <I.moon />}
              </button>
              <button className="icon-btn" aria-label="التنبيهات"><I.bell /><i className="dot" /></button>
              <span className="avatar">{(user.name || '?')[0]}</span>
            </div>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
