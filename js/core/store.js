// Single source of truth. Feed and (later) globe subscribe to it.
const KEY = 'sentinel.category';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const listeners = new Set();
export const state = { category: read() || 'all' };

export function subscribe(fn) { listeners.add(fn); fn(state); }
export function setCategory(id) {
  state.category = id;
  try { localStorage.setItem(KEY, id); } catch {}
  listeners.forEach(fn => fn(state));
}
