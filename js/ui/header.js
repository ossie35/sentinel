export function initHeader() {
  const $ = id => document.getElementById(id);
  const tick = () => {
    const d = new Date();
    $('time').textContent = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    $('date').textContent = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase();
  };
  tick();
  setInterval(tick, 1000);

  const net = () => {
    $('net').textContent = navigator.onLine ? 'ONLINE' : 'OFFLINE';
    $('net').classList.toggle('off', !navigator.onLine);
  };
  net();
  addEventListener('online', net);
  addEventListener('offline', net);

  const bell = $('bell'), notes = $('notes');
  const open = v => { notes.hidden = !v; bell.setAttribute('aria-expanded', v); };
  bell.onclick = () => open(notes.hidden);
  addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
}
