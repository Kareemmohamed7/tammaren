const raw = (typeof window !== 'undefined' && window.SMARTGYM_CONFIG) || {};
export const CONFIG = {
  apiMode: raw.apiMode === 'http' ? 'http' : 'mock',
  apiBaseUrl: raw.apiBaseUrl || '',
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
