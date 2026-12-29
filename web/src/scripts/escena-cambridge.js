// C1 de Cambridge: un libro abierto del que salen una capilla gótica y el río Cam
// con su barca. Cada destreza del examen mueve una parte del libro.
import { AdditiveBlending, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry, Sprite, SpriteMaterial, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { N, NARANJA, AMBAR } from './colores.js';
import { caja, crearTaller, lienzo, pieza, placa, rebote, std, suave } from './taller.js';

// Altura de la página según la distancia al lomo
const H = (x) => { const a = Math.min(1, Math.abs(x) / 4.7); return 0.2 + 0.5 * Math.pow(Math.sin(Math.min(1, a * 3.2) * Math.PI / 2), 0.9) - 0.2 * a * a; };
const cauce = (z) => 2.65 + Math.sin(z * 0.85 + 0.6) * 0.42;

export function crear(canvas, opts) {
  const W = crearTaller(canvas, { ...opts, PX: 12.6, PZ: 9, giro: -0.4, alto: 1.5, encuadre: 41 });
  const { raiz, M } = W;
  const piedra = std(0xeadfc8, 0, 0.82), piedra2 = std(0xd2c4a6, 0, 0.85), papel = std(0xf6f3ea, 0, 0.9), tapa = std(0xb8500f, 0.15, 0.5), tinta = std(N.renglon, 0, 0.9), madera = std(0x8a5a34, 0, 0.6);
  const cristal = std(0xffd890, 0, 0.4, { emissive: 0xffb84a, emissiveIntensity: 1.1 });

  // ---------- Libro ----------
  const libro = new Group(); raiz.add(libro);
  placa(libro, tapa, 10.2, 0.16, 6.9, 0.3, 0, 0.02, 0, 0.03);
  [-1, 1].forEach((s) => {
    const f = new Shape(); f.moveTo(0, 0.16); for (let i = 0; i <= 40; i++) f.lineTo(s * (i / 40) * 4.75, H((i / 40) * 4.75)); f.lineTo(s * 4.82, 0.16); f.lineTo(0, 0.16);
    const g = new ExtrudeGeometry(f, { depth: 6.3, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -3.15); pieza(libro, g, papel, 0, 0, 0);
  });
  // Renglones que siguen la curva de la página
  const renglon = (x0, x1, z) => { const c = []; for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10; c.push(new Vector3(x, H(x) + 0.004, z)); } const m = new Mesh(new TubeGeometry(new CatmullRomCurve3(c), 14, 0.018, 5), tinta); libro.add(m); };
  for (let i = 0; i < 5; i++) renglon(-4.35, -2.35 - (i === 4 ? 0.9 : (i % 2) * 0.25), 1.35 + i * 0.33);

  // ---------- Maqueta que se despliega ----------
  const maqueta = new Group(); raiz.add(maqueta);
  const ojiva = (w, h) => { const f = new Shape(), a = w / 2; f.moveTo(-a, 0); f.lineTo(a, 0); f.lineTo(a, h * 0.58); f.quadraticCurveTo(a, h * 0.84, 0, h); f.quadraticCurveTo(-a, h * 0.84, -a, h * 0.58); f.lineTo(-a, 0); return f; };
  const capilla = new Group(); capilla.position.set(-2.4, H(2.4) - 0.04, -1.55); maqueta.add(capilla);
  const CW = 1.75, CL = 2.7, CH = 2.05;
  caja(capilla, piedra, CW, CH, CL, 0, CH / 2, 0, 0.02);
  caja(capilla, piedra2, CW + 0.12, 0.09, CL + 0.12, 0, 0.05, 0, 0.02);
  const tejado = new Shape(); tejado.moveTo(-CW / 2 + 0.08, 0); tejado.lineTo(CW / 2 - 0.08, 0); tejado.lineTo(0, 0.42);
  const gt = new ExtrudeGeometry(tejado, { depth: CL - 0.2, bevelEnabled: false }); gt.translate(0, 0, -CL / 2 + 0.1); pieza(capilla, gt, std(0x6e655c, 0.3, 0.55), 0, CH, 0);
  for (let i = 0; i < 6; i++) caja(capilla, piedra, 0.16, 0.17, 0.12, -CW / 2 + 0.24 + i * 0.255, CH + 0.08, CL / 2 - 0.06, 0.01);
  for (let i = 0; i < 9; i++) caja(capilla, piedra, 0.12, 0.15, 0.17, CW / 2 - 0.06, CH + 0.07, CL / 2 - 0.24 - i * 0.28, 0.01);
  [[-1, 1, 1], [1, 1, 1], [1, -1, 0.92], [-1, -1, 0.92]].forEach(([sx, sz, k]) => {
    const x = sx * CW / 2, z = sz * CL / 2, h = 2.95 * k;
    pieza(capilla, new CylinderGeometry(0.2, 0.22, h, 8), piedra, x, h / 2, z); pieza(capilla, new CylinderGeometry(0.245, 0.245, 0.08, 8), piedra2, x, h - 0.26, z);
    pieza(capilla, new ConeGeometry(0.2, 0.5, 8), piedra2, x, h + 0.24, z); pieza(capilla, new SphereGeometry(0.05, 12, 10), M.plata, x, h + 0.52, z);
  });
  const vent = (w, h, x, y, z, ry) => { const g = new Group(); g.position.set(x, y, z); g.rotation.y = ry; capilla.add(g); g.add(new Mesh(new ShapeGeometry(ojiva(w, h), 10), cristal));
    const n = w > 0.6 ? 4 : 2; for (let i = 1; i < n; i++) { const px = -w / 2 + w * i / n; const alt = h * (0.98 - Math.abs(px / w) * 0.55); caja(g, piedra2, 0.025, alt, 0.03, px, alt / 2, 0.01, 0.005); } caja(g, piedra2, w, 0.03, 0.03, 0, h * 0.42, 0.01, 0.005); };
  vent(0.98, 1.25, 0, 0.72, CL / 2 + 0.005, 0);
  const puerta = new Mesh(new ShapeGeometry(ojiva(0.36, 0.52), 10), madera); puerta.position.set(0, 0.06, CL / 2 + 0.008); capilla.add(puerta);
  for (let i = 0; i < 4; i++) { const z = CL / 2 - 0.5 - i * 0.57; vent(0.32, 1.2, CW / 2 + 0.005, 0.5, z, Math.PI / 2); if (i < 3) { caja(capilla, piedra, 0.22, 1.75, 0.12, CW / 2 + 0.08, 0.87, z - 0.285, 0.02); pieza(capilla, new ConeGeometry(0.08, 0.34, 4), piedra2, CW / 2 + 0.1, 1.9, z - 0.285); } }

  // Río: sigue la curva de la página y cae por el borde del libro
  const gp = [], gu = [], gi = [], NZ = 50;
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= 8; i++) { const z = -3.15 + 6.3 * j / NZ, x = cauce(z) + (i / 8 - 0.5) * 1.35; gp.push(x, H(x) + 0.022, z); gu.push(i / 8, j / NZ); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < 8; i++) { const a = j * 9 + i; gi.push(a, a + 9, a + 1, a + 1, a + 9, a + 10); }
  const ultimo = NZ * 9, base = gp.length / 3;
  for (let j = 0; j <= 8; j++) for (let i = 0; i <= 8; i++) { const k = j / 8, o = (ultimo + i) * 3; gp.push(gp[o], gp[o + 1] * (1 - k) + 0.02 * k, 3.15 + Math.sin(k * Math.PI / 2) * 0.45); gu.push(i / 8, 1 + k * 0.22); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const a = base + j * 9 + i; gi.push(a, a + 9, a + 1, a + 1, a + 9, a + 10); }
  const gRio = new BufferGeometry(); gRio.setAttribute('position', new Float32BufferAttribute(gp, 3)); gRio.setAttribute('uv', new Float32BufferAttribute(gu, 2)); gRio.setIndex(gi);
  const agua = new ShaderMaterial({ uniforms: { t: { value: 0 } }, side: DoubleSide,
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 u; uniform float t; void main(){ float o = sin(u.y*70.0 - t*4.0 + sin(u.x*9.0 + t)*1.6); float l = smoothstep(0.86, 1.0, o) * 0.55; float b = smoothstep(0.0, 0.1, u.x) * smoothstep(1.0, 0.9, u.x); vec3 c = mix(vec3(0.62,0.80,1.0), mix(vec3(0.12,0.36,0.88), vec3(0.24,0.55,1.0), u.x*0.6 + 0.2*o), b); c += l*b; gl_FragColor = vec4(c, 1.0); }' });
  libro.add(new Mesh(gRio, agua));

  // Puente de piedra
  const PZb = -0.95, puente = new Group(); puente.position.set(cauce(PZb), H(2.6) - 0.06, PZb); maqueta.add(puente);
  const pf = new Shape(); pf.moveTo(-1.35, 0); pf.lineTo(-1.35, 0.42); pf.quadraticCurveTo(0, 1.42, 1.35, 0.42); pf.lineTo(1.35, 0); pf.lineTo(0.78, 0); pf.absarc(0, 0, 0.78, 0, Math.PI, false); pf.lineTo(-1.35, 0);
  const gpu = new ExtrudeGeometry(pf, { depth: 0.6, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 24 }); gpu.translate(0, 0, -0.3); pieza(puente, gpu, piedra, 0, 0, 0);
  [-0.32, 0.32].forEach((z) => { const c = []; for (let i = 0; i <= 12; i++) { const x = -1.35 + 2.7 * i / 12; c.push(new Vector3(x, 0.55 + 0.5 * (1 - (x / 1.35) ** 2), z)); } const m = new Mesh(new TubeGeometry(new CatmullRomCurve3(c), 30, 0.055, 8), piedra2); m.castShadow = true; puente.add(m); });

  // Barca (punt) con su barquero
  const barca = new Group(); maqueta.add(barca);
  placa(barca, madera, 0.4, 0.13, 1.5, 0.1, 0, 0, 0, 0.02); placa(barca, std(0x5b3a20, 0, 0.7), 0.28, 0.02, 1.3, 0.06, 0, 0.125, 0, 0.004);
  const gente = new Group(); gente.position.set(0, 0.13, -0.52); barca.add(gente);
  pieza(gente, new CapsuleGeometry(0.075, 0.22, 4, 12), std(0xf4f6fb, 0, 0.7), 0, 0.2, 0); pieza(gente, new SphereGeometry(0.075, 16, 12), std(0xe9b48f, 0, 0.7), 0, 0.44, 0);
  pieza(gente, new CylinderGeometry(0.13, 0.13, 0.02, 20), std(0xe7cf8c, 0, 0.8), 0, 0.5, 0); pieza(gente, new CylinderGeometry(0.075, 0.075, 0.06, 20), std(0xe7cf8c, 0, 0.8), 0, 0.53, 0);
  const pertiga = pieza(gente, new CylinderGeometry(0.014, 0.014, 1.5, 6), madera, 0.12, 0.35, 0);
  // Árboles
  const hoja = std(0x35a57d, 0, 0.85), arboles = [];
  [[-4.15, -2.2, 0.5], [-0.75, -2.5, 0.46], [-0.9, 0.55, 0.34], [4.25, -2.35, 0.48], [4.35, 0.75, 0.4], [1.35, 1.3, 0.3], [4.2, 2.3, 0.3]].forEach(([x, z, r]) => {
    const a = new Group(); a.position.set(x, H(x), z); maqueta.add(a); pieza(a, new CylinderGeometry(r * 0.13, r * 0.17, r * 1.3, 8), madera, 0, r * 0.6, 0);
    pieza(a, new SphereGeometry(r, 20, 16), hoja, 0, r * 1.75, 0); pieza(a, new SphereGeometry(r * 0.7, 18, 14), hoja, r * 0.6, r * 1.4, r * 0.2); arboles.push(a);
  });

  // ---------- Destrezas ----------
  // Reading: la maqueta se pliega, pasa la página y vuelve a salir
  const eje = new Group(); eje.position.y = 0.3; raiz.add(eje); const gpa = new PlaneGeometry(4.7, 6.2, 16, 1); gpa.rotateX(-Math.PI / 2); gpa.translate(2.35, 0, 0);
  const hojaP = new Mesh(gpa, std(0xffffff, 0, 0.9, { side: DoubleSide })); hojaP.castShadow = true; eje.add(hojaP); const orig = gpa.attributes.position.array.slice(); eje.visible = false;
  // Writing: la pluma escribe C1 sobre la página
  const trazo = (p) => { const m = new Mesh(new TubeGeometry(new CatmullRomCurve3(p), 90, 0.05, 8), new MeshBasicMaterial({ color: 0xc9560c })); m.geometry.setDrawRange(0, 0); libro.add(m); return { m, c: new CatmullRomCurve3(p), n: m.geometry.index.count }; };
  const sobre = (x, z) => new Vector3(x, H(x) + 0.03, z), cs = []; for (let i = 0; i <= 14; i++) { const a = 0.75 + i / 14 * 4.75; cs.push(sobre(-1.5 + Math.cos(a) * 0.5, 2.05 - Math.sin(a) * 0.72)); }
  const T1 = trazo(cs), T2 = trazo([sobre(-0.86, 1.62), sobre(-0.68, 1.45), sobre(-0.56, 1.32), sobre(-0.56, 1.7), sobre(-0.56, 2.2), sobre(-0.56, 2.76)]);
  const pluma = new Group(); raiz.add(pluma); const cp = new Group(); cp.rotation.set(-0.45, 0, -0.5); pluma.add(cp);
  pieza(cp, new ConeGeometry(0.09, 0.34, 16), M.plata, 0, 0.17, 0).rotation.x = Math.PI; pieza(cp, new CylinderGeometry(0.13, 0.1, 1.0, 20), std(NARANJA, 0.3, 0.3), 0, 0.84, 0); pieza(cp, new CylinderGeometry(0.135, 0.135, 0.07, 20), M.plata, 0, 1.36, 0); pieza(cp, new CapsuleGeometry(0.115, 0.6, 6, 18), std(NARANJA, 0.3, 0.3), 0, 1.72, 0);
  // Listening: ondas que salen de la capilla
  const ondas = [0, 1, 2, 3].map(() => { const m = new Mesh(new TorusGeometry(1, 0.022, 8, 60), new MeshBasicMaterial({ color: AMBAR, transparent: true, opacity: 0, depthWrite: false })); m.position.set(-2.4, 3.9, -1.3); raiz.add(m); return m; });
  // Speaking: bocadillos
  const bocadillo = (txt) => { const tx = lienzo(512, 200, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(8, 8, w - 16, 136, 60); c.fill(); c.beginPath(); c.moveTo(180, 130); c.lineTo(168, 190); c.lineTo(250, 130); c.fill(); c.fillStyle = N.tinta; c.font = '600 58px "Instrument Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, 78); }); const s = new Sprite(new SpriteMaterial({ map: tx, transparent: true, depthTest: false })); s.renderOrder = 5; raiz.add(s); return s; };
  const frases = ['Hello there!', 'Mind the bridge', 'Lovely, isn’t it?'].map(bocadillo);

  const orden = ['reading', 'writing', 'listening', 'speaking'], dur = { reading: 3.4, writing: 4.6, listening: 3.6, speaking: 4.4 };
  let act = null, t0 = 0, tocado = false, sig = 0, avisar = opts.alCambiar || (() => {});
  const lanzar = (n) => { act = n; t0 = W.t; avisar(n); };
  const campana = () => { try { const A = new AudioContext(), g = A.createGain(); g.connect(A.destination); [523, 1046, 1396, 2093].forEach((f, i) => { [0, 0.75].forEach((r) => { const o = A.createOscillator(), e = A.createGain(); o.frequency.value = f * (r ? 0.8 : 1); o.connect(e); e.connect(g); e.gain.setValueAtTime(0.05 / (i + 1), A.currentTime + r); e.gain.exponentialRampToValueAtTime(0.0001, A.currentTime + r + 2.2 / (1 + i * 0.4)); o.start(A.currentTime + r); o.stop(A.currentTime + r + 2.4); }); }); setTimeout(() => A.close(), 3600); } catch { /* sin sonido */ } };
  W.pulsables.push(capilla, barca, puente, pluma, libro);
  W.alPulsar((o) => { tocado = true; const n = o === capilla ? 'listening' : o === barca || o === puente ? 'speaking' : o === pluma ? 'writing' : 'reading'; if (n === 'listening') campana(); lanzar(n); });

  W.empezar((t, dt) => {
    libro.position.y = 4 * (1 - rebote((t - 0.3) / 0.9)); libro.visible = t > 0.3;
    if (!tocado && !act && t > 3 && t - t0 > 1.4) lanzar(orden[sig++ % 4]);
    const e = act ? t - t0 : 0; if (act && e > dur[act]) { act = null; t0 = t; avisar(null); }

    // Despliegue: al entrar y al pasar página
    let k = rebote((t - 1) / 1.1);
    if (act === 'reading') { k = e < 0.6 ? 1 - suave(e / 0.6) : e < 2 ? 0 : rebote((e - 2) / 1.1); }
    maqueta.scale.set(1, Math.max(0.001, k), 1); maqueta.visible = t > 1 && k > 0.004; maqueta.position.y = libro.position.y;
    const pg = act === 'reading' ? Math.min(1, Math.max(0, (e - 0.55) / 1.4)) : 0; eje.visible = pg > 0 && pg < 1;
    if (eje.visible) { const q = pg * pg * (3 - 2 * pg); eje.rotation.z = q * Math.PI; const a = gpa.attributes.position; for (let i = 0; i < a.count; i++) { const x = orig[i * 3]; a.setY(i, orig[i * 3 + 1] + Math.sin(x / 4.7 * Math.PI) * 0.75 * Math.sin(q * Math.PI) + 0.38 * Math.min(1, x) * Math.cos(q * Math.PI)); } a.needsUpdate = true; gpa.computeVertexNormals(); }

    // Pluma
    const w = act === 'writing' ? e : -1, a1 = Math.min(1, Math.max(0, (w - 0.4) / 1.5)), a2 = Math.min(1, Math.max(0, (w - 2.1) / 0.8));
    if (act === 'writing') { T1.m.geometry.setDrawRange(0, Math.floor(T1.n * a1 / 3) * 3); T2.m.geometry.setDrawRange(0, Math.floor(T2.n * a2 / 3) * 3); }
    else if (act === 'reading' || t < 2) { T1.m.geometry.setDrawRange(0, 0); T2.m.geometry.setDrawRange(0, 0); }
    const reposo = new Vector3(0.75, 1.15 + Math.sin(t * 1.6) * 0.12, 2.5), punta = a2 > 0 ? T2.c.getPoint(a2) : T1.c.getPoint(a1);
    const m = w >= 0 ? suave(w / 0.4) * (1 - suave((w - 3.3) / 0.9)) : 0; pluma.position.copy(reposo).lerp(punta, m); pluma.visible = t > 1.6; pluma.rotation.y = Math.sin(t * 0.9) * 0.25 * (1 - m);

    // Campanas
    ondas.forEach((o, i) => { const q = act === 'listening' ? (e * 0.75 - i * 0.28) : -1, v = q > 0 && q < 1.4 ? q / 1.4 : 0; o.visible = v > 0; o.scale.setScalar(0.3 + v * 3.2); o.material.opacity = (1 - v) * 0.95; });
    cristal.emissiveIntensity = 1.05 + Math.sin(t * 2.4) * 0.15 + (act === 'listening' ? Math.abs(Math.sin(e * 4.2)) * 2.2 : 0);
    capilla.rotation.z = act === 'listening' ? Math.sin(e * 13) * 0.014 * (1 - e / 3.6) : 0;

    // Barca: baja el río, vuelve a empezar y rema
    const z = 2.55 - ((t * 0.34 + 2.4) % 5.3), zz = -z; const bx = cauce(zz); barca.position.set(bx, H(bx) + 0.02 + Math.sin(t * 2.2) * 0.012, zz); barca.rotation.y = Math.atan(Math.cos(zz * 0.85 + 0.6) * 0.357); barca.rotation.z = Math.sin(t * 1.7) * 0.03;
    const borde = Math.min(1, (zz + 2.7) / 0.35, (2.6 - zz) / 0.35); barca.scale.setScalar(Math.max(0.001, borde)); pertiga.rotation.x = 0.25 + Math.sin(t * 1.8) * 0.3; gente.rotation.x = Math.sin(t * 1.8) * 0.08;
    frases.forEach((s, i) => { const q = act === 'speaking' ? e - i * 1.35 : -1, v = q > 0 && q < 1.5 ? rebote(q / 0.35) * (1 - suave((q - 1.2) / 0.3)) : 0; s.visible = v > 0.01; s.scale.set(2.5 * v, 0.98 * v, 1); s.position.set(barca.position.x + 0.55, barca.position.y + 1.55 + q * 0.12, barca.position.z); });
    arboles.forEach((a, i) => { a.rotation.z = Math.sin(t * 1.3 + i) * 0.045; }); agua.uniforms.t.value = t;
  });
  return Object.assign(W.api, { accion(n) { tocado = true; if (n === 'listening') campana(); lanzar(n); } });
}
