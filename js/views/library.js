// Biblioteca: todos los ejercicios, filtrables por categoría, capacidad y
// formato, con su nivel actual, historial y ajuste manual de dificultad.
import * as repo from '../data/repo.js';
import { EXERCISES, isAvailable } from '../exercises/registry.js';
import { levelInfo, playLevel, setManualLevel } from '../engine/adaptive.js';
import { exerciseHistory } from '../engine/stats.js';
import { CATEGORIES, CATEGORY, CAP, CAPACITIES, levelName } from '../core/constants.js';
import { icon } from '../core/icons.js';
import { esc, fmtNum, fmtDateShort, fmtDuration, mean } from '../core/utils.js';
import { catBadge, modal, toast, scoreColor } from '../ui/ui.js';
import { lineChart } from '../ui/charts.js';
import { openDemo } from '../ui/demo.js';
import { guideFor } from '../content/guides.js';

export function render(root, _p, { navigate }) {
  const st = { cat: 'all', cap: 'all', q: '' };
  const visible = EXERCISES.filter(e => !e.hidden);
  const counts = {}; repo.results().forEach(r => { counts[r.exerciseId] = (counts[r.exerciseId] || 0) + 1; });

  function list() {
    const q = st.q.trim().toLowerCase();
    return visible.filter(e => (st.cat === 'all' || e.cat === st.cat) && (st.cap === 'all' || e.skills.includes(st.cap)) &&
      (!q || e.name.toLowerCase().includes(q) || e.desc.toLowerCase().includes(q)));
  }

  function draw() {
    const items = list();
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Biblioteca</div><h1>Ejercicios</h1><div class="sub">${visible.length} ejercicios en ${CATEGORIES.length} categorías. Cada uno genera contenido nuevo en cada partida.</div></div>
      <input class="input" style="max-width:260px" placeholder="Buscar…" value="${esc(st.q)}" data-search></div>
      <div class="row wrap mb">
        <button class="chip ${st.cat === 'all' ? 'accent' : ''}" data-cat="all" style="cursor:pointer;border:0;padding:7px 12px">Todas</button>
        ${CATEGORIES.map(c => `<button class="chip ${st.cat === c.id ? 'accent' : ''}" data-cat="${c.id}" style="cursor:pointer;border:0;padding:7px 12px"><i class="dot" style="background:${c.color}"></i>${c.name}</button>`).join('')}
      </div>
      <div class="row mb"><label class="small muted">Capacidad:</label><select class="input" style="max-width:280px" data-capsel><option value="all">Todas</option>${CAPACITIES.map(c => `<option value="${c.id}" ${st.cap === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select><span class="small faint">${items.length} resultados</span></div>
      <div class="grid g-3">${items.map(card).join('') || '<p class="muted">No hay ejercicios con esos filtros.</p>'}</div>`;
  }

  function card(e) {
    const li = levelInfo(e.id); const lv = playLevel(e.id); const avail = isAvailable(e);
    return `<div class="card clickable" data-ex="${e.id}">
      <div class="row">${catBadge(e.cat)}<div class="grow"><div style="font-weight:650">${esc(e.name)}</div><div class="xs muted">${esc(CATEGORY[e.cat].name)} · ~${Math.round(e.estMin)} min</div></div>${li.mastered ? `<span class="chip ok" title="Dominado en su nivel">${icon('award')}</span>` : ''}</div>
      <p class="small muted" style="margin:10px 0">${esc(e.desc)}</p>
      <div class="row wrap"><span class="chip accent">Nv. ${fmtNum(lv, 1)} · ${levelName(lv)}</span><span class="chip">${counts[e.id] ? `${counts[e.id]} ${counts[e.id] === 1 ? 'vez' : 'veces'}` : 'Nuevo'}</span>${!avail ? `<span class="chip warn">${icon('lock')} No disponible</span>` : ''}${e.timed ? `<span class="chip">${icon('timer')} Cronometrado</span>` : ''}</div>
    </div>`;
  }

  function details(id) {
    const e = EXERCISES.find(x => x.id === id); const li = levelInfo(id); const hist = exerciseHistory(id); const avail = isAvailable(e);
    const last = hist.slice(-20);
    const chart = last.length >= 2 ? lineChart({ labels: last.map(r => fmtDateShort(r.endedAt)), series: [{ name: 'Puntuación', color: CATEGORY[e.cat].hex, values: last.map(r => r.score) }, { name: 'Índice ajustado', color: '#8A8A83', values: last.map(r => r.index) }], height: 180, yMin: 0, yMax: 100 }) : '<p class="small faint">Juega al menos dos veces para ver la evolución.</p>';
    const m = modal({ wide: true, title: esc(e.name), body: `
      <div class="row wrap mb">${e.skills.map(s => `<span class="chip">${esc(CAP[s].short)}</span>`).join('')}<span class="chip">${esc(e.format)}</span><span class="chip">${e.pausable ? 'Admite pausa' : 'Sin pausa'}</span></div>
      <p>${esc(e.desc)}</p><div class="notice info">${icon('info')}<div class="grow"><b>Cómo se juega</b>${guideFor(id) ? `<ol class="how-steps">${guideFor(id).steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : `<br>${esc(e.how)}`}
        <button class="btn sm mt" data-demo>${icon('film')} Ver cómo se juega</button></div></div>
      ${guideFor(id)?.use ? `<div class="notice ok mt">${icon('heart')}<div><b>Para qué sirve:</b> ${esc(guideFor(id).use)}</div></div>` : ''}
      ${!avail ? `<div class="notice warn mt">${icon('lock')}<div>${esc(e.available().reason)}</div></div>` : ''}
      <div class="kv mt">
        <div><div class="k">Nivel actual</div><div class="v">${fmtNum(li.level, 1)}</div></div>
        <div><div class="k">Partidas</div><div class="v">${hist.length}</div></div>
        <div><div class="k">Mejor</div><div class="v">${li.best != null ? fmtNum(li.best) : '—'}</div></div>
        <div><div class="k">Media reciente</div><div class="v">${li.recent.length ? fmtNum(mean(li.recent)) : '—'}</div></div>
      </div>
      <div class="mt">${chart}</div>
      ${hist.length ? `<div class="table-wrap mt"><table class="table"><thead><tr><th>Fecha</th><th class="num">Nivel</th><th class="num">Puntuación</th><th class="num">Precisión</th><th class="num">Tiempo</th></tr></thead><tbody>${hist.slice(-8).reverse().map(r => `<tr><td>${fmtDateShort(r.endedAt)}${r.assessment ? ' <span class="chip">Evaluación</span>' : ''}</td><td class="num">${fmtNum(r.level, 1)}</td><td class="num" style="color:${scoreColor(r.score)}">${fmtNum(r.score)}</td><td class="num">${fmtNum((r.accuracy || 0) * 100)} %</td><td class="num">${fmtDuration(r.activeMs)}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <div class="card flat mt" style="background:var(--surface-2)"><div class="card-head"><h3>Ajuste manual de dificultad</h3><span class="hint">Sustituye al nivel adaptativo; seguirá ajustándose después</span></div>
        <div class="row"><input type="range" min="1" max="10" step="0.5" value="${li.level}" data-lvl class="grow"><b data-lvlv style="min-width:110px;text-align:right">${fmtNum(li.level, 1)} · ${levelName(li.level)}</b></div></div>`,
      foot: `<button class="btn" data-close>Cerrar</button><button class="btn" data-setlvl>${icon('edit')} Guardar nivel</button><button class="btn primary" data-play ${avail ? '' : 'disabled'}>${icon('play')} Practicar</button>` });
    const rng = m.el.querySelector('[data-lvl]');
    rng.oninput = () => { m.el.querySelector('[data-lvlv]').textContent = `${fmtNum(Number(rng.value), 1)} · ${levelName(Number(rng.value))}`; };
    m.el.querySelector('[data-setlvl]').onclick = async () => { await setManualLevel(id, Number(rng.value)); toast('Nivel actualizado', { type: 'ok' }); m.close(); draw(); };
    m.el.querySelector('[data-play]').onclick = () => { m.close(); navigate(`ejercicio/${id}`); };
    m.el.querySelector('[data-demo]').onclick = () => openDemo(id, avail ? { onStart: () => { m.close(); navigate(`ejercicio/${id}`); }, startLabel: 'Practicar' } : {});
  }

  root.onclick = e => {
    const c = e.target.closest('[data-cat]'); if (c) { st.cat = c.dataset.cat; return draw(); }
    const ex = e.target.closest('[data-ex]'); if (ex) details(ex.dataset.ex);
  };
  root.onchange = e => { if (e.target.matches('[data-capsel]')) { st.cap = e.target.value; draw(); } };
  root.oninput = e => {
    if (e.target.matches('[data-search]')) {
      st.q = e.target.value; const pos = e.target.selectionStart; draw();
      const inp = root.querySelector('[data-search]'); inp.focus(); inp.setSelectionRange(pos, pos);
    }
  };
  draw();
}
