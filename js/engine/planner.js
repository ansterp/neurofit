// Planificador de sesiones: decide qué ejercicios entran en cada sesión.
// Tiene en cuenta: tiempo disponible, capacidades elegidas y su prioridad,
// rendimiento reciente (las capacidades más débiles ganan presencia sin
// desplazar tus preferencias), ejercicios dominados, novedad, variedad y
// ejercicios poco practicados para medir la transferencia.
import * as repo from '../data/repo.js';
import { EXERCISES, getExercise, isAvailable } from '../exercises/registry.js';
import { CAP } from '../core/constants.js';
import { capacitySummary } from './stats.js';
import { isMastered, playLevel } from './adaptive.js';
import * as bank from './memorybank.js';
import { makeRng, clamp, daysBetween } from '../core/utils.js';

const OVERHEAD = 0.6; // minutos de instrucciones y revisión por ejercicio

export function selectedCaps(focus) {
  const prof = repo.profile();
  if (focus?.length) return focus.map(id => ({ id, priority: prof.capacities.find(c => c.id === id)?.priority || 2 }));
  return prof.capacities.length ? prof.capacities : Object.keys(CAP).map(id => ({ id, priority: 2 }));
}

/** Peso de cada capacidad = prioridad × necesidad (hasta +50 % si rinde menos). */
function capWeights(caps) {
  const summ = Object.fromEntries(capacitySummary().map(s => [s.id, s]));
  const vals = caps.map(c => summ[c.id]?.index).filter(v => v != null);
  const hi = vals.length ? Math.max(...vals) : 0, lo = vals.length ? Math.min(...vals) : 0;
  return caps.map(c => {
    const ix = summ[c.id]?.index;
    const weak = ix == null || hi === lo ? 0 : (hi - ix) / (hi - lo);
    return { id: c.id, priority: c.priority, need: 1 + 0.5 * weak, w: c.priority * (1 + 0.5 * weak), weak: weak > 0.6, index: ix };
  });
}

function exerciseStats() {
  const st = {};
  for (const r of repo.results()) {
    const s = st[r.exerciseId] || (st[r.exerciseId] = { n: 0, last: 0 });
    s.n++; s.last = Math.max(s.last, r.endedAt);
  }
  return st;
}

/**
 * @param {{minutes:number, focus?:string[], seed?:number}} o
 * @returns {{items:Array, minutes:number, caps:Array, notes:string[]}}
 */
export function planSession({ minutes, focus = null, seed = Date.now() }) {
  const rng = makeRng(seed);
  const caps = selectedCaps(focus);
  const weights = capWeights(caps);
  const capIds = new Set(caps.map(c => c.id));
  const st = exerciseStats();
  const items = []; const notes = [];
  let budget = minutes;

  // Recuerdo diferido: codificar al inicio y recordar al final.
  const wantsDelayed = (capIds.has('memoria_largo') || capIds.has('memoria_corto')) && minutes >= 10;
  if (wantsDelayed) { budget -= 2.4; notes.push('Incluye un recuerdo diferido: memorizarás una lista al principio y la recordarás al final.'); }

  // Repaso espaciado de la memoria a largo plazo.
  const lt = getExercise('memoria-largo-plazo');
  if (capIds.has('memoria_largo') && isAvailable(lt) && budget > 4) {
    items.push({ exId: lt.id, estMin: lt.estMin, reason: `Repaso espaciado: ${bank.dueItems().length} parejas pendientes` });
    budget -= lt.estMin + OVERHEAD;
  }

  const assigned = Object.fromEntries(caps.map(c => [c.id, 0]));
  const used = new Set(items.map(i => i.exId));
  let lastFamily = null, guard = 0;
  const minLeft = 1.2;

  while (budget > minLeft && guard++ < 40) {
    // 1) Capacidad con mayor déficit respecto a su peso.
    const cap = weights.map(c => ({ c, v: c.w / (1 + assigned[c.id]) + rng.float(0, 0.15) })).sort((a, b) => b.v - a.v)[0].c;
    // 2) Ejercicios candidatos para esa capacidad.
    let cands = EXERCISES.filter(e => !e.hidden && !e.sessionSplit && e.id !== 'memoria-largo-plazo' && isAvailable(e) && e.skills.includes(cap.id) && !used.has(e.id) && e.estMin + OVERHEAD <= budget + 0.8);
    if (!cands.length) cands = EXERCISES.filter(e => !e.hidden && !e.sessionSplit && isAvailable(e) && e.skills.includes(cap.id) && !used.has(e.id));
    if (!cands.length) { assigned[cap.id] += 5; if (Object.values(assigned).every(v => v >= 5)) break; continue; }
    const transferTurn = items.length % 4 === 3;
    const scoredC = cands.map(e => {
      const s = st[e.id] || { n: 0, last: 0 };
      let w = e.skills[0] === cap.id ? 3 : 1;
      if (s.n === 0) w *= 1.6;
      else w *= 1 + clamp(daysBetween(new Date(s.last), new Date()) / 7, 0, 1.5);
      if (transferTurn && s.n <= 2) w *= 2.5;
      if (isMastered(e.id) && playLevel(e.id) >= 9.5) w *= 0.5;
      if (e.family === lastFamily) w *= 0.3;
      return { e, w, s };
    });
    const pick = rng.weighted(scoredC, x => x.w);
    const e = pick.e;
    let reason;
    if (pick.s.n === 0) reason = repo.results().filter(r => !r.assessment).length < 20 ? `Nuevo · ${CAP[cap.id].short}: establece tu nivel en este formato` : 'Ejercicio nuevo: comprueba si lo que mejoras se traslada a otro formato';
    else if (transferTurn && pick.s.n <= 2) reason = 'Poco practicado: comprueba la transferencia';
    else if (cap.weak) reason = `${CAP[cap.id].short}: capacidad con menor rendimiento reciente`;
    else if (cap.priority === 3) reason = `${CAP[cap.id].short}: prioridad alta`;
    else { const d = daysBetween(new Date(pick.s.last), new Date()); reason = d >= 2 ? `Hace ${d} días que no lo practicas` : `Trabaja ${CAP[cap.id].short.toLowerCase()}`; }
    items.push({ exId: e.id, estMin: e.estMin, reason });
    used.add(e.id); assigned[cap.id]++; lastFamily = e.family;
    budget -= e.estMin + OVERHEAD;
  }
  if (!items.length) {
    const any = EXERCISES.find(e => !e.hidden && !e.sessionSplit && isAvailable(e) && e.skills.some(s => capIds.has(s)));
    items.push({ exId: any.id, estMin: any.estMin, reason: 'Sesión breve' });
  }
  // Orden: alterna categorías para mantener la atención.
  const ordered = interleave(items, rng);
  if (wantsDelayed) {
    ordered.unshift({ exId: 'recuerdo-diferido', part: 'encode', estMin: 0.8, reason: 'Memoriza ahora: lo recordarás al final' });
    ordered.push({ exId: 'recuerdo-diferido', part: 'recall', estMin: 1, reason: 'Recuerdo diferido de la lista inicial' });
  }
  const est = ordered.reduce((a, i) => a + i.estMin + OVERHEAD, 0);
  return { items: ordered, minutes, estMinutes: Math.round(est), caps: weights, notes };
}

function interleave(items, rng) {
  const out = []; const pool = [...items];
  while (pool.length) {
    const prevCat = out.length ? getExercise(out[out.length - 1].exId).cat : null;
    let i = pool.findIndex(x => getExercise(x.exId).cat !== prevCat);
    if (i < 0) i = 0;
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}
