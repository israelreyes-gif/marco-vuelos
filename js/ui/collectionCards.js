// Fichas de la colección: modelos de avión (cuadrícula) y aerolíneas (filas).
import { plane } from './aboutArt.js';
import { photoFresh } from '../collection/photos.js';
import { specialName } from '../logic/special.js';
import { safePhoto } from '../logic/safeUrl.js';

const NS = 'http://www.w3.org/2000/svg';

function silhouette(kind, dim) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '-16 -16 32 32');
  s.setAttribute('class', 'sil');
  s.setAttribute('aria-hidden', 'true');
  plane(s, kind || 'jet', 0, 0, 1.2, 0, dim ? 'var(--line)' : 'var(--accent)');
  return s;
}

function line(cls, text) {
  const p = document.createElement('p');
  p.className = cls;
  p.textContent = text;
  return p;
}

// Foto real (con el nombre del fotógrafo a la vista) o, si no hay, la silueta.
function pic(e, kind, now) {
  const box = document.createElement('div');
  box.className = 'pic';
  if (e && isRecent(e, now)) {
    const band = document.createElement('span');
    band.className = 'band';
    band.textContent = 'Reciente';
    box.append(band);
  }
  const credit = document.createElement('span');
  credit.className = 'credit';
  const photo = e && e.photo && photoFresh(e, now) ? safePhoto(e.photo) : null;
  if (photo) {
    const a = document.createElement('a');
    a.href = photo.link;
    a.target = '_blank';
    a.rel = 'noopener';
    const img = document.createElement('img');
    img.src = photo.src;
    img.alt = '';
    img.loading = 'lazy';
    img.referrerPolicy = 'origin';
    img.addEventListener('error', () => { a.replaceWith(silhouette(kind, false)); credit.textContent = ''; });
    a.append(img);
    box.append(a);
    credit.textContent = 'Foto: ' + photo.by;
  } else {
    box.append(silhouette(kind, !e));
  }
  return { box, credit };
}

const RECENT_MS = 24 * 3600 * 1000;
export const isRecent = (e, now) => now - e.last < RECENT_MS;

const when = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
const times = n => n === 1 ? '1 vez' : n + ' veces';

export function modelCard(code, e, name, now) {
  const el = document.createElement('div');
  const special = !!(e && !e.mil && specialName({ code }));
  el.className = 'ccard' + (e ? '' : ' locked') + (e && e.mil ? ' rare' : '') + (special ? ' special' : '');
  const { box, credit } = pic(e, e && e.kind, now);
  el.append(box,
    line('cname', e ? e.name || name : '?'),
    line('cmeta', e ? (e.mil ? 'Raro · ' : special ? 'Especial · ' : '') + 'Visto ' + times(e.n) : 'Por descubrir'));
  if (e) el.append(line('cmeta', 'Último: ' + when(e.last)));
  if (credit.textContent) el.append(credit);
  el.dataset.code = code;
  return el;
}

export function airlineRow(code, e, name, country, now) {
  const el = document.createElement('div');
  el.className = 'crow' + (e ? '' : ' locked');
  const { box, credit } = pic(e, 'jet', now);
  const txt = document.createElement('div');
  txt.className = 'ctxt';
  const title = e ? (e.name || name || code) : '?';
  txt.append(line('cname', title + (e ? '' : '')),
    line('cmeta', e ? code + (country ? ' · ' + country : '') + ' · vista ' + times(e.n) : 'Por descubrir'));
  if (e) txt.append(line('cmeta', 'Última: ' + when(e.last)));
  if (credit.textContent) txt.append(credit);
  el.append(box, txt);
  el.dataset.code = code;
  return el;
}
