// Campo "Lugar" de los ajustes: muestra el lugar elegido y permite cambiarlo.
import { openPlacePicker } from './placePicker.js';

export function createPlaceField(initial) {
  const el = document.createElement('section');
  el.className = 'field';
  el.innerHTML =
    '<h3>Lugar</h3>' +
    '<p class="hint">Centro del radar. Cambiarlo recarga la app.</p>' +
    '<button type="button" class="ghost place"></button>';
  const btn = el.querySelector('.place');
  let value = initial;

  const show = () => { btn.textContent = value.name + (value.sub ? ' · ' + value.sub : '') + '  ›'; };
  btn.addEventListener('click', () => openPlacePicker(p => { value = p; show(); }));
  show();

  return { el, get: () => value };
}
