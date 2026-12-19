// Modelos de avión habituales (código OACI del tipo) con su nombre para la colección.
const MODELS = [
  ['A319', 'Airbus A319'], ['A320', 'Airbus A320'], ['A321', 'Airbus A321'], ['A19N', 'Airbus A319neo'],
  ['A20N', 'Airbus A320neo'], ['A21N', 'Airbus A321neo'], ['A332', 'Airbus A330-200'], ['A333', 'Airbus A330-300'],
  ['A339', 'Airbus A330-900'], ['A343', 'Airbus A340-300'], ['A346', 'Airbus A340-600'], ['A359', 'Airbus A350-900'],
  ['A35K', 'Airbus A350-1000'], ['A388', 'Airbus A380'], ['A310', 'Airbus A310'], ['A306', 'Airbus A300-600'],
  ['B737', 'Boeing 737-700'], ['B738', 'Boeing 737-800'], ['B739', 'Boeing 737-900'], ['B38M', 'Boeing 737 MAX 8'],
  ['B744', 'Boeing 747-400'], ['B748', 'Boeing 747-8'], ['B752', 'Boeing 757-200'], ['B763', 'Boeing 767-300'],
  ['B772', 'Boeing 777-200'], ['B77L', 'Boeing 777-200LR'], ['B77W', 'Boeing 777-300ER'], ['B788', 'Boeing 787-8'],
  ['B789', 'Boeing 787-9'], ['B78X', 'Boeing 787-10'], ['E170', 'Embraer 170'], ['E190', 'Embraer 190'],
  ['E195', 'Embraer 195'], ['E75L', 'Embraer 175'], ['CRJ9', 'Bombardier CRJ900'], ['CRJ2', 'Bombardier CRJ200'],
  ['AT72', 'ATR 72'], ['AT76', 'ATR 72-600'], ['AT45', 'ATR 42-500'], ['DH8D', 'Dash 8 Q400'],
  ['BCS1', 'Airbus A220-100'], ['BCS3', 'Airbus A220-300'], ['C172', 'Cessna 172'], ['C130', 'Hércules C-130'],
  ['A400', 'Airbus A400M'], ['C295', 'Airbus C295'], ['F18H', 'F/A-18 Hornet'], ['EUFI', 'Eurofighter Typhoon'],
  ['H60', 'Helicóptero Black Hawk'], ['EC35', 'Helicóptero EC135']
];

const BY_CODE = new Map(MODELS);

export function modelName(code, desc) {
  return BY_CODE.get(code) || desc || code;
}

export function modelCatalog() {
  return MODELS.map(([code, name]) => ({ code, name }));
}
