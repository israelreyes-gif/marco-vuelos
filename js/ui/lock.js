const stop = e => e.preventDefault();

['gesturestart', 'gesturechange', 'gestureend'].forEach(n => {
  document.addEventListener(n, stop, { passive: false });
});
['touchmove', 'wheel', 'dblclick', 'contextmenu'].forEach(n => {
  document.addEventListener(n, stop, { passive: false });
});

let lastTap = 0;
document.addEventListener('touchend', e => {
  const now = Date.now();
  if (e.target.closest && e.target.closest('#settings')) { lastTap = 0; return; }
  if (now - lastTap < 350) e.preventDefault();
  lastTap = now;
}, { passive: false });
