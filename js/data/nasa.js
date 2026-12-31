import { getJson, day, time, level, step } from './util.js';
// DEMO_KEY is NASA's public demo key with tight limits. Never put a private key here.
const KEY = 'DEMO_KEY';

// DONKI moved to CCMC; the api.nasa.gov gateway is the fallback.
async function donki(product) {
  const q = `startDate=${day(-7)}&endDate=${day(0)}`;
  try { return await getJson(`https://ccmc.gsfc.nasa.gov/DONKI-API/get/${product}?${q}`); }
  catch { return getJson(`https://api.nasa.gov/DONKI/${product}?${q}&api_key=${KEY}`); }
}

export const donkiSource = {
  name: 'NASA DONKI', every: 30,
  async load() {
    const [flares, storms] = await Promise.all([donki('FLR'), donki('GST')]);
    const flare = (flares || []).map(f => {
      const c = f.classType || '', x = parseFloat(c.slice(1)) || 0;
      return {
        id: 'donki:' + f.flrID, type: 'Solar Flare', title: `Solar flare ${c}`, location: `Sun ${f.sourceLocation || ''}`.trim(),
        time: time(f.peakTime || f.beginTime), url: f.link, description: `Class ${c || 'unknown'} solar flare${f.activeRegionNum ? ', active region ' + f.activeRegionNum : ''}.`,
        history: [['beginTime', 'Flare began'], ['peakTime', 'Peak'], ['endTime', 'Flare ended']].filter(([k]) => f[k]).map(([k, t]) => step(time(f[k]), t)),
        severity: !c ? null : c[0] === 'X' ? (x >= 10 ? 'critical' : 'high') : c[0] === 'M' ? 'medium' : 'low',
        rule: 'X10+ critical, X high, M medium, below low',
      };
    });
    const storm = (storms || []).map(s => {
      const kp = s.allKpIndex?.length ? Math.max(...s.allKpIndex.map(k => k.kpIndex)) : null;
      return {
        id: 'donki:' + s.gstID, type: 'Geomagnetic Storm', title: kp == null ? 'Geomagnetic storm' : `Geomagnetic storm Kp ${kp}`,
        location: 'Earth magnetosphere', time: time(s.startTime), url: s.link, description: kp == null ? '' : `Highest reported planetary K index: ${kp}.`,
        history: [step(time(s.startTime), 'Storm began'), ...(s.allKpIndex || []).map(k => step(time(k.observedTime), `Kp ${k.kpIndex}`))],
        severity: kp == null ? null : level(kp, 8, 7, 5), rule: 'Kp ≥8 critical, ≥7 high, ≥5 medium',
      };
    });
    return [...flare, ...storm];
  },
};

export const neowsSource = {
  name: 'NASA NeoWs', every: 360,
  async load() {
    const data = await getJson(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${day(-2)}&end_date=${day(0)}&api_key=${KEY}`);
    return Object.values(data.near_earth_objects).flat().flatMap(o => {
      const a = o.close_approach_data[0];
      if (!a || a.epoch_date_close_approach > Date.now()) return [];
      const ld = Number(a.miss_distance.lunar), risky = o.is_potentially_hazardous_asteroid;
      return [{
        id: 'neo:' + o.id, type: 'Near-Earth Asteroid', title: `Asteroid ${o.name}`,
        location: `Passed at ${ld.toFixed(1)} lunar distances`, time: a.epoch_date_close_approach, url: o.nasa_jpl_url,
        description: `${risky ? 'Classified as potentially hazardous.' : 'Not classified as potentially hazardous.'} Estimated diameter ${Math.round(o.estimated_diameter.meters.estimated_diameter_min)}–${Math.round(o.estimated_diameter.meters.estimated_diameter_max)} m.`,
        history: [step(a.epoch_date_close_approach, 'Closest approach to Earth')],
        severity: risky ? (ld <= 1 ? 'critical' : ld <= 5 ? 'high' : 'medium') : 'low',
        rule: 'Hazardous: ≤1 LD critical, ≤5 high, else medium; others low',
      }];
    });
  },
};
