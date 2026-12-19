// Ilustraciones de «Acerca de y ayuda»: dibujos SVG hechos con las mismas siluetas del radar, sin imágenes externas.
// Usan los colores de la app (variables CSS), así que cambian solas con el modo claro u oscuro.
import { SHAPES } from '../radar/shapeDefs.js';

const NS = 'http://www.w3.org/2000/svg';
const TEXT = 'var(--text)';
const MUTED = 'var(--muted)';
const LINE = 'var(--line)';
const ACCENT = 'var(--accent)';
const RARE = 'var(--rare-fg)';
const HOME = '#d9453a';

function el(parent, name, attrs = {}, text) {
  const n = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  if (text !== undefined) n.textContent = text;
  parent.append(n);
  return n;
}

function svgBox(h, label) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 320 ' + h);
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', label);
  s.setAttribute('class', 'art');
  return s;
}

const label = (p, x, y, t, o = {}) =>
  el(p, 'text', { x, y, fill: o.fill || TEXT, 'font-size': o.size || 12, 'text-anchor': o.anchor || 'start', 'font-weight': o.bold ? 600 : 400 }, t);

// Avión con la silueta del radar. rot en grados (0 = morro arriba), size = escala (1 ≈ 22 px de largo).
export function plane(p, kind, x, y, size, rot, fill) {
  const g = el(p, 'g', { transform: 'translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + size + ')', fill });
  const shape = SHAPES[kind] || SHAPES.jet;
  shape.polys.forEach(poly => el(g, 'path', { d: poly.map(([a, b], i) => (i ? 'L' : 'M') + a + ' ' + b).join(' ') + 'Z' }));
  return g;
}

function arrow(p, x1, y1, x2, y2, color = MUTED) {
  el(p, 'line', { x1, y1, x2, y2, stroke: color, 'stroke-width': 1.4 });
  const a = Math.atan2(y2 - y1, x2 - x1);
  const pts = [[0, 0], [-6, -3.2], [-6, 3.2]].map(([u, v]) =>
    (x2 + u * Math.cos(a) - v * Math.sin(a)).toFixed(1) + ',' + (y2 + u * Math.sin(a) + v * Math.cos(a)).toFixed(1)).join(' ');
  el(p, 'polygon', { points: pts, fill: color });
}

const ART = {
  radar() {
    const s = svgBox(200, 'Radar con tu lugar en el centro, círculos de alcance, aeropuertos y aviones alrededor.');
    const cx = 95, cy = 100;
    [88, 58, 29].forEach(r => el(s, 'circle', { cx, cy, r, fill: 'none', stroke: LINE, 'stroke-width': 1.5 }));
    el(s, 'line', { x1: cx, y1: cy, x2: cx, y2: cy - 88, stroke: LINE, 'stroke-width': 1.5 });
    label(s, cx, cy - 92, 'N', { fill: HOME, anchor: 'middle', bold: true });
    el(s, 'circle', { cx, cy, r: 5, fill: HOME });
    el(s, 'rect', { x: 124, y: 52, width: 11, height: 11, fill: 'none', stroke: MUTED, 'stroke-width': 1.5 });
    plane(s, 'jet', 62, 55, 0.8, -30, TEXT);
    plane(s, 'regional', 60, 150, 0.8, 200, TEXT);
    plane(s, 'jet', 138, 120, 0.8, 60, ACCENT);
    el(s, 'circle', { cx: 138, cy: 120, r: 15, fill: 'none', stroke: ACCENT, 'stroke-width': 1.8 });
    label(s, 200, 36, 'Aeropuerto', { bold: true });
    arrow(s, 198, 33, 138, 57);
    label(s, 200, 84, 'Tu lugar', { bold: true });
    arrow(s, 198, 81, cx + 8, cy - 2);
    label(s, 200, 128, 'Alcance', { bold: true });
    label(s, 200, 143, 'círculos de distancia', { fill: MUTED, size: 11 });
    arrow(s, 198, 132, 180, 129);
    label(s, 200, 175, 'Avión más cercano', { bold: true, fill: ACCENT });
    arrow(s, 198, 171, 155, 132, ACCENT);
    return s;
  },
  cercano() {
    const s = svgBox(120, 'Dos aviones: el más cercano, dentro de un círculo azul, y uno raro, en ámbar.');
    plane(s, 'jet', 80, 42, 1.3, 45, ACCENT);
    el(s, 'circle', { cx: 80, cy: 42, r: 27, fill: 'none', stroke: ACCENT, 'stroke-width': 2 });
    label(s, 80, 96, 'Más cercano', { anchor: 'middle', bold: true, fill: ACCENT });
    label(s, 80, 111, 'sale en la ficha', { anchor: 'middle', size: 11, fill: MUTED });
    plane(s, 'fighter', 240, 42, 1.3, 45, RARE);
    label(s, 240, 96, 'Raro', { anchor: 'middle', bold: true, fill: RARE });
    label(s, 240, 111, 'militar o emergencia', { anchor: 'middle', size: 11, fill: MUTED });
    return s;
  },
  fases() {
    const s = svgBox(150, 'Un avión que despega va creciendo y uno que aterriza va encogiendo.');
    label(s, 6, 30, 'Despega', { bold: true });
    label(s, 6, 45, 'crece', { size: 11, fill: MUTED });
    [[130, 0.7], [190, 1.05], [260, 1.5]].forEach(([x, k]) => plane(s, 'jet', x, 38, k, 90, TEXT));
    arrow(s, 100, 75, 300, 75);
    label(s, 6, 112, 'Aterriza', { bold: true });
    label(s, 6, 127, 'encoge', { size: 11, fill: MUTED });
    [[130, 1.5], [200, 1.05], [260, 0.7]].forEach(([x, k]) => plane(s, 'jet', x, 120, k, 90, TEXT));
    label(s, 310, 70, 'el tamaño depende de la altitud', { anchor: 'end', size: 11, fill: MUTED });
    return s;
  },
  aeropuertos() {
    const s = svgBox(70, 'Los aeropuertos se dibujan como cuadrados: más grande el cuadrado, más grande el aeropuerto.');
    el(s, 'rect', { x: 28, y: 20, width: 18, height: 18, fill: 'none', stroke: MUTED, 'stroke-width': 1.8 });
    label(s, 56, 34, 'Aeropuerto grande', { bold: true });
    el(s, 'rect', { x: 180, y: 24, width: 10, height: 10, fill: 'none', stroke: MUTED, 'stroke-width': 1.5 });
    label(s, 198, 34, 'Pequeño', { bold: true });
    return s;
  },
  seguir() {
    const s = svgBox(130, 'Ruta de un vuelo seguido, con el origen, el destino y el avión por el camino.');
    el(s, 'path', { d: 'M 40 100 Q 130 20 280 40', fill: 'none', stroke: MUTED, 'stroke-width': 1.8, 'stroke-dasharray': '5 5' });
    el(s, 'circle', { cx: 40, cy: 100, r: 5, fill: TEXT });
    el(s, 'circle', { cx: 280, cy: 40, r: 5, fill: TEXT });
    label(s, 40, 120, 'Origen', { anchor: 'middle', bold: true });
    label(s, 280, 62, 'Destino', { anchor: 'middle', bold: true });
    plane(s, 'jet', 135, 47, 1.2, 70, ACCENT);
    el(s, 'circle', { cx: 135, cy: 47, r: 20, fill: 'none', stroke: ACCENT, 'stroke-width': 2 });
    return s;
  },
  sinConexion() {
    const s = svgBox(56, 'Aviso que aparece en la ficha cuando no hay conexión.');
    el(s, 'rect', { x: 4, y: 6, width: 312, height: 44, rx: 10, fill: 'var(--warn-bg)', stroke: 'var(--warn-line)' });
    label(s, 160, 33, 'Sin conexión. Sigo con la última foto del cielo.', { fill: 'var(--warn-fg)', anchor: 'middle', size: 12 });
    return s;
  },
  privacidad() {
    const s = svgBox(150, 'Tu dispositivo pide los aviones a un servidor intermedio, que los pide a adsb.fi, y pide la ruta directamente a adsbdb.');
    const box = (x, y, w, t1, t2) => {
      el(s, 'rect', { x, y, width: w, height: 40, rx: 9, fill: 'var(--card)', stroke: LINE, 'stroke-width': 1.5 });
      label(s, x + w / 2, t2 ? y + 17 : y + 25, t1, { anchor: 'middle', bold: true, size: 12 });
      if (t2) label(s, x + w / 2, y + 31, t2, { anchor: 'middle', size: 11, fill: MUTED });
    };
    box(4, 20, 92, 'Tu dispositivo');
    box(114, 20, 92, 'Servidor', 'intermedio');
    box(224, 20, 92, 'adsb.fi', 'posiciones');
    arrow(s, 97, 40, 113, 40);
    arrow(s, 207, 40, 223, 40);
    label(s, 160, 12, 'lugar y alcance', { anchor: 'middle', size: 11, fill: MUTED });
    box(224, 96, 92, 'adsbdb', 'rutas');
    el(s, 'path', { d: 'M 50 62 L 50 116 L 222 116', fill: 'none', stroke: MUTED, 'stroke-width': 1.4 });
    arrow(s, 210, 116, 223, 116);
    label(s, 135, 110, 'solo el indicativo del vuelo', { anchor: 'middle', size: 11, fill: MUTED });
    return s;
  }
};

export function createArt(name) {
  const make = ART[name];
  return make ? make() : null;
}
