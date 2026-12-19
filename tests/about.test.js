import test from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT_SECTIONS } from '../js/ui/aboutText.js';
import { createArt } from '../js/ui/aboutArt.js';

test('Acerca de: tres secciones con texto', () => {
  assert.deepEqual(ABOUT_SECTIONS.map(s => s.title), ['Ayuda', 'Privacidad', 'Créditos']);
  for (const s of ABOUT_SECTIONS) {
    const textos = s.paras.filter(p => typeof p === 'string');
    assert.ok(textos.length > 0);
    assert.ok(textos.every(p => p.length > 10));
  }
});

test('Acerca de: cada ilustración pedida existe', () => {
  globalThis.document = { createElementNS: () => ({ setAttribute() {}, append() {}, set textContent(v) {} }) };
  const nombres = ABOUT_SECTIONS.flatMap(s => s.paras).filter(p => typeof p !== 'string').map(p => p.art);
  assert.ok(nombres.length >= 6);
  for (const n of nombres) assert.ok(createArt(n), 'falta la ilustración ' + n);
  delete globalThis.document;
});
