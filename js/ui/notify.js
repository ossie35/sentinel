import { el, stamp } from './feed.js';
import { matches } from '../core/watch.js';
import { data, onData } from '../data/manager.js';

const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
const NOTES = 'sentinel.notes', SEEN = 'sentinel.seen';
const important = e => e.severity === 'critical' || e.severity === 'high';

export function initNotifications(panel, bell, toasts, onOpen) {
  let notes = read(NOTES, []);
  const seen = read(SEEN, {});

  function open(note) {
    note.read = true;
    write(NOTES, notes);
    render();
    onOpen(note.event);
  }

  function item(note, cls) {
    const b = el('button', `${cls} ${note.event.severity || 'unrated'}` + (note.read ? '' : ' unread'));
    b.append(el('small', '', note.places.length ? `★ WATCHLIST · ${note.places.join(', ')}` : `${note.event.severity.toUpperCase()} EVENT`),
      el('strong', '', note.event.title), el('small', '', `${note.event.location} · ${stamp(note.event.time)}`));
    return b;
  }

  function render() {
    const unread = notes.filter(n => !n.read).length;
    bell.textContent = unread ? `Notifications (${unread})` : 'Notifications';
    bell.classList.toggle('alert', notes.some(n => !n.read && n.event.severity === 'critical'));
    const all = el('button', 'key', 'Mark all as read');
    all.onclick = () => { notes.forEach(n => n.read = true); write(NOTES, notes); render(); };
    panel.replaceChildren(el('h2', '', 'Notification Center'), ...(notes.length ? [all, ...notes.map(n => {
      const b = item(n, 'card');
      b.onclick = () => { panel.hidden = true; bell.setAttribute('aria-expanded', false); open(n); };
      return b;
    })] : [el('p', 'empty', 'No notifications yet.')]));
  }

  function toast(note) {
    const b = item(note, 'card toast');
    b.onclick = () => { b.remove(); open(note); };
    toasts.prepend(b);
    while (toasts.children.length > 3) toasts.lastChild.remove();
    setTimeout(() => b.remove(), note.event.severity === 'critical' ? 30000 : 8000);
  }

  onData(() => {
    const fresh = [];
    for (const [name, slot] of Object.entries(data)) {
      if (!slot.updated) continue;
      const key = e => `${e.id}|${important(e) ? e.severity : ''}`;
      // The first successful load of a source is the starting point, not news.
      const known = seen[name] && new Set(seen[name]);
      const added = known ? slot.events.filter(e => !known.has(key(e))) : [];
      seen[name] = [...new Set([...slot.events.map(key), ...(seen[name] || [])])].slice(0, 1000);
      for (const event of added) {
        const places = matches(event);
        if (places.length || important(event)) fresh.push({ event, places, read: false });
      }
    }
    write(SEEN, seen);
    if (!fresh.length) return;
    fresh.sort((a, b) => b.event.time - a.event.time);
    notes = [...fresh, ...notes].slice(0, 50);
    write(NOTES, notes);
    render();
    fresh.slice(0, 3).reverse().forEach(toast);
  });
  render();
}
