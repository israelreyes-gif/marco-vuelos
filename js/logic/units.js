// Unidades de medida elegidas en Ajustes: distancia, altitud y velocidad.
// Los datos llegan en km, pies y nudos; aquí solo se convierten y se escriben.
import { loadSettings } from '../settings/settings.js';

const KM_PER_MI = 1.609344;
const KM_PER_NM = 1.852;
const M_PER_FT = 0.3048;
const KMH_PER_KT = 1.852;
const MPH_PER_KT = 1.150779;

export const DIST_OPTIONS = [['km', 'km'], ['Millas', 'mi'], ['Náuticas', 'nm']];
export const ALT_OPTIONS = [['Pies (ft)', 'ft'], ['Metros (m)', 'm']];
export const SPD_OPTIONS = [['Nudos', 'kt'], ['km/h', 'kmh'], ['mph', 'mph']];

const DEFAULTS = { dist: 'km', alt: 'ft', spd: 'kt' };
const valid = (opts, v, d) => (opts.some(o => o[1] === v) ? v : d);

let cache = null;

// Unidades guardadas (con las de siempre si no hay nada guardado). Se leen una vez y se recuerdan.
export function getUnits() {
  if (!cache) {
    const u = loadSettings().units || {};
    cache = {
      dist: valid(DIST_OPTIONS, u.dist, DEFAULTS.dist),
      alt: valid(ALT_OPTIONS, u.alt, DEFAULTS.alt),
      spd: valid(SPD_OPTIONS, u.spd, DEFAULTS.spd)
    };
  }
  return cache;
}

// Tras guardar nuevos ajustes: la próxima lectura vuelve a mirar lo guardado.
export function refreshUnits() { cache = null; }

const nf = new Intl.NumberFormat('es-ES');
const nf1 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

export function fmtDist(km, unit) {
  if (unit === 'mi') return nf1.format(km / KM_PER_MI) + ' mi';
  if (unit === 'nm') return nf1.format(km / KM_PER_NM) + ' NM';
  return nf1.format(km) + ' km';
}

export function fmtAlt(ft, unit) {
  if (unit === 'm') return nf.format(Math.round(ft * M_PER_FT / 10) * 10) + ' m';
  return nf.format(Math.round(ft / 25) * 25) + ' ft';
}

export function fmtSpd(kt, unit) {
  if (unit === 'kmh') return nf.format(Math.round(kt * KMH_PER_KT)) + ' km/h';
  if (unit === 'mph') return nf.format(Math.round(kt * MPH_PER_KT)) + ' mph';
  return nf.format(Math.round(kt)) + ' kt';
}

// Círculos del radar para cada unidad de distancia: radios intermedios (en km) y texto del círculo exterior.
export function ringsFor(unit, rKm) {
  const k = unit === 'mi' ? KM_PER_MI : unit === 'nm' ? KM_PER_NM : 1;
  const steps = unit === 'nm' ? [5, 10] : [10, 20];
  const label = fmtDist(rKm, unit).replace(/,0 /, ' ');
  return { rings: steps.map(s => s * k).filter(r => r < rKm * 0.95), label };
}
