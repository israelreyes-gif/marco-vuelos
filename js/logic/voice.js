// Voz del navegador (speechSynthesis) y el ajuste «Avisos de voz».
import { loadSettings } from '../settings/settings.js';

export const VOICE_OPTIONS = [['Completos', 'full'], ['Básicos', 'basic'], ['No', 'off']];

let cache = null;

export function getVoiceSetting() {
  if (!cache) {
    const v = loadSettings().voice;
    cache = v === 'off' || v === 'basic' ? v : 'full'; // el antiguo «on» equivale a completos
  }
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
  if (!voiceSupported() || getVoiceSetting() === 'off') return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'es-ES';
  const v = spanishVoice();
  if (v) u.voice = v;
  const synth = window.speechSynthesis;
  // En iOS, cancelar y hablar sin pausa puede perder el aviso: si había voz, se espera un momento.
  if (synth.speaking || synth.pending) {
    synth.cancel();
    setTimeout(() => synth.speak(u), 80);
  } else {
    synth.speak(u);
  }
}

export function silence() {
  if (voiceSupported()) window.speechSynthesis.cancel();
}
