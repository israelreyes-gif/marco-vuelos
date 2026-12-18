const PROBE_URL = 'https://www.gstatic.com/generate_204';

// Comprueba si hay internet de verdad (el aviso del navegador no siempre es fiable).
export async function hasInternet() {
  if (navigator.onLine === false) return false;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 4000);
  try {
    await fetch(PROBE_URL, { mode: 'no-cors', cache: 'no-store', signal: ctl.signal });
    return true;
  } catch (e) {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
