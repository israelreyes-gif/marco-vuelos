// Avisos de voz del seguimiento: una vez por vuelo al despegar y una al aterrizar.
export function createAnnouncer(say) {
  let didTakeoff = false;
  let didLanding = false;

  function reset() { didTakeoff = false; didLanding = false; }

  // phase: la fase actual (texto de phase.js); route: la ruta (o undefined/null); lost: sin señal.
  function check(phase, route, lost) {
    if (lost) return;
    if (phase === 'Despegando' && !didTakeoff) {
      didTakeoff = true;
      say(route && route.from ? 'Vamos a despegar de ' + route.from + '.' : 'Vamos a despegar.');
    } else if (phase === 'Aterrizando' && !didLanding) {
      didLanding = true;
      say(route && route.to ? 'Vamos a tomar tierra en ' + route.to + '.' : 'Vamos a tomar tierra.');
    }
  }

  return { reset, check };
}
