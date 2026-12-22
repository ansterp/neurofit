// Adaptación por edad. No es una valoración de capacidades: solo da más
// tiempo y un punto de partida más suave a quien lo prefiera. La dificultad
// adaptativa sigue ajustándose después a los resultados reales de cada persona.
//  - pace: multiplica los tiempos (límites, tiempo para memorizar, ritmo de
//    las letras, tiempo por pregunta) y reduce el ritmo esperado en los
//    ejercicios de velocidad, para que la rapidez puntúe de forma justa.
//  - levelOffset: rebaja el nivel con el que se empieza cada ejercicio.
export const AGE_GROUPS = [
  { id: 'menos50', label: 'Menos de 50 años', min: 0, max: 49, pace: 1, levelOffset: 0 },
  { id: '50s', label: '50 a 59 años', min: 50, max: 59, pace: 1.15, levelOffset: -0.25 },
  { id: '60s', label: '60 a 69 años', min: 60, max: 69, pace: 1.3, levelOffset: -0.5 },
  { id: '70s', label: '70 a 79 años', min: 70, max: 79, pace: 1.5, levelOffset: -1 },
  { id: '80mas', label: '80 años o más', min: 80, max: 200, pace: 1.7, levelOffset: -1.5 }
];

export const MIN_AGE = 8;
export const MAX_AGE = 110;

/** Edad válida (número entero dentro del rango) o null. */
export function validAge(v) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= MIN_AGE && n <= MAX_AGE ? n : null;
}

/** Ajustes para una edad. Sin edad indicada no se adapta nada. */
export function ageAdjust(age, { adapt = true } = {}) {
  const a = validAge(age);
  const g = a == null ? null : AGE_GROUPS.find(x => a >= x.min && a <= x.max);
  if (!g || !adapt) return { age: a, group: g?.id || null, pace: 1, levelOffset: 0, senior: a != null && a >= 60 };
  return { age: a, group: g.id, pace: g.pace, levelOffset: g.levelOffset, senior: a >= 60 };
}

/** Texto breve para mostrar en Configuración e instrucciones. */
export function ageAdjustText(adj) {
  if (adj.pace === 1 && !adj.levelOffset) return 'Tiempos estándar.';
  return `Tienes un ${Math.round((adj.pace - 1) * 100)} % más de tiempo y los ejercicios nuevos empiezan algo más fáciles. Después la dificultad se ajusta a tus resultados.`;
}
