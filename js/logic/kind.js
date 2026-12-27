// Decide qué silueta lleva un avión según su categoría y su modelo.
const FIGHTERS = new Set([
  'F16', 'F15', 'F14', 'F18H', 'F18S', 'F22', 'F35', 'F5', 'EUFI', 'TORN', 'RFAL',
  'GRIF', 'JAGR', 'MIR2', 'MIR4', 'HAWK', 'M346', 'T38', 'A10', 'HARR', 'SB39'
]);

const TURBOPROPS = new Set([
  'AT43', 'AT44', 'AT45', 'AT46', 'AT72', 'AT73', 'AT75', 'AT76',
  'DH8A', 'DH8B', 'DH8C', 'DH8D', 'SF34', 'SB20', 'B190', 'JS31', 'JS32', 'JS41',
  'E120', 'D228', 'DHC6', 'PC12', 'C208', 'BE20', 'BE9L', 'BE99', 'SW4', 'F50', 'F27',
  'C130', 'C30J', 'C295', 'CN35'
]);

const LABELS = {
  sat: 'Estación espacial', fighter: 'Caza', turboprop: 'Avión turbohélice', heli: 'Helicóptero', glider: 'Planeador',
  light: 'Avioneta', heavy: 'Avión pesado', regional: 'Avión regional', jet: 'Avión a reacción'
};

// Nombre en español del tipo de aeronave, para la ficha.
export function kindLabel(kind) {
  return LABELS[kind] || LABELS.jet;
}

export function kindOf(ac) {
  if (ac.sat) return 'sat';
  const code = (ac.code || '').toUpperCase();
  if (FIGHTERS.has(code) || (ac.cat === 'A6' && ac.mil)) return 'fighter';
  if (TURBOPROPS.has(code)) return 'turboprop';
  switch (ac.cat) {
    case 'A7': return 'heli';
    case 'B1': return 'glider';
    case 'A1': return 'light';
    case 'A5': return 'heavy';
    case 'A2': return 'regional';
    default: return 'jet';
  }
}
