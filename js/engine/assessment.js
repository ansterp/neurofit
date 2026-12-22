// Evaluación inicial y periódica. Las pruebas suben de nivel (escalera fija,
// igual en todas las evaluaciones) y el resultado es el nivel alcanzado 1–10;
// el contenido cambia en cada evaluación (semilla nueva) para que sea comparable.
import * as repo from '../data/repo.js';
import { uid, mean, round, sum } from '../core/utils.js';
import { seedFromAssessment } from './adaptive.js';
import { LADDER, MEMORY_TEST_LEVEL } from './ladder.js';
import { perfIndex } from './scoring.js';

export const ASSESSMENT_TESTS = [
  { key: 'mem_inmediata', exId: 'eval-memoria-inmediata', label: 'Memoria inmediata', short: 'Mem. inm.', cap: 'memoria_corto' },
  { key: 'razonamiento', exId: 'series-numericas', ladder: true, label: 'Razonamiento (series)', short: 'Series', cap: 'logica' },
  { key: 'velocidad', exId: 'comparar-simbolos', ladder: true, label: 'Velocidad de procesamiento', short: 'Velocidad', cap: 'velocidad' },
  { key: 'atencion', exId: 'buscar-simbolo', ladder: true, label: 'Atención selectiva', short: 'Atención', cap: 'atencion' },
  { key: 'calculo', exId: 'calculo-mental', ladder: true, label: 'Cálculo mental', short: 'Cálculo', cap: 'calculo' },
  { key: 'flexibilidad', exId: 'cambio-tareas', ladder: true, label: 'Flexibilidad cognitiva', short: 'Flexib.', cap: 'flexibilidad' },
  { key: 'lenguaje', exId: 'sinonimos', ladder: true, label: 'Lenguaje (vocabulario)', short: 'Vocabulario', cap: 'lenguaje' },
  { key: 'razonamiento2', exId: 'matrices', ladder: true, label: 'Razonamiento (matrices)', short: 'Matrices', cap: 'logica' },
  { key: 'mem_diferida', exId: 'recuerdo-diferido', part: 'recall', label: 'Memoria diferida', short: 'Mem. dif.', cap: 'memoria_largo' }
];

/** Nivel fijo de las pruebas de memoria (las demás suben de nivel solas). */
export function assessmentLevel() { return MEMORY_TEST_LEVEL; }

/** Escalera de niveles de una prueba de la evaluación, o null si es de nivel fijo. */
export function ladderFor(exId) { return ASSESSMENT_TESTS.some(t => t.exId === exId && t.ladder) ? LADDER : null; }

/** Nivel alcanzado de un resultado de evaluación (las antiguas, sin escalera, se estiman con el índice). */
export const reachedOf = r => r.reached ?? (r.score != null && r.level != null ? round(Math.max(1, Math.min(10, perfIndex(r.level, r.score) / 10)), 1) : null);

export const assessmentItems = () => ASSESSMENT_TESTS.map(t => ({ exId: t.exId, part: t.part || null, estMin: 2, reason: t.label, testKey: t.key }));

export function nextAssessmentDue() {
  const done = repo.assessments().filter(a => a.status === 'completed');
  if (!done.length) return { due: true, never: true };
  const last = done[done.length - 1].date;
  const days = Math.floor((Date.now() - last) / 86400000);
  return { due: days >= 28, days, last };
}

/** Crea el registro de evaluación a partir de los resultados de la sesión. */
export async function finalizeAssessment(session) {
  const res = repo.results().filter(r => r.sessionId === session.id);
  const tests = {};
  for (const t of ASSESSMENT_TESTS) {
    const r = res.find(x => x.exerciseId === t.exId && (t.part ? x.part === t.part : x.part !== 'encode'));
    if (!r) continue;
    tests[t.key] = { label: t.label, cap: t.cap, resultId: r.id, accuracy: r.accuracy, score: r.score, correct: r.correct, total: r.total, errors: r.errors, ms: r.activeMs, level: r.level, reached: reachedOf(r) };
  }
  const byCap = {};
  for (const t of Object.values(tests)) {
    (byCap[t.cap] ||= []).push(t);
  }
  const capSummary = Object.fromEntries(Object.entries(byCap).map(([cap, ts]) => [cap, {
    score: round(mean(ts.map(t => t.score ?? 0)), 1), reached: round(mean(ts.map(t => t.reached ?? 1)), 1), accuracy: mean(ts.map(t => t.accuracy ?? 0)), ms: sum(ts.map(t => t.ms || 0)), errors: sum(ts.map(t => t.errors || 0))
  }]));
  const prevDone = repo.assessments().filter(a => a.status === 'completed');
  const a = {
    id: uid('a'), sessionId: session.id, date: Date.now(), status: 'completed', number: prevDone.length + 1,
    level: session.meta?.level ?? assessmentLevel(), tests, byCap: capSummary,
    totals: { reached: round(mean(Object.values(capSummary).map(c => c.reached)), 1), accuracy: mean(Object.values(tests).map(t => t.accuracy ?? 0)), score: mean(Object.values(tests).map(t => t.score ?? 0)), ms: sum(Object.values(tests).map(t => t.ms || 0)), errors: sum(Object.values(tests).map(t => t.errors || 0)) }
  };
  await repo.saveAssessment(a);
  if (prevDone.length === 0) await seedFromAssessment(capSummary);
  return a;
}

/** Nivel alcanzado por capacidad y global de una evaluación (también de las antiguas). */
export function assessmentReach(a) {
  const byCap = {};
  for (const t of Object.values(a.tests || {})) {
    const v = t.reached ?? (t.score != null && t.level != null ? Math.max(1, Math.min(10, perfIndex(t.level, t.score) / 10)) : null);
    if (v != null) (byCap[t.cap] ||= []).push(v);
  }
  const caps = Object.fromEntries(Object.entries(byCap).map(([c, xs]) => [c, round(mean(xs), 1)]));
  const vals = Object.values(caps);
  return { byCap: caps, total: vals.length ? round(mean(vals), 1) : null };
}
