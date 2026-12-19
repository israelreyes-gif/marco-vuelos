// Colección guardada en este dispositivo: modelos y aerolíneas vistos, con veces, primera y última vez.
const KEY = 'mv_collection_v1';

function read() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY));
    if (c && typeof c === 'object') return { models: c.models || {}, airlines: c.airlines || {} };
  } catch (e) { /* vacía */ }
  return { models: {}, airlines: {} };
}

export function createCollectionStore() {
  const data = read();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* sin almacenamiento */ } };

  // Anota un avión visto de una especie ('models' o 'airlines'). Devuelve true si es nueva en la colección.
  function add(kind, code, info, now) {
    const list = data[kind];
    const e = list[code];
    if (!e) {
      list[code] = { n: 1, first: now, last: now, ...info };
      save();
      return true;
    }
    e.n += 1;
    e.last = now;
    if (!e.name && info.name) e.name = info.name;
    save();
    return false;
  }

  function patch(kind, code, fields) {
    if (!data[kind][code]) return;
    Object.assign(data[kind][code], fields);
    save();
  }

  return { add, patch, models: () => data.models, airlines: () => data.airlines };
}
