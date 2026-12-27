// Estado del modo reposo. Entra solo tras un rato sin aviones o cuando se pide a mano; sale con un
// toque o cuando aparece un avión que no estaba al entrar. Cada método dice si el estado cambió.
export function createRest(idleMs = 120000) {
  let on = false;
  let lastPlaneAt = null;
  let known = new Set();

  return {
    active: () => on,

    // Algo impide el reposo (ajustes abiertos, siguiendo un vuelo): la cuenta atrás se reinicia.
    busy(now) { lastPlaneAt = now; },

    // hexes: los aviones que hay ahora en el radar.
    tick(now, hexes) {
      if (lastPlaneAt === null) lastPlaneAt = now;
      if (on) {
        if (!hexes.some(h => !known.has(h))) return false;
        on = false;
        lastPlaneAt = now;
        return true;
      }
      if (hexes.length) { lastPlaneAt = now; return false; }
      if (now - lastPlaneAt < idleMs) return false;
      on = true;
      known = new Set();
      return true;
    },

    // A mano: los aviones que ya había no la despiertan, solo uno nuevo.
    enter(now, hexes) {
      if (on) return false;
      on = true;
      known = new Set(hexes);
      return true;
    },

    wake(now) {
      if (!on) return false;
      on = false;
      lastPlaneAt = now;
      return true;
    }
  };
}
