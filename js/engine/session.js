// Sesiones y resultados: crea sesiones, construye ejercicios (de forma
// reproducible para poder restaurarlos tras recargar), corrige, guarda el
// resultado y actualiza la dificultad.
import * as repo from '../data/repo.js';
import { getExercise } from '../exercises/registry.js';
import { beginFresh, endFresh } from '../exercises/helpers.js';
import { makeRng, uid, sum, round } from '../core/utils.js';
import { computeScore } from './scoring.js';
import { applyResult, playLevel } from './adaptive.js';
import { aiEvaluate } from './creative.js';
import { checkAchievements } from './gamification.js';
import { buildLadder, ladderReach, memoryReach } from './ladder.js';
import { ladderFor } from './assessment.js';

/* ---------- Sesión activa ---------- */
export function activeSession() {
  const id = repo.getKV('activeSession');
  if (!id) return null;
  const s = repo.sessions().find(x => x.id === id);
  return s && s.status === 'active' ? s : null;
}

export async function createSession({ type = 'training', items, minutes = null, focus = null, notes = [], meta = {} }) {
  const s = { id: uid('s'), type, status: 'active', startedAt: Date.now(), plannedMinutes: minutes, focus, notes, meta,
    items: items.map(i => ({ ...i, status: 'pending', resultId: null })), current: 0, delayed: null };
  await repo.saveSession(s);
  await repo.setKV('activeSession', s.id);
  await repo.setKV('activeExercise', null);
  return s;
}

export async function updateSession(s) { await repo.saveSession(s); }

export async function completeItem(s, idx, status, resultId = null) {
  s.items[idx] = { ...s.items[idx], status, resultId };
  s.current = s.items.findIndex(i => i.status === 'pending');
  if (s.current < 0) s.current = s.items.length;
  await repo.setKV('activeExercise', null);
  await repo.saveSession(s);
}

export async function finishSession(s, status = 'completed') {
  const res = repo.results().filter(r => r.sessionId === s.id);
  s.status = status; s.endedAt = Date.now();
  s.actualMs = sum(res.map(r => r.activeMs || 0));
  s.plannedMs = s.items.reduce((a, i) => a + (i.estMin || 0) * 60000, 0);
  s.resultIds = res.map(r => r.id);
  await repo.saveSession(s);
  await repo.setKV('activeSession', null);
  await repo.setKV('activeExercise', null);
  return s;
}

/* ---------- Construcción reproducible ---------- */
/**
 * @param {string} exId
 * @param {{seed?:number, level?:number, part?:string, session?:object, replay?:Array, restoring?:boolean, preview?:boolean}} o
 */
export function buildExercise(exId, o = {}) {
  const def = getExercise(exId);
  if (!def) throw new Error(`Ejercicio desconocido: ${exId}`);
  const seed = o.seed ?? (Date.now() % 2147483647);
  const level = o.level ?? playLevel(exId);
  const rng = makeRng(seed);
  const ctx = { seed, part: o.part, session: o.session, restoring: !!o.restoring, preview: !!o.preview,
    setDelayed: d => { if (o.session && !o.restoring) { o.session.delayed = d; repo.saveSession(o.session); } } };
  beginFresh(o.replay || null);
  let built;
  // En la evaluación, las pruebas con escalera suben de nivel solas (también al restaurar).
  if (o.ladder === undefined && o.session?.type === 'assessment' && !o.part) o.ladder = ladderFor(exId);
  try { built = o.ladder ? buildLadder(def, o.ladder, seed, ctx) : def.build(level, rng, ctx); } finally { var log = endFresh(); }
  built.limitMs = built.limitMs ?? null; built.targetMs = built.targetMs ?? null;
  applyPace(built, o.pace ?? repo.agePrefs().pace);
  return { def, built, seed, level, freshLog: log };
}

/**
 * Da más tiempo según la edad (pace > 1): límites, objetivo orientativo,
 * tiempo por pregunta, ritmo de las secuencias y tiempo para memorizar (este
 * último lo aplica el núcleo «memorize» con cfg.pace). En los ejercicios de
 * velocidad baja el ritmo esperado, de modo que la rapidez puntúa con justicia.
 */
export function applyPace(built, pace = 1) {
  built.pace = pace;
  if (!(pace > 1)) return built;
  const k = v => (typeof v === "number" ? Math.round(v * pace) : v);
  const c = built.cfg || (built.cfg = {});
  if (built.kernel !== "speed") built.limitMs = k(built.limitMs);
  built.targetMs = k(built.targetMs);
  c.pace = pace;
  if (c.perTrialMs) c.perTrialMs = k(c.perTrialMs);
  if (c.intervalMs) { c.intervalMs = k(c.intervalMs); c.showMs = k(c.showMs); }
  if (c.expectedPerMin) c.expectedPerMin = Math.round((c.expectedPerMin / pace) * 10) / 10;
  // En la evaluación progresiva de velocidad, se sube de tramo con menos respuestas.
  if (built.ladder?.step) built.ladder.step = Math.max(3, Math.round(built.ladder.step / pace));
  return built;
}

/* ---------- Corrección y guardado ---------- */
const stripHtml = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export async function evaluateOpen(def, built, raw) {
  const local = def.evaluate(raw, built);
  const endpoint = repo.profile().aiEndpoint;
  if (!endpoint) return { ...local, evaluator: 'local' };
  const ai = await aiEvaluate(endpoint, {
    task: built.aiTask || def.id, exercise: def.name, prompt: stripHtml(built.cfg?.prompt),
    entries: raw.open?.entries || null, text: raw.open?.text || null, localScore: local.accuracy
  });
  if (!ai || ai.error) return { ...local, evaluator: 'local', aiError: ai?.error || null };
  return { ...local, accuracy: ai.score, breakdown: ai.breakdown || local.breakdown, feedback: ai.feedback, evaluator: 'ia', localAccuracy: local.accuracy };
}

/**
 * Guarda el resultado de un ejercicio y devuelve { result, comparison, newAchievements }.
 */
export async function recordResult({ def, built, raw, level, seed, startedAt, activeMs, timedOut, session = null, part = null, assessment = false }) {
  if (def.evaluate) raw = { ...raw, ...(await evaluateOpen(def, built, raw)) };
  const sc = computeScore(def, built, raw, activeMs, level);
  // Evaluación: nivel alcanzado en la escala 1–10 (escalera o lista de memoria).
  let reached = null;
  if (assessment) {
    reached = built.ladder ? ladderReach(built, raw) : (built.kernel === 'memorize' && raw.items?.some(it => /^Palabra /.test(it.q || '')) ? memoryReach(raw) : null);
    if (reached != null) { if (built.ladder) level = reached; sc.index = round(reached * 10, 1); }
  }
  const prevAll = repo.results().filter(r => r.exerciseId === def.id && r.score != null);
  const prev = prevAll[prevAll.length - 1] || null;
  const best = prevAll.length ? Math.max(...prevAll.map(r => r.score)) : null;
  // Récord: mejor rendimiento ajustado por nivel (una puntuación alta en un nivel más fácil no es un récord).
  const prevTraining = prevAll.filter(r => !r.assessment && r.index != null);
  const bestIndex = prevTraining.length ? Math.max(...prevTraining.map(r => r.index)) : null;
  const record = sc.index != null && bestIndex != null && sc.index > bestIndex && !assessment;
  let lv = { from: level, to: level };
  if (!assessment && sc.score != null) lv = await applyResult(def.id, sc);
  const result = {
    id: uid('r'), exerciseId: def.id, cat: def.cat, skills: def.skills,
    sessionId: session?.id || null, sessionType: session?.type || 'single', part, assessment,
    startedAt, endedAt: Date.now(), activeMs: Math.round(activeMs), limitMs: built.limitMs, targetMs: built.targetMs, timedOut: !!timedOut,
    level, levelAfter: lv.to, seed, params: built.params || '', contentIds: built.contentIds || [],
    accuracy: sc.accuracy, speedNorm: sc.speedNorm, score: sc.score, index: sc.index,
    correct: raw.correct ?? null, total: raw.total ?? null, errors: raw.errors ?? null,
    items: (raw.items || []).slice(0, 60), meta: raw.meta || null, breakdown: raw.breakdown || null,
    evaluator: raw.evaluator || null, feedback: raw.feedback || null, aiError: raw.aiError || null,
    exposure: prevAll.length, record, reached
  };
  await repo.addResult(result);
  try { def.onResult?.(raw, built); } catch (e) { console.error(e); }
  const newAchievements = await checkAchievements();
  return { result, comparison: { prev, best, levelFrom: lv.from, levelTo: lv.to }, newAchievements };
}

/**
 * Un ejercicio de práctica libre abandonado hace más de 3 días caduca: se
 * descarta sin guardar resultado (los de una sesión siguen ligados a ella).
 */
export const STALE_EXERCISE_MS = 3 * 864e5;
export async function dropStaleExercise(now = Date.now()) {
  const ae = repo.getKV('activeExercise');
  if (ae && !ae.sessionId && now - (ae.savedAt || 0) > STALE_EXERCISE_MS) { await repo.setKV('activeExercise', null); return true; }
  return false;
}
