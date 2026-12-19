// Zoom automático del seguimiento: el alcance sigue a la menor de las dos distancias
// (al origen o al destino). Cerca de un aeropuerto se acerca; a mitad de ruta se aleja
// hasta que origen y destino quedan en lados opuestos.
export const MAX_KM = 460; // límite de lo que da la fuente de datos alrededor del avión
const MARGIN = 1.15;
const EASE_SEC = 1.5;

export function targetRange(dOrigin, dDest, minKm) {
  if (dOrigin == null && dDest == null) return minKm;
  const d = dOrigin == null ? dDest : dDest == null ? dOrigin : Math.min(dOrigin, dDest);
  return Math.min(MAX_KM, Math.max(minKm, d * MARGIN));
}

// Acerca el alcance actual al deseado de forma suave (en escala logarítmica).
export function stepRange(cur, target, dtSec) {
  const f = 1 - Math.exp(-Math.min(Math.max(dtSec, 0), 1) / EASE_SEC);
  return Math.exp(Math.log(cur) + (Math.log(target) - Math.log(cur)) * f);
}
