// Ventana para elegir lugar: buscador y, sin teclado, elección por país y ciudad.
import { attachDialog } from './dialog.js';
import { loadPlaces, search, placeOf, countryPlace, citiesOf, fmtPop } from '../logic/placeSearch.js';

export function openPlacePicker(onPick) {
  const wrap = document.createElement('div');
  wrap.id = 'picker';
  wrap.className = 'overlay';
  wrap.innerHTML =
    '<div class="card"><h2>Elegir lugar</h2>' +
    '<input type="search" class="q" aria-label="Buscar ciudad o país" placeholder="Buscar ciudad o país" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<div class="results"></div><p class="msg" hidden></p>' +
    '<h3>O elige por país</h3>' +
    '<select class="cc" aria-label="País" disabled><option>Cargando…</option></select>' +
    '<select class="city" aria-label="Ciudad" disabled><option>Ciudad</option></select>' +
    '<div class="row"><button type="button" class="ghost cancel">Cancelar</button></div>' +
    '<p class="attrib">Datos de ciudades: GeoNames (CC BY 4.0)</p></div>';
  document.body.append(wrap);
  const q = wrap.querySelector('.q');
  const results = wrap.querySelector('.results');
  const msg = wrap.querySelector('.msg');
  const ccSel = wrap.querySelector('.cc');
  const citySel = wrap.querySelector('.city');
  let data = null;

  let release = () => {};
  const close = () => { release(); wrap.remove(); };
  const pick = place => { close(); onPick(place); };
  wrap.querySelector('.cancel').addEventListener('click', close);
  release = attachDialog(wrap, close, { backdrop: true });

  function renderResults() {
    results.textContent = '';
    if (!data) return;
    search(data, q.value).forEach(r => {
      const b = document.createElement('button');
      b.type = 'button';
      if (r.kind === 'country') {
        const c = data.c[r.i];
        const cap = data.p[c[2]];
        b.innerHTML = '<b></b> <span></span>';
        b.querySelector('b').textContent = c[1];
        b.querySelector('span').textContent = 'país · centro en ' + (cap[6] || cap[0]);
        b.addEventListener('click', () => pick(countryPlace(data, r.i)));
      } else {
        const p = data.p[r.i];
        b.innerHTML = '<b></b> <span></span>';
        b.querySelector('b').textContent = p[6] || p[0];
        b.querySelector('span').textContent = data.c[p[1]][1] + ' · ' + fmtPop(p[4]);
        b.addEventListener('click', () => pick(placeOf(data, r.i)));
      }
      results.append(b);
    });
    if (q.value.trim().length >= 2 && !results.children.length) {
      const e = document.createElement('p');
      e.className = 'hint';
      e.textContent = 'Sin resultados. Prueba con otro nombre o elige por país.';
      results.append(e);
    }
  }

  function fillCountries() {
    ccSel.textContent = '';
    ccSel.add(new Option('País…', ''));
    data.c.map((c, i) => [c[1], i]).sort((a, b) => a[0].localeCompare(b[0], 'es'))
      .forEach(([name, i]) => ccSel.add(new Option(name, String(i))));
    ccSel.disabled = false;
  }

  ccSel.addEventListener('change', () => {
    citySel.textContent = '';
    citySel.add(new Option('Ciudad…', ''));
    if (ccSel.value === '') { citySel.disabled = true; return; }
    const ci = Number(ccSel.value);
    citySel.add(new Option('Centro del país (' + (data.p[data.c[ci][2]][6] || data.p[data.c[ci][2]][0]) + ')', 'country'));
    citiesOf(data, ci).forEach(i => {
      const p = data.p[i];
      citySel.add(new Option((p[6] || p[0]) + ' · ' + fmtPop(p[4]), String(i)));
    });
    citySel.disabled = false;
  });

  citySel.addEventListener('change', () => {
    if (citySel.value === '') return;
    if (citySel.value === 'country') pick(countryPlace(data, Number(ccSel.value)));
    else pick(placeOf(data, Number(citySel.value)));
  });

  let typing = null;
  q.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(renderResults, 150);
  });

  loadPlaces().then(d => { data = d; fillCountries(); renderResults(); })
    .catch(() => {
      ccSel.innerHTML = '<option>No disponible</option>';
      msg.textContent = 'No se pudo cargar la lista de lugares. Comprueba la conexión.';
      msg.hidden = false;
    });
}
