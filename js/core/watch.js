// Watchlist of countries and regions. Matching is by names found in the source text.
const KEY = 'sentinel.watch';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
let list = load();
const listeners = new Set();

const US = ['United States', 'USA', 'U.S.', 'Alaska', 'California', 'Hawaii', 'Nevada', 'Texas', 'Oklahoma', 'Washington', 'Oregon', 'Florida',
  'New York', 'Chicago', 'Phoenix', 'Anchorage', 'New Mexico', 'Puerto Rico', ', CA', ', AK'];
const ALIASES = {
  'Türkiye': ['Turkey', 'Istanbul', 'Ankara'], 'United States': US, 'United Kingdom': ['UK', 'Britain', 'London'],
  Montenegro: ['Podgorica'], Russia: ['Moscow', 'Yakutsk'], China: ['Beijing'], Japan: ['Tokyo'], India: ['Delhi', 'Mumbai'],
  'Myanmar (Burma)': ['Myanmar', 'Burma'], 'Congo - Kinshasa': ['Democratic Republic of the Congo', 'DR Congo', 'DRC'],
  Egypt: ['Cairo'], Australia: ['Sydney', 'Perth'], Canada: ['Winnipeg'], Iceland: ['Reykjavik'],
};
const REGIONS = {
  'Middle East': ['Bahrain', 'Iran', 'Iraq', 'Israel', 'Gaza', 'Jordan', 'Kuwait', 'Lebanon', 'Oman', 'Qatar', 'Saudi Arabia', 'Syria', 'United Arab Emirates', 'Yemen'],
  Balkans: ['Albania', 'Bosnia', 'Bulgaria', 'Croatia', 'Greece', 'Kosovo', 'Montenegro', 'North Macedonia', 'Romania', 'Serbia', 'Slovenia'],
  'Eastern Europe': ['Belarus', 'Moldova', 'Poland', 'Romania', 'Russia', 'Ukraine', 'Estonia', 'Latvia', 'Lithuania'],
};

const display = new Intl.DisplayNames(['en'], { type: 'region' });
const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const countries = new Set(AZ.flatMap(a => AZ.map(b => a + b)).flatMap(code => {
  if (/^(EU|EZ|UN|QO|X.|ZZ)$/.test(code)) return [];
  const name = display.of(code);
  return name && name !== code ? [name] : [];
}));
countries.add('Türkiye').delete('Turkey');
export const PLACES = [...new Set([...countries, ...Object.keys(REGIONS)])].sort((a, b) => a.localeCompare(b));

const LONGER = [...PLACES, ...US, 'Papua New Guinea', 'South Sudan'];
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function mentions(text, name) {
  // "Papua New Guinea" must not count as "Guinea", nor "New Mexico" as "Mexico".
  for (const other of LONGER) if (other !== name && other.includes(name)) text = text.split(other).join(' ');
  return new RegExp(`(?<![\\p{L}])${escape(name)}(?![\\p{L}])`, name.length < 4 ? 'u' : 'iu').test(text);
}

export function matches(event) {
  const text = `${event.title} | ${event.location}`;
  return list.filter(place => (REGIONS[place] || [place])
    .some(country => [country, ...(ALIASES[country] || [])].some(name => mentions(text, name))));
}

export const watched = () => [...list];
export function onWatch(fn) { listeners.add(fn); fn(); }
function save(next) {
  list = next;
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
  listeners.forEach(fn => fn());
}
export function addPlace(text) {
  const wanted = text.trim().toLowerCase();
  const name = wanted === 'turkey' ? 'Türkiye' : PLACES.find(p => p.toLowerCase() === wanted);
  if (name && !list.includes(name)) save([...list, name]);
  return !!name;
}
export const removePlace = name => save(list.filter(p => p !== name));
