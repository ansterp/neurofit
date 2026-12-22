// Ejercicios de LÓGICA, RAZONAMIENTO y RESOLUCIÓN DE PROBLEMAS.
import { lv, band, fresh, mcq, numericDistractors, SHAPES, COLORS, ALPHABET, fmt } from './helpers.js';
import { RIDDLES, LATERAL } from '../content/puzzles.js';
import { MEMORY_WORDS } from '../content/words.js';
import { normalize } from '../core/utils.js';

/* ---------- Series numéricas ---------- */
function numberSeries(L, rng) {
  const T = [
    ['arit', 1], ['aritNeg', 2], ['geom', 3], ['difCrec', 4], ['cuadrados', 4], ['intercaladas', 5],
    ['fibo', 6], ['dobleMas', 6], ['altOps', 7], ['cubos', 7], ['difGeom', 8], ['primos', 8]
  ].filter(([, m]) => m <= L + 0.5);
  const [type] = rng.weighted(T, ([, m]) => 1 + m * (L / 10));
  let terms = [], next, rule;
  switch (type) {
    case 'arit': { const a = rng.int(1, 20), d = rng.int(2, 3 + Math.round(L)); terms = [0, 1, 2, 3, 4].map(k => a + k * d); next = a + 5 * d; rule = `Se suma ${d} cada vez.`; break; }
    case 'aritNeg': { const a = rng.int(40, 90), d = rng.int(3, 9); terms = [0, 1, 2, 3, 4].map(k => a - k * d); next = a - 5 * d; rule = `Se resta ${d} cada vez.`; break; }
    case 'geom': { const r = rng.pick([2, 3]), a = rng.int(1, r === 2 ? 6 : 3); terms = [0, 1, 2, 3, 4].map(k => a * r ** k); next = a * r ** 5; rule = `Cada término se multiplica por ${r}.`; break; }
    case 'difCrec': { const a = rng.int(1, 15), d0 = rng.int(1, 4), inc = rng.int(1, 3); let v = a, d = d0; terms = [v]; for (let k = 0; k < 4; k++) { v += d; terms.push(v); d += inc; } next = v + d; rule = `Las diferencias aumentan de ${inc} en ${inc}: ${d0}, ${d0 + inc}, ${d0 + 2 * inc}…`; break; }
    case 'cuadrados': { const s = rng.int(1, 6), c = rng.pick([0, 0, 1, -1, 2]); terms = [0, 1, 2, 3, 4].map(k => (s + k) ** 2 + c); next = (s + 5) ** 2 + c; rule = `Cuadrados de ${s}, ${s + 1}, ${s + 2}…${c ? ` ${c > 0 ? 'más' : 'menos'} ${Math.abs(c)}` : ''}.`; break; }
    case 'intercaladas': { const a = rng.int(1, 10), d1 = rng.int(2, 5), b = rng.int(20, 40), d2 = -rng.int(1, 4); const A = k => a + k * d1, B = k => b + k * d2; terms = [A(0), B(0), A(1), B(1), A(2), B(2), A(3)]; next = B(3); rule = `Dos series intercaladas: una suma ${d1} y la otra resta ${-d2}.`; break; }
    case 'fibo': { const a = rng.int(1, 5), b = rng.int(1, 6); terms = [a, b]; while (terms.length < 6) terms.push(terms[terms.length - 1] + terms[terms.length - 2]); next = terms[4] + terms[5]; rule = 'Cada término es la suma de los dos anteriores.'; break; }
    case 'dobleMas': { const c = rng.pick([-1, 1, 2, 3]), a = rng.int(1, 4); terms = [a]; while (terms.length < 5) terms.push(terms[terms.length - 1] * 2 + c); next = terms[4] * 2 + c; rule = `Cada término es el doble del anterior ${c > 0 ? 'más' : 'menos'} ${Math.abs(c)}.`; break; }
    case 'altOps': { const a = rng.int(2, 6), s = rng.int(1, 5), m = rng.pick([2, 3]); terms = [a]; for (let k = 0; k < 5; k++) terms.push(k % 2 === 0 ? terms[k] + s : terms[k] * m); next = terms[5] + s; rule = `Se alterna: sumar ${s} y multiplicar por ${m}.`; break; }
    case 'cubos': { const s = rng.int(1, 2); terms = [0, 1, 2, 3, 4].map(k => (s + k) ** 3); next = (s + 5) ** 3; rule = `Cubos: ${s}³, ${s + 1}³, ${s + 2}³…`; break; }
    case 'difGeom': { const a = rng.int(1, 9), d0 = rng.int(1, 3); let v = a, d = d0; terms = [v]; for (let k = 0; k < 4; k++) { v += d; terms.push(v); d *= 2; } next = v + d; rule = `Las diferencias se duplican: ${d0}, ${d0 * 2}, ${d0 * 4}…`; break; }
    case 'primos': { const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]; const i = rng.int(0, 6); terms = P.slice(i, i + 5); next = P[i + 5]; rule = 'Números primos consecutivos.'; break; }
  }
  return { terms, next, rule };
}

/* ---------- Series de letras ---------- */
function letterSeries(L, rng) {
  const A = ALPHABET, N = A.length; const at = i => A[((i % N) + N) % N];
  const types = ['paso', 'atras', 'alterno', 'intercalado', 'creciente'].slice(0, L < 3 ? 2 : L < 5 ? 3 : L < 7 ? 4 : 5);
  const type = rng.pick(types); let seq = [], next, rule;
  const s = rng.int(0, 12);
  if (type === 'paso') { const k = rng.int(1, L < 3 ? 2 : 4); seq = [0, 1, 2, 3, 4].map(j => at(s + j * k)); next = at(s + 5 * k); rule = `Se avanza ${k} ${k === 1 ? 'letra' : 'letras'} cada vez.`; }
  if (type === 'atras') { const k = rng.int(1, 3), st = s + 14; seq = [0, 1, 2, 3, 4].map(j => at(st - j * k)); next = at(st - 5 * k); rule = `Se retrocede ${k} ${k === 1 ? 'letra' : 'letras'} cada vez.`; }
  if (type === 'alterno') { const a = rng.int(1, 2), b = a + rng.int(1, 2); let p = s; seq = [at(p)]; for (let j = 0; j < 5; j++) { p += j % 2 ? b : a; seq.push(at(p)); } next = at(p + b); seq = seq.slice(0, 5); next = (() => { let q = s; for (let j = 0; j < 5; j++) q += j % 2 ? b : a; return at(q); })(); rule = `Saltos alternos de ${a} y ${b}.`; }
  if (type === 'intercalado') { const a = s, b = s + 10; seq = [at(a), at(b), at(a + 1), at(b + 2), at(a + 2), at(b + 4)]; next = at(a + 3); rule = 'Dos series intercaladas: una avanza de 1 en 1 y la otra de 2 en 2.'; }
  if (type === 'creciente') { let p = s; seq = [at(p)]; for (let j = 1; j <= 4; j++) { p += j; seq.push(at(p)); } next = at(p + 5); rule = 'Los saltos crecen: 1, 2, 3, 4, 5…'; }
  const idx = A.indexOf(next);
  const dis = rng.shuffle([at(idx + 1), at(idx - 1), at(idx + 2), at(idx - 2)].filter(x => x !== next)).slice(0, 3);
  return { seq, next, rule, dis };
}

/* ---------- Matrices ---------- */
function matrixTrial(L, rng) {
  const shapes = rng.sample(SHAPES, 3), colors = rng.sample(COLORS.slice(0, 4), 3);
  const sh = rng.int(1, 2), ch = 3 - sh, cs = rng.int(1, 2);
  let cell;
  if (L < 4) cell = (r, c) => ({ s: r, n: c + 1, k: 0 });
  else if (L < 7) cell = (r, c) => ({ s: (r * sh + c) % 3, n: r + 1, k: 0 });
  else cell = (r, c) => ({ s: (r * sh + c) % 3, n: ((r * ch + c * 2) % 3) + 1, k: (r * cs + c * 2 + 1) % 3 });
  const key = o => `${o.s}|${o.n}|${o.k}`;
  const render = o => `<span style="color:${colors[o.k].css}">${Array(o.n).fill(shapes[o.s]).join('\u200A')}</span>`;
  const ans = cell(2, 2);
  const variants = [
    { ...ans, s: (ans.s + 1) % 3 }, { ...ans, s: (ans.s + 2) % 3 },
    { ...ans, n: ans.n === 3 ? 2 : ans.n + 1 }, { ...ans, n: ans.n === 1 ? 2 : ans.n - 1 },
    { ...ans, k: (ans.k + 1) % 3 }
  ];
  const opts = [];
  for (const v of rng.shuffle(variants)) if (key(v) !== key(ans) && !opts.some(o => key(o) === key(v)) && opts.length < 3) opts.push(v);
  const map = Object.fromEntries([ans, ...opts].map(o => [key(o), render(o)]));
  const grid = `<div class="matrix">${[0, 1, 2].flatMap(r => [0, 1, 2].map(c => r === 2 && c === 2 ? '<div class="m q">?</div>' : `<div class="m">${render(cell(r, c))}</div>`)).join('')}</div>`;
  const rule = L < 4 ? 'Cada fila mantiene la figura y la cantidad aumenta de izquierda a derecha.' : L < 7 ? 'Cada figura aparece una vez por fila y columna; la cantidad depende de la fila.' : 'Figura, cantidad y color siguen cada uno su propia rotación por filas y columnas.';
  return { pre: grid, q: '¿Qué casilla completa la matriz?', options: rng.shuffle([key(ans), ...opts.map(key)]), answer: key(ans), optionHtml: k => `<span style="font-size:22px">${map[k]}</span>`, short: true, cols: 'four', displayAnswer: k => { const [s, n, c] = k.split('|').map(Number); return `${n} × ${shapes[s]} ${colors[c].name.toLowerCase()}`; }, exp: rule };
}

/* ---------- Deducción ---------- */
const NAMES = ['Ana', 'Luis', 'Marta', 'Pablo', 'Sara', 'Diego', 'Elena', 'Jorge', 'Lucía', 'Raúl', 'Irene', 'Hugo', 'Nuria', 'Óscar'];
const RELATIONS = [
  { more: 'tiene más años que', less: 'tiene menos años que', top: '¿Quién es la persona de mayor edad?', bottom: '¿Quién es la persona más joven?', label: 'de mayor a menor edad', sym: '>' },
  { more: 'llegó antes que', less: 'llegó después que', top: '¿Quién llegó en primer lugar?', bottom: '¿Quién llegó en último lugar?', label: 'por orden de llegada', sym: '→' },
  { more: 'ha leído más libros que', less: 'ha leído menos libros que', top: '¿Quién ha leído más libros?', bottom: '¿Quién ha leído menos libros?', label: 'de más a menos libros leídos', sym: '>' },
  { more: 'vive en un piso más alto que', less: 'vive en un piso más bajo que', top: '¿Quién vive en el piso más alto?', bottom: '¿Quién vive en el piso más bajo?', label: 'del piso más alto al más bajo', sym: '>' }
];
const ORD = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta'];
function deductionTrial(L, rng) {
  const k = Math.min(6, lv(L, 3, 6)); const people = rng.sample(NAMES, k); const R = rng.pick(RELATIONS);
  const st = [];
  for (let i = 0; i < k - 1; i++) {
    const a = people[i], b = people[i + 1];
    st.push(L >= 3.5 && rng.chance(0.5) ? `${b} ${R.less} ${a}.` : `${a} ${R.more} ${b}.`);
  }
  if (L >= 8 && k >= 4) { const i = rng.int(0, k - 3); st.push(`${people[i]} ${R.more} ${people[i + 2]}.`); }
  const qType = L >= 6.5 && k >= 4 && rng.chance(0.5) ? 'mid' : rng.pick(['top', 'bottom']);
  let q, ans;
  if (qType === 'top') { q = R.top; ans = people[0]; }
  else if (qType === 'bottom') { q = R.bottom; ans = people[k - 1]; }
  else { const p = rng.int(1, k - 2); q = `Ordenadas ${R.label}, ¿quién ocupa la ${ORD[p]} posición?`; ans = people[p]; }
  return {
    pre: `<div class="text-block">${rng.shuffle(st).join('<br>')}</div>`, q,
    ...mcq(rng, '', ans, rng.sample(people.filter(p => p !== ans), Math.min(3, k - 1))), q2: q,
    exp: `Orden ${R.label}: ${people.join(` ${R.sym} `)}.`
  };
}

/* ---------- Problemas matemáticos ---------- */
function wordProblem(L, rng) {
  const T = [];
  T.push(() => { const p = rng.int(2, 20) * 10, d = rng.pick([10, 20, 25, 30, 40, 50]); const a = p * (1 - d / 100); return { q: `Una chaqueta cuesta ${p} €. Está rebajada un ${d} %. ¿Cuánto cuesta ahora (en €)?`, a, exp: `${p} − ${d} % de ${p} = ${p} − ${fmt(p * d / 100)} = ${fmt(a)} €.` }; });
  T.push(() => { const n = rng.int(3, 6), u = rng.pick([1.5, 2, 2.5, 3, 4]); const m = rng.int(7, 15); const a = u * m; return { q: `Si ${n} cuadernos cuestan ${fmt(n * u)} €, ¿cuánto cuestan ${m} cuadernos (en €)?`, a, exp: `Cada cuaderno cuesta ${fmt(u)} €; ${m} × ${fmt(u)} = ${fmt(a)} €.` }; });
  T.push(() => { const k = rng.int(2, 4), price = rng.int(3, 12); const pay = Math.ceil((k * price + 1) / 10) * 10 + (rng.chance(0.5) ? 10 : 0); const a = pay - k * price; return { q: `Compras ${k} libros de ${price} € y pagas con ${pay} €. ¿Cuánto te devuelven (en €)?`, a, exp: `${pay} − ${k} × ${price} = ${a} €.` }; });
  if (L >= 3) T.push(() => { const v = rng.int(4, 12) * 10, t = rng.pick([1.5, 2, 2.5, 3]); const a = v * t; return { q: `Un tren viaja a ${v} km/h durante ${fmt(t)} horas. ¿Cuántos kilómetros recorre?`, a, exp: `${v} × ${fmt(t)} = ${fmt(a)} km.` }; });
  if (L >= 3) T.push(() => { const x = rng.int(4, 9), y = rng.int(5, 9), target = rng.int(6, 8); const a = target * 3 - x - y; if (a < 0 || a > 10) return null; return { q: `En tres exámenes, Laura saca ${x}, ${y} y una tercera nota. Si su media es ${target}, ¿qué nota sacó en el tercero?`, a, exp: `La suma debe ser ${target} × 3 = ${target * 3}; ${target * 3} − ${x} − ${y} = ${a}.` }; });
  if (L >= 4) T.push(() => { const a1 = rng.int(1, 4), b1 = rng.int(1, 4) + a1, unit = rng.int(3, 15) * 10; const total = (a1 + b1) * unit; const a = a1 * unit; return { q: `Dos socias se reparten ${total} € en proporción ${a1}:${b1}. ¿Cuánto recibe la que menos recibe (en €)?`, a, exp: `${total} / ${a1 + b1} = ${unit} € por parte; ${a1} partes = ${a} €.` }; });
  if (L >= 5) T.push(() => { const d = rng.int(6, 24) * 10, v = rng.pick([40, 60, 80, 120]); const a = d / v * 60; if (!Number.isInteger(a)) return null; return { q: `Un coche recorre ${d} km a ${v} km/h constantes. ¿Cuántos minutos tarda?`, a, exp: `${d} / ${v} = ${fmt(d / v)} h = ${a} min.` }; });
  if (L >= 5) T.push(() => { const b = rng.int(8, 30), dlt = rng.int(2, 12); const s = 2 * b + dlt; return { q: `La suma de las edades de Iván y Teresa es ${s}. Iván tiene ${dlt} años más que Teresa. ¿Cuántos años tiene Teresa?`, a: b, exp: `(${s} − ${dlt}) / 2 = ${b}.` }; });
  if (L >= 6) T.push(() => { const p0 = rng.int(2, 10) * 20, pc = rng.pick([10, 15, 20, 25, 50]); const p1 = p0 * (1 + pc / 100); return { q: `El precio de un producto pasa de ${p0} € a ${fmt(p1)} €. ¿Qué porcentaje ha subido?`, a: pc, exp: `Subida: ${fmt(p1 - p0)} €; ${fmt(p1 - p0)} / ${p0} = ${pc} %.` }; });
  if (L >= 7) T.push(() => { const [x, y, a] = rng.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [6, 3, 2]]); return { q: `Un grifo llena un depósito en ${x} horas y otro en ${y} horas. ¿Cuántas horas tardan abiertos a la vez?`, a, exp: `En una hora llenan 1/${x} + 1/${y} = 1/${a} del depósito → ${a} h.` }; });
  if (L >= 8) T.push(() => { const c = rng.int(2, 8) * 100, r = rng.pick([2, 4, 5, 10]), y = rng.int(2, 3); const a = Math.round(c * (1 + r / 100) ** y * 100) / 100; return { q: `Depositas ${c} € al ${r} % de interés compuesto anual. ¿Cuánto tendrás tras ${y} años (en €, con dos decimales)?`, a, tol: 0.02, exp: `${c} × ${fmt(1 + r / 100)}^${y} = ${fmt(a)} €.` }; });
  let p = null; while (!p) p = rng.pick(T)();
  return { q: p.q, input: 'number', answer: p.a, tol: p.tol ?? 0.01, exp: p.exp, displayAnswer: v => fmt(v), qClass: 'left' };
}

/* ---------- Silogismos ---------- */
const NONSENSE = ['dalpo', 'mirte', 'quento', 'brivo', 'tafle', 'lorbo', 'cuirdo', 'felpo', 'grumo', 'saldo', 'vispo', 'trelo'];
const FORMS = [
  { p: ['Todos los A son B.', 'Todos los B son C.'], c: 'Todos los A son C.', v: true, e: 'Si todo A está dentro de B y todo B dentro de C, todo A está dentro de C.' },
  { p: ['Todos los A son B.', 'Todos los C son B.'], c: 'Todos los A son C.', v: false, e: 'A y C comparten B, pero pueden no tener nada en común entre sí.' },
  { p: ['Algunos A son B.', 'Todos los B son C.'], c: 'Algunos A son C.', v: true, e: 'Los A que son B también son C.' },
  { p: ['Algunos A son B.', 'Algunos B son C.'], c: 'Algunos A son C.', v: false, e: 'Los B que son A pueden no ser los mismos B que son C.' },
  { p: ['Ningún A es B.', 'Todos los C son B.'], c: 'Ningún C es A.', v: true, e: 'Todo C es B y ningún B es A; por tanto, ningún C es A.' },
  { p: ['Todos los A son B.', 'Ningún C es A.'], c: 'Ningún C es B.', v: false, e: 'Puede haber C que sean B sin ser A.' },
  { p: ['Todos los A son B.', 'Ningún B es C.'], c: 'Ningún A es C.', v: true, e: 'Todo A es B y ningún B es C.' },
  { p: ['Todos los A son B.', 'Algunos B no son C.'], c: 'Algunos A no son C.', v: false, e: 'Los B que no son C podrían no ser A.' },
  { p: ['Algunos A no son B.', 'Todos los C son B.'], c: 'Algunos A no son C.', v: true, e: 'Los A que no son B no pueden ser C, porque todo C es B.' },
  { p: ['Ningún A es B.', 'Algunos C son B.'], c: 'Algunos C no son A.', v: true, e: 'Los C que son B no pueden ser A.' },
  { p: ['Ningún A es B.', 'Ningún B es C.'], c: 'Ningún A es C.', v: false, e: 'Dos negativas no permiten concluir nada sobre A y C.' }
];
function syllogism(rng) {
  const f = rng.pick(FORMS); const [A, B, C] = rng.sample(NONSENSE, 3);
  const sub = s => s.replace(/\b(los|Algunos|Ningún|ningún)\s([ABC])\b/g, (m, art, x) => {
    const w = { A, B, C }[x]; return art === "los" || art === "Algunos" ? `${art} ${w}s` : `${art} ${w}`;
  }).replace(/\bson ([ABC])\b/g, (m, x) => `son ${{ A, B, C }[x]}s`).replace(/\bes ([ABC])\b/g, (m, x) => `es ${{ A, B, C }[x]}`);
  return {
    pre: `<div class="text-block">${f.p.map(sub).join('<br>')}<br><b>Conclusión:</b> ${sub(f.c)}</div>`,
    q: '¿Se deduce necesariamente la conclusión?', options: ['Sí, es válida', 'No es válida'], answer: f.v ? 'Sí, es válida' : 'No es válida', exp: f.e, keys: { s: 'Sí, es válida', n: 'No es válida' }
  };
}

/* ---------- Balanza ---------- */
function balance(L, rng) {
  const [X, Y, Z] = rng.sample(['▲', '●', '■', '◆', '★'], 3);
  let lines, q, a, exp;
  if (L < 4) {
    const b = rng.int(2, 5), n = rng.int(2, 4); lines = [`1 ${X} pesa lo mismo que ${b} ${Y}`]; q = `¿Cuántos ${Y} pesan lo mismo que ${n} ${X}?`; a = n * b; exp = `${n} × ${b} = ${a}.`;
  } else if (L < 7) {
    const b = rng.int(2, 4), c = rng.int(2, 4), k = rng.int(1, 3); lines = [`1 ${X} = ${b} ${Z}`, `1 ${Z} = ${c} ${Y}`]; q = `¿Cuántos ${Y} equivalen a ${k} ${X}?`; a = k * b * c; exp = `1 ${X} = ${b} × ${c} = ${b * c} ${Y}; × ${k} = ${a}.`;
  } else {
    const y = rng.int(1, 3), x = y * rng.int(2, 4), z = x + y * rng.int(1, 3);
    lines = [`1 ${X} = ${x / y} ${Y}`, `1 ${X} + ${(z - x) / y} ${Y} = 1 ${Z}`]; const k = rng.int(2, 3);
    q = `¿Cuántos ${Y} equivalen a ${k} ${Z}?`; a = k * z / y; exp = `1 ${Z} = ${x / y} + ${(z - x) / y} = ${z / y} ${Y}; × ${k} = ${a}.`;
  }
  return { pre: `<div class="text-block center" style="font-size:20px">${lines.join('<br>')}</div>`, ...mcq(rng, q, a, numericDistractors(rng, a, 3, 1)), exp };
}

/* ---------- Código secreto ---------- */
const plainWords = MEMORY_WORDS.map(w => normalize(w).toUpperCase()).filter(w => /^[A-Z]{4,7}$/.test(w));
function encode(word, rule) {
  const A = ALPHABET; const idx = ch => A.indexOf(ch); const at = i => A[((i % A.length) + A.length) % A.length];
  switch (rule.t) {
    case 'inv': return word.split('').reverse().join('');
    case 'shift': return word.split('').map(c => at(idx(c) + rule.k)).join('');
    case 'num': return word.split('').map(c => idx(c) + 1).join('-');
    case 'pares': return word.split('').map((c, i, s) => i % 2 === 0 ? (s[i + 1] ?? c) : s[i - 1]).join('');
    case 'invShift': return word.split('').reverse().map(c => at(idx(c) + rule.k)).join('');
    case 'alt': return word.split('').map((c, i) => at(idx(c) + (i % 2 ? -1 : 1))).join('');
  }
}
const cleanCode = s => String(s).toUpperCase().replace(/Ñ/g, '#').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/#/g, 'Ñ').replace(/[^A-ZÑ0-9]/g, '');
function codeTrial(L, rng) {
  const rules = [{ t: 'inv' }, { t: 'shift', k: rng.int(1, 3) }];
  if (L >= 3) rules.push({ t: 'num' });
  if (L >= 5) rules.push({ t: 'pares' });
  if (L >= 6) rules.push({ t: 'invShift', k: rng.int(1, 2) });
  if (L >= 7) rules.push({ t: 'alt' });
  const rule = rng.pick(rules.slice(L >= 6 ? 2 : 0));
  const [w1, w2, target] = rng.sample(plainWords, 3);
  const ex = L >= 5 ? [w1, w2] : [w1];
  const desc = { inv: 'Se invierte el orden de las letras.', shift: `Cada letra avanza ${rule.k} ${rule.k === 1 ? 'posición' : 'posiciones'} en el alfabeto (con Ñ).`, num: 'Cada letra se sustituye por su posición en el alfabeto español (con Ñ).', pares: 'Se intercambian las letras de dos en dos.', invShift: `Se invierte la palabra y cada letra avanza ${rule.k} ${rule.k === 1 ? 'posición' : 'posiciones'}.`, alt: 'Las letras avanzan y retroceden una posición de forma alterna.' }[rule.t];
  const ans = encode(target, rule);
  return {
    pre: `<div class="text-block center" style="font-family:var(--mono);font-size:18px">${ex.map(w => `${w} → ${encode(w, rule)}`).join('<br>')}</div>`,
    q: `Con la misma regla, ¿cómo se escribe <b>${target}</b>?`, qText: `Codificar ${target}`, input: 'text', answer: ans,
    check: u => cleanCode(u) === cleanCode(ans), exp: desc,
    placeholder: rule.t === 'num' ? 'Ej.: 3-1-19' : 'Escribe el código'
  };
}

export default [
  {
    id: 'series-numericas', name: 'Series numéricas', cat: 'logica', skills: ['logica'], family: 'series', format: 'serie numérica',
    desc: 'Descubre la regla que sigue una serie y calcula el siguiente número.',
    how: 'Analiza la serie y elige (o escribe) el número que continúa. Las reglas se vuelven más complejas al subir de nivel.',
    estMin: 3, speedWeight: 0.2, pausable: true,
    build(L, rng) {
      const n = 6; const trials = Array.from({ length: n }, () => {
        const s = numberSeries(L, rng); const q = `${s.terms.join(',  ')},  ?`;
        if (L >= 6 && rng.chance(0.5)) return { q, qClass: 'big', input: 'number', answer: s.next, exp: s.rule };
        return mcq(rng, q, s.next, numericDistractors(rng, s.next), { qClass: 'big', exp: s.rule, short: true, cols: 'four' });
      });
      return { kernel: 'quiz', cfg: { trials }, limitMs: lv(L, 210, 170) * 1000, targetMs: lv(L, 120, 100) * 1000, params: `${n} series` };
    }
  },
  {
    id: 'series-letras', name: 'Series de letras', cat: 'logica', skills: ['logica'], family: 'series', format: 'serie alfabética',
    desc: 'Continúa series de letras basadas en saltos regulares del alfabeto (con Ñ).',
    how: 'Identifica el patrón de saltos en el alfabeto español (incluye la Ñ) y elige la letra siguiente.',
    estMin: 2.5, speedWeight: 0.2, pausable: true,
    build(L, rng) {
      const trials = Array.from({ length: 6 }, () => { const s = letterSeries(L, rng); return mcq(rng, `${s.seq.join('  ')}  ?`, s.next, s.dis, { qClass: 'big', exp: s.rule, short: true, cols: 'four' }); });
      return { kernel: 'quiz', cfg: { trials, header: `<div class="xs faint center" style="font-family:var(--mono);letter-spacing:.12em">${ALPHABET.join(' ')}</div>` }, limitMs: 180000, targetMs: 100000, params: '6 series' };
    }
  },
  {
    id: 'matrices', name: 'Matrices de patrones', cat: 'logica', skills: ['logica'], family: 'patrones-abstractos', format: 'matriz 3×3',
    desc: 'Completa una matriz de figuras siguiendo las reglas de filas y columnas.',
    how: 'Observa cómo cambian la figura, la cantidad y el color por filas y columnas. Elige la casilla que falta.',
    estMin: 3, speedWeight: 0.15, pausable: true,
    build(L, rng) {
      const trials = Array.from({ length: 6 }, () => matrixTrial(L, rng));
      return { kernel: 'quiz', cfg: { trials }, limitMs: 240000, targetMs: 120000, params: L < 4 ? '1 regla' : L < 7 ? '2 reglas' : '3 reglas' };
    }
  },
  {
    id: 'acertijos', name: 'Acertijos lógicos', cat: 'logica', skills: ['problemas', 'logica'], family: 'acertijos', format: 'acertijo',
    desc: 'Problemas breves que exigen leer con cuidado y evitar la respuesta intuitiva incorrecta.',
    how: 'Lee el enunciado con calma: muchos acertijos tienen una respuesta intuitiva que es incorrecta. No hay prisa.',
    estMin: 3, speedWeight: 0.05, pausable: true,
    build(L, rng) {
      const b = band(L); const pool = RIDDLES.filter(r => r.d <= b && r.d >= b - 1);
      const chosen = fresh('riddles', pool, L < 4 ? 4 : 5, rng);
      const trials = chosen.map(r => mcq(rng, r.q, r.options[0], r.options.slice(1), { qClass: 'left', exp: r.exp }));
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 45000, params: `${trials.length} acertijos`, contentIds: chosen.map(c => c.id) };
    }
  },
  {
    id: 'deduccion', name: 'Deducción y orden', cat: 'logica', skills: ['logica'], family: 'deduccion', format: 'ordenación',
    desc: 'Ordena personas a partir de pistas relativas y responde quién ocupa cada lugar.',
    how: 'Lee las pistas y reconstruye mentalmente el orden. Algunas pistas están formuladas al revés («menos que»).',
    estMin: 3, speedWeight: 0.15, pausable: true,
    build(L, rng) {
      const trials = Array.from({ length: 5 }, () => { const t = deductionTrial(L, rng); return { ...t, q: t.q2 }; });
      return { kernel: 'quiz', cfg: { trials }, limitMs: 240000, targetMs: 130000, params: `${Math.min(6, lv(L, 3, 6))} personas` };
    }
  },
  {
    id: 'problemas-matematicos', name: 'Problemas matemáticos', cat: 'logica', skills: ['problemas', 'calculo'], family: 'problemas-numericos', format: 'problema verbal',
    desc: 'Problemas cotidianos de porcentajes, proporciones, velocidades y edades.',
    how: 'Plantea el problema y escribe el resultado numérico (puedes usar coma decimal).',
    estMin: 3.5, speedWeight: 0.1, pausable: true,
    build(L, rng) {
      const trials = Array.from({ length: 4 }, () => wordProblem(L, rng));
      return { kernel: 'quiz', cfg: { trials }, limitMs: 300000, targetMs: 160000, params: '4 problemas' };
    }
  },
  {
    id: 'pensamiento-lateral', name: 'Pensamiento lateral', cat: 'creatividad', skills: ['creatividad', 'problemas'], family: 'lateral', format: 'enigma',
    desc: 'Enigmas cuya solución exige abandonar la interpretación más obvia.',
    how: 'Cuestiona las suposiciones del enunciado. La explicación aparece tras responder.',
    estMin: 2.5, speedWeight: 0, pausable: true,
    build(L, rng) {
      const b = band(L); const pool = LATERAL.filter(r => r.d <= b);
      const chosen = fresh('lateral', pool, 4, rng);
      const trials = chosen.map(r => mcq(rng, r.q, r.options[0], r.options.slice(1), { qClass: 'left', exp: r.exp }));
      return { kernel: 'quiz', cfg: { trials }, targetMs: trials.length * 40000, params: `${trials.length} enigmas`, contentIds: chosen.map(c => c.id) };
    }
  },
  {
    id: 'silogismos', name: 'Silogismos', cat: 'logica', skills: ['logica'], family: 'validez-logica', format: 'validez',
    desc: 'Decide si una conclusión se deduce necesariamente de dos premisas con palabras inventadas.',
    how: 'Las palabras son inventadas a propósito: juzga solo la estructura lógica. Teclas: S (sí) y N (no).',
    estMin: 2.5, speedWeight: 0.2, pausable: true,
    build(L, rng) {
      const n = lv(L, 6, 10); const trials = Array.from({ length: n }, () => syllogism(rng));
      return { kernel: 'quiz', cfg: { trials }, limitMs: n * lv(L, 30, 18) * 1000, targetMs: n * lv(L, 18, 11) * 1000, params: `${n} silogismos` };
    }
  },
  {
    id: 'balanza', name: 'Balanzas', cat: 'logica', skills: ['problemas', 'logica'], family: 'equivalencias', format: 'equivalencias',
    desc: 'Deduce equivalencias de peso entre figuras.',
    how: 'Usa las igualdades dadas para calcular la equivalencia que se pregunta.',
    estMin: 2.5, speedWeight: 0.15, pausable: true,
    build(L, rng) {
      const trials = Array.from({ length: 5 }, () => balance(L, rng));
      return { kernel: 'quiz', cfg: { trials }, limitMs: 200000, targetMs: 100000, params: L < 4 ? '1 igualdad' : '2 igualdades' };
    }
  },
  {
    id: 'codigo-secreto', name: 'Código secreto', cat: 'logica', skills: ['problemas', 'logica'], family: 'reglas-ocultas', format: 'descifrado',
    desc: 'Descubre la regla de codificación a partir de ejemplos y aplícala a una palabra nueva.',
    how: 'Compara la palabra original con su código, deduce la regla y escribe el código de la nueva palabra.',
    estMin: 3, speedWeight: 0.1, pausable: true,
    build(L, rng) {
      const trials = Array.from({ length: 4 }, () => codeTrial(L, rng));
      return { kernel: 'quiz', cfg: { trials, header: `<div class="xs faint center" style="font-family:var(--mono);letter-spacing:.1em">${ALPHABET.join(' ')}</div>` }, limitMs: 300000, targetMs: 150000, params: '4 códigos' };
    }
  }
];
