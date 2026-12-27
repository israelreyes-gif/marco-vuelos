const EMERGENCY_SQUAWKS = ['7500', '7600', '7700'];

// Los datos vienen de fuera: solo se aceptan del tipo esperado (un texto que no es texto, un número infinito...
// se descarta en vez de romper).
const str = v => (typeof v === 'string' ? v : '');
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// keepGround: conserva también el avión si está en tierra (solo el que se está siguiendo).
export function normalize(r, keepGround = false) {
  if (!r || typeof r !== 'object' || typeof r.hex !== 'string' || !r.hex) return null;
  if (num(r.lat) === null || num(r.lon) === null || Math.abs(r.lat) > 90 || Math.abs(r.lon) > 180) return null;
  const ground = r.alt_baro === 'ground';
  if (ground && !keepGround) return null;
  const alt = ground ? 0 : (num(r.alt_baro) ?? num(r.alt_geom) ?? 0);
  const rate = num(r.baro_rate) ?? num(r.geom_rate);
  // Sin rumbo (null) no se adivina: el avión se queda donde está en vez de «avanzar» hacia el norte.
  const track = num(r.track) ?? num(r.true_heading);
  return {
    hex: r.hex,
    call: str(r.flight).trim(),
    reg: str(r.r),
    model: str(r.desc) || str(r.t),
    code: str(r.t),
    cat: str(r.category),
    alt,
    rate,
    ground,
    gs: num(r.gs) || 0,
    track,
    lat: r.lat,
    lon: r.lon,
    squawk: str(r.squawk),
    emergency: str(r.emergency) || 'none',
    mil: ((num(r.dbFlags) || 0) & 1) === 1,
    seen: num(r.seen_pos) || 0
  };
}

export function rareReason(a) {
  if (EMERGENCY_SQUAWKS.includes(a.squawk)) return 'Emergencia (' + a.squawk + ')';
  if (a.emergency && a.emergency !== 'none') return 'Emergencia';
  if (a.mil) return 'Militar';
  return null;
}
