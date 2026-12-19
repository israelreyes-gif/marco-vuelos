import { CONFIG } from '../config.js';
import { spanishName } from '../logic/cityNames.js';

const KEY = 'mv_routes_v3';
const OK_MS = 24 * 3600 * 1000;
const MISS_MS = 3600 * 1000;
const FETCH_MS = 8000;
const RETRY_MS = 60000;
const pending = new Map();
const retryAt = new Map();
const cache = load();

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
}

const MAX_ENTRIES = 400;

// Evita que la caché crezca sin fin en un aparato siempre encendido: quita lo caducado y, si aún sobra, lo más antiguo.
function prune() {
  const now = Date.now();
  Object.keys(cache).forEach(k => {
    if (now - cache[k].t > (cache[k].route ? OK_MS : MISS_MS)) delete cache[k];
  });
  const keys = Object.keys(cache);
  if (keys.length > MAX_ENTRIES) {
    keys.sort((a, b) => cache[a].t - cache[b].t).slice(0, keys.length - MAX_ENTRIES).forEach(k => { delete cache[k]; });
  }
}

function save() {
  prune();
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

function endOf(o) {
  const ok = o && typeof o.latitude === 'number' && typeof o.longitude === 'number';
  return {
    name: o ? spanishName(o.municipality || o.iata_code || o.icao_code || null) : null,
    lat: ok ? o.latitude : null,
    lon: ok ? o.longitude : null
  };
}

function buildRoute(fr) {
  const a = endOf(fr.origin);
  const b = endOf(fr.destination);
  return {
    airline: fr.airline ? fr.airline.name : null,
    icao: fr.callsign_icao || null,
    from: a.name, fromLat: a.lat, fromLon: a.lon,
    to: b.name, toLat: b.lat, toLon: b.lon
  };
}

// Un fallo de red no se guarda como «este vuelo no tiene ruta»: se devuelve null y se pide repetir al minuto.
function failed(call) {
  retryAt.set(call, Date.now() + RETRY_MS);
  return null;
}

// true una sola vez cuando toca repetir una consulta que falló.
export function retryDue(call) {
  const t = retryAt.get(call);
  if (t === undefined || Date.now() < t) return false;
  retryAt.delete(call);
  return true;
}

async function fetchRoute(call) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), FETCH_MS);
  try {
    const r = await fetch(`${CONFIG.routesBase}/${encodeURIComponent(call)}`, { signal: ctl.signal });
    if (!r.ok && r.status !== 404) return failed(call);
    const j = await r.json();
    const fr = j && j.response && j.response.flightroute;
    const route = fr ? buildRoute(fr) : null;
    cache[call] = { t: Date.now(), route };
    retryAt.delete(call);
    save();
    return route;
  } catch (e) {
    return failed(call);
  } finally {
    clearTimeout(timer);
  }
}
