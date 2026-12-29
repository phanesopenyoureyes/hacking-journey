// Pantalla del monitor de la escena 3D: una terminal dibujada en un canvas 2D.
// Guion (26 s, en bucle) con los pasos reales del writeup de Soccer: nmap ->
// feroxbuster -> reverse shell -> SSH -> root. A la derecha, el camino recorrido.
// Todo es función del tiempo, así que pausar o repetir no deja estados raros.

import { N, NARANJA, VERDE } from './colores.js';

export const DURACION = 26;

const W = 1600, H = 900;
const F = 54, LH = 74, X0 = 58, Y0 = 118;
const C = { fondo: N.noche, barra: N.barra, linea: N.linea, texto: '#eef0f2', tenue: N.textoTenue, acento: NARANJA, verde: VERDE, blanco: '#ffffff' };
const ROOT = 22.6;
// Tramos en los que alguien teclea: [inicio, segundos por letra, texto]
const TECLEOS = [
  [0.5, 0.075, 'nmap -sV soccer.htb'],
  [6.3, 0.055, 'feroxbuster -u soccer.htb'],
  [10.9, 0.08, 'nc -lvnp 4444'],
  [13.6, 0.1, 'whoami'],
  [15.9, 0.055, 'ssh player@soccer.htb'],
  [18.6, 0.08, 'doas dstat --pwn'],
  [21.3, 0.1, 'whoami'],
];
// Cada pantalla empieza limpia: [inicio, líneas]. Una línea es [segundo, prompt, nº de tecleo] o [segundo, texto, color]
const KALI = 'ph4n3s@kali:~$ ', PLAYER = 'player@soccer:~$ ';
const ESCENAS = [
  [0, [[0, KALI, 0], [2.6, 'PORT      STATE  SERVICE', 'tenue'], [3.0, '22/tcp    open   ssh', 'texto'], [3.4, '80/tcp    open   http', 'texto'], [3.8, '9091/tcp  open   xmltec-xmlmail?', 'blanco']]],
  [5.8, [[5.8, KALI, 1], [8.2, '/tiny', 'blanco'], [8.7, '/tiny/uploads', 'blanco'], [9.3, 'Tiny File Manager', 'tenue']]],
  [10.5, [[10.5, KALI, 2], [12.3, 'listening on [any] 4444 ...', 'tenue'], [12.9, 'connect from soccer.htb', 'texto'], [13.3, '$ ', 3], [14.5, 'www-data', 'verde']]],
  [15.5, [[15.5, KALI, 4], [17.4, 'player@soccer.htb: conectado', 'tenue'], [18.2, PLAYER, 5], [20.4, 'Module dstat_pwn loaded', 'tenue'], [21, '# ', 6], [22.2, 'root', 'verde']]],
];
const CAMINO = [[9.2, 'Web'], [14.6, 'www-data'], [17.6, 'player'], [ROOT, 'root']];

function escrito(i, t) {
  const [t0, dt, txt] = TECLEOS[i];
  return txt.slice(0, Math.max(0, Math.min(txt.length, Math.floor((t - t0) / dt))));
}

export class Pantalla {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = W; this.canvas.height = H;
    this.c = this.canvas.getContext('2d');
    this.dibujar(0);
  }

  // Letra que se está pulsando ahora (o -1): la usa el teclado 3D.
  tecla(t) {
    for (const [t0, dt, txt] of TECLEOS) {
      const n = (t - t0) / dt;
      if (n >= 0 && n < txt.length) return { n: Math.floor(n), fase: n % 1, letra: txt.charCodeAt(Math.floor(n)) };
    }
    return null;
  }

  dibujar(t) {
    const c = this.c;
    c.fillStyle = C.fondo; c.fillRect(0, 0, W, H);
    c.fillStyle = C.barra; c.fillRect(0, 0, W, 62);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(40 + i * 34, 31, 9, 0, 7); c.fill(); });
    c.textBaseline = 'middle';
    this.txt('ph4n3s@kali: ~', 160, 32, C.tenue, 28);
    const [, lineas] = ESCENAS.filter(([t0]) => t >= t0).pop();
    const visibles = lineas.filter(([t0]) => t >= t0), ultima = visibles.filter((l) => typeof l[2] === 'number').pop();
    visibles.forEach((l, i) => (typeof l[2] === 'number' ? this.linea(i, l[1], escrito(l[2], t), t, l === ultima) : this.txt(l[1], X0, Y0 + i * LH, C[l[2]], F, l[2] === 'verde' ? 500 : 400)));
    this.camino(t);
  }

  txt(s, x, y, color, px = F, peso = 400) {
    const c = this.c;
    c.font = `${peso} ${px}px "JetBrains Mono", ui-monospace, monospace`;
    c.fillStyle = color; c.fillText(s, x, y);
    return c.measureText(s).width;
  }

  linea(fila, pre, s, t, cursor) {
    const y = Y0 + fila * LH;
    let x = X0 + this.txt(pre, X0, y, pre === '# ' ? '#ff7b93' : C.verde);
    x += this.txt(s, x, y, C.blanco, F, 500);
    if (cursor && t % 1 < 0.6) { this.c.fillStyle = C.acento; this.c.fillRect(x + 6, y - 27, 25, 52); }
  }

  // Camino hasta root: cada acceso enciende el siguiente punto
  camino(t) {
    const c = this.c, x = 1200, y0 = 330, paso = 150;
    c.lineWidth = 8; c.lineCap = 'round';
    CAMINO.forEach(([t0, nombre], i) => {
      const y = y0 + i * paso, k = Math.min(1, Math.max(0, (t - t0) / 0.5)), pop = k > 0 && k < 1 ? 1 + Math.sin(k * Math.PI) * 0.45 : 1;
      if (i) { const s0 = CAMINO[i - 1][0], p = Math.min(1, Math.max(0, (t - s0) / (t0 - s0))); c.strokeStyle = C.linea; c.beginPath(); c.moveTo(x, y - paso + 40); c.lineTo(x, y - 40); c.stroke(); if (p > 0) { c.strokeStyle = C.verde; c.beginPath(); c.moveTo(x, y - paso + 40); c.lineTo(x, y - paso + 40 + (paso - 80) * p); c.stroke(); } }
      c.fillStyle = k > 0 ? C.verde : C.fondo; c.strokeStyle = k > 0 ? C.verde : C.linea; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 25 * pop, 0, 7); c.fill(); c.stroke();
      if (k > 0) { c.strokeStyle = C.fondo; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 11, y + 1); c.lineTo(x - 3, y + 10); c.lineTo(x + 12, y - 9); c.stroke(); }
      else if (i === CAMINO.filter(([q]) => t >= q).length) { c.fillStyle = C.acento; c.beginPath(); c.arc(x, y, 9 + Math.sin(t * 6) * 3, 0, 7); c.fill(); }
      this.txt(nombre, x + 62, y + 2, k > 0 ? C.blanco : C.tenue, i === 3 && k > 0 ? 62 : 46, 500);
    });
    if (t >= ROOT) { const e = (t - ROOT) % 1.1 / 1.1; c.strokeStyle = `rgba(47,230,160,${1 - e})`; c.lineWidth = 6; c.beginPath(); c.arc(x, y0 + 3 * paso, 28 + e * 60, 0, 7); c.stroke(); }
  }
}
