// Gráficos SVG ligeros y sin dependencias: líneas, barras, radar y mapa de calor.
// Interactivos: tooltip al pasar el ratón o tocar, y leyenda que oculta series.
import { esc, fmtNum } from '../core/utils.js';

let tipsReady = false;
export function initChartTips() {
  if (tipsReady) return; tipsReady = true;
  const show = e => {
    const t = e.target.closest?.('[data-tip]'); const chart = t?.closest('.chart');
    document.querySelectorAll('.chart-tip.show').forEach(x => { if (!chart || !chart.contains(x)) x.classList.remove('show'); });
    if (!t || !chart) return;
    let tip = chart.querySelector('.chart-tip');
    if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; chart.appendChild(tip); }
    tip.innerHTML = t.dataset.tip;
    const cr = chart.getBoundingClientRect(), tr = t.getBoundingClientRect();
    let x = tr.left + tr.width / 2 - cr.left, y = tr.top - cr.top - 8;
    tip.style.left = `${Math.max(40, Math.min(cr.width - 40, x))}px`; tip.style.top = `${y}px`;
    tip.classList.add('show');
  };
  document.addEventListener('mouseover', show);
  document.addEventListener('click', show);
  document.addEventListener('click', e => {
    const lg = e.target.closest('.legend [data-series]'); if (!lg) return;
    const chart = lg.closest('.chart-wrap'); lg.classList.toggle('off');
    chart.querySelectorAll(`[data-s="${lg.dataset.series}"]`).forEach(el => el.style.display = lg.classList.contains('off') ? 'none' : '');
  });
}

const niceMax = v => { if (v <= 0) return 1; const p = 10 ** Math.floor(Math.log10(v)); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };

/**
 * series: [{ name, color, values:[number|null] }], labels: [string]
 */
export function lineChart({ labels, series, height = 220, yMin = null, yMax = null, yFmt = v => fmtNum(v), area = true, tipFmt }) {
  const W = 640, H = height, L = 36, R = 10, T = 12, B = 26;
  const all = series.flatMap(s => s.values).filter(v => v != null);
  if (!all.length) return `<div class="chart empty small">Sin datos todavía en este periodo.</div>`;
  const lo = yMin ?? Math.min(0, ...all), hi = yMax ?? niceMax(Math.max(...all) * 1.08);
  const n = labels.length; const x = i => L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1));
  const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo || 1));
  const ticks = 4; let grid = '';
  for (let k = 0; k <= ticks; k++) { const v = lo + (hi - lo) * k / ticks; grid += `<line class="gridline" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${esc(yFmt(v))}</text>`; }
  const step = Math.ceil(n / 8); let xl = '';
  labels.forEach((lb, i) => { if (i % step === 0 || i === n - 1) xl += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(lb)}</text>`; });
  let paths = '';
  series.forEach((s, si) => {
    const pts = s.values.map((v, i) => v == null ? null : [x(i), y(v), v, i]).filter(Boolean);
    if (!pts.length) return;
    const d = pts.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
    if (area && series.length === 1 && pts.length > 1) paths += `<path data-s="${si}" d="${d}L${pts[pts.length - 1][0]},${y(lo)}L${pts[0][0]},${y(lo)}Z" style="fill:${s.color};opacity:.10"/>`;
    paths += `<path data-s="${si}" d="${d}" style="fill:none;stroke:${s.color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    paths += pts.map(p => `<circle data-s="${si}" cx="${p[0]}" cy="${p[1]}" r="${pts.length > 40 ? 2.5 : 4}" style="fill:var(--surface);stroke:${s.color}" stroke-width="2" data-tip="${esc(tipFmt ? tipFmt(s, p[3], p[2]) : `<b>${esc(labels[p[3]])}</b><br>${esc(s.name)}: ${esc(yFmt(p[2]))}`)}"/>`).join('');
  });
  const legend = series.length > 1 ? `<div class="legend">${series.map((s, i) => `<span data-series="${i}"><i class="dot" style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>` : '';
  return `<div class="chart-wrap"><div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img"><g class="axis">${grid}${xl}</g>${paths}</svg></div>${legend}</div>`;
}

/** data: [{ label, value, color?, tip? }] */
export function barChart({ data, height = 200, yFmt = v => fmtNum(v), color = 'var(--accent)', yMax = null }) {
  if (!data.length || data.every(d => !d.value)) return `<div class="chart empty small">Sin datos todavía en este periodo.</div>`;
  const W = 640, H = height, L = 36, R = 10, T = 12, B = 26;
  const hi = yMax ?? niceMax(Math.max(...data.map(d => d.value || 0)) * 1.08);
  const n = data.length, bw = (W - L - R) / n;
  const y = v => T + (H - T - B) * (1 - v / hi);
  let grid = ''; for (let k = 0; k <= 4; k++) { const v = hi * k / 4; grid += `<line class="gridline" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${esc(yFmt(v))}</text>`; }
  const step = Math.ceil(n / 10);
  const bars = data.map((d, i) => {
    const h = Math.max(0, (H - T - B) * (d.value || 0) / hi); const bx = L + i * bw + bw * 0.18;
    return `<rect x="${bx}" y="${y(d.value || 0)}" width="${bw * 0.64}" height="${h}" rx="${Math.min(6, bw * 0.2)}" style="fill:${d.color || color}" data-tip="${esc(d.tip || `<b>${esc(d.label)}</b><br>${esc(yFmt(d.value || 0))}`)}"/>
      ${i % step === 0 || i === n - 1 ? `<text x="${L + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${esc(d.label)}</text>` : ''}`;
  }).join('');
  return `<div class="chart-wrap"><div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img"><g class="axis">${grid}${bars}</g></svg></div></div>`;
}

/** axes: [{ label, value (0–100|null), base? (0–100|null) }] */
export function radarChart({ axes, size = 320, colors = ['var(--accent)', 'var(--text-3)'], names = ['Actual', 'Inicial'] }) {
  const n = axes.length; if (n < 3) return '';
  const c = size / 2, R = size / 2 - 56;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [c + Math.cos(a) * R * v / 100, c + Math.sin(a) * R * v / 100]; };
  let g = '';
  for (const lv of [25, 50, 75, 100]) g += `<polygon points="${axes.map((_, i) => pt(i, lv).join(',')).join(' ')}" fill="none" class="gridline"/>`;
  axes.forEach((a, i) => { const [x, y] = pt(i, 100); const [lx, ly] = pt(i, 122); g += `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" class="gridline"/><text x="${lx}" y="${ly + 4}" text-anchor="middle" style="font-size:11px">${esc(a.label)}</text>`; });
  const poly = (key, col, si) => {
    if (!axes.some(a => a[key] != null)) return '';
    const pts = axes.map((a, i) => pt(i, a[key] ?? 0));
    return `<polygon data-s="${si}" points="${pts.map(p => p.join(',')).join(' ')}" style="fill:${col};fill-opacity:${si ? .06 : .16};stroke:${col}" stroke-width="2" ${si ? 'stroke-dasharray="4 4"' : ''}/>` +
      pts.map((p, i) => axes[i][key] == null ? '' : `<circle data-s="${si}" cx="${p[0]}" cy="${p[1]}" r="3.5" style="fill:${col}" data-tip="<b>${esc(axes[i].label)}</b><br>${names[si]}: ${fmtNum(axes[i][key])}"/>`).join('');
  };
  const hasBase = axes.some(a => a.base != null);
  return `<div class="chart-wrap"><div class="chart" style="max-width:${size + 40}px;margin:0 auto"><svg viewBox="-20 0 ${size + 40} ${size}"><g class="axis">${g}</g>${hasBase ? poly('base', colors[1], 1) : ''}${poly('value', colors[0], 0)}</svg></div>
    ${hasBase ? `<div class="legend" style="justify-content:center">${names.map((nm, i) => `<span data-series="${i}"><i class="dot" style="background:${colors[i]}"></i>${nm}</span>`).join('')}</div>` : ''}</div>`;
}

/** days: [{ date, min }] en orden cronológico; columnas = semanas. */
export function heatmap(days, goalMin) {
  const first = days[0]?.date; if (!first) return '';
  const pad = (first.getDay() + 6) % 7;
  const cells = Array(pad).fill('<i style="visibility:hidden"></i>');
  for (const d of days) {
    const lvl = d.min <= 0 ? 0 : d.min < goalMin * 0.5 ? 1 : d.min < goalMin ? 2 : d.min < goalMin * 1.5 ? 3 : 4;
    const bg = ['var(--surface-3)', 'color-mix(in srgb, var(--accent) 30%, transparent)', 'color-mix(in srgb, var(--accent) 55%, transparent)', 'color-mix(in srgb, var(--accent) 80%, transparent)', 'var(--accent)'][lvl];
    cells.push(`<i style="background:${bg}" data-tip="<b>${d.date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</b><br>${d.min ? `${fmtNum(d.min)} min` : 'Sin entrenamiento'}"></i>`);
  }
  return `<div class="chart"><div class="heatmap">${cells.join('')}</div></div>`;
}
