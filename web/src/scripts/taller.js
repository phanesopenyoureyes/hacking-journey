// Base común de las escenas 3D de las certificaciones: luces, materiales, piezas
// redondeadas, plataforma, etiquetas, clics, arrastre y bucle.
import {
  ACESFilmicToneMapping, AdditiveBlending, BufferGeometry, CanvasTexture, Color, CurvePath, DirectionalLight, DoubleSide,
  ExtrudeGeometry, Float32BufferAttribute, Group, HemisphereLight, LineBasicMaterial, LineCurve3, LineSegments, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, NormalBlending, Object3D, PCFSoftShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Raycaster, Scene, Shape, Sprite, SpriteMaterial, SRGBColorSpace, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { AMBAR, N, NARANJA, VERDE, alfa } from './colores.js';

export const cNaranja = new Color(NARANJA), cAmbar = new Color(AMBAR), cVerde = new Color(VERDE);
export const suave = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);
export const rebote = (x) => { x = Math.min(1, Math.max(0, x)) - 1; return 1 + 2.1 * x * x * x + 1.1 * x * x; };
export const std = (color, metalness, roughness, extra) => new MeshStandardMaterial({ color, metalness, roughness, ...extra });

// Rectángulo de esquinas redondas
export function contornoR(w, d, r) {
  const f = new Shape(), a = w / 2, b = d / 2;
  f.moveTo(-a + r, -b); f.lineTo(a - r, -b); f.absarc(a - r, -b + r, r, -Math.PI / 2, 0); f.lineTo(a, b - r); f.absarc(a - r, b - r, r, 0, Math.PI / 2);
  f.lineTo(-a + r, b); f.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); f.lineTo(-a, -b + r); f.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return f;
}
const meter = (padre, g, mat, x, y, z) => { const m = new Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; padre.add(m); return m; };
export const pieza = meter;
export function placa(padre, mat, w, h, d, r, x, y, z, bisel = 0.02) {
  const g = new ExtrudeGeometry(contornoR(w - bisel * 2, d - bisel * 2, r), { depth: h - bisel * 2, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 3, curveSegments: 14 });
  g.rotateX(-Math.PI / 2); g.translate(0, bisel, 0); return meter(padre, g, mat, x, y, z);
}
export function caja(padre, mat, w, h, d, x, y, z, r = 0.05) { return meter(padre, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z); }
export function filo(padre, mat, w, d, r, y, grosor) {
  const q = contornoR(w, d, r).getPoints(14).map((e) => new Vector3(e.x, y, e.y)), c = new CurvePath();
  q.forEach((e, k) => { const n = q[(k + 1) % q.length]; if (e.distanceTo(n) > 1e-4) c.add(new LineCurve3(e, n)); });
  const m = new Mesh(new TubeGeometry(c, 260, grosor, 8, true), mat); padre.add(m); return m;
}
// Textura dibujada en canvas 2D
export function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); pintar?.(x, w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.ctx = x; return t;
}

export function crearTaller(canvas, { tema = 'oscuro', ligera = false, PX = 13, PZ = 9.2, giro = -0.42, alto = 1.7, encuadre = 42 } = {}) {
  const claro = tema === 'claro';
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, ligera ? 1.5 : 2); renderer.setPixelRatio(dpr);
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(21, 1, 1, 90), raiz = new Group(); scene.add(raiz);

  const estudio = new Scene(); estudio.background = new Color(claro ? 0x55595e : 0x08090a);
  [[9, 4, 0, 9, 3, 7], [2, 9, -9, 2, 4, 9], [1.4, 9, 9, 3, 1, 10], [10, 1.6, 0, 5, -9, 6]].forEach(([w, h, x, y, z, f]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(f, f, f), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m);
  });
  const pmrem = new PMREMGenerator(renderer), entorno = pmrem.fromScene(estudio, 0.02); scene.environment = entorno.texture;
  const sol = new DirectionalLight(0xffffff, 2.3); sol.position.set(-6, 13, 9); sol.castShadow = true;
  sol.shadow.mapSize.set(ligera ? 1024 : 2048, ligera ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 36 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.03; sol.shadow.radius = 5;
  const contra = new DirectionalLight(N.contraluz, 2.4); contra.position.set(9, 7, -11);
  scene.add(sol, contra, new HemisphereLight(0xffffff, N.rebote, claro ? 1.5 : 0.55));

  const M = {
    negro: std(0x191b1e, 0.55, 0.42), mate: std(0x101214, 0.1, 0.7), plata: std(0xd4d8dc, 1, 0.26), plataMate: std(0x9ba1a7, 1, 0.45),
    led: new MeshBasicMaterial({ color: NARANJA, toneMapped: false }),
  };
  // Plataforma igual que la del PC de la portada
  const base = new Group(); raiz.add(base);
  placa(base, [new MeshLambertMaterial({ color: claro ? N.sueloClaro : N.sueloOscuro }), std(claro ? N.ladoClaro : N.ladoOscuro, 0.2, 0.5, { envMapIntensity: 0.6 })], PX, 0.4, PZ, 1.15, 0, -0.4, 0, 0.04);
  filo(base, M.plata, PX, PZ, 1.15, -0.02, 0.035); const neon = new MeshBasicMaterial({ color: NARANJA, toneMapped: false }); filo(base, neon, PX - 0.06, PZ - 0.06, 1.12, -0.42, 0.04);
  const pts = [], P = 1.2;
  for (let x = P; x < PX / 2 - 1; x += P) [x, -x].forEach((v) => pts.push(v, 0.006, -PZ / 2, v, 0.006, PZ / 2)); pts.push(0, 0.006, -PZ / 2, 0, 0.006, PZ / 2);
  for (let z = P; z < PZ / 2 - 0.8; z += P) [z, -z].forEach((v) => pts.push(-PX / 2, 0.006, v, PX / 2, 0.006, v)); pts.push(-PX / 2, 0.006, 0, PX / 2, 0.006, 0);
  const gr = new BufferGeometry(); gr.setAttribute('position', new Float32BufferAttribute(pts, 3));
  base.add(new LineSegments(gr, new LineBasicMaterial({ color: claro ? N.rejillaClaro : N.rejillaOscuro, transparent: true, opacity: 0.35 })));

  const th = lienzo(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, alfa(NARANJA, 1)); q.addColorStop(0.4, alfa(NARANJA, 0.35)); q.addColorStop(1, alfa(AMBAR, 0)); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  const halo = new Sprite(new SpriteMaterial({ map: th, transparent: true, opacity: claro ? 0.25 : 0.36, depthWrite: false, blending: claro ? NormalBlending : AdditiveBlending }));
  halo.scale.set(17, 9, 1); halo.position.set(0, 1.2, -9); scene.add(halo);

  // Etiquetas HTML ancladas a un punto
  const marcas = [], v = new Vector3(); let ancho = 1, altoPx = 1;
  const anclar = (el, padre, x, y, z) => { const o = new Object3D(); o.position.set(x, y, z); padre.add(o); marcas.push({ el, o }); };

  // Ratón: giro suave, arrastre y clic sobre piezas
  const cur = { x: 0, y: 0 }, g = { x: 0, y: 0, a: 0, i: 0 }, rayo = new Raycaster(), pt = new Vector2();
  let agarre = null, movido = 0; const pulsables = []; let alPulsar = null;
  const mover = (e) => { cur.x = (e.clientX / innerWidth) * 2 - 1; cur.y = (e.clientY / innerHeight) * 2 - 1; };
  const tocado = (e) => { const r = canvas.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); rayo.setFromCamera(pt, camera); let o = rayo.intersectObjects(pulsables, true)[0]?.object; while (o && !pulsables.includes(o)) o = o.parent; return o; };
  const abajo = (e) => { movido = 0; if (e.pointerType === 'mouse') { agarre = e.clientX; canvas.setPointerCapture(e.pointerId); } };
  const arrastra = (e) => { if (agarre !== null) { const d = e.clientX - agarre; movido += Math.abs(d); g.i += d * 0.0014; agarre = e.clientX; } else canvas.style.cursor = tocado(e) ? 'pointer' : 'grab'; };
  const arriba = () => { agarre = null; };
  const clic = (e) => { if (movido < 6) { const o = tocado(e); if (o) alPulsar?.(o); } };
  addEventListener('pointermove', mover, { passive: true });
  const oyentes = [['pointerdown', abajo], ['pointermove', arrastra], ['pointerup', arriba], ['pointercancel', arriba], ['click', clic]]; oyentes.forEach(([n, f]) => canvas.addEventListener(n, f));

  let t = 0, marcha = false, raf = 0, antes = 0, lentos = 0, paso = () => {};
  function pintar(dt) {
    t += dt;
    g.x += (cur.x * 0.16 - g.x) * Math.min(1, dt * 3.2); g.y += (cur.y * 0.05 - g.y) * Math.min(1, dt * 3.2);
    g.a += g.i * 0.2; g.i *= 0.8; if (agarre === null) g.a *= Math.pow(0.5, dt);
    raiz.rotation.y = giro + Math.sin(t * 0.5) * 0.09 + g.x + g.a - 0.9 * (1 - suave(t / 2.2)); raiz.rotation.x = g.y; raiz.position.y = Math.sin(t) * 0.14;
    base.position.y = -3 * (1 - rebote(t / 0.95));
    const k = 0.5 + 0.5 * Math.sin(t * 0.7); neon.color.copy(cNaranja).lerp(cAmbar, k); M.led.color.copy(cNaranja).lerp(cAmbar, 1 - k);
    paso(t, dt);
    raiz.updateMatrixWorld();
    marcas.forEach(({ el, o }) => { o.getWorldPosition(v).project(camera); el.style.transform = `translate(${((v.x * 0.5 + 0.5) * ancho).toFixed(1)}px, ${((-v.y * 0.5 + 0.5) * altoPx).toFixed(1)}px)`; el.style.opacity = t > 1.9 ? '1' : '0'; });
    renderer.render(scene, camera);
  }
  function medir() {
    ancho = canvas.clientWidth || 1; altoPx = canvas.clientHeight || 1; renderer.setSize(ancho, altoPx, false); camera.aspect = ancho / altoPx;
    const d = Math.max(encuadre * 0.72, encuadre / camera.aspect); camera.position.set(0, 2 + d * 0.42, d * 0.91); camera.lookAt(0, alto, 0); camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => { medir(); if (!marcha) pintar(0); });
  const bucle = (ahora) => {
    if (!marcha) return; raf = requestAnimationFrame(bucle); const ms = ahora - antes; antes = ahora;
    lentos = ms > 30 ? lentos + 1 : Math.max(0, lentos - 1);
    if (lentos > 40 && dpr > 0.8) { dpr = Math.max(0.75, dpr * 0.75); renderer.setPixelRatio(dpr); medir(); lentos = 0; }
    pintar(Math.min(ms, 60) / 1000);
  };
  return {
    scene, raiz, M, claro, pulsables, anclar, get t() { return t; },
    alPulsar(f) { alPulsar = f; },
    empezar(f) { paso = f; medir(); ro.observe(canvas); },
    api: {
      mover(si) { if (si === marcha) return; marcha = si; if (si) { antes = performance.now(); raf = requestAnimationFrame(bucle); } else cancelAnimationFrame(raf); },
      fotograma(s) { const n = Math.max(1, Math.round((s - t) / 0.05)); for (let i = 0; i < n; i++) { if (i < n - 1) { t += 0.05; paso(t, 0.05); } else pintar(0.05); } },
      destruir() {
        this.mover(false); ro.disconnect(); removeEventListener('pointermove', mover); oyentes.forEach(([n, f]) => canvas.removeEventListener(n, f));
        scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); }); entorno.dispose(); pmrem.dispose(); renderer.dispose();
      },
    },
  };
}
