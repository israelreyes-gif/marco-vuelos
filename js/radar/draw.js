import { drawShape } from './shapes.js';
import { kindOf } from '../logic/kind.js';
import { rareReason } from '../model/aircraft.js';
import { makeProjector } from '../geo.js';

const COL = {
  ring: '#2a3855',
  axis: '#1c2740',
  txt: '#8fa3c4',
  plane: '#e6edf7',
  sel: '#5ab0ff',
  rare: '#ffb020',
  home: '#ff5c5c'
};

function sizeForAlt(alt) {
  return 0.3 + 0.7 * Math.min(Math.max(alt, 0), 8000) / 8000;
}

function drawTrail(ctx, it, P, color) {
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  ctx.beginPath();
  it.trail.forEach((q, i) => {
    const p = P(q[0], q[1]);
    if (i) ctx.lineTo(p.X, p.Y); else ctx.moveTo(p.X, p.Y);
  });
  const e = P(it.x, it.y);
  ctx.lineTo(e.X, e.Y);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function drawRadar(ctx, size, items, shown, cfg, rKm, facingDeg = 0) {
  const c = size / 2;
  const k = (size / 2 - 8) / rKm;
  const u = size / 440;
  const rad = facingDeg * Math.PI / 180;
  const cs = Math.cos(rad);
  const sn = Math.sin(rad);
  // Gira el mapa para que el rumbo "facingDeg" quede arriba (0 = norte arriba).
  const P = (x, y) => ({ X: c + (x * cs - y * sn) * k, Y: c - (x * sn + y * cs) * k });
  const project = makeProjector(cfg.lat, cfg.lon);

  ctx.clearRect(0, 0, size, size);
  ctx.lineWidth = 1;
  ctx.strokeStyle = COL.ring;
  [10, 20, rKm].forEach(r => { ctx.beginPath(); ctx.arc(c, c, r * k, 0, Math.PI * 2); ctx.stroke(); });
  ctx.strokeStyle = COL.axis;
  ctx.beginPath();
  [[0, -rKm, 0, rKm], [-rKm, 0, rKm, 0]].forEach(l => {
    const a = P(l[0], l[1]);
    const b = P(l[2], l[3]);
    ctx.moveTo(a.X, a.Y); ctx.lineTo(b.X, b.Y);
  });
  ctx.stroke();

  ctx.fillStyle = COL.txt;
  ctx.font = `${Math.max(10, 11 * u)}px sans-serif`;
  ctx.fillText('20 km', c + 20 * k - 36 * u, c - 4);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  [['N', 0, 1], ['E', 1, 0], ['S', 0, -1], ['O', -1, 0]].forEach(([t, dx, dy]) => {
    const p = P(dx * rKm * 0.93, dy * rKm * 0.93);
    ctx.fillStyle = '#0f182b';
    ctx.beginPath(); ctx.arc(p.X, p.Y, 8 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = t === 'N' ? '#ff8a8a' : COL.txt;
    ctx.fillText(t, p.X, p.Y);
  });
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COL.txt;

  (cfg.markers || []).forEach(m => {
    const p = project(m.lat, m.lon);
    ctx.strokeStyle = COL.txt;
    const q = P(p.x, p.y);
    ctx.strokeRect(q.X - 3, q.Y - 3, 6, 6);
    ctx.fillText(m.name, q.X + 8, q.Y + 4);
  });

  const ordered = items.slice().sort((a, b) => (a === shown) - (b === shown));
  ordered.forEach(it => {
    const isShown = shown && it.ac.hex === shown.ac.hex;
    const rare = !!rareReason(it.ac);
    const color = rare ? COL.rare : (isShown ? COL.sel : COL.plane);
    const s = sizeForAlt(it.ac.alt) * u * 1.05;
    const pos = P(it.x, it.y);
    drawTrail(ctx, it, P, color);
    if (isShown) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pos.X, pos.Y, (7 + 11 * sizeForAlt(it.ac.alt)) * u, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(pos.X, pos.Y);
    ctx.rotate(it.ac.track * Math.PI / 180 - rad);
    drawShape(ctx, kindOf(it.ac), color, s);
    ctx.restore();
    if (isShown || rare) {
      ctx.fillStyle = color;
      ctx.fillText(it.ac.call || it.ac.hex, pos.X + 14 * u, pos.Y - 8 * u);
    }
  });

  ctx.fillStyle = COL.home;
  ctx.beginPath();
  ctx.arc(c, c, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COL.txt;
  ctx.fillText(cfg.place, c + 8, c + 14);
}
