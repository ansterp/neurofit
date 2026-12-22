// Estadísticas: totales, evolución semanal/mensual/anual, precisión y tiempo
// por categoría, comparación de semanas, récords y mapa de constancia.
import * as repo from '../data/repo.js';
import { totals, dailySeries, periodSeries, categoryStats, records, capacitySeries } from '../engine/stats.js';
import { streaks } from '../engine/gamification.js';
import { getExercise } from '../exercises/registry.js';
import { CAPACITIES, CAP_COLORS } from '../core/constants.js';
import { icon } from '../core/icons.js';
import { esc, fmtDuration, fmtNum, fmtPct, fmtDateShort, fmtSecs, weekStart, addDays } from '../core/utils.js';
import { lineChart, barChart, heatmap } from '../ui/charts.js';
import { stat, segmented, emptyState } from '../ui/ui.js';

export function render(root) {
  const st = { period: 'week', metric: 'avg' };
  const t = totals();
  if (!t.exercises) {
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Estadísticas</div><h1>Tus datos</h1></div></div>` + emptyState('chart', 'Aún no hay estadísticas', 'Completa tu primer ejercicio para empezar a acumular datos.', '<a class="btn primary" href="#/entrenar">Entrenar</a>');
    return;
  }
  function draw() {
    const sk = streaks();
    const cfg = { week: ['week', 12, 'Semanal (12 semanas)'], month: ['month', 12, 'Mensual (12 meses)'], year: ['month', 36, 'Anual (36 meses)'] }[st.period];
    const per = periodSeries(cfg[0], cfg[1]);
    const lbl = p => cfg[0] === 'week' ? fmtDateShort(p.start) : p.start.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' });
    const metricDef = { avg: ['Puntuación media', v => fmtNum(v), [0, 100], p => p.avg], acc: ['Precisión media', v => fmtPct(v), [0, 1], p => p.acc], index: ['Índice ajustado', v => fmtNum(v), [0, 100], p => p.index], min: ['Minutos', v => fmtNum(v), [0, null], p => p.ms / 60000] }[st.metric];
    const cats = categoryStats();
    const rec = records();
    const days = dailySeries(182);
    const thisW = weekStart(), lastW = addDays(thisW, -7);
    const weeks = periodSeries('week', 2);
    const [pw, cw] = weeks;
    const sc = repo.results().filter(r => r.score != null && !r.assessment);
    const bestList = Object.values(rec.best).sort((a, b) => b.score - a.score).slice(0, 8);

    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Estadísticas</div><h1>Tus datos</h1><div class="sub">Calculadas a partir de ${t.exercises} ejercicios registrados.</div></div></div>
    <div class="grid g-4">
      <div class="card">${stat('Tiempo total', fmtDuration(t.activeMs), { ico: 'clock' })}</div>
      <div class="card">${stat('Sesiones', t.sessions, { ico: 'layers', hint: `${t.exercises} ejercicios` })}</div>
      <div class="card">${stat('Puntuación media', fmtNum(t.avgScore), { ico: 'star', hint: `Precisión ${fmtPct(t.avgAccuracy)}` })}</div>
      <div class="card">${stat('Racha máxima', sk.longest, { unit: sk.longest === 1 ? 'día' : 'días', ico: 'flame', hint: `Actual: ${sk.current}` })}</div>
    </div>
    <div class="card mt"><div class="card-head"><h3>Evolución</h3><div class="row wrap">${segmented('metric', [{ v: 'avg', l: 'Puntuación' }, { v: 'acc', l: 'Precisión' }, { v: 'index', l: 'Índice' }, { v: 'min', l: 'Minutos' }], st.metric)}${segmented('period', [{ v: 'week', l: 'Semanal' }, { v: 'month', l: 'Mensual' }, { v: 'year', l: 'Anual' }], st.period)}</div></div>
      ${st.metric === 'min' ? barChart({ data: per.map(p => ({ label: lbl(p), value: p.ms / 60000, tip: `<b>${lbl(p)}</b><br>${fmtNum(p.ms / 60000)} min · ${p.sessions} sesiones` })) }) :
        lineChart({ labels: per.map(lbl), series: [{ name: metricDef[0], color: 'var(--accent)', values: per.map(metricDef[3]) }], yMin: metricDef[2][0], yMax: metricDef[2][1], yFmt: metricDef[1] })}
      <p class="xs faint">«Índice» es la puntuación ajustada por nivel de dificultad: permite comparar periodos aunque la dificultad haya subido.</p></div>
    <div class="grid g-2 mt">
      <div class="card"><div class="card-head"><h3>Esta semana frente a la anterior</h3></div>
        <div class="table-wrap"><table class="table"><thead><tr><th></th><th class="num">Anterior</th><th class="num">Esta</th></tr></thead><tbody>
          <tr><td>Tiempo</td><td class="num">${fmtDuration(pw.ms)}</td><td class="num">${fmtDuration(cw.ms)}</td></tr>
          <tr><td>Sesiones</td><td class="num">${pw.sessions}</td><td class="num">${cw.sessions}</td></tr>
          <tr><td>Ejercicios</td><td class="num">${pw.n}</td><td class="num">${cw.n}</td></tr>
          <tr><td>Puntuación media</td><td class="num">${fmtNum(pw.avg)}</td><td class="num">${fmtNum(cw.avg)}</td></tr>
          <tr><td>Precisión</td><td class="num">${fmtPct(pw.acc)}</td><td class="num">${fmtPct(cw.acc)}</td></tr>
          <tr><td>Índice ajustado</td><td class="num">${fmtNum(pw.index)}</td><td class="num">${fmtNum(cw.index)}</td></tr>
        </tbody></table></div><p class="xs faint">Semana actual desde el lunes ${fmtDateShort(thisW)} (en curso). Anterior: desde el ${fmtDateShort(lastW)}.</p></div>
      <div class="card"><div class="card-head"><h3>Constancia</h3><span class="hint">Últimos 6 meses</span></div>${heatmap(days, repo.profile().dailyMinutes)}
        <div class="legend"><span>Menos</span>${[0, 30, 55, 80, 100].map(p => `<i style="width:12px;height:12px;border-radius:3px;display:inline-block;background:${p ? `color-mix(in srgb, var(--accent) ${p}%, transparent)` : 'var(--surface-3)'}"></i>`).join('')}<span>Más (respecto a tu objetivo diario)</span></div></div>
    </div>
    <div class="card mt"><div class="card-head"><h3>Por categoría</h3></div>
      <div class="table-wrap"><table class="table"><thead><tr><th>Categoría</th><th class="num">Ejercicios</th><th class="num">Tiempo</th><th class="num">Precisión</th><th class="num">Puntuación media</th><th class="num">Tiempo medio por ítem</th></tr></thead><tbody>
      ${cats.map(c => `<tr><td><i class="dot" style="background:${c.color}"></i> ${esc(c.name)}</td><td class="num">${c.n}</td><td class="num">${fmtDuration(c.ms)}</td><td class="num">${fmtPct(c.accuracy)}</td><td class="num">${fmtNum(c.avg)}</td><td class="num">${c.msPerItem && c.id !== 'creatividad' ? fmtSecs(c.msPerItem) : '—'}</td></tr>`).join('')}
      </tbody></table></div>
      ${barChart({ data: cats.filter(c => c.n).map(c => ({ label: c.name.split(' ')[0], value: (c.accuracy || 0) * 100, color: c.color, tip: `<b>${esc(c.name)}</b><br>Precisión ${fmtPct(c.accuracy)}` })), yMax: 100, height: 180, yFmt: v => `${fmtNum(v)} %` })}
    </div>
    <div class="card mt"><div class="card-head"><h3>Evolución por capacidad</h3><span class="hint">Índice semanal · pulsa la leyenda para ocultar series</span></div>
      ${(() => { const series = CAPACITIES.map(c => ({ c, s: capacitySeries(c.id, 'week', 12) })).filter(x => x.s.some(p => p.index != null));
        return series.length ? lineChart({ labels: series[0].s.map(p => fmtDateShort(p.start)), series: series.map(x => ({ name: x.c.short, color: CAP_COLORS[x.c.id], values: x.s.map(p => p.index) })), yMin: 0, yMax: 100, height: 260, area: false }) : '<p class="muted small">Sin datos suficientes.</p>'; })()}
    </div>
    <div class="grid g-2 mt">
      <div class="card"><div class="card-head"><h3>${icon('trophy')} Récords por ejercicio</h3></div>
        ${bestList.length ? `<div class="list">${bestList.map(r => `<div class="list-item"><div class="grow">${esc(getExercise(r.exerciseId)?.name || r.exerciseId)}<div class="xs faint">${fmtDateShort(r.endedAt)} · nivel ${fmtNum(r.level, 1)}</div></div><b>${fmtNum(r.score)}</b></div>`).join('')}</div>` : '<p class="muted small">Sin datos.</p>'}</div>
      <div class="card"><div class="card-head"><h3>${icon('medal')} Marcas personales</h3></div>
        <div class="list">
          <div class="list-item"><span class="grow">Día con más entrenamiento</span><b>${rec.maxDay ? `${fmtDuration(rec.maxDay.ms)} · ${fmtDateShort(rec.maxDay.date)}` : '—'}</b></div>
          <div class="list-item"><span class="grow">Semana con más entrenamiento</span><b>${rec.maxWeek ? `${fmtDuration(rec.maxWeek.ms)} · ${fmtDateShort(rec.maxWeek.start)}` : '—'}</b></div>
          <div class="list-item"><span class="grow">Racha más larga</span><b>${sk.longest} días</b></div>
          <div class="list-item"><span class="grow">Nivel más alto alcanzado</span><b>${rec.highestLevel ? `${fmtNum(rec.highestLevel.level, 1)} · ${esc(getExercise(rec.highestLevel.exerciseId)?.name || '')}` : '—'}</b></div>
          <div class="list-item"><span class="grow">Ejercicios sin errores (≥5 ítems)</span><b>${sc.filter(r => r.accuracy === 1 && r.total >= 5).length}</b></div>
        </div></div>
    </div>`;
  }
  root.onclick = e => {
    const b = e.target.closest('.seg button'); if (!b) return;
    st[b.parentElement.dataset.seg] = b.dataset.v; draw();
  };
  draw();
}
