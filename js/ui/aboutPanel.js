// Pantalla «Acerca de y ayuda»: secciones plegables con la ayuda, la privacidad y los créditos.
import { openPage } from './page.js';
import { ABOUT_SECTIONS } from './aboutText.js';
import { createArt } from './aboutArt.js';

export function openAbout() {
  const page = openPage({ id: 'about', title: 'Acerca de y ayuda' });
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
    page.body.append(d);
  });
  const ver = document.createElement('p');
  ver.className = 'aboutVer';
  ver.textContent = 'Marco de vuelos v' + (window.__version || '?');
  page.body.append(ver);
}
