// تخزين محلي بسيط (localStorage) مع بديل في الذاكرة لو المتصفح منع التخزين
const mem = new Map();
let ok = true;
try { window.localStorage.setItem('__t', '1'); window.localStorage.removeItem('__t'); } catch (e) { ok = false; }

export const storage = {
  get(key, fallback) {
    try {
      const v = ok ? window.localStorage.getItem(key) : mem.get(key);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  },
  set(key, value) {
    const v = JSON.stringify(value);
    try { if (ok) window.localStorage.setItem(key, v); else mem.set(key, v); } catch (e) { mem.set(key, v); }
  },
  remove(key) {
    try { if (ok) window.localStorage.removeItem(key); else mem.delete(key); } catch (e) { mem.delete(key); }
  }
};

const DB_KEY = 'smartgym.db.v1';
const SESSION_KEY = 'smartgym.session.v1';

export const db = {
  read() { return storage.get(DB_KEY, null); },
  write(data) { storage.set(DB_KEY, data); },
  reset() { storage.remove(DB_KEY); },
  exists() { return storage.get(DB_KEY, null) != null; }
};

export const session = {
  get() { return storage.get(SESSION_KEY, null); },
  set(s) { storage.set(SESSION_KEY, s); },
  clear() { storage.remove(SESSION_KEY); }
};
