// Aplica el modo de pantalla: oscuro, claro o dinámico (claro de día, oscuro de noche).
import { isDay } from '../logic/sun.js';

const BG = { dark: '#0b1220', light: '#eef2f8' };
let timer = null;

export function resolveTheme(mode, lat, lon) {
  if (mode === 'light' || mode === 'dark') return mode;
  return isDay(lat, lon) ? 'light' : 'dark';
}

export function currentTheme() {
  return document.documentElement.dataset.theme || 'dark';
}

export function applyTheme(mode, lat, lon) {
  clearInterval(timer);
  const set = () => {
    const t = resolveTheme(mode, lat, lon);
    if (currentTheme() === t && document.documentElement.dataset.theme) return;
    document.documentElement.dataset.theme = t;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', BG[t]);
  };
  set();
  if (mode === 'auto') timer = setInterval(set, 60000);
}
