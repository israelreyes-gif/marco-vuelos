import { test } from 'node:test';
import assert from 'node:assert/strict';

const mem = {};
globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
const { createCollectionStore } = await import('../js/collection/store.js');
const { createRecords } = await import('../js/collection/records.js');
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
  const s = createSightings(store, createRecords());
  const first = s.check([{ ac: ac() }], 0);
  assert.deepEqual(first.map(n => n.kind + ':' + n.name), ['model:Airbus A320', 'airline:Iberia']);
  assert.deepEqual(s.check([{ ac: ac() }], 3000), []);
  assert.equal(store.models().A320.n, 1);
});

test('el mismo avión cuenta otra vez tras 30 minutos fuera, y otro avión suma', () => {
  Object.keys(mem).forEach(k => delete mem[k]);
  const store = createCollectionStore();
  const s = createSightings(store, createRecords());
  s.check([{ ac: ac() }], 0);
  s.check([{ ac: ac({ hex: 'b2' }) }], 3000);
  assert.equal(store.models().A320.n, 2);
  s.check([{ ac: ac() }], 3000 + 31 * 60000);
  assert.equal(store.models().A320.n, 3);
});

test('se guarda y se recupera tras recargar; los militares no cuentan como aerolínea', () => {
  Object.keys(mem).forEach(k => delete mem[k]);
  const a = createCollectionStore();
  createSightings(a, createRecords()).check([{ ac: ac({ code: 'A400', call: 'RCH123', mil: true }) }], 0);
  const b = createCollectionStore();
  assert.equal(b.models().A400.mil, true);
  assert.deepEqual(Object.keys(b.airlines()), []);
});

test('el indicativo sin aerolínea conocida se apunta con su código y aprende el nombre de la ruta', () => {
  Object.keys(mem).forEach(k => delete mem[k]);
  const store = createCollectionStore();
  const s = createSightings(store, createRecords());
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

test('los récords guardan el mejor valor, ignoran datos absurdos y cuentan por día y hora', () => {
  Object.keys(mem).forEach(k => delete mem[k]);
  const r = createRecords();
  const t = new Date(2026, 11, 20, 14, 30).getTime();
  r.see(ac({ alt: 30000, gs: 450 }), 20, t, 'Airbus A320');
  r.see(ac({ alt: 38000, gs: 500, hex: 'b' }), 10, t, 'Boeing 737-800');
  r.see(ac({ alt: 99999, gs: 5000, hex: 'c' }), 5, t, 'Raro');
  const b = r.get().best;
  assert.equal(b.highest.v, 38000);
  assert.equal(b.fastest.v, 500);
  assert.equal(b.closest.v, 5);
  assert.equal(b.lowest.v, 30000);
  r.count(t); r.count(t); r.count(t - 86400000);
  assert.equal(r.lastDays(t, 1), 2);
  assert.equal(r.lastDays(t, 7), 3);
  assert.equal(r.get().hours[14], 3);
  assert.equal(r.get().busiest.n, 2);
  assert.equal(createRecords().get().best.highest.v, 38000);
});

test('foto de la ficha: una petición por avión, oculta si no hay foto y reintenta si falla', async () => {
  const { createPanelPhoto } = await import('../js/ui/panelPhoto.js');
  const mk = () => ({ root: { hidden: true }, img: { src: '', removeAttribute() { this.src = ''; }, addEventListener() {} }, link: { href: '' }, credit: { textContent: '' } });
  const els = mk();
  let calls = 0; const U = n => ({ src: 'https://t.plnspttrs.net/' + n + '.jpg', link: 'https://www.planespotters.net/photo/' + n });
  let answer = { ...U('1'), by: 'Ana' }; let now = 1000;
  const ph = createPanelPhoto(els, async () => { calls += 1; return answer; }, () => now);
  ph.show('a1'); await new Promise(r => setTimeout(r, 5));
  assert.equal(els.root.hidden, false); assert.equal(els.credit.textContent, 'Foto: Ana'); assert.equal(calls, 1);
  ph.show('a1'); ph.show('a1'); assert.equal(calls, 1);
  ph.show(null); assert.equal(els.root.hidden, true);
  ph.show('a1'); assert.equal(els.root.hidden, false); assert.equal(calls, 1);
  answer = null; ph.show('b2'); await new Promise(r => setTimeout(r, 5));
  assert.equal(els.root.hidden, true);
  answer = undefined; ph.show('c3'); await new Promise(r => setTimeout(r, 5)); assert.equal(calls, 3);
  ph.show('c3'); assert.equal(calls, 3);
  now += 61000; answer = { ...U('2'), by: '' }; ph.show('c3'); await new Promise(r => setTimeout(r, 5));
  assert.equal(calls, 4); assert.equal(els.credit.textContent, 'Planespotters');
});

import { pickShown } from '../js/logic/pick.js';
import { specialName } from '../js/logic/special.js';

test('especiales: se reconocen y tienen prioridad sobre el más cercano, no sobre un raro', () => {
  const mk = (hex, d, extra) => ({ d, ac: { hex, code: 'A320', squawk: '', emergency: 'none', mil: false, ...extra } });
  assert.equal(specialName({ code: 'A388' }), 'Airbus A380');
  assert.equal(specialName({ code: 'A320' }), null);
  const near = mk('n', 1), big = mk('s', 20, { code: 'A388' }), mil = mk('m', 30, { mil: true });
  assert.equal(pickShown([near, big]).ac.hex, 's');
  assert.equal(pickShown([near, big, mil]).ac.hex, 'm');
  assert.equal(pickShown([near]).ac.hex, 'n');
});

import { createIssTrack } from '../js/logic/issTrack.js';

test('ISS: saca rumbo y velocidad de dos posiciones y se adelanta entre consultas', () => {
  const t = createIssTrack();
  const project = (lat, lon) => ({ x: (lon - 0) * 111.32, y: (lat - 40) * 110.57 });
  assert.equal(t.item(0, project), null);
  t.push({ lat: 39.5, lon: 0, altKm: 420, velKmh: 27600, ts: 1000 }, 0);
  t.push({ lat: 39.6, lon: 0, altKm: 420, velKmh: 27600, ts: 1001 }, 1000);
  const a = t.item(1000, project);
  assert.ok(a.ac.sat && a.ac.hex === 'iss' && Math.abs(a.ac.altKm - 420) < 1e-9);
  const b = t.item(3000, project);
  assert.ok(b.y > a.y + 10, 'avanza hacia el norte unos km en 2 s');
  assert.equal(t.item(1000 + 61000, project), null, 'sin datos nuevos deja de salir');
});

test('ISS: va por delante de un avión raro', () => {
  const ac = (hex, extra) => ({ hex, code: 'A320', squawk: '', emergency: 'none', mil: false, ...extra });
  const items = [{ d: 5, ac: ac('m', { mil: true }) }, { d: 30, ac: ac('iss', { sat: true }) }];
  assert.equal(pickShown(items).ac.hex, 'iss');
});

import { createRest } from '../js/logic/restMode.js';

test('reposo: entra a los 2 minutos sin aviones y sale con uno nuevo', () => {
  const r = createRest(120000);
  assert.equal(r.tick(0, []), false);
  assert.equal(r.tick(119000, []), false);
  assert.equal(r.tick(120000, []), true);
  assert.ok(r.active());
  assert.equal(r.tick(121000, []), false);
  assert.equal(r.tick(122000, ['a']), true);
  assert.ok(!r.active());
  assert.equal(r.tick(123000, ['a']), false);
  assert.equal(r.tick(123000 + 119000, []), false, 'la cuenta empieza al irse el avión');
});

test('reposo: a mano, los aviones que había no lo despiertan; un toque sí, y la cuenta se reinicia', () => {
  const r = createRest(120000);
  r.tick(0, ['a']);
  assert.equal(r.enter(1000, ['a']), true);
  assert.equal(r.tick(2000, ['a']), false);
  assert.equal(r.tick(3000, ['a', 'b']), true);
  assert.equal(r.enter(4000, ['a', 'b']), true);
  assert.equal(r.wake(5000), true);
  assert.equal(r.wake(5001), false);
  r.busy(6000);
  assert.equal(r.tick(6000 + 119000, []), false);
});

import { modelCard } from '../js/ui/collectionCards.js';

test('colección: el modelo especial visto se resalta; el no visto, no', () => {
  const doc = global.document;
  global.document = {
    createElement: () => ({ className: '', dataset: {}, children: [], append(...c) { this.children.push(...c); }, set textContent(v) { this._t = v; }, get textContent() { return this._t || ''; } }),
    createElementNS: () => ({ setAttribute() {}, appendChild() {}, append() {} })
  };
  try {
    const seen = { n: 1, last: Date.now(), name: 'Airbus A380', kind: 'heavy', mil: false };
    assert.match(modelCard('A388', seen, 'Airbus A380', Date.now()).className, /special/);
    assert.doesNotMatch(modelCard('A388', null, 'Airbus A380', Date.now()).className, /special/);
    assert.doesNotMatch(modelCard('A320', { ...seen, name: 'A320' }, 'A320', Date.now()).className, /special/);
  } finally { global.document = doc; }
});

import { safePhoto } from '../js/logic/safeUrl.js';
import { fetchPhoto } from '../js/collection/photos.js';

test('fotos: solo https de Planespotters; lo demás se descarta', () => {
  const ok = { src: 'https://t.plnspttrs.net/a/b.jpg', link: 'https://www.planespotters.net/photo/1/x', by: 'Ana' };
  assert.deepEqual(safePhoto(ok), ok);
  assert.equal(safePhoto({ ...ok, link: 'javascript:alert(1)' }), null);
  assert.equal(safePhoto({ ...ok, link: 'https://planespotters.net.evil.com/x' }), null);
  assert.equal(safePhoto({ ...ok, src: 'http://t.plnspttrs.net/a.jpg' }), null);
  assert.equal(safePhoto({ ...ok, src: 'https://evil.com/a.jpg' }), null);
  assert.equal(safePhoto({ ...ok, src: 'https://u:p@t.plnspttrs.net/a.jpg' }), null);
  assert.equal(safePhoto({ ...ok, src: 'data:image/png;base64,AAAA' }), null);
  assert.equal(safePhoto(null), null);
  assert.equal(safePhoto({ ...ok, by: 'x'.repeat(500) }).by.length, 80);
});

test('fotos: una respuesta con enlace peligroso cuenta como «sin foto»', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ photos: [{ thumbnail_large: { src: 'https://t.plnspttrs.net/a.jpg' }, link: 'javascript:alert(1)', photographer: 'x' }] }) });
  try { assert.equal(await fetchPhoto('abc123'), null); } finally { globalThis.fetch = real; }
});
