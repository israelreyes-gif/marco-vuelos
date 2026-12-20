import { test } from 'node:test';
import assert from 'node:assert/strict';

const mem = {};
globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
const { createCollectionStore } = await import('../js/collection/store.js');
const { createSightings } = await import('../js/collection/sightings.js');
const { airlineCode, knownAirline } = await import('../js/collection/airlines.js');
const { photoFresh } = await import('../js/collection/photos.js');

const ac = o => ({ hex: 'a1', call: 'IBE123', reg: 'EC-AAA', code: 'A320', model: 'AIRBUS A-320', cat: 'A3', mil: false, ...o });

test('el código de aerolínea sale de las 3 letras del indicativo', () => {
  assert.equal(airlineCode('IBE123'), 'IBE');
  assert.equal(airlineCode('ibe3166 '), 'IBE');
  assert.equal(airlineCode('ECABC'), null);
  assert.equal(airlineCode('N123AB'), null);
  assert.equal(airlineCode(''), null);
  assert.equal(knownAirline('IBE').name, 'Iberia');
});

test('un avión nuevo avisa una vez y luego cuenta sin avisar', () => {
  Object.keys(mem).forEach(k => delete mem[k]);
  const store = createCollectionStore();
  const s = createSightings(store);
  const first = s.check([{ ac: ac() }], 0);
  assert.deepEqual(first.map(n => n.kind + ':' + n.name), ['model:Airbus A320', 'airline:Iberia']);
  assert.deepEqual(s.check([{ ac: ac() }], 3000), []);
  assert.equal(store.models().A320.n, 1);
});

test('el mismo avión cuenta otra vez tras 30 minutos fuera, y otro avión suma', () => {
  Object.keys(mem).forEach(k => delete mem[k]);
  const store = createCollectionStore();
  const s = createSightings(store);
  s.check([{ ac: ac() }], 0);
  s.check([{ ac: ac({ hex: 'b2' }) }], 3000);
  assert.equal(store.models().A320.n, 2);
  s.check([{ ac: ac() }], 3000 + 31 * 60000);
  assert.equal(store.models().A320.n, 3);
});

test('se guarda y se recupera tras recargar; los militares no cuentan como aerolínea', () => {
  Object.keys(mem).forEach(k => delete mem[k]);
  const a = createCollectionStore();
  createSightings(a).check([{ ac: ac({ code: 'A400', call: 'RCH123', mil: true }) }], 0);
  const b = createCollectionStore();
  assert.equal(b.models().A400.mil, true);
  assert.deepEqual(Object.keys(b.airlines()), []);
});

test('el indicativo sin aerolínea conocida se apunta con su código y aprende el nombre de la ruta', () => {
  Object.keys(mem).forEach(k => delete mem[k]);
  const store = createCollectionStore();
  const s = createSightings(store);
  const n = s.check([{ ac: ac({ call: 'XYZ99', code: '' }) }], 0);
  assert.deepEqual(n.map(x => x.name), ['XYZ']);
  s.learn('XYZ99', 'Xyz Air');
  assert.equal(store.airlines().XYZ.name, 'Xyz Air');
});

test('la foto guardada caduca a las 24 horas', () => {
  assert.equal(photoFresh({ pt: 1000 }, 1000 + 23 * 3600000), true);
  assert.equal(photoFresh({ pt: 1000 }, 1000 + 25 * 3600000), false);
  assert.equal(photoFresh({}, 5), false);
});

test('la foto de Wikipedia dura 7 días y la de Planespotters 24 horas', async () => {
  const { wikiTitle } = await import('../js/collection/wikiTitles.js');
  assert.equal(wikiTitle('A320'), 'Airbus A320 family');
  assert.equal(wikiTitle('ZZZZ'), null);
  assert.equal(photoFresh({ pt: 1, photo: { life: 7 * 24 * 3600000 } }, 5 * 24 * 3600000), true);
  assert.equal(photoFresh({ pt: 1, photo: {} }, 5 * 24 * 3600000), false);
});
