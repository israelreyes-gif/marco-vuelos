import test from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT_SECTIONS } from '../js/ui/aboutText.js';

test('Acerca de: tres secciones con texto', () => {
  assert.deepEqual(ABOUT_SECTIONS.map(s => s.title), ['Ayuda', 'Privacidad', 'Créditos']);
  for (const s of ABOUT_SECTIONS) {
    assert.ok(s.paras.length > 0);
    assert.ok(s.paras.every(p => typeof p === 'string' && p.length > 10));
  }
});
