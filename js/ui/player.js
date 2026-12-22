// Reproductor de ejercicios: instrucciones → cuenta atrás → ejercicio con
// cronómetro → corrección → revisión detallada.
// Guarda su estado en IndexedDB para sobrevivir a recargas y cambios de pantalla.
import * as repo from '../data/repo.js';
import { KERNELS } from '../engine/kernels.js';
import { ExerciseTimer } from '../engine/timer.js';
import { buildExercise, recordResult } from '../engine/session.js';
import { levelInfo } from '../engine/adaptive.js';
import { scoreLabel } from '../engine/scoring.js';
import { BREAKDOWN_LABELS } from '../engine/creative.js';
import { icon } from '../core/icons.js';
import { CATEGORY, CAP, levelName } from '../core/constants.js';
import { esc, fmtClock, fmtDuration, fmtPct, fmtNum, round, fmtSecs } from '../core/utils.js';
import { catBadge, confirmDialog, scoreColor, toast } from './ui.js';
import { openDemo } from './demo.js';
import { guideFor } from '../content/guides.js';

const RESTORABLE = ['quiz', 'open', 'memorize'];
const demoShown = new Set(); // demostraciones abiertas solas en esta visita

/**
 * @param {HTMLElement} root
 * @param {object} o { exId, part, session, itemIndex, levelOverride, assessment, restore, actions(resultPack)->html, onAction(act, pack), onQuit(), title }
 */
export function mountPlayer(root, o) {
  const prof = repo.profile();
  let built, def, seed, level, freshLog, timer = null, kernel = null, kState = null, disposed = false, persistIv = null, startedAt = null;
  let restoring = false;
  const cleanups = [];

  // ¿Restauramos un ejercicio interrumpido?
  const saved = o.restore;
  if (saved) {
    const d0 = buildExercise(saved.exId, { seed: saved.seed, level: saved.level, part: saved.part, session: o.session, replay: saved.freshLog, restoring: true });
    if (d0.def.pausable && RESTORABLE.includes(d0.built.kernel) && saved.phase === 'running') {
      ({ def, built, seed, level, freshLog } = d0); restoring = true;
    }
  }
  if (!def) {
    const d = buildExercise(o.exId, { level: o.levelOverride, part: o.part, session: o.session });
    ({ def, built, seed, level, freshLog } = d);
    if (saved && saved.phase === 'running') toast('El ejercicio interrumpido no admite pausa, así que se ha preparado de nuevo con contenido distinto.', { ms: 5000 });
  }

  let finished = false;
  // Una vez corregido (o descartado) el ejercicio, no se vuelve a guardar como «en curso».
  const persist = (phase, extra = {}) => (finished || disposed) ? Promise.resolve() : repo.setKV('activeExercise', {
    sessionId: o.session?.id || null, itemIndex: o.itemIndex ?? null, exId: def.id, part: o.part || null, seed, level, freshLog,
    phase, timer: timer?.state || null, kernel: kState, startedAt, savedAt: Date.now(), ...extra
  }).catch(() => {});

  const cat = CATEGORY[def.cat];
  const li = levelInfo(def.id);
  const guide = guideFor(def.id);

  /* ---------- Intro ---------- */
  function intro() {
    const timeTxt = built.limitMs ? `Límite: ${fmtClock(built.limitMs)}` : built.targetMs ? `Sin límite · objetivo orientativo ${fmtClock(built.targetMs)}` : 'Sin límite de tiempo';
    root.innerHTML = `<div class="player view-enter">
      <div class="player-top">${catBadge(def.cat)}<div class="grow"><div class="eyebrow">${esc(o.title || cat.name)}</div><div class="player-title">${esc(def.name)}${o.part === 'recall' ? ' · recuerdo' : o.part === 'encode' ? ' · memorizar' : ''}</div></div>
        <button class="icon-btn" data-act="quit" aria-label="Salir">${icon('x')}</button></div>
      <div class="card pad-lg">
        <p class="muted" style="margin:0 0 14px">${esc(def.desc)}</p>
        <div class="notice info">${icon('info')}<div class="grow"><b>Cómo se juega</b>
          ${guide ? `<ol class="how-steps">${guide.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : `<br>${esc(def.how)}`}
          <button class="btn sm mt" data-act="demo">${icon('film')} Ver cómo se juega</button></div></div>
        ${guide?.use ? `<div class="notice ok mt">${icon('heart')}<div><b>Para qué sirve:</b> ${esc(guide.use)}</div></div>` : ''}
        ${built.pace > 1 ? `<div class="notice mt">${icon('clock')}<div>Tienes más tiempo de lo normal en este ejercicio, adaptado a tu edad. Puedes cambiarlo en Configuración.</div></div>` : ''}
        <div class="row wrap mt">
          <span class="chip">${icon('clock')} ${timeTxt}</span>
          <span class="chip accent">${built.ladder ? `Nivel ${built.ladder.levels[0]} → ${built.ladder.levels[built.ladder.levels.length - 1]}` : `Nivel ${fmtNum(level, 1)} · ${levelName(level)}`}</span>
          ${built.params && !built.ladder ? `<span class="chip">${esc(built.params)}</span>` : ''}
          <span class="chip">${def.pausable ? 'Admite pausa' : 'Sin pausa'}</span>
          ${def.skills.map(s => `<span class="chip">${esc(CAP[s].short)}</span>`).join('')}
        </div>
        ${o.assessment ? '<div class="notice mt">' + icon('target') + '<div>' + (built.ladder ? 'Prueba de evaluación: empieza fácil y <b>se va complicando<\/b>. Llega hasta donde puedas; no hace falta acertarlo todo.' : 'Prueba de evaluación: se hace siempre igual para poder comparar en el futuro.') + ' No cambia la dificultad de tu entrenamiento.</div></div>' : ''}
        ${li.mastered && !o.assessment ? `<div class="notice mt">${icon('award')}<div>Dominas este ejercicio en su nivel actual: la dificultad seguirá subiendo y el planificador te propondrá variantes nuevas.</div></div>` : ''}
        <div class="row mt-lg"><button class="btn primary lg grow" data-act="start">${icon('play')} Empezar</button></div>
        <div class="xs faint center mt">Si usas teclado: las teclas 1–9 eligen una opción e Intro responde.</div>
      </div></div>`;
    const showDemo = () => openDemo(def.id, { onStart: () => { if (!disposed && root.querySelector('[data-act="start"]')) countdown(); }, startLabel: 'Empezar el ejercicio' });
    root.onclick = e => {
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'start') countdown();
      if (a === 'quit') quit();
      if (a === 'demo') showDemo();
    };
    persist('intro');
    // La primera vez que se juega cada ejercicio, a partir de 60 años, se muestra la demostración sola.
    if (repo.agePrefs().senior && !li.n && !demoShown.has(def.id) && !restoring) { demoShown.add(def.id); setTimeout(() => { if (!disposed) showDemo(); }, 400); }
  }

  function countdown() {
    let n = 3;
    root.innerHTML = `<div class="player"><div class="countdown-overlay"><div class="n">${n}</div><div class="muted">Prepárate</div></div></div>`;
    const iv = setInterval(() => {
      n--; if (disposed) return clearInterval(iv);
      if (n <= 0) { clearInterval(iv); run(); return; }
      root.querySelector('.n').outerHTML = `<div class="n">${n}</div>`;
    }, 650);
    cleanups.push(() => clearInterval(iv));
  }

  /* ---------- Ejecución ---------- */
  function run(restoredState = null) {
    startedAt = startedAt || Date.now();
    root.innerHTML = `<div class="player">
      <div class="player-top">${catBadge(def.cat, 36)}<div class="grow"><div class="player-title">${esc(def.name)}</div><div class="xs faint">Nivel ${fmtNum(level, 1)}${built.params ? ' · ' + esc(built.params) : ''}</div></div>
        <div class="timer" data-timer>${icon('timer')}<span class="t">0:00</span>${built.targetMs && !built.limitMs ? `<span class="target">/ ${fmtClock(built.targetMs)}</span>` : ''}</div>
        ${def.pausable ? `<button class="icon-btn" data-act="pause" aria-label="Pausar">${icon('pause')}</button>` : ''}
        <button class="icon-btn" data-act="quit" aria-label="Salir">${icon('x')}</button></div>
      <div class="stage" style="position:relative"><div class="stage-host" style="display:contents"></div></div>
      ${!def.pausable ? '<div class="xs faint center mt">Este ejercicio no admite pausa: el tiempo corre aunque cambies de pantalla.</div>' : ''}
    </div>`;
    const stage = root.querySelector('.stage-host');
    const tEl = root.querySelector('[data-timer]');
    timer = new ExerciseTimer({
      limitMs: built.limitMs, targetMs: built.targetMs, pausable: def.pausable, state: restoredState?.timer || null,
      onTick: t => {
        const ms = t.limitMs ? t.remaining() : t.elapsed();
        tEl.querySelector('.t').textContent = fmtClock(Math.max(0, ms));
        tEl.classList.toggle('warn', !!t.limitMs && t.remaining() < 15000 && t.remaining() >= 5000);
        tEl.classList.toggle('danger', !!t.limitMs && t.remaining() < 5000);
      },
      onTimeout: () => { toast('Tiempo agotado', { ico: 'clock' }); kernel?.onTimeout?.(); },
      onPersist: () => persist('running')
    });
    const api = {
      feedback: prof.feedback !== false, timer, restored: restoredState?.kernel || null,
      saveState: s => { kState = s; persist('running'); },
      finish: raw => finish(raw)
    };
    kState = restoredState?.kernel || null;
    timer.start();
    kernel = KERNELS[built.kernel](stage, built.cfg, api);
    persistIv = setInterval(() => { if (timer.running) persist('running'); }, 3000);
    if (restoredState?.paused) pause();

    root.onclick = e => {
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'pause') pause();
      if (a === 'resume') resume();
      if (a === 'quit') quit();
    };
    const vis = () => { if (document.hidden && prof.autoPause !== false && def.pausable) pause(); else if (document.hidden) persist('running'); };
    document.addEventListener('visibilitychange', vis);
    const hide = () => { if (def.pausable && timer && !timer.paused) { timer.pause(); } persist('running'); };
    window.addEventListener('pagehide', hide);
    cleanups.push(() => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('pagehide', hide); });
  }

  function pause() {
    if (!timer || !timer.pause()) { if (timer?.paused) showCover(); return; }
    showCover();
  }
  function showCover() {
    const st = root.querySelector('.stage'); if (!st || st.querySelector('.pause-cover')) return;
    st.insertAdjacentHTML('beforeend', `<div class="pause-cover"><div>${icon('pause')}</div><h3>En pausa</h3><p class="muted small">El cronómetro está detenido (${fmtClock(timer.elapsed())} usados).</p><button class="btn primary" data-act="resume">${icon('play')} Continuar</button></div>`);
  }
  function resume() { timer?.resume(); root.querySelector('.pause-cover')?.remove(); }

  async function quit() {
    const running = !!timer;
    if (running && def.pausable) pause();
    const ok = await confirmDialog({ title: 'Salir del ejercicio', text: running ? 'El progreso de este ejercicio no se guardará como resultado. ¿Quieres salir?' : '¿Volver sin hacer este ejercicio?', ok: 'Salir', danger: running });
    if (!ok) { if (running && def.pausable) resume(); return; }
    dispose(); await repo.setKV('activeExercise', null);
    o.onQuit?.();
  }

  /* ---------- Corrección ---------- */
  async function finish(raw) {
    if (finished || disposed) return; finished = true;
    const activeMs = timer.stop(); clearInterval(persistIv);
    cleanups.forEach(f => f()); cleanups.length = 0;
    const timedOut = timer.timedOut;
    kernel?.dispose?.();
    root.innerHTML = `<div class="player"><div class="countdown-overlay"><div class="muted">${def.open && prof.aiEndpoint ? 'Evaluando respuestas…' : 'Corrigiendo…'}</div></div></div>`;
    let pack;
    try {
      pack = await recordResult({ def, built, raw, level, seed, startedAt, activeMs, timedOut, session: o.session, part: o.part, assessment: !!o.assessment });
    } catch (e) {
      console.error(e); root.innerHTML = `<div class="card"><div class="notice warn">${icon('alert')}<div>No se pudo guardar el resultado: ${esc(e.message)}</div></div></div>`; return;
    }
    await repo.setKV('activeExercise', null);
    pack.newAchievements?.forEach(a => toast(`Logro desbloqueado: <b>${esc(a.name)}</b>`, { ico: 'trophy', ms: 4500, type: 'ok' }));
    if (built.noScore) { o.onAction?.('next', pack); return; }
    showResults(pack);
  }

  function showResults(pack) {
    const r = pack.result, c = pack.comparison;
    const prev = c.prev;
    let cmp = '<span class="faint">Primera vez que haces este ejercicio.</span>';
    if (prev && r.score != null) {
      const sameLevel = Math.abs(prev.level - r.level) < 0.05;
      const d = sameLevel ? r.score - prev.score : r.index - prev.index;
      const cls = d > 1 ? 'up' : d < -1 ? 'down' : 'flat';
      cmp = `<span class="delta ${cls}">${d > 0 ? '+' : ''}${fmtNum(d, 1)}</span> <span class="muted small">${sameLevel ? 'puntos frente al intento anterior' : 'en índice ajustado por nivel frente al intento anterior (nivel distinto)'}</span>`;
    }
    const lvTxt = o.assessment ? (r.reached != null ? `Nivel alcanzado: ${fmtNum(r.reached, 1)} de 10 (${levelName(r.reached)})` : 'Prueba de evaluación') : c.levelTo > c.levelFrom + 0.01 ? `Sube a ${fmtNum(c.levelTo, 1)}` : c.levelTo < c.levelFrom - 0.01 ? `Baja a ${fmtNum(c.levelTo, 1)}` : `Se mantiene en ${fmtNum(c.levelTo, 1)}`;
    const items = r.items || [];
    const review = items.length ? items.map(it => {
      const cls = it.ok === true ? 'ok' : it.ok === false ? 'bad' : 'neutral';
      return `<div class="review-item ${cls}"><div class="q">${esc(it.q || '')}</div>
        ${def.open ? `<div class="small">${it.note ? `<span class="chip ${it.ok ? 'ok' : ''}">${esc(it.note)}</span>` : ''} ${(it.tags || []).map(t => `<span class="chip accent">${esc(t)}</span>`).join(' ')}</div>` :
        `<div class="small">Tu respuesta: <b>${esc(it.user ?? '—')}</b>${it.ok || it.answer == null || it.answer === '' || it.answer === '—' ? '' : ` · Correcta: <b>${esc(it.answer)}</b>`}${it.rt ? ` <span class="faint">· ${fmtSecs(it.rt)}</span>` : ''}</div>`}
        ${it.exp ? `<div class="exp">${esc(it.exp)}</div>` : ''}</div>`;
    }).join('') : '<p class="muted small">Este ejercicio no tiene revisión ítem a ítem.</p>';
    const bd = r.breakdown ? `<div class="card mt"><div class="card-head"><h3>Desglose de la evaluación</h3><span class="hint">${r.evaluator === 'ia' ? 'Corrección con IA (tu servidor)' : 'Evaluación local'}</span></div>
      ${Object.entries(r.breakdown).map(([k, v]) => `<div class="cap-row"><div class="name"><span>${esc(BREAKDOWN_LABELS[k] || k)}</span></div><div class="cap-bar"><i style="width:${round((v || 0) * 100)}%;background:var(--c-creatividad)"></i></div><div class="val">${fmtPct(v)}</div></div>`).join('')}
      ${r.feedback ? `<p class="small muted mt">${esc(r.feedback)}</p>` : ''}
      ${r.aiError ? `<div class="notice warn mt">${icon('alert')}<div>No se pudo usar la corrección con IA (${esc(r.aiError)}). Se ha aplicado la evaluación local.</div></div>` : ''}
      <p class="xs faint mt">En las respuestas abiertas no hay soluciones únicas: ninguna idea válida se marca como incorrecta. Las repetidas o vacías no suman.</p></div>` : '';
    const timeLine = r.limitMs ? `${fmtDuration(r.activeMs)} de ${fmtDuration(r.limitMs)}${r.timedOut ? ' (agotado)' : ''}` : r.targetMs ? `${fmtDuration(r.activeMs)} · objetivo ${fmtDuration(r.targetMs)}` : fmtDuration(r.activeMs);
    const speedLine = r.meta?.perMin != null ? `${fmtNum(r.meta.perMin, 1)} aciertos${r.meta.chance ? ' netos' : ''}/min` : r.total && !def.open ? `${fmtSecs(r.activeMs / r.total)} por ítem` : '—';
    root.innerHTML = `<div class="player view-enter">
      <div class="player-top">${catBadge(def.cat)}<div class="grow"><div class="eyebrow">Resultado</div><div class="player-title">${esc(def.name)}</div></div></div>
      <div class="card pad-lg">
        <div class="row wrap" style="gap:28px;align-items:center">
          <div><div class="score-big" style="color:${scoreColor(r.score)}">${fmtNum(r.score)}</div><div class="muted">${scoreLabel(r.score)} · puntuación sobre 100</div></div>
          <div class="grow kv">
            <div><div class="k">Precisión</div><div class="v">${fmtPct(r.accuracy)}</div></div>
            ${def.open ? `<div><div class="k">Ideas válidas</div><div class="v">${r.correct ?? '—'}</div></div>` : `<div><div class="k">Aciertos</div><div class="v">${r.correct ?? '—'}<small class="faint"> / ${r.total ?? '—'}</small></div></div><div><div class="k">Errores</div><div class="v">${r.errors ?? 0}</div></div>`}
            <div><div class="k">Tiempo</div><div class="v" style="font-size:15px">${timeLine}</div></div>
            <div><div class="k">Rapidez</div><div class="v" style="font-size:15px">${speedLine}</div></div>
            <div><div class="k">Dificultad</div><div class="v" style="font-size:15px">${lvTxt}</div></div>
          </div>
        </div>
        <div class="mt">${cmp}${c.best != null && r.record ? ' · <span class="chip ok">' + icon('trophy') + ' Récord personal</span>' : ''}</div>
        <div class="row wrap mt-lg">${o.actions ? o.actions(pack) : ''}</div>
      </div>
      ${bd}
      <div class="card mt"><div class="card-head"><h3>Revisión</h3><span class="hint">${items.length} ítems</span></div><div class="col">${review}</div></div>
    </div>`;
    root.onclick = e => { const b = e.target.closest('[data-act]'); if (b) o.onAction?.(b.dataset.act, pack); };
  }

  function dispose() {
    // Al cambiar de pantalla a mitad de ejercicio: se pausa (si se puede) y se guarda el estado para retomarlo.
    if (timer && !finished && !disposed) { if (def.pausable && !timer.paused) timer.pause(); persist('running'); }
    disposed = true; clearInterval(persistIv); timer?.dispose(); kernel?.dispose?.(); cleanups.forEach(f => f()); root.onclick = null;
  }

  // Arranque
  if (restoring) {
    const tState = { ...saved.timer };
    if (tState.pausedAt == null && saved.savedAt) tState.pausedAt = saved.savedAt; // el tiempo con la app cerrada no cuenta
    startedAt = saved.startedAt;
    run({ timer: tState, kernel: saved.kernel, paused: true });
    toast('Ejercicio restaurado donde lo dejaste. Pulsa «Continuar» para seguir.', { ms: 4500 });
  } else intro();

  return { dispose, get def() { return def; } };
}
