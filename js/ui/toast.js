// Avisos cortos sobre el radar («¡Nuevo en tu colección!»). Salen de uno en uno y no se acumulan.
const SHOW_MS = 3200;
const MAX_QUEUE = 3;
const queue = [];
let busy = false;

function next() {
  const el = document.getElementById('toast');
  const text = queue.shift();
  if (!el || text === undefined) { busy = false; if (el) el.hidden = true; return; }
  busy = true;
  el.textContent = text;
  el.hidden = false;
  setTimeout(next, SHOW_MS);
}

export function toast(text) {
  if (queue.length >= MAX_QUEUE) return;
  queue.push(text);
  if (!busy) next();
}
