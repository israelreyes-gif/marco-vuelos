// Fotos reales: de Wikipedia para los modelos y, si no hay, de Planespotters (también para las aerolíneas).
// Planespotters (gratis, sin clave). Reglas de su API: se envía el Origin de la página,
// se enseña el nombre del fotógrafo junto a la foto y la foto enlaza a su página. Las imágenes NO se guardan
// en el dispositivo (solo se muestran) y la respuesta se guarda como mucho 24 horas.
import { fetchWikiPhoto } from './wiki.js';
import { wikiTitle } from './wikiTitles.js';

const API = 'https://api.planespotters.net/pub/photos/hex/';
const DAY_MS = 24 * 3600 * 1000;
const FETCH_MS = 8000;

// Pide la foto de un avión. Devuelve { src, link, by }, null si no tiene foto, o undefined si falló la red.
export async function fetchPhoto(hex) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), FETCH_MS);
  try {
    const r = await fetch(API + encodeURIComponent(hex), { signal: ctl.signal, referrerPolicy: 'origin' });
    if (!r.ok) return undefined;
    const j = await r.json();
    const p = j && Array.isArray(j.photos) ? j.photos[0] : null;
    const t = p && p.thumbnail_large;
    if (!p || !t || typeof t.src !== 'string' || typeof p.link !== 'string') return null;
    return { src: t.src, link: p.link, by: String(p.photographer || '') };
  } catch (e) {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

// ¿La respuesta guardada sigue valiendo? (24 h)
export function photoFresh(e, now) {
  return !!e.pt && now - e.pt < ((e.photo && e.photo.life) || DAY_MS);
}

// Rellena las fotos que falten, de una en una y con pausa, para no cargar la API.
export async function fillPhotos(entries, store, now, onUpdate) {
  for (const { kind, code, e } of entries) {
    if (photoFresh(e, now) || !e.hex) continue;
    const title = kind === 'models' ? wikiTitle(code) : null;
    let p = title ? await fetchWikiPhoto(title) : null;
    if (!p) {
      const q = await fetchPhoto(e.hex);
      p = q === undefined && p === undefined ? undefined : q;
    }
    if (p === undefined) continue;
    store.patch(kind, code, { photo: p, pt: Date.now() });
    onUpdate(kind, code);
    await new Promise(r => setTimeout(r, 400));
  }
}
