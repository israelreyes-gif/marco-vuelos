// Campo "orientación de la ventana": 8 direcciones o grados, elegidos a mano.
import { DIRECTIONS } from '../settings/settings.js';

export function createOrientationField(initial) {
  const el = document.createElement('section');
  el.className = 'field';
  el.innerHTML =
    '<h3 id="orientTitle">Orientación de la ventana</h3>' +
    '<p class="hint">Hacia dónde miras al asomarte por la ventana. Esa dirección quedará arriba en el radar.</p>' +
    '<div class="chips" role="group" aria-labelledby="orientTitle"></div>' +
    '<label class="deg">Grados <input type="number" inputmode="numeric" min="0" max="359" step="1"></label>';
  const chips = el.querySelector('.chips');
  const input = el.querySelector('input');
  let value = initial;

  DIRECTIONS.forEach(([name, deg]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.dataset.deg = deg;
    b.addEventListener('click', () => set(deg));
    chips.append(b);
  });

  function set(deg) {
    value = ((Math.round(deg) % 360) + 360) % 360;
    input.value = value;
    chips.querySelectorAll('button').forEach(b => {
      const on = Number(b.dataset.deg) === value;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  input.addEventListener('change', () => {
    if (input.value === '' || Number.isNaN(Number(input.value))) { set(value); return; }
    set(Number(input.value));
  });

  set(initial);

  return { el, get: () => value, set };
}
