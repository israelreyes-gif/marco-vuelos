import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanCode, validCode } from '../js/api/findFlight.js';
import { spanishName } from '../js/logic/cityNames.js';
import { fmtDist, fmtAlt, fmtSpd, ringsFor } from '../js/logic/units.js';
import { createFollowView } from '../js/logic/followView.js';

test('número de vuelo: se limpia y se valida', () => {
  assert.equal(cleanCode(' ib 3166 '), 'IB3166');
  assert.equal(cleanCode('IBE-3166!'), 'IBE3166');
  assert.equal(cleanCode(null), '');
  assert.ok(validCode('IB3166') && validCode('TAP11WQ') && validCode('N123AB'));
  assert.ok(!validCode('IB') && !validCode('12345') && !validCode('ABCDEF') && !validCode('IB3166XYZ1'));
});

test('nombres de ciudad en español', () => {
  assert.equal(spanishName('London'), 'Londres');
  assert.equal(spanishName('Mahon'), 'Mahón');
  assert.equal(spanishName('A Coruna'), 'A Coruña');
  assert.equal(spanishName('Recife'), 'Recife');
  assert.equal(spanishName(null), null);
});

test('unidades', () => {
  assert.equal(fmtDist(10, 'km'), '10 km');
  assert.equal(fmtDist(16.09344, 'mi'), '10 mi');
  assert.equal(fmtAlt(35000, 'ft'), '35.000 ft');
  assert.equal(fmtAlt(10000, 'm'), '3050 m');
  assert.equal(fmtSpd(100, 'kmh'), '185 km/h');
  const r = ringsFor('km', 37);
  assert.deepEqual(r.rings, [10, 20]);
});

test('seguimiento: el radio que se pide no pasa de 120 millas náuticas', () => {
  const v = createFollowView(37, { lat: 40, lon: -3, place: 'x' });
  v.start({ hex: 'a', lat: 40, lon: -3 }, 0);
  assert.equal(v.queryNm(), 22);
  const far = { locate: () => ({ lat: 40, lon: -3, ac: { ground: false, gs: 400, alt: 35000, rate: 0 } }) };
  const route = { from: 'A', fromLat: 40, fromLon: -30, to: 'B', toLat: 40, toLon: 25 };
  for (let i = 1; i < 200; i++) v.frame(i * 1000, far, route);
  assert.equal(v.queryNm(), 120);
});
