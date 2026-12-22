// Práctica libre de un ejercicio elegido en la biblioteca.
import * as repo from '../data/repo.js';
import { getExercise, isAvailable } from '../exercises/registry.js';
import { mountPlayer } from '../ui/player.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/utils.js';
import { emptyState } from '../ui/ui.js';

export function render(root, [id], { navigate }) {
  const def = getExercise(id);
  if (!def || def.hidden) { root.innerHTML = emptyState('alert', 'Ejercicio no encontrado', 'Vuelve a la biblioteca para elegir otro.', '<a class="btn" href="#/biblioteca">Biblioteca</a>'); return; }
  if (!isAvailable(def)) { root.innerHTML = emptyState('lock', esc(def.name), esc(def.available().reason), '<a class="btn" href="#/biblioteca">Volver</a>'); return; }
  let player = null;
  const ae = repo.getKV('activeExercise');
  const start = (restore = null) => {
    player?.dispose();
    root.innerHTML = `<div class="row mb"><a class="btn ghost sm" href="#/biblioteca">${icon('back')} Biblioteca</a></div><div id="ph"></div>`;
    player = mountPlayer(root.querySelector('#ph'), {
      exId: id, part: def.sessionSplit ? null : undefined, restore, title: 'Práctica libre',
      actions: () => `<button class="btn primary lg" data-act="again">${icon('repeat')} Repetir</button><a class="btn" href="#/biblioteca">Otro ejercicio</a><a class="btn ghost" href="#/inicio">Inicio</a>`,
      onAction: act => { if (act === 'again') start(); else if (act === 'next') navigate('biblioteca'); },
      onQuit: () => navigate('biblioteca')
    });
  };
  start(ae && !ae.sessionId && ae.exId === id ? ae : null);
  return () => player?.dispose();
}
