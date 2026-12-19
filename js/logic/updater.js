// Aparato siempre encendido: cada 30 minutos mira si hay versión nueva y, si es así, recarga la app.
// No recarga mientras se sigue un vuelo ni con una ventana abierta; lo intenta en la siguiente vuelta.
const CHECK_MS = 30 * 60 * 1000;

export function startUpdater(canReload) {
  setInterval(async () => {
    if (!canReload()) return;
    try {
      const r = await fetch('version.json?' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const j = await r.json();
      if (j && j.version && String(j.version) !== String(window.__version)) location.reload();
    } catch (e) { /* sin red: se prueba más tarde */ }
  }, CHECK_MS);
}
