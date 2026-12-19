// Pantalla completa propia (no una ventana emergente): cabecera con «‹ Volver», cuerpo con scroll y pie opcional.
// Cada pantalla abierta añade una entrada al historial, así el gesto o el botón «atrás» del navegador la cierra
// y, si hay varias apiladas (Ajustes > Acerca de), cierra solo la de arriba.
import { attachDialog } from './dialog.js';

const pages = [];
const BEHIND = ['app', 'settingsBtn', 'collectionBtn'];

function setBehind(inert) {
  BEHIND.forEach(id => { const el = document.getElementById(id); if (el) el.inert = inert; });
}

window.addEventListener('popstate', () => {
  if (!pages.length) return;
  // Con un selector o el buscador de vuelo encima, «atrás» no cierra la pantalla de debajo.
  const top = pages[pages.length - 1];
  if (top.isLocked() || document.querySelector('#picker, #flightBox')) { history.pushState({ mvPage: pages.length }, ''); return; }
  top.remove();
});

// locked: no se puede cerrar hasta llamar a unlock() (el asistente de la primera vez).
export function openPage({ id, title, onClose, locked = false }) {
  const wrap = document.createElement('div');
  wrap.id = id;
  wrap.className = 'page';
  const card = document.createElement('div');
  card.className = 'card';
  const head = document.createElement('header');
  head.className = 'pageHead';
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'back';
  back.textContent = '‹ Volver';
  const h2 = document.createElement('h2');
  h2.textContent = title;
  head.append(back, h2);
  const body = document.createElement('div');
  body.className = 'pageBody';
  const foot = document.createElement('div');
  foot.className = 'pageFoot';
  foot.hidden = true;
  card.append(head, body, foot);
  wrap.append(card);
  document.body.append(wrap);

  let gone = false;
  let lock = locked;
  back.hidden = lock;
  let release = () => {};
  const api = {
    wrap, body, foot,
    isLocked: () => lock,
    unlock() { lock = false; back.hidden = false; },
    setTitle(t, focus) {
      h2.textContent = t;
      if (focus) { h2.tabIndex = -1; h2.focus({ preventScroll: true }); }
    },
    showFoot() { foot.hidden = false; },
    remove() {
      if (gone) return;
      gone = true;
      const i = pages.indexOf(api);
      if (i >= 0) pages.splice(i, 1);
      release();
      wrap.remove();
      if (!pages.length) setBehind(false);
      if (onClose) onClose();
    },
    // Cierra por el historial (así queda limpio); si el navegador no avisa, cierra igualmente.
    close() {
      if (gone || lock) return;
      if (pages[pages.length - 1] !== api) { api.remove(); return; }
      history.back();
      setTimeout(api.remove, 400);
    }
  };

  pages.push(api);
  setBehind(true);
  history.pushState({ mvPage: pages.length }, '');
  back.addEventListener('click', api.close);
  release = attachDialog(wrap, api.close);
  return api;
}
