const HIT_PX = 28;

// Toque sobre el radar: elige el avión dibujado más cercano al dedo (o ninguno si no hay uno cerca).
export function attachTap(canvas, getHits, onPick) {
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    let best = null;
    let bd = HIT_PX * HIT_PX;
    getHits().forEach(h => {
      const d = (h.X - x) ** 2 + (h.Y - y) ** 2;
      if (d < bd) { bd = d; best = h; }
    });
    onPick(best ? best.hex : null);
  });
}
