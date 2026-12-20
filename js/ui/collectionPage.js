// Pantalla «Colección»: pestañas Aviones y Aerolíneas con lo descubierto y lo que falta.
import { openPage } from './page.js';
import { modelCard, airlineRow, isRecent } from './collectionCards.js';
import { modelCatalog } from '../collection/models.js';
import { airlineCatalog, knownAirline } from '../collection/airlines.js';
import { fillPhotos } from '../collection/photos.js';
import { buildRecords } from './recordsView.js';

const MAX_PHOTOS = 40;

// Primero los vistos en las últimas 24 h (el más reciente arriba) y después todo por orden alfabético.
function sorted(found, nameOf, now) {
  const label = c => (found[c].name || nameOf(c) || c);
  const recent = Object.keys(found).filter(c => isRecent(found[c], now)).sort((a, b) => found[b].last - found[a].last);
  const rest = Object.keys(found).filter(c => !isRecent(found[c], now))
    .sort((a, b) => label(a).localeCompare(label(b), 'es', { sensitivity: 'base' }));
  return recent.concat(rest);
}

function alphabetical(list) {
  return list.slice().sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
}

export function openCollection(store, records) {
  const page = openPage({ id: 'collection', title: 'Colección' });
  const tabs = document.createElement('div');
  tabs.className = 'ctabs';
  tabs.setAttribute('role', 'tablist');
  const sum = document.createElement('p');
  sum.className = 'csum';
  const list = document.createElement('div');
  const credit = document.createElement('p');
  credit.className = 'aboutVer';
  credit.textContent = 'Fotos de Planespotters.net, de sus autores. Se ven con internet.';
  page.body.append(tabs, sum, list, credit);

  let tab = 'models';
  const btn = {};
  [['models', 'Aviones'], ['airlines', 'Aerolíneas'], ['records', 'Récords']].forEach(([id, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.addEventListener('click', () => { tab = id; render(); });
    btn[id] = { b, label };
    tabs.append(b);
  });

  function render() {
    const now = Date.now();
    const m = store.models(), a = store.airlines();
    Object.keys(btn).forEach(id => {
      const n = id === 'records' ? '' : ' ' + Object.keys(id === 'models' ? m : a).length;
      btn[id].b.textContent = btn[id].label + n;
      btn[id].b.classList.toggle('on', id === tab);
      btn[id].b.setAttribute('aria-selected', String(id === tab));
    });
    if (tab === 'records') {
      sum.textContent = 'Récords y estadísticas de los aviones que pasan por tu radar.';
      list.className = '';
      list.replaceChildren(buildRecords(records, store, now));
      return;
    }
    const frag = document.createDocumentFragment();
    let missing = 0;
    if (tab === 'models') {
      const cat = modelCatalog();
      const names = new Map(cat.map(c => [c.code, c.name]));
      sorted(m, c => names.get(c), now).forEach(code => frag.append(modelCard(code, m[code], names.get(code), now)));
      alphabetical(cat.filter(c => !m[c.code])).forEach(c => { missing += 1; frag.append(modelCard(c.code, null, c.name, now)); });
      list.className = 'cgrid';
    } else {
      sorted(a, c => { const k = knownAirline(c); return k && k.name; }, now).forEach(code => {
        const k = knownAirline(code);
        frag.append(airlineRow(code, a[code], k && k.name, k && k.country, now));
      });
      alphabetical(airlineCatalog().filter(c => !a[c.code])).forEach(c => { missing += 1; frag.append(airlineRow(c.code, null, c.name, c.country, now)); });
      list.className = 'clist';
    }
    const found = Object.keys(tab === 'models' ? m : a).length;
    sum.textContent = found
      ? found + (found === 1 ? ' descubierto' : ' descubiertos') + (missing ? ' · ' + missing + ' por descubrir de los más comunes' : '')
      : 'Aún no has descubierto ninguno. Cada avión nuevo que pase por tu radar se apunta aquí.';
    list.replaceChildren(frag);
  }

  render();

  const todo = [];
  sorted(store.models(), () => '', Date.now()).forEach(code => todo.push({ kind: 'models', code, e: store.models()[code] }));
  sorted(store.airlines(), () => '', Date.now()).forEach(code => todo.push({ kind: 'airlines', code, e: store.airlines()[code] }));
  fillPhotos(todo.slice(0, MAX_PHOTOS), store, Date.now(), () => { if (page.wrap.isConnected) render(); });
}
