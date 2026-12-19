const stop = e => e.preventDefault();

['gesturestart', 'gesturechange', 'gestureend'].forEach(n => {
  document.addEventListener(n, stop, { passive: false });
});
['touchmove', 'wheel', 'dblclick', 'contextmenu'].forEach(n => {
  document.addEventListener(n, e => {
    // Los ajustes pueden desplazarse si no caben en pantalla.
    if (n !== 'dblclick' && n !== 'contextmenu' && e.target.closest && e.target.closest('#panel, #settings .card, #picker .card, #flightBox .card')) return;
    e.preventDefault();
  }, { passive: false });
});

let lastTap = 0;
document.addEventListener('touchend', e => {
  const now = Date.now();
  if (e.target.closest && e.target.closest('#settings, #picker, #flightBox')) { lastTap = 0; return; }
  if (now - lastTap < 350) e.preventDefault();
  lastTap = now;
}, { passive: false });
