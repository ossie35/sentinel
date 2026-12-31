import { getJson, level, step } from './util.js';
const TYPES = { severeStorms: 'Storm', volcanoes: 'Volcanic Activity' };

export default {
  name: 'NASA EONET', every: 5,
  async load() {
    const { events } = await getJson('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=30&category=severeStorms,volcanoes');
    return events.flatMap(e => {
      const type = TYPES[e.categories[0]?.id], g = e.geometry.at(-1);
      if (!type || !g) return [];
      const [lon, lat] = g.type === 'Point' ? g.coordinates : [];
      const knots = g.magnitudeUnit === 'kts' ? g.magnitudeValue : null;
      return [{
        id: 'eonet:' + e.id, type, title: e.title,
        location: lat == null ? 'Area event' : `${lat.toFixed(1)}°, ${lon.toFixed(1)}°`, lat, lon,
        time: Date.parse(g.date), severity: knots == null ? null : level(knots, 96, 64, 34),
        rule: knots == null ? 'No intensity data from source' : 'Wind ≥96 kt critical, ≥64 high, ≥34 medium',
        url: e.sources?.[0]?.url || e.link, description: e.description || '',
        history: e.geometry.map(x => step(Date.parse(x.date), [x.magnitudeValue != null && `${x.magnitudeValue} ${x.magnitudeUnit || ''}`,
          x.type === 'Point' && `${x.coordinates[1].toFixed(1)}°, ${x.coordinates[0].toFixed(1)}°`].filter(Boolean).join(' at ') || 'Position update')),
      }];
    });
  },
};
