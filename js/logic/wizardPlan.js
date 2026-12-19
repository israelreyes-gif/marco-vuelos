// Qué pasos tiene el asistente de ajustes y cómo se llaman sus botones.
// Primera vez: empieza con la bienvenida. Desde el engranaje: sin bienvenida, porque ya no aplica.
const MIDDLE = ['lugar', 'modo', 'unidades', 'color', 'voz', 'orientacion', 'final'];

export function wizardPlan(firstRun) {
  return firstRun ? ['bienvenida', ...MIDDLE] : MIDDLE.slice();
}

export function nextLabel(firstRun, isLast) {
  if (!isLast) return 'Siguiente';
  return firstRun ? 'Finalizar' : 'Guardar';
}

export function stepCounter(index, total) {
  return 'Paso ' + (index + 1) + ' de ' + total;
}
