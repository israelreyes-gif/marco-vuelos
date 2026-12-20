// Foto de un modelo de avión desde Wikipedia / Wikimedia Commons (solo imágenes con licencia libre).
// Se enseña el autor y la licencia junto a la foto, que enlaza a su página en Commons. La imagen no se guarda.
const WIKI = 'https://en.wikipedia.org/w/api.php';
const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const FETCH_MS = 8000;
const LIFE_MS = 7 * 24 * 3600 * 1000;
const FREE = /^(CC[ -]|CC0|Public domain|PD|GFDL)/i;

async function getJson(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), FETCH_MS);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) return undefined;
    return await r.json();
  } catch (e) {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

const plain = html => new DOMParser().parseFromString(String(html || ''), 'text/html').body.textContent.trim().slice(0, 60);

// Devuelve { src, link, by, life }, null si el artículo no tiene foto libre, o undefined si falló la red.
export async function fetchWikiPhoto(title) {
  const base = '?action=query&format=json&formatversion=2&origin=*&';
  const a = await getJson(WIKI + base + 'redirects=1&prop=pageimages&piprop=name|thumbnail&pithumbsize=500&titles=' + encodeURIComponent(title));
  if (a === undefined) return undefined;
  const page = a.query && a.query.pages && a.query.pages[0];
  if (!page || !page.pageimage || !page.thumbnail || typeof page.thumbnail.source !== 'string') return null;
  const b = await getJson(COMMONS + base + 'prop=imageinfo&iiprop=extmetadata|url&titles=' + encodeURIComponent('File:' + page.pageimage));
  if (b === undefined) return undefined;
  const info = b.query && b.query.pages && b.query.pages[0] && b.query.pages[0].imageinfo && b.query.pages[0].imageinfo[0];
  const md = info && info.extmetadata;
  const lic = md && md.LicenseShortName && md.LicenseShortName.value;
  if (!info || !lic || !FREE.test(lic) || typeof info.descriptionurl !== 'string') return null;
  const by = plain(md.Artist && md.Artist.value) || 'Wikimedia Commons';
  return { src: page.thumbnail.source, link: info.descriptionurl, by: by + ' · ' + lic, life: LIFE_MS };
}
