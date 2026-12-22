// Utilidades generales: DOM, aleatoriedad reproducible, fechas y formato.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function on(root, event, selector, handler) {
  root.addEventListener(event, e => {
    const target = e.target.closest(selector);
    if (target && root.contains(target)) handler(e, target);
  });
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const round = (v, d = 0) => { const f = 10 ** d; return Math.round(v * f) / f; };
export const sum = arr => arr.reduce((a, b) => a + b, 0);
export const mean = arr => arr.length ? sum(arr) / arr.length : null;
export const median = arr => {
  if (!arr.length) return null;
  const s = [...arr].sort((a, b) => a - b); const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export function stdev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(sum(arr.map(x => (x - m) ** 2)) / (arr.length - 1));
}
export function linreg(points) { // [{x,y}] -> pendiente
  if (points.length < 2) return 0;
  const mx = mean(points.map(p => p.x)), my = mean(points.map(p => p.y));
  let num = 0, den = 0;
  for (const p of points) { num += (p.x - mx) * (p.y - my); den += (p.x - mx) ** 2; }
  return den ? num / den : 0;
}

export function uid(prefix = '') {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function debounce(fn, ms = 200) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/* ---------- Aleatoriedad con semilla (mulberry32) ---------- */
export function makeRng(seed = Date.now()) {
  let a = (typeof seed === 'string' ? hashStr(seed) : seed) >>> 0;
  const next = () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const rng = {
    seed,
    next,
    int: (min, max) => Math.floor(next() * (max - min + 1)) + min,
    float: (min, max) => next() * (max - min) + min,
    pick: arr => arr[Math.floor(next() * arr.length)],
    chance: p => next() < p,
    shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    sample(arr, n) { return rng.shuffle(arr).slice(0, n); },
    weighted(items, weightFn) {
      const ws = items.map(weightFn); const total = sum(ws);
      if (total <= 0) return rng.pick(items);
      let r = next() * total;
      for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
      return items[items.length - 1];
    }
  };
  return rng;
}
export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/* ---------- Texto ---------- */
export function normalize(s) {
  // Las tildes se ignoran, pero la ñ es una letra distinta de la n («peña» no es «pena»).
  return String(s ?? '').toLowerCase().normalize('NFD').replace(/n\u0303/g, '\u00f1').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zñ0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
export function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
/** Coincidencia tolerante: ignora tildes y admite 1 error tipográfico en palabras largas. */
export function fuzzyEq(a, b) {
  const x = normalize(a), y = normalize(b);
  if (!x || !y) return false;
  if (x === y) return true;
  if (y.length >= 6) return levenshtein(x, y) <= 1;
  return false;
}
export const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

/* ---------- Fechas ---------- */
const pad = n => String(n).padStart(2, '0');
export function dayKey(d = new Date()) {
  d = new Date(d);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function fromDayKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
export function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
export function startOfDay(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
export function weekStart(d = new Date()) { // lunes
  const x = startOfDay(d); const dow = (x.getDay() + 6) % 7; x.setDate(x.getDate() - dow); return x;
}
export function daysBetween(a, b) { return Math.round((startOfDay(b) - startOfDay(a)) / 86400000); }

const dtf = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const dshort = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
const dfull = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const dtime = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });
export const fmtDateLong = d => cap(dtf.format(new Date(d)));
export const fmtDateShort = d => dshort.format(new Date(d)).replace('.', '');
export const fmtDateFull = d => dfull.format(new Date(d));
export const fmtTime = d => dtime.format(new Date(d));

export function fmtClock(ms) {
  const neg = ms < 0; ms = Math.abs(ms);
  const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60);
  const out = h ? `${h}:${pad(m % 60)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`;
  return neg ? '-' + out : out;
}
export function fmtDuration(ms) {
  const min = Math.round(ms / 60000);
  if (ms < 60000) return `${Math.max(0, Math.round(ms / 1000))} s`;
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
export function fmtSecs(ms) { return `${round(ms / 1000, 1).toLocaleString('es-ES')} s`; }
export const fmtNum = (n, d = 0) => n == null || Number.isNaN(n) ? '—' : round(n, d).toLocaleString('es-ES', { maximumFractionDigits: d });
export const fmtPct = (x, d = 0) => x == null || Number.isNaN(x) ? '—' : `${round(x * 100, d).toLocaleString('es-ES')} %`;
export function fmtDelta(v, d = 0, suffix = '') {
  if (v == null || Number.isNaN(v)) return '';
  const r = round(v, d);
  if (r === 0) return `= 0${suffix}`;
  return `${r > 0 ? '+' : '−'}${Math.abs(r).toLocaleString('es-ES')}${suffix}`;
}
export function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
}
export function plural(n, one, many) { return `${n} ${n === 1 ? one : many}`; }
