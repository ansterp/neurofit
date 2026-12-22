// Cálculos estadísticos derivados de los resultados guardados.
// Todo se calcula a partir de datos reales; si no hay datos suficientes, se
// devuelve null y la interfaz lo indica.
import * as repo from '../data/repo.js';
import { CAPACITIES, CATEGORIES } from '../core/constants.js';
import { mean, sum, round, dayKey, weekStart, addDays, startOfDay } from '../core/utils.js';

export const scored = (list = repo.results()) => list.filter(r => r.score != null);
const touches = (r, cap) => r.skills?.includes(cap);
const weightFor = (r, cap) => r.skills?.[0] === cap ? 1 : 0.5;

function wmean(list, cap, field) {
  let s = 0, w = 0;
  for (const r of list) { if (r[field] == null) continue; const k = weightFor(r, cap); s += r[field] * k; w += k; }
  return w ? s / w : null;
}

/** Indicador de una capacidad: índice medio de los últimos N resultados de entrenamiento. */
export function capacityIndex(cap, { n = 12, before = Infinity, list } = {}) {
  const rs = (list || scored()).filter(r => touches(r, cap) && r.endedAt < before && !r.assessment).slice(-n);
  if (rs.length < 2) return null;
  return round(wmean(rs, cap, 'index'), 1);
}

/** Resumen por capacidad: indicador actual, anterior, tendencia y nº de datos. */
export function capacitySummary() {
  const all = scored().filter(r => !r.assessment);
  return CAPACITIES.map(c => {
    const rs = all.filter(r => touches(r, c.id));
    const cur = rs.length >= 2 ? round(wmean(rs.slice(-12), c.id, 'index'), 1) : null;
    const prevSet = rs.slice(-24, -12);
    const prev = prevSet.length >= 4 ? round(wmean(prevSet, c.id, 'index'), 1) : null;
    const acc = rs.length ? wmean(rs.slice(-12), c.id, 'accuracy') : null;
    return { ...c, n: rs.length, index: cur, prev, trend: cur != null && prev != null ? round(cur - prev, 1) : null, accuracy: acc };
  });
}

export function totals() {
  const rs = repo.results();
  const ss = repo.sessions().filter(s => s.status === 'completed');
  const sc = scored(rs).filter(r => !r.assessment);
  return {
    activeMs: sum(rs.map(r => r.activeMs || 0)),
    exercises: rs.length,
    sessions: ss.length,
    avgScore: sc.length ? mean(sc.map(r => r.score)) : null,
    avgAccuracy: sc.length ? mean(sc.map(r => r.accuracy)) : null,
    days: new Set(rs.map(r => dayKey(new Date(r.endedAt)))).size
  };
}

/** Minutos, sesiones y puntuación media por día. */
export function dailySeries(days = 30, end = new Date()) {
  const rs = repo.results(); const ss = repo.sessions();
  const map = new Map();
  for (let i = days - 1; i >= 0; i--) { const d = addDays(startOfDay(end), -i); map.set(dayKey(d), { date: d, ms: 0, sessions: 0, scores: [], n: 0 }); }
  for (const r of rs) { const k = dayKey(new Date(r.endedAt)); const m = map.get(k); if (m) { m.ms += r.activeMs || 0; m.n++; if (r.score != null) m.scores.push(r.score); } }
  for (const s of ss) { if (s.status !== 'completed') continue; const m = map.get(dayKey(new Date(s.startedAt))); if (m) m.sessions++; }
  return [...map.values()].map(m => ({ ...m, min: m.ms / 60000, avg: m.scores.length ? mean(m.scores) : null }));
}

/** Agrupa resultados en periodos (semana o mes) desde el principio. */
export function periodSeries(kind = 'week', count = 12, end = new Date()) {
  const out = [];
  let cur = kind === 'week' ? weekStart(end) : new Date(end.getFullYear(), end.getMonth(), 1);
  for (let i = 0; i < count; i++) {
    const start = cur; const stop = kind === 'week' ? addDays(start, 7) : new Date(start.getFullYear(), start.getMonth() + 1, 1);
    out.unshift({ start, stop });
    cur = kind === 'week' ? addDays(start, -7) : new Date(start.getFullYear(), start.getMonth() - 1, 1);
  }
  const rs = repo.results();
  return out.map(p => {
    const inP = rs.filter(r => r.endedAt >= +p.start && r.endedAt < +p.stop);
    const sc = scored(inP).filter(r => !r.assessment);
    return { ...p, ms: sum(inP.map(r => r.activeMs || 0)), n: inP.length, avg: sc.length ? mean(sc.map(r => r.score)) : null,
      acc: sc.length ? mean(sc.map(r => r.accuracy)) : null, index: sc.length ? mean(sc.map(r => r.index)) : null,
      sessions: repo.sessions().filter(s => s.status === 'completed' && s.startedAt >= +p.start && s.startedAt < +p.stop).length };
  });
}

/** Evolución de una capacidad: índice por semana (null si no hay datos). */
export function capacitySeries(cap, kind = 'week', count = 12) {
  return periodSeries(kind, count).map(p => {
    const rs = scored().filter(r => !r.assessment && touches(r, cap) && r.endedAt >= +p.start && r.endedAt < +p.stop);
    return { ...p, index: rs.length ? round(wmean(rs, cap, 'index'), 1) : null, n: rs.length };
  });
}

export function categoryStats(list = repo.results()) {
  return CATEGORIES.map(c => {
    const rs = scored(list).filter(r => r.cat === c.id);
    const timed = rs.filter(r => r.total > 0 && r.activeMs);
    return { ...c, n: rs.length, accuracy: rs.length ? mean(rs.map(r => r.accuracy)) : null, avg: rs.length ? mean(rs.map(r => r.score)) : null,
      msPerItem: timed.length ? mean(timed.map(r => r.activeMs / r.total)) : null, ms: sum(list.filter(r => r.cat === c.id).map(r => r.activeMs || 0)) };
  });
}

/**
 * Práctica vs. transferencia: compara el índice en ejercicios ya muy
 * practicados (≥ 5 exposiciones) con el de primeras exposiciones (1.ª–2.ª vez).
 * Si mejoras solo en los practicados, puede deberse a familiaridad.
 */
export function practiceVsTransfer() {
  const sc = scored().filter(r => !r.assessment);
  const practiced = sc.filter(r => (r.exposure ?? 0) >= 4);
  const firsts = sc.filter(r => (r.exposure ?? 0) <= 1);
  const recentFirsts = firsts.slice(-10);
  const oldFirsts = firsts.slice(0, Math.max(0, firsts.length - 10)).slice(-10);
  return {
    practiced: practiced.length >= 3 ? mean(practiced.slice(-15).map(r => r.index)) : null, nPracticed: practiced.length,
    firsts: firsts.length >= 3 ? mean(firsts.map(r => r.index)) : null, nFirsts: firsts.length,
    firstsTrend: recentFirsts.length >= 4 && oldFirsts.length >= 4 ? mean(recentFirsts.map(r => r.index)) - mean(oldFirsts.map(r => r.index)) : null
  };
}

/** Comparación entre resultados equivalentes del mismo ejercicio (por índice). */
export function exerciseHistory(exId) {
  return scored().filter(r => r.exerciseId === exId);
}

/** Récords personales. */
export function records() {
  const sc = scored().filter(r => !r.assessment);
  const best = {};
  for (const r of sc) if (!best[r.exerciseId] || r.score > best[r.exerciseId].score) best[r.exerciseId] = r;
  const days = dailySeries(3650);
  const maxDay = days.reduce((a, d) => d.ms > (a?.ms || 0) ? d : a, null);
  const weeks = periodSeries('week', 520);
  const maxWeek = weeks.reduce((a, w) => w.ms > (a?.ms || 0) ? w : a, null);
  const highestLevel = sc.reduce((a, r) => r.level > (a?.level || 0) ? r : a, null);
  return { best, maxDay: maxDay?.ms ? maxDay : null, maxWeek: maxWeek?.ms ? maxWeek : null, highestLevel };
}

/** Primer y último valor de referencia: evaluación inicial frente a la más reciente. */
export function assessmentComparison() {
  const as = repo.assessments().filter(a => a.status === 'completed');
  if (!as.length) return null;
  return { first: as[0], last: as[as.length - 1], count: as.length };
}

export function resultsBetween(from, to) { return repo.results().filter(r => r.endedAt >= +from && r.endedAt < +to); }
