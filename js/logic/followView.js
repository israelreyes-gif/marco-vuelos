import { makeProjector, KM_PER_NM } from '../geo.js';
import { targetRange, stepRange } from './autoZoom.js';
import { flightPhase } from './phase.js';

// Estado del seguimiento de un vuelo: qué avión es, dónde está el centro del radar,
// qué alcance tiene (zoom automático) y dónde caen el origen, el destino y tu lugar.
const MAX_QUERY_NM = 120;

export function createFollowView(minKm, home) {
  let hex = null;
  let last = null;
  let kept = null;
  let range = minKm;
  let target = minKm;
  let prev = 0;

  function start(ac, nowMs) {
    hex = ac.hex;
    last = { lat: ac.lat, lon: ac.lon };
    kept = ac;
    range = minKm;
    target = minKm;
    prev = nowMs;
  }

  function stop() {
    hex = null; last = null; kept = null;
  }

  // Radio (en millas náuticas) que conviene pedir a la fuente para cubrir lo que se ve.
  // Tope de 120: pedir más trae cientos de aviones lejanos que no aportan y gasta datos.
  function queryNm() {
    return Math.min(MAX_QUERY_NM, Math.max(20, Math.ceil(Math.max(range, target) / KM_PER_NM * 1.1)));
  }

  function frame(nowMs, store, route) {
    const loc = store.locate(hex, nowMs);
    if (loc) { last = { lat: loc.lat, lon: loc.lon }; kept = loc.ac; }
    const proj = makeProjector(last.lat, last.lon);
    const end = (name, lat, lon) => {
      if (typeof lat !== 'number') return null;
      const p = proj(lat, lon);
      return { name, x: p.x, y: p.y, d: Math.hypot(p.x, p.y) };
    };
    const from = route ? end(route.from, route.fromLat, route.fromLon) : null;
    const to = route ? end(route.to, route.toLat, route.toLon) : null;
    target = targetRange(from && from.d, to && to.d, minKm);
    range = stepRange(range, target, (nowMs - prev) / 1000);
    prev = nowMs;
    const h = proj(home.lat, home.lon);
    return {
      proj, centre: last, lost: !loc, ac: kept, rKm: range, from, to,
      home: { name: home.place, x: h.x, y: h.y },
      phase: flightPhase(kept, from && from.d, to && to.d)
    };
  }

  return { start, stop, frame, queryNm, active: () => hex !== null, hex: () => hex, last: () => last };
}
