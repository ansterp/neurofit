// Gamificación sobria: XP, niveles, rachas, objetivos y logros.
// Se premia sobre todo la constancia (días entrenados, objetivos cumplidos),
// no solo la rapidez o las puntuaciones altas. Todo se deriva de los datos
// reales, de modo que nunca se desincroniza.
import * as repo from '../data/repo.js';
import { dayKey, addDays, startOfDay, weekStart, sum } from '../core/utils.js';
import { EXERCISES } from '../exercises/registry.js';
import { CATEGORIES } from '../core/constants.js';

export const xpForLevel = L => 50 * L * (L + 1); // XP acumulada para alcanzar el nivel L+1

export function dayMap() {
  const m = new Map();
  for (const r of repo.results()) {
    const k = dayKey(new Date(r.endedAt));
    const d = m.get(k) || { ms: 0, n: 0 };
    d.ms += r.activeMs || 0; d.n++; m.set(k, d);
  }
  return m;
}

export function streaks(map = dayMap()) {
  const today = startOfDay();
  let current = 0; let d = map.has(dayKey(today)) ? today : addDays(today, -1);
  while (map.has(dayKey(d))) { current++; d = addDays(d, -1); }
  const keys = [...map.keys()].sort();
  let longest = 0, run = 0, prev = null;
  for (const k of keys) {
    const dt = new Date(k + 'T12:00:00');
    run = prev && Math.round((dt - prev) / 86400000) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run); prev = dt;
  }
  return { current, longest, trainedToday: map.has(dayKey(today)) };
}

export function computeXP() {
  const prof = repo.profile();
  const rs = repo.results();
  let xp = 0;
  for (const r of rs) xp += 10 + Math.round((r.activeMs || 0) / 60000) + (r.record ? 5 : 0);
  xp += repo.sessions().filter(s => s.status === 'completed' && s.type === 'training').length * 20;
  xp += repo.assessments().filter(a => a.status === 'completed').length * 50;
  const goalMs = prof.dailyMinutes * 60000;
  for (const d of dayMap().values()) if (d.ms >= goalMs) xp += 30;
  let level = 1; while (xp >= xpForLevel(level)) level++;
  const floor = level === 1 ? 0 : xpForLevel(level - 1), ceil = xpForLevel(level);
  return { xp, level, into: xp - floor, need: ceil - floor, pct: (xp - floor) / (ceil - floor) };
}

export function goals() {
  const prof = repo.profile();
  const map = dayMap();
  const today = map.get(dayKey()) || { ms: 0, n: 0 };
  const ws = weekStart();
  let days = 0, weekMs = 0;
  for (let i = 0; i < 7; i++) { const d = map.get(dayKey(addDays(ws, i))); if (d) { days++; weekMs += d.ms; } }
  return {
    daily: { targetMin: prof.dailyMinutes, doneMin: today.ms / 60000, pct: Math.min(1, today.ms / (prof.dailyMinutes * 60000)), met: today.ms >= prof.dailyMinutes * 60000 },
    weekly: { targetDays: prof.weeklyDays, days, pct: Math.min(1, days / prof.weeklyDays), met: days >= prof.weeklyDays, weekMs }
  };
}

/** Semanas consecutivas (hasta la última completa o la actual) cumpliendo el objetivo semanal. */
function weeklyGoalStreak(map) {
  const prof = repo.profile(); let n = 0; let ws = weekStart();
  const count = w => { let c = 0; for (let i = 0; i < 7; i++) if (map.has(dayKey(addDays(w, i)))) c++; return c; };
  if (count(ws) < prof.weeklyDays) ws = addDays(ws, -7);
  while (count(ws) >= prof.weeklyDays) { n++; ws = addDays(ws, -7); }
  return n;
}

export function snapshot() {
  const map = dayMap(); const rs = repo.results();
  const sessions = repo.sessions().filter(s => s.status === 'completed' && s.type === 'training');
  const st = streaks(map); const goalMs = repo.profile().dailyMinutes * 60000;
  return {
    results: rs.length, sessions: sessions.length, days: map.size, streak: st.current, longest: st.longest,
    goalDays: [...map.values()].filter(d => d.ms >= goalMs).length,
    totalMin: sum(rs.map(r => r.activeMs || 0)) / 60000,
    distinctEx: new Set(rs.map(r => r.exerciseId)).size,
    catsTried: new Set(rs.map(r => r.cat)).size,
    assessments: repo.assessments().filter(a => a.status === 'completed').length,
    weeklyStreak: weeklyGoalStreak(map),
    reports: repo.reports().length,
    maxLevel: Math.max(0, ...Object.values(repo.levels()).map(l => l.level || 0)),
    records: rs.filter(r => r.record).length,
    perfect: rs.filter(r => r.accuracy === 1 && r.total >= 5).length,
    longSession: sessions.some(s => (s.actualMs || 0) >= 30 * 60000),
    earlyBird: rs.some(r => new Date(r.startedAt).getHours() < 8),
    comebacks: comebackCount(map),
    creative: rs.filter(r => r.cat === 'creatividad').length
  };
}
function comebackCount(map) {
  const keys = [...map.keys()].sort(); let c = 0;
  for (let i = 1; i < keys.length; i++) if ((new Date(keys[i]) - new Date(keys[i - 1])) / 86400000 >= 4) c++;
  return c;
}

export const ACHIEVEMENTS = [
  { id: 'first', name: 'Primer paso', desc: 'Completa tu primer ejercicio.', icon: 'flag', test: s => s.results >= 1 },
  { id: 'assess', name: 'Punto de partida', desc: 'Completa la evaluación inicial.', icon: 'target', test: s => s.assessments >= 1 },
  { id: 'reassess', name: 'Revisión periódica', desc: 'Repite la evaluación para medir tu evolución.', icon: 'repeat', test: s => s.assessments >= 2 },
  { id: 's1', name: 'Primera sesión', desc: 'Completa una sesión de entrenamiento.', icon: 'play', test: s => s.sessions >= 1 },
  { id: 's10', name: 'Diez sesiones', desc: 'Completa 10 sesiones.', icon: 'layers', test: s => s.sessions >= 10 },
  { id: 's50', name: 'Cincuenta sesiones', desc: 'Completa 50 sesiones.', icon: 'layers', test: s => s.sessions >= 50 },
  { id: 's200', name: 'Doscientas sesiones', desc: 'Completa 200 sesiones.', icon: 'award', test: s => s.sessions >= 200 },
  { id: 'st3', name: 'Tres días seguidos', desc: 'Entrena 3 días consecutivos.', icon: 'flame', test: s => s.longest >= 3 },
  { id: 'st7', name: 'Semana completa', desc: 'Entrena 7 días consecutivos.', icon: 'flame', test: s => s.longest >= 7 },
  { id: 'st30', name: 'Un mes de constancia', desc: 'Entrena 30 días consecutivos.', icon: 'flame', test: s => s.longest >= 30 },
  { id: 'st100', name: 'Cien días', desc: 'Entrena 100 días consecutivos.', icon: 'medal', test: s => s.longest >= 100 },
  { id: 'g1', name: 'Objetivo cumplido', desc: 'Cumple tu objetivo diario por primera vez.', icon: 'check', test: s => s.goalDays >= 1 },
  { id: 'g20', name: 'Hábito en marcha', desc: 'Cumple el objetivo diario 20 días.', icon: 'calendar', test: s => s.goalDays >= 20 },
  { id: 'g100', name: 'Hábito consolidado', desc: 'Cumple el objetivo diario 100 días.', icon: 'calendar', test: s => s.goalDays >= 100 },
  { id: 'w1', name: 'Semana redonda', desc: 'Cumple tu objetivo semanal de días.', icon: 'star', test: s => s.weeklyStreak >= 1 },
  { id: 'w4', name: 'Cuatro semanas', desc: 'Cumple el objetivo semanal 4 semanas seguidas.', icon: 'star', test: s => s.weeklyStreak >= 4 },
  { id: 'w12', name: 'Trimestre constante', desc: 'Cumple el objetivo semanal 12 semanas seguidas.', icon: 'trophy', test: s => s.weeklyStreak >= 12 },
  { id: 'back', name: 'De vuelta', desc: 'Retoma el entrenamiento tras una pausa de varios días.', icon: 'refresh', test: s => s.comebacks >= 1 },
  { id: 'h5', name: 'Cinco horas', desc: 'Acumula 5 horas de entrenamiento.', icon: 'clock', test: s => s.totalMin >= 300 },
  { id: 'h25', name: 'Veinticinco horas', desc: 'Acumula 25 horas de entrenamiento.', icon: 'clock', test: s => s.totalMin >= 1500 },
  { id: 'cats', name: 'Explorador', desc: 'Prueba ejercicios de las 8 categorías.', icon: 'sparkles', test: s => s.catsTried >= CATEGORIES.length },
  { id: 'ex30', name: 'Repertorio amplio', desc: `Prueba 30 ejercicios distintos (hay ${EXERCISES.length}).`, icon: 'library', test: s => s.distinctEx >= 30 },
  { id: 'long', name: 'Sesión larga', desc: 'Completa una sesión de 30 minutos o más.', icon: 'timer', test: s => s.longSession },
  { id: 'lvl7', name: 'Nivel avanzado', desc: 'Alcanza el nivel 7 en algún ejercicio.', icon: 'trending', test: s => s.maxLevel >= 7 },
  { id: 'perfect', name: 'Sin fallos', desc: 'Completa un ejercicio de 5 o más ítems sin errores.', icon: 'check', test: s => s.perfect >= 1 },
  { id: 'rec10', name: 'Superándote', desc: 'Bate 10 récords personales.', icon: 'trophy', test: s => s.records >= 10 },
  { id: 'report', name: 'Balance semanal', desc: 'Recibe tu primer informe semanal.', icon: 'report', test: s => s.reports >= 1 },
  { id: 'creative', name: 'Mente abierta', desc: 'Completa 10 ejercicios de creatividad.', icon: 'bulb', test: s => s.creative >= 10 },
  { id: 'early', name: 'Madrugador', desc: 'Entrena antes de las 8:00.', icon: 'sun', test: s => s.earlyBird }
];

/** Comprueba logros y devuelve los recién desbloqueados (persistiendo la fecha). */
export async function checkAchievements() {
  const s = snapshot();
  const have = { ...repo.getKV('achievements', {}) };
  const fresh = [];
  for (const a of ACHIEVEMENTS) if (!have[a.id] && a.test(s)) { have[a.id] = Date.now(); fresh.push(a); }
  if (fresh.length) await repo.setKV('achievements', have);
  return fresh;
}
export const unlockedMap = () => repo.getKV('achievements', {});
