// Pantalla del monitor de la escena 3D: una terminal dibujada en un canvas 2D.
// Guion (26 s, en bucle): nmap a soccer.htb -> se abre Claude Code -> documenta
// la máquina a partir de las notas -> writeup listo. Todo es función del tiempo,
// así que pausar, saltar o repetir no deja estados raros.

export const DURACION = 26;

const W = 1600, H = 900;
const F = 54, LH = 74, X0 = 58, Y0 = 118;
const C = { fondo: '#080c19', barra: '#121a33', linea: '#2b3763', texto: '#eef0f2', tenue: '#94a0c6', plata: '#6c9bff', verde: '#2fe6a0', blanco: '#ffffff' };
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

// Secciones reales del writeup, que van apareciendo en el documento
const SECCIONES = [[13.9, 'Reconocimiento', 2], [15.2, 'Enumeración', 3], [16.6, 'Acceso inicial', 2], [18, 'Mitigación', 3]];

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
    this.txt(t < 8.9 ? 'ph4n3s@kali: ~' : 'claude: ~/hacking-journey', 160, 32, C.tenue, 28);

    if (t < 7) this.nmap(t);
    else if (t < 8.9) this.linea(0, PROMPT, escrito(1, t), t, true);
    else this.claude(t);
    if (t >= 13) this.documento(t);
  }

  txt(s, x, y, color, px = F, peso = 400) {
    const c = this.c;
    c.font = `${peso} ${px}px "JetBrains Mono", ui-monospace, monospace`;
    c.fillStyle = color; c.fillText(s, x, y);
    return c.measureText(s).width;
  }

  linea(fila, pre, s, t, cursor) {
    const y = Y0 + fila * LH;
    let x = X0 + this.txt(pre, X0, y, C.verde);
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
    c.beginPath(); c.roundRect(X0 - 8, 92, W - 2 * X0 + 16, 138, 26); c.stroke();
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
        c.strokeStyle = C.verde; c.lineWidth = 7; c.beginPath();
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
      c.fillStyle = C.plata; c.beginPath(); c.roundRect(X0 - 8, 730, 520 * k, 96, 48); c.fill();
      if (k === 1) this.txt('writeup listo', X0 + 40, 780, '#05080f', 54, 500);
    }
  }

  // Documento que se escribe solo a la derecha
  documento(t) {
    const c = this.c, k = 1 - Math.pow(1 - Math.min(1, (t - 13) / 0.6), 3);
    const x = 1010, w = 534, y = 340 + (1 - k) * 600, h = 526;
    c.fillStyle = '#eef1fa'; c.beginPath(); c.roundRect(x, y, w, h, 30); c.fill();
    this.txt('SOCCER', x + 34, y + 54, '#0a0f20', 54, 500);
    this.txt('Linux, fácil', x + 268, y + 57, '#5f6888', 30);
    let yy = y + 108;
    SECCIONES.forEach(([t0, titulo, n]) => {
      if (t > t0) {
        this.txt(titulo.slice(0, Math.floor((t - t0) / 0.035)), x + 34, yy, '#2350cc', 33, 500);
        for (let i = 0; i < n; i++) {
          const p = Math.min(1, Math.max(0, (t - t0 - 0.5 - i * 0.24) / 0.24)); if (!p) continue;
          c.fillStyle = '#b9c3de'; c.beginPath(); c.roundRect(x + 34, yy + 27 + i * 18, (w - 68 - (i === n - 1 ? 150 : i * 26)) * p, 11, 5); c.fill();
        }
      }
      yy += 44 + n * 18 + 8;
    });
    if (t >= FIN) {
      const s = Math.min(1, (t - FIN) / 0.4), e = 1 + Math.sin(s * Math.PI) * 0.25;
      c.save(); c.translate(x + w - 66, y + h - 62); c.scale(e * s, e * s);
      c.fillStyle = '#12a873'; c.beginPath(); c.arc(0, 0, 46, 0, 7); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-20, 1); c.lineTo(-5, 17); c.lineTo(22, -15); c.stroke(); c.restore();
    }
  }
}
