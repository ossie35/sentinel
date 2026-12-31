import { getJson } from './util.js';
import { locate } from './countries.js';

const QUERIES = [
  ['Armed Conflict', '(airstrike OR shelling OR "armed clashes")'],
  ['Diplomatic Crisis', '("diplomatic crisis" OR "recalls ambassador" OR "expels diplomats")'],
  ['Interstate Tension', '("military tensions" OR "border tensions" OR "airspace violation")'],
];
const pause = ms => new Promise(r => setTimeout(r, ms));

export default {
  name: 'GDELT', category: 'geo', every: 15,
  async load() {
    const found = new Map();
    let failure, ok = 0;
    for (const [i, [type, q]] of QUERIES.entries()) {
      if (i) await pause(6000); // GDELT asks for one request every few seconds.
      try {
        const { articles = [] } = await getJson('https://api.gdeltproject.org/api/v2/doc/doc?mode=artlist&format=json' +
          `&maxrecords=25&timespan=1d&sort=datedesc&query=${encodeURIComponent(q + ' sourcelang:english')}`);
        ok++;
        for (const a of articles) {
          const s = a.seendate, key = a.title.toLowerCase();
          if (!found.has(key)) found.set(key, {
            id: 'gdelt:' + a.url, type: `News · ${type}`, title: a.title, ...locate(a.title),
            time: Date.parse(`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,11)}:${s.slice(11,13)}:${s.slice(13)}`),
            severity: null, rule: 'News report matched by keyword. Not verified; no severity from source', url: a.url,
            description: `News headline${a.domain ? ' from ' + a.domain : ''}. Open the original source for the full story.`,
          });
        }
      } catch (error) { failure = error; }
    }
    if (!ok) throw failure;
    return [...found.values()];
  },
};
