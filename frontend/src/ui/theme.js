import { useEffect, useState } from 'react';

const KEY = 'tammaren-theme';
const EV = 'tammaren-theme-change';

export function getTheme() {
  try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; }
}

export function applyTheme(t) {
  const v = t === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', v);
  try { localStorage.setItem(KEY, v); } catch (e) {}
  window.dispatchEvent(new CustomEvent(EV, { detail: v }));
  return v;
}

export function initTheme() {
  const v = getTheme();
  document.documentElement.setAttribute('data-theme', v);
  return v;
}

export function useTheme() {
  const [t, setT] = useState(getTheme);
  useEffect(() => {
    const h = (e) => setT(e.detail);
    window.addEventListener(EV, h);
    return () => window.removeEventListener(EV, h);
  }, []);
  return [t, (v) => applyTheme(v || (t === 'dark' ? 'light' : 'dark'))];
}
