import { CONFIG } from '../config.js';
import { hasInternet } from './probe.js';

export async function fetchFlights() {
  const url = `${CONFIG.flightsBase}/lat/${CONFIG.lat}/lon/${CONFIG.lon}/dist/${CONFIG.radiusNm}`;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(url, { signal: ctl.signal, cache: 'no-store' });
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
