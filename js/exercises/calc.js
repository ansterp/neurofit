// Ejercicios de CÁLCULO MENTAL.
import { lv, mcq, fmt } from './helpers.js';
import { makeRng } from '../core/utils.js';

function mentalOp(L, rng) {
  const T = [];
  T.push(() => { const a = rng.int(12, 40 + L * 8), b = rng.int(12, 40 + L * 8); return [`${a} + ${b}`, a + b]; });
  T.push(() => { const a = rng.int(30, 60 + L * 10), b = rng.int(11, a - 5); return [`${a} − ${b}`, a - b]; });
  if (L >= 3) T.push(() => { const a = rng.int(3, 9), b = rng.int(6, 12); return [`${a} × ${b}`, a * b]; });
  if (L >= 4) T.push(() => { const b = rng.int(3, 12), q = rng.int(4, 15); return [`${b * q} ÷ ${b}`, q]; });
  if (L >= 5) T.push(() => { const a = rng.int(12, 59), b = rng.int(3, 9); return [`${a} × ${b}`, a * b]; });
  if (L >= 5.5) T.push(() => { const a = rng.int(2, 20), b = rng.int(2, 9), c = rng.int(2, 9); return [`${a} + ${b} × ${c}`, a + b * c]; });
  if (L >= 6.5) T.push(() => { const a = rng.int(11, 25); return [`${a}²`, a * a]; });
  if (L >= 7) T.push(() => { const a = rng.int(120, 480), b = rng.int(110, 390); return [`${a} + ${b}`, a + b]; });
  if (L >= 8) T.push(() => { const a = rng.int(12, 35), b = rng.int(12, 35); return [`${a} × ${b}`, a * b]; });
  if (L >= 8.5) T.push(() => { const a = rng.int(2, 9) * 25, b = rng.int(2, 6); return [`(${a} − ${b * 5}) × ${b}`, (a - b * 5) * b]; });
  return rng.pick(T)();
}

function percentTrial(L, rng) {
  const T = [];
  T.push(() => { const p = rng.pick([10, 50, 25]), n = rng.int(2, 20) * 20; return [`¿Cuánto es el ${p} % de ${n}?`, n * p / 100, `${n} × ${p} / 100`]; });
  T.push(() => { const [a, b] = rng.pick([[1, 2], [1, 4], [3, 4], [1, 3], [2, 3]]), n = b * rng.int(3, 20); return [`¿Cuánto es ${a}/${b} de ${n}?`, n / b * a, `${n} / ${b} × ${a}`]; });
  if (L >= 3.5) T.push(() => { const p = rng.pick([5, 15, 20, 30, 40, 75]), n = rng.int(2, 20) * 20; return [`¿Cuánto es el ${p} % de ${n}?`, n * p / 100, `${n} × ${p} / 100`]; });
  if (L >= 5) T.push(() => { const n = rng.int(2, 10) * 20, p = rng.pick([10, 20, 25, 50, 75]); const part = n * p / 100; return [`¿Qué porcentaje de ${n} es ${fmt(part)}?`, p, `${fmt(part)} / ${n} × 100`]; });
  if (L >= 6) T.push(() => { const p = rng.pick([12, 15, 35, 45, 65]), n = rng.int(2, 9) * 40; return [`¿Cuánto es el ${p} % de ${n}?`, n * p / 100, `${n} × ${p} / 100`]; });
  if (L >= 7) T.push(() => { const part = rng.int(3, 18) * 5, p = rng.pick([20, 25, 40, 50]); return [`${part} es el ${p} % de un número. ¿Cuál?`, part * 100 / p, `${part} × 100 / ${p}`]; });
  if (L >= 8) T.push(() => { const n = rng.int(4, 20) * 10, a = rng.pick([10, 20]), b = rng.pick([10, 25]); const v = n * (1 + a / 100) * (1 - b / 100); return [`Un precio de ${n} € sube un ${a} % y luego baja un ${b} %. ¿Precio final (€)?`, Math.round(v * 100) / 100, `${n} × ${fmt(1 + a / 100)} × ${fmt(1 - b / 100)}`]; });
  return rng.pick(T)();
}

export default [
  {
    id: 'calculo-mental', name: 'Cálculo mental', cat: 'calculo', skills: ['calculo'], family: 'aritmetica', format: 'respuesta escrita',
    desc: 'Operaciones de dificultad creciente para resolver de cabeza, priorizando la exactitud.',
    how: 'Escribe el resultado y pulsa Intro. Respeta la prioridad de las operaciones (× y ÷ antes que + y −).',
    estMin: 3, speedWeight: 0.15, pausable: true,
    build(L, rng) {
      const n = 8; const trials = Array.from({ length: n }, () => { const [t, a] = mentalOp(L, rng); return { q: `${t} = ?`, qText: t, qClass: 'big', input: 'number', answer: a }; });
      return { kernel: 'quiz', cfg: { trials }, limitMs: lv(L, 240, 200) * 1000, targetMs: lv(L, 110, 120) * 1000, params: `${n} operaciones` };
    }
  },
  {
    id: 'estimacion', name: 'Estimación', cat: 'calculo', skills: ['calculo', 'velocidad'], family: 'estimacion', format: 'aproximación',
    desc: 'Elige la aproximación más cercana sin calcular el resultado exacto.',
    how: 'Tienes pocos segundos por operación: redondea y estima. Elige la opción más próxima al resultado real.',
    estMin: 2, speedWeight: 0.2, pausable: false,
    build(L, rng) {
      const trials = Array.from({ length: 8 }, () => {
        let text, exact;
        const k = rng.int(0, L >= 6 ? 3 : 1);
        if (k === 0) { const a = rng.int(21, 99), b = rng.int(11, 49); text = `${a} × ${b}`; exact = a * b; }
        else if (k === 1) { const a = rng.int(120, 990), b = rng.int(120, 990), c = rng.int(120, 990); text = `${a} + ${b} + ${c}`; exact = a + b + c; }
        else if (k === 2) { const b = rng.int(12, 39), a = b * rng.int(15, 60) + rng.int(0, b - 1); text = `${a} ÷ ${b}`; exact = a / b; }
        else { const a = rng.int(101, 499), b = rng.int(11, 29); text = `${a} × ${b}`; exact = a * b; }
        const mag = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, exact))) - 1);
        const est = Math.round(exact / mag) * mag; const gap = lv(L, 0.45, 0.18, false);
        const opts = [est, Math.round(est * (1 + gap) / mag) * mag, Math.round(est * (1 - gap) / mag) * mag, Math.round(est * (1 + 2 * gap) / mag) * mag];
        const uniq = [...new Set(opts)].filter(v => v > 0);
        const ans = uniq.reduce((best, v) => Math.abs(v - exact) < Math.abs(best - exact) ? v : best, uniq[0]);
        return mcq(rng, `${text} ≈ ?`, fmt(ans), uniq.filter(v => v !== ans).map(fmt), { qClass: 'big', exp: `Resultado exacto: ${fmt(exact)}.`, short: true, cols: 'four' });
      });
      return { kernel: 'quiz', cfg: { trials, perTrialMs: lv(L, 12000, 6500) }, targetMs: 8 * lv(L, 8000, 5000), params: `${Math.round(lv(L, 12, 6.5, false))} s por operación` };
    }
  },
  {
    id: 'porcentajes', name: 'Porcentajes y fracciones', cat: 'calculo', skills: ['calculo', 'problemas'], family: 'proporciones', format: 'respuesta escrita',
    desc: 'Calcula porcentajes, fracciones y variaciones de precio.',
    how: 'Escribe el resultado (admite decimales con coma).',
    estMin: 3, speedWeight: 0.1, pausable: true,
    build(L, rng) {
      const trials = Array.from({ length: 6 }, () => { const [q, a, how] = percentTrial(L, rng); return { q, qClass: 'left', input: 'number', answer: a, tol: 0.01, exp: `${how} = ${fmt(a)}`, displayAnswer: v => fmt(v) }; });
      return { kernel: 'quiz', cfg: { trials }, limitMs: 240000, targetMs: 120000, params: '6 cálculos' };
    }
  },
  {
    id: 'cadena-operaciones', name: 'Cadena de operaciones', cat: 'calculo', skills: ['calculo', 'memoria_trabajo'], family: 'calculo-encadenado', format: 'encadenado',
    desc: 'Aplica una cadena de operaciones de izquierda a derecha. En niveles altos, se muestran una a una.',
    how: 'Empieza por el primer número y aplica cada operación en orden, de izquierda a derecha (no se aplica la prioridad habitual).',
    estMin: 3, speedWeight: 0.1, pausable: false,
    build(L, rng, ctx) {
      const steps = lv(L, 3, 7);
      const chain = r => {
        let v = r.int(2, 12); const start = v; const parts = [];
        for (let k = 0; k < steps; k++) {
          const opts = ['+', '−', '×'];
          if (v % 2 === 0 || v % 3 === 0) opts.push('÷');
          let op = r.pick(opts), n;
          if (op === '+') n = r.int(2, 15); else if (op === '−') { n = r.int(1, Math.max(1, Math.min(15, v - 1))); if (v <= 1) { op = '+'; n = r.int(2, 9); } }
          else if (op === '×') n = r.int(2, v > 40 ? 2 : 4);
          else { const ds = [2, 3, 4, 5, 6].filter(d => v % d === 0); n = r.pick(ds); }
          v = op === '+' ? v + n : op === '−' ? v - n : op === '×' ? v * n : v / n;
          parts.push(`${op} ${n}`);
        }
        return { start, parts, v };
      };
      if (L < 5.5) {
        const trials = Array.from({ length: 4 }, () => { const c = chain(rng); return { q: `${c.start} ${c.parts.join(' ')}`, qClass: 'big', input: 'number', answer: c.v, exp: 'Operaciones aplicadas en orden, de izquierda a derecha.' }; });
        return { kernel: 'quiz', cfg: { trials }, limitMs: 200000, targetMs: 100000, params: `${steps} pasos, visibles` };
      }
      return { kernel: 'memorize', targetMs: 4 * (steps * 1400 + 8000), params: `${steps} pasos, uno a uno`,
        cfg: { rounds: { count: 4, make(i) {
          const c = chain(makeRng(ctx.seed * 13 + i));
          return { study: { label: 'Calcula paso a paso', seq: { items: [`<div class="prompt huge">${c.start}</div>`, ...c.parts.map(p => `<div class="prompt huge">${p}</div>`)], showMs: lv(L, 1600, 1100), gapMs: 300 } },
            recall: { type: 'quiz', trials: [{ q: '¿Resultado final?', input: 'number', answer: c.v, exp: `${c.start} ${c.parts.join(' ')} = ${c.v}` }] } };
        } } } };
    }
  }
];
