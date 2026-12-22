// Dificultad adaptativa por ejercicio (nivel continuo 1–10).
// - Cambios graduales (máx. ±0,75 por partida).
// - Si aciertas mucho pero lento, el nivel apenas sube: primero consolida.
// - Un ejercicio nuevo empieza en el nivel medio de los ejercicios que
//   entrenan la misma capacidad (o en el de la evaluación inicial).
// - El ajuste manual por categoría (Configuración) y por ejercicio (Biblioteca)
//   siempre tiene prioridad.
import * as repo from '../data/repo.js';
import { clamp, round, mean } from '../core/utils.js';
import { EXERCISES, getExercise } from '../exercises/registry.js';
import { MIN_LEVEL, MAX_LEVEL } from '../core/constants.js';

export function initialLevel(def) {
  const lv = repo.levels();
  const peers = EXERCISES.filter(e => e.id !== def.id && e.skills[0] === def.skills[0] && lv[e.id]?.n > 0).map(e => lv[e.id].level);
  if (peers.length) return clamp(round(mean(peers) - 0.3, 2), MIN_LEVEL, MAX_LEVEL);
  const seed = repo.getKV('capSeed', {})[def.skills[0]];
  return seed ?? repo.baseLevel();
}

/** Nivel almacenado del ejercicio (sin el ajuste por categoría). */
export function storedLevel(id) {
  const def = getExercise(id);
  return repo.levels()[id]?.level ?? initialLevel(def);
}

/** Nivel con el que se juega ahora: almacenado + ajuste manual de su categoría. */
export function playLevel(id) {
  const def = getExercise(id);
  const off = Number(repo.profile().categoryOffset?.[def.cat] || 0);
  return clamp(round(storedLevel(id) + off, 2), MIN_LEVEL, MAX_LEVEL);
}

export function levelInfo(id) {
  const r = repo.levels()[id];
  return { level: storedLevel(id), n: r?.n || 0, recent: r?.recent || [], best: r?.best ?? null, manual: !!r?.manual, mastered: isMastered(id) };
}

/** Dominado: las tres últimas puntuaciones ≥ 85. */
export function isMastered(id) {
  const rec = repo.levels()[id]?.recent || [];
  return rec.length >= 3 && rec.slice(-3).every(s => s >= 85);
}

export function computeDelta(score, accuracy, speedNorm) {
  let d = score >= 85 ? 0.5 : score >= 70 ? 0.2 : score >= 55 ? 0 : score >= 40 ? -0.3 : -0.6;
  if (d > 0 && accuracy >= 0.85 && speedNorm != null && speedNorm < 0.5) d = Math.min(d, 0.1);
  if (d < 0 && accuracy >= 0.8) d = Math.max(d, -0.1); // preciso pero lento: no castigar fuerte
  return clamp(d, -0.75, 0.75);
}

/** Actualiza el nivel tras un resultado. Devuelve { from, to }. */
export async function applyResult(id, { score, accuracy, speedNorm }) {
  const all = { ...repo.levels() };
  const cur = all[id] || { level: initialLevel(getExercise(id)), n: 0, recent: [], best: null };
  const from = cur.level;
  if (score == null) return { from, to: from };
  const to = clamp(round(from + computeDelta(score, accuracy, speedNorm), 2), MIN_LEVEL, MAX_LEVEL);
  all[id] = { ...cur, level: to, n: cur.n + 1, last: Date.now(), recent: [...cur.recent, score].slice(-6), best: Math.max(cur.best ?? 0, score), manual: false };
  await repo.saveLevels(all);
  return { from, to };
}

/** Ajuste manual del nivel de un ejercicio. */
export async function setManualLevel(id, level) {
  const all = { ...repo.levels() };
  const cur = all[id] || { n: 0, recent: [], best: null };
  all[id] = { ...cur, level: clamp(round(level, 2), MIN_LEVEL, MAX_LEVEL), manual: true };
  await repo.saveLevels(all);
}

/** Tras la evaluación inicial: niveles de partida por capacidad. */
export async function seedFromAssessment(byCap) {
  const base = repo.baseLevel();
  const seed = { ...repo.getKV('capSeed', {}) };
  for (const [cap, r] of Object.entries(byCap)) {
    if (r.reached != null) {
      // Evaluación progresiva: se empieza a entrenar algo por debajo del nivel alcanzado (más suave según la edad).
      seed[cap] = clamp(round(r.reached - 0.5 + repo.agePrefs().levelOffset, 2), MIN_LEVEL, MAX_LEVEL); continue;
    }
    if (r.score == null) continue;
    seed[cap] = clamp(round(base + clamp((r.score - 65) / 15, -1.5, 1.5), 2), MIN_LEVEL, MAX_LEVEL);
  }
  await repo.setKV('capSeed', seed);
}
