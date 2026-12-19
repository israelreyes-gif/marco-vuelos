// Comportamiento común de las ventanas (ajustes, lugar, buscar vuelo): se anuncian como ventana
// al lector de pantalla, Escape las cierra, el foco no se escapa fuera y al cerrar vuelve a donde estaba.
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
const stack = [];

// backdrop: true cierra también al tocar fuera de la tarjeta. Devuelve la función que hay que llamar al cerrar.
export function attachDialog(wrap, close, { backdrop = false } = {}) {
  const card = wrap.querySelector('.card');
  const before = document.activeElement;
  const token = {};
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  const title = card.querySelector('h2');
  if (title) {
    title.id = wrap.id + 'Title';
    wrap.setAttribute('aria-labelledby', title.id);
  }

  const onKey = e => {
    if (stack[stack.length - 1] !== token) return; // solo manda la ventana de más arriba
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const items = Array.from(card.querySelectorAll(FOCUSABLE)).filter(el => !el.hidden && el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const here = document.activeElement;
    if (!card.contains(here) || (e.shiftKey && (here === first || here === card))) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (!e.shiftKey && here === last) {
      e.preventDefault();
      first.focus();
    }
  };

  stack.push(token);
  document.addEventListener('keydown', onKey);
  if (backdrop) wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  // El foco empieza en la propia tarjeta (no en un campo) para que no salte el teclado en pantalla.
  card.setAttribute('tabindex', '-1');
  card.focus({ preventScroll: true });

  return function release() {
    document.removeEventListener('keydown', onKey);
    const i = stack.indexOf(token);
    if (i >= 0) stack.splice(i, 1);
    if (before && before.isConnected && before.focus) before.focus({ preventScroll: true });
  };
}
