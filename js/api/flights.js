import { CONFIG } from '../config.js';
import { hasInternet } from './probe.js';

const MAX_RETRY_S = 300; // tope: nunca esperar más de 5 minutos

// La fuente solo admite 1 petición por segundo: todas pasan por aquí con 1,1 s de separación.
let gate = Promise.resolve();
let lastAt = 0;
function slot() {
  gate = gate.then(async () => {
    const w = lastAt + 1100 - Date.now();
    if (w > 0) await new Promise(r => setTimeout(r, w));
    lastAt = Date.now();
  });
  return gate;
}

async function request(path) {
  await slot();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(CONFIG.flightsBase + path, { signal: ctl.signal, cache: 'no-store' });
    if (r.status === 429) {
      return { status: 'limit', retryAfter: Math.min(MAX_RETRY_S, Number(r.headers.get('Retry-After')) || 15) };
    }
    if (!r.ok) return { status: 'error', code: r.status };
    const j = await r.json();
    return { status: 'ok', aircraft: j.aircraft || j.ac || [] };
  } catch (e) {
    return { status: (await hasInternet()) ? 'unreachable' : 'offline' };
  } finally {
    clearTimeout(timer);
  }
}

export function fetchFlights() {
  return fetchAround(CONFIG.lat, CONFIG.lon, CONFIG.radiusNm);
}

export function fetchAround(lat, lon, nm) {
  return request(`/lat/${lat}/lon/${lon}/dist/${nm}`);
}

export function fetchHex(hex) {
  return request('/hex/' + encodeURIComponent(hex));
}

export function fetchCallsign(call) {
  return request('/callsign/' + encodeURIComponent(call));
}
