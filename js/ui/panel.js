const IDS = ['badge', 'call', 'air', 'route', 'dist', 'alt', 'spd', 'typ', 'stamp'];
const el = {};
const last = {};
IDS.forEach(id => { el[id] = document.getElementById(id); });

function set(id, text) {
  if (last[id] !== text) {
    el[id].textContent = text;
    last[id] = text;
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

export function updatePanel(view) {
  const nf = new Intl.NumberFormat('es-ES');
  set('stamp', view.age < 1000 ? 'Datos de hace ' + Math.round(view.age) + ' s' : 'Sin datos todavía');
  const s = view.shown;
  if (!s) {
    setBadge('Cielo despejado', 'idle');
    set('call', 'Sin aviones');
    set('air', '');
    set('route', 'Esperando un vuelo por la zona');
    set('dist', '--'); set('alt', '--'); set('spd', '--'); set('typ', '--');
    return;
  }
  if (view.rare) setBadge('Raro: ' + view.rare, 'rare');
  else setBadge('Más cercano', 'near');
  set('call', s.ac.call || s.ac.reg || s.ac.hex);
  set('air', view.route && view.route.airline ? view.route.airline : '');
  set('route', routeText(view.route));
  set('dist', (Math.round(s.d * 10) / 10).toLocaleString('es-ES') + ' km');
  set('alt', nf.format(Math.round(s.ac.alt / 25) * 25) + ' ft');
  set('spd', nf.format(Math.round(s.ac.gs)) + ' kt');
  set('typ', s.ac.model || '--');
}
