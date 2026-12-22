// Service worker: guarda una copia de todos los archivos para poder usar la app sin conexión.
// Al publicar una versión nueva, cambia VERSION para renovar la caché.
const VERSION = 'neurofit-v4';
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/styles.css',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './js/main.js',
  './js/core/utils.js', './js/core/icons.js', './js/core/constants.js', './js/core/age.js',
  './js/data/idb-adapter.js', './js/data/repo.js',
  './js/content/words.js', './js/content/lexicon.js', './js/content/texts.js', './js/content/puzzles.js',
  './js/content/guides.js', './js/content/wellbeing.js',
  './js/engine/timer.js', './js/engine/kernels.js', './js/engine/memorybank.js', './js/engine/creative.js',
  './js/engine/scoring.js', './js/engine/adaptive.js', './js/engine/stats.js', './js/engine/planner.js',
  './js/engine/gamification.js', './js/engine/reports.js', './js/engine/session.js', './js/engine/assessment.js', './js/engine/ladder.js',
  './js/exercises/helpers.js', './js/exercises/memory.js', './js/exercises/logic.js', './js/exercises/speed.js',
  './js/exercises/attention.js', './js/exercises/calc.js', './js/exercises/creative.js', './js/exercises/flex.js',
  './js/exercises/language.js', './js/exercises/registry.js',
  './js/ui/ui.js', './js/ui/charts.js', './js/ui/player.js', './js/ui/demo.js',
  './js/views/onboarding.js', './js/views/dashboard.js', './js/views/train.js', './js/views/session.js',
  './js/views/single.js', './js/views/library.js', './js/views/progress.js', './js/views/stats.js',
  './js/views/history.js', './js/views/reports.js', './js/views/goals.js', './js/views/settings.js',
  './js/views/assessment.js', './js/views/wellbeing.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Primero la red (siempre la versión al día, sin mezclar archivos viejos y nuevos);
  // la copia guardada solo se usa sin conexión o si el servidor local no responde.
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
