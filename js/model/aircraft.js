const EMERGENCY_SQUAWKS = ['7500', '7600', '7700'];

// keepGround: conserva también el avión si está en tierra (solo el que se está siguiendo).
export function normalize(r, keepGround = false) {
  if (typeof r.lat !== 'number' || typeof r.lon !== 'number') return null;
  const ground = r.alt_baro === 'ground';
  if (ground && !keepGround) return null;
  const alt = ground ? 0 : (typeof r.alt_baro === 'number' ? r.alt_baro
    : (typeof r.alt_geom === 'number' ? r.alt_geom : 0));
  const rate = typeof r.baro_rate === 'number' ? r.baro_rate
    : (typeof r.geom_rate === 'number' ? r.geom_rate : null);
  // Sin rumbo (null) no se adivina: el avión se queda donde está en vez de «avanzar» hacia el norte.
  const track = typeof r.track === 'number' ? r.track
    : (typeof r.true_heading === 'number' ? r.true_heading : null);
  return {
    hex: r.hex,
    call: (r.flight || '').trim(),
    reg: r.r || '',
    model: r.desc || r.t || '',
    code: r.t || '',
    cat: r.category || '',
    alt,
    rate,
    ground,
    gs: r.gs || 0,
    track,
    lat: r.lat,
    lon: r.lon,
    squawk: r.squawk || '',
    emergency: r.emergency || 'none',
    mil: ((r.dbFlags || 0) & 1) === 1,
    seen: r.seen_pos || 0
  };
}

export function rareReason(a) {
  if (EMERGENCY_SQUAWKS.includes(a.squawk)) return 'Emergencia (' + a.squawk + ')';
  if (a.emergency && a.emergency !== 'none') return 'Emergencia';
  if (a.mil) return 'Militar';
  return null;
}
