// Escena 3D de la portada: torre, monitor, teclado y ratón sobre una plataforma.
// Todo está modelado por código (Three.js), sin descargar modelos ni texturas.
import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry,
  CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry,
  Float32BufferAttribute, Group, HemisphereLight, InstancedMesh, LineBasicMaterial, LineSegments, Mesh,
  NormalBlending, MeshBasicMaterial, MeshLambertMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PCFSoftShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShaderMaterial, Shape,
  SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Pantalla, DURACION } from './pantalla.js';

const TEMAS = {
  oscuro: { suelo: 0x14171a, lado: 0x070809, rejilla: 0x4a5057, rejillaOp: 0.42, halo: 'rgba(77,141,255,', haloOp: 0.34, cable: 0x23272b, pulso: 0x5e9bff, expo: 1.05, cielo: 0.35 },
  claro: { suelo: 0xd3d6d9, lado: 0xa9adb2, rejilla: 0x7d838a, rejillaOp: 0.35, halo: 'rgba(120,165,255,', haloOp: 0.3, cable: 0x3a3f45, pulso: 0x5e9bff, expo: 1.05, cielo: 1.5 },
};
const suave = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);

export function crearEscena(canvas, { tema = 'oscuro', etiquetas = [], ligera = false } = {}) {
  const T = TEMAS[tema];
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, ligera ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = T.expo;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(21, 1, 1, 90);

  // ---------- Estudio: paneles de luz que se reflejan en el metal y el cristal ----------
  const estudio = new Scene();
  estudio.background = new Color(tema === 'claro' ? 0x55595e : 0x08090a);
  const foco = (w, h, x, y, z, f) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(f, f, f), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m);
  };
  foco(9, 4, 0, 9, 3, 7); foco(2, 9, -9, 2, 4, 9); foco(1.4, 9, 9, 3, 1, 10); foco(10, 1.6, 0, 5, -9, 6);
  const pmrem = new PMREMGenerator(renderer);
  const entorno = pmrem.fromScene(estudio, 0.02);
  scene.environment = entorno.texture;

  // ---------- Luces ----------
  const principal = new DirectionalLight(0xffffff, 2.1);
  principal.position.set(-6, 13, 9);
  principal.castShadow = true;
  principal.shadow.mapSize.set(ligera ? 1024 : 2048, ligera ? 1024 : 2048);
  Object.assign(principal.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 36 });
  principal.shadow.bias = -0.0005; principal.shadow.normalBias = 0.03; principal.shadow.radius = 5;
  const contorno = new DirectionalLight(0xb9d0ff, 2.6); contorno.position.set(9, 7, -11);
  scene.add(principal, contorno, new HemisphereLight(0xffffff, 0x202326, T.cielo));

  // ---------- Materiales ----------
  const std = (color, metalness, roughness, extra) => new MeshStandardMaterial({ color, metalness, roughness, ...extra });
  const M = {
    negro: std(0x191b1e, 0.55, 0.42), mate: std(0x101214, 0.1, 0.7), interior: std(0x1c1f22, 0.4, 0.55),
    plata: std(0xd4d8dc, 1, 0.26), plataMate: std(0x9ba1a7, 1, 0.45), base: std(0x7f858c, 0.9, 0.5), tecla: std(0x1b1e21, 0.15, 0.55),
    teclaClara: std(0x3f7fff, 0.1, 0.45), blanco: new MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    led: new MeshBasicMaterial({ color: 0x5e9bff, toneMapped: false }),
    cristal: new MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.13, depthWrite: false, envMapIntensity: 2.2 }),
  };

  const raiz = new Group(); scene.add(raiz);
  const caja = (padre, mat, w, h, d, x, y, z, r = 0.05) => {
    const m = new Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; padre.add(m); return m;
  };

  // ---------- Plataforma ----------
  const PX = 14.4, PZ = 9.6;
  const plataforma = new Group(); raiz.add(plataforma);
  const suelo = new Mesh(new BoxGeometry(PX, 0.34, PZ), [0, 0, 1, 0, 0, 0].map((s) => s ? new MeshLambertMaterial({ color: T.suelo }) : std(T.lado, 0, 0.6, { envMapIntensity: 0.6 })));
  suelo.position.y = -0.17; suelo.receiveShadow = true; plataforma.add(suelo);
  const pts = [];
  for (let x = -PX / 2 + 1.2; x < PX / 2 - 0.1; x += 1.2) pts.push(x, 0.006, -PZ / 2, x, 0.006, PZ / 2);
  for (let z = -PZ / 2 + 1.2; z < PZ / 2 - 0.1; z += 1.2) pts.push(-PX / 2, 0.006, z, PX / 2, 0.006, z);
  const gRej = new BufferGeometry(); gRej.setAttribute('position', new Float32BufferAttribute(pts, 3));
  plataforma.add(new LineSegments(gRej, new LineBasicMaterial({ color: T.rejilla, transparent: true, opacity: T.rejillaOp })));
  [[PX + 0.06, 0.05, 0, PZ / 2], [PX + 0.06, 0.05, 0, -PZ / 2], [0.05, PZ + 0.06, PX / 2, 0], [0.05, PZ + 0.06, -PX / 2, 0]].forEach(([w, d, x, z]) => {
    const c = new Mesh(new BoxGeometry(w, 0.06, d), M.plata); c.position.set(x, 0, z); plataforma.add(c);
  });

  // ---------- Monitor ----------
  const pantalla = new Pantalla();
  const tex = new CanvasTexture(pantalla.canvas);
  tex.colorSpace = SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const monitor = new Group(); raiz.add(monitor);
  const MW = 7.9, MH = 4.56, MY = 3.55;
  caja(monitor, M.plata, MW + 0.05, MH + 0.05, 0.12, 0, MY, -0.09, 0.055);
  caja(monitor, M.mate, MW, MH, 0.12, 0, MY, 0, 0.05);
  caja(monitor, M.negro, 3.4, 2, 0.34, 0, MY - 0.1, -0.26, 0.14);
  const visor = new MeshBasicMaterial({ map: tex, toneMapped: false });
  const panel = new Mesh(new PlaneGeometry(MW - 0.2, (MW - 0.2) * 9 / 16), visor);
  panel.position.set(0, MY + 0.02, 0.0615); monitor.add(panel);
  const cuello = caja(monitor, M.base, 0.62, 2.5, 0.16, 0, 1.35, -0.5, 0.07); cuello.rotation.x = 0.1;
  caja(monitor, M.base, 2.9, 0.1, 1.9, 0, 0.05, -0.3, 0.05);
  monitor.position.set(-1.9, 0, -1.9); monitor.rotation.y = 0.2;
  const brillo = new PointLight(0x8fb6ff, 13, 9, 1.8); brillo.position.set(0, 2.6, 1.7); monitor.add(brillo);

  // ---------- Torre ----------
  const torre = new Group(); raiz.add(torre);
  const TW = 2.15, TH = 4.7, TD = 4.3, ty = 0.14;
  const p = (mat, w, h, d, x, y, z, r) => caja(torre, mat, w, h, d, x, y + ty, z, r);
  p(M.negro, TW, 0.14, TD, 0, TH - 0.07, 0); p(M.negro, TW, 0.14, TD, 0, 0.07, 0);
  p(M.negro, 0.1, TH - 0.2, TD, -TW / 2 + 0.05, TH / 2, 0); p(M.negro, TW - 0.1, TH - 0.2, 0.1, 0, TH / 2, -TD / 2 + 0.05);
  // Perfiles de aluminio en las cuatro esquinas
  [[-1, 1], [1, 1], [1, -1]].forEach(([sx, sz]) => p(M.plata, 0.09, TH, 0.09, sx * (TW / 2 - 0.03), TH / 2, sz * (TD / 2 - 0.03), 0.04));
  [[TH - 0.02, 1], [0.02, 1]].forEach(([y]) => { p(M.plata, 0.06, 0.06, TD, TW / 2 - 0.02, y, 0, 0.03); p(M.plata, TW, 0.06, 0.06, 0, y, TD / 2 - 0.02, 0.03); });
  [[-0.8, 1.7], [0.8, 1.7], [0.8, -1.7], [-0.8, -1.7]].forEach(([x, z]) => { const pie = new Mesh(new CylinderGeometry(0.13, 0.13, 0.16, 20), M.mate); pie.position.set(x, 0.08, z); torre.add(pie); });
  // Botón de encendido y rejilla de arriba
  const boton = new Mesh(new CylinderGeometry(0.09, 0.09, 0.05, 24), M.led); boton.position.set(-0.6, TH + ty + 0.01, 1.75); torre.add(boton);
  for (let i = 0; i < 9; i++) p(M.mate, 1.5, 0.03, 0.09, 0, TH + 0.005, 0.95 - i * 0.26, 0.015);

  const ventiladores = [];
  const formaAspa = new Shape();
  formaAspa.moveTo(0.1, -0.07); formaAspa.quadraticCurveTo(0.34, -0.2, 0.53, -0.08);
  formaAspa.quadraticCurveTo(0.57, 0.07, 0.5, 0.2); formaAspa.quadraticCurveTo(0.3, 0.03, 0.1, 0.07);
  const gAspa = new ExtrudeGeometry(formaAspa, { depth: 0.025, bevelEnabled: false, curveSegments: 8 });
  const mAspa = std(0x46566e, 0.3, 0.45, { side: DoubleSide });
  function ventilador(padre, r, x, y, z, ry = 0) {
    const g = new Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(r / 0.62); padre.add(g);
    g.add(new Mesh(new TorusGeometry(0.62, 0.045, 10, 56), M.led), new Mesh(new TorusGeometry(0.69, 0.05, 8, 56), M.mate));
    const asp = new Group(); g.add(asp);
    for (let i = 0; i < 9; i++) { const a = new Mesh(gAspa, mAspa); a.rotation.set(0.42, 0, 0); const pv = new Group(); pv.rotation.z = (i / 9) * Math.PI * 2; pv.add(a); asp.add(pv); }
    const buje = new Mesh(new CylinderGeometry(0.15, 0.15, 0.09, 28), M.plataMate); buje.rotation.x = Math.PI / 2; asp.add(buje);
    ventiladores.push(asp); return g;
  }
  // Tres en el frontal, uno detrás
  [0, 1, 2].forEach((i) => ventilador(torre, 0.62, 0, ty + 0.86 + i * 1.48, TD / 2 - 0.22));
  ventilador(torre, 0.5, 0.25, ty + 3.75, -TD / 2 + 0.2);

  // Placa base, disipador, memorias, gráfica y fuente (se ven por el cristal lateral)
  p(M.interior, 0.06, 3.3, 2.9, -0.78, 2.95, -0.45, 0.02);
  p(M.plataMate, 0.2, 0.9, 0.34, -0.65, 3.85, -1.55, 0.03); p(M.plataMate, 0.2, 0.3, 1.2, -0.65, 4.32, -0.85, 0.03);
  for (let i = 0; i < 4; i++) { p(M.negro, 0.42, 1.15, 0.07, -0.52, 3.55, 0.28 + i * 0.16, 0.02); p(M.led, 0.05, 1.12, 0.075, -0.29, 3.55, 0.28 + i * 0.16, 0.02); }
  const bloque = new Mesh(new CylinderGeometry(0.46, 0.46, 0.4, 48), M.negro); bloque.rotation.z = Math.PI / 2; bloque.position.set(-0.52, ty + 3.55, -0.55); torre.add(bloque);
  const aro = new Mesh(new TorusGeometry(0.4, 0.035, 10, 48), M.led); aro.rotation.y = Math.PI / 2; aro.position.set(-0.31, ty + 3.55, -0.55); torre.add(aro);
  [[0.15, 0.45], [-0.15, 0.2]].forEach(([dz, al]) => {
    const curva = new CatmullRomCurve3([new Vector3(-0.3, ty + 3.4, -0.55 + dz), new Vector3(0.35, ty + 3.3, -0.3 + dz), new Vector3(0.5, ty + 3.9 + al * 0.3, 0.6), new Vector3(0.3, ty + 4.3, 1.4)]);
    const tubo = new Mesh(new TubeGeometry(curva, 30, 0.075, 10), M.mate); tubo.castShadow = true; torre.add(tubo);
  });
  p(M.plataMate, 1.15, 0.36, 2.75, -0.15, 2.1, -0.4, 0.07); p(M.negro, 1.16, 0.12, 2.5, -0.15, 1.95, -0.35, 0.04);
  p(M.led, 0.03, 0.05, 2.1, 0.44, 2.14, -0.4, 0.012);
  p(M.negro, TW - 0.3, 1.0, TD - 1.0, 0, 0.68, -0.35, 0.04); p(M.plataMate, 0.02, 0.06, 1.2, 0.93, 0.95, -0.9, 0.01);
  const luzT = new PointLight(0x5e95ff, 16, 5, 1.6); luzT.position.set(0.45, 3.1, 0.7); torre.add(luzT);
  const cl = new Mesh(new PlaneGeometry(TD - 0.12, TH - 0.12), M.cristal); cl.rotation.y = Math.PI / 2; cl.position.set(TW / 2, TH / 2 + ty, 0); torre.add(cl);
  const cf = new Mesh(new PlaneGeometry(TW - 0.12, TH - 0.12), M.cristal); cf.position.set(0, TH / 2 + ty, TD / 2); torre.add(cf);
  torre.position.set(4.75, 0, -1.55);

  // ---------- Alfombrilla, teclado y ratón ----------
  const mesa = new Group(); raiz.add(mesa);
  caja(mesa, M.plataMate, 8.9, 0.035, 2.95, 0, 0.018, 0, 0.015); caja(mesa, new MeshLambertMaterial({ color: tema === 'claro' ? 0x2a2d31 : 0x08090a }), 8.84, 0.05, 2.89, 0, 0.026, 0, 0.02);
  mesa.position.set(-1.55, 0, 2.75);

  const teclado = new Group(); raiz.add(teclado);
  caja(teclado, M.plataMate, 5.3, 0.2, 1.95, 0, 0.12, 0, 0.09);
  const luzTeclas = new Mesh(new PlaneGeometry(5.02, 1.68), new MeshBasicMaterial({ color: 0x2c5fc4 })); luzTeclas.rotation.x = -Math.PI / 2; luzTeclas.position.y = 0.226; teclado.add(luzTeclas);
  // Cada fila suma 15 unidades, como un teclado de verdad
  const filas = [Array(15).fill(1), [1.5, ...Array(12).fill(1), 1.5], [1.75, ...Array(11).fill(1), 2.25], [2.25, ...Array(10).fill(1), 1.75, 1], [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1]];
  const U = 5.02 / 15, teclas = [], porAncho = {};
  filas.forEach((f, r) => { let x = -5.02 / 2; f.forEach((w, i) => {
    const claro = (r === 0 && i === 0) || (r === 2 && i === f.length - 1);
    (porAncho[`${w}|${claro}`] ||= []).push({ x: x + (w * U) / 2, z: -0.672 + r * 0.336, w, y: 0, normal: w === 1 && r > 0 && r < 4 }); x += w * U;
  }); });
  const maniqui = new Object3D();
  Object.entries(porAncho).forEach(([k, lista]) => {
    const w = lista[0].w;
    const im = new InstancedMesh(new RoundedBoxGeometry(w * U - 0.05, 0.16, 0.286, 2, 0.04), k.endsWith('true') ? M.teclaClara : M.tecla, lista.length);
    im.castShadow = true; im.receiveShadow = true; teclado.add(im);
    lista.forEach((t, i) => { t.im = im; t.i = i; teclas.push(t); });
  });
  const ponerTecla = (t) => { maniqui.position.set(t.x, 0.3 - t.y, t.z); maniqui.updateMatrix(); t.im.setMatrixAt(t.i, maniqui.matrix); t.im.instanceMatrix.needsUpdate = true; };
  teclas.forEach(ponerTecla);
  const pulsables = teclas.filter((t) => t.normal);
  teclado.rotation.x = 0.045; teclado.position.set(-2.6, 0.06, 2.75);

  const raton = new Group(); raiz.add(raton);
  const gr = new SphereGeometry(1, 40, 28), pos = gr.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const c = 1 - 0.13 * Math.exp(-Math.pow((z + 0.1) * 2.4, 2));
    x = Math.sign(x) * Math.pow(Math.abs(x), 0.8) * 0.44 * c;
    y = y < 0 ? y * 0.05 : Math.pow(y, 0.85) * (0.4 + z * 0.09); pos.setXYZ(i, x, y, Math.sign(z) * Math.pow(Math.abs(z), 0.85) * 0.8);
  }
  gr.computeVertexNormals();
  const cuerpo = new Mesh(gr, M.negro); cuerpo.position.y = 0.09; cuerpo.castShadow = true; raton.add(cuerpo);
  const rueda = new Mesh(new CylinderGeometry(0.1, 0.1, 0.08, 24), M.plata); rueda.rotation.z = Math.PI / 2; rueda.position.set(0, 0.36, -0.42); raton.add(rueda);
  const tira = new Mesh(new TorusGeometry(0.17, 0.014, 8, 32), M.led); tira.rotation.x = -Math.PI / 2 + 0.12; tira.position.set(0, 0.5, 0.24); raton.add(tira);
  raton.position.set(1.75, 0.05, 2.75); raton.rotation.y = 0.12;

  // ---------- Cables: tubo + un pulso de luz que lo recorre ----------
  const pulsos = [];
  const cable = (puntos, vel, fase) => {
    const curva = new CatmullRomCurve3(puntos.map((a) => new Vector3(...a)), false, 'catmullrom', 0.35);
    const tubo = new Mesh(new TubeGeometry(curva, 90, 0.05, 8), std(T.cable, 0.2, 0.6)); tubo.castShadow = true; plataforma.add(tubo);
    const luz = new ShaderMaterial({
      uniforms: { t: { value: 0 }, color: { value: new Color(T.pulso) } }, transparent: true, depthWrite: false,
      vertexShader: 'varying float u; void main(){ u = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float u; uniform float t; uniform vec3 color; void main(){ float d = fract(t - u); float a = smoothstep(0.16, 0.0, d) * step(d, 0.16); gl_FragColor = vec4(color, a); }',
    });
    plataforma.add(new Mesh(new TubeGeometry(curva, 90, 0.062, 8), luz)); pulsos.push({ luz, vel, fase });
  };
  cable([[4.3, 0.5, -3.7], [3.6, 0.06, -4.1], [1.2, 0.06, -4.2], [-1.2, 0.06, -3.9], [-1.75, 0.5, -2.8], [-1.85, 1.6, -2.45]], 0.34, 0);
  cable([[3.62, 0.3, -0.6], [3.1, 0.06, 0.1], [2.3, 0.06, 0.75], [-0.6, 0.06, 0.85], [-2.4, 0.07, 1.05], [-2.6, 0.14, 1.85]], 0.42, 0.3);
  cable([[3.75, 0.3, 0.5], [3.3, 0.06, 0.95], [2.6, 0.06, 1.05], [2.0, 0.09, 1.35], [1.83, 0.16, 2.05]], 0.5, 0.6);

  // ---------- Halo detrás del conjunto ----------
  const lh = document.createElement('canvas'); lh.width = lh.height = 256;
  const g2 = lh.getContext('2d'), gra = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
  gra.addColorStop(0, `${T.halo}1)`); gra.addColorStop(0.4, `${T.halo}0.35)`); gra.addColorStop(1, `${T.halo}0)`);
  g2.fillStyle = gra; g2.fillRect(0, 0, 256, 256);
  const halo = new Sprite(new SpriteMaterial({ map: new CanvasTexture(lh), transparent: true, opacity: T.haloOp, depthWrite: false, blending: tema === 'claro' ? NormalBlending : AdditiveBlending }));
  halo.scale.set(20, 12, 1); halo.position.set(0.4, 2.6, -9); scene.add(halo);

  // Polvo en suspensión
  const motas = new Group(); raiz.add(motas);
  const gm = new CapsuleGeometry(0.014, 0.02, 2, 6);
  for (let i = 0; i < (ligera ? 14 : 30); i++) { const m = new Mesh(gm, M.led); m.userData = { x: Math.sin(i * 12.9) * 6.6, z: Math.cos(i * 78.2) * 4.4, v: 0.12 + (i % 5) * 0.05, f: i * 0.37 }; motas.add(m); }

  // ---------- Etiquetas HTML ----------
  const anclas = { monitor: [monitor, -MW / 2 + 0.1, MY + MH / 2 + 0.05, 0], torre: [torre, TW / 2, TH + 0.25, TD / 2 - 0.2], teclado: [teclado, -2.55, 0.35, 0.95] };
  const marcas = etiquetas.filter((e) => anclas[e.ancla]).map(({ el, ancla }) => {
    const [padre, x, y, z] = anclas[ancla]; const o = new Object3D(); o.position.set(x, y, z); padre.add(o); return { el, o };
  });
  const v = new Vector3();
  let ancho = 1, alto = 1;
  function etiquetar(visible) {
    marcas.forEach(({ el, o }) => {
      o.getWorldPosition(v).project(camera);
      const x = (v.x * 0.5 + 0.5) * ancho, y = (-v.y * 0.5 + 0.5) * alto;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.opacity = visible ? '1' : '0';
    });
  }

  // ---------- Montaje de entrada: cada pieza cae en su sitio ----------
  const piezas = [[plataforma, 0, -3], [monitor, 0.35, 5], [torre, 0.55, 6], [mesa, 0.75, 2.5], [teclado, 0.85, 3.5], [raton, 1.0, 3.5]];
  piezas.forEach((a) => a.push(a[0].position.y));

  // ---------- Movimiento ----------
  const raton2 = { x: 0, y: 0 }, giro = { x: 0, y: 0, scroll: 0, arrastre: 0, inercia: 0 };
  const alMover = (e) => { raton2.x = (e.clientX / innerWidth) * 2 - 1; raton2.y = (e.clientY / innerHeight) * 2 - 1; };
  let agarre = null;
  const alAgarrar = (e) => { if (e.pointerType === 'mouse' && e.button === 0) { agarre = e.clientX; canvas.setPointerCapture(e.pointerId); } };
  const alArrastrar = (e) => { if (agarre !== null) { giro.inercia += (e.clientX - agarre) * 0.0012; agarre = e.clientX; } };
  const alSoltar = () => { agarre = null; };
  addEventListener('pointermove', alMover, { passive: true });
  canvas.addEventListener('pointerdown', alAgarrar); canvas.addEventListener('pointermove', alArrastrar);
  canvas.addEventListener('pointerup', alSoltar); canvas.addEventListener('pointercancel', alSoltar);

  let t = 0, ultimaTex = -1;
  function pintar(dt) {
    t += dt;
    piezas.forEach(([g, t0, dy, y]) => { const k = suave((t - t0) / 1.15); g.position.y = y + dy * (1 - k); g.visible = t >= t0; });
    const enc = suave((t - 1.7) / 0.5); visor.color.setScalar(enc); brillo.intensity = 9 * enc;
    halo.material.opacity = T.haloOp * suave(t / 2);

    giro.x += (raton2.x * 0.15 - giro.x) * Math.min(1, dt * 3.2);
    giro.y += (raton2.y * 0.05 - giro.y) * Math.min(1, dt * 3.2);
    giro.arrastre += giro.inercia * 0.2; giro.inercia *= 0.8; if (agarre === null) giro.arrastre *= Math.pow(0.35, dt);
    const s = Math.min(1, Math.max(0, scrollY / Math.max(1, innerHeight))); giro.scroll += (s - giro.scroll) * Math.min(1, dt * 6);
    raiz.rotation.y = -0.47 + Math.sin(t * 0.42) * 0.045 + giro.x + giro.arrastre + giro.scroll * 0.55 - 0.9 * (1 - suave(t / 2.4));
    raiz.rotation.x = giro.y + giro.scroll * 0.16;
    raiz.position.y = Math.sin(t * 0.8) * 0.09;

    ventiladores.forEach((a, i) => { a.rotation.z -= dt * (7 + (i % 3)); });
    pulsos.forEach((c) => { c.luz.uniforms.t.value = t * c.vel + c.fase; });
    motas.children.forEach((m) => { const q = m.userData, y = (t * q.v + q.f) % 5.6; m.position.set(q.x + Math.sin(t * 0.4 + q.f) * 0.3, y + 0.2, q.z); m.scale.setScalar(Math.sin((y / 5.6) * Math.PI)); });

    const tp = Math.max(0, t - 2) % DURACION;
    const pul = t > 2 ? pantalla.tecla(tp) : null;
    const activa = pul ? pulsables[(pul.letra * 7 + pul.n * 3) % pulsables.length] : null;
    teclas.forEach((k) => { const obj = k === activa ? 0.075 : 0; if (Math.abs(k.y - obj) > 0.002) { k.y += (obj - k.y) * Math.min(1, dt * 34); ponerTecla(k); } });
    if (t - ultimaTex > 1 / 24 || t < ultimaTex) { ultimaTex = t; pantalla.dibujar(tp); tex.needsUpdate = true; }

    raiz.updateMatrixWorld();
    etiquetar(t > 2.3);
    renderer.render(scene, camera);
  }

  function medir() {
    ancho = canvas.clientWidth || 1; alto = canvas.clientHeight || 1;
    renderer.setSize(ancho, alto, false);
    camera.aspect = ancho / alto;
    // La plataforma entera entra siempre, también en pantallas estrechas
    const d = Math.max(32, 48.5 / camera.aspect);
    camera.position.set(0, 2 + d * 0.4, d * 0.92); camera.lookAt(0, 1.85, 0); camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => { medir(); if (!marcha) pintar(0); }); 

  let marcha = false, raf = 0, antes = 0, lentos = 0;
  function bucle(ahora) {
    if (!marcha) return;
    raf = requestAnimationFrame(bucle);
    const ms = ahora - antes; antes = ahora;
    // Si el equipo va justo, baja la resolución en vez de ir a tirones
    lentos = ms > 30 ? lentos + 1 : Math.max(0, lentos - 1);
    if (lentos > 40 && dpr > 0.8) { dpr = Math.max(0.75, dpr * 0.75); renderer.setPixelRatio(dpr); medir(); lentos = 0; }
    pintar(Math.min(ms, 60) / 1000);
  }
  medir(); ro.observe(canvas);

  return {
    mover(si) { if (si === marcha) return; marcha = si; if (si) { antes = performance.now(); raf = requestAnimationFrame(bucle); } else cancelAnimationFrame(raf); },
    // Fotograma suelto en el segundo t (vista fija y capturas)
    fotograma(seg) { t = seg; giro.scroll = 0; pintar(0); pintar(0); },
    destruir() {
      this.mover(false); ro.disconnect(); removeEventListener('pointermove', alMover);
      canvas.removeEventListener('pointerdown', alAgarrar); canvas.removeEventListener('pointermove', alArrastrar);
      canvas.removeEventListener('pointerup', alSoltar); canvas.removeEventListener('pointercancel', alSoltar);
      scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
      entorno.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
