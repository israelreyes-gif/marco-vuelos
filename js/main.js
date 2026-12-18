import './pwa/register.js';
import './ui/lock.js';
import { CONFIG } from './config.js';
import { KM_PER_NM } from './geo.js';
import { fetchFlights } from './api/flights.js';
import { getRoute, cachedRoute } from './api/routes.js';
import { rareReason } from './model/aircraft.js';
import { createStore } from './model/store.js';
import { pickShown } from './logic/pick.js';
import { retryDelay } from './logic/retry.js';
import { drawRadar } from './radar/draw.js';
import { loadAirports } from './logic/airports.js';
import { getOrientation, getTheme } from './settings/settings.js';
import { applyTheme, currentTheme } from './ui/theme.js';
import { createCompass } from './logic/liveCompass.js';
import { compassSupported } from './logic/compass.js';
import { createCompassButton } from './ui/compassButton.js';
import { createSettingsButton } from './ui/settingsButton.js';
import { openSettings } from './ui/settingsPanel.js';
import { updatePanel } from './ui/panel.js';
import { showBanner, hideBanner } from './ui/banner.js';
import { messageFor } from './ui/messages.js';

const R_KM = CONFIG.radiusNm * KM_PER_NM;
const canvas = document.getElementById('radar');
const ctx = canvas.getContext('2d');
const store = createStore(CONFIG);
loadAirports(CONFIG.lat, CONFIG.lon, R_KM).then(list => { CONFIG.markers = list; });
let size = 0;
let lastOk = 0;
let shownHex = null;
let route;

document.getElementById('ver').textContent = 'v' + (window.__version || '?');
const distLabel = document.getElementById('distLabel');
if (distLabel) distLabel.textContent = 'Distancia a ' + CONFIG.place;

let orientation = getOrientation();
applyTheme(getTheme(), CONFIG.lat, CONFIG.lon);
const compass = createCompass(orientation);
const COMPASS_MSG = {
  denied: 'Sin permiso de brújula. Ajustes › Safari › Movimiento y orientación.',
  nosensor: 'Este dispositivo no tiene brújula.'
};
const compassBtn = compassSupported()
  ? createCompassButton(async () => {
    if (compass.isOn()) { compass.disable(); return { on: false }; }
    const r = await compass.enable();
    return r === 'ok' ? { on: true } : { on: false, msg: COMPASS_MSG[r] };
  })
  : null;
const settingsBtn = createSettingsButton(() => openSettings(r => {
  if (r.placeChanged) { location.reload(); return; }
  orientation = r.orientation;
  applyTheme(r.theme, CONFIG.lat, CONFIG.lon);
}));

function resize() {
  const w = Math.round(canvas.getBoundingClientRect().width);
  if (!w || w === size) return;
  size = w;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(w * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

let pollTimer = null;
let busy = false;
let fails = 0;

async function poll() {
  busy = true;
  const res = await fetchFlights();
  let wait = CONFIG.pollMs;
  if (res.status === 'ok') {
    fails = 0;
    store.update(res.aircraft, Date.now());
    lastOk = Date.now();
    hideBanner();
  } else if (res.status === 'limit') {
    wait = res.retryAfter * 1000;
    showBanner(messageFor('limit', res.retryAfter));
  } else {
    fails += 1;
    wait = retryDelay(fails);
    showBanner(messageFor(res.status, res.code));
  }
  busy = false;
  pollTimer = setTimeout(poll, wait);
}

function pollNow() {
  if (busy) return;
  clearTimeout(pollTimer);
  poll();
}

window.addEventListener('online', pollNow);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && fails > 0) pollNow();
});

function refreshRoute(shown) {
  const hex = shown ? shown.ac.hex : null;
  if (hex === shownHex) return;
  shownHex = hex;
  route = undefined;
  if (!shown) return;
  const cached = cachedRoute(shown.ac.call);
  if (cached !== undefined) { route = cached; return; }
  getRoute(shown.ac.call).then(r => { if (shownHex === hex) route = r; });
}

function frame() {
  resize();
  const now = Date.now();
  const items = store.positions(now).filter(i => i.d <= R_KM);
  const shown = pickShown(items);
  refreshRoute(shown);
  const facing = compass.tick(orientation);
  const rect = canvas.getBoundingClientRect();
  settingsBtn.place(rect);
  if (compassBtn) {
    compassBtn.place(rect);
    compassBtn.update(facing);
  }
  if (size) drawRadar(ctx, size, items, shown, CONFIG, R_KM, facing, currentTheme());
  updatePanel({
    shown,
    route,
    rare: shown ? rareReason(shown.ac) : null,
    age: lastOk ? (now - lastOk) / 1000 : 1e9
  });
  requestAnimationFrame(frame);
}

poll();
requestAnimationFrame(frame);
