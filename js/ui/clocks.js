// World clocks. Flags are inline SVG because Windows does not draw flag emoji.
const flag = body => `<svg viewBox="0 0 30 20" aria-hidden="true">${body}</svg>`;
const rect = (fill, x = 0, y = 0, w = 30, h = 20) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const star = (cx, cy, r, fill, points = 5) => `<polygon fill="${fill}" points="${Array.from({ length: points * 2 }, (_, i) => {
  const a = Math.PI * i / points - Math.PI / 2, d = i % 2 ? r * 0.42 : r;
  return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
}).join(' ')}"/>`;
const union = `<path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/>` +
  `<path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6.5"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="4"/>`;

const CITIES = [
  ['New York', 'America/New_York', rect('#fff') + [0, 1, 2, 3, 4, 5, 6].map(i => rect('#b22234', 0, i * 20 / 6.5, 30, 20 / 13)).join('') +
    rect('#3c3b6e', 0, 0, 13, 10.8) + [2.5, 6.5, 10.5].flatMap(x => [2.5, 5.5, 8.5].map(y => star(x, y, 1.1, '#fff'))).join('')],
  ['London', 'Europe/London', rect('#012169') + union],
  ['Istanbul', 'Europe/Istanbul', rect('#e30a17') + '<circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.3" cy="10" r="4" fill="#e30a17"/>' + star(18, 10, 2.8, '#fff')],
  ['Beijing', 'Asia/Shanghai', rect('#de2910') + star(6, 6, 3.8, '#ffde00') + [[12, 2.5], [14, 5], [14, 8.5], [12, 11]].map(([x, y]) => star(x, y, 1.3, '#ffde00')).join('')],
  ['Sydney', 'Australia/Sydney', rect('#012169') + `<g transform="scale(.5)">${union}</g>` + star(7.5, 15, 3, '#fff', 7) +
    [[22, 4], [18.5, 9], [25.5, 8], [22, 16]].map(([x, y]) => star(x, y, 1.7, '#fff', 7)).join('')],
];

export function initClocks(root) {
  const cells = CITIES.map(([city, zone, art]) => {
    const cell = document.createElement('div');
    cell.innerHTML = `<span>${flag(art)}${city}</span><time></time>`;
    root.append(cell);
    const format = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    return { time: cell.querySelector('time'), format };
  });
  const tick = () => cells.forEach(({ time, format }) => time.textContent = format.format(new Date()));
  tick();
  setInterval(tick, 1000);
}
