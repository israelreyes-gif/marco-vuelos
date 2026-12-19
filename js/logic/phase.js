// Fase del vuelo a partir del avión (en tierra, altura, velocidad vertical) y de su distancia
// al origen y al destino (km, o null si no se conocen).
const NEAR_KM = 30;
const LOW_FT = 4000;
const RATE_FPM = 300;

export function flightPhase(ac, dOrigin, dDest) {
  if (!ac) return '';
  const nearO = dOrigin != null && dOrigin < NEAR_KM;
  const nearD = dDest != null && dDest < NEAR_KM;
  const landing = dDest != null && (dOrigin == null || dDest < dOrigin);
  if (ac.ground) {
    if (ac.gs < 5) return 'En tierra';
    if (ac.gs < 40) return 'Rodando';
    return landing ? 'Aterrizando' : 'Despegando';
  }
  if (ac.rate != null) {
    if (ac.rate > RATE_FPM) return nearO && ac.alt < LOW_FT ? 'Despegando' : 'Subiendo';
    if (ac.rate < -RATE_FPM) return nearD && ac.alt < LOW_FT ? 'Aterrizando' : 'Descendiendo';
  }
  if (nearD && ac.alt < 2500) return 'Aterrizando';
  return ac.alt >= 20000 ? 'Crucero' : 'En vuelo';
}
