import { fetchCallsign } from './flights.js';
import { getRoute } from './routes.js';

// Limpia lo que escribe el usuario: «ib 3166» → «IB3166».
export function cleanCode(text) {
  return String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function validCode(code) {
  return /^[A-Z0-9]{3,8}$/.test(code) && /[0-9]/.test(code) && /[A-Z]/.test(code);
}

// Busca en el aire el vuelo que lleva ese número (el del billete, IB3166, o el indicativo, IBE3166).
// Devuelve { status: 'ok', raw } con el avión tal como lo da la fuente,
// { status: 'bad' }, { status: 'notfound', route }, o el fallo de la fuente ({ status: 'limit' | ... }).
export async function findFlight(text) {
  const code = cleanCode(text);
  if (!validCode(code)) return { status: 'bad' };
  const route = await getRoute(code);
  const tries = [];
  if (route && route.icao) tries.push(route.icao);
  if (!tries.includes(code)) tries.push(code);
  for (const call of tries) {
    const res = await fetchCallsign(call);
    if (res.status !== 'ok') return res;
    const hit = res.aircraft.find(a => typeof a.lat === 'number' && typeof a.lon === 'number');
    if (hit) return { status: 'ok', raw: hit };
  }
  return { status: 'notfound', route };
}
