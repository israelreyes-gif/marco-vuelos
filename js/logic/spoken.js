// Distancias y alturas escritas para que la voz las lea bien, en las unidades elegidas.
const KM_PER_MI = 1.609344;
const KM_PER_NM = 1.852;

function round(v) {
  if (v >= 50) return Math.round(v / 10) * 10;
  if (v >= 10) return Math.round(v / 5) * 5;
  return Math.max(1, Math.round(v));
}

export function spokenDist(km, unit) {
  if (unit === 'mi') return round(km / KM_PER_MI) + ' millas';
  if (unit === 'nm') return round(km / KM_PER_NM) + ' millas náuticas';
  return round(km) + ' kilómetros';
}

export function spokenAlt(ft, unit) {
  if (unit === 'm') return Math.round(ft * 0.3048 / 100) * 100 + ' metros';
  return Math.round(ft / 1000) * 1000 + ' pies';
}
