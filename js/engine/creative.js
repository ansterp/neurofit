// Evaluación flexible de respuestas abiertas.
// Principio: ninguna idea válida se marca como incorrecta. Se valoran cantidad,
// originalidad (frente a respuestas habituales), variedad y elaboración.
// Opcionalmente, un servidor propio con IA puede complementar la valoración
// (la clave API vive en ese servidor, nunca en el navegador).

import { normalize, clamp, mean } from '../core/utils.js';

const STOP = new Set('de la el los las un una unos unas y o a en con para por que se su sus al del lo le les mas muy como es son ser hacer usar usarlo usarla sirve servir poner tener mi tu me te nos no si ya hay pero tambien cuando donde todo toda todos'.split(' '));
const tokens = s => normalize(s).split(' ').filter(w => w.length > 2 && !STOP.has(w));
const stem = w => w.replace(/(aciones|acion|amente|mente|ando|iendo|ados|idas|idos|adas|ado|ida|ido|ada|ar|er|ir|es|s)$/, '').slice(0, 7);

function looksValid(s) {
  const n = normalize(s);
  if (n.replace(/\s/g, '').length < 3) return false;
  if (!/[aeiou]/.test(n)) return false;
  if (/(.)\1{3,}/.test(n)) return false; // «aaaa»
  return true;
}
function similar(a, b) {
  const A = new Set(tokens(a).map(stem)), B = new Set(tokens(b).map(stem));
  if (!A.size || !B.size) return normalize(a) === normalize(b);
  let inter = 0; A.forEach(x => { if (B.has(x)) inter++; });
  return inter / Math.min(A.size, B.size) >= 0.75;
}

/** Evalúa una lista de ideas. opts: { common:[raíces habituales], target } */
export function evaluateList(entries, opts = {}) {
  const target = opts.target || 8;
  const common = (opts.common || []).map(c => stem(normalize(c)));
  const items = []; const valid = [];
  for (const e of entries) {
    if (!looksValid(e)) { items.push({ q: e, user: e, answer: '', ok: null, note: 'No se ha podido interpretar como idea', tag: 'invalida' }); continue; }
    if (valid.some(v => similar(v, e))) { items.push({ q: e, user: e, answer: '', ok: null, note: 'Muy parecida a otra idea anterior', tag: 'repetida' }); continue; }
    const toks = tokens(e).map(stem);
    const isCommon = toks.some(t => common.some(c => c && (t.startsWith(c) || c.startsWith(t)) && Math.min(t.length, c.length) >= 4));
    valid.push(e);
    items.push({ q: e, user: e, answer: '', ok: true, note: isCommon ? 'Idea habitual' : 'Idea original', tag: isCommon ? 'habitual' : 'original' });
  }
  const n = valid.length;
  const original = items.filter(i => i.tag === 'original').length;
  // Variedad: número de «focos» distintos (primera palabra con contenido de cada idea).
  const heads = new Set(valid.map(v => stem(tokens(v)[0] || normalize(v))));
  const avgWords = mean(valid.map(v => v.trim().split(/\s+/).length)) || 0;
  const b = {
    cantidad: clamp(n / target, 0, 1),
    originalidad: n ? original / n : 0,
    variedad: n ? clamp(heads.size / n, 0, 1) : 0,
    elaboracion: clamp((avgWords - 1) / 5, 0, 1)
  };
  const score = n ? 0.35 * b.cantidad + 0.3 * b.originalidad + 0.2 * b.variedad + 0.15 * b.elaboracion : 0;
  return { score, breakdown: b, items, valid: n, original, total: entries.length };
}

/** Evalúa un texto libre (continuación de historia). opts: { required:[], target } */
export function evaluateText(text, opts = {}) {
  const words = text.trim() ? text.trim().split(/\s+/) : [];
  const target = opts.target || 80;
  const req = opts.required || [];
  const norm = normalize(text);
  const used = req.filter(r => norm.includes(stem(normalize(r)).slice(0, Math.max(4, stem(normalize(r)).length))));
  const types = new Set(words.map(w => normalize(w)).filter(Boolean));
  const sentences = text.split(/[.!?…]+/).filter(s => s.trim().split(/\s+/).length >= 3).length;
  const connectors = ['entonces', 'sin embargo', 'de pronto', 'mientras', 'aunque', 'porque', 'despues', 'finalmente', 'pero', 'cuando', 'al final', 'de repente', 'por eso'].filter(c => norm.includes(c)).length;
  const b = {
    extension: clamp(words.length / target, 0, 1),
    palabras_clave: req.length ? used.length / req.length : 1,
    riqueza_lexica: words.length ? clamp((types.size / words.length - 0.35) / 0.35, 0, 1) : 0,
    estructura: clamp((sentences / 4) * 0.7 + (connectors / 3) * 0.3, 0, 1)
  };
  const score = words.length < 5 ? 0 : 0.3 * b.extension + 0.3 * b.palabras_clave + 0.2 * b.riqueza_lexica + 0.2 * b.estructura;
  const items = req.map(r => ({ q: `Uso de «${r}»`, user: used.includes(r) ? 'Incluida' : 'No aparece', answer: 'Incluida', ok: used.includes(r) }));
  items.push({ q: 'Extensión', user: `${words.length} palabras`, answer: `≈ ${target} palabras`, ok: words.length >= target * 0.8 });
  return { score, breakdown: b, items, words: words.length };
}

/** Fluidez verbal por letra inicial. */
export function evaluateFluency(entries, letter, target) {
  const L = normalize(letter);
  const roots = new Set(); const items = []; let valid = 0;
  for (const e of entries) {
    const w = normalize(e).split(' ')[0] || '';
    let note = '', ok = true;
    if (!w.startsWith(L)) { ok = false; note = `No empieza por ${letter.toUpperCase()}`; }
    else if (w.length < 3 || !/[aeiou]/.test(w)) { ok = false; note = 'Demasiado corta'; }
    else if (normalize(e).split(' ').length > 2) { ok = false; note = 'Debe ser una sola palabra'; }
    else if (roots.has(w.slice(0, 5))) { ok = null; note = 'Misma familia que otra palabra'; }
    if (ok) { roots.add(w.slice(0, 5)); valid++; }
    items.push({ q: e, user: e, answer: '', ok, note: note || 'Válida' });
  }
  return { score: clamp(valid / target, 0, 1), breakdown: { cantidad: clamp(valid / target, 0, 1) }, items, valid };
}

/**
 * Corrección opcional con IA a través de un servidor propio.
 * Se envía solo el enunciado y las respuestas. Si falla, se usa la evaluación local.
 */
export async function aiEvaluate(endpoint, payload, timeoutMs = 15000) {
  if (!endpoint) return null;
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, language: 'es' }), signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (typeof data.score !== 'number') throw new Error('Respuesta sin puntuación');
    const n = v => clamp(v > 1 ? v / 100 : v, 0, 1);
    const bd = data.breakdown ? Object.fromEntries(Object.entries(data.breakdown).filter(([, v]) => typeof v === "number").map(([k, v]) => [k, n(v)])) : null;
    return { score: n(data.score), breakdown: bd, feedback: data.feedback || '', items: data.items || null };
  } catch (e) {
    return { error: e.name === 'AbortError' ? 'Tiempo de espera agotado' : e.message };
  } finally { clearTimeout(t); }
}

export const BREAKDOWN_LABELS = {
  cantidad: 'Cantidad', originalidad: 'Originalidad', variedad: 'Variedad', elaboracion: 'Elaboración',
  extension: 'Extensión', palabras_clave: 'Palabras clave', riqueza_lexica: 'Riqueza léxica', estructura: 'Estructura', relevancia: 'Relevancia'
};
