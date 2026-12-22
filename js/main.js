// Punto de entrada: inicializa datos, enrutador y estructura de la aplicación.
import * as repo from './data/repo.js';
import { icon, logoMark } from './core/icons.js';
import { esc } from './core/utils.js';
import { computeXP } from './engine/gamification.js';
import { generatePending } from './engine/reports.js';
import { activeSession, dropStaleExercise } from './engine/session.js';
import { getExercise } from './exercises/registry.js';
import { initChartTips } from './ui/charts.js';
import { toast, modal, confirmDialog, applyTextSize } from './ui/ui.js';

const NAV = [
  { id: 'inicio', label: 'Inicio', icon: 'home' },
  { id: 'entrenar', label: 'Entrenar', icon: 'play' },
  { id: 'biblioteca', label: 'Biblioteca', icon: 'library' },
  { sep: true },
  { id: 'progreso', label: 'Mi progreso', icon: 'trending' },
  { id: 'estadisticas', label: 'Estadísticas', icon: 'chart' },
  { id: 'historial', label: 'Historial', icon: 'history' },
  { id: 'informes', label: 'Informes semanales', icon: 'report' },
  { id: 'objetivos', label: 'Objetivos y logros', icon: 'target' },
  { id: 'bienestar', label: 'Cuídate', icon: 'heart' },
  { sep: true },
  { id: 'ajustes', label: 'Configuración', icon: 'settings' }
];
const MOBILE = ['inicio', 'entrenar', 'progreso', 'estadisticas'];

const VIEWS = {
  inicio: () => import('./views/dashboard.js'),
  entrenar: () => import('./views/train.js'),
  sesion: () => import('./views/session.js'),
  ejercicio: () => import('./views/single.js'),
  biblioteca: () => import('./views/library.js'),
  progreso: () => import('./views/progress.js'),
  estadisticas: () => import('./views/stats.js'),
  historial: () => import('./views/history.js'),
  informes: () => import('./views/reports.js'),
  objetivos: () => import('./views/goals.js'),
  bienestar: () => import('./views/wellbeing.js'),
  ajustes: () => import('./views/settings.js'),
  evaluacion: () => import('./views/assessment.js'),
  bienvenida: () => import('./views/onboarding.js')
};

let cleanup = null;
let renderToken = 0;

export function navigate(path) { if (location.hash !== `#/${path}`) location.hash = `#/${path}`; else route(); }

export function applyTheme(pref = repo.profile()?.theme || 'auto') {
  try { localStorage.setItem('nf-theme', pref); } catch (e) { /* almacenamiento local no disponible */ }
  const dark = pref === 'dark' || (pref === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0E0F13' : '#5B4BDB');
  applyTextSize(!!repo.profile()?.largeText);
}

function shellHtml(active) {
  const xp = computeXP();
  const navItem = n => n.sep ? '<div class="nav-sep"></div>' : `<a class="nav-item ${active === n.id ? 'active' : ''}" href="#/${n.id}">${icon(n.icon)}<span>${n.label}</span></a>`;
  return `<div class="shell">
    <aside class="sidebar">
      <a class="brand" href="#/inicio">${logoMark('brand-mark')}<span class="brand-name">NEUROFIT</span></a>
      <nav class="col" style="gap:2px">${NAV.map(navItem).join('')}</nav>
      <div class="sidebar-foot">
        <a class="level-chip" href="#/objetivos" title="Nivel de experiencia (constancia)"><div class="lv">${xp.level}</div><div class="meta">Nivel ${xp.level} · ${xp.xp} XP<div class="bar"><i style="width:${Math.round(xp.pct * 100)}%"></i></div></div></a>
        <button class="btn ghost sm block mt" data-act="theme">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')} Tema ${document.documentElement.dataset.theme === 'dark' ? 'claro' : 'oscuro'}</button>
      </div>
    </aside>
    <div class="main grow">
      <header class="topbar"><a class="brand" href="#/inicio">${logoMark('brand-mark')}<span class="brand-name">NEUROFIT</span></a>
        <div class="row"><button class="icon-btn" data-act="theme" aria-label="Cambiar tema">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button></div></header>
      <main class="content"><div id="banner"></div><div id="view"></div></main>
    </div>
    <nav class="bottom-nav">${MOBILE.map(id => { const n = NAV.find(x => x.id === id); return `<button class="${active === id ? 'active' : ''}" data-go="${id}">${icon(n.icon)}<span>${n.label.replace('Mi progreso', 'Progreso').replace('Estadísticas', 'Datos')}</span></button>`; }).join('')}
      <button data-act="more" class="${MOBILE.includes(active) ? '' : 'active'}">${icon('menu')}<span>Más</span></button></nav>
  </div>`;
}

function banner(active, params = []) {
  const s = activeSession();
  const el = document.getElementById('banner'); if (!el) return;
  // Ejercicio de práctica libre a medias (sin sesión): permite retomarlo desde cualquier pantalla.
  const ae = repo.getKV('activeExercise');
  if (!s && ae && !ae.sessionId && ae.phase === 'running' && !(active === 'ejercicio' && params[0] === ae.exId)) {
    const def = getExercise(ae.exId);
    if (def) { el.innerHTML = `<div class="session-banner">${icon('pause')}<span class="grow">Ejercicio a medias: ${esc(def.name)}</span><button class="btn sm ghost" data-discard-ex>Descartar</button><a class="btn sm primary" href="#/ejercicio/${def.id}">Continuar</a></div>`;
      el.querySelector('[data-discard-ex]').onclick = async () => {
        if (!await confirmDialog({ title: 'Descartar ejercicio', text: `Se descartará «${esc(def.name)}» a medias. No se guardará ningún resultado.`, ok: 'Descartar', danger: true })) return;
        await repo.setKV('activeExercise', null); banner(active, params);
      }; return; }
  }
  if (!s || active === 'sesion') { el.innerHTML = ''; return; }
  const done = s.items.filter(i => i.status !== 'pending').length;
  el.innerHTML = `<div class="session-banner">${icon('play')}<span class="grow">${s.type === 'assessment' ? 'Evaluación' : 'Sesión'} en curso · ${done}/${s.items.length} ejercicios</span><a class="btn sm primary" href="#/sesion">Continuar</a></div>`;
}

async function route() {
  const token = ++renderToken;
  const [name = 'inicio', ...params] = location.hash.replace(/^#\/?/, '').split('/');
  const prof = repo.profile();
  let view = VIEWS[name] ? name : 'inicio';
  if (!prof.onboarded && view !== 'evaluacion' && view !== 'sesion') view = 'bienvenida';
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  const app = document.getElementById('app');
  const full = view === 'bienvenida';
  if (full) app.innerHTML = '<div id="view"></div>';
  else {
    const navActive = ['sesion', 'ejercicio'].includes(view) ? 'entrenar' : view === 'evaluacion' ? 'progreso' : view;
    app.innerHTML = shellHtml(navActive);
    banner(view, params);
  }
  const root = document.getElementById('view');
  try {
    const mod = await VIEWS[view]();
    if (token !== renderToken) return;
    root.classList.add('view-enter');
    cleanup = (await mod.render(root, params.map(decodeURIComponent), { navigate })) || null;
    window.scrollTo({ top: 0 });
  } catch (e) {
    console.error(e);
    root.innerHTML = `<div class="card"><div class="notice warn">${icon('alert')}<div><b>Algo ha fallado al mostrar esta sección.</b><br>${esc(e.message)}</div></div></div>`;
  }
}

function bindGlobal() {
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-act="theme"], [data-go], [data-act="more"]');
    if (!t) return;
    if (t.dataset.go) return navigate(t.dataset.go);
    if (t.dataset.act === 'theme') {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      await repo.saveProfile({ theme: next }); applyTheme(next); route();
    }
    if (t.dataset.act === 'more') {
      const m = modal({ title: 'Secciones', body: `<div class="col">${NAV.filter(n => !n.sep).map(n => `<a class="nav-item" href="#/${n.id}">${icon(n.icon)}<span>${n.label}</span></a>`).join('')}</div>` });
      m.el.addEventListener('click', ev => { if (ev.target.closest('a')) m.close(); });
    }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if ((repo.profile().theme || 'auto') === 'auto') applyTheme('auto'); });
}

async function boot() {
  try {
    await repo.init();
  } catch (e) {
    document.getElementById('app').innerHTML = `<div class="boot"><div class="boot-logo">NEUROFIT</div><div class="boot-sub">No se pudo abrir el almacenamiento local (${esc(e.message)}). Comprueba que el navegador no esté en modo privado estricto.</div></div>`;
    return;
  }
  applyTheme();
  initChartTips();
  bindGlobal();
  window.addEventListener('hashchange', route);
  if (!location.hash) location.replace('#/inicio');
  await dropStaleExercise();
  route();
  try {
    const created = await generatePending();
    if (created.length) toast(`Tienes ${created.length === 1 ? 'un informe semanal nuevo' : `${created.length} informes semanales nuevos`}.`, { ico: 'report' });
  } catch (e) { console.error(e); }
  // En un marco aislado (p. ej. un artefacto de Claude) el service worker no está permitido: la app sigue funcionando sin él.
  try {
    if ('serviceWorker' in navigator && location.protocol !== 'file:' && !/[?&]dev\b/.test(location.search)) {
      // Si llega una versión nueva con la app abierta, se recarga una vez para no mezclar
      // archivos de la versión anterior (ya cargados) con los de la nueva.
      const hadController = !!navigator.serviceWorker.controller;
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || reloaded) return;
        reloaded = true; location.reload();
      });
      navigator.serviceWorker.register('sw.js').then(reg => reg.update?.()).catch(err => console.warn('Service worker no registrado:', err));
    }
  } catch (err) { console.warn('Service worker no disponible:', err); }
}

boot();
