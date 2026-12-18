// Mide una vez hacia dónde mira el móvil (grados, 0 = norte). No gira nada en vivo.
export const norm = d => ((d % 360) + 360) % 360;

export const screenAngle = () =>
  (screen.orientation && typeof screen.orientation.angle === 'number')
    ? screen.orientation.angle
    : (window.orientation || 0);

export function compassSupported() {
  return 'DeviceOrientationEvent' in window && navigator.maxTouchPoints > 0;
}

export function headingOf(e) {
  if (typeof e.webkitCompassHeading === 'number') return e.webkitCompassHeading;
  if (e.absolute && typeof e.alpha === 'number') return 360 - e.alpha;
  return null;
}

// Debe llamarse desde un toque (iOS exige gesto para dar permiso).
// Devuelve { deg } o { error: 'denied' | 'nosensor' }.
export async function measureHeading() {
  const D = window.DeviceOrientationEvent;
  try {
    if (D && typeof D.requestPermission === 'function') {
      if ((await D.requestPermission()) !== 'granted') return { error: 'denied' };
    }
  } catch (e) {
    return { error: 'denied' };
  }
  const samples = [];
  const onEvent = e => {
    const h = headingOf(e);
    if (h !== null) samples.push(norm(h + screenAngle()));
  };
  window.addEventListener('deviceorientation', onEvent, true);
  window.addEventListener('deviceorientationabsolute', onEvent, true);
  await new Promise(r => setTimeout(r, 1500));
  window.removeEventListener('deviceorientation', onEvent, true);
  window.removeEventListener('deviceorientationabsolute', onEvent, true);
  if (!samples.length) return { error: 'nosensor' };
  const s = samples.reduce((a, d) => a + Math.sin(d * Math.PI / 180), 0);
  const c = samples.reduce((a, d) => a + Math.cos(d * Math.PI / 180), 0);
  return { deg: Math.round(norm(Math.atan2(s, c) * 180 / Math.PI)) % 360 };
}
