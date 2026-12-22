// Historial completo de sesiones y ejercicios, con revisión de cada resultado.
import * as repo from '../data/repo.js';
import { getExercise } from '../exercises/registry.js';
import { CATEGORIES } from '../core/constants.js';
import { icon } from '../core/icons.js';
import { esc, fmtNum, fmtPct, fmtDateFull, fmtTime, fmtDuration, fmtSecs, dayKey } from '../core/utils.js';
import { catBadge, modal, scoreColor, segmented, emptyState } from '../ui/ui.js';

const PAGE = 40;

export function render(root) {
  const st = { tab: 'ejercicios', cat: 'all', page: 1 };
  if (!repo.results().length) {
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Historial</div><h1>Historial</h1></div></div>` + emptyState('history', 'Tu historial está vacío', 'Aquí aparecerá cada sesión y cada ejercicio que completes.', '<a class="btn primary" href="#/entrenar">Entrenar</a>');
    return;
  }
  function draw() {
    let body = '';
    if (st.tab === 'ejercicios') {
      const rs = repo.results().filter(r => st.cat === 'all' || r.cat === st.cat).slice().reverse();
      const shown = rs.slice(0, st.page * PAGE);
      let lastDay = '';
      body = `<div class="row wrap mb"><button class="chip ${st.cat === 'all' ? 'accent' : ''}" data-cat="all" style="cursor:pointer;border:0;padding:7px 12px">Todas</button>${CATEGORIES.map(c => `<button class="chip ${st.cat === c.id ? 'accent' : ''}" data-cat="${c.id}" style="cursor:pointer;border:0;padding:7px 12px"><i class="dot" style="background:${c.color}"></i>${c.name.split(' ')[0]}</button>`).join('')}</div>
        <div class="card">${shown.map(r => {
          const d = getExercise(r.exerciseId); const k = dayKey(new Date(r.endedAt));
          const head = k !== lastDay ? `<div class="eyebrow" style="padding:14px 4px 4px">${fmtDateFull(r.endedAt)}</div>` : ''; lastDay = k;
          return `${head}<div class="list-item" data-r="${r.id}" style="cursor:pointer">${catBadge(r.cat, 34)}<div class="grow"><div style="font-weight:600">${esc(d?.name || r.exerciseId)}${r.part === 'encode' ? ' (memorizar)' : r.part === 'recall' ? ' (recuerdo)' : ''}</div>
            <div class="xs muted">${fmtTime(r.startedAt)} · nivel ${fmtNum(r.level, 1)} · ${fmtDuration(r.activeMs)}${r.assessment ? ' · evaluación' : r.sessionType === 'single' ? ' · práctica libre' : ''}${r.record ? ' · <b style="color:var(--ok)">récord</b>' : ''}</div></div>
            <div class="center"><b style="color:${scoreColor(r.score)}">${r.score != null ? fmtNum(r.score) : '—'}</b><div class="xs faint">${r.accuracy != null ? fmtPct(r.accuracy) : ''}</div></div></div>`;
        }).join('')}</div>
        ${rs.length > shown.length ? `<div class="center mt"><button class="btn" data-more>Mostrar más (${rs.length - shown.length})</button></div>` : ''}`;
    } else {
      const ss = repo.sessions().filter(s => s.status !== 'active').slice().reverse().slice(0, st.page * PAGE);
      body = `<div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>Fecha</th><th>Tipo</th><th class="num">Ejercicios</th><th class="num">Previsto</th><th class="num">Real</th><th class="num">Media</th><th>Estado</th></tr></thead><tbody>
        ${ss.map(s => { const rs = repo.results().filter(r => r.sessionId === s.id && r.score != null); const avg = rs.length ? rs.reduce((a, r) => a + r.score, 0) / rs.length : null;
          return `<tr data-s="${s.id}" style="cursor:pointer"><td>${fmtDateFull(s.startedAt)} <span class="xs faint">${fmtTime(s.startedAt)}</span></td><td>${s.type === 'assessment' ? 'Evaluación' : 'Entrenamiento'}</td><td class="num">${s.items.filter(i => i.status === 'done').length}/${s.items.length}</td><td class="num">${s.plannedMs ? fmtDuration(s.plannedMs) : '—'}</td><td class="num">${fmtDuration(s.actualMs || 0)}</td><td class="num" style="color:${scoreColor(avg)}">${avg != null ? fmtNum(avg) : '—'}</td><td>${s.status === 'completed' ? '<span class="chip ok">Completada</span>' : '<span class="chip">Abandonada</span>'}</td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">Sin sesiones registradas.</td></tr>'}
        </tbody></table></div></div>`;
    }
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Historial</div><h1>Historial</h1><div class="sub">${repo.results().length} ejercicios · ${repo.sessions().filter(s => s.status === 'completed').length} sesiones</div></div>
      ${segmented('tab', [{ v: 'ejercicios', l: 'Ejercicios' }, { v: 'sesiones', l: 'Sesiones' }], st.tab)}</div>${body}`;
  }

  function showResult(id) {
    const r = repo.results().find(x => x.id === id); if (!r) return;
    const d = getExercise(r.exerciseId);
    modal({ wide: true, title: esc(d?.name || r.exerciseId), body: `
      <div class="kv"><div><div class="k">Puntuación</div><div class="v" style="color:${scoreColor(r.score)}">${r.score != null ? fmtNum(r.score) : '—'}</div></div>
        <div><div class="k">Precisión</div><div class="v">${fmtPct(r.accuracy)}</div></div>
        <div><div class="k">Aciertos</div><div class="v">${r.correct ?? '—'}/${r.total ?? '—'}</div></div>
        <div><div class="k">Tiempo</div><div class="v">${fmtDuration(r.activeMs)}</div></div>
        <div><div class="k">Nivel</div><div class="v">${fmtNum(r.level, 1)}${r.levelAfter !== r.level ? ` → ${fmtNum(r.levelAfter, 1)}` : ''}</div></div>
        <div><div class="k">Índice ajustado</div><div class="v">${r.index != null ? fmtNum(r.index) : '—'}</div></div></div>
      <p class="small muted mt">${fmtDateFull(r.startedAt)}, ${fmtTime(r.startedAt)}–${fmtTime(r.endedAt)}${r.limitMs ? ` · límite ${fmtDuration(r.limitMs)}${r.timedOut ? ' (agotado)' : ''}` : ''}${r.targetMs ? ` · objetivo ${fmtDuration(r.targetMs)}` : ''}${r.params ? ` · ${esc(r.params)}` : ''}${r.exposure != null ? ` · ${r.exposure + 1}.ª vez` : ''}</p>
      ${r.feedback ? `<div class="notice info">${icon('message')}<div>${esc(r.feedback)}</div></div>` : ''}
      <div class="col mt">${(r.items || []).map(it => `<div class="review-item ${it.ok === true ? 'ok' : it.ok === false ? 'bad' : 'neutral'}"><div class="q">${esc(it.q || '')}</div>${d?.open ? (it.note ? `<div class="small">${esc(it.note)}</div>` : '') : `<div class="small">Tu respuesta: <b>${esc(it.user ?? '—')}</b>${it.ok || it.answer == null || it.answer === '' || it.answer === '—' ? '' : ` · Correcta: <b>${esc(it.answer)}</b>`}${it.rt ? ` <span class="faint">· ${fmtSecs(it.rt)}</span>` : ''}</div>`}${it.exp ? `<div class="exp">${esc(it.exp)}</div>` : ''}</div>`).join('') || '<p class="muted small">Sin detalle ítem a ítem.</p>'}</div>` });
  }

  root.onclick = e => {
    const b = e.target.closest('.seg button'); if (b) { st.tab = b.dataset.v; st.page = 1; return draw(); }
    const c = e.target.closest('[data-cat]'); if (c) { st.cat = c.dataset.cat; st.page = 1; return draw(); }
    if (e.target.closest('[data-more]')) { st.page++; return draw(); }
    const r = e.target.closest('[data-r]'); if (r) return showResult(r.dataset.r);
    const s = e.target.closest('[data-s]'); if (s) showSession(s.dataset.s);
  };
  function showSession(id) {
    const s = repo.sessions().find(x => x.id === id); if (!s) return;
    const rs = repo.results().filter(r => r.sessionId === id);
    const m = modal({ title: `${s.type === 'assessment' ? 'Evaluación' : 'Sesión'} · ${fmtDateFull(s.startedAt)}`, body: `<p class="small muted">Tiempo previsto ${s.plannedMs ? fmtDuration(s.plannedMs) : '—'} · real ${fmtDuration(s.actualMs || 0)}</p>
      <div class="list">${rs.map(r => `<div class="list-item" data-rr="${r.id}" style="cursor:pointer">${catBadge(r.cat, 30)}<span class="grow">${esc(getExercise(r.exerciseId)?.name || r.exerciseId)}</span><b style="color:${scoreColor(r.score)}">${r.score != null ? fmtNum(r.score) : '—'}</b></div>`).join('') || '<p class="muted small">Sin ejercicios completados.</p>'}</div>` });
    m.el.addEventListener('click', e => { const r = e.target.closest('[data-rr]'); if (r) { m.close(); showResult(r.dataset.rr); } });
  }
  draw();
}
