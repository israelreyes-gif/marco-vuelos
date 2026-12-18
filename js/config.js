import { getPlaceId } from './settings/settings.js';
import { placeById } from './settings/places.js';

const place = placeById(getPlaceId());

export const CONFIG = {
  place: place.name,
  lat: place.lat,
  lon: place.lon,
  radiusNm: 20,
  pollMs: 10000,
  flightsBase: 'https://israelreyes-proxy.netlify.app/vuelos/api/v2',
  routesBase: 'https://api.adsbdb.com/v0/callsign',
  markers: place.markers
};
