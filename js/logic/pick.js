import { rareReason } from '../model/aircraft.js';

export function pickShown(items) {
  let rare = null;
  let near = null;
  items.forEach(i => {
    if (rareReason(i.ac) && (!rare || i.d < rare.d)) rare = i;
    if (!near || i.d < near.d) near = i;
  });
  return rare || near;
}
