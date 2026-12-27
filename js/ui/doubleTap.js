const GAP_MS = 350;
const NEAR_PX = 40;

// Doble toque sobre un elemento. Se usa pointerup porque lock.js frena el segundo «click» para que el
// navegador no haga zoom.
export function attachDoubleTap(el, onDouble) {
  let last = null;
  el.addEventListener('pointerup', e => {
    const now = Date.now();
    if (last && now - last.t < GAP_MS && Math.hypot(e.clientX - last.x, e.clientY - last.y) < NEAR_PX) {
      last = null;
      onDouble();
      return;
    }
    last = { t: now, x: e.clientX, y: e.clientY };
  });
}
