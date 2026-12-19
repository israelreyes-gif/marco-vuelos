// Guarda lo elegido en el asistente y avisa a la app de lo que ha cambiado.
import { saveSettings, getPlace } from '../settings/settings.js';
import { refreshUnits } from '../logic/units.js';
import { refreshPlaneColor } from '../radar/planeColors.js';
import { refreshVoice } from '../logic/voice.js';

export function applyChoices(v, onSave) {
  const cur = getPlace();
  const placeChanged = v.place.lat !== cur.lat || v.place.lon !== cur.lon;
  saveSettings({
    place: v.place, theme: v.theme, orientation: v.orientation,
    units: v.units, planeColor: v.planeColor, voice: v.voice, onboarded: true
  });
  refreshUnits();
  refreshPlaneColor();
  refreshVoice();
  onSave({ orientation: v.orientation, theme: v.theme, placeChanged });
}
