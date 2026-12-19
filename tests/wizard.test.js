import test from 'node:test';
import assert from 'node:assert/strict';
import { wizardPlan, nextLabel, stepCounter } from '../js/logic/wizardPlan.js';

test('asistente: la primera vez empieza por la bienvenida y desde el engranaje no', () => {
  assert.equal(wizardPlan(true)[0], 'bienvenida');
  assert.equal(wizardPlan(false).includes('bienvenida'), false);
  assert.equal(wizardPlan(true).length, wizardPlan(false).length + 1);
});

test('asistente: los dos terminan en el paso final y pasan por todos los ajustes', () => {
  for (const first of [true, false]) {
    const ids = wizardPlan(first);
    assert.equal(ids[ids.length - 1], 'final');
    for (const id of ['lugar', 'modo', 'unidades', 'color', 'voz', 'orientacion']) assert.ok(ids.includes(id));
  }
});

test('asistente: botones y contador', () => {
  assert.equal(nextLabel(true, false), 'Siguiente');
  assert.equal(nextLabel(true, true), 'Finalizar');
  assert.equal(nextLabel(false, true), 'Guardar');
  assert.equal(stepCounter(1, 8), 'Paso 2 de 8');
});
