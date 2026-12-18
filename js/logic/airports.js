// Aeropuertos cercanos al lugar elegido, leídos de data/airports/ (OurAirports, dominio público).
// Los datos van en casillas de 5 x 5 grados; solo se descargan las que toca el radar.
// Cada aeropuerto: [nombre, lat, lon, tipo] con tipo 2 grande, 1 mediano, 0 pequeño.

const CELL = 5;

function cellsAround(lat, lon, rKm) {
  const dLat = rKm / 110.57;
  const dLon = rKm / (111.32 * Math.max(0.05, Math.cos(lat * Math.PI / 180)));
  const out = [];
  for (let a = Math.floor((lat - dLat) / CELL); a <= Math.floor((lat + dLat) / CELL); a++) {
    for (let b = Math.floor((lon - dLon) / CELL); b <= Math.floor((lon + dLon) / CELL); b++) out.push(a + '_' + b);
  }
  return out;
}

async function loadCell(key) {
  const v = encodeURIComponent(window.__version || '');
  const r = await fetch('data/airports/' + key + '.json?v=' + v);
  if (!r.ok) return []; // casilla sin aeropuertos
  return r.json();
}

export async function loadAirports(lat, lon, rKm) {
  try {
    const lists = await Promise.all(cellsAround(lat, lon, rKm).map(k => loadCell(k).catch(() => [])));
    const cos = Math.cos(lat * Math.PI / 180);
    return lists.flat()
      .filter(a => Math.hypot((a[2] - lon) * cos * 111.32, (a[1] - lat) * 110.57) <= rKm)
      .map(a => ({ name: a[0], lat: a[1], lon: a[2], type: a[3] }));
  } catch (e) {
    return [];
  }
}
