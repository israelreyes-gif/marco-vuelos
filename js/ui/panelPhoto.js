// Foto del avión que se muestra en la ficha (Planespotters). Se pide una sola vez por avión, se recuerda
// 24 h solo en memoria (no se guardan imágenes) y, si no hay foto o falla la red, el hueco queda oculto.
import { fetchPhoto } from '../collection/photos.js';
import { safePhoto } from '../logic/safeUrl.js';

const DAY_MS = 24 * 3600 * 1000;
const RETRY_MS = 60000;
const MAX_CACHE = 60;

// els: { root, img, link, credit }. fetcher se puede cambiar en las pruebas.
export function createPanelPhoto(els, fetcher = fetchPhoto, clock = Date.now) {
  const cache = new Map(); // hex → { p: foto | null | undefined (falló), t }
  const pending = new Set();
  let cur = null;

  function render(raw) {
    const p = safePhoto(raw);
    if (!p) {
      els.root.hidden = true;
      els.img.removeAttribute('src');
      return;
    }
    els.img.src = p.src;
    els.link.href = p.link;
    els.credit.textContent = p.by ? 'Foto: ' + p.by : 'Planespotters';
    els.root.hidden = false;
  }

  const fresh = e => clock() - e.t < (e.p === undefined ? RETRY_MS : DAY_MS);

  async function ask(hex) {
    if (pending.has(hex)) return;
    pending.add(hex);
    const p = await fetcher(hex);
    pending.delete(hex);
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
    cache.set(hex, { p, t: clock() });
    if (cur === hex) render(p || null);
  }

  // Se llama en cada dibujo con el avión de la ficha (o null): solo hace algo cuando cambia.
  function show(hex) {
    if (hex === cur) {
      const e = hex && cache.get(hex);
      if (e && e.p === undefined && !fresh(e)) ask(hex);
      return;
    }
    cur = hex;
    render(null);
    if (!hex) return;
    const e = cache.get(hex);
    if (e && fresh(e)) render(e.p || null);
    else ask(hex);
  }

  els.img.addEventListener('error', () => render(null));
  return { show };
}
