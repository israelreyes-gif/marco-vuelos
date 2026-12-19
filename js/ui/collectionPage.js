// Pantalla «Colección»: pestañas Aviones y Aerolíneas con lo descubierto y lo que falta.
import { openPage } from './page.js';
import { modelCard, airlineRow } from './collectionCards.js';
import { modelCatalog } from '../collection/models.js';
import { airlineCatalog, knownAirline } from '../collection/airlines.js';
import { fillPhotos } from '../collection/photos.js';

const MAX_PHOTOS = 40;

function sorted(found) {
  return Object.keys(found).sort((a, b) => found[b].n - found[a].n || found[b].last - found[a].last);
}

export function openCollection(store) {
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
  [['models', 'Aviones'], ['airlines', 'Aerolíneas']].forEach(([id, label]) => {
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
      const n = Object.keys(id === 'models' ? m : a).length;
      btn[id].b.textContent = btn[id].label + ' ' + n;
      btn[id].b.classList.toggle('on', id === tab);
      btn[id].b.setAttribute('aria-selected', String(id === tab));
    });
    const frag = document.createDocumentFragment();
    let missing = 0;
    if (tab === 'models') {
      const cat = modelCatalog();
      const names = new Map(cat.map(c => [c.code, c.name]));
      sorted(m).forEach(code => frag.append(modelCard(code, m[code], names.get(code), now)));
      cat.filter(c => !m[c.code]).forEach(c => { missing += 1; frag.append(modelCard(c.code, null, c.name, now)); });
      list.className = 'cgrid';
    } else {
      sorted(a).forEach(code => {
        const k = knownAirline(code);
        frag.append(airlineRow(code, a[code], k && k.name, k && k.country, now));
      });
      airlineCatalog().filter(c => !a[c.code]).forEach(c => { missing += 1; frag.append(airlineRow(c.code, null, c.name, c.country, now)); });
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
  sorted(store.models()).forEach(code => todo.push({ kind: 'models', code, e: store.models()[code] }));
  sorted(store.airlines()).forEach(code => todo.push({ kind: 'airlines', code, e: store.airlines()[code] }));
  fillPhotos(todo.slice(0, MAX_PHOTOS), store, Date.now(), () => { if (page.wrap.isConnected) render(); });
}
