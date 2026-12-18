const EMERGENCY_SQUAWKS = ['7500', '7600', '7700'];

export function normalize(r) {
  if (typeof r.lat !== 'number' || typeof r.lon !== 'number') return null;
  if (r.alt_baro === 'ground') return null;
  const alt = typeof r.alt_baro === 'number' ? r.alt_baro
    : (typeof r.alt_geom === 'number' ? r.alt_geom : 0);
  const track = typeof r.track === 'number' ? r.track : (r.true_heading || 0);
  return {
    hex: r.hex,
    call: (r.flight || '').trim(),
    reg: r.r || '',
    model: r.desc || r.t || '',
    code: r.t || '',
    cat: r.category || '',
    alt,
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
