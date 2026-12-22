// Utilidades compartidas por los generadores de ejercicios.
import * as repo from '../data/repo.js';
import { clamp } from '../core/utils.js';

/** Interpola un parámetro entre el nivel 1 (a) y el nivel 10 (b). */
export const lv = (level, a, b, roundIt = true) => {
  const v = a + (b - a) * (clamp(level, 1, 10) - 1) / 9;
  return roundIt ? Math.round(v) : v;
};
/** Banda de dificultad del contenido redactado (1, 2 o 3). */
export const band = level => level < 4 ? 1 : level < 7 ? 2 : 3;

/**
 * Selección de contenido evitando repeticiones: prioriza elementos nunca vistos
 * y, después, los vistos hace más tiempo. Así la mejora no se debe a recordar
 * respuestas concretas.
 */
let freshLog = null, freshReplay = null;
/** Graba (o reproduce) las selecciones de contenido de una construcción, para
 *  poder reconstruir exactamente el mismo ejercicio tras recargar la página. */
export function beginFresh(replay = null) { freshLog = []; freshReplay = replay ? [...replay] : null; }
export function endFresh() { const l = freshLog; freshLog = null; freshReplay = null; return l || []; }

export function fresh(pool, items, n, rng, idFn = x => x.id ?? x) {
  if (freshReplay && freshReplay.length) {
    rng.shuffle(items); // consume el generador igual que en la construcción original
    const ids = freshReplay.shift(); const map = new Map(items.map(i => [String(idFn(i)), i]));
    const got = ids.map(id => map.get(String(id))).filter(Boolean);
    if (got.length === ids.length) { freshLog?.push(ids); return got; }
  }
  const used = repo.getKV('usedContent', {});
  const seen = used[pool] || {};
  const scored = rng.shuffle(items).map(it => ({ it, t: seen[idFn(it)] || 0 }));
  scored.sort((a, b) => a.t - b.t);
  const chosen = scored.slice(0, n).map(s => s.it);
  const now = Date.now();
  const next = { ...seen };
  chosen.forEach(c => { next[idFn(c)] = now; });
  repo.setKV('usedContent', { ...used, [pool]: next }).catch(() => {});
  freshLog?.push(chosen.map(c => idFn(c)));
  return chosen;
}
/** Cuántos elementos de un banco no se han visto nunca (para la biblioteca). */
export function unseenCount(pool, items, idFn = x => x.id ?? x) {
  const seen = repo.getKV('usedContent', {})[pool] || {};
  return items.filter(i => !seen[idFn(i)]).length;
}

/** Ensayo de opción múltiple con opciones barajadas. */
export function mcq(rng, q, correct, distractors, extra = {}) {
  const opts = rng.shuffle([correct, ...distractors.filter(d => String(d) !== String(correct))].map(String));
  return { q, options: [...new Set(opts)], answer: String(correct), ...extra };
}

/** Distractores numéricos cercanos y verosímiles. */
export function numericDistractors(rng, ans, n = 3, spread = null) {
  const out = new Set();
  const s = spread ?? Math.max(1, Math.round(Math.abs(ans) * 0.12));
  const cands = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + s, ans - s, ans + 2 * s, ans - 2 * s];
  if (Number.isInteger(ans) && ans > 20) cands.push(Number(String(ans).split('').reverse().join('')));
  for (const c of rng.shuffle(cands)) { if (c !== ans && c >= 0 && out.size < n) out.add(c); }
  let k = 3; while (out.size < n) { out.add(ans + k); k++; }
  return [...out];
}

export const SHAPES = ['●', '▲', '■', '◆', '★', '⬟'];
export const COLORS = [
  { id: 'rojo', name: 'ROJO', css: '#E5484D' }, { id: 'azul', name: 'AZUL', css: '#3E7BFA' },
  { id: 'verde', name: 'VERDE', css: '#2FA35B' }, { id: 'amarillo', name: 'AMARILLO', css: '#D9A400' },
  { id: 'morado', name: 'MORADO', css: '#8E4EC6' }
];
export const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
export const fmt = n => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 2 });
