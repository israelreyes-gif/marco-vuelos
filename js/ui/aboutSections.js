// Lista plegable de Ayuda, Privacidad y Créditos (se usa en «Acerca de» y dentro del asistente).
import { ABOUT_SECTIONS } from './aboutText.js';
import { createArt } from './aboutArt.js';

export function createAboutSections() {
  const list = document.createElement('div');
  list.className = 'aboutList';
  ABOUT_SECTIONS.forEach(sec => {
    const d = document.createElement('details');
    const s = document.createElement('summary');
    s.textContent = sec.title;
    d.append(s);
    sec.paras.forEach(t => {
      if (typeof t !== 'string') {
        const art = createArt(t.art);
        if (art) d.append(art);
        return;
      }
      const p = document.createElement('p');
      p.textContent = t;
      d.append(p);
    });
    list.append(d);
  });
  const ver = document.createElement('p');
  ver.className = 'aboutVer';
  ver.textContent = 'Marco de vuelos v' + (window.__version || '?');
  list.append(ver);
  return list;
}
