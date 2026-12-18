// Lugares disponibles: centro del radar, aeropuerto de referencia y coordenadas.
export const PLACES = [
  {
    id: 'rivas', name: 'Rivas', lat: 40.33, lon: -3.52,
    markers: [{ name: 'Barajas', lat: 40.472, lon: -3.563 }]
  },
  {
    id: 'barcelona', name: 'Barcelona', lat: 41.3874, lon: 2.1686,
    markers: [{ name: 'El Prat', lat: 41.2971, lon: 2.0785 }]
  },
  {
    id: 'londres', name: 'Londres', lat: 51.5074, lon: -0.1278,
    markers: [{ name: 'Heathrow', lat: 51.47, lon: -0.4543 }]
  }
];

export function placeById(id) {
  return PLACES.find(p => p.id === id) || PLACES[0];
}
