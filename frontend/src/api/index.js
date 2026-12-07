import { CONFIG } from '../core/config.js';
import { MockAdapter } from './mock/mockAdapter.js';
import { HttpAdapter } from './http/httpAdapter.js';

// نقطة واحدة لاختيار الطبقة: نفس الشاشات بتشتغل على mock أو على API حقيقي.
// apiMode = "auto" (الافتراضي): لو الصفحة مفتوحة محليًا (file:// أو localhost) ومسك الـAPI
// شغال على apiBaseUrl، بيشتغل على الـAPI الحقيقي. غير كده بيشتغل وضع تجريبي — من غير أي تعديل يدوي.
let impl = new MockAdapter();

export const api = new Proxy({}, {
  get(_target, key) {
    return (...args) => impl[key](...args);
  }
});

export function apiMode() {
  return CONFIG.resolvedMode || CONFIG.apiMode;
}

export const API_MODE = CONFIG.apiMode;

export async function resolveApi() {
  let mode = CONFIG.apiMode || 'auto';

  if (mode === 'auto') {
    const local = location.protocol === 'file:'
      || location.hostname === 'localhost'
      || location.hostname === '127.0.0.1';
    mode = 'mock';
    if (local) {
      const base = String(CONFIG.apiBaseUrl || 'http://localhost:5080').replace(/\/$/, '');
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 1500);
        const res = await fetch(base + '/api/health', { signal: ctl.signal });
        clearTimeout(timer);
        if (res.ok) mode = 'http';
      } catch (e) {
        mode = 'mock';
      }
    }
  }

  impl = mode === 'http' ? new HttpAdapter(CONFIG.apiBaseUrl) : new MockAdapter();
  CONFIG.resolvedMode = mode;
  return mode;
}
