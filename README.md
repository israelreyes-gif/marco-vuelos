# marco-vuelos

Marco digital que muestra en un radar los aviones que pasan cerca de casa (centro: Rivas), con una ficha del avión más cercano. Pensado para una Raspberry Pi con pantalla, y probado primero como web en el iPhone.

## Qué hace (v1.0.1)

- Radar con los aviones reales en un radio de 20 millas náuticas (unos 37 km).
- Seguimiento de un vuelo: se toca un avión en el radar (queda seleccionado) y en la ficha, arriba a la derecha, aparece «Seguir este vuelo» (también vale para el más cercano). Al seguir, el avión queda en el centro y el radar se mueve con él, con el resto de vuelos alrededor. Se dibuja la ruta con una línea, el origen (cuadrado hueco) y el destino (cuadrado verde), cada uno con su nombre y su distancia, y tu lugar si cae dentro. El zoom es automático: el alcance sigue a la menor distancia entre origen y destino (mínimo el alcance normal, máximo unos 460 km, lo que cubre la fuente), así que cerca de un aeropuerto se acerca y a mitad de ruta se aleja; pasada la mitad, el origen sale del radar y se dibuja en el borde. La ficha muestra la fase (en tierra, rodando, despegando, subiendo, crucero, descendiendo, aterrizando) en la etiqueta, la distancia a tu lugar con la dirección (N, NE, E…) cuando está fuera de tu radar, y la distancia al destino. Si deja de recibirse el avión, se queda su última posición con «sin señal». «Dejar de seguir» vuelve al modo normal. En este modo no se dibujan los aeropuertos genéricos (solo origen y destino) y los toques en el radar se ignoran. Mientras se sigue, cada consulta pide la zona alrededor del avión (hasta 120 millas náuticas, según el zoom: pedir más trae cientos de aviones lejanos y gasta datos) y, si no sale ahí, una búsqueda directa por su código.
- Buscar un vuelo por su número: botón «Buscar vuelo» en el pie de la ficha. Se escribe el número del billete o de las pantallas del aeropuerto (IB3166, VY1234…; vale con espacios o minúsculas) o el indicativo de radio (IBE3166). La app lo traduce al indicativo con adsbdb, lo busca en el aire con adsb.fi (`/callsign/`) y empieza a seguirlo aunque esté lejos de tu radar. Si no está en el aire (aún no ha despegado o ya aterrizó) lo dice, con su ruta si la conoce. Solo se ven los vuelos que están en el aire con señal ADS-B.
- Avisos de voz (Ajustes › Avisos de voz: Completos por defecto, Básicos o No): al seguir un vuelo, una voz en español dice «Vamos a despegar de (ciudad)» al pasar a la fase de despegue y «Vamos a tomar tierra en (ciudad)» al pasar a la de aterrizaje, una vez cada una por vuelo (Básicos y Completos). Completos añade: «Nos aproximamos al aeropuerto de (ciudad). Faltan unos N km» al quedar 100 km o menos al destino (si faltan más de 30), «Hemos alcanzado la altitud de crucero», «Llevamos recorrida la mitad del viaje» (rutas de más de 400 km) y «Sobrevolamos / Pasamos cerca de (ciudad)» con las ciudades de más de 100.000 habitantes y capitales de `data/places.json` (se dice al pasar el punto más cercano, si ese punto está a menos de 12 km es «sobrevolamos»; se miran las que están a menos de 35 km y con el avión a más de 3.000 pies). Estos comentarios del viaje dejan al menos 2 minutos y medio de silencio entre ellos, y cada ciudad se dice solo una vez por vuelo. Las distancias y alturas se dicen en las unidades elegidas. El ajuste antiguo «Sí» equivale a Completos. Usa la voz del propio navegador (`speechSynthesis`), sin servicios externos. iOS solo deja hablar tras un toque, por eso se «desbloquea» al pulsar «Seguir este vuelo». Si el dispositivo no tiene voz, no suena nada. En la Raspberry hay que comprobar que su navegador trae una voz en español.
- Ficha del más cercano (foto a la izquierda y texto a su derecha; datos en dos columnas con la etiqueta encima del valor; «Buscar vuelo» a todo el ancho y debajo, centrado, «Datos de hace N s · versión»): indicativo, aerolínea, ruta, distancia al lugar configurado, altitud, velocidad, tipo de aeronave (avión a reacción, avión regional, avión pesado, avión turbohélice, avioneta, helicóptero, planeador o caza; sale de la misma lógica que la silueta, `js/logic/kind.js`) y modelo.
- Foto en la ficha: a la izquierda del indicativo, la aerolínea y la ruta, la foto real del avión que se muestra (el más cercano, el seleccionado o el que se sigue), de Planespotters, con «Foto: nombre del fotógrafo» sobre la propia foto y enlazada a su página. Se pide una vez por avión y se recuerda 24 h solo en memoria (las imágenes no se guardan); si no hay foto o falla la red, el hueco no se muestra. Es la foto de ese avión concreto, no siempre con su pintura actual (`js/ui/panelPhoto.js`).
- En vertical el radar y la ficha tienen el mismo ancho, y la ficha lleva los espacios ajustados (foto de 124 px) para que quepa entera sin desplazarse en los móviles grandes (iPhone Pro Max); en una pantalla más baja la ficha se desplaza.
- Si aparece un avión raro (emergencia 7500/7600/7700 o militar), la ficha se queda con él hasta que sale del radar.
- Modo reposo: tras 2 minutos sin aviones en el radar (también sin la ISS), o con un doble toque en el radar o en la ficha (fuera de los botones y enlaces), sale una pantalla casi negra con la hora y la fecha grandes, un haz de radar muy tenue que gira (cada 8 s) y «Cielo despejado · lugar». De noche (según el sol del lugar) el haz se quita y los colores se apagan más; la hora se mueve unos píxeles cada minuto. En reposo no se dibuja el radar. Sale con un toque en la pantalla o cuando aparece un avión que no estaba al entrar; no entra con los ajustes abiertos ni siguiendo un vuelo. Estado en `js/logic/restMode.js`, pantalla en `js/ui/restScreen.js`, gesto en `js/ui/doubleTap.js`.
- Seguridad: los datos de fuera se validan antes de usarse. Un aviso con datos de tipo equivocado se descarta sin afectar a los demás (`js/model/aircraft.js`, `js/model/store.js`), y la foto y su enlace solo se aceptan si son https de Planespotters (`js/logic/safeUrl.js`), también lo ya guardado en el dispositivo.
- Seguridad del repositorio: el flujo de comprobación (`.github/workflows/check.yml`) solo tiene permiso de lectura y Dependabot (`.github/dependabot.yml`) propone cada semana las versiones nuevas de sus acciones. El lugar guardado en el dispositivo se valida (nombre y rango de latitud y longitud) en `js/settings/settings.js`.
- ISS: cada 5 s se consulta su posición (wheretheiss.at, gratis, sin clave) y, con las dos últimas, se calcula su rumbo y su velocidad sobre el suelo para moverla entre consultas (cruza el radar en unos segundos). Cuando pasa por el radar se dibuja como un satélite en turquesa, la ficha dice «Especial: ISS» (sin foto, ruta, «Seguir este vuelo» ni «Buscar vuelo») y va por delante de cualquier otro avión, también de un raro. No se anota en la colección ni dice cuánto falta para su próximo paso.
- Aviones especiales (A380, Beluga, BelugaXL, An-124, An-225, Dreamlifter, Concorde y 747): en la colección su ficha, una vez vista, lleva borde morado y «Especial ·»; en el radar se pintan en morado, la ficha muestra «Especial: modelo» y tienen prioridad sobre el más cercano, pero no sobre un raro. La lista está en `js/logic/special.js` (por código OACI del tipo).
- Ocho siluetas según el tipo: jet grande, jet regional, pesado, turbohélice, avioneta, helicóptero, planeador y caza. Se eligen por la categoría del avión y por su código de modelo; sin dato sale jet grande. Un caza solo se reconoce por modelo conocido o por categoría de alto rendimiento si es militar.
- Lugar: buscador con las ciudades de más de 50.000 habitantes, las capitales y todos los países del mundo (datos de GeoNames), o elección por país y ciudad con desplegables, sin teclado (pensado para la pantalla táctil de la Raspberry). Al elegir un país el radar se centra en su capital (o ciudad principal). Cambiarlo recarga la app. Los datos están en `data/places.json` y se cargan solo al abrir el selector. Ojo: la cobertura ADS-B es menor en algunas zonas (partes de África y Asia), donde el radar puede salir vacío.
- Color de los aviones: Auto (blanco en oscuro y azul oscuro en claro), verde, turquesa, morado, rosa o lima, cada uno con su versión para fondo oscuro y para fondo claro. Solo cambia a los aviones normales: el avión de la ficha (azul) y los raros (ámbar) siguen igual para que se distingan.
- Unidades: se eligen por separado en Ajustes. Distancia en km, millas (mi) o millas náuticas (NM); altitud en pies (ft) o metros (m); velocidad en nudos (kt), km/h o mph. Afecta al panel y al radar: el texto de la esquina inferior izquierda indica el alcance (círculo exterior) en la unidad elegida y los círculos intermedios se ponen en números redondos de esa unidad (10 y 20 km o millas, 5 y 10 NM). Por defecto: km, ft y kt. Los datos llegan en nudos, pies y km y solo se convierten al mostrarlos (`js/logic/units.js`).
- Aeropuertos: el radar dibuja todos los aeropuertos que caen dentro de su alcance, en cualquier lugar del mundo y sin trato especial para ninguno (grandes con el cuadrado mayor, pequeños con el menor; sin helipuertos ni cerrados). Cada nombre se escribe a la derecha del cuadrado (o a la izquierda si no cabe) y se omite si se saldría del radar o pisaría a otro, a la etiqueta del lugar o a la de «20 km». Datos de OurAirports (dominio público) repartidos en casillas de 5 x 5 grados en `data/airports/`; solo se descargan las casillas que toca el radar.
- Modo de pantalla: oscuro, claro o dinámico. El dinámico es claro entre el amanecer y el atardecer del lugar elegido y oscuro el resto; se calcula con las coordenadas del lugar, sin red ni ubicación del dispositivo, y se reevalúa cada minuto. En modo claro, en el iPhone queda una franja oscura bajo la barra de estado para que se lea la hora.
- Ajustes (engranaje en la esquina superior derecha del radar) se abren en una pantalla completa propia, no en una ventana emergente, y se recorren paso a paso con «Siguiente» y «Atrás» (el último paso es «Guardar»; «‹ Volver» arriba descarta los cambios). La primera vez que se abre la app en un dispositivo sale el mismo asistente con una bienvenida delante y sin poder salir hasta «Finalizar» (antes se ve la pantalla de carga: un radar que gira con el nombre de la app) (se recuerda con `onboarded` en los ajustes); el botón o gesto «atrás» del navegador también la cierra. Al final está «Ayuda, privacidad y créditos», otra pantalla con tres secciones plegables (`js/ui/aboutText.js`). Dentro de Ajustes: orientación de la ventana, es decir, hacia dónde miras al asomarte. Esa dirección queda arriba en el radar, con N, E, S y O marcados, y todo sigue en su posición real. Se elige entre 8 direcciones o en grados. Se elige siempre a mano (sin brújula, igual en el móvil que en la Raspberry). Se guarda en cada dispositivo. Sin ajustar, el norte queda arriba.
- El tamaño del avión depende de su altura: los que despegan crecen y los que aterrizan se hacen pequeños. Los aviones en tierra no se dibujan.
- Tras un fallo reintenta cada vez más tarde (4, 8, 16 y 30 s) y, en cuanto vuelve la red o se vuelve a abrir la app, consulta al instante.
- Si se pierde la conexión (comprobada con una petición real, porque el iPhone no siempre avisa), mantiene la última foto y sigue moviendo los aviones por su rumbo y velocidad.
- Todas las peticiones a la fuente van separadas al menos 1,1 s (su límite es 1 por segundo); si aun así responde con límite y no indica cuánto esperar, reintenta a los 15 s.
- Si se agota el límite de peticiones, muestra un mensaje gracioso y reintenta cuando toca (el proxy pasa el `Retry-After` de la fuente; la espera máxima es de 5 minutos).
- Sin red, los aviones se quedan donde les toca a los 3 minutos (no desaparecen) hasta que vuelve la conexión. Si un avión no manda rumbo no se adivina hacia dónde va: se queda quieto. El radar se redibuja unas 15 veces por segundo (basta para aviones y gasta menos batería o menos CPU en la Raspberry).
- Accesibilidad: las ventanas se anuncian como ventanas, se cierran con Escape (y los de buscar vuelo y lugar también tocando fuera), el foco no se sale de ellas y vuelve al cerrar; los botones de opción dicen cuál está elegido (`aria-pressed`); los campos tienen nombre; el radar tiene descripción para el lector de pantalla; botones táctiles de 44 px; colores con contraste de al menos 4,5:1 en texto (en modo claro y oscuro); márgenes de seguridad también a los lados en horizontal (y en horizontal el margen de arriba y el de abajo son iguales, para que el radar quede centrado; en vertical, el espacio sobrante se reparte arriba y abajo, contando desde debajo de la barra de estado hasta el borde de la pantalla); la ficha puede desplazarse si no cabe. El zoom sigue bloqueado a propósito.
- Colección (botón de cuadrícula a la izquierda del engranaje): cada modelo de avión (código OACI del tipo) y cada aerolínea (las 3 primeras letras del indicativo, IBE123 = Iberia) que pasa por el radar se apunta en el dispositivo (`mv_collection_v1`) con las veces vistas, la primera y la última vez. Un avión cuenta una vez por visita (si desaparece 30 minutos y vuelve, cuenta otra). Solo se anota con el radar en modo normal (no al seguir un vuelo, que cambia el centro). Dos pestañas, Aviones (cuadrícula) y Aerolíneas (lista), con lo visto en las últimas 24 horas arriba (el más reciente primero, con una banda «Reciente» sobre la foto), después el resto de lo descubierto por orden alfabético y al final los «por descubrir», también alfabéticos, de un catálogo de los más comunes (`js/collection/models.js` y `airlines.js`; los que no están en el catálogo se apuntan igual). Los raros (militares) salen resaltados. La primera vez que se ve un modelo o una aerolínea sale arriba «¡Nuevo en tu colección!» (de uno en uno, como mucho 3 en cola; no sale con una pantalla abierta). Las aerolíneas fuera del catálogo toman su nombre de la ruta de adsbdb cuando se consulta. Fotos reales de Planespotters (`api.planespotters.net/pub/photos/hex/{hex}`), de uno en uno al abrir la colección: se muestra la foto del primer avión que se vio de ese modelo o aerolínea, con el nombre del fotógrafo a la vista y enlazada a su página, tal como pide su API; las imágenes no se guardan en el dispositivo y la respuesta se guarda 24 h como máximo. Sin foto o sin internet sale la silueta. En la Raspberry funciona igual con internet.
- Récords (tercera pestaña de la colección, `mv_records_v1`): el avión más alto, más rápido, más cercano y más bajo que ha pasado por el radar (con modelo, indicativo y fecha, en las unidades elegidas en Ajustes), el día más movido, los aviones contados hoy, en 7 y en 30 días, un gráfico de las horas con más tráfico y los tres modelos y aerolíneas más vistos. Empieza a contar desde que se instala esta versión, no incluye lo anterior; se ignoran datos absurdos (más de 60.000 ft o 1.300 kt); se guardan los últimos 62 días. No incluye porcentaje de aterrizajes y despegues porque no se sabe con fiabilidad sin la ruta.
- Los avisos (sin conexión, límite…) salen dentro de la ficha, encima del pie, y ya no tapan el botón «Buscar vuelo».
- Pensado para estar siempre encendido: si el dibujo falla sin parar durante un minuto la app se recarga sola (como mucho una vez cada 5 minutos) y un fallo inesperado en una consulta ya no la deja parada. Cada 30 minutos mira si hay versión nueva y se recarga si no se está siguiendo un vuelo ni hay una ventana abierta.
- Si la consulta de la ruta de un vuelo falla por la red (o tarda más de 8 s) no se guarda como «sin ruta»: se repite al minuto.

## Privacidad y seguridad

- Sin cuentas ni claves. Los ajustes y la caché de rutas se guardan solo en el navegador del propio aparato (la caché de rutas se limpia sola: caduca y no pasa de 400 entradas).
- Qué sale del aparato: el código de identificación de un avión a Planespotters (solo para su foto en la colección), las coordenadas del lugar elegido y el radio (al proxy de Netlify, que las reenvía a adsb.fi), el indicativo de cada vuelo mostrado (a adsbdb) y una petición vacía a `gstatic.com` para comprobar si hay internet. No se envía nada más ni se usan cookies ni analítica.
- La página lleva una política de contenido (`Content-Security-Policy` en `index.html`) que solo permite hablar con esos servidores (y cargar imágenes de Planespotters) y con ella misma, y no envía la dirección de origen (`referrer`). Si algún día se cambia el proxy o se añade otro servicio, hay que actualizar esa línea.
- Todo lo que viene de fuera (nombres de ciudades, rutas, indicativos) se escribe en pantalla como texto, nunca como código, y lo que se teclea se limpia (solo letras y cifras) antes de usarlo en una dirección.
- El proxy de Netlify (repo `api-proxy`, ruta `/vuelos`) solo acepta GET y solo tres consultas (zona, `hex` e indicativo), no reenvía cabeceras del navegador ni parámetros y guarda cada respuesta 8 s. Solo responde si la consulta trae la cabecera `Origin` de esta web (un navegador la manda siempre; no es una clave, quien la falsee pasa, pero corta el uso casual). Además frena a quien pida demasiado: máximo 60 consultas por minuto y por IP (aproximado, cada instancia del edge cuenta por su lado) y unas pocas distintas de golpe hacia adsb.fi, que solo admite 1 por segundo; el radio máximo es de 250 millas náuticas, las coordenadas se redondean a 2 decimales (así zonas casi iguales comparten consulta y caché) y las respuestas llevan `X-Content-Type-Options: nosniff`. Cuando frena, contesta 429 con `Retry-After` y la app lo trata como el límite de siempre.
- Se bloquea el zoom a propósito (pensado para una pantalla fija); a cambio, quien necesite letra grande no puede ampliar.

## Fuentes de datos (gratuitas)

- Posiciones: adsb.fi (`opendata.adsb.fi/api/v2`), a través del proxy propio en Netlify (ruta `/vuelos`), porque adsb.fi no permite CORS desde el navegador. Sin clave. Límite público de 1 petición por segundo; uso personal no comercial; pide atribución.
- Rutas: adsbdb (`api.adsbdb.com/v0/callsign`); los nombres de ciudad vienen en inglés y se pasan al español con una tabla (`js/logic/cityNames.js`, las que no están se dejan como llegan; se puede ampliar). Cada ruta se pide una vez y se guarda en el navegador (24 h si existe, 1 h si no). No todos los vuelos tienen ruta.

- Fotos: Planespotters (`api.planespotters.net`), gratis y sin clave; uso razonable, con crédito del fotógrafo y sin guardar las imágenes.

Se consulta cada 10 segundos. La ruta incluye las coordenadas de origen y destino (caché `mv_routes_v3`).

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
| `js/model/store.js` | Guarda aviones (lat/lon), estelas y posiciones estimadas respecto a un centro que puede moverse |
| `js/logic/geodesy.js` | Distancia, rumbo y nombre de la dirección entre dos puntos |
| `js/logic/phase.js` | Fase del vuelo (despegando, crucero, aterrizando…) |
| `js/logic/autoZoom.js` | Alcance automático del seguimiento y suavizado |
| `js/logic/followView.js` | Estado del seguimiento: centro, alcance, origen, destino y fase |
| `js/api/follow.js` | Consulta del seguimiento (zona alrededor del avión + búsqueda por código) |
| `js/radar/drawFollow.js` | Capa del seguimiento: línea de ruta, origen, destino y tu lugar |
| `js/ui/tapSelect.js` | Toque en el radar: elige el avión más cercano al dedo |
| `js/logic/voice.js` | Voz del navegador y ajuste de avisos |
| `js/logic/announcer.js` | Decide cuándo avisar y qué decir (despegue, aterrizaje, aproximación, crucero, mitad, ciudades) |
| `js/logic/cityNear.js` | Ciudad grande más cercana a un punto |
| `js/logic/spoken.js` | Distancias y alturas escritas para la voz, en las unidades elegidas |
| `js/ui/followButton.js` | Botón «Seguir este vuelo» / «Dejar de seguir» |
| `js/ui/flightSearch.js` | Ventana «Buscar vuelo»: escribir el número y empezar a seguirlo |
| `js/logic/cityNames.js` | Tabla de nombres de ciudades en español (Londres, Lisboa, Viena…) para las rutas |
| `js/api/findFlight.js` | Del número de vuelo al avión que está en el aire |
| `js/logic/pick.js` | Elige el avión que se muestra (raro, luego especial, luego el más cercano) |
| `js/logic/restMode.js` | Estado del modo reposo (cuándo entra y sale) |
| `js/ui/restScreen.js` | Pantalla de reposo: hora, fecha y haz |
| `js/ui/doubleTap.js` | Detecta el doble toque en el radar y en la ficha |
| `js/api/iss.js` | Consulta la posición de la ISS |
| `js/logic/issTrack.js` | Rumbo, velocidad y posición estimada de la ISS |
| `js/logic/safeUrl.js` | Valida la foto y su enlace: solo https de Planespotters |
| `js/logic/special.js` | Lista de modelos especiales (A380, Beluga, 747...) |
| `js/logic/kind.js` | Decide la silueta según categoría y modelo |
| `js/ui/dialog.js` | Ventanas: anuncio al lector de pantalla, Escape, foco dentro y devolución del foco |
| `js/logic/watchdog.js` | Vigilante: recarga la app si el dibujo falla sin parar |
| `js/logic/updater.js` | Cada 30 min mira si hay versión nueva y recarga |
| `js/logic/retry.js` | Espera entre reintentos tras un fallo (4, 8, 16 y 30 s) |
| `js/radar/shapeDefs.js` | Dibujos de las 8 siluetas |
| `js/radar/shapes.js` | Dibuja la silueta que toca |
| `js/radar/draw.js` | Dibujo del radar (con giro según el rumbo) |
| `js/settings/settings.js` | Guarda y lee los ajustes del dispositivo |
| `js/settings/places.js` | Lugares antiguos (Rivas, Barcelona, Londres) solo para convertir ajustes guardados con id |
| `js/logic/sun.js` | Altura del sol: día o noche según coordenadas y hora |
| `js/ui/theme.js` | Aplica modo oscuro, claro o dinámico |
| `js/radar/palette.js` | Colores del radar en cada modo |
| `data/places.json` | Países y ciudades (GeoNames, CC BY 4.0), generado a partir de `all-the-cities` |
| `data/airports/*.json` | Aeropuertos por casillas de 5 grados (OurAirports), generados con un script a partir de `airports.csv` |
| `js/radar/planeColors.js` | Colores elegibles para los aviones normales |
| `js/logic/units.js` | Unidades de medida: conversión, formato y círculos del radar |
| `js/logic/airports.js` | Carga de los aeropuertos cercanos al lugar elegido |
| `js/logic/placeSearch.js` | Búsqueda sin acentos y listados por país |
| `js/ui/placePicker.js` | Ventana de elección de lugar (buscador y desplegables) |
| `js/ui/placeField.js` | Campo «Lugar» de los ajustes |
| `js/ui/chipField.js` | Campo de botones (lugar, modo de pantalla) |
| `js/ui/settingsButton.js` | Botón de ajustes |
| `js/ui/settingsPanel.js` | Ajustes desde el engranaje: abre el asistente sin la bienvenida |
| `js/ui/wizard.js` | Asistente «Siguiente, siguiente…»: la primera vez (con bienvenida, sin poder salir) y desde el engranaje |
| `js/ui/splash.js` | Quita la pantalla de carga (radar girando, definida en `index.html`) cuando la app está lista |
| `js/ui/wizardSteps.js` | Contenido de cada paso del asistente |
| `js/ui/wizardSave.js` | Guarda lo elegido en el asistente y avisa a la app |
| `js/logic/wizardPlan.js` | Lista de pasos y nombres de los botones |
| `js/ui/page.js` | Pantalla completa con cabecera «‹ Volver», cuerpo con scroll y pie; usa el historial para que «atrás» la cierre |
| `js/ui/aboutSections.js` | Lista plegable de Ayuda, Privacidad y Créditos (en «Acerca de» y dentro del último paso del asistente) |
| `js/collection/airlines.js` | Aerolíneas conocidas por su código de 3 letras y cómo sacarlo del indicativo del vuelo |
| `js/collection/models.js` | Modelos de avión habituales con su nombre (los «por descubrir» de la colección) |
| `js/collection/store.js` | Guarda en el dispositivo la colección: modelos y aerolíneas vistos, veces y fechas |
| `js/collection/sightings.js` | Anota en la colección los aviones que hay en el radar y avisa de las novedades |
| `js/collection/records.js` | Récords del radar (más alto, rápido, cercano y bajo) y aviones por día y por hora, guardados en el dispositivo |
| `js/collection/photos.js` | Fotos reales de Planespotters (con crédito, sin guardar la imagen, respuesta 24 h) |
| `js/ui/collectionCards.js` | Fichas de la colección: modelos en cuadrícula y aerolíneas en filas |
| `js/ui/collectionPage.js` | Pantalla «Colección» con las pestañas Aviones y Aerolíneas |
| `js/ui/recordsView.js` | Pestaña «Récords» de la colección: récords en tarjetas, aviones de hoy, 7 y 30 días, horas con más tráfico y los más vistos |
| `js/ui/collectionButton.js` | Botón de la colección, a la izquierda del engranaje |
| `js/ui/panelPhoto.js` | Foto del avión de la ficha (Planespotters), a la derecha del indicativo |
| `js/ui/toast.js` | Avisos cortos sobre el radar («¡Nuevo en tu colección!») |
| `js/ui/aboutArt.js` | Ilustraciones SVG de la ayuda, hechas con las siluetas del radar y los colores de la app |
| `js/ui/aboutText.js` | Textos de ayuda, privacidad y créditos (se editan aquí) |
| `js/ui/orientationField.js` | Campo de orientación de la ventana |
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
3. Actualizar este README (la versión de arriba y la tabla de archivos).
4. Antes de subir: `node scripts/check.mjs` (módulos, README y sintaxis) y `node --test "tests/*.test.js"` (pruebas). GitHub los pasa solos en cada subida (`.github/workflows/check.yml`).

`tests/` tiene pruebas de la fase del vuelo, el zoom, las unidades, la búsqueda de vuelos, el almacén de aviones, el vigilante y los reintentos de ruta. El proxy tiene las suyas en su repositorio (`api-proxy/tests`).

`index.html`, `manifest.json` y `css/` quedan fuera del control de versión y pueden tardar unos 10 minutos en llegar al iPhone.

## Instalar en el iPhone

Abrir la dirección en Safari, pulsar Compartir y elegir "Añadir a pantalla de inicio". Se abre a pantalla completa y, sin conexión, arranca con la última copia guardada de la app (los aviones necesitan conexión).

El service worker pide siempre la versión nueva a la red y solo usa la copia guardada si no hay conexión, así que el sistema de `version.json` sigue valiendo igual.

## Publicación

GitHub Pages desde la rama `main`, carpeta raíz: https://israelreyes-gif.github.io/marco-vuelos/

## Pendiente

Calendario.

## Créditos

Datos de ciudades y países: [GeoNames](https://www.geonames.org/), licencia CC BY 4.0.
Fotos de aviones: [Planespotters.net](https://www.planespotters.net/), de sus autores.
Datos de aeropuertos: [OurAirports](https://ourairports.com/data/), dominio público.
