// Ejercicios de MEMORIA (corto plazo, largo plazo y memoria de trabajo).
import { lv, band, fresh, mcq } from './helpers.js';
import { MEMORY_WORDS, WORD_CATEGORIES, EMOJI_ITEMS, PAIR_WORDS } from '../content/words.js';
import { STORIES } from '../content/texts.js';
import { esc, makeRng } from '../core/utils.js';
import * as bank from '../engine/memorybank.js';

const cloud = words => `<div class="word-cloud">${words.map(w => `<span class="w">${esc(w)}</span>`).join('')}</div>`;
const gridHtml = (cols, rows, fill) => `<div class="cell-grid" style="grid-template-columns:repeat(${cols},1fr)">${Array.from({ length: cols * rows }, (_, i) => { const f = fill(i); return `<div class="cell static ${f === true ? 'lit' : ''}">${typeof f === 'string' ? f : ''}</div>`; }).join('')}</div>`;
const catOf = w => Object.keys(WORD_CATEGORIES).find(k => WORD_CATEGORIES[k].words.includes(w));
const roundRng = (ctx, i) => makeRng((ctx.seed || 1) * 31 + i * 7919);

/** Longitud adaptativa dentro del ejercicio: sube tras acierto, baja tras fallo. */
function spanLength(start, history, min = 2, max = 12) {
  let len = start;
  for (const h of history) len = h.ok ? Math.min(max, len + 1) : Math.max(min, len - 1);
  return len;
}

function digitSeq(rng, n) {
  const out = []; while (out.length < n) { const d = rng.int(0, 9); if (d !== out[out.length - 1]) out.push(d); } return out;
}

export default [
  {
    id: 'lista-palabras', name: 'Lista de palabras', cat: 'memoria', skills: ['memoria_corto'], family: 'recuerdo-verbal', format: 'recuerdo libre',
    desc: 'Memoriza una lista de palabras y escríbelas después en cualquier orden.',
    how: 'Lee las palabras con atención. Cuando desaparezcan, escribe todas las que recuerdes. Se aceptan pequeñas erratas y plurales.',
    estMin: 2.5, speedWeight: 0.1, pausable: false,
    build(L, rng) {
      const n = lv(L, 5, 14); const words = fresh('memwords', MEMORY_WORDS, n, rng);
      const studyMs = n * lv(L, 2600, 1500);
      return { kernel: 'memorize', cfg: { rounds: [{ study: { html: cloud(words), ms: studyMs }, recall: { type: 'list', targets: words } }] }, targetMs: studyMs + n * 4500, params: `${n} palabras` };
    }
  },
  {
    id: 'reconocer-palabras', name: 'Reconocimiento de palabras', cat: 'memoria', skills: ['memoria_corto'], family: 'reconocimiento-verbal', format: 'reconocimiento',
    desc: 'Estudia una lista y, después, distingue las palabras que aparecieron entre otras nuevas.',
    how: 'Memoriza la lista. Después verás más palabras: marca solo las que estaban. Las marcas erróneas restan.',
    estMin: 2, speedWeight: 0.1, pausable: false,
    build(L, rng) {
      const n = lv(L, 6, 16); const words = fresh('memwords', MEMORY_WORDS, n, rng);
      let lurePool = MEMORY_WORDS.filter(w => !words.includes(w));
      if (L >= 5) { // señuelos de la misma categoría: más difícil
        const cats = new Set(words.map(catOf));
        const same = lurePool.filter(w => cats.has(catOf(w)));
        if (same.length >= n) lurePool = same;
      }
      const lures = rng.sample(lurePool, n);
      const studyMs = n * lv(L, 2200, 1300);
      return { kernel: 'memorize', cfg: { rounds: [{ study: { html: cloud(words), ms: studyMs }, recall: { type: 'pick', targets: words, options: rng.shuffle([...words, ...lures]) } }] }, targetMs: studyMs + n * 2500, params: `${n} palabras + ${n} señuelos` };
    }
  },
  {
    id: 'span-digitos', name: 'Secuencias numéricas', cat: 'memoria', skills: ['memoria_corto'], family: 'span', format: 'secuencia directa',
    desc: 'Recuerda series de dígitos que aparecen uno a uno. La longitud se ajusta a tu rendimiento.',
    how: 'Verás dígitos de uno en uno. Al terminar, escríbelos en el mismo orden. Si aciertas, la siguiente serie será más larga.',
    estMin: 2, speedWeight: 0.05, pausable: false,
    build(L, rng, ctx) {
      const start = lv(L, 3, 8); const showMs = lv(L, 1000, 650);
      return {
        kernel: 'memorize', targetMs: 5 * ((start + 1) * (showMs + 250) + 6000), params: `desde ${start} dígitos`,
        cfg: { rounds: { count: 5, make(i, hist) {
          const len = spanLength(start, hist, 2, 14); const d = digitSeq(roundRng(ctx, i), len);
          return { size: len, study: { seq: { items: d.map(x => `<div class="prompt huge">${x}</div>`), showMs, gapMs: 250 } },
            recall: { type: 'sequence', answer: d.join(''), numeric: true, prompt: 'Escribe los dígitos en el mismo orden.', label: `Serie de ${len} dígitos` } };
        } } }
      };
    }
  },
  {
    id: 'span-inverso', name: 'Dígitos en orden inverso', cat: 'memoria', skills: ['memoria_trabajo'], family: 'span-inverso', format: 'secuencia inversa',
    desc: 'Retén una serie de dígitos y escríbela al revés: exige manipular la información, no solo guardarla.',
    how: 'Verás dígitos de uno en uno. Escríbelos empezando por el último.',
    estMin: 2, speedWeight: 0.05, pausable: false,
    build(L, rng, ctx) {
      const start = lv(L, 2, 7); const showMs = lv(L, 1000, 700);
      return {
        kernel: 'memorize', targetMs: 5 * ((start + 1) * (showMs + 250) + 8000), params: `desde ${start} dígitos`,
        cfg: { rounds: { count: 5, make(i, hist) {
          const len = spanLength(start, hist, 2, 12); const d = digitSeq(roundRng(ctx, i), len);
          return { size: len, study: { seq: { items: d.map(x => `<div class="prompt huge">${x}</div>`), showMs, gapMs: 250 } },
            recall: { type: 'sequence', answer: [...d].reverse().join(''), numeric: true, prompt: 'Escribe los dígitos en orden <b>inverso</b>.', label: `Serie inversa de ${len}`, exp: `Presentada: ${d.join(' ')}` } };
        } } }
      };
    }
  },
  {
    id: 'patrones-visuales', name: 'Patrones visuales', cat: 'memoria', skills: ['memoria_corto'], family: 'patron-visual', format: 'cuadrícula',
    desc: 'Memoriza qué casillas se iluminan y reprodúcelas.',
    how: 'Observa la cuadrícula. Cuando se apague, toca las casillas que estaban iluminadas y pulsa «Comprobar».',
    estMin: 2, speedWeight: 0.1, pausable: false,
    build(L, rng, ctx) {
      const cols = lv(L, 3, 6); const base = lv(L, 3, 11);
      return {
        kernel: 'memorize', targetMs: 4 * 9000, params: `${cols}×${cols}, ${base}+ casillas`,
        cfg: { rounds: { count: 4, make(i) {
          const r = roundRng(ctx, i); const n = Math.min(cols * cols - 2, base + (i >= 2 ? 1 : 0));
          const cells = r.sample([...Array(cols * cols).keys()], n);
          return { size: n, study: { html: gridHtml(cols, cols, k => cells.includes(k)), ms: lv(L, 3200, 1700) + n * 120, early: false }, recall: { type: 'grid', cols, rows: cols, targets: cells } };
        } } }
      };
    }
  },
  {
    id: 'secuencia-espacial', name: 'Secuencia espacial', cat: 'memoria', skills: ['memoria_trabajo', 'memoria_corto'], family: 'span-espacial', format: 'cuadrícula ordenada',
    desc: 'Las casillas se iluminan en orden; repítelo exactamente.',
    how: 'Fíjate en el orden en que se iluminan las casillas y tócalas en la misma secuencia.',
    estMin: 2, speedWeight: 0.05, pausable: false,
    build(L, rng, ctx) {
      const cols = L < 5 ? 3 : 4; const start = lv(L, 3, 7); const showMs = lv(L, 800, 500);
      return {
        kernel: 'memorize', targetMs: 5 * 9000, params: `${cols}×${cols}, desde ${start}`,
        cfg: { rounds: { count: 5, make(i, hist) {
          const len = spanLength(start, hist, 2, 10); const r = roundRng(ctx, i);
          const seq = []; while (seq.length < len) { const c = r.int(0, cols * cols - 1); if (c !== seq[seq.length - 1]) seq.push(c); }
          return { size: len, study: { label: 'Observa el orden', seq: { items: seq.map(c => gridHtml(cols, cols, k => k === c)), blank: gridHtml(cols, cols, () => false), showMs, gapMs: 220 } },
            recall: { type: 'grid', cols, rows: cols, targets: seq, ordered: true } };
        } } }
      };
    }
  },
  {
    id: 'posiciones-objetos', name: 'Posiciones de objetos', cat: 'memoria', skills: ['memoria_corto'], family: 'memoria-espacial', format: 'localización',
    desc: 'Recuerda dónde estaba cada objeto en la cuadrícula.',
    how: 'Memoriza la posición de los objetos. Después te preguntaremos dónde estaba cada uno.',
    estMin: 2.5, speedWeight: 0.1, pausable: false,
    build(L, rng) {
      const cols = lv(L, 3, 5); const n = Math.min(cols * cols - 1, lv(L, 3, 9));
      const objs = fresh('emoji', EMOJI_ITEMS, n, rng, x => x[1]);
      const pos = rng.sample([...Array(cols * cols).keys()], n);
      const where = i => `fila ${Math.floor(i / cols) + 1}, columna ${(i % cols) + 1}`;
      const trials = rng.shuffle(objs.map((o, k) => ({ o, p: pos[k] }))).map(({ o, p }) => ({
        q: `¿Dónde estaba <span style="font-size:28px">${o[0]}</span> (${o[1]})?`, qText: `¿Dónde estaba ${o[1]}?`,
        grid: { cols, cells: Array(cols * cols).fill('') }, answer: p, displayAnswer: where
      }));
      const ms = lv(L, 4000, 2500) + n * lv(L, 1500, 900);
      return { kernel: 'memorize', targetMs: ms + n * 4000, params: `${n} objetos, ${cols}×${cols}`,
        cfg: { rounds: [{ study: { html: gridHtml(cols, cols, k => { const j = pos.indexOf(k); return j >= 0 ? objs[j][0] : ''; }), ms }, recall: { type: 'quiz', trials } }] } };
    }
  },
  {
    id: 'historia', name: 'Recordar historias', cat: 'memoria', skills: ['memoria_corto', 'lenguaje'], family: 'memoria-narrativa', format: 'texto + preguntas',
    desc: 'Lee una breve historia y responde preguntas de detalle sin volver a verla.',
    how: 'Lee la historia con atención (puedes pasar antes si ya la tienes). Después responderás preguntas sin verla.',
    estMin: 3, speedWeight: 0.1, pausable: false,
    build(L, rng) {
      const b = band(L);
      const pool = STORIES.filter(s => s.d <= b); const [st] = fresh('stories', pool.length ? pool : STORIES, 1, rng);
      const words = st.text.split(/\s+/).length;
      const ms = Math.round((words / lv(L, 2.2, 3.6, false) + 8) * 1000);
      const trials = st.questions.map(q => mcq(rng, q.q, q.options[0], q.options.slice(1)));
      const distractor = L >= 6 ? { ms: 20000, next: r => { const a = r.int(2, 9), b2 = r.int(2, 9), ok = r.chance(0.5); const res = ok ? a * b2 : a * b2 + r.pick([-2, -1, 1, 2]); return { q: `${a} × ${b2} = ${res}`, options: ['Correcta', 'Incorrecta'], answer: ok ? 'Correcta' : 'Incorrecta' }; } } : null;
      return { kernel: 'memorize', targetMs: ms + trials.length * 7000, params: `historia «${st.title}»`, contentIds: [st.id],
        cfg: { rounds: [{ study: { label: 'Lee y memoriza', html: `<h3 class="center">${esc(st.title)}</h3><div class="text-block">${esc(st.text)}</div>`, ms }, distractor, recall: { type: 'quiz', trials } }] } };
    }
  },
  {
    id: 'pares-asociados', name: 'Asociaciones objeto–palabra', cat: 'memoria', skills: ['memoria_largo', 'memoria_corto'], family: 'pares', format: 'pares asociados',
    desc: 'Aprende parejas de objeto y palabra. Las repasarás en días posteriores para entrenar la memoria a largo plazo.',
    how: 'Memoriza qué palabra acompaña a cada objeto. Después elige la palabra correcta para cada uno. Estas parejas volverán en próximos días.',
    estMin: 2.5, speedWeight: 0.1, pausable: false,
    build(L, rng, ctx) {
      const n = lv(L, 4, 10);
      const objs = fresh('emoji', EMOJI_ITEMS, n, rng, x => x[1]);
      const words = fresh('pairwords', PAIR_WORDS, n, rng);
      const pairs = objs.map((o, k) => ({ emoji: o[0], name: o[1], word: words[k] }));
      if (!ctx.preview && !ctx.restoring) bank.addPairs(pairs);
      const html = `<div class="col" style="max-width:360px;margin:0 auto;width:100%">${pairs.map(p => `<div class="row" style="padding:8px 14px;background:var(--surface-2);border-radius:12px"><span style="font-size:28px">${p.emoji}</span><span class="grow"></span><b style="font-size:18px">${esc(p.word)}</b></div>`).join('')}</div>`;
      const trials = rng.shuffle(pairs).map(p => {
        const others = pairs.filter(x => x !== p).map(x => x.word);
        const dis = others.length >= 3 ? rng.sample(others, 3) : [...others, ...rng.sample(PAIR_WORDS.filter(w => !words.includes(w)), 3 - others.length)];
        return mcq(rng, `<span style="font-size:44px">${p.emoji}</span>`, p.word, dis, { qText: `Palabra asociada a ${p.name}` });
      });
      const ms = n * lv(L, 3200, 1800);
      return { kernel: 'memorize', targetMs: ms + n * 3500, params: `${n} parejas`, cfg: { rounds: [{ study: { html, ms }, recall: { type: 'quiz', trials } }] } };
    }
  },
  {
    id: 'n-back', name: 'N-back', cat: 'memoria', skills: ['memoria_trabajo', 'atencion'], family: 'n-back', format: 'flujo continuo',
    desc: 'Indica cuándo la letra actual coincide con la de N posiciones atrás.',
    how: 'Aparecerán letras una tras otra. Pulsa «Coincide» (o la barra espaciadora) cuando la letra sea igual a la que apareció N posiciones antes.',
    estMin: 2, speedWeight: 0, pausable: false,
    build(L, rng) {
      const n = L < 3.5 ? 1 : L < 7 ? 2 : 3;
      const count = 20 + n * 3 + lv(L, 0, 6);
      const letters = rng.sample('BCDFGHJKLMNPRSTVXZ'.split(''), 8);
      const seq = [];
      for (let i = 0; i < count; i++) {
        if (i >= n && rng.chance(0.3)) seq.push(seq[i - n]);
        else { let c; do { c = rng.pick(letters); } while (i >= n && c === seq[i - n]); seq.push(c); }
      }
      const interval = lv(L, 2800, 1800);
      return { kernel: 'stream', limitMs: null, targetMs: count * interval, params: `${n}-back, ${count} letras`,
        cfg: { hint: `¿Coincide con la de hace ${n} ${n === 1 ? 'posición' : 'posiciones'}?`, intervalMs: interval, showMs: Math.min(900, interval - 300), respondLabel: 'Coincide',
          stimuli: seq.map((c, i) => ({ html: c, target: i >= n && seq[i - n] === c })) } };
    }
  },
  {
    id: 'letras-numeros', name: 'Ordenar letras y números', cat: 'memoria', skills: ['memoria_trabajo'], family: 'reordenar', format: 'secuencia reordenada',
    desc: 'Retén una mezcla de letras y números y reescríbela ordenada.',
    how: 'Verás letras y números mezclados. Escribe primero los números de menor a mayor y después las letras en orden alfabético.',
    estMin: 2.5, speedWeight: 0.05, pausable: false,
    build(L, rng, ctx) {
      const base = lv(L, 3, 7); const showMs = lv(L, 1100, 750);
      return { kernel: 'memorize', targetMs: 4 * ((base + 1) * 1000 + 9000), params: `desde ${base} elementos`,
        cfg: { rounds: { count: 4, make(i) {
          const r = roundRng(ctx, i); const len = base + (i >= 2 ? 1 : 0);
          const nd = Math.max(1, Math.round(len / 2)); const nl = len - nd;
          const digits = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], nd); const lets = r.sample('BCDFGHJKLMNPRSTV'.split(''), nl);
          const mix = r.shuffle([...digits.map(String), ...lets]);
          const ans = [...digits].sort((a, b) => a - b).join('') + [...lets].sort().join('');
          return { size: len, study: { seq: { items: mix.map(x => `<div class="prompt huge">${x}</div>`), showMs, gapMs: 250 } },
            recall: { type: 'sequence', answer: ans, prompt: 'Números de menor a mayor y, después, letras en orden alfabético.', label: `Mezcla de ${len}`, exp: `Presentada: ${mix.join(' ')}`, answerDisplay: ans.split('').join(' ') } };
        } } } };
    }
  },
  {
    id: 'suma-acumulada', name: 'Suma acumulada', cat: 'memoria', skills: ['memoria_trabajo', 'calculo'], family: 'actualizacion', format: 'actualización',
    desc: 'Mantén un total que se actualiza con cada número que aparece.',
    how: 'Empiezas con un número. Después aparecerán sumas y restas de una en una. Mantén el total en la cabeza y escríbelo al final.',
    estMin: 2.5, speedWeight: 0.05, pausable: false,
    build(L, rng, ctx) {
      const count = lv(L, 4, 9); const maxV = lv(L, 9, 19); const showMs = lv(L, 1700, 1000);
      return { kernel: 'memorize', targetMs: 3 * (count * showMs + 9000), params: `${count} operaciones`,
        cfg: { rounds: { count: 3, make(i) {
          const r = roundRng(ctx, i); let total = r.int(5, 20); const startV = total; const steps = [];
          for (let k = 0; k < count; k++) {
            const v = r.int(1, maxV); const sub = L >= 3 && r.chance(0.45) && total - v > 0;
            total += sub ? -v : v; steps.push(sub ? `− ${v}` : `+ ${v}`);
          }
          return { size: count, study: { label: 'Calcula mentalmente', seq: { items: [`<div class="prompt huge">${startV}</div>`, ...steps.map(s => `<div class="prompt huge">${s}</div>`)], showMs, gapMs: 300 } },
            recall: { type: 'quiz', trials: [{ q: '¿Cuál es el total final?', input: 'number', answer: total, exp: `${startV} ${steps.join(' ')} = ${total}` }] } };
        } } } };
    }
  },
  {
    id: 'eval-memoria-inmediata', hidden: true, name: 'Memoria inmediata', cat: 'memoria', skills: ['memoria_corto'], family: 'recuerdo-verbal', format: 'recuerdo libre',
    desc: 'Memoriza una lista de palabras y escríbelas justo después. Al final de la evaluación se te pedirán de nuevo.',
    how: 'Lee las palabras con atención. Cuando desaparezcan, escribe todas las que recuerdes en cualquier orden. Más tarde se te volverán a pedir.',
    estMin: 2, speedWeight: 0, pausable: false,
    build(L, rng, ctx) {
      const n = lv(L, 7, 12); const words = fresh('memwords', MEMORY_WORDS, n, rng);
      const studyMs = n * lv(L, 2600, 1800);
      ctx.setDelayed?.({ words, at: Date.now() });
      return { kernel: 'memorize', targetMs: studyMs + n * 4500, params: `${n} palabras`,
        cfg: { rounds: [{ study: { html: cloud(words), ms: studyMs }, recall: { type: 'list', targets: words } }] } };
    }
  },
  {
    id: 'recuerdo-diferido', name: 'Recuerdo diferido', cat: 'memoria', skills: ['memoria_largo'], family: 'recuerdo-diferido', format: 'recuerdo tras demora',
    desc: 'Memoriza palabras y recuérdalas tras una demora. En las sesiones, la lista se presenta al principio y se pregunta al final.',
    how: 'Memoriza la lista. No la verás durante un tiempo. Después escribe todas las palabras que recuerdes.',
    estMin: 2, speedWeight: 0, pausable: false, sessionSplit: true,
    build(L, rng, ctx) {
      const n = lv(L, 6, 12);
      if (ctx.part === 'recall') {
        const words = ctx.session?.delayed?.words || [];
        const mins = ctx.session?.delayed ? Math.max(1, Math.round((Date.now() - ctx.session.delayed.at) / 60000)) : 0;
        return { kernel: 'memorize', targetMs: words.length * 5000, params: `${words.length} palabras tras ${mins} min`,
          cfg: { rounds: [{ study: null, recall: { type: 'list', targets: words, prompt: `¿Recuerdas la lista del inicio de la sesión (hace unos ${mins} min)? Escribe todas las palabras.` } }] } };
      }
      const words = fresh('memwords', MEMORY_WORDS, n, rng);
      const studyMs = n * lv(L, 2800, 1700);
      if (ctx.part === 'encode') {
        ctx.setDelayed?.({ words, at: Date.now() });
        return { kernel: 'memorize', noScore: true, targetMs: studyMs, params: `${n} palabras`,
          cfg: { rounds: [{ study: { label: 'Memoriza: te las preguntaremos al final de la sesión', html: cloud(words), ms: studyMs }, recall: { type: 'none' } }] } };
      }
      const dms = lv(L, 40000, 75000);
      return { kernel: 'memorize', targetMs: studyMs + dms + n * 5000, params: `${n} palabras, demora ${Math.round(dms / 1000)} s`,
        cfg: { rounds: [{ study: { html: cloud(words), ms: studyMs }, distractor: { ms: dms, text: 'Durante la demora: ¿el número es par o impar? No puntúa.', next: r => { const v = r.int(10, 99); return { q: String(v), options: ['Par', 'Impar'], answer: v % 2 ? 'Impar' : 'Par' }; } }, recall: { type: 'list', targets: words } }] } };
    }
  },
  {
    id: 'memoria-largo-plazo', name: 'Repaso a largo plazo', cat: 'memoria', skills: ['memoria_largo'], family: 'largo-plazo', format: 'recuperación espaciada',
    desc: 'Recupera parejas que aprendiste en días anteriores. Los intervalos de repaso se alargan cuando las recuerdas.',
    how: 'Verás objetos de parejas aprendidas hace al menos un día. Elige la palabra que les asociaste.',
    estMin: 2, speedWeight: 0, pausable: true,
    available() {
      const due = bank.dueItems().length;
      return due >= 4 ? { ok: true } : { ok: false, reason: due ? `Hay ${due} parejas pendientes; se necesitan al menos 4.` : 'Aparecerá cuando tengas parejas aprendidas hace al menos un día (ejercicio «Asociaciones objeto–palabra»).' };
    },
    build(L, rng) {
      const due = bank.dueItems(); const all = bank.allItems();
      const chosen = due.slice(0, lv(L, 6, 12));
      const trials = chosen.map(it => {
        const pool = [...new Set([...all.map(x => x.word), ...PAIR_WORDS])].filter(w => w !== it.word);
        const days = Math.max(1, Math.round((Date.now() - it.learnedAt) / 86400000));
        return mcq(rng, `<span style="font-size:44px">${it.emoji}</span><div class="xs faint">aprendida hace ${days} ${days === 1 ? 'día' : 'días'}</div>`, it.word, rng.sample(pool, 3), { qText: `Palabra asociada a ${it.name}` });
      });
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 6000, params: `${trials.length} parejas pendientes`, meta: { bankIds: chosen.map(c => c.id) } };
    },
    onResult(raw, built) {
      (built.meta?.bankIds || []).forEach((id, i) => { if (raw.items[i]) bank.recordReview(id, raw.items[i].ok); });
    }
  }
];
