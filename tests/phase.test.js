import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flightPhase } from '../js/logic/phase.js';
import { targetRange, stepRange } from '../js/logic/autoZoom.js';
import { retryDelay } from '../js/logic/retry.js';
import { kindOf, kindLabel } from '../js/logic/kind.js';

const ac = o => ({ ground: false, gs: 250, alt: 30000, rate: 0, ...o });

test('fase del vuelo', () => {
  assert.equal(flightPhase(null, null, null), '');
  assert.equal(flightPhase(ac({ ground: true, gs: 2 }), 0, 500), 'En tierra');
  assert.equal(flightPhase(ac({ ground: true, gs: 20 }), 0, 500), 'Rodando');
  assert.equal(flightPhase(ac({ ground: true, gs: 120 }), 1, 500), 'Despegando');
  assert.equal(flightPhase(ac({ ground: true, gs: 120 }), 500, 1), 'Aterrizando');
  assert.equal(flightPhase(ac({ alt: 2000, rate: 1800 }), 5, 500), 'Despegando');
  assert.equal(flightPhase(ac({ alt: 20000, rate: 1800 }), 200, 500), 'Subiendo');
  assert.equal(flightPhase(ac({ alt: 3000, rate: -800 }), 500, 10), 'Aterrizando');
  assert.equal(flightPhase(ac({ alt: 20000, rate: -800 }), 500, 300), 'Descendiendo');
  assert.equal(flightPhase(ac({ alt: 36000, rate: 0 }), 500, 500), 'Crucero');
});

test('zoom automático: sigue a la menor distancia y se acerca suave', () => {
  assert.equal(targetRange(null, null, 37), 37);
  assert.ok(Math.abs(targetRange(100, 400, 37) - 115) < 1e-9);
  assert.equal(targetRange(5, 6, 37), 37);
  assert.equal(targetRange(2000, 3000, 37), 460);
  const r = stepRange(37, 400, 1);
  assert.ok(r > 37 && r < 400);
});

test('esperas tras un fallo: 4, 8, 16 y como mucho 30 s', () => {
  assert.deepEqual([1, 2, 3, 4, 9].map(retryDelay), [4000, 8000, 16000, 30000, 30000]);
});

test('tipo de aeronave', () => {
  assert.equal(kindOf({ code: 'F16', cat: '' }), 'fighter');
  assert.equal(kindOf({ code: 'C295', cat: 'A3' }), 'turboprop');
  assert.equal(kindOf({ code: 'A320', cat: 'A3' }), 'jet');
  assert.equal(kindOf({ code: 'B77W', cat: 'A5' }), 'heavy');
  assert.equal(kindOf({ code: 'R44', cat: 'A7' }), 'heli');
  assert.equal(kindLabel('heli'), 'Helicóptero');
  assert.equal(kindLabel('nada'), 'Avión a reacción');
});
