// Pantalla de ajustes: lugar, modo de pantalla y orientación de la ventana.
import { createChipField } from './chipField.js';
import { createOrientationField } from './orientationField.js';
import { getOrientation, hasOrientation, saveSettings, getPlaceId, getTheme } from '../settings/settings.js';
import { PLACES } from '../settings/places.js';

const THEMES = [['Oscuro', 'dark'], ['Claro', 'light'], ['Dinámico', 'auto']];

export function openSettings(onSave) {
  const wrap = document.createElement('div');
  wrap.id = 'settings';
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = '<h2>Ajustes</h2>';
  const place = createChipField('Lugar', 'Centro del radar. Cambiarlo recarga la app.',
    PLACES.map(p => [p.name, p.id]), getPlaceId());
  const theme = createChipField('Modo de pantalla',
    'Dinámico: claro de día y oscuro de noche, según el amanecer y el atardecer del lugar.',
    THEMES, getTheme());
  const orient = createOrientationField(getOrientation());
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML =
    '<button type="button" class="ghost cancel">Cancelar</button>' +
    '<button type="button" class="primary save">Guardar</button>';
  card.append(place.el, theme.el, orient.el, row);
  wrap.append(card);
  document.body.append(wrap);

  const close = () => wrap.remove();
  row.querySelector('.cancel').addEventListener('click', close);
  row.querySelector('.save').addEventListener('click', () => {
    const placeChanged = place.get() !== getPlaceId();
    saveSettings({ place: place.get(), theme: theme.get(), orientation: orient.get() });
    onSave({ orientation: orient.get(), theme: theme.get(), placeChanged });
    close();
  });

  // Primera vez sin orientación guardada: la brújula la rellena (este toque es el gesto que iOS pide).
  if (!hasOrientation() && orient.canMeasure) orient.measure();
}
