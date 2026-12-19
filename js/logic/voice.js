// Voz del navegador (speechSynthesis) y el ajuste «Avisos de voz».
import { loadSettings } from '../settings/settings.js';

export const VOICE_OPTIONS = [['Sí', 'on'], ['No', 'off']];

let cache = null;

export function getVoiceSetting() {
  if (!cache) cache = loadSettings().voice === 'off' ? 'off' : 'on';
  return cache;
}

export function refreshVoice() { cache = null; }

export function voiceSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function spanishVoice() {
  const list = window.speechSynthesis.getVoices() || [];
  return list.find(v => v.lang === 'es-ES') || list.find(v => (v.lang || '').toLowerCase().startsWith('es')) || null;
}

// iOS solo deja hablar tras un toque del usuario: se llama desde el toque de «Seguir este vuelo».
export function unlockVoice() {
  if (!voiceSupported()) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

export function say(text) {
  if (!voiceSupported() || getVoiceSetting() !== 'on') return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'es-ES';
  const v = spanishVoice();
  if (v) u.voice = v;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

export function silence() {
  if (voiceSupported()) window.speechSynthesis.cancel();
}
