// Lugares predefinidos (solo para convertir los ajustes antiguos que guardaban un id).
export const PLACES = [
  {
    id: 'rivas', name: 'Rivas', sub: 'España', lat: 40.33, lon: -3.52
  },
  {
    id: 'barcelona', name: 'Barcelona', sub: 'España', lat: 41.3874, lon: 2.1686
  },
  {
    id: 'londres', name: 'Londres', sub: 'Reino Unido', lat: 51.5074, lon: -0.1278
  }
];

export function placeById(id) {
  return PLACES.find(p => p.id === id) || PLACES[0];
}
