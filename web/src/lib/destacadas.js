// Máquinas "Destacadas" de la portada, en orden: las 3 primeras salen a lo
// grande y las 4 siguientes en tarjeta. Es el único sitio que hay que tocar.
// Las grandes necesitan sección "Resumen", "Lo que me costó" y captura de la web.
export const DESTACADAS = [
  'reddish', 'union', 'zipping',
  'darktrust', 'streamio', 'certified', 'cascade',
];

// Captura del writeup para la tarjeta grande, si no vale la automática (la de la
// web o, si no hay, la primera). Nunca una en la que se vea una flag.
export const CAPTURA = { reddish: '15-www-dos-redes.png' };

// Encuadre de la captura en la tarjeta grande, si no vale el centrado: en una
// terminal hay que ver el principio de las líneas.
export const ENCUADRE = { reddish: 'left top' };
