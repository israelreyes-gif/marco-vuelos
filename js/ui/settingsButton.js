// Botón de ajustes (engranaje) sobre la esquina del radar.
const GEAR =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#8fa3c4" stroke-width="1.8" ' +
  'stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/>' +
  '<path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>';

export function createSettingsButton(onClick) {
  const btn = document.createElement('button');
  btn.id = 'settingsBtn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Ajustes');
  btn.innerHTML = GEAR;
  btn.addEventListener('click', onClick);
  document.body.append(btn);
  return {
    place(rect) {
      btn.style.left = rect.left + 8 + 'px';
      btn.style.top = rect.top + 8 + 'px';
    }
  };
}
