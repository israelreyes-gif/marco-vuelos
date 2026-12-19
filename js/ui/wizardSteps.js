// Contenido de cada paso del asistente. Reutiliza los mismos campos que tenía la pantalla de ajustes.
import { createChipField } from './chipField.js';
import { createPlaceField } from './placeField.js';
import { createOrientationField } from './orientationField.js';
import { createArt } from './aboutArt.js';
import { openAbout } from './aboutPanel.js';
import { DIST_OPTIONS, ALT_OPTIONS, SPD_OPTIONS, getUnits } from '../logic/units.js';
import { PLANE_COLORS, getPlaneColor } from '../radar/planeColors.js';
import { VOICE_OPTIONS, getVoiceSetting, voiceSupported } from '../logic/voice.js';
import { getOrientation, getPlace, getTheme } from '../settings/settings.js';

const THEMES = [['Oscuro', 'dark'], ['Claro', 'light'], ['Dinámico', 'auto']];

function card(...parts) {
  const el = document.createElement('section');
  el.className = 'field';
  parts.forEach(p => el.append(p));
  return el;
}

function para(text) {
  const p = document.createElement('p');
  p.className = 'hint';
  p.textContent = text;
  return p;
}

function welcome() {
  const el = card();
  el.classList.add('welcome');
  const h = document.createElement('h3');
  h.textContent = 'Marco de vuelos';
  el.append(h);
  const art = createArt('radar');
  if (art) el.append(art);
  el.append(
    para('Aquí verás, en directo, los aviones que pasan cerca del lugar que elijas: cuál es el más cercano, de dónde viene y a dónde va.'),
    para('Vamos a dejarlo a tu gusto en unos pocos pasos. Podrás cambiarlo cuando quieras con el engranaje del radar.')
  );
  return el;
}

function finish(firstRun) {
  const h = document.createElement('h3');
  h.textContent = firstRun ? 'Todo listo' : 'Ayuda y créditos';
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'ghost place about';
  b.textContent = 'Ayuda, privacidad y créditos  ›';
  b.addEventListener('click', openAbout);
  return card(h,
    para(firstRun
      ? 'Pulsa Finalizar para ver tu radar. Todo lo que has elegido se cambia después con el engranaje de arriba a la derecha del radar.'
      : 'Pulsa Guardar para aplicar los cambios.'),
    b);
}

export function buildSteps(ids, firstRun) {
  const f = {};
  const un = getUnits();
  const make = {
    bienvenida: () => ({ title: 'Bienvenida', nodes: [welcome()] }),
    lugar: () => { f.place = createPlaceField(getPlace()); return { title: 'Lugar', nodes: [f.place.el] }; },
    modo: () => {
      f.theme = createChipField('Modo de pantalla',
        'Dinámico: claro de día y oscuro de noche, según el amanecer y el atardecer del lugar.', THEMES, getTheme());
      return { title: 'Modo de pantalla', nodes: [f.theme.el] };
    },
    unidades: () => {
      f.dist = createChipField('Distancia', '', DIST_OPTIONS, un.dist);
      f.alt = createChipField('Altitud', '', ALT_OPTIONS, un.alt);
      f.spd = createChipField('Velocidad', '', SPD_OPTIONS, un.spd);
      return { title: 'Unidades', nodes: [f.dist.el, f.alt.el, f.spd.el] };
    },
    color: () => {
      f.color = createChipField('Color de los aviones',
        'Solo los aviones normales. El de la ficha (azul) y los raros (ámbar) no cambian.',
        PLANE_COLORS.map(c => [c.label, c.id, c.swatch]), getPlaneColor());
      return { title: 'Color de los aviones', nodes: [f.color.el] };
    },
    voz: () => {
      f.voice = createChipField('Avisos de voz',
        voiceSupported()
          ? 'Al seguir un vuelo. Completos: despegue, aterrizaje, ciudades que sobrevuelas y aproximación al destino. Básicos: solo despegue y aterrizaje.'
          : 'Este dispositivo no tiene voz en el navegador, así que no sonará.',
        VOICE_OPTIONS, getVoiceSetting());
      return { title: 'Avisos de voz', nodes: [f.voice.el] };
    },
    orientacion: () => {
      f.orient = createOrientationField(getOrientation());
      return { title: 'Orientación', nodes: [f.orient.el] };
    },
    final: () => ({ title: firstRun ? 'Todo listo' : 'Ayuda', nodes: [finish(firstRun)] })
  };
  const steps = ids.map(id => make[id]());
  return {
    steps,
    values: () => ({
      place: f.place.get(), theme: f.theme.get(), orientation: f.orient.get(),
      units: { dist: f.dist.get(), alt: f.alt.get(), spd: f.spd.get() },
      planeColor: f.color.get(), voice: f.voice.get()
    })
  };
}
