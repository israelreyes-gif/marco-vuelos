// Altura del sol sobre el horizonte (grados) en un lugar y momento. Sin red, solo cálculo.
const RAD = Math.PI / 180;

export function sunElevation(lat, lon, date) {
  const n = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
  const L = 280.46 + 0.9856474 * n;
  const g = (357.528 + 0.9856003 * n) * RAD;
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const eps = (23.439 - 0.0000004 * n) * RAD;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
  const gmst = 280.46061837 + 360.98564736629 * n;
  const ha = (gmst + lon) * RAD - ra;
  const la = lat * RAD;
  const s = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha);
  return Math.asin(s) / RAD;
}

// Día = sol por encima del horizonte (con la refracción de -0,833°).
export function isDay(lat, lon, date = new Date()) {
  return sunElevation(lat, lon, date) > -0.833;
}
