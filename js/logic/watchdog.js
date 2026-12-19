// Vigilante del dibujo: si falla sin parar durante un minuto, recarga la app.
// Como mucho una vez cada 5 minutos, para no entrar en un bucle de recargas.
const KEY = 'mv_reload_at';
const GAP_MS = 300000;

export function createWatchdog(limitMs = 60000) {
  let since = 0;
  return {
    ok() { since = 0; },
    fail(now) {
      if (!since) since = now;
      if (now - since < limitMs) return;
      since = now;
      try {
        const last = Number(sessionStorage.getItem(KEY)) || 0;
        if (now - last < GAP_MS) return;
        sessionStorage.setItem(KEY, String(now));
      } catch (e) { /* sin almacenamiento: se recarga igual */ }
      location.reload();
    }
  };
}
