// Lugares disponibles: centro del radar, aeropuerto de referencia y coordenadas.
export const PLACES = [
  {
    id: 'rivas', name: 'Rivas', sub: 'España', lat: 40.33, lon: -3.52,
    markers: [{ name: 'Barajas', lat: 40.472, lon: -3.563 }]
  },
  {
    id: 'barcelona', name: 'Barcelona', sub: 'España', lat: 41.3874, lon: 2.1686,
    markers: [{ name: 'El Prat', lat: 41.2971, lon: 2.0785 }]
  },
  {
    id: 'londres', name: 'Londres', sub: 'Reino Unido', lat: 51.5074, lon: -0.1278,
    markers: [{ name: 'Heathrow', lat: 51.47, lon: -0.4543 }]
  }
];

export function placeById(id) {
  return PLACES.find(p => p.id === id) || PLACES[0];
}

// Lugar destacado (con aeropuerto de referencia) a menos de 15 km de unas coordenadas.
export function builtinNear(lat, lon) {
  return PLACES.find(p => {
    const dx = (p.lon - lon) * Math.cos(lat * Math.PI / 180) * 111.32;
    const dy = (p.lat - lat) * 110.57;
    return Math.hypot(dx, dy) < 15;
  });
}
