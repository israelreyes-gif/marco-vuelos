// Nombres en español de ciudades que la fuente de rutas da en inglés o sin acentos.
// Solo están las que cambian al traducirlas (London → Londres, Paris → París…);
// una ciudad que no esté en la tabla se deja tal cual. Se puede ampliar.
const TABLE = {
  london: 'Londres', lisbon: 'Lisboa', vienna: 'Viena', rome: 'Roma',
  munich: 'Múnich', prague: 'Praga', brussels: 'Bruselas', copenhagen: 'Copenhague',
  warsaw: 'Varsovia', athens: 'Atenas', geneva: 'Ginebra', zurich: 'Zúrich',
  milan: 'Milán', naples: 'Nápoles', florence: 'Florencia', venice: 'Venecia',
  turin: 'Turín', genoa: 'Génova', moscow: 'Moscú', 'saint petersburg': 'San Petersburgo',
  'st petersburg': 'San Petersburgo', cairo: 'El Cairo', cologne: 'Colonia', koln: 'Colonia',
  gothenburg: 'Gotemburgo', bucharest: 'Bucarest', belgrade: 'Belgrado', edinburgh: 'Edimburgo',
  hanover: 'Hannover', nuremberg: 'Núremberg', luxembourg: 'Luxemburgo', marseille: 'Marsella',
  nice: 'Niza', strasbourg: 'Estrasburgo', bordeaux: 'Burdeos', dublin: 'Dublín',
  reykjavik: 'Reikiavik', seville: 'Sevilla', malaga: 'Málaga', cordoba: 'Córdoba',
  almeria: 'Almería', mahon: 'Mahón', girona: 'Gerona', 'a coruna': 'A Coruña',
  'san sebastian': 'San Sebastián', kyiv: 'Kiev', istanbul: 'Estambul', beijing: 'Pekín',
  peking: 'Pekín', tokyo: 'Tokio', seoul: 'Seúl', singapore: 'Singapur',
  jakarta: 'Yakarta', jeddah: 'Yeda', muscat: 'Mascate', tunis: 'Túnez',
  algiers: 'Argel', tangier: 'Tánger', 'cape town': 'Ciudad del Cabo', johannesburg: 'Johannesburgo',
  bogota: 'Bogotá', 'sao paulo': 'São Paulo', havana: 'La Habana', 'new york': 'Nueva York',
  philadelphia: 'Filadelfia', 'mexico city': 'Ciudad de México', 'panama city': 'Ciudad de Panamá', 'rio de janeiro': 'Río de Janeiro',
  paris: 'París', berlin: 'Berlín', hamburg: 'Hamburgo', frankfurt: 'Fráncfort',
  'frankfurt am main': 'Fráncfort', dusseldorf: 'Düsseldorf', amsterdam: 'Ámsterdam', 'the hague': 'La Haya',
  antwerp: 'Amberes', stockholm: 'Estocolmo', krakow: 'Cracovia', rhodes: 'Rodas',
  thessaloniki: 'Salónica', tripoli: 'Trípoli', damascus: 'Damasco', jerusalem: 'Jerusalén',
  baghdad: 'Bagdad', tehran: 'Teherán', 'new delhi': 'Nueva Delhi'
};

const key = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export function spanishName(name) {
  if (!name) return name;
  return TABLE[key(name)] || name;
}
