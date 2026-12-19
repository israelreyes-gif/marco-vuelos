export const KM_PER_NM = 1.852;

export function makeProjector(lat0, lon0) {
  const kx = Math.cos(lat0 * Math.PI / 180) * 111.32;
  const ky = 110.57;
  return (lat, lon) => ({ x: (lon - lon0) * kx, y: (lat - lat0) * ky });
}

export function advance(x, y, trackDeg, gsKt, dtSec) {
  const v = gsKt * KM_PER_NM / 3600 * dtSec;
  const r = trackDeg * Math.PI / 180;
  return { x: x + Math.sin(r) * v, y: y + Math.cos(r) * v };
}

// Como advance, pero sobre latitud y longitud (sirve cuando el centro del radar se mueve).
export function advanceLatLon(lat, lon, trackDeg, gsKt, dtSec) {
  const v = gsKt * KM_PER_NM / 3600 * dtSec;
  const r = trackDeg * Math.PI / 180;
  return {
    lat: lat + Math.cos(r) * v / 110.57,
    lon: lon + Math.sin(r) * v / (Math.cos(lat * Math.PI / 180) * 111.32)
  };
}
