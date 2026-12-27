import { planeColorFor } from './planeColors.js';

// Colores del radar (el lienzo no lee el CSS) para cada modo.
const DARK = {
  bg: '#0f182b', ring: '#2a3855', axis: '#1c2740', txt: '#8fa3c4',
  plane: '#e6edf7', sel: '#5ab0ff', rare: '#ffb020', special: '#c084fc', iss: '#2dd4bf', home: '#ff5c5c', north: '#ff8a8a', dest: '#4ade80'
};
const LIGHT = {
  bg: '#f6f9fd', ring: '#b9c6dc', axis: '#d3dcea', txt: '#5b6b88',
  plane: '#1d2b49', sel: '#1f6fd1', rare: '#a85a00', special: '#7e3fb8', iss: '#0f766e', home: '#e53935', north: '#c62828', dest: '#15803d'
};

export function paletteFor(theme) {
  const base = theme === 'light' ? LIGHT : DARK;
  const plane = planeColorFor(theme === 'light' ? 'light' : 'dark');
  return plane ? { ...base, plane } : base;
}
