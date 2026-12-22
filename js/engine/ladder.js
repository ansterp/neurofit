// Evaluación progresiva («escalera»): una prueba empieza fácil y va subiendo
// de nivel por tramos (2 → 4 → 6 → 8 → 10). El resultado es el nivel
// alcanzado en la escala 1–10 de la propia aplicación, la misma que usan los
// ejercicios. No es una comparación con otras personas ni una «edad mental».
import { makeRng, clamp, round, mean } from '../core/utils.js';

export const LADDER = [2, 4, 6, 8, 10];
export const PER_BAND = 2;        // preguntas por tramo en las pruebas de preguntas
export const SPEED_STEP = 5;      // respuestas por tramo en las pruebas de velocidad

/**
 * Construye una prueba en escalera combinando el mismo ejercicio generado a
 * varios niveles. Admite preguntas (quiz), velocidad (speed) y búsqueda (search).
 */
export function buildLadder(def, levels, seed, ctx) {
  const parts = levels.map((L, k) => def.build(L, makeRng(seed + 7919 * (k + 1)), ctx));
  const kernel = parts[0].kernel;
  const share = (p, n, len) => (p.limitMs == null ? null : p.limitMs * n / Math.max(1, len));
  const sumOrNull = xs => (xs.some(x => x == null) ? null : Math.round(xs.reduce((a, b) => a + b, 0)));

  if (kernel === 'quiz') {
    const seen = new Set(); const trials = []; const bandOf = [];
    parts.forEach((p, k) => {
      let n = 0;
      for (const t of p.cfg.trials) {
        const key = [t.q, t.pre, t.qText, t.answer, JSON.stringify(t.options ?? t.opts ?? "")].map(x => String(x ?? "")).join("\u0001");
        if (n >= PER_BAND || seen.has(key)) continue;
        seen.add(key); trials.push(t); bandOf.push(k); n++;
      }
    });
    return {
      ...parts[0], cfg: { ...parts[0].cfg, trials },
      limitMs: sumOrNull(parts.map(p => share(p, PER_BAND, p.cfg.trials.length))),
      targetMs: sumOrNull(parts.map(p => (p.targetMs == null ? null : p.targetMs * PER_BAND / p.cfg.trials.length))),
      params: `dificultad creciente: nivel ${levels[0]} → ${levels[levels.length - 1]}`,
      ladder: { levels, bandOf }
    };
  }

  if (kernel === 'speed') {
    const ladder = { levels, step: SPEED_STEP };
    const next = (i, r) => parts[Math.min(levels.length - 1, Math.floor(i / ladder.step))].cfg.next(i, r);
    return {
      ...parts[0], cfg: { ...parts[0].cfg, next, expectedPerMin: round(mean(parts.map(p => p.cfg.expectedPerMin)), 1) },
      params: `cada vez más difícil: nivel ${levels[0]} → ${levels[levels.length - 1]}`, ladder
    };
  }

  if (kernel === 'search') {
    const rounds = parts.map(p => p.cfg.rounds[0]);
    return {
      ...parts[0], cfg: { ...parts[0].cfg, rounds },
      limitMs: sumOrNull(parts.map(p => share(p, 1, p.cfg.rounds.length))),
      targetMs: sumOrNull(parts.map(p => (p.targetMs == null ? null : p.targetMs / p.cfg.rounds.length))),
      params: `${rounds.length} tableros cada vez más difíciles`,
      ladder: { levels, bandOf: rounds.map((_, k) => k) }
    };
  }
  throw new Error(`Escalera no disponible para el tipo ${kernel}`);
}

/**
 * Nivel alcanzado (1–10) a partir de los aciertos de cada tramo.
 * Cada tramo aporta, como máximo, los niveles que separan su nivel del
 * anterior. Lo que se acertaría al azar no cuenta: con un 25 % de aciertos
 * (o la tasa de azar de la prueba) un tramo no suma; con un 85 % suma entero.
 */
export function ladderReach(built, raw) {
  const lad = built.ladder; if (!lad) return null;
  const n = lad.levels.length;
  const per = Array.from({ length: n }, () => []);
  if (built.kernel === 'speed') {
    (raw.allTrials || []).forEach((t, i) => per[Math.min(n - 1, Math.floor(i / lad.step))].push(t.ok ? 1 : 0));
  } else if (built.kernel === 'search') {
    (raw.items || []).forEach((it, i) => per[lad.bandOf[i]]?.push(it.acc ?? (it.ok ? 1 : 0)));
  } else {
    (raw.items || []).forEach((it, i) => { if (lad.bandOf[i] != null) per[lad.bandOf[i]].push(it.ok ? 1 : 0); });
  }
  // Tasa de azar: la que informa la prueba o, en preguntas con opciones, 1/nº de opciones del tramo.
  const chanceOf = k => {
    if (raw.meta?.chance) return clamp(raw.meta.chance, 0, 0.9);
    if (built.kernel !== 'quiz') return 0;
    const ts = built.cfg.trials.filter((_, i) => lad.bandOf[i] === k);
    return ts.length ? clamp(mean(ts.map(t => (t.options?.length > 1 ? 1 / t.options.length : 0))), 0, 0.9) : 0;
  };
  let reached = 0;
  per.forEach((xs, k) => {
    const width = lad.levels[k] - (k ? lad.levels[k - 1] : 0);
    if (!xs.length) return;                                   // tramo no alcanzado
    const ch = chanceOf(k);
    const acc = mean(xs);
    const adj = ch > 0 ? clamp((acc - ch) / (1 - ch), 0, 1) : acc;
    reached += width * clamp((adj - 0.25) / 0.6, 0, 1);
  });
  return round(clamp(reached, 1, 10), 1);
}

/** Nivel de las pruebas de memoria (lista de palabras): palabras recordadas en la escala 1–10. */
export const MEMORY_TEST_LEVEL = 6;   // unas 10 palabras
export function memoryReach(raw) {
  const total = raw.total || 0; if (!total) return null;
  const intr = (raw.items || []).filter(it => /no estaba en la lista/i.test(it.q || '')).length;
  const k = (raw.correct || 0) - 0.5 * intr;
  // Recordar 2 palabras equivale al nivel 1; recordar todas menos una, al 10.
  return round(clamp(1 + 9 * (k - 2) / Math.max(1, total - 3), 1, 10), 1);
}
