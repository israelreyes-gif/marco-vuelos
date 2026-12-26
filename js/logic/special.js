// Aviones «especiales»: no son militares ni de emergencia, pero llaman la atención por el modelo.
// Se reconocen por el código OACI del tipo (el campo t de adsb.fi).
const SPECIAL = {
  A388: 'Airbus A380',
  A3ST: 'Airbus Beluga',
  A337: 'Airbus BelugaXL',
  A124: 'Antonov An-124',
  A225: 'Antonov An-225',
  BLCF: 'Boeing Dreamlifter',
  CONC: 'Concorde',
  B741: 'Boeing 747',
  B742: 'Boeing 747',
  B743: 'Boeing 747',
  B744: 'Boeing 747',
  B748: 'Boeing 747-8',
  B74S: 'Boeing 747',
  B74R: 'Boeing 747'
};

// Nombre del modelo especial, o null si el avión es normal.
export function specialName(ac) {
  return SPECIAL[(ac.code || '').toUpperCase()] || null;
}
