import { el, stamp } from './feed.js';
import { events, onData } from '../data/manager.js';
import { CATEGORIES } from '../config/categories.js';

export function initDetail(panel, feed) {
  let current = null, shown = '';

  function render() {
    const e = current;
    const close = el('button', 'close', 'Close ✕');
    close.onclick = hide;
    const info = el('dl');
    const category = CATEGORIES.find(c => c.id === e.category)?.label || '';
    for (const [k, v] of [['Category', `${category} · ${e.type}`], ['Location', e.location], ['Time', stamp(e.time)], ['Source', e.source], ['Rule', e.rule]])
      info.append(el('dt', '', k), el('dd', '', v));

    const parts = [close, el('span', `sev ${e.severity || 'unrated'}`, (e.severity || 'unrated').toUpperCase()), el('h3', '', e.title), info,
      el('p', '', e.description || 'The source provides no description.')];
    if (/^https?:\/\//.test(e.url)) {
      const link = el('a', '', 'Open original source ↗');
      Object.assign(link, { href: e.url, target: '_blank', rel: 'noopener noreferrer' });
      parts.push(link);
    }
    const history = el('ul', 'history');
    for (const h of [...(e.history || []), ...(e.log || [])].filter(h => Number.isFinite(h.time)).sort((a, b) => a.time - b.time)) {
      const li = el('li', '', h.text);
      li.prepend(el('small', '', stamp(h.time)));
      history.append(li);
    }
    parts.push(el('h2', '', 'AI Analysis'), el('p', 'empty', 'Not available: no secure AI connection yet.'),
      el('h2', '', 'Event History'), history.children.length ? history : el('p', 'empty', 'The source provides no history.'));
    panel.replaceChildren(...parts);
  }

  function hide() {
    current = null;
    panel.hidden = true;
    feed.hidden = false;
  }

  addEventListener('keydown', k => { if (k.key === 'Escape' && current) hide(); });
  // Refresh the open panel only when its event really changed.
  onData(() => {
    const fresh = current && events().find(e => e.id === current.id);
    if (!fresh || JSON.stringify(fresh) === shown) return;
    current = fresh;
    shown = JSON.stringify(fresh);
    render();
  });

  return {
    open(e) {
      current = e;
      shown = JSON.stringify(e);
      render();
      feed.hidden = true;
      panel.hidden = false;
      panel.scrollTop = 0;
    },
  };
}
