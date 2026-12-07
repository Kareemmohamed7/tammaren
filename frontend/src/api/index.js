import { CONFIG } from '../core/config.js';
import { MockAdapter } from './mock/mockAdapter.js';
import { HttpAdapter } from './http/httpAdapter.js';

// نقطة واحدة لاختيار الطبقة: نفس الشاشات بتشتغل على mock أو على API حقيقي
export const api = CONFIG.apiMode === 'http' ? new HttpAdapter(CONFIG.apiBaseUrl) : new MockAdapter();
export const API_MODE = CONFIG.apiMode;
