// Informes semanales (lunes a domingo). Se generan automáticamente al abrir la
// app para cada semana terminada con actividad. Solo afirman cambios cuando hay
// datos suficientes y comparables (mismo ejercicio, índice ajustado por nivel).
import * as repo from '../data/repo.js';
import { CAPACITIES, CAP } from '../core/constants.js';
import { getExercise } from '../exercises/registry.js';
import { mean, sum, round, weekStart, addDays, dayKey, fmtDateShort, fmtDuration } from '../core/utils.js';

const MIN_N = 3;      // resultados mínimos por capacidad para opinar
const MIN_DELTA = 4;  // diferencia mínima de índice para hablar de cambio

function inRange(list, a, b, key = 'endedAt') { return list.filter(x => x[key] >= +a && x[key] < +b); }

/** Cambio por capacidad comparando solo ejercicios presentes en ambas semanas. */
function capChanges(cur, prev) {
  return CAPACITIES.map(c => {
    const a = cur.filter(r => r.score != null && !r.assessment && r.skills?.includes(c.id));
    const b = prev.filter(r => r.score != null && !r.assessment && r.skills?.includes(c.id));
    const common = [...new Set(a.map(r => r.exerciseId))].filter(id => b.some(r => r.exerciseId === id));
    const ac = a.filter(r => common.includes(r.exerciseId)), bc = b.filter(r => common.includes(r.exerciseId));
    const enough = ac.length >= MIN_N && bc.length >= MIN_N;
    return { id: c.id, name: c.short, n: a.length, nPrev: b.length, comparable: ac.length,
      index: a.length ? round(mean(a.map(r => r.index)), 1) : null,
      delta: enough ? round(mean(ac.map(r => r.index)) - mean(bc.map(r => r.index)), 1) : null };
  });
}

export function buildWeekReport(ws) {
  ws = weekStart(ws); const we = addDays(ws, 7); const ps = addDays(ws, -7);
  const prof = repo.profile();
  const all = repo.results();
  const cur = inRange(all, ws, we), prev = inRange(all, ps, ws);
  const sess = inRange(repo.sessions().filter(s => s.status === 'completed'), ws, we, 'startedAt');
  const prevSess = inRange(repo.sessions().filter(s => s.status === 'completed'), ps, ws, 'startedAt');
  const days = new Set(cur.map(r => dayKey(new Date(r.endedAt))));
  const sc = cur.filter(r => r.score != null && !r.assessment), psc = prev.filter(r => r.score != null && !r.assessment);
  const ms = sum(cur.map(r => r.activeMs || 0)), pms = sum(prev.map(r => r.activeMs || 0));
  const acc = sc.length ? mean(sc.map(r => r.accuracy)) : null, pacc = psc.length ? mean(psc.map(r => r.accuracy)) : null;
  const perItem = list => { const t = list.filter(r => r.total > 0 && r.activeMs && !getExercise(r.exerciseId)?.open); return t.length >= MIN_N ? mean(t.map(r => r.activeMs / r.total)) : null; };
  const spd = perItem(sc), pspd = perItem(psc);
  const changes = capChanges(cur, prev);
  const improved = changes.filter(c => c.delta != null && c.delta >= MIN_DELTA).sort((a, b) => b.delta - a.delta);
  const declined = changes.filter(c => c.delta != null && c.delta <= -MIN_DELTA).sort((a, b) => a.delta - b.delta);
  const trained = changes.filter(c => c.n > 0);
  const weakest = trained.filter(c => c.index != null && c.n >= MIN_N).sort((a, b) => a.index - b.index).slice(0, 2);
  const selected = prof.capacities.map(c => c.id);
  const neglected = selected.filter(id => !trained.some(t => t.id === id));
  const records = cur.filter(r => r.record).map(r => ({ exerciseId: r.exerciseId, name: getExercise(r.exerciseId)?.name || r.exerciseId, score: r.score }));
  const lvl = sc.length ? mean(sc.map(r => r.level)) : null, plvl = psc.length ? mean(psc.map(r => r.level)) : null;
  const goalMs = prof.dailyMinutes * 60000;
  const byDay = {}; cur.forEach(r => { const k = dayKey(new Date(r.endedAt)); byDay[k] = (byDay[k] || 0) + (r.activeMs || 0); });
  const goalDays = Object.values(byDay).filter(v => v >= goalMs).length;

  const recs = [];
  if (!cur.length) recs.push('No hubo entrenamiento esta semana. Retomar con sesiones cortas (5–10 minutos) facilita recuperar el hábito.');
  else {
    if (days.size < prof.weeklyDays) recs.push(`Entrenaste ${days.size} de los ${prof.weeklyDays} días previstos. Repartir el tiempo en más días suele ser más eficaz que sesiones largas aisladas.`);
    if (neglected.length) recs.push(`No practicaste: ${neglected.map(id => CAP[id].short.toLowerCase()).join(', ')}. La próxima sesión automática les dará prioridad.`);
    if (weakest.length) recs.push(`Tu rendimiento relativo más bajo fue en ${weakest.map(w => w.name.toLowerCase()).join(' y ')}. El planificador les dará algo más de presencia sin desplazar tus prioridades.`);
    if (acc != null && acc < 0.7) recs.push('Tu precisión media fue inferior al 70 %. Prioriza la exactitud sobre la velocidad: la dificultad se ajustará a la baja hasta que te resulte cómoda.');
    if (acc != null && acc > 0.9 && spd != null && pspd != null && spd > pspd) recs.push('Precisión muy alta pero algo más lenta que la semana anterior: puedes intentar responder con más agilidad.');
    if (declined.length) recs.push(`Bajada en ${declined.map(d => d.name.toLowerCase()).join(', ')} frente a la semana anterior en ejercicios comparables. Puede deberse a cansancio, horario o variación normal; conviene observar la tendencia antes de sacar conclusiones.`);
    if (!improved.length && !declined.length && cur.length) recs.push('Sin cambios claros respecto a la semana anterior con los datos disponibles. Es normal: los cambios fiables requieren varias semanas.');
  }
  return {
    id: `w-${dayKey(ws)}`, weekStart: +ws, weekEnd: +we, createdAt: Date.now(),
    label: `${fmtDateShort(ws)} – ${fmtDateShort(addDays(we, -1))}`,
    insufficient: sc.length < 5,
    data: {
      time: { ms, prevMs: pms },
      sessions: { n: sess.length, prev: prevSess.length, exercises: cur.length },
      days: { n: days.size, target: prof.weeklyDays, goalDays },
      improved, declined, weakest, neglected,
      accuracy: { cur: acc, prev: pacc },
      speed: { msPerItem: spd, prev: pspd },
      records,
      level: { cur: lvl, prev: plvl },
      capacities: changes
    },
    recommendations: recs
  };
}

/** Genera los informes de semanas terminadas que aún no existan. */
// Llamadas simultáneas (arranque y vista de informes) comparten la misma generación.
let pending = null;
export function generatePending() {
  pending ??= doGenerate().finally(() => { pending = null; });
  return pending;
}
async function doGenerate() {
  const rs = repo.results(); if (!rs.length) return [];
  const have = new Set(repo.reports().map(r => r.id));
  const first = weekStart(new Date(rs[0].endedAt)); const thisWeek = weekStart();
  const created = [];
  for (let w = first; w < thisWeek; w = addDays(w, 7)) {
    const id = `w-${dayKey(w)}`; if (have.has(id)) continue;
    if (!inRange(rs, w, addDays(w, 7)).length && !inRange(rs, addDays(w, -7), w).length) continue;
    const rep = buildWeekReport(w); await repo.saveReport(rep); created.push(rep);
  }
  return created;
}

export const fmtMs = ms => fmtDuration(ms);
