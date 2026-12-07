export const fmtNum = (n, d = 0) =>
  new Intl.NumberFormat('ar-EG', { maximumFractionDigits: d, minimumFractionDigits: d }).format(Number(n || 0));

export const money = (n) => fmtNum(Math.round(Number(n || 0))) + ' ج.م';

export const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
};

export const fmtDateShort = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return new Intl.DateTimeFormat('ar-EG', { day: '2-digit', month: '2-digit' }).format(d);
};

export const fmtTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit' }).format(d);
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const daysAgoISO = (n) => {
  const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10);
};

export const weekDayAr = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
