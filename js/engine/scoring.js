// Puntuación de un ejercicio: equilibra precisión y rapidez sin premiar la
// rapidez a costa de errores (la componente de velocidad se multiplica por la
// precisión). Produce además un índice normalizado por dificultad, que permite
// comparar resultados obtenidos en niveles distintos del mismo ejercicio.
import { clamp, round } from '../core/utils.js';

/**
 * @returns {{accuracy:number, speedNorm:number|null, score:number|null, index:number|null}}
 */
export function computeScore(def, built, raw, activeMs, level) {
  if (built.noScore) return { accuracy: null, speedNorm: null, score: null, index: null };
  const total = raw.total || 0;
  let accuracy = raw.accuracy ?? (total ? raw.correct / total : 0);
  accuracy = clamp(accuracy, 0, 1);
  let speedNorm = null, score;
  const w = built.kernel === 'speed' ? Math.max(0.55, def.speedWeight || 0) : (def.speedWeight || 0);
  // Precisión corregida por azar en tareas de respuesta binaria (velocidad con
  // 2 opciones, detección tipo N-back): responder al azar equivale a 0, no a la
  // mitad de la puntuación. La precisión mostrada sigue siendo la real.
  const ch = clamp(raw.meta?.chance || 0, 0, 0.9);
  const accAdj = ch > 0 ? clamp((accuracy - ch) / (1 - ch), 0, 1) : accuracy;

  if (def.open) {
    score = accuracy * 100;                       // creatividad: sin componente de velocidad
  } else if (raw.meta?.expectedPerMin) {
    // La rapidez solo cuenta en la medida en que las respuestas son correctas.
    speedNorm = clamp(raw.meta.perMin / raw.meta.expectedPerMin, 0, 1);
    score = 100 * accAdj * ((1 - w) + w * speedNorm);
  } else if (built.targetMs && activeMs > 0) {
    speedNorm = clamp(built.targetMs / activeMs, 0, 1);
    score = 100 * accAdj * ((1 - w) + w * speedNorm);
  } else {
    score = accAdj * 100;
  }
  score = round(clamp(score, 0, 100), 1);
  return { accuracy: round(accuracy, 4), speedNorm: speedNorm == null ? null : round(speedNorm, 3), score, index: perfIndex(level, score) };
}

/**
 * Índice de rendimiento ajustado por dificultad (0–100).
 * Nivel × 10 marca el centro; la puntuación desplaza ±10 puntos como máximo.
 * Ej.: nivel 5 con 70 puntos → 50; nivel 5 con 100 → 60; nivel 6 con 70 → 60.
 */
export const perfIndex = (level, score) => score == null ? null : round(clamp(level * 10 + (score - 70) / 3, 0, 100), 1);

export function scoreLabel(score) {
  if (score == null) return '';
  if (score >= 90) return 'Excelente';
  if (score >= 75) return 'Muy bien';
  if (score >= 60) return 'Bien';
  if (score >= 45) return 'Mejorable';
  return 'Exigente';
}
