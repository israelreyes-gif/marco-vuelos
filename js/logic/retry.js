// Espera antes de reintentar tras un fallo: 4 s, 8 s, 16 s y como mucho 30 s.
export function retryDelay(fails) {
  return Math.min(30000, 4000 * 2 ** Math.max(0, fails - 1));
}
