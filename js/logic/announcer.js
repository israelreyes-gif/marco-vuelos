import { nearestCity } from './cityNear.js';
import { spokenDist, spokenAlt } from './spoken.js';

const GAP_MS = 150000;      // silencio mínimo entre comentarios del viaje
const CITY_EVERY_MS = 5000; // cada cuánto se mira qué ciudad hay cerca
const CITY_RANGE_KM = 35;
const CITY_MIN_POP = 100000;
const OVERFLY_KM = 12;
const APPROACH_KM = 100;
const MIN_ALT_FT = 3000;

// Avisos de voz del seguimiento.
// Siempre (básicos y completos): despegue y aterrizaje, una vez por vuelo.
// Completos, además: aproximación al destino, altitud de crucero, mitad del viaje y ciudades
// que se sobrevuelan; estos últimos con un silencio mínimo entre ellos para no cansar.
export function createAnnouncer(say) {
  let f, lastAt, lastCityAt, cand, cities;

  function reset() {
    f = { takeoff: false, landing: false, approach: false, cruise: false, half: false };
    lastAt = 0;
    lastCityAt = 0;
    cand = null;
    cities = new Set();
  }
  reset();

  function speak(text, now) {
    lastAt = now;
    say(text);
  }

  function cityComment(i) {
    if (!i.places || i.ac.alt < MIN_ALT_FT) return false;
    if (i.now - lastCityAt < CITY_EVERY_MS) return false;
    lastCityAt = i.now;
    const c = nearestCity(i.places, i.centre.lat, i.centre.lon, CITY_RANGE_KM, CITY_MIN_POP);
    if (!c || cities.has(c.name)) { cand = null; return false; }
    if (!cand || cand.name !== c.name) cand = { name: c.name, min: c.d };
    else if (c.d < cand.min) cand.min = c.d;
    if (!(c.d < 4 || c.d > cand.min + 2)) return false;
    cities.add(c.name);
    speak((cand.min < OVERFLY_KM ? 'Sobrevolamos ' : 'Pasamos cerca de ') + c.name + '.', i.now);
    cand = null;
    return true;
  }

  // i: { now, level ('full' | 'basic' | 'off'), phase, route, lost, ac, centre, dO, dD (km o null),
  //      units ({dist, alt}), places (datos de ciudades o null) }
  function check(i) {
    if (i.lost) return;
    const route = i.route;
    if (i.phase === 'Despegando' && !f.takeoff) {
      f.takeoff = true;
      speak(route && route.from ? 'Vamos a despegar de ' + route.from + '.' : 'Vamos a despegar.', i.now);
      return;
    }
    if (i.phase === 'Aterrizando' && !f.landing) {
      f.landing = true;
      speak(route && route.to ? 'Vamos a tomar tierra en ' + route.to + '.' : 'Vamos a tomar tierra.', i.now);
      return;
    }
    if (i.level !== 'full') return;
    const busy = i.phase === 'Despegando' || i.phase === 'Aterrizando';
    if (!f.approach && i.dD != null && i.dD <= APPROACH_KM && i.dD > 30 && !busy) {
      f.approach = true;
      const to = route && route.to ? ' de ' + route.to : '';
      speak('Nos aproximamos al aeropuerto' + to + '. Faltan unos ' + spokenDist(i.dD, i.units.dist) + '.', i.now);
      return;
    }
    if (i.now - lastAt < GAP_MS || busy) return;
    if (!f.cruise && i.phase === 'Crucero') {
      f.cruise = true;
      speak('Hemos alcanzado la altitud de crucero, a unos ' + spokenAlt(i.ac.alt, i.units.alt) + '.', i.now);
      return;
    }
    if (!f.half && i.phase === 'Crucero' && i.dO != null && i.dD != null && i.dD <= i.dO && i.dO + i.dD > 400) {
      f.half = true;
      const to = route && route.to ? ' hasta ' + route.to : '';
      speak('Llevamos recorrida la mitad del viaje. Faltan unos ' + spokenDist(i.dD, i.units.dist) + to + '.', i.now);
      return;
    }
    cityComment(i);
  }

  return { reset, check };
}
