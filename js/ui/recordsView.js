// Pestaña «Récords»: los mejores datos del radar y las estadísticas de aviones por día y por hora.
import { getUnits, fmtDist, fmtAlt, fmtSpd } from '../logic/units.js';

const CARDS = [
  ['highest', 'Más alto', (v, u) => fmtAlt(v, u.alt)],
  ['fastest', 'Más rápido', (v, u) => fmtSpd(v, u.spd)],
  ['closest', 'Más cercano', (v, u) => fmtDist(v, u.dist)],
  ['lowest', 'Más bajo', (v, u) => fmtAlt(v, u.alt)]
];

const when = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function box(label, value, sub, small) {
  const b = el('div', 'rcard');
  b.append(el('p', 'cmeta', label), el('p', small ? 'cname' : 'rval', value));
  if (sub) b.append(el('p', 'cmeta', sub));
  return b;
}

function hoursChart(hours) {
  const max = Math.max(...hours, 1);
  const peak = hours.indexOf(Math.max(...hours));
  const wrap = el('div', 'rhours');
  hours.forEach((n, h) => {
    const bar = el('span', 'rbar' + (n && h === peak ? ' peak' : ''));
    bar.style.height = Math.max(2, Math.round((n / max) * 60)) + 'px';
    bar.title = h + ' h: ' + n;
    wrap.append(bar);
  });
  const axis = el('div', 'raxis');
  ['0 h', '6 h', '12 h', '18 h', '24 h'].forEach(t => axis.append(el('span', '', t)));
  const out = el('div', 'rchart');
  out.append(wrap, axis);
  return out;
}

function top(found, label, n) {
  const names = Object.keys(found).sort((a, b) => found[b].n - found[a].n).slice(0, n)
    .map(c => (found[c].name || c) + ' (' + found[c].n + ')');
  return box(label, names.length ? names.join(', ') : '—', '', true);
}

export function buildRecords(records, collection, now) {
  const data = records.get();
  const un = getUnits();
  const root = el('div', 'rview');
  if (!data.since) {
    root.append(el('p', 'csum', 'Aún no hay datos. Los récords y las estadísticas empiezan a contar desde que pasa el primer avión por tu radar.'));
    return root;
  }
  const grid = el('div', 'rgrid');
  CARDS.forEach(([k, label, fmt]) => {
    const r = data.best[k];
    grid.append(r ? box(label, fmt(r.v, un), [r.name, r.call].filter(Boolean).join(' · ') + ' · ' + when(r.t)) : box(label, '—'));
  });
  if (data.busiest) grid.append(box('Día más movido', data.busiest.n + ' aviones', when(new Date(data.busiest.day + 'T12:00:00').getTime())));
  root.append(grid);

  root.append(el('h3', 'rh', 'Aviones vistos'));
  const m = el('div', 'rmetrics');
  [['Hoy', 1], ['7 días', 7], ['30 días', 30]].forEach(([l, n]) => m.append(box(l, String(records.lastDays(now, n)))));
  root.append(m);

  root.append(el('h3', 'rh', 'Horas con más tráfico'), hoursChart(data.hours));
  root.append(el('h3', 'rh', 'Los más vistos'),
    top(collection.models(), 'Modelos', 3), top(collection.airlines(), 'Aerolíneas', 3));
  root.append(el('p', 'aboutVer', 'Cuenta desde el ' + new Date(data.since).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }) + '.'));
  return root;
}
