// Posición actual de la Estación Espacial Internacional (wheretheiss.at: gratis, sin clave, 1 petición/s).
const URL_ISS = 'https://api.wheretheiss.at/v1/satellites/25544';

// Devuelve { lat, lon, altKm, velKmh, ts (segundos del servidor) } o null si falla.
export async function fetchIss() {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch(URL_ISS, { signal: ctl.signal, cache: 'no-store' });
    if (!r.ok) return null;
    const j = await r.json();
    if (![j.latitude, j.longitude, j.altitude, j.velocity, j.timestamp].every(Number.isFinite)) return null;
    return { lat: j.latitude, lon: j.longitude, altKm: j.altitude, velKmh: j.velocity, ts: j.timestamp };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
