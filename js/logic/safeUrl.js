// La foto y su enlace vienen de Planespotters (o de lo guardado en el dispositivo): solo se aceptan
// direcciones https de sus dominios. Así un dato raro, como un enlace «javascript:», nunca llega a la página.
const IMG_HOSTS = ['t.plnspttrs.net', 'cdn.planespotters.net'];
const LINK_HOSTS = ['www.planespotters.net', 'planespotters.net'];
const MAX_BY = 80;

function okUrl(text, hosts) {
  if (typeof text !== 'string' || text.length > 600) return false;
  try {
    const u = new URL(text);
    return u.protocol === 'https:' && !u.username && !u.password && hosts.includes(u.hostname);
  } catch (e) {
    return false;
  }
}

// { src, link, by } si es de fiar; si no, null (el hueco de la foto queda oculto).
export function safePhoto(p) {
  if (!p || typeof p !== 'object' || !okUrl(p.src, IMG_HOSTS) || !okUrl(p.link, LINK_HOSTS)) return null;
  return { src: p.src, link: p.link, by: typeof p.by === 'string' ? p.by.slice(0, MAX_BY) : '' };
}
