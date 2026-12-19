// Pantalla de ajustes: lugar, modo de pantalla, unidades, color de los aviones, avisos de voz y orientación de la ventana.
import { attachDialog } from './dialog.js';
import { createChipField } from './chipField.js';
import { createPlaceField } from './placeField.js';
import { createOrientationField } from './orientationField.js';
import { DIST_OPTIONS, ALT_OPTIONS, SPD_OPTIONS, getUnits, refreshUnits } from '../logic/units.js';
import { PLANE_COLORS, getPlaneColor, refreshPlaneColor } from '../radar/planeColors.js';
import { VOICE_OPTIONS, getVoiceSetting, refreshVoice, voiceSupported } from '../logic/voice.js';
import { getOrientation, saveSettings, getPlace, getTheme } from '../settings/settings.js';

const THEMES = [['Oscuro', 'dark'], ['Claro', 'light'], ['Dinámico', 'auto']];

export function openSettings(onSave) {
  const wrap = document.createElement('div');
  wrap.id = 'settings';
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = '<h2>Ajustes</h2>';
  const place = createPlaceField(getPlace());
  const theme = createChipField('Modo de pantalla',
    'Dinámico: claro de día y oscuro de noche, según el amanecer y el atardecer del lugar.',
    THEMES, getTheme());
  const un = getUnits();
  const dist = createChipField('Distancia', '', DIST_OPTIONS, un.dist);
  const alt = createChipField('Altitud', '', ALT_OPTIONS, un.alt);
  const spd = createChipField('Velocidad', '', SPD_OPTIONS, un.spd);
  const color = createChipField('Color de los aviones',
    'Solo los aviones normales. El de la ficha (azul) y los raros (ámbar) no cambian.',
    PLANE_COLORS.map(c => [c.label, c.id, c.swatch]), getPlaneColor());
  const voice = createChipField('Avisos de voz',
    voiceSupported()
      ? 'Al seguir un vuelo. Completos: despegue, aterrizaje, ciudades que sobrevuelas y aproximación al destino. Básicos: solo despegue y aterrizaje.'
      : 'Este dispositivo no tiene voz en el navegador, así que no sonará.',
    VOICE_OPTIONS, getVoiceSetting());
  const orient = createOrientationField(getOrientation());
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML =
    '<button type="button" class="ghost cancel">Cancelar</button>' +
    '<button type="button" class="primary save">Guardar</button>';
  const credits = document.createElement('p');
  credits.className = 'attrib';
  credits.textContent = 'Datos: posiciones de adsb.fi, rutas de adsbdb, aeropuertos de OurAirports y ciudades de GeoNames.';
  card.append(place.el, theme.el, dist.el, alt.el, spd.el, color.el, voice.el, orient.el, row, credits);
  wrap.append(card);
  document.body.append(wrap);

  let release = () => {};
  const close = () => { release(); wrap.remove(); };
  row.querySelector('.cancel').addEventListener('click', close);
  release = attachDialog(wrap, close);
  row.querySelector('.save').addEventListener('click', () => {
    const cur = getPlace();
    const picked = place.get();
    const placeChanged = picked.lat !== cur.lat || picked.lon !== cur.lon;
    saveSettings({
      place: picked, theme: theme.get(), orientation: orient.get(),
      units: { dist: dist.get(), alt: alt.get(), spd: spd.get() },
      planeColor: color.get(), voice: voice.get()
    });
    refreshUnits();
    refreshPlaneColor();
    refreshVoice();
    onSave({ orientation: orient.get(), theme: theme.get(), placeChanged });
    close();
  });

}
