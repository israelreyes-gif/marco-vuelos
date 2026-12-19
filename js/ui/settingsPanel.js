// Ajustes desde el engranaje: el mismo asistente de pasos, sin la bienvenida.
import { openWizard } from './wizard.js';

export function openSettings(onSave) {
  return openWizard({ firstRun: false, onSave });
}
