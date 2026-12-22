// Informes semanales: historial de informes y vista detallada (10 apartados
// + recomendaciones basadas en los datos).
import * as repo from '../data/repo.js';
import { buildWeekReport, generatePending } from '../engine/reports.js';
import { icon } from '../core/icons.js';
import { esc, fmtDuration, fmtNum, fmtPct, fmtSecs, weekStart } from '../core/utils.js';
import { emptyState } from '../ui/ui.js';

export function render(root, [id]) {
  // Si la app ha estado abierta al cambiar de semana, el informe se genera al entrar aquí (sin duplicados).
  let alive = true;
  generatePending().then(created => { if (created.length && alive) draw(); }).catch(e => console.error(e));
  draw();
  return () => { alive = false; };

  function draw() {
  const reps = repo.reports().slice().reverse();
  if (id) {
    const r = id === 'actual' ? buildWeekReport(weekStart()) : reps.find(x => x.id === id);
    if (!r) { root.innerHTML = emptyState('alert', 'Informe no encontrado', '', '<a class="btn" href="#/informes">Volver</a>'); return; }
    return detail(root, r, id === 'actual');
  }
  root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Informes semanales</div><h1>Informes</h1><div class="sub">Se generan automáticamente al terminar cada semana (lunes a domingo).</div></div>
    <a class="btn" href="#/informes/actual">${icon('activity')} Semana en curso (parcial)</a></div>
    ${reps.length ? `<div class="card"><div class="list">${reps.map(r => `<a class="list-item" href="#/informes/${r.id}" style="color:inherit">${icon('report')}<div class="grow"><div style="font-weight:600">Semana ${esc(r.label)}</div>
      <div class="xs muted">${fmtDuration(r.data.time.ms)} · ${r.data.sessions.n} sesiones · ${r.data.days.n} días${r.insufficient ? ' · datos limitados' : ''}</div></div>${icon('chevronR')}</a>`).join('')}</div></div>`
      : emptyState('report', 'Todavía no hay informes', 'El primer informe aparecerá cuando termine tu primera semana con entrenamiento. Mientras tanto puedes ver el resumen parcial de la semana en curso.', '<a class="btn" href="#/informes/actual">Ver semana en curso</a>')}`;
  }
}

function delta(cur, prev, { fmt = v => fmtNum(v), invert = false, unit = '' } = {}) {
  if (cur == null || prev == null) return '<span class="faint xs">sin comparación</span>';
  const d = cur - prev; const good = invert ? d < 0 : d > 0;
  const cls = Math.abs(d) < 1e-9 ? 'flat' : good ? 'up' : 'down';
  return `<span class="delta ${cls}">${d > 0 ? '+' : d < 0 ? '−' : ''}${fmt(Math.abs(d))}${unit}</span> <span class="xs faint">vs. semana anterior</span>`;
}

function detail(root, r, partial) {
  const d = r.data;
  const sec = (n, title, body) => `<div class="report-sec"><h3><span class="n">${n}</span>${title}</h3>${body}</div>`;
  const capList = list => list.length ? list.map(c => `<span class="chip ${c.delta > 0 ? 'ok' : 'bad'}">${esc(c.name)} ${c.delta > 0 ? '+' : ''}${fmtNum(c.delta, 1)}</span>`).join(' ') : '';
  root.innerHTML = `<div class="page-head"><div><div class="eyebrow">${partial ? 'Semana en curso (parcial)' : 'Informe semanal'}</div><h1>Semana ${esc(r.label)}</h1>
    <div class="sub">${partial ? 'Resumen provisional: la semana aún no ha terminado.' : 'Generado automáticamente a partir de tus resultados.'}</div></div><a class="btn" href="#/informes">${icon('back')} Informes</a></div>
    ${r.insufficient ? `<div class="notice warn mb">${icon('alert')}<div>Hay pocos resultados esta semana (menos de 5 puntuados). Las comparaciones son poco fiables y se indican solo cuando hay datos suficientes.</div></div>` : ''}
    <div class="card pad-lg">
      ${sec(1, 'Tiempo total entrenado', `<p><b style="font-size:20px">${fmtDuration(d.time.ms)}</b> ${delta(d.time.ms / 60000, d.time.prevMs / 60000, { fmt: v => fmtNum(v), unit: ' min' })}</p>`)}
      ${sec(2, 'Sesiones completadas', `<p><b style="font-size:20px">${d.sessions.n}</b> sesiones · ${d.sessions.exercises} ejercicios ${delta(d.sessions.n, d.sessions.prev, { unit: '' })}</p>`)}
      ${sec(3, 'Constancia', `<p>Entrenaste <b>${d.days.n} de ${d.days.target}</b> días previstos y cumpliste el objetivo diario <b>${d.days.goalDays}</b> ${d.days.goalDays === 1 ? 'día' : 'días'}.</p><div class="progress"><i style="width:${Math.min(100, d.days.n / d.days.target * 100)}%"></i></div>`)}
      ${sec(4, 'Capacidades que más mejoraron', d.improved.length ? `<p>${capList(d.improved)}</p><p class="xs faint">Diferencia de índice ajustado por nivel en ejercicios realizados ambas semanas (mín. 3 resultados en cada una).</p>` : '<p class="muted">No hay mejoras claras con datos comparables esta semana.</p>')}
      ${sec(5, 'Capacidades con bajada o menor rendimiento', `${d.declined.length ? `<p>Bajada: ${capList(d.declined)}</p>` : '<p class="muted">Sin bajadas claras con datos comparables.</p>'}${d.weakest.length ? `<p>Rendimiento relativo más bajo: ${d.weakest.map(w => `<span class="chip warn">${esc(w.name)} · ${fmtNum(w.index)}</span>`).join(' ')}</p>` : ''}`)}
      ${sec(6, 'Precisión', `<p><b style="font-size:20px">${fmtPct(d.accuracy.cur)}</b> ${delta(d.accuracy.cur != null ? d.accuracy.cur * 100 : null, d.accuracy.prev != null ? d.accuracy.prev * 100 : null, { unit: ' pts' })}</p>`)}
      ${sec(7, 'Velocidad de respuesta', d.speed.msPerItem != null ? `<p><b style="font-size:20px">${fmtSecs(d.speed.msPerItem)}</b> por ítem de media ${delta(d.speed.msPerItem / 1000, d.speed.prev != null ? d.speed.prev / 1000 : null, { fmt: v => fmtNum(v, 1), unit: ' s', invert: true })}</p><p class="xs faint">Media en ejercicios cerrados; depende de la mezcla de ejercicios de cada semana.</p>` : '<p class="muted">Datos insuficientes.</p>')}
      ${sec(8, 'Récords de la semana', d.records.length ? `<div class="row wrap">${d.records.map(x => `<span class="chip ok">${icon('trophy')} ${esc(x.name)} · ${fmtNum(x.score)}</span>`).join('')}</div>` : '<p class="muted">Sin récords personales esta semana.</p>')}
      ${sec(9, 'Dificultad alcanzada', d.level.cur != null ? `<p>Nivel medio de los ejercicios: <b>${fmtNum(d.level.cur, 1)}</b> ${delta(d.level.cur, d.level.prev, { fmt: v => fmtNum(v, 1) })}</p>` : '<p class="muted">Sin datos.</p>')}
      ${sec(10, 'Capacidades sin practicar', d.neglected.length ? `<p>${d.neglected.map(id => `<span class="chip">${esc(d.capacities.find(c => c.id === id)?.name || id)}</span>`).join(' ')}</p>` : '<p class="muted">Practicaste todas tus capacidades seleccionadas.</p>')}
      <div class="report-sec"><h3>${icon('bulb')} Recomendaciones</h3>${r.recommendations.map(x => `<div class="rec">${esc(x)}</div>`).join('') || '<p class="muted">Sin recomendaciones específicas.</p>'}</div>
    </div>
    <p class="xs faint mt">Los informes describen tu rendimiento en los ejercicios de NEUROFIT; no son una medida de capacidad cognitiva general.</p>`;
}
