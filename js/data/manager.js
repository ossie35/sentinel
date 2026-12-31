import usgs from './usgs.js';
import gdacs from './gdacs.js';
import eonet from './eonet.js';
import openmeteo from './openmeteo.js';
import gdelt from './gdelt.js';
import who from './who.js';
import { coingecko, ecb, alphavantage } from './economy.js';
import { donkiSource, neowsSource } from './nasa.js';

export const SOURCES = [usgs, gdacs, eonet, openmeteo, donkiSource, neowsSource, gdelt, who, alphavantage, ecb, coingecko];
const KEY = 'sentinel.data.';
const listeners = new Set();
// name -> { events, updated, error }. Only real responses are ever stored.
export const data = {};

const notify = () => listeners.forEach(fn => fn());
export function onData(fn) { listeners.add(fn); fn(); }
export const events = () => Object.values(data).flatMap(d => d.events).sort((a, b) => b.time - a.time);

async function refresh(source) {
  const slot = data[source.name];
  if (slot.busy || source.ready?.() === false) return;
  slot.busy = true;
  try {
    const before = new Map(slot.events.map(e => [e.id, e]));
    slot.events = (await source.load()).map(e => {
      // Keep a log of changes this app has actually seen between refreshes.
      const old = before.get(e.id), log = [...(old?.log || [])];
      if (old && old.title !== e.title) log.push({ time: Date.now(), text: `Seen by SENTINEL: "${old.title}" → "${e.title}"` });
      if (old && old.severity !== e.severity) log.push({ time: Date.now(), text: `Seen by SENTINEL: severity ${old.severity || 'unrated'} → ${e.severity || 'unrated'}` });
      return { ...e, log: log.slice(-20), source: source.name, category: source.category || 'natural' };
    });
    slot.updated = Date.now();
    slot.error = null;
    try { localStorage.setItem(KEY + source.name, JSON.stringify({ events: slot.events, updated: slot.updated })); } catch {}
  } catch (error) {
    console.warn(source.name, error);
    slot.error = error.message;
  }
  slot.busy = false;
  notify();
}

// Used after the user saves a key.
export const refreshNow = name => refresh(SOURCES.find(s => s.name === name));

export function startData() {
  for (const source of SOURCES) {
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(KEY + source.name)); } catch {}
    data[source.name] = { events: (cached?.events || []).map(e => ({ ...e, category: source.category || 'natural' })), updated: cached?.updated || 0, error: null };
    const period = source.every * 6e4;
    const run = () => refresh(source);
    // Respect rate limits across page reloads.
    setTimeout(() => { run(); setInterval(run, period); }, Math.max(0, data[source.name].updated + period - Date.now()));
  }
  notify();
}
