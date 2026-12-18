const HALF = [[0, -11], [1.5, -8], [1.5, -3], [11, 3], [11, 5], [1.5, 2.5], [1.2, 8], [4.5, 10.5], [4.5, 12], [0, 10.5]];

export function drawJet(ctx, color, s) {
  ctx.fillStyle = color;
  ctx.beginPath();
  HALF.forEach((p, i) => (i ? ctx.lineTo(p[0] * s, p[1] * s) : ctx.moveTo(p[0] * s, p[1] * s)));
  for (let i = HALF.length - 2; i >= 1; i--) ctx.lineTo(-HALF[i][0] * s, HALF[i][1] * s);
  ctx.closePath();
  ctx.fill();
}
