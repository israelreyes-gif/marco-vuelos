import { kindOf, kindLabel } from '../logic/kind.js';
import { getUnits, fmtDist, fmtAlt, fmtSpd } from '../logic/units.js';
import { createPanelPhoto } from './panelPhoto.js';

const IDS = ['badge', 'call', 'air', 'route', 'dist', 'alt', 'spd', 'kind', 'typ', 'stamp', 'destCell', 'toDest', 'typCell', 'findBtn'];
const el = {};
const last = {};
const radar = document.getElementById('radar');
let radarLabel = '';
IDS.forEach(id => { el[id] = document.getElementById(id); });
const photoLink = document.getElementById('photo');
const photo = createPanelPhoto({ root: photoLink, img: photoLink.querySelector('img'), link: photoLink, credit: document.getElementById('credit') });

function set(id, text) {
  if (last[id] !== text) {
    el[id].textContent = text;
    last[id] = text;
  }
}

function setHidden(id, hide) {
  if (last['h' + id] !== hide) {
    el[id].hidden = hide;
    last['h' + id] = hide;
  }
}

function setBadge(text, kind) {
  set('badge', text);
  const cls = 'badge ' + kind;
  if (el.badge.className !== cls) el.badge.className = cls;
}

function routeText(route) {
  if (route === undefined) return 'Buscando ruta…';
  if (!route || !route.from || !route.to) return 'Ruta no disponible';
  return route.from + ' → ' + route.to;
}

// view: { mode: 'auto' | 'selected' | 'follow', shown, route, rare, special, age,
//         dist (km, si no es la del radar), dir, phase, lost, toDest (km) }
// Texto del radar para el lector de pantalla: cambia solo al cambiar el avión mostrado.
function setRadarLabel(text) {
  if (text === radarLabel) return;
  radarLabel = text;
  radar.setAttribute('aria-label', text);
}

export function updatePanel(view) {
  const un = getUnits();
  set('stamp', view.age < 1000 ? 'Datos de hace ' + Math.round(view.age) + ' s' : 'Sin datos todavía');
  const s = view.shown;
  const follow = view.mode === 'follow';
  const showDest = follow && view.toDest != null;
  setHidden('destCell', !showDest);
  const sat = !!(s && s.ac.sat);
  setHidden('typCell', sat);
  setHidden('findBtn', sat);
  photo.show(s && !sat ? s.ac.hex : null);
  if (!s) {
    setBadge('Cielo despejado', 'idle');
    set('call', 'Sin aviones');
    set('air', '');
    set('route', 'Esperando un vuelo por la zona');
    set('dist', '--'); set('alt', '--'); set('spd', '--'); set('kind', '--'); set('typ', '--');
    setRadarLabel('Radar de aviones cercanos. No hay aviones por la zona.');
    return;
  }
  if (follow) setBadge(view.lost ? 'Siguiendo · sin señal' : 'Siguiendo · ' + view.phase, 'follow');
  else if (sat) setBadge('Especial: ISS', 'iss');
  else if (view.rare) setBadge('Raro: ' + view.rare, 'rare');
  else if (view.special) setBadge('Especial: ' + view.special, 'special');
  else if (view.mode === 'selected') setBadge('Seleccionado', 'near');
  else setBadge('Más cercano', 'near');
  set('call', s.ac.call || s.ac.reg || s.ac.hex);
  setRadarLabel('Radar de aviones cercanos. Avión mostrado: ' + (s.ac.call || s.ac.reg || s.ac.hex) + '.');
  set('air', sat ? s.ac.model : (view.route && view.route.airline ? view.route.airline : ''));
  set('route', sat ? 'En órbita' : routeText(view.route));
  const km = view.dist != null ? view.dist : s.d;
  set('dist', fmtDist(km, un.dist) + (view.dir ? ' ' + view.dir : ''));
  set('alt', sat ? fmtDist(s.ac.altKm, un.dist) : fmtAlt(s.ac.alt, un.alt));
  set('spd', fmtSpd(s.ac.gs, un.spd));
  set('kind', kindLabel(kindOf(s.ac)));
  set('typ', s.ac.model || '--');
  if (showDest) set('toDest', fmtDist(view.toDest, un.dist));
}
