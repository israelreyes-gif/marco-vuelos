// Récords y recuentos del radar: el avión más alto, rápido, cercano y bajo; aviones por día y por hora.
// Se guardan en este dispositivo y empiezan a contar desde que se activaron.
const KEY = 'mv_records_v1';
const KEEP_DAYS = 62;
const MAX_FT = 60000;
const MAX_KT = 1300;

export function dayKey(t) {
  const d = new Date(t);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function read() {
  const empty = { since: null, best: {}, days: {}, hours: new Array(24).fill(0), busiest: null };
  try {
    const c = JSON.parse(localStorage.getItem(KEY));
    if (c && typeof c === 'object') {
      return {
        since: c.since || null, best: c.best || {}, days: c.days || {}, busiest: c.busiest || null,
        hours: Array.isArray(c.hours) && c.hours.length === 24 ? c.hours : empty.hours
      };
    }
  } catch (e) { /* vacío */ }
  return empty;
}

// Cada récord: cómo se saca el valor de un avión y si gana el mayor (1) o el menor (-1).
const RULES = {
  highest: { dir: 1, value: (ac) => (ac.alt > 0 && ac.alt <= MAX_FT ? ac.alt : null) },
  fastest: { dir: 1, value: (ac) => (ac.gs > 0 && ac.gs <= MAX_KT ? ac.gs : null) },
  closest: { dir: -1, value: (ac, d) => (Number.isFinite(d) && d >= 0 ? d : null) },
  lowest: { dir: -1, value: (ac) => (ac.alt > 0 && ac.alt <= MAX_FT ? ac.alt : null) }
};

export function createRecords() {
  const data = read();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* sin almacenamiento */ } };

  // Mira un avión que está en el radar (d = distancia en km). label: su modelo.
  function see(ac, d, now, label) {
    let changed = false;
    if (!data.since) { data.since = now; changed = true; }
    Object.keys(RULES).forEach(k => {
      const v = RULES[k].value(ac, d);
      if (v === null) return;
      const cur = data.best[k];
      if (!cur || (v - cur.v) * RULES[k].dir > 0) {
        data.best[k] = { v, name: label || ac.model || ac.code || '', call: ac.call || ac.reg || ac.hex, t: now };
        changed = true;
      }
    });
    if (changed) save();
  }

  // Suma un avión nuevo (una visita) al recuento del día y de la hora.
  function count(now) {
    if (!data.since) data.since = now;
    const k = dayKey(now);
    data.days[k] = (data.days[k] || 0) + 1;
    data.hours[new Date(now).getHours()] += 1;
    if (!data.busiest || data.days[k] > data.busiest.n) data.busiest = { day: k, n: data.days[k] };
    const keys = Object.keys(data.days).sort();
    keys.slice(0, Math.max(0, keys.length - KEEP_DAYS)).forEach(old => delete data.days[old]);
    save();
  }

  // Aviones contados en los últimos n días (hoy incluido).
  function lastDays(now, n) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += data.days[dayKey(now - i * 86400000)] || 0;
    return sum;
  }

  return { see, count, lastDays, get: () => data };
}
