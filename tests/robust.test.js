import { test } from 'node:test';
import assert from 'node:assert/strict';

// Un navegador de mentira lo justo para que los módulos carguen.
const ls = {};
globalThis.localStorage = { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); } };
const ss = {};
globalThis.sessionStorage = { getItem: k => (k in ss ? ss[k] : null), setItem: (k, v) => { ss[k] = String(v); } };
let reloads = 0;
globalThis.location = { reload() { reloads += 1; } };

const { getRoute, retryDue, cachedRoute } = await import('../js/api/routes.js');
const { createWatchdog } = await import('../js/logic/watchdog.js');
const { messageFor, resetMessages } = await import('../js/ui/messages.js');

test('un fallo de red en la ruta no se guarda y se repite al minuto', async () => {
  const realNow = Date.now;
  let t = 1.7e12;
  Date.now = () => t;
  let modo = 'caido';
  globalThis.fetch = async () => {
    if (modo === 'caido') throw new Error('red');
    return new Response(JSON.stringify({ response: { flightroute: {
      callsign_icao: 'IBE123', airline: { name: 'Iberia' },
      origin: { municipality: 'Madrid', latitude: 40.4, longitude: -3.5 },
      destination: { municipality: 'London', latitude: 51.4, longitude: -0.4 }
    } } }));
  };
  try {
    assert.equal(await getRoute('IBE123'), null);
    assert.equal(cachedRoute('IBE123'), undefined); // no se guardó como «sin ruta»
    assert.equal(retryDue('IBE123'), false);        // aún no toca
    t += 61000;
    assert.equal(retryDue('IBE123'), true);
    assert.equal(retryDue('IBE123'), true === false); // solo una vez
    modo = 'bien';
    const r = await getRoute('IBE123');
    assert.equal(r.to, 'Londres');
    assert.equal(r.icao, 'IBE123');
  } finally {
    Date.now = realNow;
  }
});

test('vigilante: recarga tras un minuto de fallos y no más de una vez cada 5 minutos', () => {
  const w = createWatchdog(60000);
  const t0 = 1.7e12;
  reloads = 0;
  w.fail(t0); w.fail(t0 + 30000);
  assert.equal(reloads, 0);
  w.fail(t0 + 61000);
  assert.equal(reloads, 1);
  w.fail(t0 + 130000); w.fail(t0 + 190000);
  assert.equal(reloads, 1);
  w.fail(t0 + 400000); w.fail(t0 + 470000);
  assert.equal(reloads, 2);
  w.ok(); w.fail(t0 + 500000); w.fail(t0 + 520000);
  assert.equal(reloads, 2);
});

test('el mensaje de límite no cambia mientras dura el límite', () => {
  resetMessages();
  const a = messageFor('limit', 15);
  for (let i = 0; i < 20; i++) assert.equal(messageFor('limit', 15), a);
  assert.match(messageFor('limit', 200), /3 min/);
  assert.match(messageFor('offline'), /Sin conexión/);
});

test('lugar guardado: coordenadas fuera de rango o raras vuelven al lugar por defecto', async () => {
  const { getPlace } = await import('../js/settings/settings.js');
  const put = p => { ls.mv_settings_v1 = JSON.stringify({ place: p }); return getPlace(); };
  const ok = { name: 'Sevilla', lat: 37.39, lon: -5.99 };
  assert.deepEqual(put(ok), ok);
  const def = put('rivas');
  [{ ...ok, lat: 1e21 }, { ...ok, lat: 91 }, { ...ok, lon: -181 }, { ...ok, lat: '37' }, { ...ok, name: 5 }, { ...ok, name: 'x'.repeat(200) }, { ...ok, lat: null }]
    .forEach(bad => assert.deepEqual(put(bad), def));
});
