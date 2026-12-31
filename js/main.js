import { initHeader } from './ui/header.js';
import { initClocks } from './ui/clocks.js';
import { initNav } from './ui/nav.js';
import { initFeed, visibleEvents } from './ui/feed.js';
import { runIntro } from './ui/intro.js';
import { createEarth } from './globe/earth.js';
import { subscribe } from './core/store.js';
import { initWatchlist } from './ui/watchlist.js';
import { initNotifications } from './ui/notify.js';
import { matches, onWatch } from './core/watch.js';
import { initDetail } from './ui/detail.js';
import { onData, startData, events } from './data/manager.js';

initHeader();
initClocks(document.getElementById('zones'));
initNav(document.getElementById('nav'));
initWatchlist(document.getElementById('nav'));

let earth = null;
const detail = initDetail(document.getElementById('detail'), document.querySelector('.feed'));
const show = e => {
  detail.open(e);
  if (Number.isFinite(e.lat)) earth?.focusOn(e.lat, e.lon);
};
const feed = initFeed(document.getElementById('feed'), document.getElementById('timeline'), show);

const textures = window.SENTINEL_TEXTURES || {
  day: 'assets/textures/day.jpg', night: 'assets/textures/night.jpg', clouds: 'assets/textures/clouds.jpg',
};
initNotifications(document.getElementById('notes'), document.getElementById('bell'), document.getElementById('toasts'), show);

const stage = document.getElementById('globe');
createEarth(stage, textures, id => {
  feed.reveal(id);
  const picked = events().find(e => e.id === id);
  if (picked) show(picked);
}).then(created => {
  earth = created;
  const paint = () => earth.setEvents(visibleEvents().map(e => ({ ...e, watched: matches(e).length > 0 })));
  subscribe(paint);
  onData(paint);
  onWatch(paint);
  runIntro(earth);
}).catch(error => {
  console.error(error);
  stage.querySelector('.globe-error').hidden = false;
  runIntro(null);
});
startData();
