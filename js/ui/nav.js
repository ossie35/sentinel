import { CATEGORIES } from '../config/categories.js';
import { subscribe, setCategory, state } from '../core/store.js';

export function initNav(root) {
  if (!CATEGORIES.some(c => c.id === state.category)) state.category = 'all';
  for (const c of CATEGORIES) {
    const b = document.createElement('button');
    b.textContent = c.label.toUpperCase();
    b.dataset.id = c.id;
    b.onclick = () => setCategory(c.id);
    const ul = document.createElement('ul');
    ul.dataset.for = c.id;
    ul.append(...c.items.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    root.append(b, ul);
  }
  subscribe(({ category }) => {
    root.querySelectorAll('button[data-id]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === category));
    root.querySelectorAll('ul[data-for]').forEach(u => u.hidden = u.dataset.for !== category);
  });
}
