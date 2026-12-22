// Entrenar: genera la sesión personalizada (automática o con tiempo y
// capacidades a medida) y permite revisarla antes de empezar.
import * as repo from '../data/repo.js';
import { planSession } from '../engine/planner.js';
import { activeSession, createSession } from '../engine/session.js';
import { getExercise } from '../exercises/registry.js';
import { playLevel } from '../engine/adaptive.js';
import { CAPACITIES, CAP, DAILY_TIMES, levelName } from '../core/constants.js';
import { icon } from '../core/icons.js';
import { esc, fmtNum } from '../core/utils.js';
import { catBadge, segmented } from '../ui/ui.js';

export function render(root, _p, { navigate }) {
  const prof = repo.profile();
  const st = { minutes: prof.dailyMinutes, mode: 'auto', focus: new Set(prof.capacities.map(c => c.id)), seed: Date.now(), plan: null };
  const act = activeSession();

  function compute() {
    st.plan = planSession({ minutes: st.minutes, focus: st.mode === 'custom' ? [...st.focus] : null, seed: st.seed });
  }

  function draw(recompute = true) {
    if (recompute || !st.plan) compute();
    const p = st.plan;
    root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Entrenar</div><h1>Sesión personalizada</h1><div class="sub">Generada según tu tiempo, prioridades, resultados recientes y variedad.</div></div></div>
      ${act ? `<div class="notice info mb">${icon('play')}<div class="grow">Tienes una ${act.type === 'assessment' ? 'evaluación' : 'sesión'} en curso.</div><a class="btn sm primary" href="#/sesion">Continuarla</a></div>` : ''}
      <div class="grid g-3">
        <div class="card span-2">
          <div class="field"><label>Duración</label>${segmented('min', DAILY_TIMES.map(m => ({ v: m, l: `${m} min` })), st.minutes)}</div>
          <div class="field mt"><label>Capacidades</label>${segmented('mode', [{ v: 'auto', l: 'Mis capacidades' }, { v: 'custom', l: 'Elegir para hoy' }], st.mode)}</div>
          ${st.mode === 'custom' ? `<div class="row wrap mt">${CAPACITIES.map(c => `<button class="chip ${st.focus.has(c.id) ? 'accent' : ''}" style="cursor:pointer;border:0;padding:7px 12px" data-focus="${c.id}">${st.focus.has(c.id) ? icon('check') : ''}${esc(c.short)}</button>`).join('')}</div>` : `<div class="xs muted mt">${prof.capacities.map(c => `${CAP[c.id].short} (${['', 'baja', 'media', 'alta'][c.priority]})`).join(' · ') || 'Todas las capacidades'} · <a href="#/ajustes">cambiar</a></div>`}
        </div>
        <div class="card"><div class="stat"><span class="label">${icon('clock')}Duración estimada</span><span class="value">${p.estMinutes}<small>min</small></span><span class="xs faint">${p.items.length} ejercicios · objetivo ${st.minutes} min</span></div>
          <button class="btn primary lg block mt" data-act="start" ${act || (st.mode === 'custom' && !st.focus.size) ? 'disabled' : ''}>${icon('play')} Comenzar</button>
          <button class="btn ghost sm block mt" data-act="regen">${icon('refresh')} Proponer otra combinación</button></div>
      </div>
      ${p.notes.map(n => `<div class="notice mt">${icon('info')}<div>${esc(n)}</div></div>`).join('')}
      <div class="card mt"><div class="card-head"><h3>Plan</h3><span class="hint">Puedes quitar ejercicios antes de empezar</span></div>
        <div class="col">${p.items.map((it, i) => { const d = getExercise(it.exId); const lv = playLevel(it.exId); return `<div class="plan-item"><div class="plan-num">${i + 1}</div>${catBadge(d.cat, 34)}
          <div class="grow"><div style="font-weight:600">${esc(d.name)}${it.part === 'encode' ? ' · memorizar' : it.part === 'recall' ? ' · recordar' : ''}</div><div class="xs muted">${esc(it.reason)}</div></div>
          <div class="xs faint nowrap" title="Nivel actual">Nv. ${fmtNum(lv, 1)} · ${levelName(lv)}</div>
          ${it.part ? '' : `<button class="icon-btn" data-rm="${i}" aria-label="Quitar">${icon('x')}</button>`}</div>`; }).join('')}</div>
      </div>
      <div class="xs faint mt">¿Prefieres un ejercicio concreto? Elígelo en la <a href="#/biblioteca">Biblioteca</a>.</div>`;
  }

  root.onclick = async e => {
    const segBtn = e.target.closest('.seg button');
    if (segBtn) {
      const seg = segBtn.parentElement.dataset.seg;
      if (seg === 'min') st.minutes = Number(segBtn.dataset.v);
      if (seg === 'mode') st.mode = segBtn.dataset.v;
      return draw();
    }
    const f = e.target.closest('[data-focus]');
    if (f) { const id = f.dataset.focus; st.focus.has(id) ? st.focus.delete(id) : st.focus.add(id); return draw(); }
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      const items = st.plan.items.filter((_, i) => i !== Number(rm.dataset.rm));
      if (!items.some(i => !i.part)) return;
      st.plan = { ...st.plan, items, estMinutes: Math.round(items.reduce((a, i) => a + i.estMin + 0.6, 0)) }; return draw(false);
    }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'regen') { st.seed = Date.now(); draw(); }
    if (a === 'start') {
      await createSession({ type: 'training', items: st.plan.items, minutes: st.minutes, focus: st.mode === 'custom' ? [...st.focus] : null, notes: st.plan.notes });
      navigate('sesion');
    }
  };
  draw();
}
