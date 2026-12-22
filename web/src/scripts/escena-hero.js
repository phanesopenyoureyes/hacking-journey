// Escena 3D del hero: un PC de escritorio (monitor + torre + teclado + ratón)
// sobre una plataforma con rejilla y canto plateado. Solo plata/negro/cristal.
// Modelos por código, sin descargar nada. Three.js r169.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TEMAS = {
  oscuro: {
    plataforma: 0x0d0f11, plataformaCanto: 0xc4c8cc, rejilla: 0x3a3e44,
    rim: 0xeaf0f6, key: 0xffffff, fill: 0x8a9099,
    metal: 0xcfd3d7, metalOsc: 0x9aa0a6, plastico: 0x15171a, placa: 0x1b1f22,
    pantallaFondo: '#070809', interior: 0xbfe3ff, expo: 1.0,
  },
  claro: {
    plataforma: 0xcfd3d8, plataformaCanto: 0xf4f6f8, rejilla: 0xaeb4bb,
    rim: 0xffffff, key: 0xffffff, fill: 0xb9c0c8,
    metal: 0xd6dadf, metalOsc: 0xa6acb3, plastico: 0x202326, placa: 0x2a2e33,
    pantallaFondo: '#0b0d0f', interior: 0xdfefff, expo: 1.08,
  },
};

export function crearEscena(canvas, opts = {}) {
  const tema = TEMAS[opts.tema] || TEMAS.oscuro;
  const writeups = opts.writeups ?? 52;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = tema.expo;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();

  // Entorno de estudio para los reflejos del metal (sin esto, el metal sale negro).
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  // Cámara ortográfica (isométrica, un poco hacia el frente para que el monitor
  // mire casi de frente). El frustum se calcula en redimensionar().
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -50, 100);
  camera.position.set(5.2, 5.0, 11);
  const objetivo = new THREE.Vector3(0.3, 1.35, 0.3);
  camera.lookAt(objetivo);

  // ---- Luces ----
  const key = new THREE.DirectionalLight(tema.key, 1.5);
  key.position.set(5, 8, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1; key.shadow.camera.far = 30;
  key.shadow.camera.left = -8; key.shadow.camera.right = 8;
  key.shadow.camera.top = 8; key.shadow.camera.bottom = -8;
  key.shadow.bias = -0.0004;
  scene.add(key);

  // Luz de contorno plateada por detrás: recorta cada objeto negro sobre el fondo.
  const rim = new THREE.DirectionalLight(tema.rim, 2.6);
  rim.position.set(-6, 5, -7);
  scene.add(rim);

  const fill = new THREE.HemisphereLight(tema.fill, 0x05070a, 0.5);
  scene.add(fill);

  // ---- Materiales ----
  const matMetal = new THREE.MeshStandardMaterial({ color: tema.metal, metalness: 1.0, roughness: 0.33 });
  const matMetalOsc = new THREE.MeshStandardMaterial({ color: tema.metalOsc, metalness: 1.0, roughness: 0.42 });
  const matPlastico = new THREE.MeshStandardMaterial({ color: tema.plastico, metalness: 0.25, roughness: 0.6 });
  const matCristal = new THREE.MeshPhysicalMaterial({
    color: 0xaab0b6, metalness: 0, roughness: 0.06, transmission: 0.92,
    transparent: true, opacity: 0.45, thickness: 0.3, ior: 1.3,
  });

  const raiz = new THREE.Group();
  scene.add(raiz);

  function caja(w, h, d, r, mat) {
    const g = new RoundedBoxGeometry(w, h, d, 3, r);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  // ---- Plataforma flotante ----
  const plataforma = new THREE.Group();
  const base = caja(9.5, 0.5, 7, 0.1, new THREE.MeshStandardMaterial({ color: tema.plataforma, metalness: 0.5, roughness: 0.55 }));
  base.position.y = -0.27;
  plataforma.add(base);
  const canto = new THREE.Mesh(
    new THREE.BoxGeometry(9.7, 0.09, 7.2),
    new THREE.MeshStandardMaterial({ color: tema.plataformaCanto, metalness: 1, roughness: 0.28 })
  );
  canto.position.y = -0.01; plataforma.add(canto);
  const grid = new THREE.GridHelper(9.5, 38, tema.rejilla, tema.rejilla);
  grid.position.y = 0.045;
  grid.material.transparent = true; grid.material.opacity = 0.55;
  plataforma.add(grid);
  raiz.add(plataforma);

  // ---- Pantalla (canvas) ----
  const pantalla = new PantallaCanvas(writeups, tema);
  const texPantalla = new THREE.CanvasTexture(pantalla.canvas);
  texPantalla.colorSpace = THREE.SRGBColorSpace;
  texPantalla.anisotropy = 8;

  // ---- Monitor (lo más grande, casi de frente) ----
  const monitor = new THREE.Group();
  const marco = caja(4.3, 2.6, 0.13, 0.05, matPlastico);
  marco.position.set(0, 2.0, 0);
  monitor.add(marco);
  const panelPantalla = new THREE.Mesh(
    new THREE.PlaneGeometry(3.95, 2.25),
    new THREE.MeshBasicMaterial({ map: texPantalla, toneMapped: false })
  );
  panelPantalla.position.set(0, 2.0, 0.067);
  monitor.add(panelPantalla);
  const cuello = caja(0.26, 1.05, 0.22, 0.06, matMetal);
  cuello.position.set(0, 0.9, -0.16); monitor.add(cuello);
  const peana = caja(1.6, 0.09, 0.95, 0.04, matMetal);
  peana.position.set(0, 0.4, -0.1); monitor.add(peana);
  monitor.position.set(-0.25, 0, -0.7);
  monitor.rotation.y = 0.16; // mira casi de frente a la cámara (front-iso)
  raiz.add(monitor);

  // ---- Torre: armazón con FRENTE ABIERTO (+z) y cristal, para ver dentro ----
  const torre = new THREE.Group();
  const hx = 0.98, hy = 1.5, hz = 1.15, gr = 0.06; // medias dimensiones
  const chasis = new THREE.MeshStandardMaterial({ color: tema.plastico, metalness: 0.3, roughness: 0.58 });
  const panel = (w, h, d, x, y, z) => { const m = caja(w, h, d, 0.04, chasis); m.position.set(x, y, z); torre.add(m); };
  panel(2 * hx, 2 * hy, gr, 0, 1.5, -hz);          // trasera
  panel(2 * hx, gr, 2 * hz, 0, 1.5 + hy, 0);       // techo
  panel(2 * hx, gr, 2 * hz, 0, 1.5 - hy, 0);       // suelo
  panel(gr, 2 * hy, 2 * hz, -hx, 1.5, 0);          // lateral izq (sólido)
  panel(gr, 2 * hy, 2 * hz, hx, 1.5, 0);           // lateral der (sólido)
  // Placa base (fondo), GPU y disipador — componentes
  const placa = caja(1.7, 2.6, 0.06, 0.02, new THREE.MeshStandardMaterial({ color: tema.placa, metalness: 0.5, roughness: 0.5 }));
  placa.position.set(0, 1.5, -hz + 0.12); torre.add(placa);
  const gpu = caja(1.6, 0.4, 0.8, 0.03, matMetalOsc);
  gpu.position.set(0, 1.0, -0.2); torre.add(gpu);
  const disipador = caja(0.7, 0.7, 0.7, 0.03, matMetal);
  disipador.position.set(-0.3, 1.9, -0.3); torre.add(disipador);
  // Pequeños puntos de luz (componentes), solo blanco/plata
  for (let i = 0; i < 4; i++) {
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xeaf0f6, toneMapped: false }));
    led.position.set(0.55, 0.9 + i * 0.12, -0.2); torre.add(led);
  }
  // Ventiladores (giran, mirando al frente +z)
  const ventiladores = [];
  for (let i = 0; i < 2; i++) {
    const vent = crearVentilador(matMetalOsc, tema);
    vent.position.set(0.3, 1.95 - i * 1.15, 0.35);
    torre.add(vent); ventiladores.push(vent);
  }
  // Luz interior para que se vea dentro
  const luzInterior = new THREE.PointLight(tema.interior, 3.0, 5, 2);
  luzInterior.position.set(0, 1.5, 0.4); torre.add(luzInterior);
  // Marco metálico + cristal frontal (al final, por transparencia)
  const marcoCristal = caja(2 * hx, 2 * hy, gr * 0.6, 0.03, matMetalOsc);
  marcoCristal.position.set(0, 1.5, hz); marcoCristal.scale.set(1, 1, 1);
  // (dejamos el frente sin panel: el cristal hace de pared)
  const cristalLat = new THREE.Mesh(new THREE.PlaneGeometry(2 * hx - 0.08, 2 * hy - 0.08), matCristal);
  cristalLat.position.set(0, 1.5, hz + 0.001); torre.add(cristalLat);
  torre.position.set(2.75, 0, 0.35);
  torre.rotation.y = -0.12;
  raiz.add(torre);

  // ---- Cables (torre conectada a monitor, teclado y ratón) + pulsos ----
  const matCable = new THREE.MeshStandardMaterial({ color: 0x0c0e10, metalness: 0.3, roughness: 0.7 });
  const matPulso = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const cables = [];
  function crearCable(p0, p1, combaY) {
    const mid = p0.clone().add(p1).multiplyScalar(0.5); mid.y -= combaY;
    const curva = new THREE.CatmullRomCurve3([p0, mid, p1]);
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 40, 0.045, 7, false), matCable);
    tubo.castShadow = true; raiz.add(tubo);
    const pulso = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), matPulso);
    raiz.add(pulso);
    cables.push({ curva, pulso, offset: Math.random() });
  }
  // de la torre a: monitor, teclado, ratón
  crearCable(new THREE.Vector3(1.9, 0.12, 0.9), new THREE.Vector3(0.1, 0.5, -1.0), 0.15);   // monitor
  crearCable(new THREE.Vector3(2.0, 0.12, 1.0), new THREE.Vector3(0.6, 0.1, 2.0), 0.1);      // teclado
  crearCable(new THREE.Vector3(2.3, 0.12, 1.1), new THREE.Vector3(2.2, 0.1, 2.1), 0.08);     // ratón

  // ---- Teclado (teclas individuales) ----
  const teclado = new THREE.Group();
  const baseTec = caja(3.3, 0.16, 1.15, 0.05, matMetalOsc);
  baseTec.position.y = 0.08; teclado.add(baseTec);
  const teclas = [];
  const cols = 14, filas = 4, tw = 0.19, gap = 0.04;
  const startX = -((cols - 1) * (tw + gap)) / 2;
  const startZ = -((filas - 1) * (tw + gap)) / 2;
  for (let r = 0; r < filas; r++) {
    for (let c = 0; c < cols; c++) {
      const t = caja(tw, 0.08, tw, 0.02, matPlastico);
      t.position.set(startX + c * (tw + gap), 0.19, startZ + r * (tw + gap));
      t.userData.baseY = 0.19;
      teclado.add(t); teclas.push(t);
    }
  }
  teclado.position.set(-0.15, 0, 2.1);
  teclado.rotation.y = 0.04;
  raiz.add(teclado);

  // ---- Ratón (curvo con rueda) ----
  const raton = new THREE.Group();
  const cuerpoRaton = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), matPlastico);
  cuerpoRaton.scale.set(1, 0.6, 1.5);
  cuerpoRaton.position.y = 0.2; cuerpoRaton.castShadow = true;
  raton.add(cuerpoRaton);
  const rueda = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 12), matMetal);
  rueda.rotation.z = Math.PI / 2; rueda.position.set(0, 0.37, -0.22);
  raton.add(rueda);
  raton.position.set(2.2, 0, 2.3);
  raiz.add(raton);

  // ---- Anclajes para las etiquetas HTML (monitor / torre / teclado) ----
  const anclas = { monitor: [-0.25, 3.45, -0.7], torre: [2.75, 3.2, 0.35], teclado: [-0.15, 0.35, 2.75] };
  const etiquetas = [];
  (opts.etiquetas || []).forEach((e) => {
    const p = anclas[e.ancla]; if (!e.el || !p) return;
    const obj = new THREE.Object3D(); obj.position.set(p[0], p[1], p[2]); raiz.add(obj);
    etiquetas.push({ el: e.el, obj });
  });

  // ---- Interacción: parallax con ratón + flotación ----
  let targetRX = 0, targetRY = 0;
  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    targetRY = nx * 0.1; targetRX = ny * 0.045;
  }
  window.addEventListener('pointermove', onMove);

  // ---- Bucle ----
  let pausado = false, visible = true, raf = 0;
  const reloj = new THREE.Clock();
  function animar() {
    raf = requestAnimationFrame(animar);
    if (pausado || !visible || document.hidden) return;
    const t = reloj.getElapsedTime();
    raiz.position.y = Math.sin(t * 0.6) * 0.06;
    raiz.rotation.y += (targetRY - raiz.rotation.y) * 0.05;
    raiz.rotation.x += (targetRX - raiz.rotation.x) * 0.05;
    ventiladores.forEach((v) => (v.userData.aspas.rotation.z += 0.35));
    // pulsos de luz recorriendo los cables
    const tmp = new THREE.Vector3();
    cables.forEach((cb) => {
      const u = (t * 0.33 + cb.offset) % 1;
      cb.curva.getPoint(u, tmp); cb.pulso.position.copy(tmp);
      const s = 0.6 + 0.4 * Math.sin(u * Math.PI); cb.pulso.scale.setScalar(s);
    });
    if (pantalla.actualizar(t)) texPantalla.needsUpdate = true;
    renderer.render(scene, camera);
    proyectarEtiquetas();
  }

  // Coloca cada etiqueta HTML sobre su objeto; la oculta si se sale del lienzo.
  const pv = new THREE.Vector3();
  function proyectarEtiquetas() {
    if (!etiquetas.length) return;
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    etiquetas.forEach((e) => {
      e.obj.getWorldPosition(pv); pv.project(camera);
      const x = (pv.x * 0.5 + 0.5) * w, y = (-pv.y * 0.5 + 0.5) * h;
      if (pv.z > 1 || x < 20 || x > w - 20 || y < 10 || y > h - 10) { e.el.style.opacity = '0'; }
      else { e.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; e.el.style.opacity = '1'; }
    });
  }

  const FIT = 3.25; // media-altura del frustum ortográfico
  function redimensionar() {
    const w = canvas.clientWidth || 680, h = canvas.clientHeight || 600;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.top = FIT; camera.bottom = -FIT;
    camera.left = -FIT * aspect; camera.right = FIT * aspect;
    camera.updateProjectionMatrix();
    proyectarEtiquetas();
  }
  redimensionar();
  window.addEventListener('resize', redimensionar);
  animar();

  return {
    setPausa(v) { pausado = v; if (!v) reloj.start(); },
    setVisible(v) { visible = v; },
    pantalla,
    destruir() {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', redimensionar);
      renderer.dispose(); pmrem.dispose();
    },
    _render() { renderer.render(scene, camera); },
  };
}

function crearVentilador(mat, tema) {
  const g = new THREE.Group();
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 24), mat);
  g.add(aro);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12),
    new THREE.MeshStandardMaterial({ color: tema.metal, metalness: 1, roughness: 0.4 }));
  hub.rotation.x = Math.PI / 2; g.add(hub);
  const aspas = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const aspa = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.1),
      new THREE.MeshStandardMaterial({ color: tema.metalOsc, metalness: 0.85, roughness: 0.5 }));
    aspa.position.x = 0.14;
    const pivote = new THREE.Group(); pivote.add(aspa);
    pivote.rotation.z = (i / 7) * Math.PI * 2; aspas.add(pivote);
  }
  g.add(aspas);
  g.userData.aspas = aspas;
  return g;
}

// ---------- Pantalla del monitor (canvas 2D) ----------
class PantallaCanvas {
  constructor(writeups, tema) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024; this.canvas.height = 576;
    this.ctx = this.canvas.getContext('2d');
    this.writeups = writeups;
    this.tema = tema;
    this.ultimo = 0;
    this.listoFuente = false;
    this._dibujarBase();
    if (document.fonts && document.fonts.ready) {
      document.fonts.load('28px "JetBrains Mono"').then(() => { this.listoFuente = true; }).catch(() => { this.listoFuente = true; });
      setTimeout(() => { this.listoFuente = true; }, 1500);
    } else { this.listoFuente = true; }
  }

  _dibujarBase() {
    const c = this.ctx;
    c.fillStyle = this.tema.pantallaFondo;
    c.fillRect(0, 0, 1024, 576);
  }

  actualizar(t) {
    if (!this.listoFuente) return false;
    if (t - this.ultimo < 0.1) return false;
    this.ultimo = t;
    const c = this.ctx;
    this._dibujarBase();
    const ciclo = t % 20;
    const lineas = this._guion(ciclo);
    c.font = '27px "JetBrains Mono", monospace';
    c.textBaseline = 'top';
    let y = 40;
    for (const ln of lineas.slice(-8)) {
      c.fillStyle = ln.color || '#d6dade';
      c.fillText(ln.txt, 44, y);
      y += 42;
    }
    const cur = lineas[lineas.length - 1];
    if (cur && Math.floor(t * 2) % 2 === 0) {
      const w = c.measureText(cur.txt).width;
      c.fillStyle = '#eaf0f6';
      c.fillRect(44 + w + 6, y - 42, 13, 30);
    }
    this._mascota(t, ciclo);
    return true;
  }

  _guion(ciclo) {
    const P = (txt, color) => ({ txt, color });
    const prompt = 'ph4n3s@kali:~$ ';
    if (ciclo < 4) {
      return [
        P(prompt + 'nmap -p- soccer.htb', '#9fe0b0'),
        P('PORT     STATE  SERVICE'),
        P('22/tcp   open   ssh'),
        P('80/tcp   open   http'),
        P('9091/tcp open   xmltpd'),
      ];
    } else if (ciclo < 7) {
      return [P(prompt + 'claude', '#9fe0b0'), P('Claude Code  ·  sesion iniciada', '#9aa0a6')];
    } else if (ciclo < 10) {
      return [
        P('Claude Code  ·  sesion iniciada', '#9aa0a6'),
        P('> documenta Soccer a partir de mis notas', '#eaf0f6'),
      ];
    } else if (ciclo < 17) {
      const pasos = ['leer notas', 'ordenar capturas', 'redactar mitigacion', 'validar'];
      const n = Math.min(pasos.length, Math.floor((ciclo - 10) / 1.6) + 1);
      const out = [P('> documenta Soccer a partir de mis notas', '#eaf0f6')];
      for (let i = 0; i < n; i++) {
        const hecho = (i < n - 1) || ciclo > 16.2;
        out.push(P('  [' + (hecho ? 'x' : '-') + '] ' + pasos[i], hecho ? '#9fe0b0' : '#9aa0a6'));
      }
      return out;
    }
    return [P('  [x] validar', '#9fe0b0'), P('writeup listo', '#eaf0f6')];
  }

  _mascota(t, ciclo) {
    // Fantasmita pixel-art plateado con capucha, en la esquina. Original.
    const c = this.ctx;
    const px = 7;
    const ox = 1024 - 150, oyBase = 576 - 150;
    const S = '#c4c8cc', D = '#7f858b', E = '#0b0d0f';
    const parpadea = (Math.floor(t * 1.3) % 6 === 0);
    const salto = (ciclo >= 17) ? Math.abs(Math.sin(t * 8)) * 12 : 0;
    const oy = oyBase - salto;
    const M = [
      '0011110000',
      '0122221000',
      '1222222100',
      '1233223310',
      '1222222210',
      '1222222210',
      '1222222210',
      '1222222210',
      '1222222210',
      '1212121210',
      '0101010100',
    ];
    for (let r = 0; r < M.length; r++) {
      for (let col = 0; col < M[r].length; col++) {
        const ch = M[r][col];
        if (ch === '0') continue;
        let color = ch === '1' ? S : ch === '2' ? D : E;
        if (ch === '3' && parpadea) color = D;
        c.fillStyle = color;
        c.fillRect(ox + col * px, oy + r * px, px, px);
      }
    }
  }
}
