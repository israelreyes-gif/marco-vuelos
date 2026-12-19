const LIMIT = [
  'Torre de control en pausa para el café. Vuelvo en un momento.',
  'Nos han puesto en espera de aterrizaje. Mantenemos altitud…',
  'Hoy hay tanto tráfico que la torre pide turno. Reintento enseguida.',
  'Combustible de datos agotado por hoy. Repostando…'
];

let limitIdx = null;

// Al volver a ir bien, el próximo límite estrena mensaje.
export function resetMessages() { limitIdx = null; }

function wait(sec) {
  return sec < 120 ? Math.round(sec) + ' s' : Math.round(sec / 60) + ' min';
}

export function messageFor(status, info) {
  if (status === 'limit') {
    if (limitIdx === null) limitIdx = Math.floor(Math.random() * LIMIT.length); // el mismo mientras dure el límite
    const t = LIMIT[limitIdx];
    return t + ' (reintento en ' + wait(info) + ')';
  }
  if (status === 'offline') return 'Sin conexión. Sigo con la última foto del cielo.';
  if (status === 'unreachable') return 'No llego a la fuente de vuelos. Reintentando…';
  return 'La fuente de vuelos responde con error ' + info + '. Reintentando…';
}
