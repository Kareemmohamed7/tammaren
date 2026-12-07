import { useEffect, useState } from 'react';

export function currentRoute() {
  const h = (typeof window !== 'undefined' ? window.location.hash : '') || '';
  const clean = h.replace(/^#\/?/, '');
  const [path, qs] = clean.split('?');
  const params = new URLSearchParams(qs || '');
  return { path: path || 'home', params };
}

export function navigate(path, params) {
  const qs = params ? '?' + new URLSearchParams(params).toString() : '';
  window.location.hash = '#/' + path + qs;
}

export function useRoute() {
  const [route, setRoute] = useState(currentRoute());
  useEffect(() => {
    const onHash = () => { setRoute(currentRoute()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}
