import { distKm } from './geodesy.js';

// Ciudad (o capital) más cercana a un punto, dentro de maxKm. d = datos de data/places.json.
// Cada lugar es [nombre, índice de país, lat, lon, habitantes, esCapital, nombre en español].
export function nearestCity(d, lat, lon, maxKm, minPop) {
  const dLat = maxKm / 110;
  const dLon = maxKm / (111 * Math.max(0.2, Math.cos(lat * Math.PI / 180)));
  let best = null;
  d.p.forEach(p => {
    if (p[4] < minPop && !p[5]) return;
    if (Math.abs(p[2] - lat) > dLat || Math.abs(p[3] - lon) > dLon) return;
    const km = distKm(lat, lon, p[2], p[3]);
    if (km <= maxKm && (!best || km < best.d)) best = { name: p[6] || p[0], d: km };
  });
  return best;
}
