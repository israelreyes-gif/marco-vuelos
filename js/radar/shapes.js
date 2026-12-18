import { SHAPES } from './shapeDefs.js';

export function drawShape(ctx, kind, color, s) {
  const shape = SHAPES[kind] || SHAPES.jet;
  ctx.fillStyle = color;
  shape.polys.forEach(poly => {
    ctx.beginPath();
    poly.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)));
    ctx.closePath();
    ctx.fill();
  });
  if (shape.lines.length) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, 1.3 * s);
    shape.lines.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(a[0] * s, a[1] * s);
      ctx.lineTo(b[0] * s, b[1] * s);
      ctx.stroke();
    });
  }
}
