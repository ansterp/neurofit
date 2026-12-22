// Ejercicios de CREATIVIDAD (respuesta abierta, evaluación flexible).
import { lv, fresh } from './helpers.js';
import { ALT_USES, OPEN_PROBLEMS, WHAT_IFS, STORY_STARTS, IDEA_PAIRS } from '../content/puzzles.js';
import { PAIR_WORDS, MEMORY_WORDS } from '../content/words.js';
import { evaluateList, evaluateText } from '../engine/creative.js';
import { esc } from '../core/utils.js';

const listEval = (raw, built) => {
  const r = evaluateList(raw.open?.entries || [], built.evalOpts);
  return { ...r, accuracy: r.score, correct: r.valid, total: Math.max(r.valid, built.evalOpts.target), errors: 0 };
};

export default [
  {
    id: 'usos-alternativos', name: 'Usos alternativos', cat: 'creatividad', skills: ['creatividad'], family: 'pensamiento-divergente', format: 'lista abierta',
    desc: 'Propón tantos usos diferentes como puedas para un objeto cotidiano.',
    how: 'Escribe una idea por línea. Se valoran la cantidad, la originalidad frente a usos habituales, la variedad y el detalle. No hay respuestas incorrectas.',
    estMin: 3, speedWeight: 0, pausable: true, open: true,
    build(L, rng) {
      const [o] = fresh('altuses', ALT_USES, 1, rng);
      const target = lv(L, 6, 14);
      return { kernel: 'open', limitMs: lv(L, 180, 150) * 1000, targetMs: null, params: `objetivo orientativo: ${target} ideas`, contentIds: [o.id],
        evalOpts: { common: o.common, target }, aiTask: 'usos_alternativos',
        cfg: { mode: 'list', prompt: `¿Para qué más podrías usar <b>${esc(o.obj)}</b>? Piensa más allá de su uso habitual.` } };
    },
    evaluate: listEval
  },
  {
    id: 'asociacion-ideas', name: 'Asociación de ideas', cat: 'creatividad', skills: ['creatividad', 'flexibilidad'], family: 'asociacion-remota', format: 'lista abierta',
    desc: 'Encuentra conexiones entre dos conceptos aparentemente sin relación.',
    how: 'Escribe todas las conexiones que se te ocurran entre los dos conceptos (rasgos comunes, historias, metáforas, usos…).',
    estMin: 3, speedWeight: 0, pausable: true, open: true,
    build(L, rng) {
      const [p] = fresh('ideapairs', IDEA_PAIRS, 1, rng, x => x.join('-'));
      const target = lv(L, 4, 10);
      return { kernel: 'open', limitMs: 180000, params: `objetivo orientativo: ${target} conexiones`, contentIds: [p.join('-')],
        evalOpts: { common: [], target }, aiTask: 'asociacion_ideas',
        cfg: { mode: 'list', prompt: `¿Qué tienen en común o cómo se relacionan <b>${esc(p[0])}</b> y <b>${esc(p[1])}</b>?`, placeholder: 'Escribe una conexión y pulsa Intro' } };
    },
    evaluate: listEval
  },
  {
    id: 'continuar-historia', name: 'Continuar una historia', cat: 'creatividad', skills: ['creatividad', 'lenguaje'], family: 'narrativa', format: 'texto libre',
    desc: 'Continúa el comienzo de una historia incorporando varias palabras obligatorias.',
    how: 'Escribe una continuación coherente que incluya las palabras indicadas. Se valoran la extensión, el uso de las palabras, la riqueza léxica y la estructura.',
    estMin: 5, speedWeight: 0, pausable: true, open: true,
    build(L, rng) {
      const [s] = fresh('storystarts', STORY_STARTS, 1, rng);
      const nReq = lv(L, 2, 4);
      const required = rng.sample([...PAIR_WORDS, ...MEMORY_WORDS.slice(0, 80)], nReq);
      const target = lv(L, 60, 150);
      return { kernel: 'open', limitMs: lv(L, 300, 360) * 1000, params: `${nReq} palabras obligatorias · ≈${target} palabras`, contentIds: [s.id],
        evalOpts: { required, target }, aiTask: 'continuar_historia',
        cfg: { mode: 'text', prompt: `<i>«${esc(s.text)}»</i><br><span class="small muted">Continúa la historia.</span>`, requiredWords: required } };
    },
    evaluate(raw, built) {
      const r = evaluateText(raw.open?.text || '', built.evalOpts);
      return { ...r, accuracy: r.score, correct: r.items.filter(i => i.ok).length, total: r.items.length, errors: 0 };
    }
  },
  {
    id: 'problemas-abiertos', name: 'Problemas abiertos', cat: 'creatividad', skills: ['creatividad', 'problemas'], family: 'soluciones', format: 'lista abierta',
    desc: 'Genera soluciones distintas para un problema cotidiano sin respuesta única.',
    how: 'Propón tantas soluciones como puedas, de enfoques distintos: técnicas, sociales, económicas, organizativas…',
    estMin: 3.5, speedWeight: 0, pausable: true, open: true,
    build(L, rng) {
      const [p] = fresh('openproblems', OPEN_PROBLEMS, 1, rng);
      const target = lv(L, 5, 12);
      return { kernel: 'open', limitMs: 210000, params: `objetivo orientativo: ${target} soluciones`, contentIds: [p.id],
        evalOpts: { common: [], target }, aiTask: 'problema_abierto',
        cfg: { mode: 'list', prompt: esc(p.prompt), placeholder: 'Escribe una solución y pulsa Intro' } };
    },
    evaluate: listEval
  },
  {
    id: 'consecuencias', name: '¿Qué pasaría si…?', cat: 'creatividad', skills: ['creatividad', 'logica'], family: 'consecuencias', format: 'lista abierta',
    desc: 'Imagina las consecuencias de una situación hipotética.',
    how: 'Escribe consecuencias variadas: inmediatas y a largo plazo, personales y sociales, evidentes y sorprendentes.',
    estMin: 3, speedWeight: 0, pausable: true, open: true,
    build(L, rng) {
      const [w] = fresh('whatifs', WHAT_IFS, 1, rng);
      const target = lv(L, 5, 12);
      return { kernel: 'open', limitMs: 180000, params: `objetivo orientativo: ${target} consecuencias`, contentIds: [w.id],
        evalOpts: { common: [], target }, aiTask: 'consecuencias',
        cfg: { mode: 'list', prompt: esc(w.prompt), placeholder: 'Escribe una consecuencia y pulsa Intro' } };
    },
    evaluate: listEval
  }
];
