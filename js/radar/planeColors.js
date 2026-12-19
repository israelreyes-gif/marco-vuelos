// Color de los aviones normales (elegible en Ajustes). El avión de la ficha y los raros no cambian.
// Cada color tiene una versión para fondo oscuro y otra para fondo claro, para que se lea en los dos.
import { loadSettings } from '../settings/settings.js';

export const PLANE_COLORS = [
  { id: 'auto', label: 'Auto', swatch: 'linear-gradient(90deg, #1d2b49 50%, #e6edf7 50%)' },
  { id: 'verde', label: 'Verde', dark: '#4ade80', light: '#15803d', swatch: '#4ade80' },
  { id: 'turquesa', label: 'Turquesa', dark: '#2dd4bf', light: '#0f766e', swatch: '#2dd4bf' },
  { id: 'morado', label: 'Morado', dark: '#c084fc', light: '#7e22ce', swatch: '#c084fc' },
  { id: 'rosa', label: 'Rosa', dark: '#f472b6', light: '#be185d', swatch: '#f472b6' },
  { id: 'lima', label: 'Lima', dark: '#bef264', light: '#4d7c0f', swatch: '#bef264' }
];

let cache = null;

export function getPlaneColor() {
  if (!cache) {
    const id = loadSettings().planeColor;
    cache = PLANE_COLORS.some(c => c.id === id) ? id : 'auto';
  }
  return cache;
}

// Tras guardar nuevos ajustes: la próxima lectura vuelve a mirar lo guardado.
export function refreshPlaneColor() { cache = null; }

// Color de los aviones normales para un modo ('dark' | 'light'), o null si es automático.
export function planeColorFor(theme) {
  const c = PLANE_COLORS.find(x => x.id === getPlaneColor());
  return c && c.dark ? (theme === 'light' ? c.light : c.dark) : null;
}
