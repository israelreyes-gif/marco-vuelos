// Campo de elección entre pocas opciones, en botones (lugar, modo de pantalla…).
let count = 0;

export function createChipField(title, hint, options, initial) {
  const el = document.createElement('section');
  el.className = 'field';
  el.innerHTML = '<h3></h3><p class="hint"></p><div class="chips c3"></div>';
  const h3 = el.querySelector('h3');
  h3.textContent = title;
  h3.id = 'chipTitle' + (count += 1);
  el.querySelector('.chips').className = 'chips c' + options.length;
  el.querySelector('.chips').setAttribute('role', 'group');
  el.querySelector('.chips').setAttribute('aria-labelledby', h3.id);
  const p = el.querySelector('.hint');
  p.textContent = hint;
  p.hidden = !hint;
  const chips = el.querySelector('.chips');
  let value = initial;

  function set(v) {
    value = v;
    chips.querySelectorAll('button').forEach(b => {
      const on = b.dataset.v === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  options.forEach(([label, v, swatch]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    if (swatch) { b.classList.add('sw'); b.style.setProperty('--sw', swatch); }
    b.dataset.v = v;
    b.addEventListener('click', () => set(v));
    chips.append(b);
  });
  set(initial);

  return { el, get: () => value };
}
