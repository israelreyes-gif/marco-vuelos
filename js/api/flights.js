import { CONFIG } from '../config.js';
import { hasInternet } from './probe.js';

async function request(path) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(CONFIG.flightsBase + path, { signal: ctl.signal, cache: 'no-store' });
    if (r.status === 429) {
      return { status: 'limit', retryAfter: Number(r.headers.get('Retry-After')) || 60 };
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
