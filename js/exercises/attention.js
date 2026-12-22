// Ejercicios de ATENCIÓN Y CONCENTRACIÓN.
import { lv, mcq, COLORS, fresh } from './helpers.js';
import { MISSPELLINGS } from '../content/words.js';
import { esc } from '../core/utils.js';

const SEARCH_SETS = [
  { t: '🍎', d: ['🍅', '🍒', '🍓'], min: 0 }, { t: '🐟', d: ['🐠', '🐡', '🐬'], min: 0 }, { t: '⭐', d: ['🌟', '✨', '💫'], min: 1 },
  { t: 'q', d: ['p', 'b', 'd', 'g'], min: 3 }, { t: 'E', d: ['F', 'B', 'P', 'R'], min: 3 }, { t: '7', d: ['1', 'T', '4'], min: 3 },
  { t: '◐', d: ['◑', '◒', '◓'], min: 5 }, { t: '⊕', d: ['⊗', '⊖', '⊘'], min: 5 }, { t: 'm', d: ['n', 'rn', 'w'], min: 4 },
  { t: '6', d: ['9', '8', '0', '5'], min: 4 }, { t: '↗', d: ['↖', '↘', '↙'], min: 6 }, { t: 'ü', d: ['u', 'ú', 'ù'], min: 6 }
];
const DIFF_SETS = [
  ['🌳', '🌲', '🌴', '🌵', '🍀', '🌻', '🌷', '🍄'], ['🚗', '🚕', '🚙', '🚌', '🚑', '🚒', '🚓', '🚜'],
  ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'], ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓'],
  ['●', '○', '◐', '◑', '◒', '◓', '◉', '◎'], ['▲', '△', '▶', '▷', '▼', '▽', '◀', '◁']
];

export default [
  {
    id: 'buscar-simbolo', name: 'Búsqueda de símbolos', cat: 'atencion', skills: ['atencion'], family: 'busqueda-visual', format: 'búsqueda',
    desc: 'Encuentra todos los símbolos objetivo entre distractores parecidos.',
    how: 'Toca cada aparición del símbolo indicado. Los toques erróneos restan. Cuando no encuentres más, pulsa «No encuentro más».',
    estMin: 2, speedWeight: 0.3, pausable: false,
    build(L, rng) {
      const cols = lv(L, 6, 10); const rows = Math.max(4, cols - 1);
      const sets = SEARCH_SETS.filter(s => s.min <= L);
      const rounds = Array.from({ length: 3 }, () => {
        const S = rng.pick(sets); const nT = rng.int(3, lv(L, 4, 8)); const N = cols * rows;
        const targets = rng.sample([...Array(N).keys()], nT);
        const cells = Array.from({ length: N }, (_, i) => targets.includes(i) ? S.t : rng.pick(S.d));
        return { cols, cells, targets, label: `Encuentra todos los <b style="font-size:24px">${esc(S.t)}</b>` };
      });
      return { kernel: 'search', cfg: { rounds }, limitMs: lv(L, 150, 110) * 1000, targetMs: lv(L, 75, 55) * 1000, params: `${cols}×${rows}` };
    }
  },
  {
    id: 'encontrar-diferencias', name: 'Encontrar diferencias', cat: 'atencion', skills: ['atencion'], family: 'comparacion-visual', format: 'diferencias',
    desc: 'Compara dos cuadrículas y localiza los cambios.',
    how: 'La cuadrícula de la derecha tiene algunos cambios. Tócalos en la copia.',
    estMin: 2.5, speedWeight: 0.3, pausable: false,
    build(L, rng) {
      const cols = lv(L, 4, 7);
      const rounds = Array.from({ length: 3 }, () => {
        const set = rng.pick(DIFF_SETS); const N = cols * cols; const nd = lv(L, 2, 6);
        const left = Array.from({ length: N }, () => rng.pick(set));
        const targets = rng.sample([...Array(N).keys()], nd);
        const right = left.map((c, i) => targets.includes(i) ? rng.pick(set.filter(x => x !== c)) : c);
        return { cols, left, cells: right, targets, mode: 'diff', label: 'Encuentra las diferencias' };
      });
      return { kernel: 'search', cfg: { rounds }, limitMs: lv(L, 180, 120) * 1000, targetMs: lv(L, 90, 70) * 1000, params: `${cols}×${cols}, ${lv(L, 2, 6)} diferencias` };
    }
  },
  {
    id: 'detectar-errores', name: 'Detectar errores', cat: 'atencion', skills: ['atencion', 'lenguaje'], family: 'deteccion-errores', format: 'error oculto',
    desc: 'Localiza el elemento erróneo en series numéricas y listas de palabras.',
    how: 'En cada ensayo hay exactamente un error: un número que rompe la serie o una palabra mal escrita. Tócalo.',
    estMin: 2.5, speedWeight: 0.25, pausable: true,
    build(L, rng) {
      const words = fresh('misspell', MISSPELLINGS, 8, rng, x => x[0]);
      const trials = Array.from({ length: 8 }, (_, i) => {
        if (i % 2 === 0) {
          const len = lv(L, 5, 8); const a = rng.int(1, 30), d = rng.int(2, 3 + Math.round(L));
          const seq = Array.from({ length: len }, (_, k) => a + k * d); const pos = rng.int(1, len - 1);
          const wrong = seq[pos] + rng.pick((L >= 6 ? [-1, 1] : [-2, 2, 3, -3]).filter(o => o % d !== 0)); const shown = [...seq]; shown[pos] = wrong;
          return mcq(rng, '¿Qué número rompe la serie?', String(wrong), shown.filter((_, k) => k !== pos).slice(0, 3).map(String), { pre: `<div class="prompt big">${shown.join('  ')}</div>`, exp: `La serie suma ${d}: debería ser ${seq[pos]}.`, cols: 'four', short: true });
        }
        const [correct, bad] = words[i] || words[0];
        const others = rng.sample(MISSPELLINGS.filter(w => w[0] !== correct), 3).map(w => w[0]);
        return mcq(rng, '¿Qué palabra está mal escrita?', bad, others, { exp: `Se escribe «${correct}».` });
      });
      return { kernel: 'quiz', cfg: { trials }, limitMs: lv(L, 150, 100) * 1000, targetMs: lv(L, 90, 60) * 1000, params: '8 ensayos' };
    }
  },
  {
    id: 'stroop', name: 'Colores y palabras', cat: 'atencion', skills: ['atencion', 'flexibilidad'], family: 'interferencia', format: 'interferencia',
    desc: 'Indica el color de la tinta, ignorando lo que dice la palabra.',
    how: 'Aparece el nombre de un color escrito en otro color. Responde el color de la TINTA, no la palabra. Teclas 1–4.',
    estMin: 1.5, speedWeight: 0.4, pausable: false, timed: true,
    build(L, rng, ctx) {
      const cols = COLORS.slice(0, 4); const pCong = lv(L, 0.5, 0.15, false);
      return { kernel: 'speed', limitMs: 60000, params: `${Math.round((1 - pCong) * 100)} % incongruentes`,
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 38, 32), next: (i, r) => {
          const word = r.pick(cols); const ink = r.chance(pCong) ? word : r.pick(cols.filter(c => c !== word));
          return { q: `<span style="color:${ink.css};letter-spacing:.06em">${word.name}</span>`, qText: `${word.name} en ${ink.name.toLowerCase()}`, options: cols.map(c => c.name), answer: ink.name, cols: 'four', short: true, meta: { congruent: ink === word } };
        } } };
    }
  },
  {
    id: 'vigilancia', name: 'Vigilancia sostenida', cat: 'atencion', skills: ['atencion'], family: 'atencion-sostenida', format: 'flujo continuo',
    desc: 'Mantén la atención durante un flujo de letras y responde solo a la combinación objetivo.',
    how: 'Pulsa «Ahora» (o espacio) solo cuando aparezca una X justo después de una A. Ignora cualquier otra combinación.',
    estMin: 2, speedWeight: 0, pausable: false,
    build(L, rng) {
      const n = lv(L, 40, 64); const letters = 'BCDEFGHKLMNPRSTUVZ'.split('');
      const seq = [];
      for (let i = 0; i < n; i++) {
        const prev = seq[i - 1];
        if (prev === 'A') seq.push(rng.chance(0.6) ? 'X' : rng.pick(letters));
        else if (rng.chance(0.18)) seq.push('A');
        else if (rng.chance(0.08)) seq.push('X'); // señuelo: X sin A previa
        else seq.push(rng.pick(letters));
      }
      const interval = lv(L, 1500, 950);
      return { kernel: 'stream', targetMs: n * interval, params: `${n} letras, ${interval} ms`,
        cfg: { hint: 'Responde solo a la secuencia A → X', intervalMs: interval, showMs: lv(L, 800, 450), respondLabel: 'Ahora',
          stimuli: seq.map((c, i) => ({ html: c, target: c === 'X' && seq[i - 1] === 'A' })) } };
    }
  },
  {
    id: 'flancos', name: 'Flechas y distractores', cat: 'atencion', skills: ['atencion'], family: 'atencion-selectiva', format: 'interferencia',
    desc: 'Indica la dirección de la flecha central ignorando las que la rodean.',
    how: 'Responde hacia dónde apunta la flecha del CENTRO. Teclas ← y → (o F y J).',
    estMin: 1.5, speedWeight: 0.4, pausable: false, timed: true,
    build(L, rng, ctx) {
      const side = lv(L, 2, 4); const pInc = lv(L, 0.3, 0.6, false);
      return { kernel: 'speed', limitMs: 60000, params: `${side * 2} distractores`,
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 44, 38), errorPenaltyMs: 500, next: (i, r) => {
          const c = r.pick(['←', '→']); const inc = r.chance(pInc); const f = inc ? (c === '←' ? '→' : '←') : c;
          const flank = L >= 7 && r.chance(0.2) ? '—' : f;
          return { q: `<span style="letter-spacing:.15em">${flank.repeat(side)}${c}${flank.repeat(side)}</span>`, qText: `${flank.repeat(side)}${c}${flank.repeat(side)}`, options: ['←', '→'], answer: c, optionClass: 'big', keys: { arrowleft: '←', arrowright: '→', f: '←', j: '→' }, meta: { congruent: !inc } };
        } } };
    }
  },
  {
    id: 'contar-simbolos', name: 'Contar objetivos', cat: 'atencion', skills: ['atencion'], family: 'conteo-visual', format: 'conteo',
    desc: 'Cuenta cuántas veces aparece un símbolo entre distractores similares.',
    how: 'Cuenta las apariciones del símbolo indicado y escribe el número antes de que se agote el tiempo de cada ensayo.',
    estMin: 2.5, speedWeight: 0.2, pausable: false,
    build(L, rng) {
      const cols = lv(L, 5, 9); const rows = cols - 1;
      const sets = SEARCH_SETS.filter(s => s.min <= L);
      const trials = Array.from({ length: 5 }, () => {
        const S = rng.pick(sets); const N = cols * rows; const nT = rng.int(Math.round(N * 0.12), Math.round(N * 0.3));
        const tg = new Set(rng.sample([...Array(N).keys()], nT));
        const grid = `<div class="sym-grid" style="grid-template-columns:repeat(${cols},1fr);max-width:${cols * 44}px">${Array.from({ length: N }, (_, i) => `<div class="sym" style="cursor:default">${esc(tg.has(i) ? S.t : rng.pick(S.d))}</div>`).join('')}</div>`;
        return { pre: grid, q: `¿Cuántos <b style="font-size:24px">${esc(S.t)}</b> hay?`, qText: `Contar ${S.t}`, input: 'number', answer: nT, allowSkip: false };
      });
      return { kernel: 'quiz', cfg: { trials, perTrialMs: lv(L, 30000, 18000) }, targetMs: 5 * lv(L, 20000, 13000), params: `${cols}×${rows}` };
    }
  }
];
