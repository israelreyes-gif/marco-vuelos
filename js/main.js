import './pwa/register.js';
import './ui/lock.js';
import { CONFIG } from './config.js';
import { KM_PER_NM, makeProjector } from './geo.js';
import { fetchFlights } from './api/flights.js';
import { fetchFollow } from './api/follow.js';
import { fetchIss } from './api/iss.js';
import { createIssTrack } from './logic/issTrack.js';
import { getRoute, cachedRoute, retryDue } from './api/routes.js';
import { rareReason, normalize } from './model/aircraft.js';
import { specialName } from './logic/special.js';
import { createStore } from './model/store.js';
import { pickShown } from './logic/pick.js';
import { retryDelay } from './logic/retry.js';
import { drawRadar } from './radar/draw.js';
import { loadAirports } from './logic/airports.js';
import { getOrientation, getTheme, isOnboarded } from './settings/settings.js';
import { applyTheme, currentTheme } from './ui/theme.js';
import { createSettingsButton } from './ui/settingsButton.js';
import { openSettings } from './ui/settingsPanel.js';
import { openWizard } from './ui/wizard.js';
import { endSplash } from './ui/splash.js';
import { updatePanel } from './ui/panel.js';
import { showBanner, hideBanner } from './ui/banner.js';
import { messageFor, resetMessages } from './ui/messages.js';
import { createFollowView } from './logic/followView.js';
import { distKm, bearingDeg, dirName } from './logic/geodesy.js';
import { attachTap } from './ui/tapSelect.js';
import { createFollowButton } from './ui/followButton.js';
import { openFlightSearch } from './ui/flightSearch.js';
import { say, silence, unlockVoice, getVoiceSetting } from './logic/voice.js';
import { loadPlaces } from './logic/placeSearch.js';
import { getUnits } from './logic/units.js';
import { createAnnouncer } from './logic/announcer.js';
import { createWatchdog } from './logic/watchdog.js';
import { startUpdater } from './logic/updater.js';
import { createCollectionStore } from './collection/store.js';
import { createSightings } from './collection/sightings.js';
import { createRecords } from './collection/records.js';
import { createCollectionButton } from './ui/collectionButton.js';
import { openCollection } from './ui/collectionPage.js';
import { toast } from './ui/toast.js';
import { createRest } from './logic/restMode.js';
import { createRestScreen } from './ui/restScreen.js';
import { attachDoubleTap } from './ui/doubleTap.js';

const R_KM = CONFIG.radiusNm * KM_PER_NM;
const canvas = document.getElementById('radar');
const ctx = canvas.getContext('2d');
const projectHome = makeProjector(CONFIG.lat, CONFIG.lon);
const store = createStore();
const iss = createIssTrack();
const rest = createRest(120000); // a los 2 minutos sin aviones entra el reposo
const restScreen = createRestScreen({ place: CONFIG.place, lat: CONFIG.lat, lon: CONFIG.lon, onWake: () => syncRest(rest.wake(Date.now())) });
let lastHexes = [];
const pageOpen = () => !!document.querySelector('.page, #picker, #flightBox');
function syncRest(changed) {
  if (changed) restScreen[rest.active() ? 'show' : 'hide']();
}
const follow = createFollowView(R_KM, CONFIG);
const announcer = createAnnouncer(say);
const collection = createCollectionStore();
const records = createRecords();
const sightings = createSightings(collection, records);
const followCfg = Object.assign(Object.create(CONFIG), { markers: [] });
loadAirports(CONFIG.lat, CONFIG.lon, R_KM).then(list => { CONFIG.markers = list; });
let size = 0;
let lastOk = 0;
let shownHex = null;
let route;
let selectedHex = null;
let currentShown = null;
let hits = [];
let places = null;
let placesRetryAt = 0;

document.getElementById('ver').textContent = 'v' + (window.__version || '?');
const distLabel = document.getElementById('distLabel');
if (distLabel) distLabel.textContent = 'Distancia';

let orientation = getOrientation();
applyTheme(getTheme(), CONFIG.lat, CONFIG.lon);
const applySaved = r => {
  // Con un pequeño retraso: si no, el «volver» del historial al cerrar los ajustes cancela la recarga.
  if (r.placeChanged) { setTimeout(() => location.reload(), 350); return; }
  orientation = r.orientation;
  applyTheme(r.theme, CONFIG.lat, CONFIG.lon);
};
const settingsBtn = createSettingsButton(() => openSettings(applySaved));
const collectionBtn = createCollectionButton(() => openCollection(collection, records));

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
let again = false;
let fails = 0;

async function poll() {
  busy = true;
  let wait = CONFIG.pollMs;
  try {
    const res = follow.active()
      ? await fetchFollow(follow.last(), follow.queryNm(), follow.hex())
      : await fetchFlights();
    if (res.status === 'ok') {
      fails = 0;
      store.update(res.aircraft, Date.now(), follow.hex());
      lastOk = Date.now();
      resetMessages();
      hideBanner();
    } else if (res.status === 'limit') {
      wait = res.retryAfter * 1000;
      showBanner(messageFor('limit', res.retryAfter));
    } else {
      fails += 1;
      wait = retryDelay(fails);
      showBanner(messageFor(res.status, res.code));
    }
  } catch (e) {
    // Un fallo inesperado no debe parar las consultas: se reintenta como cualquier otro fallo.
    fails += 1;
    wait = retryDelay(fails);
    console.error(e);
  } finally {
    endSplash(1600); // la primera vez que acaba una consulta, la app ya está lista
    busy = false;
    if (again) { again = false; wait = 0; }
    pollTimer = setTimeout(poll, wait);
  }
}

function pollNow() {
  if (busy) { again = true; return; }
  clearTimeout(pollTimer);
  poll();
}

window.addEventListener('online', pollNow);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && fails > 0) pollNow();
});

function loadRoute(shown) {
  const hex = shown.ac.hex;
  getRoute(shown.ac.call).then(r => {
    if (shownHex === hex) route = r;
    if (r) sightings.learn(shown.ac.call, r.airline);
  });
}

function refreshRoute(shown) {
  const hex = shown ? shown.ac.hex : null;
  if (shown && shown.ac.sat) { shownHex = hex; route = undefined; return; } // la ISS no tiene ruta
  if (hex === shownHex) {
    // Si la consulta de la ruta falló por la red, se repite pasado un minuto.
    if (shown && route === null && retryDue(shown.ac.call)) loadRoute(shown);
    return;
  }
  shownHex = hex;
  route = undefined;
  if (!shown) return;
  const cached = cachedRoute(shown.ac.call);
  if (cached !== undefined) { route = cached; return; }
  loadRoute(shown);
}

function startFollow(ac) {
  unlockVoice();
  announcer.reset();
  follow.start(ac, Date.now());
  selectedHex = null;
  shownHex = null;
  pollNow();
}

function stopFollow() {
  silence();
  follow.stop();
  selectedHex = null;
  shownHex = null;
  pollNow();
}

const followBtn = createFollowButton(() => {
  if (follow.active()) stopFollow();
  else if (currentShown) startFollow(currentShown.ac);
});
document.getElementById('findBtn').addEventListener('click', () => openFlightSearch(raw => {
  store.update([raw], Date.now(), raw.hex);
  startFollow(normalize(raw, true));
}));
attachTap(canvas, () => hits, hex => { if (!follow.active()) selectedHex = hex; });
const enterRest = () => { if (!follow.active() && !pageOpen()) syncRest(rest.enter(Date.now(), lastHexes)); };
attachDoubleTap(canvas, enterRest);
attachDoubleTap(document.getElementById('panel'), enterRest);

function draw() {
  resize();
  const now = Date.now();
  const facing = orientation;
  const rect = canvas.getBoundingClientRect();
  settingsBtn.place(rect);
  collectionBtn.place(rect);
  const age = lastOk ? (now - lastOk) / 1000 : 1e9;
  let items, shown, rKm, cfg, opts, view;
  if (follow.active()) {
    const fv = follow.frame(now, store, route);
    rKm = fv.rKm;
    items = store.positions(now, fv.proj, rKm > 80 ? follow.hex() : undefined).filter(i => i.d <= rKm);
    shown = items.find(i => i.ac.hex === follow.hex());
    if (!shown) {
      shown = { ac: fv.ac, x: 0, y: 0, d: 0, trail: [] };
      items.push(shown);
    }
    refreshRoute(shown);
    rest.busy(now);
    const level = getVoiceSetting();
    if (level === 'full' && !places && now >= placesRetryAt) {
      placesRetryAt = now + 60000; // si falla, se reintenta como pronto a los 60 s
      loadPlaces().then(d => { places = d; }).catch(() => {});
    }
    announcer.check({
      now, level, phase: fv.phase, route, lost: fv.lost, ac: fv.ac, centre: fv.centre, places,
      dO: fv.from ? fv.from.d : null, dD: fv.to ? fv.to.d : null, units: getUnits()
    });
    cfg = followCfg;
    opts = { follow: { from: fv.from, to: fv.to, home: fv.home } };
    const away = distKm(CONFIG.lat, CONFIG.lon, fv.centre.lat, fv.centre.lon);
    view = {
      mode: 'follow', shown, route, age, lost: fv.lost, phase: fv.phase,
      dist: away,
      dir: away > R_KM ? dirName(bearingDeg(CONFIG.lat, CONFIG.lon, fv.centre.lat, fv.centre.lon)) : '',
      toDest: fv.to ? fv.to.d : null
    };
  } else {
    rKm = R_KM;
    items = store.positions(now, projectHome).filter(i => i.d <= R_KM);
    const news = sightings.check(items, now);
    const issItem = iss.item(now, projectHome);
    if (issItem && issItem.d <= R_KM) items.push(issItem);
    lastHexes = items.map(i => i.ac.hex);
    if (pageOpen()) rest.busy(now);
    else syncRest(rest.tick(now, lastHexes));
    if (rest.active()) return; // en reposo no se dibuja el radar
    if (!document.querySelector('.page')) {
      news.forEach(n => toast(n.kind === 'model'
        ? '¡Nuevo en tu colección: ' + n.name + '!'
        : '¡Aerolínea nueva en tu colección: ' + n.name + '!'));
    }
    const sel = selectedHex ? items.find(i => i.ac.hex === selectedHex) : null;
    if (selectedHex && !sel) selectedHex = null;
    shown = sel || pickShown(items);
    refreshRoute(shown);
    cfg = CONFIG;
    opts = {};
    view = { mode: sel ? 'selected' : 'auto', shown, route, age, rare: shown ? rareReason(shown.ac) : null, special: shown ? specialName(shown.ac) : null };
  }
  currentShown = shown;
  followBtn.set(follow.active() ? 'Dejar de seguir' : (shown && !shown.ac.sat ? 'Seguir este vuelo' : null));
  if (size) hits = drawRadar(ctx, size, items, shown, cfg, rKm, facing, currentTheme(), opts);
  updatePanel(view);
}

const dog = createWatchdog();
const FRAME_MS = 66; // unos 15 dibujos por segundo: los aviones van despacio y así se gasta menos
let lastDraw = -FRAME_MS;
function frame(t) {
  if (t - lastDraw >= FRAME_MS) {
    lastDraw = t;
    try {
      draw();
      dog.ok();
    } catch (e) {
      dog.fail(Date.now());
      console.error(e);
    }
  }
  requestAnimationFrame(frame);
}

startUpdater(() => !follow.active() && !document.querySelector('.page, #picker, #flightBox'));

// La ISS se consulta aparte, cada 5 s: va a 7 km/s y en el radar solo está unos segundos.
async function pollIss() {
  if (!document.hidden && !follow.active()) iss.push(await fetchIss(), Date.now());
  setTimeout(pollIss, 5000);
}

poll();
pollIss();
requestAnimationFrame(frame);

// La primera vez en este dispositivo: bienvenida y ajustes paso a paso.
if (!isOnboarded()) {
  openWizard({ firstRun: true, onSave: applySaved });
  endSplash(3800); // el radar gira, sale el nombre y debajo ya está el paso 1
}
