import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/model/store.js';
import { makeProjector } from '../js/geo.js';

const proj = makeProjector(40, -3);
const plane = o => ({ hex: 'a1', lat: 40, lon: -3, alt_baro: 5000, gs: 360, track: 90, flight: 'X1', seen_pos: 0, ...o });

test('un dato roto en la lista no rompe nada', () => {
  const s = createStore();
  s.update([null, 'x', plane()], 0);
  assert.equal(s.positions(0, proj).length, 1);
});

test('el avión avanza por su rumbo y velocidad', () => {
  const s = createStore();
  s.update([plane()], 0);
  const [p] = s.positions(10000, proj);
  assert.ok(Math.abs(p.x - 1.852 * 360 / 3600 * 10) < 1e-6 && Math.abs(p.y) < 1e-6);
});

test('sin red no desaparece: se queda donde le toca a los 3 minutos', () => {
  const s = createStore();
  s.update([plane()], 0);
  const a = s.positions(180000, proj)[0];
  const b = s.positions(3600000, proj)[0];
  assert.ok(b);
  assert.equal(a.x, b.x);
});

test('un dato que ya llegó viejo no se dibuja', () => {
  const s = createStore();
  s.update([plane({ seen_pos: 400 })], 1000000);
  assert.equal(s.positions(1000000, proj).length, 0);
});

test('sin rumbo no se adivina hacia dónde va', () => {
  const s = createStore();
  s.update([plane({ track: undefined })], 0);
  const [p] = s.positions(60000, proj);
  assert.equal(p.x, 0);
  assert.equal(p.y, 0);
});

test('lo que ya no llega se quita, salvo el avión que se sigue', () => {
  const s = createStore();
  s.update([plane(), plane({ hex: 'b2' })], 0);
  s.update([], 10000, 'a1');
  const hexes = s.positions(10000, proj).map(i => i.ac.hex);
  assert.deepEqual(hexes, ['a1']);
});
