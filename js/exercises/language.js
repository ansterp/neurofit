// Ejercicios de LENGUAJE.
import { lv, band, fresh, mcq } from './helpers.js';
import { SYNONYMS, ANTONYMS, DEFINITIONS, ANALOGIES, near } from '../content/lexicon.js';
import { READINGS } from '../content/texts.js';
import { WORD_CATEGORIES, MISSPELLINGS } from '../content/words.js';
import { evaluateFluency } from '../engine/creative.js';
import { esc, normalize } from '../core/utils.js';

const inBand = (list, L) => { const b = band(L); return list.filter(x => x.d <= b && x.d >= b - 1); };

/** Distractores de la misma categoría gramatical y sin significado cercano a la respuesta. */
function lexDistractors(rng, entry, pool, n, extra = []) {
  const cands = rng.shuffle(pool.filter(x => x.pos === entry.pos && x.answer !== entry.answer && x.word !== entry.word
    && !near(x.answer, entry.answer) && !near(x.answer, entry.word)).map(x => x.answer));
  return [...new Set([...extra, ...cands])].slice(0, n);
}

function lexQuiz(pool, poolName, L, rng, makeQ) {
  const n = lv(L, 6, 8);
  const chosen = fresh(poolName, inBand(pool, L), n, rng);
  return chosen.map(e => makeQ(e));
}

/* --- Palabra intrusa: grupos de categorías claramente separadas --- */
const SUPER = {
  vivos: ['animales', 'profesiones'], comida: ['frutas', 'verduras'],
  objetos: ['herramientas', 'muebles', 'ropa', 'transportes', 'instrumentos'], lugares: ['naturaleza', 'paises'], otros: ['colores', 'deportes', 'cuerpo']
};
const RISKY = [['frutas', 'verduras'], ['herramientas', 'cocina'], ['muebles', 'cocina']];
const superOf = c => Object.keys(SUPER).find(k => SUPER[k].includes(c));

export default [
  {
    id: 'sinonimos', name: 'Sinónimos', cat: 'lenguaje', skills: ['lenguaje'], family: 'vocabulario', format: 'opción múltiple',
    desc: 'Elige la palabra de significado más parecido.',
    how: 'Selecciona la opción que mejor podría sustituir a la palabra en una frase. Teclas 1–4.',
    estMin: 2, speedWeight: 0.15, pausable: true,
    build(L, rng) {
      const trials = lexQuiz(SYNONYMS, 'syn', L, rng, e => mcq(rng, `<b>${esc(e.word)}</b>`, e.answer, lexDistractors(rng, e, SYNONYMS, 3), { qText: `Sinónimo de «${e.word}»`, pre: '<div class="phase">¿Qué palabra significa lo mismo?</div>', short: true, exp: `«${e.word}» y «${e.answer}» son sinónimos.` }));
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 7000, limitMs: trials.length * 20000, params: `${trials.length} palabras · banda ${band(L)}`, contentIds: trials.map(t => t.qText) };
    }
  },
  {
    id: 'antonimos', name: 'Antónimos', cat: 'lenguaje', skills: ['lenguaje', 'flexibilidad'], family: 'vocabulario', format: 'opción múltiple',
    desc: 'Elige la palabra de significado opuesto.',
    how: 'Cuidado: entre las opciones puede aparecer un sinónimo como trampa. Teclas 1–4.',
    estMin: 2, speedWeight: 0.15, pausable: true,
    build(L, rng) {
      const trials = lexQuiz(ANTONYMS, 'ant', L, rng, e => {
        const syn = SYNONYMS.find(s => s.word === e.word);
        return mcq(rng, `<b>${esc(e.word)}</b>`, e.answer, lexDistractors(rng, e, ANTONYMS, 3, syn ? [syn.answer] : []), { qText: `Antónimo de «${e.word}»`, pre: '<div class="phase">¿Qué palabra significa lo contrario?</div>', short: true, exp: `Lo contrario de «${e.word}» es «${e.answer}».` });
      });
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 7000, limitMs: trials.length * 20000, params: `${trials.length} palabras · banda ${band(L)}` };
    }
  },
  {
    id: 'definiciones', name: 'Definiciones', cat: 'lenguaje', skills: ['lenguaje', 'memoria_largo'], family: 'vocabulario', format: 'opción múltiple',
    desc: 'Encuentra la palabra que corresponde a una definición.',
    how: 'Lee la definición y elige la palabra que describe. Teclas 1–4.',
    estMin: 2, speedWeight: 0.1, pausable: true,
    build(L, rng) {
      const n = lv(L, 6, 8); const chosen = fresh('defs', inBand(DEFINITIONS, L), n, rng);
      const trials = chosen.map(e => {
        const dis = rng.shuffle(DEFINITIONS.filter(x => x.pos === e.pos && x.word !== e.word && !near(x.word, e.word)).map(x => x.word)).slice(0, 3);
        return mcq(rng, `«${esc(e.answer)}»`, e.word, dis, { qClass: 'left', qText: e.answer, pre: '<div class="phase">¿Qué palabra corresponde a esta definición?</div>', short: true });
      });
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 9000, limitMs: trials.length * 25000, params: `${trials.length} definiciones`, contentIds: chosen.map(c => c.id) };
    }
  },
  {
    id: 'analogias', name: 'Analogías verbales', cat: 'lenguaje', skills: ['lenguaje', 'logica'], family: 'analogias', format: 'opción múltiple',
    desc: 'Descubre la relación entre dos palabras y aplícala a una tercera.',
    how: '«A es a B como C es a…». Identifica primero la relación entre A y B. Teclas 1–4.',
    estMin: 2.5, speedWeight: 0.1, pausable: true,
    build(L, rng) {
      const b = band(L); const pool = ANALOGIES.map((a, i) => ({ id: `an${i}`, a })).filter(x => x.a[6] <= b && x.a[6] >= b - 1);
      const chosen = fresh('analog', pool, lv(L, 5, 7), rng);
      const trials = chosen.map(({ a: [A, B, C, ans, dis, exp] }) => mcq(rng, `<b>${esc(A)}</b> es a <b>${esc(B)}</b> como <b>${esc(C)}</b> es a…`, ans, dis, { qText: `${A} : ${B} :: ${C} : ?`, short: true, exp }));
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 12000, limitMs: trials.length * 30000, params: `${trials.length} analogías`, contentIds: chosen.map(c => c.id) };
    }
  },
  {
    id: 'comprension-lectora', name: 'Comprensión lectora', cat: 'lenguaje', skills: ['lenguaje', 'logica'], family: 'comprension', format: 'texto + preguntas',
    desc: 'Lee un texto breve y responde preguntas de idea principal, vocabulario e inferencia.',
    how: 'El texto permanece visible. Se valora la comprensión, no la memoria: puedes releerlo.',
    estMin: 4, speedWeight: 0.05, pausable: true,
    build(L, rng) {
      const [r] = fresh('readings', inBand(READINGS, L).length ? inBand(READINGS, L) : READINGS, 1, rng);
      const pre = `<div class="text-block"><div class="small muted" style="margin-bottom:6px"><b>${esc(r.title)}</b></div>${esc(r.text)}</div>`;
      const trials = r.questions.map(q => mcq(rng, q.q, q.options[0], q.options.slice(1), { pre, qClass: 'left', exp: q.exp || '' }));
      return { kernel: 'quiz', cfg: { trials }, targetMs: 60000 + trials.length * 20000, limitMs: null, params: `«${r.title}»`, contentIds: [r.id] };
    }
  },
  {
    id: 'anagramas', name: 'Anagramas', cat: 'lenguaje', skills: ['lenguaje', 'problemas'], family: 'manipulacion-letras', format: 'respuesta escrita',
    desc: 'Reordena las letras para formar una palabra de la categoría indicada.',
    how: 'Escribe la palabra y pulsa Intro. Las tildes no importan. Si no la ves, pulsa «No lo sé».',
    estMin: 3, speedWeight: 0.15, pausable: true,
    build(L, rng) {
      const minL = lv(L, 4, 7), maxL = lv(L, 5, 10);
      const cats = ['animales', 'frutas', 'verduras', 'herramientas', 'muebles', 'ropa', 'transportes', 'instrumentos', 'cuerpo', 'naturaleza', 'cocina'];
      const pool = cats.flatMap(c => WORD_CATEGORIES[c].words.filter(w => !w.includes(' ') && w.length >= minL && w.length <= maxL).map(w => ({ id: w, w, c })));
      const chosen = fresh('anagrams', pool, 6, rng);
      const trials = chosen.map(({ w, c }) => {
        const letters = normalize(w).toUpperCase().split(''); let mix;
        let k = 0; do { mix = rng.shuffle(letters).join(''); k++; } while (mix === letters.join('') && k < 10);
        return { pre: `<div class="center"><span class="chip">${esc(WORD_CATEGORIES[c].label)}</span></div>`, q: mix.split('').join(' '), qText: `${mix} (${WORD_CATEGORIES[c].label})`, qClass: 'big', input: 'text', exact: true, answer: w, placeholder: 'La palabra' };
      });
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 15000, limitMs: trials.length * 40000, params: `${minL}–${maxL} letras`, contentIds: chosen.map(c => c.id) };
    }
  },
  {
    id: 'palabra-intrusa', name: 'Palabra intrusa', cat: 'lenguaje', skills: ['lenguaje', 'logica'], family: 'categorizacion', format: 'opción múltiple',
    desc: 'Encuentra la palabra que no pertenece al grupo.',
    how: 'Cuatro palabras comparten categoría y una no. Teclas 1–5.',
    estMin: 2, speedWeight: 0.25, pausable: true,
    build(L, rng) {
      const cats = Object.keys(WORD_CATEGORIES).filter(c => c !== 'cocina');
      const near_ = L >= 5;
      const trials = Array.from({ length: 8 }, () => {
        const main = rng.pick(cats);
        const others = cats.filter(c => c !== main && !RISKY.some(p => p.includes(c) && p.includes(main)) && (near_ ? superOf(c) === superOf(main) || rng.chance(0.3) : superOf(c) !== superOf(main)));
        const intr = rng.pick(others.length ? others : cats.filter(c => c !== main && superOf(c) !== superOf(main)));
        const four = rng.sample(WORD_CATEGORIES[main].words, 4);
        const odd = rng.pick(WORD_CATEGORIES[intr].words.filter(w => !WORD_CATEGORIES[main].words.includes(w)));
        return mcq(rng, '¿Cuál no pertenece al grupo?', odd, four, { cols: 'three', exp: `Las demás son ${WORD_CATEGORIES[main].plural}; «${odd}» es ${WORD_CATEGORIES[intr].label}.`, qText: `${[...four, odd].join(', ')}` });
      });
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 6000, limitMs: trials.length * 15000, params: near_ ? 'categorías próximas' : 'categorías lejanas' };
    }
  },
  {
    id: 'fluidez-verbal', name: 'Fluidez verbal', cat: 'lenguaje', skills: ['lenguaje', 'velocidad', 'memoria_largo'], family: 'fluidez', format: 'lista abierta',
    desc: 'Escribe tantas palabras como puedas que empiecen por una letra.',
    how: 'Una palabra por entrada (sin nombres propios ni palabras de la misma familia). Pulsa Intro tras cada una.',
    estMin: 1.5, speedWeight: 0, pausable: false, open: true, timed: true,
    build(L, rng) {
      const letter = rng.pick(L < 5 ? ['P', 'M', 'C', 'S', 'T', 'A', 'R', 'L'] : ['F', 'B', 'N', 'G', 'V', 'E', 'D', 'J']);
      const target = lv(L, 10, 18);
      return { kernel: 'open', limitMs: 75000, params: `letra ${letter} · objetivo ${target}`, contentIds: [letter], evalOpts: { letter, target }, aiTask: 'fluidez_verbal',
        cfg: { mode: 'list', prompt: `Palabras que empiecen por <b style="font-size:1.4em">${letter}</b>`, placeholder: `Palabra con ${letter} y pulsa Intro` } };
    },
    evaluate(raw, built) {
      const r = evaluateFluency(raw.open?.entries || [], built.evalOpts.letter, built.evalOpts.target);
      const wrong = r.items.filter(i => i.ok === false).length;
      return { ...r, accuracy: r.score, correct: r.valid, total: Math.max(r.valid + wrong, built.evalOpts.target), errors: wrong };
    }
  },
  {
    id: 'ortografia', name: 'Ortografía', cat: 'lenguaje', skills: ['lenguaje', 'atencion'], family: 'ortografia', format: 'opción múltiple',
    desc: 'Detecta la palabra mal escrita o elige la forma correcta.',
    how: 'Lee cada opción con atención: los errores son sutiles (b/v, g/j, h, tildes…).',
    estMin: 2, speedWeight: 0.2, pausable: true,
    build(L, rng) {
      const chosen = fresh('spell', MISSPELLINGS.map(([c, w]) => ({ id: c, c, w })), 8, rng);
      const trials = chosen.map(({ c, w }, i) => {
        if (i % 2 === 0) {
          const others = rng.sample(MISSPELLINGS.filter(([x]) => x !== c), 3).map(([x]) => x);
          return mcq(rng, '¿Qué palabra está mal escrita?', w, others, { short: true, exp: `Se escribe «${c}».` });
        }
        return mcq(rng, '¿Cuál es la forma correcta?', c, [w], { exp: `La forma correcta es «${c}».` });
      });
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 5000, limitMs: trials.length * 15000, params: `${trials.length} ítems`, contentIds: chosen.map(c => c.id) };
    }
  }
];
