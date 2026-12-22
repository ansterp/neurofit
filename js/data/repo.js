// Repositorio: única puerta de acceso a los datos del usuario.
// Mantiene una caché en memoria y escribe en el adaptador (IndexedDB hoy,
// remoto mañana). Las vistas nunca tocan IndexedDB directamente.

import { IdbAdapter, STORES } from './idb-adapter.js';
import { DIFF, MIN_LEVEL, MAX_LEVEL } from '../core/constants.js';
import { ageAdjust } from '../core/age.js';

export const SCHEMA_VERSION = 1;

const listeners = new Set();
export const onChange = fn => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = what => listeners.forEach(fn => { try { fn(what); } catch (e) { console.error(e); } });

const cache = { kv: {}, results: [], sessions: [], assessments: [], reports: [] };
let adapter = null;

export const DEFAULT_PROFILE = () => ({
  name: '',
  onboarded: false,
  createdAt: Date.now(),
  capacities: [],              // [{ id, priority: 1..3 }]
  difficulty: 'intermedio',
  dailyMinutes: 15,
  weeklyDays: 5,
  theme: 'auto',
  feedback: true,              // feedback inmediato tras cada respuesta
  autoPause: true,             // pausar al cambiar de pestaña cuando el ejercicio lo admita
  aiEndpoint: '',              // URL de un servidor propio (opcional)
  categoryOffset: {},          // ajuste manual por categoría (−2..+2)
  age: null,                   // edad (opcional): adapta tiempos y nivel de partida
  adaptAge: true,              // aplicar la adaptación por edad
  largeText: false             // letra más grande
});

export async function init() {
  adapter = await new IdbAdapter().open();
  cache.kv = await adapter.getAllKV();
  for (const s of STORES.filter(s => s !== 'kv')) cache[s] = await adapter.getAll(s);
  cache.results.sort((a, b) => a.endedAt - b.endedAt);
  cache.sessions.sort((a, b) => a.startedAt - b.startedAt);
  cache.assessments.sort((a, b) => a.date - b.date);
  cache.reports.sort((a, b) => a.weekStart - b.weekStart);
  if (!cache.kv.profile) await setKV('profile', DEFAULT_PROFILE());
  else cache.kv.profile = { ...DEFAULT_PROFILE(), ...cache.kv.profile };
}

/* ---------- Clave/valor ---------- */
export const getKV = (k, fallback = null) => cache.kv[k] ?? fallback;
export async function setKV(k, v) { cache.kv[k] = v; await adapter.put('kv', v, k); emit(k); }

export const profile = () => cache.kv.profile;
export async function saveProfile(patch) { await setKV('profile', { ...profile(), ...patch }); }
/** Nivel de partida: el elegido al empezar, algo más suave según la edad. */
export const baseLevel = () => Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, (DIFF[profile().difficulty]?.level ?? 4.5) + ageAdjust(profile().age, { adapt: profile().adaptAge !== false }).levelOffset));
export const agePrefs = () => ageAdjust(profile().age, { adapt: profile().adaptAge !== false });

/** Niveles adaptativos por ejercicio: { [exerciseId]: { level, n, last, recent:[score] } } */
export const levels = () => cache.kv.levels || {};
export async function saveLevels(l) { await setKV('levels', l); }

/* ---------- Resultados ---------- */
export const results = () => cache.results;
export async function addResult(r) { cache.results.push(r); await adapter.put('results', r); emit('results'); }

/* ---------- Sesiones ---------- */
export const sessions = () => cache.sessions;
export async function saveSession(s) {
  const i = cache.sessions.findIndex(x => x.id === s.id);
  if (i >= 0) cache.sessions[i] = s; else cache.sessions.push(s);
  await adapter.put('sessions', s); emit('sessions');
}

/* ---------- Evaluaciones ---------- */
export const assessments = () => cache.assessments;
export async function saveAssessment(a) {
  const i = cache.assessments.findIndex(x => x.id === a.id);
  if (i >= 0) cache.assessments[i] = a; else cache.assessments.push(a);
  await adapter.put('assessments', a); emit('assessments');
}

/* ---------- Informes ---------- */
export const reports = () => cache.reports;
export async function saveReport(r) {
  const i = cache.reports.findIndex(x => x.id === r.id);
  if (i >= 0) cache.reports[i] = r; else { cache.reports.push(r); cache.reports.sort((a, b) => a.weekStart - b.weekStart); }
  await adapter.put('reports', r); emit('reports');
}

/* ---------- Copias de seguridad ---------- */
export function exportAll() {
  return {
    app: 'NEUROFIT', schema: SCHEMA_VERSION, exportedAt: new Date().toISOString(),
    data: {
      kv: Object.entries(cache.kv).filter(([k]) => k !== 'activeSession').map(([key, value]) => ({ key, value })),
      results: cache.results, sessions: cache.sessions, assessments: cache.assessments, reports: cache.reports
    }
  };
}

export function validateBackup(obj) {
  if (!obj || obj.app !== 'NEUROFIT' || !obj.data) return 'El archivo no es una copia de seguridad de NEUROFIT.';
  if (obj.schema > SCHEMA_VERSION) return 'La copia procede de una versión más reciente de NEUROFIT.';
  for (const s of ['results', 'sessions', 'assessments', 'reports', 'kv']) if (!Array.isArray(obj.data[s])) return `Falta la sección «${s}» en la copia.`;
  return null;
}

/** mode: 'replace' sustituye todo; 'merge' añade registros que no existan. */
export async function importAll(obj, mode = 'replace') {
  const err = validateBackup(obj); if (err) throw new Error(err);
  const d = obj.data;
  if (mode === 'replace') {
    for (const s of STORES) await adapter.clear(s);
    await adapter.bulkPut('kv', d.kv);
    for (const s of ['results', 'sessions', 'assessments', 'reports']) await adapter.bulkPut(s, d[s]);
  } else {
    for (const s of ['results', 'sessions', 'assessments', 'reports']) {
      const have = new Set(cache[s].map(x => x.id));
      await adapter.bulkPut(s, d[s].filter(x => !have.has(x.id)));
    }
    await adapter.bulkPut('kv', mergeKV(cache.kv, d.kv));
  }
  await init();
  emit('all');
}

export async function resetAll() {
  for (const s of STORES) await adapter.clear(s);
  await init();
  emit('all');
}

export function storageSummary() {
  return { results: cache.results.length, sessions: cache.sessions.length, assessments: cache.assessments.length, reports: cache.reports.length };
}

/**
 * Combina los datos clave/valor de una copia con los actuales: conserva lo
 * local y añade lo que falte (niveles con más práctica, logros, repasos…).
 */
function mergeKV(local, incoming) {
  const out = [];
  for (const { key, value } of incoming) {
    const cur = local[key];
    if (key === 'activeSession' || key === 'activeExercise') continue;
    if (cur == null) { out.push({ key, value }); continue; }
    if (key === 'profile') {
      // Un perfil local sin configurar (dispositivo nuevo) se sustituye por el de la copia.
      if (!cur.onboarded && value?.onboarded) out.push({ key, value });
    } else if (key === 'levels') {
      const m = { ...cur };
      for (const [id, l] of Object.entries(value || {})) if (!m[id] || (l.n || 0) > (m[id].n || 0)) m[id] = l;
      out.push({ key, value: m });
    } else if (key === 'achievements') {
      const m = { ...value, ...cur };
      for (const [id, t] of Object.entries(value || {})) if (cur[id] && t < cur[id]) m[id] = t;
      out.push({ key, value: m });
    } else if (key === 'memoryBank') {
      const ids = new Set((cur.items || []).map(i => i.id));
      out.push({ key, value: { items: [...(cur.items || []), ...(value?.items || []).filter(i => !ids.has(i.id))] } });
    } else if (key === 'usedContent' || key === 'capSeed') {
      const m = { ...value };
      for (const [k, v] of Object.entries(cur)) m[k] = typeof v === 'object' && v ? { ...(value?.[k] || {}), ...v } : v;
      out.push({ key, value: m });
    }
  }
  return out;
}
