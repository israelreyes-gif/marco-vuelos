// Mira los aviones que hay en el radar y los anota en la colección. Cada avión cuenta una vez por visita.
import { kindOf } from '../logic/kind.js';
import { airlineCode, knownAirline } from './airlines.js';
import { modelName } from './models.js';

const EVERY_MS = 2000;
const REVISIT_MS = 30 * 60 * 1000;

export function createSightings(store, records) {
  const seen = new Map();
  let last = -EVERY_MS;

  // items: aviones dentro del radar. Devuelve las novedades: [{ kind: 'model'|'airline', name }].
  function check(items, now) {
    if (now - last < EVERY_MS) return [];
    last = now;
    const news = [];
    items.forEach(({ ac, d }) => {
      records.see(ac, d, now, ac.code ? modelName(ac.code, ac.model) : '');
      const t = seen.get(ac.hex);
      seen.set(ac.hex, now);
      if (t !== undefined && now - t < REVISIT_MS) return;
      records.count(now);
      const base = { hex: ac.hex, reg: ac.reg };
      if (ac.code) {
        const name = modelName(ac.code, ac.model);
        const info = { ...base, name, kind: kindOf(ac), mil: ac.mil };
        if (store.add('models', ac.code, info, now)) news.push({ kind: 'model', name });
      }
      const code = ac.mil ? null : airlineCode(ac.call);
      if (code) {
        const k = knownAirline(code);
        const name = k ? k.name : null;
        if (store.add('airlines', code, { ...base, name, country: k ? k.country : null }, now)) {
          news.push({ kind: 'airline', name: name || code });
        }
      }
    });
    if (seen.size > 600) seen.forEach((v, k) => { if (now - v > REVISIT_MS) seen.delete(k); });
    return news;
  }

  // Cuando la ruta de un vuelo dice el nombre de su aerolínea, se apunta si aún no se sabía.
  function learn(call, name) {
    const code = airlineCode(call);
    const e = code && store.airlines()[code];
    if (e && !e.name && name) store.patch('airlines', code, { name });
  }

  return { check, learn };
}
