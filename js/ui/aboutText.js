// Textos de «Acerca de y ayuda». Cada sección es un título y una lista de párrafos; se editan aquí sin tocar la lógica.
// Un elemento {art: 'nombre'} pone en ese sitio la ilustración con ese nombre (están en aboutArt.js).
export const ABOUT_SECTIONS = [
  {
    title: 'Ayuda',
    paras: [
      { art: 'radar' },
      'El radar muestra los aviones que hay ahora mismo alrededor del lugar que has elegido. El círculo exterior marca el alcance; el texto de la esquina dice cuántos kilómetros (o millas) son.',
      { art: 'cercano' },
      '«Más cercano» es el avión que ahora tienes más cerca y es el que sale en la ficha. «Raro» es un avión militar o de emergencia: se queda en la ficha hasta que sale del radar.',
      'Reposo: con 2 minutos sin aviones, o con un doble toque en el radar, la pantalla pasa a una hora grande y tranquila. Un toque en la pantalla vuelve al radar, y vuelve solo cuando aparece un avión nuevo.',
      { art: 'fases' },
      'Los aviones que se acercan a un aeropuerto se van encogiendo y los que acaban de despegar van creciendo. El tamaño depende de la altitud.',
      { art: 'aeropuertos' },
      'Los cuadrados del radar son aeropuertos. Cuanto más grande el cuadrado, más grande el aeropuerto, y su nombre sale al lado.',
      'Toca un avión del radar para ver sus datos. «Seguir este vuelo» amplía el radar para ver toda su ruta y, si quieres, avisa por voz de despegue, aterrizaje y ciudades que sobrevuela.',
      { art: 'seguir' },
      '«Buscar vuelo» sirve para escribir el número del billete o de las pantallas del aeropuerto (por ejemplo IB3166) y localizar ese avión, esté donde esté.',
      'Si no sale ningún avión, puede que no haya ninguno por la zona o que no haya conexión. Si la fuente de datos limita las peticiones, la app avisa y vuelve sola en cuanto puede.',
      { art: 'sinConexion' },
      'Si te quedas sin conexión, los aviones se quedan quietos con los últimos datos y todo se retoma solo al volver.'
    ]
  },
  {
    title: 'Privacidad',
    paras: [
      { art: 'privacidad' },
      'La app no tiene cuentas, no usa cookies y no lleva analítica ni publicidad.',
      'Tus ajustes y las rutas ya consultadas se guardan solo en este dispositivo.',
      'Para ver los aviones se envían las coordenadas del lugar que has elegido y el alcance a un servidor intermedio propio, que las reenvía a adsb.fi. No se envía tu ubicación real: la app no la usa.',
      'Para saber de dónde a dónde vuela un avión se envía su indicativo (por ejemplo IBE3166) a adsbdb.',
      'Para enseñar la foto de un avión en la colección se envía su código de identificación (no tu lugar) a Planespotters.',
      'La colección y los récords se guardan solo en este dispositivo.',
      'Para comprobar si hay internet se hace una petición vacía a gstatic.com.',
      'No se envía nada más. El buscador de ciudades y aeropuertos funciona con datos que ya van dentro de la app y la voz es la del propio dispositivo.'
    ]
  },
  {
    title: 'Créditos',
    paras: [
      'Posiciones de los aviones: adsb.fi, datos abiertos de uso personal y no comercial.',
      'Rutas de los vuelos: adsbdb.',
      'Aeropuertos: OurAirports, dominio público.',
      'Fotos de la colección: Planespotters.net, de sus autores.',
      'Ciudades y países: GeoNames, licencia CC BY 4.0.',
      'Hecho a mano, pensado para acabar en un marco con una Raspberry Pi.'
    ]
  }
];
