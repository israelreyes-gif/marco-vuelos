// Botón de la colección, a la izquierda del engranaje, sobre la esquina superior derecha del radar.
const ICON =
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" ' +
  'stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/>' +
  '<rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/>' +
  '<rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg>';

export function createCollectionButton(onClick) {
  const btn = document.createElement('button');
  btn.id = 'collectionBtn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Colección');
  btn.innerHTML = ICON;
  btn.addEventListener('click', onClick);
  document.body.append(btn);
  return {
    place(rect) {
      btn.style.left = rect.right - 104 + 'px';
      btn.style.top = rect.top + 8 + 'px';
    }
  };
}
