# marco-vuelos

Marco digital que muestra en un radar los aviones que pasan cerca de casa (centro: Rivas), con una ficha del avión más cercano. Pensado para una Raspberry Pi con pantalla, y probado primero como web en el iPhone.

## Qué hace (v0.3.0)

- Radar con los aviones reales en un radio de 20 millas náuticas (unos 37 km).
- Ficha del más cercano: indicativo, aerolínea, ruta, distancia al lugar configurado (Rivas), altitud, velocidad y modelo.
- Si aparece un avión raro (emergencia 7500/7600/7700 o militar), la ficha se queda con él hasta que sale del radar.
- Ocho siluetas según el tipo: jet grande, jet regional, pesado, turbohélice, avioneta, helicóptero, planeador y caza. Se eligen por la categoría del avión y por su código de modelo; sin dato sale jet grande. Un caza solo se reconoce por modelo conocido o por categoría de alto rendimiento si es militar.
- Brújula opcional (botón en la esquina del radar): el radar gira para que lo que tienes delante del móvil quede arriba, con N, E, S y O marcados. Todo sigue en su posición real; solo cambia qué dirección queda arriba. Al desactivarla vuelve a norte arriba. iOS pide un permiso con un toque al activarla. Sin sensor (por ejemplo en la Raspberry) el botón no sale y el radar queda con el norte arriba.
- El tamaño del avión depende de su altura: los que despegan crecen y los que aterrizan se hacen pequeños. Los aviones en tierra no se dibujan.
- Tras un fallo reintenta cada vez más tarde (4, 8, 16 y 30 s) y, en cuanto vuelve la red o se vuelve a abrir la app, consulta al instante.
- Si se pierde la conexión (comprobada con una petición real, porque el iPhone no siempre avisa), mantiene la última foto y sigue moviendo los aviones por su rumbo y velocidad.
- Si se agota el límite de peticiones, muestra un mensaje gracioso y reintenta cuando toca.

## Fuentes de datos (gratuitas)

- Posiciones: adsb.fi (`opendata.adsb.fi/api/v2`), a través del proxy propio en Netlify (ruta `/vuelos`), porque adsb.fi no permite CORS desde el navegador. Sin clave. Límite público de 1 petición por segundo; uso personal no comercial; pide atribución.
- Rutas: adsbdb (`api.adsbdb.com/v0/callsign`). Cada ruta se pide una vez y se guarda en el navegador (24 h si existe, 1 h si no). No todos los vuelos tienen ruta.

Se consulta cada 10 segundos.

## Estructura

| Fichero | Función |
| --- | --- |
| `index.html` | Página y cargador con control de versión |
| `version.json` | Versión y lista de módulos (control de caché) |
| `css/style.css` | Estilos |
| `js/main.js` | Orquesta consulta, dibujo y panel |
| `js/config.js` | Centro, radio, frecuencia y fuentes |
| `js/geo.js` | Proyección a km y avance por rumbo y velocidad |
| `js/api/flights.js` | Consulta de aviones y estados de error |
| `js/api/routes.js` | Consulta de rutas con caché |
| `js/api/probe.js` | Comprueba si hay internet de verdad |
| `js/model/aircraft.js` | Normaliza un avión y detecta si es raro |
| `js/model/store.js` | Guarda aviones, estelas y posiciones estimadas |
| `js/logic/pick.js` | Elige el avión que se muestra |
| `js/logic/kind.js` | Decide la silueta según categoría y modelo |
| `js/logic/retry.js` | Espera entre reintentos tras un fallo (4, 8, 16 y 30 s) |
| `js/radar/shapeDefs.js` | Dibujos de las 8 siluetas |
| `js/radar/shapes.js` | Dibuja la silueta que toca |
| `js/radar/draw.js` | Dibujo del radar (con giro según el rumbo) |
| `js/logic/compass.js` | Lee la brújula del móvil y suaviza el rumbo |
| `js/ui/compassButton.js` | Botón de brújula y su aviso |
| `js/ui/panel.js` | Ficha del avión |
| `js/ui/banner.js` | Banner de avisos |
| `js/ui/messages.js` | Textos de avisos |
| `js/ui/lock.js` | Bloquea scroll, zoom, pellizco y rebote |
| `js/pwa/register.js` | Registra el service worker |
| `sw.js` | Service worker: red primero y, sin red, última copia guardada |
| `manifest.json` e `icons/` | Datos e iconos para instalarla como app |

## Al cambiar código

1. Subir la `version` en `version.json` en cada cambio.
2. Si se añade un módulo nuevo en `js/`, añadirlo a la lista `modules` de `version.json`.
3. Actualizar este README.

`index.html`, `manifest.json` y `css/` quedan fuera del control de versión y pueden tardar unos 10 minutos en llegar al iPhone.

## Instalar en el iPhone

Abrir la dirección en Safari, pulsar Compartir y elegir "Añadir a pantalla de inicio". Se abre a pantalla completa y, sin conexión, arranca con la última copia guardada de la app (los aviones necesitan conexión).

El service worker pide siempre la versión nueva a la red y solo usa la copia guardada si no hay conexión, así que el sistema de `version.json` sigue valiendo igual.

## Publicación

GitHub Pages desde la rama `main`, carpeta raíz: https://israelreyes-gif.github.io/marco-vuelos/

## Pendiente

Pantalla táctil con ajustes (unidades, lugar, colores, orientación fija del radar para la pantalla de la Raspberry), seguimiento de un vuelo con avisos de voz, calendario.
