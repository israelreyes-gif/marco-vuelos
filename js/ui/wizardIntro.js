// Entrada de la primera vez: un radar que barre y enciende aviones, aparece el nombre y pasa solo al paso 1.
// Se salta tocando la pantalla; con «reducir movimiento» no se muestra.
import { plane } from './aboutArt.js';

const NS = 'http://www.w3.org/2000/svg';
const SPIN_S = 1.6;
const TOTAL_MS = 3800;
// Aviones del dibujo: ángulo en grados (desde arriba, en sentido horario), distancia al centro, tipo y color.
const BLIPS = [[70, 95, 'jet', 'var(--text)'], [150, 60, 'jet', 'var(--accent)'], [230, 105, 'regional', 'var(--text)'], [310, 75, 'jet', 'var(--text)']];

function svgEl(parent, name, attrs) {
  const n = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  parent.append(n);
  return n;
}

export function playIntro(container, done) {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
  const box = document.createElement('div');
  box.className = 'intro';
  box.tabIndex = 0;
  box.setAttribute('role', 'button');
  box.setAttribute('aria-label', 'Marco de vuelos. Toca para empezar');

  const svg = svgEl(box, 'svg', { viewBox: '0 0 320 320', 'aria-hidden': 'true' });
  [120, 80, 40].forEach(r => svgEl(svg, 'circle', { cx: 160, cy: 160, r, fill: 'none', stroke: 'var(--line)', 'stroke-width': 1.5 }));
  const sweep = svgEl(svg, 'g', { class: 'introSweep' });
  svgEl(sweep, 'path', { d: 'M160 160 L160 40 A120 120 0 0 0 100 56 Z', fill: 'var(--accent)', opacity: 0.2 });
  svgEl(sweep, 'line', { x1: 160, y1: 160, x2: 160, y2: 40, stroke: 'var(--accent)', 'stroke-width': 2 });
  svgEl(svg, 'circle', { cx: 160, cy: 160, r: 4.5, fill: '#d9453a' });
  BLIPS.forEach(([deg, r, kind, color]) => {
    const a = deg * Math.PI / 180;
    const g = svgEl(svg, 'g', { class: 'introBlip' });
    g.style.animationDelay = (deg / 360 * SPIN_S).toFixed(2) + 's';
    plane(g, kind, 160 + r * Math.sin(a), 160 - r * Math.cos(a), 1.1, deg + 20, color);
  });

  const title = document.createElement('h1');
  title.className = 'introTitle';
  title.textContent = 'Marco de vuelos';
  const sub = document.createElement('p');
  sub.className = 'introSub';
  sub.textContent = 'los aviones de tu cielo';
  box.append(title, sub);
  container.replaceChildren(box);

  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    box.remove();
    done();
  };
  const timer = setTimeout(() => { box.classList.add('out'); setTimeout(finish, 350); }, TOTAL_MS);
  box.addEventListener('click', finish);
  box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } });
}
