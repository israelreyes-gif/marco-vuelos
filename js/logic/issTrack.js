import { advance } from '../geo.js';
import { distKm, bearingDeg } from './geodesy.js';

const KM_PER_NM = 1.852;
const MAX_AGE_S = 60; // sin datos nuevos durante un minuto, la ISS se deja de dibujar
const MAX_EXTRA_S = 20; // y nunca se adelanta más de 20 s a su última posición

// Guarda las dos últimas posiciones de la ISS: con ellas se saca su rumbo y su velocidad sobre el
// suelo, y entre consulta y consulta se calcula dónde está (va a unos 7 km/s, cruza el radar en segundos).
export function createIssTrack() {
  let prev = null;
  let last = null;
  let track = null;
  let groundKt = 0;

  function push(s, recvMs) {
    if (!s) return;
    if (last && s.ts <= last.ts) return;
    prev = last;
    last = { ...s, recv: recvMs };
    if (prev) {
      const dt = last.ts - prev.ts;
      const d = distKm(prev.lat, prev.lon, last.lat, last.lon);
      if (dt > 0 && d > 0) {
        track = bearingDeg(prev.lat, prev.lon, last.lat, last.lon);
        groundKt = d / dt * 3600 / KM_PER_NM;
      }
    }
  }

  // Elemento listo para el radar (como los de store.positions), o null si no hay datos recientes.
  function item(nowMs, project) {
    if (!last) return null;
    const age = (nowMs - last.recv) / 1000;
    if (age > MAX_AGE_S) return null;
    const p = project(last.lat, last.lon);
    const q = track == null ? p : advance(p.x, p.y, track, groundKt, Math.min(MAX_EXTRA_S, Math.max(0, age)));
    const ac = {
      hex: 'iss', call: 'ISS', reg: '', model: 'Estación Espacial Internacional', code: 'ISS', cat: '',
      sat: true, altKm: last.altKm, alt: last.altKm * 3280.84, gs: last.velKmh / KM_PER_NM,
      track, lat: last.lat, lon: last.lon, squawk: '', emergency: 'none', mil: false, seen: 0
    };
    return { ac, x: q.x, y: q.y, d: Math.hypot(q.x, q.y), trail: [] };
  }

  return { push, item };
}
