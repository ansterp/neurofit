// Bienvenida y configuración inicial (todo editable después en Configuración).
import * as repo from '../data/repo.js';
import { CAPACITIES, CATEGORY, DIFFICULTIES, DAILY_TIMES, PRIORITIES, DISCLAIMER } from '../core/constants.js';
import { icon, logoMark } from '../core/icons.js';
import { esc } from '../core/utils.js';
import { createSession } from '../engine/session.js';
import { assessmentItems, assessmentLevel } from '../engine/assessment.js';
import { segmented, toast, applyTextSize } from '../ui/ui.js';
import { validAge, ageAdjust, ageAdjustText } from '../core/age.js';

export function render(root, _p, { navigate }) {
  const prof = repo.profile();
  const st = {
    step: 0, name: prof.name || '',
    caps: new Map((prof.capacities.length ? prof.capacities : CAPACITIES.map(c => ({ id: c.id, priority: 2 }))).map(c => [c.id, c.priority])),
    difficulty: prof.difficulty, minutes: prof.dailyMinutes, days: prof.weeklyDays,
    age: prof.age ?? '', largeText: !!prof.largeText, largeTouched: false
  };
  const STEPS = 5;

  function draw() {
    const steps = `<div class="onb-steps">${Array.from({ length: STEPS }, (_, i) => `<i class="${i <= st.step ? 'on' : ''}"></i>`).join('')}</div>`;
    let body = '';
    if (st.step === 0) body = `
      <div class="row" style="gap:12px">${logoMark('brand-mark')}<span class="brand-name">NEUROFIT</span></div>
      ${steps}
      <h1>Tu gimnasio cerebral</h1>
      <p class="lead">Entrenamiento cognitivo diario que se adapta a ti: elige qué capacidades trabajar, cuánto tiempo tienes y NEUROFIT planifica cada sesión, ajusta la dificultad y registra tu evolución.</p>
      <div class="field"><label for="nm">¿Cómo quieres que te llamemos? (opcional)</label><input id="nm" class="input" maxlength="40" value="${esc(st.name)}" placeholder="Tu nombre"></div>
      <div class="field"><label for="age">¿Cuántos años tienes? (opcional)</label>
        <input id="age" class="input" type="number" inputmode="numeric" min="8" max="110" value="${esc(String(st.age))}" placeholder="Por ejemplo, 65" style="max-width:200px">
        <div class="xs muted" style="margin-top:6px">Sirve para adaptar los ejercicios a ti: con más edad tendrás más tiempo para responder y empezarás con ejercicios algo más sencillos. No se usa para nada más.</div></div>
      <div data-agenote>${ageNote()}</div>
      <div class="notice mt">${icon('info')}<div>${DISCLAIMER}</div></div>
      <div class="notice mt">${icon('lock')}<div>Tus datos se guardan solo en este dispositivo (IndexedDB). Puedes exportarlos cuando quieras.</div></div>
      <div class="row mt"><label class="btn ghost sm">${icon('upload')} ¿Ya usabas NEUROFIT? Restaurar una copia<input type="file" accept="application/json,.json" data-import hidden></label></div>`;
    if (st.step === 1) body = `${steps}<h1>¿Qué quieres entrenar?</h1><p class="lead">Selecciona las capacidades y su prioridad. Las de prioridad alta aparecerán más en tus sesiones.</p>
      <div class="row wrap mb"><button class="btn sm" data-act="all">Seleccionar todas</button><button class="btn sm ghost" data-act="none">Ninguna</button></div>
      <div class="col">${CAPACITIES.map(c => {
        const on = st.caps.has(c.id); const cat = CATEGORY[c.cat];
        return `<div class="prio" style="${on ? 'border-color:var(--accent)' : ''}">
          <label class="switch"><input type="checkbox" data-cap="${c.id}" ${on ? 'checked' : ''}><span></span></label>
          <i class="dot" style="background:${cat.color}"></i>
          <div class="grow"><div style="font-weight:650">${esc(c.name)}</div><div class="xs muted">${esc(c.desc)}</div></div>
          ${on ? segmented(`p-${c.id}`, PRIORITIES.map(p => ({ v: p.id, l: p.name })), st.caps.get(c.id)) : ''}
        </div>`;
      }).join('')}</div>`;
    if (st.step === 2) body = `${steps}<h1>Dificultad de partida</h1><p class="lead">Es solo el punto de inicio: cada ejercicio ajustará su nivel según tus resultados. Podrás cambiarla y ajustar categorías concretas más adelante.</p>
      <div class="option-grid">${DIFFICULTIES.map(d => `<div class="opt ${st.difficulty === d.id ? 'selected' : ''}" data-diff="${d.id}"><div class="opt-title">${d.name}</div><div class="opt-sub">${d.desc}</div></div>`).join('')}</div>`;
    if (st.step === 3) body = `${steps}<h1>Tiempo diario</h1><p class="lead">¿Cuántos minutos quieres entrenar al día? Las sesiones se ajustarán a este tiempo.</p>
      <div class="option-grid" style="grid-template-columns:repeat(auto-fill,minmax(100px,1fr))">${DAILY_TIMES.map(m => `<div class="opt center ${st.minutes === m ? 'selected' : ''}" data-min="${m}"><div class="opt-title" style="font-size:20px">${m}</div><div class="opt-sub">minutos</div></div>`).join('')}</div>
      <div class="field mt-lg"><label>Días por semana (objetivo semanal)</label>${segmented('days', [2, 3, 4, 5, 6, 7].map(n => ({ v: n, l: String(n) })), st.days)}</div>`;
    if (st.step === 4) body = `${steps}<h1>Evaluación inicial</h1><p class="lead">Unas pruebas breves (unos 20 minutos) de memoria, razonamiento, velocidad, atención, cálculo, flexibilidad y lenguaje. <b>Cada prueba empieza fácil y se va complicando</b>: llega hasta donde puedas.</p>
      <div class="col">
        <div class="notice info">${icon('target')}<div>Al final verás el <b>nivel que alcanzas en cada capacidad</b> (de 1 a 10) y un nivel global. Tu entrenamiento empezará a partir de ahí, y podrás repetirla cada mes para ver cuánto mejoras.</div></div>
        <div class="notice">${icon('info')}<div>No calcula «edad mental» ni cerebral, cociente intelectual ni ninguna puntuación clínica: no hay datos fiables para hacerlo, y no queremos darte cifras inventadas.</div></div>
      </div>`;
    const last = st.step === STEPS - 1;
    root.innerHTML = `<div class="onb"><div class="onb-card view-enter">${body}
      <div class="row between mt-lg">
        ${st.step > 0 ? `<button class="btn ghost" data-act="back">${icon('back')} Atrás</button>` : '<span></span>'}
        <div class="row">${last ? `<button class="btn" data-act="skip">Hacerla más tarde</button><button class="btn primary lg" data-act="assess">${icon('play')} Empezar evaluación</button>` : `<button class="btn primary lg" data-act="next">Continuar ${icon('chevronR')}</button>`}</div>
      </div></div></div>`;
  }

  function ageNote() {
    const raw = String(st.age).trim();
    if (!raw) return '';
    const a = validAge(raw);
    if (a == null) return `<div class="xs" style="color:var(--bad);margin-top:-6px">Escribe una edad entre 8 y 110 años, o déjalo en blanco.</div>`;
    const adj = ageAdjust(a);
    return `<div class="notice ok">${icon('check')}<div>${esc(ageAdjustText(adj))}
      ${adj.senior ? `<label class="row mt" style="gap:10px;cursor:pointer"><span class="switch"><input type="checkbox" data-large ${st.largeText ? 'checked' : ''}><span></span></span><span>Letra más grande</span></label>
      <div class="xs muted mt">Cada ejercicio te enseñará primero, con una demostración animada, cómo se juega.</div>` : ''}</div></div>`;
  }

  async function save() {
    const capacities = [...st.caps.entries()].map(([id, priority]) => ({ id, priority: Number(priority) }));
    await repo.saveProfile({ name: st.name.trim(), capacities, difficulty: st.difficulty, dailyMinutes: st.minutes, weeklyDays: st.days,
      age: validAge(st.age), largeText: st.largeText, onboarded: true });
  }

  root.onclick = async e => {
    const t = e.target;
    const a = t.closest('[data-act]')?.dataset.act;
    const nm = root.querySelector('#nm'); if (nm) st.name = nm.value;
    const segBtn = t.closest('.seg button');
    if (segBtn) {
      const seg = segBtn.parentElement.dataset.seg;
      if (seg.startsWith('p-')) st.caps.set(seg.slice(2), Number(segBtn.dataset.v));
      if (seg === 'days') st.days = Number(segBtn.dataset.v);
      return draw();
    }
    const cap = t.closest('[data-cap]');
    if (cap) { if (cap.checked) st.caps.set(cap.dataset.cap, 2); else st.caps.delete(cap.dataset.cap); return draw(); }
    const diff = t.closest('[data-diff]'); if (diff) { st.difficulty = diff.dataset.diff; return draw(); }
    const mn = t.closest('[data-min]'); if (mn) { st.minutes = Number(mn.dataset.min); return draw(); }
    if (a === 'all') { CAPACITIES.forEach(c => { if (!st.caps.has(c.id)) st.caps.set(c.id, 2); }); return draw(); }
    if (a === 'none') { st.caps.clear(); return draw(); }
    if (a === 'back') { st.step--; return draw(); }
    if (a === 'next') {
      if (st.step === 0 && String(st.age).trim() && validAge(st.age) == null) { root.querySelector('#age')?.focus(); return; }
      if (st.step === 1 && !st.caps.size) { alertCaps(); return; }
      st.step++; return draw();
    }
    if (a === 'skip') { await save(); navigate('inicio'); }
    if (a === 'assess') {
      await save();
      await createSession({ type: 'assessment', items: assessmentItems(), meta: { level: assessmentLevel() } });
      navigate('sesion');
    }
  };
  root.oninput = e => {
    if (e.target.id === 'nm') st.name = e.target.value;
    if (e.target.id === 'age') {
      st.age = e.target.value;
      const a = validAge(st.age);
      // A partir de 60 años se propone letra grande (se puede quitar).
      if (!st.largeTouched) { st.largeText = a != null && a >= 60; applyTextSize(st.largeText); }
      root.querySelector('[data-agenote]').innerHTML = ageNote();
    }
  };
  // Restaurar una copia de seguridad en un dispositivo nuevo (sustituye los datos vacíos).
  root.onchange = async e => {
    if (e.target.matches('[data-large]')) { st.largeText = e.target.checked; st.largeTouched = true; applyTextSize(st.largeText); return; }
    if (!e.target.matches('[data-import]')) return;
    const f = e.target.files[0]; if (!f) return;
    try {
      const obj = JSON.parse(await f.text());
      const err = repo.validateBackup(obj); if (err) throw new Error(err);
      await repo.importAll(obj, 'replace');
      toast(`Copia restaurada: ${obj.data.results.length} resultados`, { type: 'ok' });
      setTimeout(() => { location.hash = repo.profile().onboarded ? '#/inicio' : '#/bienvenida'; location.reload(); }, 900); // recarga para aplicar tema y datos
    } catch (err) { toast(`No se pudo restaurar: ${esc(err.message)}`, { type: 'bad', ms: 5000 }); e.target.value = ''; }
  };
  function alertCaps() {
    const lead = root.querySelector('.lead'); lead.innerHTML = '<b style="color:var(--bad)">Selecciona al menos una capacidad para continuar.</b>';
  }
  draw();
}
