import { makeProjector, advance } from '../geo.js';
import { normalize } from './aircraft.js';

const MAX_TRAIL = 12;
const MAX_AGE_SEC = 180;

export function createStore(center) {
  const project = makeProjector(center.lat, center.lon);
  const map = new Map();

  function update(rawList, nowMs) {
    const seen = new Set();
    rawList.forEach(raw => {
      const ac = normalize(raw);
      if (!ac) return;
      seen.add(ac.hex);
      const p = project(ac.lat, ac.lon);
      const old = map.get(ac.hex);
      const trail = old ? old.trail : [];
      trail.push([p.x, p.y]);
      if (trail.length > MAX_TRAIL) trail.shift();
      map.set(ac.hex, { ac, x: p.x, y: p.y, t: nowMs - ac.seen * 1000, trail });
    });
    Array.from(map.keys()).forEach(k => { if (!seen.has(k)) map.delete(k); });
  }

  function positions(nowMs) {
    const out = [];
    map.forEach(e => {
      const dt = Math.max(0, (nowMs - e.t) / 1000);
      if (dt > MAX_AGE_SEC) return;
      const p = advance(e.x, e.y, e.ac.track, e.ac.gs, dt);
      out.push({ ac: e.ac, x: p.x, y: p.y, d: Math.hypot(p.x, p.y), trail: e.trail });
    });
    return out;
  }

  return { update, positions };
}
