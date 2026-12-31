import { getJson, level, time } from './util.js';

const AV_KEY = 'sentinel.alphavantage.key';
export const getKey = () => { try { return localStorage.getItem(AV_KEY) || ''; } catch { return ''; } };
export const setKey = key => { try { localStorage.setItem(AV_KEY, key); } catch {} };

const signed = v => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
const rate = (v, c, h, m) => level(Math.abs(v), c, h, m);

export const coingecko = {
  name: 'CoinGecko', category: 'eco', every: 5,
  async load() {
    const coins = { bitcoin: 'Bitcoin', ethereum: 'Ethereum', solana: 'Solana', ripple: 'XRP' };
    const j = await getJson('https://api.coingecko.com/api/v3/simple/price?vs_currencies=usd&include_24hr_change=true' +
      `&include_last_updated_at=true&ids=${Object.keys(coins)}`);
    return Object.entries(coins).filter(([id]) => j[id]).map(([id, name]) => {
      const { usd, usd_24h_change: change, last_updated_at: at } = j[id];
      return {
        id: 'cg:' + id, type: 'Crypto Market', title: `${name} $${usd.toLocaleString('en-US')}`,
        location: change == null ? '24h change unavailable' : `24h ${signed(change)}`, time: at * 1000,
        severity: change == null ? null : rate(change, 15, 8, 4), rule: '24h move ≥15% critical, ≥8 high, ≥4 medium',
        url: 'https://www.coingecko.com/en/coins/' + id,
      };
    });
  },
};

export const ecb = {
  name: 'ECB Data API', category: 'eco', every: 360,
  async load() {
    const r = await fetch('https://data-api.ecb.europa.eu/service/data/EXR/D.USD+GBP+CHF+TRY+JPY+CNY.EUR.SP00.A?lastNObservations=2&format=csvdata',
      { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    // Only the first columns are read; they never contain quoted commas.
    const [head, ...rows] = (await r.text()).trim().split(/\r?\n/).map(l => l.split(','));
    const col = n => head.indexOf(n);
    const series = {};
    for (const row of rows) (series[row[col('CURRENCY')]] ||= []).push([row[col('TIME_PERIOD')], Number(row[col('OBS_VALUE')])]);
    return Object.entries(series).map(([code, values]) => {
      values.sort((a, b) => a[0].localeCompare(b[0]));
      const [date, value] = values.at(-1), previous = values.at(-2)?.[1];
      const change = previous ? (value / previous - 1) * 100 : null;
      return {
        id: 'ecb:' + code, type: 'Currency Market', title: `EUR/${code} ${value}`,
        location: change == null ? 'ECB reference rate' : `Daily ${signed(change)} (ECB reference)`,
        time: time(date + 'T15:00'), severity: change == null ? null : rate(change, 3, 1.5, 0.7),
        rule: 'Daily move ≥3% critical, ≥1.5 high, ≥0.7 medium', url: 'https://data.ecb.europa.eu/data/datasets/EXR',
      };
    });
  },
};

export const alphavantage = {
  // Free keys allow 25 requests a day: two per run, every 3 hours.
  name: 'Alpha Vantage', category: 'eco', every: 180,
  ready: () => !!getKey(),
  async load() {
    const out = [];
    for (const [symbol, name] of [['GOLD', 'Gold'], ['SILVER', 'Silver']]) {
      if (out.length) await new Promise(r => setTimeout(r, 1500));
      const j = await getJson(`https://www.alphavantage.co/query?function=GOLD_SILVER_SPOT&symbol=${symbol}&apikey=${encodeURIComponent(getKey())}`);
      const price = Number(j.price ?? j.data?.[0]?.price);
      if (!(price > 0)) throw new Error(j.Information || j.Note || j['Error Message'] || 'Unexpected reply: ' + Object.keys(j));
      out.push({
        id: 'av:' + symbol, type: 'Precious Metals', title: `${name} $${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`,
        location: 'Spot price per troy ounce', time: j.timestamp ? time(String(j.timestamp).replace(' ', 'T')) || Date.now() : Date.now(),
        severity: null, rule: 'Spot price only; no change data, so not rated', url: 'https://www.alphavantage.co/',
      });
    }
    return out;
  },
};
