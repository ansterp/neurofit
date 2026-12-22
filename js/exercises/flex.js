// Ejercicios de FLEXIBILIDAD COGNITIVA.
import { lv, COLORS } from './helpers.js';
import { WORD_CATEGORIES } from '../content/words.js';
import { esc, makeRng } from '../core/utils.js';

const REF = [
  { s: '▲', c: 0, n: 1 }, { s: '★', c: 2, n: 2 }, { s: '✚', c: 3, n: 3 }, { s: '●', c: 1, n: 4 }
];
const CARD_COLORS = [COLORS[0], COLORS[1], COLORS[2], COLORS[3]];
const RULES = ['color', 'forma', 'número'];
const card = o => `<div style="display:inline-grid;place-content:center;min-width:72px;min-height:64px;padding:6px;border:1.5px solid var(--border-strong);border-radius:12px;background:var(--surface);color:${CARD_COLORS[o.c].css};font-size:20px;line-height:1.1">${Array(o.n).fill(o.s).join(' ')}</div>`;

export default [
  {
    id: 'cambio-tareas', name: 'Cambio de tarea', cat: 'flexibilidad', skills: ['flexibilidad'], family: 'alternancia', format: 'alternancia',
    desc: 'Alterna entre dos reglas de clasificación según la señal que aparece.',
    how: 'Si la señal es «PAR / IMPAR», clasifica el número por su paridad. Si es «MAYOR / MENOR», compáralo con 5. Teclas F (izquierda) y J (derecha).',
    estMin: 1.5, speedWeight: 0.4, pausable: false, timed: true,
    build(L, rng, ctx) {
      const pSwitch = lv(L, 0.25, 0.6, false); let rule = 0;
      return { kernel: 'speed', limitMs: 60000, params: `${Math.round(pSwitch * 100)} % de cambios`,
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 32, 28), next: (i, r) => {
          const sw = i > 0 && r.chance(pSwitch); if (sw) rule = 1 - rule;
          const n = r.pick([1, 2, 3, 4, 6, 7, 8, 9]);
          const opts = rule === 0 ? ['Par', 'Impar'] : ['Menor que 5', 'Mayor que 5'];
          const ans = rule === 0 ? (n % 2 ? 'Impar' : 'Par') : (n < 5 ? 'Menor que 5' : 'Mayor que 5');
          return { pre: `<div class="center"><span class="chip ${rule === 0 ? 'accent' : 'warn'}" style="font-size:14px">${rule === 0 ? 'PAR / IMPAR' : 'MAYOR / MENOR QUE 5'}</span></div>`, q: String(n), qClass: 'huge', options: opts, answer: ans, keys: { f: opts[0], j: opts[1] }, meta: { switch: sw } };
        } } };
    }
  },
  {
    id: 'reglas-cambiantes', name: 'Clasificación con reglas ocultas', cat: 'flexibilidad', skills: ['flexibilidad', 'logica'], family: 'cambio-de-regla', format: 'regla oculta',
    desc: 'Clasifica cartas según una regla que debes descubrir y que cambia sin aviso.',
    how: 'Asocia cada carta con una de las cuatro de referencia: por color, forma o número. Nadie te dice la regla: deduce si aciertas por la respuesta. Tras varios aciertos seguidos, la regla cambia.',
    estMin: 3, speedWeight: 0.1, pausable: true,
    build(L, rng, ctx) {
      const count = lv(L, 20, 30); const k = lv(L, 6, 4);
      const order = rng.shuffle([0, 1, 2]);
      const ruleAt = items => { let ri = 0, streak = 0; for (const it of items) { if (it.ok) { streak++; if (streak >= k) { ri++; streak = 0; } } else streak = 0; } return order[ri % 3]; };
      return { kernel: 'quiz', limitMs: null, targetMs: count * 4500, params: `cambio cada ${k} aciertos`,
        cfg: { count, okDelay: 600, badDelay: 900, next: (i, items) => {
          const r = makeRng(ctx.seed * 17 + i);
          let o; do { o = { s: r.pick(REF).s, c: r.int(0, 3), n: r.int(1, 4) }; } while (REF.some(x => x.s === o.s && x.c === o.c && x.n === o.n));
          const rule = ruleAt(items);
          const idx = REF.findIndex(x => rule === 0 ? x.c === o.c : rule === 1 ? x.s === o.s : x.n === o.n);
          return { pre: `<div class="center">${card(o)}</div>`, q: '¿Con qué carta va?', qText: `${o.n} ${o.s} ${CARD_COLORS[o.c].name.toLowerCase()}`,
            options: ['0', '1', '2', '3'], optionHtml: j => card(REF[Number(j)]), answer: String(idx), cols: 'four', short: true, forceFeedback: true,
            displayAnswer: j => `carta ${Number(j) + 1}`, exp: `Regla vigente: ${RULES[rule]}.` };
        } } };
    }
  },
  {
    id: 'stroop-alterno', name: 'Palabra o color', cat: 'flexibilidad', skills: ['flexibilidad', 'atencion'], family: 'interferencia-alterna', format: 'alternancia con interferencia',
    desc: 'Alterna entre responder lo que dice la palabra y el color en que está escrita.',
    how: 'Si la señal dice «PALABRA», responde lo que pone. Si dice «TINTA», responde el color en que está escrita. Teclas 1–4.',
    estMin: 1.5, speedWeight: 0.4, pausable: false, timed: true,
    build(L, rng, ctx) {
      const cols = COLORS.slice(0, 4); const pSwitch = lv(L, 0.3, 0.55, false); let mode = 1;
      return { kernel: 'speed', limitMs: 60000, params: `${Math.round(pSwitch * 100)} % de cambios`,
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 28, 24), next: (i, r) => {
          if (i > 0 && r.chance(pSwitch)) mode = 1 - mode;
          const word = r.pick(cols); const ink = r.chance(0.25) ? word : r.pick(cols.filter(c => c !== word));
          const ans = mode === 0 ? word.name : ink.name;
          return { pre: `<div class="center"><span class="chip ${mode === 0 ? 'accent' : 'warn'}" style="font-size:14px">${mode === 0 ? 'PALABRA' : 'TINTA'}</span></div>`, q: `<span style="color:${ink.css}">${word.name}</span>`, qText: `${word.name} en ${ink.name.toLowerCase()} (${mode === 0 ? 'palabra' : 'tinta'})`, options: cols.map(c => c.name), answer: ans, cols: 'four', short: true };
        } } };
    }
  },
  {
    id: 'clasificacion-alterna', name: 'Clasificación alterna', cat: 'flexibilidad', skills: ['flexibilidad', 'lenguaje'], family: 'alternancia-semantica', format: 'alternancia',
    desc: 'Clasifica palabras alternando entre su significado y su forma.',
    how: 'Con «¿SER VIVO?» decide si la palabra nombra un ser vivo. Con «¿MÁS DE 5 LETRAS?» cuenta sus letras. Teclas F (Sí) y J (No).',
    estMin: 1.5, speedWeight: 0.4, pausable: false, timed: true,
    build(L, rng, ctx) {
      const alive = [...WORD_CATEGORIES.animales.words, ...WORD_CATEGORIES.profesiones.words];
      const notAlive = [...WORD_CATEGORIES.herramientas.words, ...WORD_CATEGORIES.muebles.words, ...WORD_CATEGORIES.ropa.words, ...WORD_CATEGORIES.cocina.words].filter(w => !w.includes(' '));
      const pSwitch = lv(L, 0.3, 0.6, false); let mode = 0;
      return { kernel: 'speed', limitMs: 60000, params: `${Math.round(pSwitch * 100)} % de cambios`,
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 30, 26), next: (i, r) => {
          if (i > 0 && r.chance(pSwitch)) mode = 1 - mode;
          const w = r.chance(0.5) ? r.pick(alive) : r.pick(notAlive);
          const yes = mode === 0 ? alive.includes(w) : [...w.normalize('NFC')].length > 5;
          return { pre: `<div class="center"><span class="chip ${mode === 0 ? 'accent' : 'warn'}" style="font-size:14px">${mode === 0 ? '¿SER VIVO?' : '¿MÁS DE 5 LETRAS?'}</span></div>`, q: esc(w), qText: `${w} (${mode === 0 ? 'ser vivo' : 'más de 5 letras'})`, options: ['Sí', 'No'], answer: yes ? 'Sí' : 'No', keys: { f: 'Sí', j: 'No' } };
        } } };
    }
  }
];
