const el = document.getElementById('banner');

export function showBanner(text) {
  if (el.textContent !== text) el.textContent = text;
  el.hidden = false;
}

export function hideBanner() {
  el.hidden = true;
}
