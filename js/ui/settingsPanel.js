// Pantalla de ajustes (de momento solo la orientación de la ventana).
import { createOrientationField } from './orientationField.js';
import { getOrientation, hasOrientation, saveSettings } from '../settings/settings.js';

export function openSettings(onSave) {
  const wrap = document.createElement('div');
  wrap.id = 'settings';
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = '<h2>Ajustes</h2>';
  const field = createOrientationField(getOrientation());
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML =
    '<button type="button" class="ghost cancel">Cancelar</button>' +
    '<button type="button" class="primary save">Guardar</button>';
  card.append(field.el, row);
  wrap.append(card);
  document.body.append(wrap);

  const close = () => wrap.remove();
  row.querySelector('.cancel').addEventListener('click', close);
  row.querySelector('.save').addEventListener('click', () => {
    saveSettings({ orientation: field.get() });
    onSave(field.get());
    close();
  });

  // Primera vez sin orientación guardada: la brújula la rellena (este toque es el gesto que iOS pide).
  if (!hasOrientation() && field.canMeasure) field.measure();
}
