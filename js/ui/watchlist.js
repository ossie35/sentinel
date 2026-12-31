import { el } from './feed.js';
import { PLACES, watched, addPlace, removePlace, onWatch, matches } from '../core/watch.js';
import { events, onData } from '../data/manager.js';

export function initWatchlist(nav) {
  const box = el('section', 'watch'), form = el('form'), input = el('input'), places = el('datalist'), list = el('div');
  input.placeholder = 'Country or region…';
  input.setAttribute('list', 'places');
  input.setAttribute('aria-label', 'Add country or region');
  places.id = 'places';
  places.append(...PLACES.map(p => new Option(p)));
  form.append(input, el('button', '', 'Add'), places);
  form.onsubmit = e => {
    e.preventDefault();
    const ok = addPlace(input.value);
    input.classList.toggle('invalid', !ok);
    if (ok) input.value = '';
  };
  input.oninput = () => input.classList.remove('invalid');
  box.append(el('h2', '', 'Watchlist'), form, list);
  nav.append(box);

  function render() {
    const all = events();
    list.replaceChildren(...(watched().length ? watched().map(place => {
      const row = el('div', 'source'), remove = el('button', 'remove', '✕');
      const count = all.filter(e => matches(e).includes(place)).length;
      remove.setAttribute('aria-label', 'Remove ' + place);
      remove.onclick = () => removePlace(place);
      row.append(el('span', '', `★ ${place}`), el('span', '', `${count} event${count === 1 ? '' : 's'}`), remove);
      return row;
    }) : [el('p', 'empty', 'Nothing watched yet.')]));
  }
  onWatch(render);
  onData(render);
}
