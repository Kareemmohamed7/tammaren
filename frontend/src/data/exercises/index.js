import { FREE_WEIGHTS } from './free-weights.js';
import { MACHINES } from './machines.js';
import { CALISTHENICS } from './calisthenics.js';
import { CARDIO } from './cardio.js';
import { SPORTS } from './sports.js';
import { MOBILITY } from './mobility.js';

export const EXERCISES = [...MACHINES, ...FREE_WEIGHTS, ...CALISTHENICS, ...CARDIO, ...SPORTS, ...MOBILITY];
export const byId = (id) => EXERCISES.find((e) => e.id === id) || null;
export { MUSCLES, CATEGORIES, LEVELS } from './muscles.js';
