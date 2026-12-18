// Ajustes guardados en este dispositivo.
const KEY = 'mv_settings_v1';

export const DIRECTIONS = [
  ['N', 0], ['NE', 45], ['E', 90], ['SE', 135],
  ['S', 180], ['SO', 225], ['O', 270], ['NO', 315]
];

export function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    return (s && typeof s === 'object') ? s : {};
  } catch (e) {
    return {};
  }
}

export function saveSettings(patch) {
  const next = { ...loadSettings(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) { /* sin almacenamiento */ }
  return next;
}

// Grados que quedan arriba en el radar (0 = norte arriba).
export function getOrientation() {
  const o = loadSettings().orientation;
  return typeof o === 'number' ? o : 0;
}

export function hasOrientation() {
  return typeof loadSettings().orientation === 'number';
}
