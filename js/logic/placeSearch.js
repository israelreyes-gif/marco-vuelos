// Búsqueda de lugares en data/places.json (ciudades de más de 50.000 habitantes, capitales y países).
// Formato: { c: [[código, nombre del país, índice de su ciudad principal]],
//            p: [[nombre, índice de país, lat, lon, habitantes, esCapital, nombre en español]] }
import { builtinNear } from '../settings/places.js';

let loading = null;

export const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function loadPlaces() {
  if (!loading) {
    const v = encodeURIComponent(window.__version || '');
    loading = fetch('data/places.json?v=' + v)
      .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(d => ({
        ...d,
        pn: d.p.map(p => [norm(p[0]), p[6] ? norm(p[6]) : null]),
        cn: d.c.map(c => norm(c[1]))
      }))
      .catch(e => { loading = null; throw e; });
  }
  return loading;
}

const rank = (text, q) => {
  if (text === q) return -0.5;
  if (text.startsWith(q)) return 0;
  if (text.includes(' ' + q) || text.includes('-' + q) || text.includes('/ ' + q)) return 1;
  return text.includes(q) ? 2 : -1;
};

// Un resultado es { kind: 'country' | 'city', i } (índice de país o de lugar).
export function search(d, query, limit = 25) {
  const q = norm(query.trim());
  if (q.length < 2) return [];
  const out = [];
  const best = names => names.reduce((m, t) => {
    const r = t ? rank(t, q) : -1;
    return r === -1 ? m : (m === null || r < m ? r : m);
  }, null);
  d.cn.forEach((t, i) => { const r = best([t]); if (r !== null) out.push({ kind: 'country', i, r: r - 0.5 }); });
  d.pn.forEach((t, i) => { const r = best(t); if (r !== null) out.push({ kind: 'city', i, r, pop: d.p[i][4] }); });
  out.sort((a, b) => (a.r - b.r) || ((b.pop || 0) - (a.pop || 0)));
  return out.slice(0, limit);
}

export function placeOf(d, i) {
  const p = d.p[i];
  const base = { name: p[6] || p[0], sub: d.c[p[1]][1], lat: p[2], lon: p[3] };
  const b = builtinNear(p[2], p[3]);
  return b ? { name: b.name, sub: b.sub, lat: b.lat, lon: b.lon, markers: b.markers } : base;
}

export const countryPlace = (d, ci) => placeOf(d, d.c[ci][2]);

// Ciudades de un país (más pobladas primero).
export function citiesOf(d, ci) {
  const out = [];
  d.p.forEach((p, i) => { if (p[1] === ci) out.push(i); });
  return out;
}

export function fmtPop(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.', ',') + ' M hab.';
  return Math.round(n / 1000) + ' mil hab.';
}
