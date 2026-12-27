import { advance, advanceLatLon } from '../geo.js';
import { normalize } from './aircraft.js';

const MAX_TRAIL = 12;
const MAX_AGE_SEC = 180;

// Guarda cada avión con su última posición real (lat/lon) y su estela. El proyector (a km desde
// el centro del radar) se pasa al pedir las posiciones, así el centro puede moverse.
export function createStore() {
  const map = new Map();

  // keepHex: el avión que se sigue; se conserva aunque falte en una consulta y aunque esté en tierra.
  function update(rawList, nowMs, keepHex) {
    const seen = new Set();
    rawList.forEach(raw => {
      if (!raw || typeof raw !== 'object') return;
      let ac = null;
      try { ac = normalize(raw, raw.hex === keepHex); } catch (e) { return; } // un registro raro no tumba a los demás
      if (!ac) return;
      seen.add(ac.hex);
      const old = map.get(ac.hex);
      const trail = old ? old.trail : [];
      trail.push([ac.lat, ac.lon]);
      if (trail.length > MAX_TRAIL) trail.shift();
      map.set(ac.hex, { ac, t: nowMs - ac.seen * 1000, u: nowMs, trail });
    });
    Array.from(map.keys()).forEach(k => { if (!seen.has(k) && k !== keepHex) map.delete(k); });
  }

  // trailHex: undefined = estela de todos; un código = solo la de ese avión; null = ninguna.
  function positions(nowMs, project, trailHex) {
    const out = [];
    map.forEach(e => {
      // Si el dato ya llegó viejo no se dibuja. Si es la red la que falla, el avión se queda
      // donde le toca a los 3 minutos (no desaparece): es la «última foto del cielo».
      if ((e.u - e.t) / 1000 > MAX_AGE_SEC) return;
      const dt = Math.min(MAX_AGE_SEC, Math.max(0, (nowMs - e.t) / 1000));
      const p = project(e.ac.lat, e.ac.lon);
      const q = e.ac.track == null ? p : advance(p.x, p.y, e.ac.track, e.ac.gs, dt);
      const wantTrail = trailHex === undefined || trailHex === e.ac.hex;
      const trail = wantTrail ? e.trail.map(t => { const s = project(t[0], t[1]); return [s.x, s.y]; }) : [];
      out.push({ ac: e.ac, x: q.x, y: q.y, d: Math.hypot(q.x, q.y), trail });
    });
    return out;
  }

  // Posición estimada ahora de un avión (lat/lon), o null si no se sabe.
  function locate(hex, nowMs) {
    const e = map.get(hex);
    if (!e) return null;
    const dt = Math.max(0, (nowMs - e.t) / 1000);
    if (dt > MAX_AGE_SEC) return null;
    const p = e.ac.track == null ? { lat: e.ac.lat, lon: e.ac.lon } : advanceLatLon(e.ac.lat, e.ac.lon, e.ac.track, e.ac.gs, dt);
    return { lat: p.lat, lon: p.lon, ac: e.ac };
  }

  return { update, positions, locate };
}
