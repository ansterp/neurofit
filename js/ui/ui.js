// Componentes de interfaz reutilizables: avisos, diálogos y piezas visuales.
import { esc, fmtDelta } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { CATEGORY } from '../core/constants.js';

export function toast(msg, { type = 'info', ms = 3200, ico } = {}) {
  const root = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `${icon(ico || (type === 'ok' ? 'check' : type === 'bad' ? 'alert' : 'info'))}<span>${msg}</span>`;
  root.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(8px)'; setTimeout(() => t.remove(), 300); }, ms);
}

/** Abre un modal. content puede ser HTML; devuelve { el, close }. */
export function modal({ title = '', body = '', foot = '', wide = false, onClose } = {}) {
  const root = document.getElementById('modal-root');
  const bd = document.createElement('div');
  bd.className = 'modal-backdrop';
  bd.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="modal-head"><h3>${title}</h3><button class="icon-btn" data-close aria-label="Cerrar">${icon('x')}</button></div>
    <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div>`;
  const close = () => { bd.remove(); document.removeEventListener('keydown', onKey); onClose?.(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  bd.addEventListener('click', e => { if (e.target === bd || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  root.appendChild(bd);
  return { el: bd.querySelector('.modal'), close };
}

export function confirmDialog({ title, text, ok = 'Aceptar', cancel = 'Cancelar', danger = false }) {
  return new Promise(resolve => {
    let done = false;
    const m = modal({ title, body: `<p class="muted">${text}</p>`,
      foot: `<button class="btn" data-close>${cancel}</button><button class="btn ${danger ? 'danger' : 'primary'}" data-ok>${ok}</button>`,
      onClose: () => { if (!done) resolve(false); } });
    m.el.querySelector('[data-ok]').onclick = () => { done = true; m.close(); resolve(true); };
  });
}

export function ring(pct, { size = 96, stroke = 9, color = 'var(--accent)', label = '', sub = '' } = {}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct || 0));
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" style="fill:none;stroke:var(--surface-3)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" style="fill:none;stroke:${color};transition:stroke-dashoffset .8s var(--ease)"/></svg>
    <div class="ring-label"><b>${label}</b>${sub ? `<span class="xs faint">${sub}</span>` : ''}</div></div>`;
}

export function catBadge(cat, size = 40) {
  const c = CATEGORY[cat];
  return `<div class="cat-badge" style="width:${size}px;height:${size}px;background:color-mix(in srgb, ${c.color} 15%, transparent);color:${c.color}">${icon(c.icon)}</div>`;
}

export function stat(label, value, { unit = '', delta = null, deltaDigits = 0, deltaSuffix = '', ico = '', hint = '' } = {}) {
  let d = '';
  if (delta != null) { const cls = delta > 0.05 ? 'up' : delta < -0.05 ? 'down' : 'flat'; d = `<span class="delta ${cls}">${fmtDelta(delta, deltaDigits, deltaSuffix)}</span>`; }
  return `<div class="stat"><span class="label">${ico ? icon(ico) : ''}${label}</span><span class="value">${value}${unit ? `<small>${unit}</small>` : ''}</span>${d}${hint ? `<span class="xs faint">${hint}</span>` : ''}</div>`;
}

export function emptyState(ico, title, text, action = '') {
  return `<div class="empty">${icon(ico)}<h3>${title}</h3><p>${text}</p>${action ? `<div class="mt">${action}</div>` : ''}</div>`;
}

export function scoreColor(s) {
  if (s == null) return 'var(--text-3)';
  return s >= 75 ? 'var(--ok)' : s >= 50 ? 'var(--warn)' : 'var(--bad)';
}

export const segmented = (name, options, value) => `<div class="seg" data-seg="${name}">${options.map(o => `<button type="button" data-v="${esc(o.v)}" class="${String(o.v) === String(value) ? 'active' : ''}">${o.l}</button>`).join('')}</div>`;

/** Letra más grande (se guarda también en localStorage para aplicarla antes de pintar). */
export function applyTextSize(large) {
  if (large) document.documentElement.dataset.text = 'large'; else delete document.documentElement.dataset.text;
  try { localStorage.setItem('nf-text', large ? 'large' : ''); } catch (e) { /* almacenamiento local no disponible */ }
}
