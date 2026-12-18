import { getPlace } from './settings/settings.js';

const place = getPlace();

export const CONFIG = {
  place: place.name,
  lat: place.lat,
  lon: place.lon,
  radiusNm: 20,
  pollMs: 10000,
  flightsBase: 'https://israelreyes-proxy.netlify.app/vuelos/api/v2',
  routesBase: 'https://api.adsbdb.com/v0/callsign',
  markers: [] // aeropuertos cercanos; se rellenan al arrancar (js/logic/airports.js)
};
