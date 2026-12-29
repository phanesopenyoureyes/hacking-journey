// Colores de las escenas 3D. El naranja, el ámbar y el verde salen de las
// variables de global.css; aquí solo se definen los neutros de las maquetas.
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

export const NARANJA = css('--naranja'), AMBAR = css('--ambar'), VERDE = css('--verde-vivo');

export const N = {
  crema: '#ffd9b3', papel: '#f6f4f1', tinta: '#1c1612', noche: '#111011', barra: '#2c2926', linea: '#4a433d',
  textoClaro: '#ece6df', textoTenue: '#aca49b', renglon: '#a2978b', renglonClaro: '#e6e0d8',
  // Materiales, en pares para tema oscuro y claro
  sueloOscuro: '#1c1b1a', sueloClaro: '#e4e1dc', ladoOscuro: '#0e0d0d', ladoClaro: '#b5aea5',
  rejillaOscuro: '#6b5f55', rejillaClaro: '#a39a8f', forjaOscuro: '#2a2623', forjaClaro: '#5a5149',
  pisoOscuro: '#3b3632', pisoClaro: '#efebe6', rocaOscuro: '#4a433d', rocaClaro: '#9a9086',
  ledOscuro: '#62574d', ledClaro: '#c4b8ab', ladrillo: '#7b6f64', peldano: '#cfc3b5',
  contraluz: '#ffe6d0', rebote: '#262321',
};

// Mismo color con transparencia, para los degradados de los lienzos 2D
export const alfa = (hex, a) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')},${a})`;
