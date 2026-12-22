// Registro central de ejercicios. Para añadir uno nuevo basta con incluirlo en
// el array de su módulo: aparece automáticamente en la biblioteca, el
// planificador y las estadísticas.
import memory from './memory.js';
import logic from './logic.js';
import speed from './speed.js';
import attention from './attention.js';
import calc from './calc.js';
import creative from './creative.js';
import flex from './flex.js';
import language from './language.js';

export const EXERCISES = [...memory, ...logic, ...speed, ...attention, ...calc, ...creative, ...flex, ...language];
const BY_ID = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

export const getExercise = id => BY_ID[id] || null;
export const byCategory = cat => EXERCISES.filter(e => e.cat === cat);
export const bySkill = skill => EXERCISES.filter(e => e.skills.includes(skill));
/** Capacidad principal (primera de la lista de habilidades). */
export const primarySkill = e => e.skills[0];
export const isAvailable = e => !e.available || e.available().ok;
