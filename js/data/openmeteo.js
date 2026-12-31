import { getJson, time } from './util.js';
// Only these cities are monitored; this is not global weather coverage.
const CITIES = [['Podgorica',42.44,19.26],['Istanbul',41.01,28.98],['Ankara',39.93,32.86],['London',51.51,-0.13],['Reykjavik',64.15,-21.94],
  ['Moscow',55.76,37.62],['Yakutsk',62.03,129.73],['Cairo',30.04,31.24],['Riyadh',24.71,46.68],['Kuwait City',29.38,47.98],
  ['Delhi',28.61,77.21],['Mumbai',19.08,72.88],['Bangkok',13.76,100.5],['Beijing',39.9,116.41],['Tokyo',35.68,139.69],
  ['Manila',14.6,120.98],['Sydney',-33.87,151.21],['Perth',-31.95,115.86],['Cape Town',-33.92,18.42],['Lagos',6.52,3.38],
  ['Nairobi',-1.29,36.82],['New York',40.71,-74.01],['Chicago',41.88,-87.63],['Phoenix',33.45,-112.07],['Anchorage',61.22,-149.9],
  ['Mexico City',19.43,-99.13],['Sao Paulo',-23.55,-46.63],['Buenos Aires',-34.6,-58.38],['Ulaanbaatar',47.89,106.91],['Winnipeg',49.9,-97.14]];

export default {
  name: 'Open-Meteo', every: 15,
  async load() {
    const list = await getJson('https://api.open-meteo.com/v1/forecast?current=temperature_2m,wind_gusts_10m' +
      `&latitude=${CITIES.map(c => c[1])}&longitude=${CITIES.map(c => c[2])}`);
    return list.flatMap((r, i) => {
      const { temperature_2m: t, wind_gusts_10m: gust, time: at } = r.current;
      const [city, lat, lon] = CITIES[i];
      const found = [];
      const add = (kind, title, high) => found.push({
        id: `meteo:${city}:${kind}`, type: 'Unusual Weather', title, location: city, lat, lon, time: time(at),
        severity: high ? 'high' : 'medium', url: 'https://open-meteo.com/',
        rule: '≥40°C, ≤-25°C or gusts ≥90 km/h medium; ≥45°C, ≤-35°C or ≥120 km/h high',
      });
      if (t >= 40) add('heat', `Extreme heat ${t}°C`, t >= 45);
      if (t <= -25) add('cold', `Extreme cold ${t}°C`, t <= -35);
      if (gust >= 90) add('wind', `Wind gusts ${gust} km/h`, gust >= 120);
      return found;
    });
  },
};
