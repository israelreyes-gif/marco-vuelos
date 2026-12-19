// Nombres en español de ciudades que la fuente de rutas da en inglés o en otro idioma.
// Las ciudades que se escriben igual (Madrid, Berlín no, pero París sí viene como Paris…) se resuelven aquí;
// si una ciudad no está en la tabla se deja tal cual.
const TABLE = {
  london: 'Londres', lisbon: 'Lisboa', vienna: 'Viena', rome: 'Roma', munich: 'Múnich', prague: 'Praga',
  brussels: 'Bruselas', copenhagen: 'Copenhague', warsaw: 'Varsovia', athens: 'Atenas', geneva: 'Ginebra',
  zurich: 'Zúrich', milan: 'Milán', naples: 'Nápoles', florence: 'Florencia', venice: 'Venecia',
  turin: 'Turín', genoa: 'Génova', moscow: 'Moscú', 'saint petersburg': 'San Petersburgo',
  'st petersburg': 'San Petersburgo', cairo: 'El Cairo', cologne: 'Colonia', koln: 'Colonia',
  gothenburg: 'Gotemburgo', bucharest: 'Bucarest', belgrade: 'Belgrado', edinburgh: 'Edimburgo',
  hanover: 'Hannover', nuremberg: 'Núremberg', luxembourg: 'Luxemburgo', marseille: 'Marsella',
  nice: 'Niza', strasbourg: 'Estrasburgo', bordeaux: 'Burdeos', dublin: 'Dublín', reykjavik: 'Reikiavik',
  seville: 'Sevilla', malaga: 'Málaga', cordoba: 'Córdoba', almeria: 'Almería', mahon: 'Mahón',
  gerona: 'Gerona', girona: 'Gerona', 'a coruna': 'La Coruña', 'san sebastian': 'San Sebastián',
  alicante: 'Alicante', ibiza: 'Ibiza', 'palma de mallorca': 'Palma de Mallorca', jerez: 'Jerez',
  kiev: 'Kiev', kyiv: 'Kiev', istanbul: 'Estambul', beijing: 'Pekín', peking: 'Pekín', tokyo: 'Tokio',
  seoul: 'Seúl', singapore: 'Singapur', jakarta: 'Yakarta', jeddah: 'Yeda', muscat: 'Mascate',
  tunis: 'Túnez', algiers: 'Argel', tangier: 'Tánger', 'cape town': 'Ciudad del Cabo',
  johannesburg: 'Johannesburgo', bogota: 'Bogotá', 'sao paulo': 'São Paulo', havana: 'La Habana',
  'new york': 'Nueva York', philadelphia: 'Filadelfia', 'mexico city': 'Ciudad de México',
  'panama city': 'Ciudad de Panamá', montreal: 'Montreal', 'rio de janeiro': 'Río de Janeiro',
  'tel aviv': 'Tel Aviv', 'las palmas': 'Las Palmas', 'santa cruz de tenerife': 'Santa Cruz de Tenerife',
  paris: 'París', 'saint-denis': 'Saint-Denis', lyon: 'Lyon', toulouse: 'Toulouse', berlin: 'Berlín',
  hamburg: 'Hamburgo', frankfurt: 'Fráncfort', 'frankfurt am main': 'Fráncfort', dusseldorf: 'Düsseldorf',
  amsterdam: 'Ámsterdam', 'the hague': 'La Haya', antwerp: 'Amberes', helsinki: 'Helsinki',
  stockholm: 'Estocolmo', oslo: 'Oslo', krakow: 'Cracovia', 'rhodes': 'Rodas', 'thessaloniki': 'Salónica',
  'marrakech': 'Marrakech', 'casablanca': 'Casablanca', 'tripoli': 'Trípoli', 'damascus': 'Damasco',
  'jerusalem': 'Jerusalén', 'baghdad': 'Bagdad', 'tehran': 'Teherán', 'new delhi': 'Nueva Delhi',
  'delhi': 'Delhi', 'kuala lumpur': 'Kuala Lumpur', 'quebec': 'Quebec', 'vancouver': 'Vancouver'
};

const key = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export function spanishName(name) {
  if (!name) return name;
  return TABLE[key(name)] || name;
}
