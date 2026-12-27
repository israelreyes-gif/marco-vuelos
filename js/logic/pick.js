import { rareReason } from '../model/aircraft.js';
import { specialName } from './special.js';

// Prioridad: ISS (cruza el radar en segundos) > raro (militar o emergencia) > especial (A380, Beluga, 747...) > el más cercano.
function rank(ac) {
  if (ac.sat) return 3;
  if (rareReason(ac)) return 2;
  return specialName(ac) ? 1 : 0;
}

export function pickShown(items) {
  let best = null;
  items.forEach(i => {
    if (!best) { best = i; return; }
    const a = rank(i.ac);
    const b = rank(best.ac);
    if (a > b || (a === b && i.d < best.d)) best = i;
  });
  return best;
}
