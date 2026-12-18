// Brújula: da el rumbo hacia el que mira el móvil (grados, 0 = norte), suavizado.
const norm = d => ((d % 360) + 360) % 360;
const diff = (a, b) => ((a - b + 540) % 360) - 180;

const screenAngle = () =>
  (screen.orientation && typeof screen.orientation.angle === 'number')
    ? screen.orientation.angle
    : (window.orientation || 0);

export function compassSupported() {
  return 'DeviceOrientationEvent' in window && navigator.maxTouchPoints > 0;
}

export function createCompass() {
  let on = false;
  let raw = null;
  let cur = 0;

  function onEvent(e) {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha;
    if (h !== null) raw = norm(h + screenAngle());
  }

  function listen(add) {
    const f = add ? 'addEventListener' : 'removeEventListener';
    window[f]('deviceorientation', onEvent, true);
    window[f]('deviceorientationabsolute', onEvent, true);
  }

  async function enable() {
    const D = window.DeviceOrientationEvent;
    try {
      if (D && typeof D.requestPermission === 'function') {
        if ((await D.requestPermission()) !== 'granted') return 'denied';
      }
    } catch (e) {
      return 'denied';
    }
    raw = null;
    listen(true);
    for (let i = 0; i < 20 && raw === null; i++) await new Promise(r => setTimeout(r, 100));
    if (raw === null) { listen(false); return 'nosensor'; }
    on = true;
    return 'ok';
  }

  function disable() {
    listen(false);
    on = false;
    raw = null;
  }

  // Se llama en cada fotograma: acerca el giro mostrado al rumbo real.
  function tick() {
    const target = on && raw !== null ? raw : 0;
    const d = diff(target, cur);
    cur = Math.abs(d) < 0.05 ? target : norm(cur + d * 0.08);
    return cur;
  }

  return { enable, disable, tick, isOn: () => on };
}
