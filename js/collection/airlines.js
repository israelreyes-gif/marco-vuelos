// Aerolíneas conocidas por su código de 3 letras (las 3 primeras letras del indicativo: IBE123 = Iberia).
const AIRLINES = {
  IBE: ['Iberia', 'España'], IBS: ['Iberia Express', 'España'], VLG: ['Vueling', 'España'],
  AEA: ['Air Europa', 'España'], ANE: ['Air Nostrum', 'España'], VOE: ['Volotea', 'España'],
  BIK: ['Binter', 'España'], TVF: ['Transavia France', 'Francia'], TRA: ['Transavia', 'Países Bajos'],
  RYR: ['Ryanair', 'Irlanda'], RUK: ['Ryanair UK', 'Reino Unido'], EZY: ['easyJet', 'Reino Unido'],
  EJU: ['easyJet Europe', 'Austria'], EZS: ['easyJet Switzerland', 'Suiza'], WZZ: ['Wizz Air', 'Hungría'],
  BAW: ['British Airways', 'Reino Unido'], VIR: ['Virgin Atlantic', 'Reino Unido'], AFR: ['Air France', 'Francia'],
  KLM: ['KLM', 'Países Bajos'], DLH: ['Lufthansa', 'Alemania'], EWG: ['Eurowings', 'Alemania'],
  CFG: ['Condor', 'Alemania'], SWR: ['Swiss', 'Suiza'], AUA: ['Austrian', 'Austria'], BEL: ['Brussels Airlines', 'Bélgica'],
  TAP: ['TAP Air Portugal', 'Portugal'], AZA: ['ITA Airways', 'Italia'], SAS: ['SAS', 'Escandinavia'],
  NOZ: ['Norwegian', 'Noruega'], FIN: ['Finnair', 'Finlandia'], EIN: ['Aer Lingus', 'Irlanda'],
  LOT: ['LOT', 'Polonia'], CSA: ['Czech Airlines', 'Chequia'], THY: ['Turkish Airlines', 'Turquía'],
  PGT: ['Pegasus', 'Turquía'], AEE: ['Aegean', 'Grecia'], ROT: ['Tarom', 'Rumanía'],
  UAE: ['Emirates', 'Emiratos'], ETD: ['Etihad', 'Emiratos'], QTR: ['Qatar Airways', 'Catar'],
  SVA: ['Saudia', 'Arabia Saudí'], ELY: ['El Al', 'Israel'], RAM: ['Royal Air Maroc', 'Marruecos'],
  DAH: ['Air Algérie', 'Argelia'], TAR: ['Tunisair', 'Túnez'], MSR: ['EgyptAir', 'Egipto'],
  ETH: ['Ethiopian', 'Etiopía'], AAL: ['American Airlines', 'EE. UU.'], DAL: ['Delta', 'EE. UU.'],
  UAL: ['United', 'EE. UU.'], ACA: ['Air Canada', 'Canadá'], JBU: ['JetBlue', 'EE. UU.'],
  LAN: ['LATAM', 'Chile'], LPE: ['LATAM Perú', 'Perú'], AVA: ['Avianca', 'Colombia'],
  ARG: ['Aerolíneas Argentinas', 'Argentina'], AMX: ['Aeroméxico', 'México'], CMP: ['Copa', 'Panamá'],
  SKU: ['Sky Airline', 'Chile'], GLO: ['Gol', 'Brasil'], TAM: ['LATAM Brasil', 'Brasil'],
  SIA: ['Singapore Airlines', 'Singapur'], CPA: ['Cathay Pacific', 'Hong Kong'], ANA: ['ANA', 'Japón'],
  JAL: ['Japan Airlines', 'Japón'], KAL: ['Korean Air', 'Corea del Sur'], AIC: ['Air India', 'India'],
  QFA: ['Qantas', 'Australia'], CCA: ['Air China', 'China'], CES: ['China Eastern', 'China'],
  CSN: ['China Southern', 'China'], FDX: ['FedEx', 'EE. UU.'], UPS: ['UPS', 'EE. UU.'],
  DHL: ['DHL', 'Mensajería'], BCS: ['European Air Transport', 'DHL'], CLX: ['Cargolux', 'Luxemburgo'],
  NJE: ['NetJets Europe', 'Portugal'], EXS: ['Jet2', 'Reino Unido'], TOM: ['TUI Airways', 'Reino Unido'],
  TUI: ['TUI fly', 'Bélgica'], SXS: ['SunExpress', 'Turquía'], LGL: ['Luxair', 'Luxemburgo'],
  ICE: ['Icelandair', 'Islandia'], ENT: ['Enter Air', 'Polonia'], AFL: ['Aeroflot', 'Rusia']
};

// 'IBE123' -> 'IBE'. Los indicativos que no son de aerolínea (matrículas, militares sin número) dan null.
export function airlineCode(call) {
  const m = /^([A-Z]{3})\d/.exec((call || '').toUpperCase().trim());
  return m ? m[1] : null;
}

export function knownAirline(code) {
  const a = AIRLINES[code];
  return a ? { name: a[0], country: a[1] } : null;
}

export function airlineCatalog() {
  return Object.keys(AIRLINES).map(code => ({ code, name: AIRLINES[code][0], country: AIRLINES[code][1] }));
}
