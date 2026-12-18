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

function drawTrail(ctx, it, px, py, color) {
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  ctx.beginPath();
  it.trail.forEach((q, i) => (i ? ctx.lineTo(px(q[0]), py(q[1])) : ctx.moveTo(px(q[0]), py(q[1]))));
  ctx.lineTo(px(it.x), py(it.y));
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function drawRadar(ctx, size, items, shown, cfg, rKm) {
  const c = size / 2;
  const k = (size / 2 - 8) / rKm;
  const u = size / 440;
  const px = x => c + x * k;
  const py = y => c - y * k;
  const project = makeProjector(cfg.lat, cfg.lon);

  ctx.clearRect(0, 0, size, size);
  ctx.lineWidth = 1;
  ctx.strokeStyle = COL.ring;
  [10, 20, rKm].forEach(r => { ctx.beginPath(); ctx.arc(c, c, r * k, 0, Math.PI * 2); ctx.stroke(); });
  ctx.strokeStyle = COL.axis;
  ctx.beginPath();
  ctx.moveTo(c, 8); ctx.lineTo(c, size - 8);
  ctx.moveTo(8, c); ctx.lineTo(size - 8, c);
  ctx.stroke();

  ctx.fillStyle = COL.txt;
  ctx.font = `${Math.max(10, 11 * u)}px sans-serif`;
  ctx.fillText('20 km', c + 20 * k - 36 * u, c - 4);
  ctx.fillText('N', c + 5, 18);

  (cfg.markers || []).forEach(m => {
    const p = project(m.lat, m.lon);
    ctx.strokeStyle = COL.txt;
    ctx.strokeRect(px(p.x) - 3, py(p.y) - 3, 6, 6);
    ctx.fillText(m.name, px(p.x) + 8, py(p.y) + 4);
  });

  const ordered = items.slice().sort((a, b) => (a === shown) - (b === shown));
  ordered.forEach(it => {
    const isShown = shown && it.ac.hex === shown.ac.hex;
    const rare = !!rareReason(it.ac);
    const color = rare ? COL.rare : (isShown ? COL.sel : COL.plane);
    const s = sizeForAlt(it.ac.alt) * u * 1.05;
    drawTrail(ctx, it, px, py, color);
    if (isShown) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px(it.x), py(it.y), (7 + 11 * sizeForAlt(it.ac.alt)) * u, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(px(it.x), py(it.y));
    ctx.rotate(it.ac.track * Math.PI / 180);
    drawShape(ctx, kindOf(it.ac), color, s);
    ctx.restore();
    if (isShown || rare) {
      ctx.fillStyle = color;
      ctx.fillText(it.ac.call || it.ac.hex, px(it.x) + 14 * u, py(it.y) - 8 * u);
    }
  });

  ctx.fillStyle = COL.home;
  ctx.beginPath();
  ctx.arc(c, c, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COL.txt;
  ctx.fillText(cfg.place, c + 8, c + 14);
}
