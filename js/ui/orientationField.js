// Campo "orientación de la ventana": 8 direcciones, grados y medición con la brújula.
import { DIRECTIONS } from '../settings/settings.js';
import { compassSupported, measureHeading } from '../logic/compass.js';

const ERR = {
  denied: 'Sin permiso de brújula. Ajustes › Safari › Movimiento y orientación.',
  nosensor: 'Este dispositivo no tiene brújula. Elige la dirección a mano.'
};

export function createOrientationField(initial) {
  const el = document.createElement('section');
  el.className = 'field';
  el.innerHTML =
    '<h3>Orientación de la ventana</h3>' +
    '<p class="hint">Hacia dónde miras al asomarte por la ventana. Esa dirección quedará arriba en el radar.</p>' +
    '<div class="chips"></div>' +
    '<label class="deg">Grados <input type="number" inputmode="numeric" min="0" max="359" step="1"></label>' +
    '<button type="button" class="ghost measure">Medir con la brújula del móvil</button>' +
    '<p class="msg" hidden></p>';
  const chips = el.querySelector('.chips');
  const input = el.querySelector('input');
  const measure = el.querySelector('.measure');
  const msg = el.querySelector('.msg');
  let value = initial;

  DIRECTIONS.forEach(([name, deg]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.dataset.deg = deg;
    b.addEventListener('click', () => set(deg));
    chips.append(b);
  });

  function say(text) {
    msg.textContent = text || '';
    msg.hidden = !text;
  }

  function set(deg) {
    value = ((Math.round(deg) % 360) + 360) % 360;
    input.value = value;
    chips.querySelectorAll('button').forEach(b => {
      b.classList.toggle('on', Number(b.dataset.deg) === value);
    });
  }

  input.addEventListener('change', () => {
    if (input.value === '' || Number.isNaN(Number(input.value))) { set(value); return; }
    set(Number(input.value));
  });

  async function doMeasure() {
    measure.disabled = true;
    say('Midiendo… mantén el móvil mirando hacia fuera.');
    const r = await measureHeading();
    measure.disabled = false;
    if (r.error) { say(ERR[r.error]); return false; }
    set(r.deg);
    say('Medido con la brújula. Puedes ajustarlo a mano.');
    return true;
  }

  measure.addEventListener('click', doMeasure);
  if (!compassSupported()) measure.hidden = true;
  set(initial);

  return { el, get: () => value, set, measure: doMeasure, canMeasure: compassSupported() };
}
