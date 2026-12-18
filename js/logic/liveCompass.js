// Brújula en vivo: rumbo suavizado del móvil; apagada, vuelve a la orientación guardada.
import { norm, screenAngle, headingOf } from './compass.js';

const diff = (a, b) => ((a - b + 540) % 360) - 180;

export function createCompass(startDeg = 0) {
  let on = false;
  let raw = null;
  let cur = norm(startDeg);

  function onEvent(e) {
    const h = headingOf(e);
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

  // En cada fotograma: acerca el giro mostrado al rumbo real (o a la orientación guardada).
  function tick(fallbackDeg) {
    const target = on && raw !== null ? raw : norm(fallbackDeg);
    const d = diff(target, cur);
    cur = Math.abs(d) < 0.05 ? target : norm(cur + d * 0.08);
    return cur;
  }

  return { enable, disable, tick, isOn: () => on };
}
