import { CONFIG } from '../config.js';

const KEY = 'mv_routes_v1';
const OK_MS = 24 * 3600 * 1000;
const MISS_MS = 3600 * 1000;
const pending = new Map();
const cache = load();

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {}
}

export function cachedRoute(call) {
  const e = cache[call];
  if (!e) return undefined;
  const ttl = e.route ? OK_MS : MISS_MS;
  if (Date.now() - e.t > ttl) return undefined;
  return e.route;
}

export function getRoute(call) {
  if (!call) return Promise.resolve(null);
  const c = cachedRoute(call);
  if (c !== undefined) return Promise.resolve(c);
  if (pending.has(call)) return pending.get(call);
  const p = fetchRoute(call).finally(() => pending.delete(call));
  pending.set(call, p);
  return p;
}

async function fetchRoute(call) {
  try {
    const r = await fetch(`${CONFIG.routesBase}/${encodeURIComponent(call)}`);
    if (!r.ok && r.status !== 404) return null;
    const j = await r.json();
    const fr = j && j.response && j.response.flightroute;
    const route = fr ? {
      airline: fr.airline ? fr.airline.name : null,
      from: fr.origin ? fr.origin.municipality : null,
      to: fr.destination ? fr.destination.municipality : null
    } : null;
    cache[call] = { t: Date.now(), route };
    save();
    return route;
  } catch (e) {
    return null;
  }
}
