// Demostración animada «Así se juega»: monta el ejercicio real (nivel fácil,
// contenido de ejemplo) en una ventana y lo juega una mano animada, despacio,
// con un rótulo que explica cada paso. No guarda nada ni cuenta para tus
// resultados. Funciona igual para los 61 ejercicios porque reconoce las
// pantallas de cada tipo (opciones, escribir, memorizar, buscar, secuencias…).
import { KERNELS } from '../engine/kernels.js';
import { ExerciseTimer } from '../engine/timer.js';
import { buildExercise } from '../engine/session.js';
import { getExercise } from '../exercises/registry.js';
import { guideFor } from '../content/guides.js';
import { MEMORY_WORDS, PAIR_WORDS, WORD_CATEGORIES } from '../content/words.js';
import { normalize, esc } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { modal } from './ui.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const click = el => el && el.dispatchEvent(new MouseEvent('click', { bubbles: true }));

const OPEN_IDEAS = {
  'usos-alternativos': ['Como pisapapeles', 'Como adorno en una estantería'],
  'asociacion-ideas': ['Las dos cosas se pueden regalar', 'Las dos salen en un cuento'],
  'problemas-abiertos': ['Pedir ayuda a un vecino', 'Buscar otra forma de hacerlo'],
  'consecuencias': ['Cambiarían las costumbres', 'Aparecerían trabajos nuevos']
};

function proxyArr(arr, onGet) {
  return new Proxy(arr, { get(t, k, r) { const v = Reflect.get(t, k, r); if (typeof k === 'string' && /^\d+$/.test(k)) onGet(v); return v; } });
}

/** Acorta las esperas largas para que la demostración no aburra. */
function shorten(R) {
  if (!R) return R;
  if (R.study?.ms) R.study.ms = Math.min(R.study.ms, 6000);
  if (R.distractor) R.distractor.ms = Math.min(R.distractor.ms, 4000);
  return R;
}

/** Sigue qué pregunta / ronda está en pantalla (igual que el jugador de pruebas). */
function instrument(cfg, tr) {
  if (!cfg) return;
  const onRound = R => { tr.round = shorten(R); if (R?.recall?.trials && !R.recall._px) { R.recall.trials = proxyArr(R.recall.trials, t => { tr.trial = t; }); R.recall._px = 1; } };
  if (Array.isArray(cfg.trials)) cfg.trials = proxyArr(cfg.trials, t => { tr.trial = t; });
  if (typeof cfg.next === 'function') { const n = cfg.next; cfg.next = (...a) => (tr.trial = n(...a)); }
  if (Array.isArray(cfg.rounds)) { cfg.rounds.forEach(shorten); cfg.rounds = proxyArr(cfg.rounds, R => onRound(R)); }
  else if (cfg.rounds?.make) { const m = cfg.rounds.make; cfg.rounds = { ...cfg.rounds, make: (...a) => { const R = m(...a); onRound(R); return R; } }; }
}

/** Construye el ejercicio de ejemplo (nivel 1, sin tiempo extra: la demo ya va despacio). */
function buildDemo(exId, run) {
  // Los ejercicios en dos partes (memorizar ahora, recordar al final) se
  // muestran en su versión completa, con la pausa acortada.
  return buildExercise(exId, { level: 1, seed: 7919 * (run + 1), preview: true, pace: 1 });
}

function buildLongTermFallback(run) {
  const p = buildExercise('pares-asociados', { level: 1, seed: 7919 * (run + 1), preview: true, pace: 1 });
  const R = p.built.cfg.rounds[0];
  return { def: getExercise('memoria-largo-plazo'), built: { kernel: 'quiz', cfg: { trials: R.recall.trials.slice(0, 3) }, limitMs: null, targetMs: null } };
}

/**
 * Abre la demostración.
 * @param {string} exId
 * @param {{ onStart?: ()=>void, startLabel?: string }} [o]
 */
export function openDemo(exId, o = {}) {
  const def = getExercise(exId);
  const g = guideFor(exId);
  const stepsHtml = g ? `<ol class="demo-steps">${g.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : `<p class="small muted">${esc(def.how)}</p>`;
  const m = modal({
    title: `Así se juega: ${def.name}`, wide: true,
    body: `<div class="demo">
      <div class="demo-cap" aria-live="polite"><span class="demo-tag">${icon('film')} Demostración</span><span class="demo-text">Preparando el ejemplo…</span></div>
      <div class="demo-wrap"><div class="stage demo-stage"></div>
        <div class="demo-hand" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34"><path d="M5 2.5 19 13l-6.3.9 3.7 7.3-2.9 1.4-3.6-7.3L5 20Z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg><i class="demo-ripple"></i></div>
        <div class="demo-end" hidden></div>
      </div>
      <details class="demo-how" open><summary>Paso a paso</summary>${stepsHtml}</details>
      ${g?.use ? `<div class="notice ok mt">${icon('heart')}<div><b>Para qué sirve:</b> ${esc(g.use)}</div></div>` : ''}
    </div>`,
    onClose: () => stop()
  });
  const box = m.el || document.querySelector('#modal-root .modal:last-child') || document;
  const wrap = box.querySelector('.demo-wrap');
  const stage = box.querySelector('.demo-stage');
  const hand = box.querySelector('.demo-hand');
  const cap = box.querySelector('.demo-text');
  const endEl = box.querySelector('.demo-end');

  let alive = true, kernel = null, timer = null, run = 0;
  function stop() { alive = false; try { kernel?.dispose?.(); } catch (e) { /* */ } try { timer?.stop(); } catch (e) { /* */ } kernel = null; }
  const say = t => { if (cap.textContent !== t) { cap.textContent = t; cap.parentElement.classList.remove('pulse'); void cap.offsetWidth; cap.parentElement.classList.add('pulse'); } };

  async function moveTo(el) {
    if (!alive || !el) return;
    el.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    await sleep(120);
    const a = wrap.getBoundingClientRect(), b = el.getBoundingClientRect();
    const z = parseFloat(getComputedStyle(document.body).zoom) || 1;
    const x = (b.left - a.left + Math.min(b.width * 0.55, b.width - 6)) / z, y = (b.top - a.top + b.height * 0.55) / z;
    hand.classList.add('on');
    hand.style.transform = `translate(${x}px, ${y}px)`;
    await sleep(650);
  }
  async function tap(el) {
    if (!alive || !el) return;
    await moveTo(el);
    if (!alive) return;
    hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap');
    await sleep(160);
    click(el);
    await sleep(380);
  }
  async function type(inp, text) {
    if (!alive || !inp) return;
    await moveTo(inp);
    inp.value = '';
    for (const ch of String(text)) {
      if (!alive) return;
      inp.value += ch; inp.dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(85);
    }
    await sleep(250);
  }

  async function play() {
    endEl.hidden = true; stage.innerHTML = ''; hand.classList.remove('on');
    let d = null;
    try { d = buildDemo(exId, run); } catch (e) { d = null; }
    if (exId === 'memoria-largo-plazo' && !(d?.built.cfg?.trials?.length)) d = buildLongTermFallback(run);
    if (!d) { say('No se ha podido preparar el ejemplo. Lee los pasos de abajo.'); return; }
    const { built } = d;
    const cfg = built.cfg || {};
    const tr = { trial: null, round: null };
    instrument(cfg, tr);
    let finished = false;
    timer = new ExerciseTimer({ limitMs: null, targetMs: null, pausable: true, onTimeout: () => {} });
    const api = { feedback: true, timer, restored: null, saveState() {}, finish() { finished = true; } };
    try { timer.start(); kernel = KERNELS[built.kernel](stage, cfg, api); } catch (e) { say('No se ha podido preparar el ejemplo. Lee los pasos de abajo.'); return; }

    const isSpeed = built.kernel === 'speed';
    const maxUnits = built.kernel === 'quiz' ? 2 : isSpeed ? 4 : 1;
    let units = 0, seen = new WeakSet(), lastPos = 0, streamSeen = 0, streamHits = 0;
    const started = Date.now();
    say(isSpeed ? 'Tienes 1 minuto: responde rápido, pero sin fallar.' : 'Mira cómo se juega…');
    await sleep(900);

    while (alive && !finished && units < maxUnits && Date.now() - started < 75000) {
      await sleep(120);
      if (!alive) return;

      const ready = stage.querySelector('[data-act="ready"]');
      if (ready && !seen.has(ready)) {
        seen.add(ready);
        say(tr.round?.study?.label ? `${tr.round.study.label}. Cuando lo tengas, pulsa «Ya lo tengo».` : 'Primero, memoriza. Cuando lo tengas, pulsa «Ya lo tengo».');
        await sleep(2800);
        if (stage.contains(ready)) await tap(ready);
        continue;
      }
      if (stage.querySelector('.seq-host')) { say('Fíjate bien: aparecen de uno en uno.'); continue; }
      if (stage.querySelector('.dhost')) { say('Una pausa breve con otra tarea, para que no sea tan fácil recordar. No cuenta.'); continue; }
      const phase = stage.querySelector('.stage .phase')?.textContent || '';
      if (/memoriza|observa/i.test(phase) && !stage.querySelector('input, .ans, .w.pick, [data-act="done"]')) { say('Primero, memoriza lo que ves.'); continue; }

      // Secuencias en directo (N-back, vigilancia)
      const pos = stage.querySelector('.stream-stim') && stage.querySelector('.pos');
      if (pos) {
        const k = Number(pos.textContent); if (!k || k === lastPos) continue;
        lastPos = k; streamSeen++;
        const s = cfg.stimuli?.[k - 1];
        const hit = stage.querySelector('[data-act="hit"]');
        if (s?.target) { say(`¡Ahora sí! Pulsa «${hit?.textContent.replace(/\(.*\)/, '').trim() || 'Coincide'}».`); await tap(hit); streamHits++; }
        else { say('Esta no: espera sin pulsar.'); hand.classList.remove('on'); }
        if ((streamSeen >= 9 && streamHits >= 1) || streamSeen >= 16) { await sleep(900); units = maxUnits; }
        continue;
      }

      const inner = stage.querySelector('.stage-inner');
      if (!inner || seen.has(inner)) continue;

      // Creatividad (escribir ideas o un texto)
      if (built.kernel === 'open') {
        seen.add(inner);
        const ta = inner.querySelector('textarea');
        if (ta) {
          const req = cfg.requiredWords || [];
          say('Escribe cómo sigue la historia, usando las palabras que se piden.');
          await type(ta, `Entonces ${req.slice(0, 3).join(', ') || 'algo'} aparecieron de repente y todo cambió…`);
        } else {
          const inp = inner.querySelector('input');
          const L = built.evalOpts?.letter;
          const ideas = L ? [...MEMORY_WORDS, ...PAIR_WORDS, ...Object.values(WORD_CATEGORIES).flatMap(c => c.words)].filter(w => !w.includes(' ') && normalize(w)[0] === normalize(L)).slice(0, 2)
            : OPEN_IDEAS[exId] || ['Una idea', 'Otra idea distinta'];
          for (const w of ideas) {
            say(L ? `Escribe una palabra que empiece por «${L}» y pulsa «Añadir».` : 'Escribe una idea y pulsa «Añadir». Luego otra, y otra…');
            await type(inp, w); await tap(inner.querySelector('[data-act="add"]'));
          }
        }
        say('Cuando no se te ocurra nada más, pulsa «He terminado».');
        await moveTo(inner.querySelector('[data-act="done"]')); await sleep(1200);
        units = maxUnits; continue;
      }

      // Memoria: escribir lo que recuerdas
      if (inner.querySelector('.entries')) {
        seen.add(inner);
        for (const w of (tr.round?.recall?.targets || []).slice(0, 3)) {
          say('Escribe una palabra que recuerdes y pulsa «Añadir».');
          await type(inner.querySelector('input'), w); await tap(inner.querySelector('[data-act="add"]'));
        }
        say('Cuando no recuerdes más, pulsa «He terminado».');
        await tap(inner.querySelector('[data-act="done"]')); await sleep(1400);
        units++; continue;
      }
      // Memoria: reconocer
      const picks = inner.querySelectorAll('.w.pick');
      if (picks.length) {
        seen.add(inner);
        const tg = new Set(tr.round?.recall?.targets || []);
        say('Toca solo las palabras que ya habías visto.');
        for (const p of [...picks].filter(p => tg.has(p.textContent)).slice(0, 4)) await tap(p);
        say('Y pulsa «Comprobar».');
        await tap(inner.querySelector('[data-act="done"]')); await sleep(1400);
        units++; continue;
      }
      // Memoria: cuadrícula
      const mcells = inner.querySelectorAll('.cell[data-i]');
      if (mcells.length && tr.round?.recall?.targets) {
        seen.add(inner);
        const rc = tr.round.recall;
        say(rc.ordered ? 'Toca las casillas en el mismo orden en que se encendieron.' : 'Toca las casillas que estaban iluminadas.');
        for (const i of rc.targets) await tap(inner.querySelector(`.cell[data-i="${i}"]`));
        if (!rc.ordered) { say('Y pulsa «Comprobar».'); await tap(inner.querySelector('[data-act="done"]')); }
        await sleep(1400); units++; continue;
      }
      // Memoria: escribir la secuencia
      const seqOk = inner.querySelector('[data-act="ok"]');
      if (seqOk && tr.round?.recall) {
        seen.add(inner);
        say(exId === 'span-inverso' ? 'Escríbelos al revés (del último al primero) y pulsa «Responder».' : 'Escribe lo que has visto y pulsa «Responder».');
        await type(inner.querySelector('input'), tr.round.recall.answer); await tap(seqOk); await sleep(1400);
        units++; continue;
      }
      // Búsqueda
      const syms = inner.querySelectorAll('.sym[data-i]');
      if (syms.length) {
        seen.add(inner);
        const m2 = inner.querySelector('.trial-count')?.textContent.match(/Ronda (\d+)/);
        const R = cfg.rounds?.[Number(m2?.[1] || 1) - 1];
        say(exId === 'encontrar-diferencias' ? 'Toca cada cosa que haya cambiado en la copia.' : 'Toca cada símbolo igual al que se pide arriba.');
        for (const i of (R?.targets || []).slice(0, 4)) await tap(inner.querySelector(`.sym[data-i="${i}"]`));
        await sleep(1200); units++; continue;
      }
      // Preguntas (opciones, cuadrícula o escribir)
      const t = tr.trial; if (!t) continue;
      if (t.options) {
        const btns = [...inner.querySelectorAll('.ans')]; if (!btns.length) continue;
        seen.add(inner);
        say(isSpeed ? '¡Rápido! Toca la respuesta correcta.' : 'Piensa con calma y toca la respuesta correcta.');
        await sleep(isSpeed ? 500 : 1500);
        await tap(btns.find(b => b.dataset.v === String(t.answer)));
        say('¡Correcto! Se marca en verde y pasa a la siguiente.');
        await sleep(isSpeed ? 500 : 1100); units++; continue;
      }
      if (t.grid) {
        seen.add(inner);
        say('Toca la casilla correcta.');
        await sleep(1000);
        await tap([...inner.querySelectorAll('.cell[data-v]')].find(c => c.dataset.v === String(t.answer)));
        await sleep(1100); units++; continue;
      }
      const inp = inner.querySelector('input'); const sub = inner.querySelector('[data-act="submit"]');
      if (inp && sub) {
        seen.add(inner);
        say('Escribe la respuesta y pulsa «Responder».');
        await sleep(1200);
        await type(inp, String(t.answer).replace('.', ',')); await tap(sub);
        await sleep(1200); units++; continue;
      }
    }
    if (!alive) return;
    try { kernel?.dispose?.(); } catch (e) { /* */ } kernel = null; timer?.stop();
    stage.innerHTML = '';
    hand.classList.remove('on');
    say('Así se juega. ¡Ahora te toca a ti!');
    endEl.innerHTML = `<div class="demo-end-card">${icon('check')}<div class="demo-end-title">¡Ahora te toca a ti!</div>
      <div class="small muted">En el ejercicio de verdad no hay mano que te ayude, pero puedes volver a ver este ejemplo cuando quieras.</div>
      <div class="row center mt"><button class="btn" data-demo="again">${icon('repeat')} Ver otra vez</button>${o.onStart ? `<button class="btn primary" data-demo="start">${icon('play')} ${esc(o.startLabel || 'Empezar')}</button>` : `<button class="btn primary" data-demo="close">Entendido</button>`}</div></div>`;
    endEl.hidden = false;
  }

  endEl.addEventListener('click', e => {
    const a = e.target.closest('[data-demo]')?.dataset.demo;
    if (a === 'again') { run++; alive = true; play(); }
    if (a === 'close') m.close();
    if (a === 'start') { m.close(); o.onStart(); }
  });
  play();
  return m;
}
