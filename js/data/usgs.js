import { getJson, level, step } from './util.js';
const RANK = ['low', 'medium', 'high', 'critical'];
const PAGER = { green: 'low', yellow: 'medium', orange: 'high', red: 'critical' };

export default {
  name: 'USGS', every: 1,
  async load() {
    const { features } = await getJson('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson');
    return features.filter(f => f.properties.type === 'earthquake' && f.properties.mag != null).map(f => {
      const p = f.properties, [lon, lat, depth] = f.geometry.coordinates;
      // Whichever is higher: magnitude class or USGS PAGER impact alert.
      const severity = RANK[Math.max(RANK.indexOf(level(p.mag, 7, 6, 4.5)), RANK.indexOf(PAGER[p.alert] || 'low'))];
      return {
        id: 'usgs:' + f.id, type: p.tsunami ? 'Earthquake · Tsunami flag' : 'Earthquake',
        title: `M ${p.mag.toFixed(1)} earthquake`, location: p.place || 'Unknown location', lat, lon,
        time: p.time, severity, rule: 'M≥7 critical, ≥6 high, ≥4.5 medium, or PAGER alert', url: p.url,
        description: [`Magnitude ${p.mag.toFixed(1)}`, depth != null && `depth ${Math.round(depth)} km`, p.felt && `${p.felt} felt reports`, p.status && `status: ${p.status}`].filter(Boolean).join(', ') + '.',
        history: [step(p.time, `Earthquake occurred (M ${p.mag.toFixed(1)})`), ...(p.updated ? [step(p.updated, 'Last update by USGS')] : [])],
      };
    });
  },
};
