// Final category list from the brief. Do not add new ones.
export const CATEGORIES = [
  { id: 'all', label: 'Global Overview', items: [], sources: [] },
  { id: 'natural', label: 'Natural Disasters',
    items: ['Earthquakes & Tsunami', 'Volcanic Activity', 'Hurricanes & Storms', 'Unusual Weather', 'Solar Flares', 'Geomagnetic Storms', 'Near-Earth Asteroids'],
    sources: ['USGS', 'GDACS', 'NASA EONET', 'Open-Meteo', 'NASA DONKI', 'NASA NeoWs'] },
  { id: 'geo', label: 'Geopolitical Monitor',
    items: ['Diplomatic Crises', 'Armed Conflicts', 'Interstate Tensions', 'Global Health Threats'],
    sources: ['GDELT', 'ACLED', 'WHO DON'] },
  { id: 'eco', label: 'Economic Monitor',
    items: ['Gold & Precious Metals', 'Currency Markets', 'Crypto Markets'],
    sources: ['Alpha Vantage', 'ECB Data API', 'CoinGecko'] },
];
export const SEVERITIES = ['critical', 'high', 'medium', 'low'];
