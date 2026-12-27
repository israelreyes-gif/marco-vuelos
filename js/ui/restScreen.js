import { isDay } from '../logic/sun.js';

const NUDGE_PX = 14;

// Pantalla de reposo: hora y fecha sobre un fondo casi negro, con un haz de radar muy tenue.
// La hora se mueve unos píxeles cada minuto para no marcar la pantalla.
export function createRestScreen({ place, lat, lon, onWake }) {
  const root = document.getElementById('rest');
  const box = document.getElementById('restBox');
  const clock = document.getElementById('restClock');
  const date = document.getElementById('restDate');
  document.getElementById('restNote').textContent = 'Cielo despejado · ' + place;
  let timer = null;
  let ticks = 0;

  function paint() {
    const d = new Date();
    clock.textContent = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    date.textContent = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    root.classList.toggle('night', !isDay(lat, lon, d));
    if (ticks % 60 === 0) {
      const r = () => Math.round((Math.random() * 2 - 1) * NUDGE_PX);
      box.style.transform = 'translate(' + r() + 'px,' + r() + 'px)';
    }
    ticks += 1;
  }

  root.addEventListener('pointerdown', e => { e.preventDefault(); onWake(); });

  return {
    show() {
      if (!root.hidden) return;
      ticks = 0;
      paint();
      root.hidden = false;
      timer = setInterval(paint, 1000);
    },
    hide() {
      if (root.hidden) return;
      clearInterval(timer);
      timer = null;
      root.hidden = true;
    }
  };
}
