import { fmtNum, money } from '../core/format.js';

export function revenueByMonth(payments) {
  const map = new Map();
  for (const p of payments) {
    const m = (p.date || '').slice(0, 7);
    if (!m) continue;
    map.set(m, (map.get(m) || 0) + Number(p.amount || 0));
  }
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([month, total]) => ({ month, total }));
}

export function revenueByType(payments) {
  const map = new Map();
  for (const p of payments) {
    const t = p.type || 'other';
    map.set(t, (map.get(t) || 0) + Number(p.amount || 0));
  }
  return [...map.entries()].map(([type, total]) => ({ type, total }));
}

export function attendanceRate(attendance, membersCount) {
  if (!membersCount) return 0;
  const days = 30;
  const visits = attendance.filter((a) => {
    const d = new Date(a.date);
    return (Date.now() - d.getTime()) / 86400000 <= days;
  }).length;
  return Math.min(100, Math.round((visits / (membersCount * days)) * 100 * 10) / 10);
}

export function subscriptionsBreakdown(subs) {
  const map = new Map();
  for (const s of subs) {
    const k = s.plan || 'monthly';
    map.set(k, (map.get(k) || 0) + 1);
  }
  return [...map.entries()].map(([plan, count]) => ({ plan, count }));
}

export const PLAN_LABEL = { monthly: 'شهري', quarterly: '3 شهور', yearly: 'سنوي' };

export function kpi(list) {
  return list.map(([k, v]) => ({ k, v }));
}

export { fmtNum, money };
