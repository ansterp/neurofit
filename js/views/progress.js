// Mi progreso: punto de partida frente a situación actual, por capacidad.
// Distingue rendimiento en ejercicios practicados, en primeras exposiciones
// (transferencia) y en evaluaciones periódicas.
import * as repo from '../data/repo.js';
import { capacitySummary, practiceVsTransfer, capacitySeries, scored } from '../engine/stats.js';
import { CAP, CAP_COLORS, CAPACITIES, DISCLAIMER, levelName } from '../core/constants.js';
import { assessmentReach } from '../engine/assessment.js';
import { icon } from '../core/icons.js';
import { esc, fmtNum, fmtPct, fmtDateShort, fmtDateFull, mean, fmtSecs } from '../core/utils.js';
import { radarChart, lineChart } from '../ui/charts.js';
import { emptyState } from '../ui/ui.js';
import { getExercise } from '../exercises/registry.js';

export function render(root) {
  const summ = capacitySummary();
  const as = repo.assessments().filter(a => a.status === 'completed');
  const first = as[0], lastA = as[as.length - 1];
  const pvt = practiceVsTransfer();
  const all = scored().filter(r => !r.assessment);

  if (!all.length && !as.length) {
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Mi progreso</div><h1>Tu evolución</h1></div></div>` +
      emptyState('trending', 'Aún no hay datos', 'Completa la evaluación inicial o una sesión de entrenamiento para empezar a ver tu progreso.', '<a class="btn primary" href="#/evaluacion">Evaluación inicial</a> <a class="btn" href="#/entrenar">Entrenar</a>');
    return;
  }

  // Por capacidad: primeras vs. últimas sesiones (índice ajustado), precisión, rapidez y nivel.
  const rows = CAPACITIES.map(c => {
    const rs = all.filter(r => r.skills?.includes(c.id));
    if (rs.length < 2) return { c, n: rs.length };
    const k = Math.min(5, Math.floor(rs.length / 2));
    const early = rs.slice(0, k), late = rs.slice(-k);
    const ei = mean(early.map(r => r.index)), li = mean(late.map(r => r.index));
    const timed = list => { const t = list.filter(r => r.total > 0 && !getExercise(r.exerciseId)?.open); return t.length ? mean(t.map(r => r.activeMs / r.total)) : null; };
    return { c, n: rs.length, k, ei, li, delta: li - ei, pct: ei > 0 ? (li - ei) / ei : null,
      accE: mean(early.map(r => r.accuracy)), accL: mean(late.map(r => r.accuracy)), spE: timed(early), spL: timed(late),
      lvMax: Math.max(...rs.map(r => r.level)), lvNow: mean(late.map(r => r.level)) };
  });

  const axes = CAPACITIES.map(c => {
    const s = summ.find(x => x.id === c.id);
    const base = first ? (first.byCap[c.id]?.score ?? null) : null;
    return { label: c.short.replace('Memoria ', 'Mem. ').replace('Resolución de problemas', 'Problemas'), value: s?.index ?? null, base: null, baseScore: base };
  });

  // Nivel alcanzado (1–10) por capacidad: primera evaluación frente a la última.
  const R0 = first ? assessmentReach(first) : null, R1 = first && lastA !== first ? assessmentReach(lastA) : null;
  const lvRow = (name, a, b) => `<tr><td>${esc(name)}</td><td class="num"><b>${a != null ? fmtNum(a, 1) : '—'}</b> <span class="xs muted">${a != null ? levelName(a) : ''}</span></td>${as.length > 1 ? `<td class="num"><b>${b != null ? fmtNum(b, 1) : '—'}</b> <span class="xs muted">${b != null ? levelName(b) : ''}</span></td><td class="num">${a != null && b != null ? deltaSpan(Math.round((b - a) * 10) / 10, 0.45) : '—'}</td>` : ''}</tr>`;
  const tests = R0 ? [...Object.entries(R0.byCap).map(([c, v]) => lvRow(CAP[c].name, v, R1?.byCap[c])), lvRow('Nivel global', R0.total, R1?.total).replace('<tr>', '<tr style="border-top:2px solid var(--border)">')].join('') : '';

  const [sel] = [CAPACITIES.find(c => (summ.find(s => s.id === c.id)?.n || 0) > 0)?.id || CAPACITIES[0].id];

  root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Mi progreso</div><h1>Tu evolución</h1><div class="sub">Punto de partida frente a situación actual, con datos reales de tus ejercicios.</div></div>
    <a class="btn" href="#/evaluacion">${icon('target')} ${as.length ? 'Evaluaciones' : 'Evaluación inicial'}</a></div>
    <div class="grid g-2">
      <div class="card"><div class="card-head"><h3>Perfil actual por capacidad</h3><span class="hint">Índice 0–100 ajustado por nivel</span></div>
        ${axes.filter(a => a.value != null).length >= 3 ? radarChart({ axes, names: ['Actual'] }) : '<p class="muted small">Se mostrará cuando tengas datos en al menos tres capacidades.</p>'}</div>
      <div class="card"><div class="card-head"><h3>Práctica frente a transferencia</h3></div>
        <p class="small muted" style="margin-top:0">Mejorar en ejercicios muy repetidos puede deberse a la familiaridad. Por eso comparamos tu rendimiento en ejercicios practicados (5 veces o más) con el de ejercicios que haces por primera o segunda vez.</p>
        <div class="kv mt">
          <div><div class="k">Practicados</div><div class="v">${pvt.practiced != null ? fmtNum(pvt.practiced) : '—'}</div><div class="xs faint">${pvt.nPracticed} resultados</div></div>
          <div><div class="k">Primeras exposiciones</div><div class="v">${pvt.firsts != null ? fmtNum(pvt.firsts) : '—'}</div><div class="xs faint">${pvt.nFirsts} resultados</div></div>
          <div><div class="k">Tendencia en nuevos</div><div class="v">${pvt.firstsTrend != null ? deltaSpan(pvt.firstsTrend) : '—'}</div><div class="xs faint">últimas 10 vs. anteriores</div></div>
        </div>
        <p class="xs faint mt">${pvt.firstsTrend == null ? 'Se necesitan al menos 8 primeras exposiciones para estimar una tendencia.' : pvt.firstsTrend > 2 ? 'Tu rendimiento en ejercicios nuevos también mejora: indica transferencia dentro de la app, no necesariamente fuera de ella.' : 'Sin mejora clara en ejercicios nuevos por ahora.'}</p>
      </div>
    </div>
    <div class="card mt"><div class="card-head"><h3>Inicio frente a ahora</h3><span class="hint">Media de tus primeros resultados frente a los últimos en cada capacidad</span></div>
      <div class="table-wrap"><table class="table"><thead><tr><th>Capacidad</th><th class="num">Inicio</th><th class="num">Ahora</th><th class="num">Cambio</th><th class="num">Precisión</th><th class="num">Tiempo por ítem</th><th class="num">Nivel máx.</th><th class="num">Datos</th></tr></thead><tbody>
      ${rows.map(r => r.ei == null ? `<tr><td><i class="dot" style="background:${CAP_COLORS[r.c.id]}"></i> ${esc(r.c.short)}</td><td colspan="6" class="faint small">Datos insuficientes (${r.n})</td><td class="num">${r.n}</td></tr>` :
        `<tr><td><i class="dot" style="background:${CAP_COLORS[r.c.id]}"></i> ${esc(r.c.short)}</td><td class="num">${fmtNum(r.ei)}</td><td class="num"><b>${fmtNum(r.li)}</b></td><td class="num">${r.n >= 6 ? deltaSpan(r.delta) + (r.pct != null ? ` <span class="xs faint">(${r.pct > 0 ? '+' : ''}${fmtNum(r.pct * 100)} %)</span>` : '') : '<span class="xs faint">pocos datos</span>'}</td>
        <td class="num">${fmtPct(r.accE)} → ${fmtPct(r.accL)}</td><td class="num">${r.spE != null ? `${fmtSecs(r.spE)} → ${fmtSecs(r.spL)}` : '—'}</td><td class="num">${fmtNum(r.lvMax, 1)}</td><td class="num">${r.n}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="xs faint mt">El cambio solo se muestra con 6 resultados o más. «Inicio» y «Ahora» usan hasta 5 resultados cada uno.</p></div>
    <div class="card mt"><div class="card-head"><h3>Evolución semanal de una capacidad</h3>
      <select class="input" style="max-width:260px" data-cap>${CAPACITIES.map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
      <div data-capchart></div></div>
    ${first ? `<div class="card mt"><div class="card-head"><h3>Evaluaciones</h3><span class="hint">${as.length} realizadas · nivel alcanzado de 1 a 10</span></div>
      <div class="table-wrap"><table class="table"><thead><tr><th>Capacidad</th><th class="num">Inicial (${fmtDateShort(first.date)})</th>${as.length > 1 ? `<th class="num">Última (${fmtDateShort(lastA.date)})</th><th class="num">Cambio</th>` : ''}</tr></thead><tbody>${tests}</tbody></table></div>
      <div class="row wrap mt">${as.map(a => `<a class="chip" href="#/evaluacion/${a.id}">${icon('report')} ${fmtDateFull(a.date)}</a>`).join('')}</div></div>` : ''}
    <p class="xs faint mt">${DISCLAIMER}</p>`;

  const drawCap = id => {
    const s = capacitySeries(id, 'week', 12);
    root.querySelector('[data-capchart]').innerHTML = s.some(p => p.index != null)
      ? lineChart({ labels: s.map(p => fmtDateShort(p.start)), series: [{ name: CAP[id].short, color: CAP_COLORS[id], values: s.map(p => p.index) }], yMin: 0, yMax: 100, height: 200, tipFmt: (sr, i, v) => `<b>Semana del ${fmtDateShort(s[i].start)}</b><br>Índice: ${fmtNum(v)} · ${s[i].n} resultados` })
      : '<p class="muted small">Sin datos para esta capacidad en las últimas 12 semanas.</p>';
  };
  root.querySelector('[data-cap]').onchange = e => drawCap(e.target.value);
  drawCap(sel);
}

function deltaSpan(d, thr = 1) {
  const cls = d > thr ? 'up' : d < -thr ? 'down' : 'flat';
  return `<span class="delta ${cls}">${d > 0 ? '+' : ''}${fmtNum(d, 1)}</span>`;
}
