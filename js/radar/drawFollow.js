import { getUnits, fmtDist } from '../logic/units.js';

// Capa del seguimiento: línea de la ruta, origen, destino y tu lugar (si cae dentro del radar).
// f = { from, to, home }; cada punto lleva x, y (km desde el avión), d (distancia) y name.
function clampTo(p, maxD) {
  if (p.d <= maxD) return { x: p.x, y: p.y };
  const s = maxD / p.d;
  return { x: p.x * s, y: p.y * s };
}

function label(ctx, q, h, u, size, name, sub, color) {
  const right = q.X <= size / 2;
  ctx.fillStyle = color;
  ctx.textAlign = right ? 'left' : 'right';
  const x = right ? q.X + h + 4 * u : q.X - h - 4 * u;
  ctx.fillText(name || '', x, q.Y - 1 * u);
  ctx.globalAlpha = 0.75;
  ctx.fillText(sub, x, q.Y + 11 * u);
  ctx.globalAlpha = 1;
}

export function drawFollowLayer(ctx, P, k, u, COL, size, rKm, f) {
  const o = P(0, 0);
  const unit = getUnits().dist;
  ctx.save();
  ctx.beginPath();
  ctx.arc(o.X, o.Y, rKm * k, 0, Math.PI * 2);
  ctx.clip();
  if (f.from || f.to) {
    ctx.strokeStyle = COL.txt;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.setLineDash([4 * u, 4 * u]);
    ctx.beginPath();
    if (f.from) { const a = P(f.from.x, f.from.y); ctx.moveTo(a.X, a.Y); ctx.lineTo(o.X, o.Y); } else ctx.moveTo(o.X, o.Y);
    if (f.to) { const b = P(f.to.x, f.to.y); ctx.lineTo(b.X, b.Y); }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  ctx.font = `${Math.max(10, 11 * u)}px sans-serif`;
  ctx.textBaseline = 'alphabetic';
  [['from', f.from], ['to', f.to]].forEach(([role, e]) => {
    if (!e) return;
    const c = clampTo(e, rKm * 0.86);
    const q = P(c.x, c.y);
    const h = 5 * u;
    const color = role === 'to' ? COL.dest : COL.txt;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.5;
    if (role === 'to') ctx.fillRect(q.X - h, q.Y - h, 2 * h, 2 * h); else ctx.strokeRect(q.X - h, q.Y - h, 2 * h, 2 * h);
    label(ctx, q, h, u, size, e.name, fmtDist(e.d, unit), color);
  });

  if (f.home) {
    const hd = Math.hypot(f.home.x, f.home.y);
    if (hd <= rKm * 0.95) {
      const q = P(f.home.x, f.home.y);
      ctx.fillStyle = COL.home;
      ctx.beginPath();
      ctx.arc(q.X, q.Y, 3.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = q.X <= size / 2 ? 'left' : 'right';
      ctx.fillText(f.home.name || '', q.X + (q.X <= size / 2 ? 7 : -7) * u, q.Y + 4 * u);
    }
  }
  ctx.textAlign = 'left';
}
