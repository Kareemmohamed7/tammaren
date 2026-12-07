const raw = (typeof window !== 'undefined' && window.SMARTGYM_CONFIG) || {};
export const CONFIG = {
  apiMode: ['http', 'mock', 'auto'].includes(raw.apiMode) ? raw.apiMode : 'auto',
  apiBaseUrl: raw.apiBaseUrl || 'http://localhost:5080',
  brand: raw.brand || {}
};
export const BRAND = {
  name: CONFIG.brand.name || 'سمارت جيم',
  nameLatin: CONFIG.brand.nameLatin || 'Smart Gym',
  tagline: CONFIG.brand.tagline || 'نظام إدارة الجيم الذكي',
  currency: CONFIG.brand.currency || 'ج.م',
  supportPhone: CONFIG.brand.supportPhone || ''
};
export const APP_VERSION = '1.0.0';
