// Artículo de Wikipedia que tiene la foto de cada modelo (por su código OACI). Los modelos que no están aquí
// no se buscan en Wikipedia y pasan directamente a Planespotters.
const TITLES = {
  A319: 'Airbus A320 family', A320: 'Airbus A320 family', A321: 'Airbus A320 family',
  A19N: 'Airbus A320neo family', A20N: 'Airbus A320neo family', A21N: 'Airbus A320neo family',
  A332: 'Airbus A330', A333: 'Airbus A330', A339: 'Airbus A330neo',
  A343: 'Airbus A340', A346: 'Airbus A340', A359: 'Airbus A350 XWB', A35K: 'Airbus A350 XWB',
  A388: 'Airbus A380', A310: 'Airbus A310', A306: 'Airbus A300',
  B737: 'Boeing 737 Next Generation', B738: 'Boeing 737 Next Generation', B739: 'Boeing 737 Next Generation',
  B38M: 'Boeing 737 MAX', B744: 'Boeing 747-400', B748: 'Boeing 747-8', B752: 'Boeing 757', B763: 'Boeing 767',
  B772: 'Boeing 777', B77L: 'Boeing 777', B77W: 'Boeing 777', B788: 'Boeing 787 Dreamliner',
  B789: 'Boeing 787 Dreamliner', B78X: 'Boeing 787 Dreamliner',
  E170: 'Embraer E-Jet family', E190: 'Embraer E-Jet family', E195: 'Embraer E-Jet family', E75L: 'Embraer E-Jet family',
  CRJ9: 'Bombardier CRJ700 series', CRJ2: 'Bombardier CRJ100/200', AT72: 'ATR 72', AT76: 'ATR 72', AT45: 'ATR 42',
  DH8D: 'De Havilland Canada Dash 8', BCS1: 'Airbus A220', BCS3: 'Airbus A220', C172: 'Cessna 172',
  C130: 'Lockheed C-130 Hercules', A400: 'Airbus A400M Atlas', C295: 'Airbus C295',
  F18H: 'McDonnell Douglas F/A-18 Hornet', EUFI: 'Eurofighter Typhoon', H60: 'Sikorsky UH-60 Black Hawk', EC35: 'Eurocopter EC135'
};

export function wikiTitle(code) {
  return TITLES[code] || null;
}
