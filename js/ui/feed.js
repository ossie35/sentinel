import { CATEGORIES, SEVERITIES } from '../config/categories.js';
import { subscribe, state } from '../core/store.js';
import { data, events, onData, refreshNow } from '../data/manager.js';
import { matches, onWatch } from '../core/watch.js';
import { getKey, setKey } from '../data/economy.js';

export const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
export const stamp = ms => new Date(ms).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
export const visibleEvents = () => events().filter(e => state.category === 'all' || e.category === state.category);

export function initFeed(root, timeline, onSelect) {
  let selected = null, open = false;

  function sources() {
    const current = CATEGORIES.find(c => c.id === state.category);
    const names = state.category === 'all' ? CATEGORIES.flatMap(c => c.sources) : current.sources;
    const box = el('details', 'sources');
    box.open = open;
    box.ontoggle = () => open = box.open;
    const ok = names.filter(n => data[n]?.updated && !data[n].error).length;
    box.append(el('summary', '', `DATA SOURCES ${ok}/${names.length}`));
    for (const n of names) {
      const d = data[n];
      const text = n === 'ACLED' ? 'Needs account + server' : n === 'Alpha Vantage' && !getKey() ? 'Needs free key' : !d ? 'Not connected' : d.error ? `Error · ${d.updated ? 'last ' + stamp(d.updated) : 'no data'}`
        : d.updated ? `OK · ${stamp(d.updated)}` : 'Connecting…';
      const row = el('div', 'source' + (d?.error ? ' bad' : d?.updated ? ' good' : ''));
      row.append(el('span', '', n), el('span', '', text));
      if (d?.error) row.title = d.error;
      box.append(row);
      if (n === 'Alpha Vantage') box.append(keyButton());
    }
    return box;
  }

  function keyButton() {
    const b = el('button', 'key', getKey() ? 'Change API key' : 'Add API key');
    b.onclick = () => {
      // Stored only in this browser; never part of the published code.
      const key = prompt('Alpha Vantage API key:', getKey());
      if (key === null) return;
      setKey(key.trim());
      render();
      refreshNow('Alpha Vantage');
    };
    return b;
  }

  function card(e) {
    const b = el('button', `card ${e.severity || 'unrated'}` + (e.id === selected ? ' selected' : ''));
    b.dataset.id = e.id;
    const star = matches(e).length ? '★ ' : '';
    if (star) b.classList.add('watched');
    b.title = 'Severity rule: ' + e.rule;
    b.append(el('small', '', `${(e.severity || 'unrated').toUpperCase()} · ${e.type}`), el('strong', '', star + e.title),
      el('span', '', e.location), el('small', '', `${stamp(e.time)} · ${e.source}`));
    b.onclick = () => { select(e.id); onSelect(e); };
    return b;
  }

  function render() {
    const list = visibleEvents();
    const legend = el('div', 'legend');
    legend.append(...SEVERITIES.map(s => {
      const span = el('span', '', s.toUpperCase());
      span.style.setProperty('--c', `var(--${s})`);
      return span;
    }));
    const scroll = root.parentElement.scrollTop;
    root.replaceChildren(legend, sources(),
      ...(list.length ? list.slice(0, 150).map(card) : [el('p', 'empty', 'No events to show.')]));
    root.parentElement.scrollTop = scroll;

    timeline.replaceChildren(...(list.length ? list.slice(0, 4).map(e => {
      const item = el('button', `tick ${e.severity || 'unrated'}`);
      item.onclick = () => { select(e.id); onSelect(e); };
      item.append(el('small', '', stamp(e.time)), el('strong', '', e.title), el('small', '', e.location));
      return item;
    }) : [el('p', 'empty', 'No events to show.')]));
  }

  function select(id) {
    selected = id;
    root.querySelectorAll('.card').forEach(c => c.classList.toggle('selected', c.dataset.id === id));
  }

  onData(render);
  onWatch(render);
  subscribe(render);
  return {
    reveal(id) {
      select(id);
      [...root.querySelectorAll('.card')].find(c => c.dataset.id === id)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
  };
}
