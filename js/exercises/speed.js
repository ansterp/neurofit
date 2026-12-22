// Ejercicios de VELOCIDAD DE PROCESAMIENTO.
import { lv, numericDistractors, fmt } from './helpers.js';
import { WORD_CATEGORIES } from '../content/words.js';
import { esc } from '../core/utils.js';

/** Operación aritmética según nivel: devuelve { text, value }. */
export function arith(L, rng) {
  const ops = [];
  ops.push(() => { const a = rng.int(2, 9 + L * 2), b = rng.int(2, 9 + L * 2); return { text: `${a} + ${b}`, value: a + b }; });
  if (L >= 2) ops.push(() => { const a = rng.int(10, 20 + L * 6), b = rng.int(2, a - 1); return { text: `${a} − ${b}`, value: a - b }; });
  if (L >= 3.5) ops.push(() => { const a = rng.int(2, 9), b = rng.int(2, L >= 6 ? 12 : 9); return { text: `${a} × ${b}`, value: a * b }; });
  if (L >= 5) ops.push(() => { const b = rng.int(2, 9), q = rng.int(2, 12); return { text: `${b * q} ÷ ${b}`, value: q }; });
  if (L >= 6.5) ops.push(() => { const a = rng.int(11, 49), b = rng.int(3, 9); return { text: `${a} × ${b}`, value: a * b }; });
  if (L >= 7.5) ops.push(() => { const a = rng.int(21, 99), b = rng.int(21, 99), c = rng.int(5, 40); return { text: `${a} + ${b} − ${c}`, value: a + b - c }; });
  return rng.pick(ops)();
}

const SIMILAR = [['b', 'd'], ['p', 'q'], ['O', 'Q'], ['E', 'F'], ['6', '9'], ['M', 'N'], ['3', '8'], ['C', 'G'], ['l', 'I'], ['u', 'v'], ['5', 'S'], ['h', 'n'], ['R', 'P'], ['W', 'V']];

export default [
  {
    id: 'calculo-rapido', name: 'Cálculo contrarreloj', cat: 'velocidad', skills: ['velocidad', 'calculo'], family: 'aritmetica-rapida', format: 'contrarreloj',
    desc: 'Resuelve tantas operaciones como puedas en 60 segundos.',
    how: 'Elige el resultado correcto lo más rápido que puedas sin descuidar la precisión: los errores penalizan. Teclas 1–4.',
    estMin: 1.5, speedWeight: 0.45, pausable: false, timed: true,
    build(L, rng, ctx) {
      return { kernel: 'speed', limitMs: 60000, params: '60 s',
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 18, 13), next: (i, r) => { const o = arith(L, r); return { q: `${o.text}`, options: r.shuffle([o.value, ...numericDistractors(r, o.value, 3, 2)].map(String)), answer: String(o.value), short: true, cols: 'four', qText: o.text }; } } };
    }
  },
  {
    id: 'comparar-simbolos', name: 'Comparación de símbolos', cat: 'velocidad', skills: ['velocidad', 'atencion'], family: 'comparacion-perceptiva', format: 'igual / diferente',
    desc: 'Decide si dos cadenas de símbolos son idénticas.',
    how: 'Compara las dos líneas. Pulsa «Iguales» (tecla F) o «Diferentes» (tecla J).',
    estMin: 1.5, speedWeight: 0.45, pausable: false, timed: true,
    build(L, rng, ctx) {
      const len = lv(L, 3, 9);
      const charset = L < 3 ? '0123456789' : L < 6 ? 'ABCDEFGHJKLMNPRSTUVWXYZ23456789' : 'bdpqOQEF69MN38CGlIuv5ShnRPWV';
      return { kernel: 'speed', limitMs: 60000, params: `${len} símbolos`,
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 34, 24), next: (i, r) => {
          const a = Array.from({ length: len }, () => r.pick(charset)); const b = [...a]; const same = r.chance(0.5);
          if (!same) {
            const k = r.int(0, len - 1); const pair = SIMILAR.find(p => p.includes(a[k]));
            if (L >= 6 && pair) b[k] = pair[0] === a[k] ? pair[1] : pair[0];
            else if (L >= 4 && len > 3 && r.chance(0.4)) { const j = Math.min(len - 1, k + 1); if (a[k] !== a[j]) [b[k], b[j]] = [b[j], b[k]]; else b[k] = r.pick(charset.replace(a[k], '')); }
            else b[k] = r.pick(charset.replace(a[k], ''));
          }
          const isSame = a.join('') === b.join('');
          return { q: `<div style="font-family:var(--mono);letter-spacing:.25em">${esc(a.join(''))}<br>${esc(b.join(''))}</div>`, qText: `${a.join('')} / ${b.join('')}`, options: ['Iguales', 'Diferentes'], answer: isSame ? 'Iguales' : 'Diferentes', keys: { f: 'Iguales', j: 'Diferentes' } };
        } } };
    }
  },
  {
    id: 'numero-mayor', name: 'Identificación rápida de números', cat: 'velocidad', skills: ['velocidad', 'calculo'], family: 'comparacion-numerica', format: 'elección rápida',
    desc: 'Localiza el número mayor (o menor) entre varios lo antes posible.',
    how: 'Lee la consigna (MAYOR o MENOR) y toca el número que corresponde.',
    estMin: 1.5, speedWeight: 0.45, pausable: false, timed: true,
    build(L, rng, ctx) {
      const k = lv(L, 2, 4); const digits = lv(L, 2, 4);
      return { kernel: 'speed', limitMs: 60000, params: `${k} números de ${digits} cifras`,
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 36, 26), next: (i, r) => {
          const lo = 10 ** (digits - 1), hi = 10 ** digits - 1; const set = new Set();
          const base = r.int(lo, hi);
          while (set.size < k) {
            let v = L >= 6 ? base + r.int(-40, 40) : r.int(lo, hi);
            if (L >= 8) v = Number((Math.floor(base / 10) + r.int(0, 99) / 100).toFixed(2));
            if (v >= 0) set.add(v);
          }
          const nums = [...set]; const wantMin = L >= 4 && r.chance(0.5);
          const ans = wantMin ? Math.min(...nums) : Math.max(...nums);
          return { q: `<span class="chip ${wantMin ? 'warn' : 'accent'}" style="font-size:16px">${wantMin ? 'MENOR' : 'MAYOR'}</span>`, qClass: '', qText: `${wantMin ? 'Menor' : 'Mayor'} de ${nums.map(fmt).join(', ')}`, options: nums.map(n => fmt(n)), answer: fmt(ans), optionClass: 'big', cols: k === 3 ? 'three' : '' };
        } } };
    }
  },
  {
    id: 'categorias-rapidas', name: 'Asociación rápida de palabras', cat: 'velocidad', skills: ['velocidad', 'lenguaje'], family: 'decision-semantica', format: 'sí / no',
    desc: 'Decide rápidamente si una palabra pertenece a una categoría.',
    how: 'Responde «Sí» (tecla F) o «No» (tecla J) según la palabra pertenezca a la categoría indicada.',
    estMin: 1.5, speedWeight: 0.45, pausable: false, timed: true,
    build(L, rng, ctx) {
      const related = { frutas: 'verduras', verduras: 'frutas', herramientas: 'cocina', cocina: 'herramientas', muebles: 'cocina', ropa: 'cuerpo', cuerpo: 'ropa', animales: 'profesiones', transportes: 'deportes', instrumentos: 'herramientas', naturaleza: 'paises', paises: 'naturaleza', colores: 'frutas', profesiones: 'deportes', deportes: 'profesiones' };
      const keys = Object.keys(WORD_CATEGORIES);
      return { kernel: 'speed', limitMs: 60000, params: L >= 5 ? 'categorías próximas' : 'categorías distantes',
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 34, 28), next: (i, r) => {
          const c = r.pick(keys); const yes = r.chance(0.5);
          const other = L >= 5 && related[c] ? related[c] : r.pick(keys.filter(k => k !== c));
          const w = r.pick(WORD_CATEGORIES[yes ? c : other].words);
          return { pre: `<div class="center small muted">¿Pertenece a la categoría…?</div><div class="center"><span class="chip accent" style="font-size:15px;letter-spacing:.06em">${WORD_CATEGORIES[c].plural.toUpperCase()}</span></div>`, q: esc(w), qText: `${w} → ${WORD_CATEGORIES[c].plural}`, options: ['Sí', 'No'], answer: yes ? 'Sí' : 'No', keys: { f: 'Sí', j: 'No' } };
        } } };
    }
  },
  {
    id: 'verificar-operaciones', name: 'Verificación de operaciones', cat: 'velocidad', skills: ['velocidad', 'calculo'], family: 'verificacion-aritmetica', format: 'correcta / incorrecta',
    desc: 'Decide si cada operación está bien resuelta.',
    how: '«Correcta» (tecla F) o «Incorrecta» (tecla J). Los errores suelen ser de una o dos unidades.',
    estMin: 1.5, speedWeight: 0.45, pausable: false, timed: true,
    build(L, rng, ctx) {
      return { kernel: 'speed', limitMs: 60000, params: '60 s',
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 30, 20), next: (i, r) => {
          const o = arith(L, r); const ok = r.chance(0.5); const shown = ok ? o.value : o.value + r.pick([-2, -1, 1, 2, 10, -10]);
          return { q: `${o.text} = ${shown}`, options: ['Correcta', 'Incorrecta'], answer: ok ? 'Correcta' : 'Incorrecta', keys: { f: 'Correcta', j: 'Incorrecta' } };
        } } };
    }
  },
  {
    id: 'diferente-rapido', name: 'El símbolo diferente', cat: 'velocidad', skills: ['velocidad', 'atencion'], family: 'busqueda-rapida', format: 'elección rápida',
    desc: 'Encuentra el único símbolo distinto entre varios casi iguales.',
    how: 'Toca el símbolo que no es igual a los demás.',
    estMin: 1.5, speedWeight: 0.45, pausable: false, timed: true,
    build(L, rng, ctx) {
      const k = lv(L, 4, 12);
      return { kernel: 'speed', limitMs: 60000, params: `${k} símbolos`,
        cfg: { seed: ctx.seed, expectedPerMin: lv(L, 30, 20), next: (i, r) => {
          const [a, b] = r.shuffle(r.pick(SIMILAR)); const pos = r.int(0, k - 1);
          return { q: '¿Cuál es distinto?', qClass: '', options: Array.from({ length: k }, (_, j) => String(j)), optionHtml: j => `<span style="font-family:var(--mono);font-size:26px">${esc(Number(j) === pos ? b : a)}</span>`, answer: String(pos), cols: k <= 4 ? 'four' : k <= 6 ? 'three' : 'four', short: true, displayAnswer: j => `posición ${Number(j) + 1}` };
        } } };
    }
  },
  {
    id: 'clave-simbolos', name: 'Clave de símbolos', cat: 'velocidad', skills: ['velocidad', 'memoria_trabajo'], family: 'codificacion', format: 'sustitución',
    desc: 'Traduce símbolos a números usando una clave visible.',
    how: 'Consulta la clave y pulsa el número que corresponde a cada símbolo (puedes usar las teclas 1–9). La clave cambia en cada ejercicio.',
    estMin: 1.5, speedWeight: 0.45, pausable: false, timed: true,
    build(L, rng, ctx) {
      const pool = ['⊕', '⊗', '◐', '◑', '△', '▽', '◇', '☆', '♢', '♤', '⌂', '∞', 'Ω', '≈', '§', '¤', '◎', '⊞'];
      const n = lv(L, 6, 9); const syms = rng.sample(pool, n);
      const key = `<div class="row wrap" style="justify-content:center;gap:6px">${syms.map((s, i) => `<div style="text-align:center;border:1px solid var(--border);border-radius:8px;padding:4px 8px;min-width:38px"><div style="font-size:20px">${s}</div><div class="xs faint">${i + 1}</div></div>`).join('')}</div>`;
      return { kernel: 'speed', limitMs: 75000, params: `${n} símbolos`,
        cfg: { seed: ctx.seed, header: key, expectedPerMin: lv(L, 32, 28), next: (i, r) => {
          const j = r.int(0, n - 1);
          return { q: syms[j], qClass: 'huge', options: Array.from({ length: n }, (_, k) => String(k + 1)), answer: String(j + 1), cols: 'three', short: true };
        } } };
    }
  }
];
