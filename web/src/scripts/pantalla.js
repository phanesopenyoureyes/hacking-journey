// Pantalla del monitor de la escena 3D: una terminal dibujada en un canvas 2D.
// Guion (26 s, en bucle): nmap a soccer.htb -> se abre Claude Code -> documenta
// la máquina a partir de las notas -> writeup listo. Todo es función del tiempo,
// así que pausar, saltar o repetir no deja estados raros.

export const DURACION = 26;

const W = 1600, H = 900;
const F = 54, LH = 74, X0 = 58, Y0 = 118;
const C = { fondo: '#0a0b0c', barra: '#17191c', linea: '#2c3035', texto: '#eef0f2', tenue: '#8d939a', plata: '#c4c8cc', blanco: '#ffffff' };
const PROMPT = 'ph4n3s@kali:~$ ';

const NMAP = [
  [2.7, 'PORT      STATE  SERVICE', C.tenue],
  [3.2, '22/tcp    open   ssh', C.texto],
  [3.6, '80/tcp    open   http', C.texto],
  [4.0, '9091/tcp  open   xmltec-xmlmail?', C.blanco],
  [4.8, '3 puertos abiertos', C.tenue],
];
const PASOS = [[13.6, 'leer notas'], [15.6, 'ordenar capturas'], [17.6, 'redactar mitigación'], [19.8, 'validar']];
const FIN = 21.6;

// Tramos en los que alguien teclea: [inicio, segundos por letra, texto]
const TECLEOS = [
  [0.5, 0.075, 'nmap -sV soccer.htb'],
  [7.4, 0.12, 'claude'],
  [10.2, 0.066, 'documenta Soccer con mis notas'],
];

function escrito(i, t) {
  const [t0, dt, txt] = TECLEOS[i];
  return txt.slice(0, Math.max(0, Math.min(txt.length, Math.floor((t - t0) / dt))));
}

// Fantasma encapuchado, dibujo propio. h capucha · s cuerpo · k cara · e ojos
const FANTASMA = [
  '....hhhhhh....',
  '...hhhhhhhh...',
  '..hhhhhhhhhh..',
  '..hhkkkkkkhh..',
  '.hhkkkkkkkkhh.',
  '.hhkekkkkekhh.',
  '.hhkekkkkekhh.',
  '.hhkkkkkkkkhh.',
  '.shhkkkkkkhhs.',
  '.sshhhhhhhhss.',
  'ssssssssssssss',
  'ssssssssssssss',
  'ssssssssssssss',
];
const COLOR = { h: '#878d94', s: '#dfe2e5', k: '#0a0b0c', e: '#ffffff' };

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
    ['#6a7077', '#9aa0a6', '#d5d8db'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(40 + i * 34, 31, 9, 0, 7); c.fill(); });
    c.textBaseline = 'middle';
    this.txt(t < 8.9 ? 'ph4n3s@kali: ~' : 'claude: ~/hacking-journey', 160, 32, C.tenue, 28);

    if (t < 7) this.nmap(t);
    else if (t < 8.9) this.linea(0, PROMPT, escrito(1, t), t, true);
    else this.claude(t);
    if (t >= 8.9) this.fantasma(t);
  }

  txt(s, x, y, color, px = F, peso = 400) {
    const c = this.c;
    c.font = `${peso} ${px}px "JetBrains Mono", ui-monospace, monospace`;
    c.fillStyle = color; c.fillText(s, x, y);
    return c.measureText(s).width;
  }

  linea(fila, pre, s, t, cursor) {
    const y = Y0 + fila * LH;
    let x = X0 + this.txt(pre, X0, y, C.tenue);
    x += this.txt(s, x, y, C.blanco, F, 500);
    if (cursor && t % 1 < 0.6) { this.c.fillStyle = C.plata; this.c.fillRect(x + 6, y - 27, 25, 52); }
  }

  nmap(t) {
    this.linea(0, PROMPT, escrito(0, t), t, t < 2.3);
    NMAP.forEach(([t0, s, col], i) => { if (t > t0) this.txt(s, X0, Y0 + (i + 1.4) * LH, col); });
    if (t > 5.4) this.linea(7, PROMPT, '', t, true);
  }

  claude(t) {
    const c = this.c;
    c.strokeStyle = C.linea; c.lineWidth = 3;
    c.strokeRect(X0 - 8, 96, W - 2 * X0 + 16, 132);
    this.txt('Claude Code', X0 + 24, 142, C.blanco, 46, 500);
    this.txt('sesión iniciada en ~/hacking-journey', X0 + 24, 192, C.tenue, 32);

    const y = 292;
    let x = X0 + this.txt('> ', X0, y, C.plata);
    x += this.txt(escrito(2, t), x, y, C.blanco, F, 500);
    if (t < 12.6 && t % 1 < 0.6) { c.fillStyle = C.plata; c.fillRect(x + 6, y - 27, 25, 52); }

    PASOS.forEach(([t0, s], i) => {
      if (t < t0) return;
      const fin = i < PASOS.length - 1 ? PASOS[i + 1][0] : FIN;
      const hecho = t >= fin, yy = 392 + i * 78;
      if (hecho) {
        c.strokeStyle = C.blanco; c.lineWidth = 6; c.beginPath();
        c.moveTo(X0 + 4, yy); c.lineTo(X0 + 15, yy + 12); c.lineTo(X0 + 36, yy - 15); c.stroke();
      } else {
        c.strokeStyle = C.plata; c.lineWidth = 6; c.beginPath();
        c.arc(X0 + 19, yy, 15, t * 7, t * 7 + 4.2); c.stroke();
      }
      this.txt(s, X0 + 66, yy, hecho ? C.tenue : C.texto);
      if (!hecho) {
        const p = Math.min(1, (t - t0) / (fin - t0));
        c.fillStyle = C.linea; c.fillRect(X0 + 66, yy + 35, 560, 5);
        c.fillStyle = C.plata; c.fillRect(X0 + 66, yy + 35, 560 * p, 5);
      }
    });
    if (t >= FIN) {
      const k = Math.min(1, (t - FIN) / 0.35);
      c.fillStyle = C.plata; c.fillRect(X0 - 8, 730, (560) * k, 92);
      if (k === 1) this.txt('writeup listo', X0 + 24, 778, '#0a0b0c', 54, 500);
    }
  }

  fantasma(t) {
    const c = this.c, px = 21;
    const trabaja = t > PASOS[0][0] && t < FIN;
    const salto = t >= FIN && t < FIN + 2 ? Math.abs(Math.sin((t - FIN) * 6)) * 60 : 0;
    const ox = 1190, oy = 420 + Math.sin(t * 2.2) * 6 - salto;
    const ojos = t % 3.4 > 0.16;
    FANTASMA.forEach((fila, r) => [...fila].forEach((ch, k) => {
      if (ch === '.') return;
      c.fillStyle = ch === 'e' && !ojos ? COLOR.k : COLOR[ch];
      c.fillRect(ox + k * px, oy + r * px, px + 1, px + 1);
    }));
    // Bajo ondulado
    c.fillStyle = COLOR.s;
    for (let k = 0; k < 14; k++) {
      const alto = 1 + Math.round(1 + Math.sin(k * 1.57 + Math.floor(t * 5)));
      if (alto > 1) c.fillRect(ox + k * px, oy + 13 * px, px + 1, (alto - 1) * px);
    }
    if (trabaja) {
      // Portátil y manitas tecleando
      const g = Math.floor(t * 9) % 2;
      c.fillStyle = COLOR.s;
      c.fillRect(ox + 2 * px, oy + (10 - g) * px, 2 * px, px);
      c.fillRect(ox + 10 * px, oy + (9 + g) * px, 2 * px, px);
      c.fillStyle = '#3b4046'; c.fillRect(ox + 1.5 * px, 420 + 11 * px, 11 * px, 5 * px);
      c.fillStyle = '#565c63'; c.fillRect(ox + 1.5 * px, 420 + 11 * px, 11 * px, px * 0.4);
      c.fillStyle = '#c4c8cc'; c.fillRect(ox + 6.5 * px, 420 + 13 * px, px, px);
    }
  }
}
