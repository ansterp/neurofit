// Kernels de interacción: piezas reutilizables con las que se construyen todos
// los ejercicios. Cada ejercicio define *qué* se pregunta; el kernel define *cómo*.
//
// Firma común: kernel(stage, cfg, api) -> { onTimeout(), dispose() }
// api = { feedback:boolean, finish(raw), saveState(obj), restored, timer }
// raw = { items:[{q,user,answer,ok,exp,rt}], correct, total, errors, accuracy?, meta? }

import { esc, fuzzyEq, normalize, makeRng } from '../core/utils.js';
import { phaseCountdown } from './timer.js';

const strip = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.trim(); };
const MAX_ITEMS = 80;

function keyHandler(stage, fn) {
  const h = e => { if (!stage.isConnected) return; if (e.target.matches('input, textarea') && e.key !== 'Enter') return; fn(e); };
  document.addEventListener('keydown', h);
  return () => document.removeEventListener('keydown', h);
}

function checkAnswer(trial, user) {
  if (trial.check) return !!trial.check(user);
  if (trial.input === 'number') {
    const n = Number(String(user).replace(',', '.').replace(/\s/g, ''));
    if (String(user).trim() === '' || Number.isNaN(n)) return false;
    return Math.abs(n - Number(trial.answer)) <= (trial.tol ?? 1e-9);
  }
  if (trial.input === 'text') {
    const accepted = [trial.answer, ...(trial.accept || [])];
    return accepted.some(a => trial.exact ? normalize(a) === normalize(user) : fuzzyEq(user, a));
  }
  return String(user) === String(trial.answer);
}

function trialBody(t) {
  if (t.grid) {
    const { cols, cells } = t.grid;
    return `<div class="cell-grid" style="grid-template-columns:repeat(${cols},1fr)">${cells.map((c, i) => `<div class="cell" data-v="${i}">${c ?? ''}</div>`).join('')}</div>`;
  }
  if (t.options) {
    const n = t.options.length;
    const cols = t.cols || (n === 2 ? '' : n === 3 ? 'three' : n === 4 && t.short ? 'four' : '');
    return `<div class="answers ${cols}">${t.options.map((o, i) => `<button class="ans ${t.optionClass || ''}" data-v="${esc(o)}" ${t.optionStyle ? `style="${t.optionStyle(o)}"` : ''}>${t.optionHtml ? t.optionHtml(o) : esc(o)}${n <= 9 ? `<span class="key">${i + 1}</span>` : ''}</button>`).join('')}</div>`;
  }
  return `<div class="answer-row"><input class="input" autocomplete="off" autocapitalize="off" spellcheck="false" ${t.input === 'number' ? 'inputmode="decimal"' : ''} placeholder="${esc(t.placeholder || 'Tu respuesta')}"><button class="btn primary" data-act="submit">Responder</button></div>
    ${t.allowSkip !== false ? '<div class="center"><button class="btn ghost sm" data-act="skip">No lo sé</button></div>' : ''}`;
}

/* =========================================================
   QUIZ: serie de ensayos con opciones, respuesta escrita o cuadrícula.
   ========================================================= */
export function quizKernel(stage, cfg, api) {
  const items = api.restored?.items ? [...api.restored.items] : [];
  const count = cfg.trials ? cfg.trials.length : cfg.count;
  let i = items.length, t = null, start = 0, locked = false, disposed = false, trialTimer = null;
  const getTrial = idx => cfg.trials ? cfg.trials[idx] : cfg.next(idx, items);

  function render() {
    if (disposed) return;
    if (i >= count) return done();
    t = getTrial(i); locked = false;
    stage.innerHTML = `<div class="stage-inner">
      ${cfg.header ? `<div>${cfg.header}</div>` : ''}
      ${count > 1 ? `<div class="trial-count">${i + 1} / ${count}</div>` : ''}
      ${t.pre || ''}
      ${t.q ? `<div class="prompt ${t.qClass || ''}">${t.q}</div>` : ''}
      ${cfg.perTrialMs ? '<div class="progress sm"><i style="width:100%"></i></div>' : ''}
      ${trialBody(t)}
      <div class="trial-feedback"></div>
    </div>`;
    start = performance.now();
    const inp = stage.querySelector('input');
    if (inp) setTimeout(() => inp.focus(), 30);
    if (cfg.perTrialMs) {
      trialTimer?.cancel();
      const bar = stage.querySelector('.progress i');
      trialTimer = phaseCountdown(cfg.perTrialMs, left => { if (bar) bar.style.width = `${(left / cfg.perTrialMs) * 100}%`; }, () => answer(null));
    }
  }

  function answer(user, srcEl) {
    if (locked || disposed) return;
    locked = true; trialTimer?.cancel();
    const rt = performance.now() - start;
    const ok = user != null && checkAnswer(t, user);
    const display = v => v == null ? '—' : (t.displayAnswer ? t.displayAnswer(v) : String(v));
    items.push({ q: t.qText || strip(t.q || t.pre || ''), user: user == null ? '(sin respuesta)' : display(user), answer: display(t.answer), ok, exp: t.exp || '', rt: Math.round(rt) });
    api.saveState({ items });
    const fb = stage.querySelector('.trial-feedback');
    const showFb = api.feedback || t.forceFeedback;
    if (showFb) {
      if (t.options) stage.querySelectorAll('.ans').forEach(b => {
        if (b.dataset.v === String(t.answer)) b.classList.add('correct');
        else if (b === srcEl) b.classList.add('wrong'); else b.classList.add('dim');
      });
      if (t.grid) stage.querySelectorAll('.cell').forEach(c => {
        if (c.dataset.v === String(t.answer)) c.classList.add('ok'); else if (c === srcEl) c.classList.add('bad');
      });
      if (fb) {
        fb.className = 'trial-feedback ' + (ok ? 'ok' : 'bad');
        fb.innerHTML = ok ? (t.okText || 'Correcto') : (user == null ? 'Sin respuesta. ' : 'Incorrecto. ') + (t.options || t.grid ? '' : `Respuesta: <b>${esc(display(t.answer))}</b>`);
      }
    }
    const delay = !showFb ? 120 : ok ? (cfg.okDelay ?? 450) : (cfg.badDelay ?? 1200);
    setTimeout(() => { i++; render(); }, delay);
  }

  function done() {
    disposed = true; trialTimer?.cancel(); cleanupKeys();
    const correct = items.filter(x => x.ok).length;
    api.finish({ items: items.slice(0, MAX_ITEMS), correct, total: count, errors: items.length - correct + (count - items.length) });
  }

  stage.onclick = e => {
    const b = e.target.closest('.ans, .cell, [data-act]');
    if (!b || locked) return;
    if (b.classList.contains('ans')) answer(b.dataset.v, b);
    else if (b.classList.contains('cell')) answer(Number(b.dataset.v), b);
    else if (b.dataset.act === 'submit') { const v = stage.querySelector('input').value; if (v.trim()) answer(v.trim()); }
    else if (b.dataset.act === 'skip') answer(null);
  };
  const cleanupKeys = keyHandler(stage, e => {
    if (locked || !t) return;
    if (e.key === 'Enter' && e.target.matches('input')) { const v = e.target.value; if (v.trim()) answer(v.trim()); e.preventDefault(); return; }
    if (t.options && /^[1-9]$/.test(e.key)) {
      const o = t.options[Number(e.key) - 1]; if (o != null) answer(o, stage.querySelectorAll('.ans')[Number(e.key) - 1]);
    }
    if (t.keys && t.keys[e.key.toLowerCase()] != null) answer(t.keys[e.key.toLowerCase()], [...stage.querySelectorAll('.ans')].find(b => b.dataset.v === t.keys[e.key.toLowerCase()]));
  });

  render();
  return {
    onTimeout() {
      if (disposed) return;
      while (items.length < count) {
        const tt = getTrial(items.length);
        items.push({ q: tt.qText || strip(tt.q || tt.pre || ''), user: '(tiempo agotado)', answer: String(tt.displayAnswer ? tt.displayAnswer(tt.answer) : tt.answer), ok: false, exp: tt.exp || '', rt: 0, timeout: true });
      }
      done();
    },
    dispose() { disposed = true; trialTimer?.cancel(); cleanupKeys(); stage.onclick = null; }
  };
}

/* =========================================================
   SPEED: ensayos rápidos durante un tiempo fijo (el temporizador principal).
   ========================================================= */
export function speedKernel(stage, cfg, api) {
  const rng = makeRng(cfg.seed ?? Date.now());
  const items = [];
  let n = 0, correct = 0, answered = 0, t = null, start = 0, locked = false, disposed = false;
  let chanceSum = 0; // suma de la probabilidad de acertar al azar en cada ensayo respondido
  function render() {
    if (disposed) return;
    t = cfg.next(n, rng, items); locked = false;
    stage.innerHTML = `<div class="stage-inner">
      ${cfg.header ? `<div>${cfg.header}</div>` : ''}
      ${t.pre || ''}
      <div class="prompt ${t.qClass || 'big'}">${t.q}</div>
      ${trialBody(t)}
      <div class="trial-count"><span class="ok-n">${correct}</span> aciertos · ${answered - correct} errores</div>
    </div>`;
    start = performance.now();
  }
  function answer(user, srcEl) {
    if (locked || disposed) return;
    locked = true;
    const rt = performance.now() - start;
    const ok = checkAnswer(t, user);
    const nOpt = t.options?.length || (t.keys ? new Set(Object.values(t.keys)).size : 0);
    chanceSum += nOpt > 1 ? 1 / nOpt : 0;
    answered++; if (ok) correct++;
    if (items.length < MAX_ITEMS) items.push({ q: t.qText || strip(t.q), user: String(user), answer: String(t.answer), ok, rt: Math.round(rt), meta: t.meta });
    else items.push({ ok, rt: Math.round(rt), meta: t.meta, compact: true });
    if (srcEl) srcEl.classList.add(ok ? 'correct' : 'wrong');
    n++;
    setTimeout(render, ok ? 110 : (cfg.errorPenaltyMs ?? 450));
  }
  stage.onclick = e => { const b = e.target.closest('.ans'); if (b) answer(b.dataset.v, b); };
  const cleanupKeys = keyHandler(stage, e => {
    if (!t || locked) return;
    if (t.keys && t.keys[e.key.toLowerCase()] != null) { e.preventDefault(); const v = t.keys[e.key.toLowerCase()]; answer(v, [...stage.querySelectorAll('.ans')].find(b => b.dataset.v === v)); return; }
    if (t.options && /^[1-9]$/.test(e.key)) { const o = t.options[Number(e.key) - 1]; if (o != null) answer(o, stage.querySelectorAll('.ans')[Number(e.key) - 1]); }
  });
  render();
  const finish = () => {
    if (disposed) return; disposed = true; cleanupKeys();
    const mins = Math.max(api.timer.elapsed(), 1000) / 60000;
    const detail = items.filter(x => !x.compact);
    // Tasa neta: descuenta los aciertos atribuibles a responder al azar (corrección clásica por adivinación).
      const chance = answered ? chanceSum / answered : 0;
      const net = chance > 0 ? Math.max(0, correct - (answered - correct) * chance / (1 - chance)) : correct;
      api.finish({ items: detail, allTrials: items.map(x => ({ ok: x.ok, rt: x.rt, meta: x.meta })), correct, total: answered, errors: answered - correct,
        meta: { answered, chance, perMin: net / mins, rawPerMin: correct / mins, expectedPerMin: cfg.expectedPerMin } });
  };
  return { onTimeout: finish, dispose() { disposed = true; cleanupKeys(); stage.onclick = null; }, finishEarly: finish };
}

/* =========================================================
   MEMORIZE: estudio (estático o secuencial) → [distractor] → recuerdo.
   Admite varias rondas (fijas o generadas según el rendimiento previo).
   ========================================================= */
export function memorizeKernel(stage, cfg, api) {
  const saved = api.restored || {};
  const allItems = saved.items ? [...saved.items] : [];
  const history = saved.history ? [...saved.history] : [];
  let correct = saved.correct || 0, total = saved.total || 0, errors = saved.errors || 0;
  let r = history.length, disposed = false, phase = null, sub = null;
  const pace = cfg.pace > 0 ? cfg.pace : 1; // más tiempo para memorizar según la edad
  const rounds = Array.isArray(cfg.rounds) ? { count: cfg.rounds.length, make: i => cfg.rounds[i] } : cfg.rounds;

  function nextRound() {
    if (disposed) return;
    if (r >= rounds.count) return done();
    const round = rounds.make(r, history);
    study(round, () => distract(round, () => recall(round, res => {
      allItems.push(...res.items); correct += res.correct; total += res.total; errors += res.errors;
      history.push({ ok: res.perfect, size: round.size, correct: res.correct, total: res.total });
      api.saveState({ items: allItems, history, correct, total, errors });
      r++;
      if (rounds.count > 1 && r < rounds.count) {
        stage.innerHTML = `<div class="stage-inner center"><div class="phase">Ronda ${r} de ${rounds.count}</div>
          <div class="prompt ${res.perfect ? '' : ''}">${res.perfect ? '✓ Ronda completada' : `${res.correct} de ${res.total}`}</div></div>`;
        setTimeout(nextRound, 900);
      } else nextRound();
    })));
  }

  function study(round, next) {
    const s = round.study;
    if (!s) return next();
    const label = s.label || 'Memoriza';
    const roundTag = rounds.count > 1 ? ` · ronda ${r + 1}/${rounds.count}` : '';
    if (s.seq) {
      // presentación secuencial, uno a uno
      let k = 0;
      stage.innerHTML = `<div class="stage-inner"><div class="phase">${label}${roundTag}</div><div class="seq-host"></div></div>`;
      const host = stage.querySelector('.seq-host');
      const showNext = () => {
        if (disposed) return;
        if (k >= s.seq.items.length) { host.innerHTML = ''; return setTimeout(next, 350); }
        host.innerHTML = s.seq.items[k];
        host.firstElementChild?.classList.add('flash');
        k++;
        phase = setTimeout(() => { host.innerHTML = s.seq.blank || ''; phase = setTimeout(showNext, s.seq.gapMs ?? 250); }, Math.round(s.seq.showMs * pace));
      };
      phase = setTimeout(showNext, 500);
      return;
    }
    stage.innerHTML = `<div class="stage-inner">
      <div class="phase">${label}${roundTag} · <span class="cd"></span></div>
      ${s.html}
      ${s.early !== false ? '<div class="center"><button class="btn" data-act="ready">Ya lo tengo</button></div>' : ''}
    </div>`;
    const cd = stage.querySelector('.cd');
    const pc = phaseCountdown(Math.round(s.ms * pace), left => { cd.textContent = `${Math.ceil(left / 1000)} s`; }, () => next());
    sub = pc;
    stage.querySelector('[data-act="ready"]')?.addEventListener('click', () => pc.finishNow());
  }

  function distract(round, next) {
    const d = round.distractor;
    if (!d) return next();
    const rng = makeRng(round.seed ?? Date.now());
    let t = null;
    stage.innerHTML = `<div class="stage-inner"><div class="phase">Tarea intermedia · <span class="cd"></span></div>
      <p class="center muted small">${d.text || 'Responde rápido. Esta parte no puntúa: sirve para que el recuerdo no sea inmediato.'}</p><div class="dhost"></div></div>`;
    const host = stage.querySelector('.dhost');
    const show = () => { t = d.next(rng); host.innerHTML = `<div class="prompt big">${t.q}</div>${trialBody(t)}`; };
    host.onclick = e => { const b = e.target.closest('.ans'); if (!b) return; b.classList.add(String(t.answer) === b.dataset.v ? 'correct' : 'wrong'); setTimeout(show, 150); };
    show();
    const cd = stage.querySelector('.cd');
    sub = phaseCountdown(d.ms, left => { cd.textContent = `${Math.ceil(left / 1000)} s`; }, () => next());
  }

  function recall(round, cb) {
    const rc = round.recall;
    if (rc.type === "none") return cb({ items: [], correct: 0, total: 0, errors: 0, perfect: true });
    const fns = { list: recallList, pick: recallPick, grid: recallGrid, sequence: recallSequence, quiz: recallQuiz };
    fns[rc.type](rc, cb);
  }

  function header(text) { return `<div class="phase">Recuerda${rounds.count > 1 ? ` · ronda ${r + 1}/${rounds.count}` : ''}</div><div class="prompt">${text}</div>`; }

  // Recuerdo libre: el usuario escribe lo que recuerda.
  function recallList(rc, cb) {
    const entries = [];
    stage.innerHTML = `<div class="stage-inner">${header(rc.prompt || 'Escribe todas las palabras que recuerdes, en cualquier orden.')}
      <div class="answer-row"><input class="input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe una palabra y pulsa Intro"><button class="btn" data-act="add">Añadir</button></div>
      <div class="word-cloud entries"></div>
      <div class="center"><button class="btn primary" data-act="done">He terminado</button></div></div>`;
    const inp = stage.querySelector('input'), box = stage.querySelector('.entries');
    const add = () => {
      const v = inp.value.trim(); inp.value = ''; inp.focus();
      if (!v) return;
      v.split(/[,;]+/).map(x => x.trim()).filter(Boolean).forEach(w => { if (!entries.some(e => normalize(e) === normalize(w))) entries.push(w); });
      box.innerHTML = entries.map((e, i) => `<span class="w">${esc(e)} <button class="icon-btn" style="width:22px;height:22px;display:inline-grid" data-rm="${i}">×</button></span>`).join('');
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    stage.onclick = e => {
      if (e.target.closest('[data-act="add"]')) add();
      const rm = e.target.closest('[data-rm]'); if (rm) { entries.splice(Number(rm.dataset.rm), 1); inp.value = ''; add(); }
      if (e.target.closest('[data-act="done"]')) { if (inp.value.trim()) add(); stage.onclick = null; score(); }
    };
    setTimeout(() => inp.focus(), 50);
    const score = () => {
      const left = [...rc.targets]; const items = []; let hits = 0, intr = 0;
      const base = w => normalize(w).replace(/(es|s)$/, '');
      for (const e of entries) {
        const idx = left.findIndex(tg => fuzzyEq(e, tg) || base(e) === base(tg));
        if (idx >= 0) { hits++; items.push({ q: 'Palabra recordada', user: e, answer: left[idx], ok: true }); left.splice(idx, 1); }
        else { intr++; items.push({ q: 'Palabra que no estaba en la lista', user: e, answer: '—', ok: false }); }
      }
      left.forEach(w => items.push({ q: 'Palabra olvidada', user: '—', answer: w, ok: false }));
      cb({ items, correct: hits, total: rc.targets.length, errors: intr + left.length, perfect: hits === rc.targets.length && !intr });
    };
  }

  // Reconocimiento: marcar las que aparecieron.
  function recallPick(rc, cb) {
    const set = new Set();
    stage.innerHTML = `<div class="stage-inner">${header(rc.prompt || 'Marca las palabras que estaban en la lista.')}
      <div class="word-cloud">${rc.options.map((o, i) => `<span class="w pick" data-i="${i}">${esc(o)}</span>`).join('')}</div>
      <div class="center"><button class="btn primary" data-act="done">Comprobar</button></div></div>`;
    stage.onclick = e => {
      const w = e.target.closest('.w.pick');
      if (w) { const i = Number(w.dataset.i); set.has(i) ? set.delete(i) : set.add(i); w.classList.toggle('on'); }
      if (e.target.closest('[data-act="done"]')) {
        stage.onclick = null;
        const targets = new Set(rc.targets);
        let hits = 0, fa = 0, miss = 0; const items = [];
        rc.options.forEach((o, i) => {
          const isT = targets.has(o), picked = set.has(i);
          const el = stage.querySelector(`[data-i="${i}"]`);
          if (isT && picked) { hits++; el.className = 'w ok'; }
          else if (!isT && picked) { fa++; el.className = 'w bad'; items.push({ q: 'Marcada pero no estaba', user: o, answer: 'No estaba', ok: false }); }
          else if (isT && !picked) { miss++; el.className = 'w miss'; items.push({ q: 'Estaba y no la marcaste', user: '—', answer: o, ok: false }); }
        });
        items.unshift({ q: `Palabras reconocidas correctamente`, user: `${hits} de ${rc.targets.length}`, answer: `${rc.targets.length}`, ok: hits === rc.targets.length });
        const cr = rc.options.length - rc.targets.length - fa;
        setTimeout(() => cb({ items, correct: hits + cr, total: rc.options.length, errors: fa + miss, perfect: !fa && !miss }), 1300);
      }
    };
  }

  // Cuadrícula: reproducir celdas (con o sin orden).
  function recallGrid(rc, cb) {
    const picks = [];
    stage.innerHTML = `<div class="stage-inner">${header(rc.prompt || (rc.ordered ? 'Toca las casillas en el mismo orden.' : 'Toca las casillas que estaban iluminadas.'))}
      <div class="cell-grid" style="grid-template-columns:repeat(${rc.cols},1fr)">${Array.from({ length: rc.cols * rc.rows }, (_, i) => `<div class="cell" data-i="${i}"></div>`).join('')}</div>
      <div class="center"><button class="btn primary" data-act="done" ${rc.ordered ? 'hidden' : ''}>Comprobar</button> <button class="btn ghost sm" data-act="undo">Deshacer</button></div></div>`;
    const evaluate = () => {
      stage.onclick = null;
      const items = []; let ok = 0;
      if (rc.ordered) {
        rc.targets.forEach((tg, k) => { if (picks[k] === tg) ok++; });
        picks.forEach((p, k) => stage.querySelector(`[data-i="${p}"]`).classList.add(rc.targets[k] === p ? 'ok' : 'bad'));
        const perfect = ok === rc.targets.length;
        items.push({ q: `Secuencia de ${rc.targets.length} posiciones`, user: `${ok} posiciones correctas`, answer: `${rc.targets.length}`, ok: perfect });
        setTimeout(() => cb({ items, correct: perfect ? 1 : 0, total: 1, errors: perfect ? 0 : 1, perfect, partial: ok / rc.targets.length }), 1100);
      } else {
        const tset = new Set(rc.targets); let fa = 0;
        picks.forEach(p => { const c = stage.querySelector(`[data-i="${p}"]`); if (tset.has(p)) { ok++; c.classList.add('ok'); } else { fa++; c.classList.add('bad'); } });
        rc.targets.filter(tg => !picks.includes(tg)).forEach(tg => stage.querySelector(`[data-i="${tg}"]`).classList.add('miss'));
        const perfect = ok === rc.targets.length && !fa;
        items.push({ q: `Patrón de ${rc.targets.length} casillas`, user: `${ok} acertadas, ${fa} erróneas`, answer: `${rc.targets.length} casillas`, ok: perfect });
        setTimeout(() => cb({ items, correct: Math.max(0, ok - fa), total: rc.targets.length, errors: fa + (rc.targets.length - ok), perfect }), 1200);
      }
    };
    stage.onclick = e => {
      const c = e.target.closest('.cell');
      if (c) {
        const i = Number(c.dataset.i);
        if (rc.ordered) {
          picks.push(i); c.classList.add('picked'); c.innerHTML = `<span class="ord">${picks.length}</span>`;
          if (picks.length === rc.targets.length) setTimeout(evaluate, 200);
        } else {
          const k = picks.indexOf(i);
          if (k >= 0) { picks.splice(k, 1); c.classList.remove('picked'); } else { picks.push(i); c.classList.add('picked'); }
        }
      }
      if (e.target.closest('[data-act="undo"]') && picks.length) {
        const p = picks.pop(); const cc = stage.querySelector(`[data-i="${p}"]`); cc.classList.remove('picked'); cc.innerHTML = '';
      }
      if (e.target.closest('[data-act="done"]')) evaluate();
    };
  }

  // Secuencia escrita (dígitos, letras…).
  function recallSequence(rc, cb) {
    stage.innerHTML = `<div class="stage-inner">${header(rc.prompt || 'Escribe la secuencia.')}
      <div class="answer-row"><input class="input" autocomplete="off" autocapitalize="characters" spellcheck="false" ${rc.numeric ? 'inputmode="numeric"' : ''} placeholder="${rc.placeholder || ''}"><button class="btn primary" data-act="ok">Responder</button></div></div>`;
    const inp = stage.querySelector('input'); setTimeout(() => inp.focus(), 50);
    const go = () => {
      const clean = s => String(s).toUpperCase().replace(/[^0-9A-ZÑ]/g, '');
      const user = clean(inp.value), ans = clean(rc.answer);
      const ok = user === ans;
      let pos = 0; for (let k = 0; k < ans.length; k++) if (user[k] === ans[k]) pos++;
      cb({ items: [{ q: rc.label || `Secuencia de ${ans.length}`, user: inp.value || '—', answer: rc.answerDisplay || rc.answer, ok, exp: rc.exp || '' }], correct: ok ? 1 : 0, total: 1, errors: ok ? 0 : 1, perfect: ok, partial: pos / ans.length });
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    stage.querySelector('[data-act="ok"]').onclick = go;
  }

  // Preguntas (historias, posiciones, pares…): reutiliza el kernel QUIZ.
  function recallQuiz(rc, cb) {
    sub = quizKernel(stage, { trials: rc.trials, header: `<div class="phase">Recuerda${rounds.count > 1 ? ` · ronda ${r + 1}/${rounds.count}` : ''}</div>` }, {
      feedback: api.feedback, saveState() {}, restored: null, timer: api.timer,
      finish: raw => cb({ ...raw, perfect: raw.correct === raw.total })
    });
  }

  function done() {
    disposed = true;
    api.finish({ items: allItems.slice(0, MAX_ITEMS), correct, total, errors, meta: { rounds: history } });
  }

  nextRound();
  return {
    onTimeout() { if (!disposed) { sub?.cancel?.(); clearTimeout(phase); done(); } },
    dispose() { disposed = true; clearTimeout(phase); sub?.cancel?.(); sub?.dispose?.(); stage.onclick = null; }
  };
}

/* =========================================================
   SEARCH: buscar objetivos en una cuadrícula o diferencias entre dos.
   ========================================================= */
export function searchKernel(stage, cfg, api) {
  let r = 0, found = 0, wrong = 0, totalTargets = 0, disposed = false;
  let open = false, hit = new Set(), wr = 0, rendered = 0; // ronda en pantalla y rondas mostradas
  const items = []; let roundStart = 0;
  function render() {
    if (disposed) return;
    if (r >= cfg.rounds.length) return done();
    const R = cfg.rounds[r]; hit = new Set(); wr = 0; open = true; rendered = r + 1;
    totalTargets += R.targets.length; roundStart = performance.now();
    const grid = (cells, clickable) => `<div class="sym-grid" style="grid-template-columns:repeat(${R.cols},1fr)">${cells.map((c, i) => `<div class="sym" ${clickable ? `data-i="${i}"` : ''} style="${R.cellStyle ? R.cellStyle(i) : ''}">${c}</div>`).join('')}</div>`;
    stage.innerHTML = `<div class="stage-inner">
      <div class="trial-count">Ronda ${r + 1} / ${cfg.rounds.length}</div>
      <div class="prompt">${R.label} <span class="chip accent left-n">${R.targets.length} por encontrar</span></div>
      ${R.mode === 'diff' ? `<div class="diff-wrap"><div><div class="xs faint center">Original</div>${grid(R.left, false)}</div><div><div class="xs faint center">Copia (toca aquí)</div>${grid(R.cells, true)}</div></div>` : grid(R.cells, true)}
      <div class="center"><button class="btn" data-act="giveup">No encuentro más</button></div>
    </div>`;
    const tset = new Set(R.targets);
    const leftN = stage.querySelector('.left-n');
    const finishRound = () => {
      if (!open) return; open = false;
      stage.onclick = null;
      R.targets.filter(tg => !hit.has(tg)).forEach(tg => stage.querySelector(`[data-i="${tg}"]`)?.classList.add('missed'));
      found += hit.size; wrong += wr;
      items.push({ q: `Ronda ${r + 1}: ${strip(R.label)}`, user: `${hit.size} encontrados, ${wr} toques erróneos`, answer: `${R.targets.length}`, ok: hit.size === R.targets.length && wr === 0, acc: Math.max(0, (hit.size - wr * 0.5) / R.targets.length), rt: Math.round(performance.now() - roundStart) });
      r++; setTimeout(render, hit.size === R.targets.length ? 500 : 1300);
    };
    stage.onclick = e => {
      const c = e.target.closest('.sym[data-i]');
      if (c) {
        const i = Number(c.dataset.i);
        if (tset.has(i)) { if (!hit.has(i)) { hit.add(i); c.classList.add('found'); leftN.textContent = `${R.targets.length - hit.size} por encontrar`; if (hit.size === R.targets.length) finishRound(); } }
        else { wr++; c.classList.add('wrong'); setTimeout(() => c.classList.remove('wrong'), 350); }
      }
      if (e.target.closest('[data-act="giveup"]')) finishRound();
    };
  }
  function done() {
    if (disposed) return; disposed = true;
    const acc = totalTargets ? Math.max(0, (found - 0.5 * wrong) / totalTargets) : 0;
    api.finish({ items, correct: found, total: totalTargets, errors: wrong + (totalTargets - found), accuracy: acc });
  }
  render();
  return {
    onTimeout() {
      if (disposed) return;
      // Ronda en pantalla: cuenta lo encontrado y los toques erróneos; las rondas no mostradas cuentan como no encontradas.
      if (open) {
        const R = cfg.rounds[r];
        found += hit.size; wrong += wr; open = false;
        items.push({ q: `Ronda ${r + 1}: ${strip(R.label)}`, user: `${hit.size} encontrados, ${wr} toques erróneos (tiempo agotado)`, answer: `${R.targets.length}`, ok: false, acc: Math.max(0, (hit.size - wr * 0.5) / R.targets.length) });
      }
      for (let k = rendered; k < cfg.rounds.length; k++) totalTargets += cfg.rounds[k].targets.length;
      done();
    },
    dispose() { disposed = true; stage.onclick = null; }
  };
}

/* =========================================================
   STREAM: flujo de estímulos; responder solo ante los objetivos
   (n-back, vigilancia, go/no-go).
   ========================================================= */
export function streamKernel(stage, cfg, api) {
  let k = -1, disposed = false, responded = false, to = null;
  const resp = new Array(cfg.stimuli.length).fill(false);
  stage.innerHTML = `<div class="stage-inner">
    <div class="phase">${cfg.hint || ''}</div>
    <div class="stream-stim"></div>
    <div class="trial-count"><span class="pos">0</span> / ${cfg.stimuli.length}</div>
    <button class="btn primary lg block" data-act="hit">${cfg.respondLabel || 'Coincide'} <span class="xs" style="opacity:.7">(espacio)</span></button>
  </div>`;
  const stim = stage.querySelector('.stream-stim'), pos = stage.querySelector('.pos'), btn = stage.querySelector('[data-act="hit"]');
  const press = () => {
    if (k < 0 || responded || disposed) return;
    responded = true; resp[k] = true;
    btn.style.opacity = '.55'; setTimeout(() => { btn.style.opacity = ''; }, 150);
    if (api.feedback) { stim.style.color = cfg.stimuli[k].target ? 'var(--ok)' : 'var(--bad)'; }
  };
  btn.onclick = press;
  const cleanupKeys = keyHandler(stage, e => { if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); press(); } });
  const step = () => {
    if (disposed) return;
    k++; responded = false;
    if (k >= cfg.stimuli.length) return done();
    pos.textContent = k + 1;
    const s = cfg.stimuli[k];
    stim.style.color = s.color || '';
    stim.innerHTML = `<span>${s.html}</span>`; stim.classList.remove('flash'); void stim.offsetWidth; stim.classList.add('flash');
    to = setTimeout(() => { if (cfg.showMs < cfg.intervalMs) stim.innerHTML = ''; to = setTimeout(step, cfg.intervalMs - cfg.showMs); }, cfg.showMs);
  };
  to = setTimeout(step, 600);
  function done() {
    if (disposed) return; disposed = true; cleanupKeys(); clearTimeout(to);
    const n = k < 0 ? 0 : Math.min(k, cfg.stimuli.length);
    let hits = 0, miss = 0, fa = 0, cr = 0;
    for (let j = 0; j < n; j++) { const tg = cfg.stimuli[j].target; if (tg && resp[j]) hits++; else if (tg) miss++; else if (resp[j]) fa++; else cr++; }
    const tgt = hits + miss, non = fa + cr;
    const acc = ((tgt ? hits / tgt : 1) + (non ? cr / non : 1)) / 2;
    api.finish({
      items: [
        { q: 'Objetivos detectados', user: `${hits}`, answer: `${tgt}`, ok: miss === 0 },
        { q: 'Objetivos no detectados (omisiones)', user: `${miss}`, answer: '0', ok: miss === 0 },
        { q: 'Respuestas sin objetivo (falsas alarmas)', user: `${fa}`, answer: '0', ok: fa === 0 }
      ],
      correct: hits + cr, total: n, errors: miss + fa, accuracy: acc, meta: { hits, miss, fa, cr, chance: 0.5 }
    });
  }
  return { onTimeout: done, dispose() { disposed = true; cleanupKeys(); clearTimeout(to); } };
}

/* =========================================================
   OPEN: respuestas abiertas (lista de ideas o texto libre).
   La evaluación la hace el ejercicio (local) y, opcionalmente, la IA.
   ========================================================= */
export function openKernel(stage, cfg, api) {
  const entries = api.restored?.entries ? [...api.restored.entries] : [];
  let disposed = false;
  if (cfg.mode === 'text') {
    stage.innerHTML = `<div class="stage-inner">
      <div class="prompt left">${cfg.prompt}</div>
      ${cfg.requiredWords ? `<div class="row wrap"><span class="small muted">Incluye estas palabras:</span>${cfg.requiredWords.map(w => `<span class="chip accent">${esc(w)}</span>`).join('')}</div>` : ''}
      <textarea class="input" rows="8" placeholder="${esc(cfg.placeholder || 'Escribe aquí…')}">${esc(api.restored?.text || '')}</textarea>
      <div class="row between"><span class="xs faint wc">0 palabras</span><button class="btn primary" data-act="done">He terminado</button></div>
    </div>`;
    const ta = stage.querySelector('textarea'), wc = stage.querySelector('.wc');
    const upd = () => { const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; wc.textContent = `${n} palabras`; api.saveState({ text: ta.value }); };
    ta.addEventListener('input', upd); upd(); setTimeout(() => ta.focus(), 50);
    stage.querySelector('[data-act="done"]').onclick = () => finish();
    function finish() { if (disposed) return; disposed = true; api.finish({ items: [], correct: 0, total: 0, errors: 0, open: { text: ta.value.trim() } }); }
    return { onTimeout: finish, dispose() { disposed = true; } };
  }
  stage.innerHTML = `<div class="stage-inner">
    <div class="prompt left">${cfg.prompt}</div>
    <div class="answer-row"><input class="input" style="text-align:left;font-size:16px" autocomplete="off" placeholder="${esc(cfg.placeholder || 'Escribe una idea y pulsa Intro')}"><button class="btn" data-act="add">Añadir</button></div>
    <div class="idea-list"></div>
    <div class="row between"><span class="xs faint cnt"></span><button class="btn primary" data-act="done">He terminado</button></div>
  </div>`;
  const inp = stage.querySelector('input'), list = stage.querySelector('.idea-list'), cnt = stage.querySelector('.cnt');
  const draw = () => {
    list.innerHTML = entries.map((e, i) => `<div class="idea"><span class="faint xs">${i + 1}</span><span class="grow">${esc(e)}</span><button data-rm="${i}" aria-label="Quitar">×</button></div>`).join('');
    cnt.textContent = `${entries.length} ${entries.length === 1 ? 'idea' : 'ideas'}`; list.scrollTop = list.scrollHeight;
    api.saveState({ entries });
  };
  const add = () => { const v = inp.value.trim(); inp.value = ''; inp.focus(); if (v && !entries.some(e => normalize(e) === normalize(v))) { entries.push(v); draw(); } };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  stage.onclick = e => {
    if (e.target.closest('[data-act="add"]')) add();
    const rm = e.target.closest('[data-rm]'); if (rm) { entries.splice(Number(rm.dataset.rm), 1); draw(); }
    if (e.target.closest('[data-act="done"]')) { if (inp.value.trim()) add(); finish(); }
  };
  draw(); setTimeout(() => inp.focus(), 50);
  function finish() { if (disposed) return; disposed = true; stage.onclick = null; api.finish({ items: [], correct: 0, total: 0, errors: 0, open: { entries: [...entries] } }); }
  return { onTimeout() { if (inp.value.trim()) add(); finish(); }, dispose() { disposed = true; stage.onclick = null; } };
}

export const KERNELS = { quiz: quizKernel, speed: speedKernel, memorize: memorizeKernel, search: searchKernel, stream: streamKernel, open: openKernel };
