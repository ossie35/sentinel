import { getJson, time, plain, step } from './util.js';
// Earthquakes come from USGS; wildfires are not a SENTINEL category.
const TYPES = { TC: 'Tropical Cyclone', VO: 'Volcanic Activity', FL: 'Unusual Weather · Flood', DR: 'Unusual Weather · Drought', TS: 'Tsunami' };
const SEV = { Red: 'critical', Orange: 'high', Green: 'low' };

export default {
  name: 'GDACS', every: 5,
  async load() {
    const { features } = await getJson('https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH');
    return features.filter(f => TYPES[f.properties.eventtype] && String(f.properties.iscurrent) !== 'false').map(f => {
      const p = f.properties, point = f.geometry?.type === 'Point' ? f.geometry.coordinates : [];
      return {
        id: `gdacs:${p.eventtype}${p.eventid}`, type: TYPES[p.eventtype], title: p.name || p.eventname,
        location: p.country || 'Open sea / unspecified', lon: point[0], lat: point[1],
        time: time(p.datemodified || p.fromdate), severity: SEV[p.alertlevel] || null,
        rule: 'GDACS alert: Red critical, Orange high, Green low', url: p.url?.report,
        description: plain(p.htmldescription || p.description),
        history: [p.fromdate && step(time(p.fromdate), 'Event start reported by GDACS'),
          p.datemodified && step(time(p.datemodified), `Last GDACS update${p.alertlevel ? ' · alert ' + p.alertlevel : ''}`)].filter(Boolean),
      };
    });
  },
};
