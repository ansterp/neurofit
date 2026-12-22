// «Cuídate»: consejos sencillos para cuidar la mente y para qué sirve cada tipo
// de ejercicio, explicado con ejemplos del día a día.
import { CATEGORIES } from '../core/constants.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/utils.js';
import { catBadge } from '../ui/ui.js';
import { TIPS, BENEFITS, HONEST_NOTE, tipOfDay } from '../content/wellbeing.js';

export function tipCard(t, { label = '' } = {}) {
  return `<div class="tip-card"><div class="tip-ico">${icon(t.ico)}</div><div class="grow">
    ${label ? `<div class="eyebrow">${esc(label)}</div>` : ''}<div class="tip-title">${esc(t.title)}</div><div class="small muted">${esc(t.text)}</div></div></div>`;
}

export function render(root) {
  const today = tipOfDay();
  root.innerHTML = `<div class="page-head"><div><div class="eyebrow">Cuídate</div><h1>Cuida tu mente</h1>
      <div class="sub">Pequeños hábitos que ayudan, y para qué sirve cada tipo de ejercicio.</div></div></div>
    <div class="card">${tipCard(today, { label: 'Consejo de hoy' })}</div>

    <h2 class="mt-lg">Consejos para el día a día</h2>
    <div class="grid g-2 mt">${TIPS.filter(t => t.id !== today.id).map(t => `<div class="card">${tipCard(t)}</div>`).join('')}</div>

    <h2 class="mt-lg">Para qué sirve cada tipo de ejercicio</h2>
    <div class="grid g-2 mt">${CATEGORIES.map(c => {
      const b = BENEFITS[c.id];
      return `<div class="card"><div class="row">${catBadge(c.id)}<div class="grow"><div style="font-weight:700">${esc(c.name)}</div><div class="small muted">${esc(b.short)}</div></div></div>
        <div class="xs faint mt" style="font-weight:600;text-transform:uppercase;letter-spacing:.05em">En tu día a día</div>
        <ul class="benefit-list">${b.daily.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
        <a class="btn sm mt" href="#/biblioteca">${icon('library')} Ver ejercicios</a></div>`;
    }).join('')}</div>

    <div class="notice info mt-lg">${icon('info')}<div><b>Con los pies en la tierra.</b> ${esc(HONEST_NOTE)}</div></div>`;
}
