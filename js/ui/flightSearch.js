// Ventana para escribir el número de vuelo (el del billete) y empezar a seguirlo.
import { findFlight } from '../api/findFlight.js';
import { messageFor } from './messages.js';
import { unlockVoice } from '../logic/voice.js';

function notFoundText(route) {
  if (route && route.from && route.to) {
    return 'Ese vuelo (' + route.from + ' → ' + route.to + ') no aparece en el aire ahora mismo. ' +
      'Puede que aún no haya despegado o que ya haya aterrizado.';
  }
  return 'No encuentro ese vuelo. Revisa el número: letras de la aerolínea y cifras, como IB3166.';
}

export function openFlightSearch(onFound) {
  const wrap = document.createElement('div');
  wrap.id = 'flightBox';
  wrap.className = 'overlay';
  wrap.innerHTML =
    '<div class="card"><h2>Buscar vuelo</h2>' +
    '<p class="hint">Escribe el número que sale en el billete o en las pantallas del aeropuerto.</p>' +
    '<input type="text" class="q" placeholder="Ej. IB3166" maxlength="12" autocomplete="off" ' +
    'autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="search">' +
    '<p class="msg" hidden></p>' +
    '<div class="row"><button type="button" class="cancel">Cancelar</button>' +
    '<button type="button" class="go primary">Buscar</button></div></div>';
  document.body.append(wrap);
  const q = wrap.querySelector('.q');
  const msg = wrap.querySelector('.msg');
  const go = wrap.querySelector('.go');
  const close = () => wrap.remove();
  const show = text => { msg.textContent = text; msg.hidden = !text; };
  let busy = false;

  async function search() {
    if (busy) return;
    busy = true;
    unlockVoice(); // iOS solo deja activar la voz dentro del toque del usuario
    go.disabled = true;
    show('Buscando…');
    const r = await findFlight(q.value);
    busy = false;
    go.disabled = false;
    if (r.status === 'ok') { close(); onFound(r.raw); return; }
    if (r.status === 'bad') show('Escribe letras y cifras, por ejemplo IB3166.');
    else if (r.status === 'notfound') show(notFoundText(r.route));
    else show(messageFor(r.status, r.retryAfter || r.code));
  }

  wrap.querySelector('.cancel').addEventListener('click', close);
  go.addEventListener('click', search);
  q.addEventListener('keydown', e => { if (e.key === 'Enter') search(); });
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  document.addEventListener('keydown', function esc(e) {
    if (!wrap.isConnected) { document.removeEventListener('keydown', esc); return; }
    if (e.key === 'Escape') close();
  });
  q.focus();
}
