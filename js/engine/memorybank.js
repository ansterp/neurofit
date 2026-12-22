// Banco de memoria a largo plazo: pares aprendidos que se repasan días después
// con intervalos crecientes (repetición espaciada).
import * as repo from '../data/repo.js';

const INTERVALS_DAYS = [1, 3, 7, 14, 30, 60, 120];
const DAY = 86400000;
const MAX_ITEMS = 240;

const bank = () => repo.getKV('memoryBank', { items: [] });

export function addPairs(pairs) {
  const b = bank(); const now = Date.now();
  const items = [...b.items];
  for (const p of pairs) {
    if (items.some(i => i.emoji === p.emoji && i.word === p.word)) continue;
    items.push({ id: `${now}-${p.emoji}-${p.word}`, emoji: p.emoji, name: p.name, word: p.word, learnedAt: now, due: now + 20 * 3600000, step: 0, reviews: [] });
  }
  // Si crece demasiado, se descartan primero los más consolidados y antiguos.
  items.sort((a, b2) => (b2.step - a.step) || (a.learnedAt - b2.learnedAt));
  const trimmed = items.length > MAX_ITEMS ? items.slice(items.length - MAX_ITEMS) : items;
  repo.setKV('memoryBank', { items: trimmed }).catch(() => {});
}

export function dueItems(now = Date.now()) {
  return bank().items.filter(i => i.due <= now).sort((a, b) => a.due - b.due);
}
export function allItems() { return bank().items; }

export function recordReview(id, ok) {
  const b = bank(); const now = Date.now();
  const items = b.items.map(i => {
    if (i.id !== id) return i;
    const step = ok ? Math.min(i.step + 1, INTERVALS_DAYS.length - 1) : 0;
    return { ...i, step, due: now + INTERVALS_DAYS[step] * DAY - 3600000, reviews: [...i.reviews, { at: now, ok }].slice(-12) };
  });
  repo.setKV('memoryBank', { items }).catch(() => {});
}

export function stats() {
  const items = bank().items;
  const reviewed = items.filter(i => i.reviews.length);
  const last = reviewed.map(i => i.reviews[i.reviews.length - 1]);
  return {
    total: items.length,
    due: dueItems().length,
    consolidated: items.filter(i => i.step >= 3).length,
    retention: last.length ? last.filter(r => r.ok).length / last.length : null
  };
}
