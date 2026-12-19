// Pantalla de carga (el radar que gira, definida en index.html): se quita cuando la app está lista,
// pero no antes de minMs desde que se abrió la página, para que se vea el barrido completo.
let ended = false;

export function endSplash(minMs) {
  if (ended) return;
  ended = true;
  const el = document.getElementById('splash');
  if (!el) return;
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 400);
  }, Math.max(0, minMs - performance.now()));
}

// Por si algo falla al arrancar: nunca se queda puesta.
setTimeout(() => endSplash(0), 9000);
