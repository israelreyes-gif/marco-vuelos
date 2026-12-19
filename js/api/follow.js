import { fetchAround, fetchHex } from './flights.js';

// Consulta para seguir un avión: la zona alrededor de su última posición (así salen también los
// demás vuelos) y, si no aparece ahí, una búsqueda directa por su código.
export async function fetchFollow(last, nm, hex) {
  const res = await fetchAround(last.lat, last.lon, nm);
  if (res.status !== 'ok') return res;
  if (res.aircraft.some(a => a.hex === hex)) return res;
  const h = await fetchHex(hex);
  if (h.status === 'ok' && h.aircraft.length) {
    return { status: 'ok', aircraft: res.aircraft.concat(h.aircraft) };
  }
  return res;
}
