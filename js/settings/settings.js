import { placeById } from './places.js';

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

// Lugar guardado: { name, sub, lat, lon }. Acepta el formato antiguo (solo el id).
export function getPlace() {
  const p = loadSettings().place;
  // Lo guardado puede estar manipulado o roto: nombre de texto razonable y coordenadas reales; si no, el lugar por defecto.
  if (p && typeof p === 'object' && typeof p.name === 'string' && p.name && p.name.length <= 120 &&
    Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180) return p;
  return placeById(typeof p === 'string' ? p : 'rivas');
}

// 'dark' | 'light' | 'auto' (auto = claro de día y oscuro de noche en el lugar elegido)
export function getTheme() {
  const t = loadSettings().theme;
  return t === 'light' || t === 'auto' ? t : 'dark';
}

// ¿Ya se ha hecho el asistente de la primera vez en este dispositivo?
export function isOnboarded() {
  return loadSettings().onboarded === true;
}
