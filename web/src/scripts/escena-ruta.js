// Preparación del eJPT: una ruta de cinco islas, una por bloque. Un caminante la
// recorre de la primera a la última y al final le espera la medalla.
import { CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { AMBAR, N, NARANJA, VERDE } from './colores.js';
import { cNaranja, cVerde, caja, crearTaller, lienzo, pieza, rebote, std, suave } from './taller.js';

const SITIOS = [[-4.7, 2.0], [-2.75, -2.2], [0.05, 1.9], [2.7, -2.2], [4.75, 2.0]];
const BLOQUES = ['Enumeración: mirar bien antes de tocar nada.', 'Servicios: qué hay detrás de cada puerto.', 'Explotación: entrar y subir hasta arriba.', 'Pivoting: cruzar a la red que no se ve.', 'Web: formularios, subidas y fallos.'];

export function crear(canvas, opts) {
  const W = crearTaller(canvas, { ...opts, PX: 13.4, PZ: 8.4, giro: -0.24, alto: 1.55, encuadre: 41 });
  const { raiz, M, claro } = W, decir = opts.alCambiar || (() => {});
  const luz = (c, extra) => new MeshBasicMaterial({ color: c, toneMapped: false, ...extra });
  const hierba = std(0x1f9d74, 0, 0.9, { envMapIntensity: 0.35 }), tierra = std(0x6a5247, 0, 0.9), roca = std(claro ? N.rocaClaro : N.rocaOscuro, 0.05, 0.85), blanco = std(N.papel, 0.05, 0.5), naranja = std(NARANJA, 0.15, 0.4), ambar = std(AMBAR, 0.15, 0.4), oscuro = std(N.forjaOscuro, 0.3, 0.45);
  const lNaranja = luz(NARANJA), lVerde = luz(VERDE);
  const cil = (p, m, a, b, h, x, y, z, s = 28) => pieza(p, new CylinderGeometry(a, b, h, s), m, x, y, z);
  const plano = (p, map, w, h, x, y, z) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, toneMapped: false, transparent: true })); m.position.set(x, y, z); p.add(m); return m; };

  // ---------- Islas ----------
  const islas = SITIOS.map(([x, z], i) => {
    const g = new Group(); g.position.set(x, 0, z); raiz.add(g); const c = new Group(); g.add(c);
    cil(c, hierba, 1.5, 1.46, 0.2, 0, 0, 0, 48); cil(c, tierra, 1.44, 0.95, 0.42, 0, -0.31, 0, 9); cil(c, roca, 0.95, 0.3, 0.4, 0, -0.71, 0, 8);
    const aro = new Mesh(new TorusGeometry(1.5, 0.035, 8, 64), luz(NARANJA)); aro.rotation.x = Math.PI / 2; aro.position.y = 0.09; c.add(aro);
    const m = new Group(); m.position.y = 0.1; c.add(m); g.userData.i = i; W.pulsables.push(g); return { g, c, m, aro, x, z, a: 0 };
  });
  const [I1, I2, I3, I4, I5] = islas.map((e) => e.m);
  const arbol = (p, x, z, s) => { const g = new Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g); cil(g, std(0x8a6a4f, 0, 0.8), 0.06, 0.09, 0.5, 0, 0.25, 0, 8); pieza(g, new ConeGeometry(0.36, 0.7, 9), hierba, 0, 0.7, 0); pieza(g, new ConeGeometry(0.27, 0.55, 9), hierba, 0, 1.05, 0); };
  arbol(I1, -0.95, -0.55, 0.95); arbol(I1, -1.1, 0.2, 0.7); arbol(I3, 1.0, -0.6, 0.9); arbol(I4, -1.1, 0.5, 0.65); arbol(I5, 1.15, -0.35, 0.8);

  // 1 · Enumeración: telescopio con su haz
  [0, 2.1, 4.2].forEach((a) => { const p = cil(I1, M.plataMate, 0.035, 0.045, 0.95, 0.2 + Math.cos(a) * 0.22, 0.44, Math.sin(a) * 0.22, 10); p.rotation.set(Math.sin(a) * 0.42, 0, -Math.cos(a) * -0.42); });
  const tele = new Group(); tele.position.set(0.2, 0.98, 0); I1.add(tele); const tubo = new Group(); tubo.rotation.z = -Math.PI / 2 + 0.3; tele.add(tubo);
  cil(tubo, blanco, 0.2, 0.15, 0.95, 0, 0.12, 0); cil(tubo, ambar, 0.24, 0.24, 0.2, 0, 0.62, 0); cil(tubo, M.mate, 0.09, 0.11, 0.24, 0, -0.45, 0); const cr = new Mesh(new CircleGeometry(0.2, 30), lNaranja); cr.rotation.x = -Math.PI / 2; cr.position.y = 0.725; tubo.add(cr);
  const haz = new Mesh(new ConeGeometry(0.62, 2.1, 40, 1, true), luz(N.crema, { transparent: true, opacity: claro ? 0.3 : 0.2, side: DoubleSide, depthWrite: false })); haz.rotation.x = Math.PI; haz.position.y = 1.78; tubo.add(haz);

  // 2 · Servicios: tres puertos que se abren por turnos
  const puertas = [['21', -0.88, 0.1, 0.35], ['80', 0, -0.35, 0], ['445', 0.88, 0.1, -0.35]].map(([n, x, z, r], i) => {
    const g = new Group(); g.position.set(x, 0, z); g.rotation.y = r; I2.add(g); caja(g, blanco, 0.76, 1.24, 0.16, 0, 0.62, 0, 0.07);
    const l = new Mesh(new PlaneGeometry(0.56, 1.02), luz([NARANJA, VERDE, AMBAR][i])); l.position.set(0, 0.55, 0.083); g.add(l);
    const b = new Group(); b.position.set(-0.28, 0.55, 0.11); g.add(b); caja(b, oscuro, 0.56, 1.02, 0.05, 0.28, 0, 0, 0.02); pieza(b, new SphereGeometry(0.04, 12, 10), M.plata, 0.47, -0.05, 0.05);
    plano(b, lienzo(160, 110, (c) => { c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 96px "Big Shoulders Display", sans-serif'; c.fillText(n, 80, 60); }), 0.46, 0.32, 0.28, 0.24, 0.03); return b;
  });

  // 3 · Explotación: un cohete que despega
  cil(I3, M.mate, 0.62, 0.7, 0.1, 0, 0.05, 0.15, 40); cil(I3, lNaranja, 0.5, 0.5, 0.015, 0, 0.108, 0.15, 40).castShadow = false;
  [0.95].forEach((x) => { caja(I3, M.plataMate, 0.1, 1.5, 0.1, -x, 0.75, 0.05, 0.02); [0.5, 1, 1.4].forEach((y) => caja(I3, M.plataMate, 0.42, 0.05, 0.06, -x + 0.24, y, 0.05, 0.01)); });
  const cohete = new Group(); I3.add(cohete); cil(cohete, blanco, 0.24, 0.29, 0.82, 0, 0.62, 0); pieza(cohete, new ConeGeometry(0.24, 0.42, 32), naranja, 0, 1.24, 0); pieza(cohete, new SphereGeometry(0.115, 20, 14), lNaranja, 0, 0.78, 0.21); const vent = new Mesh(new TorusGeometry(0.12, 0.026, 10, 28), M.plata); vent.position.set(0, 0.78, 0.265); cohete.add(vent);
  [0, 2.09, 4.19].forEach((a) => { const f = caja(cohete, naranja, 0.06, 0.38, 0.3, Math.sin(a + 0.5) * 0.32, 0.36, Math.cos(a + 0.5) * 0.32, 0.03); f.rotation.y = a + 0.5; });
  const fuego = pieza(cohete, new ConeGeometry(0.17, 0.6, 20), luz(0xffb347), 0, -0.08, 0); fuego.rotation.x = Math.PI; fuego.castShadow = false; const nube = [...Array(7)].map((_, i) => { const n = pieza(I3, new IcosahedronGeometry(0.2, 2), blanco, 0, 0, 0); n.castShadow = false; n.userData.a = i * 0.9; return n; });

  // 4 · Pivoting: un túnel bajo el muro
  I4.rotation.y = 0.75;
  for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) caja(I4, (f + k) % 3 ? roca : std(N.ladrillo, 0.05, 0.8), 0.24, 0.26, 0.5, 0, 0.14 + f * 0.28, -0.98 + k * 0.54 + (f % 2) * 0.14, 0.04);
  const via = new CatmullRomCurve3([[-1.0, 0.95, 0.35], [-0.85, 0.32, 0.35], [-0.55, -0.02, 0.35], [0, -0.1, 0.35], [0.55, -0.02, 0.35], [0.85, 0.32, 0.35], [1.0, 0.95, 0.35]].map((p) => new Vector3(...p)));
  const hoyos = [[-0.72, 0.7], [0.72, 2.4]].map(([x]) => { const t = new Mesh(new TorusGeometry(0.3, 0.075, 14, 36), M.plata); t.rotation.x = Math.PI / 2; t.position.set(x, 0.05, 0.35); t.castShadow = true; I4.add(t); const n = new Mesh(new CircleGeometry(0.28, 30), luz(N.noche)); n.rotation.x = -Math.PI / 2; n.position.set(x, 0.03, 0.35); I4.add(n); return t; });
  const paquete = caja(I4, lVerde, 0.24, 0.24, 0.24, 0, 0, 0, 0.05); caja(I4, oscuro, 0.42, 0.75, 0.42, 1.0, 0.375, -0.45, 0.07); [0.25, 0.45, 0.62].forEach((y) => caja(I4, lVerde, 0.24, 0.04, 0.02, 1.0, y, -0.235, 0.008));

  // 5 · Web: una ventana y la araña que la recorre
  const web = new Group(); web.position.set(-0.05, 0.86, -0.25); I5.add(web); caja(web, oscuro, 2.0, 1.36, 0.1, 0, 0, -0.06, 0.05); caja(web, M.plataMate, 0.9, 0.06, 0.5, 0, -0.76, 0, 0.02); caja(web, M.plataMate, 0.14, 0.2, 0.08, 0, -0.68, -0.05, 0.02);
  plano(web, lienzo(620, 420, (c) => {
    const r = (x, y, w, h, col, q) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); }; r(0, 0, 620, 420, N.noche, 34); r(0, 0, 620, 72, N.barra, [34, 34, 0, 0]); ['#ff5f57', '#febc2e', '#28c840'].forEach((x, i) => { c.fillStyle = x; c.beginPath(); c.arc(42 + i * 36, 36, 12, 0, 7); c.fill(); }); r(170, 20, 410, 32, N.noche, 16);
    r(60, 116, 300, 40, N.textoClaro, 12); r(60, 180, 500, 16, N.linea, 8); r(60, 212, 440, 16, N.linea, 8); r(60, 270, 330, 60, N.papel, 14); r(410, 270, 150, 60, NARANJA, 30); c.fillStyle = N.tinta; c.font = '500 30px "JetBrains Mono", monospace'; c.textBaseline = 'middle'; c.fillText('../../etc', 82, 301); r(60, 362, 260, 16, N.linea, 8);
  }), 1.92, 1.3, 0, 0, 0);
  const arana = new Group(); web.add(arana); pieza(arana, new SphereGeometry(0.15, 22, 16), ambar, 0, 0, 0.12); pieza(arana, new SphereGeometry(0.1, 20, 14), ambar, 0, 0.17, 0.12); [-0.04, 0.04].forEach((x) => pieza(arana, new SphereGeometry(0.028, 10, 8), luz(0xffffff), x, 0.21, 0.205));
  const patas = [...Array(8)].map((_, i) => { const s = i < 4 ? -1 : 1, k = i % 4, p = new Group(); p.position.set(s * 0.1, 0.1 - k * 0.07, 0.12); arana.add(p); const c = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(s * 0.14, 0.05 - k * 0.03, 0.1), new Vector3(s * 0.26, 0.1 - k * 0.08, -0.09)]); p.add(new Mesh(new TubeGeometry(c, 12, 0.017, 6), ambar)); return p; });

  // ---------- Camino de piedras ----------
  const H = 0.95, piedras = [];
  for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) {
    const [ax, az] = SITIOS[i], [bx, bz] = SITIOS[i + 1], d = Math.hypot(bx - ax, bz - az), f = (1.72 + k * (d - 3.44) / 4) / d;
    const m = luz(N.ladrillo), g = new Group(); g.position.set(ax + (bx - ax) * f, 0, az + (bz - az) * f); raiz.add(g); cil(g, roca, 0.2, 0.15, 0.14, 0, 0, 0, 20); cil(g, m, 0.135, 0.135, 0.02, 0, 0.075, 0, 20).castShadow = false; piedras.push({ g, m, p: i + f, y: H - 0.1 + Math.sin(k / 4 * Math.PI) * 0.22 });
  }

  // ---------- Caminante y medalla ----------
  const yo = new Group(); raiz.add(yo); pieza(yo, new CapsuleGeometry(0.17, 0.2, 6, 20), naranja, 0, 0.32, 0); pieza(yo, new SphereGeometry(0.17, 24, 18), blanco, 0, 0.7, 0); const vis = pieza(yo, new SphereGeometry(0.135, 20, 14), M.mate, 0.06, 0.71, 0); vis.scale.set(1, 0.72, 0.95); caja(yo, ambar, 0.16, 0.3, 0.26, -0.2, 0.36, 0, 0.05);
  const medalla = new Group(); raiz.add(medalla); const cara = lienzo(512, 512, (c) => { const g = c.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, NARANJA); g.addColorStop(1, AMBAR); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.strokeStyle = N.tinta; c.lineWidth = 10; c.beginPath(); c.arc(256, 256, 214, 0, 7); c.stroke(); c.fillStyle = N.tinta; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 220px "Big Shoulders Display", sans-serif'; c.fillText('eJPT', 256, 266); });
  const mc = std(0xffffff, 0.25, 0.35, { map: cara }), moneda = new Mesh(new CylinderGeometry(0.98, 0.98, 0.16, 60), [M.plata, mc, mc]); moneda.rotation.set(Math.PI / 2, Math.PI / 2, 0); moneda.castShadow = true; medalla.add(moneda, new Mesh(new TorusGeometry(1, 0.07, 14, 70), M.plata));

  // ---------- Recorrido ----------
  let activa = -1, meta = 0, pos = 0, tocado = false, espera = 2.8, fin = -99; const gris = new Color(claro ? N.ledClaro : N.ledOscuro);
  function ir(i) { activa = i; meta = i; fin = -99; decir(i, BLOQUES[i]); }
  W.alPulsar((g) => { tocado = true; ir(g.userData.i); });
  const altura = (p) => { const f = p % 1, d = Math.hypot(...[0, 1].map((k) => SITIOS[Math.min(4, (p | 0) + 1)][k] - SITIOS[p | 0][k])) || 1, r = 1.6 / d; return f > r && f < 1 - r ? H + Math.sin((f - r) / (1 - 2 * r) * Math.PI) * 0.22 - 0.02 : H + 0.1; };

  W.empezar((t, dt) => {
    if (!tocado && t > espera) { ir((activa + 1) % 5); espera = t + 4.6; }
    const antes = pos; pos += Math.max(-dt * 1.15, Math.min(dt * 1.15, meta - pos)); const anda = Math.abs(pos - antes) > 1e-5; if (!anda && activa === 4 && fin < 0) fin = t;
    islas.forEach((e, i) => {
      const n = 0.4 + i * 0.16; e.g.visible = t > n; e.a += ((i === activa ? 1 : 0) - e.a) * Math.min(1, dt * 5);
      e.c.position.y = H - 4 * (1 - rebote((t - n) / 0.9)) + Math.sin(t * 1.1 + i * 1.3) * 0.05 * (1 - e.a); e.m.scale.setScalar(rebote((t - n - 0.35) / 0.8) * (1 + e.a * 0.16)); e.aro.material.color.lerp(i === activa ? cVerde : i <= pos + 0.02 ? cNaranja : gris, Math.min(1, dt * 6)); e.aro.scale.setScalar(1 + e.a * (0.03 + Math.sin(t * 4) * 0.015));
    });
    piedras.forEach((s, i) => { s.g.scale.setScalar(Math.max(0.001, rebote((t - 1.2 - i * 0.045) / 0.6))); s.g.position.y = s.y + Math.sin(t * 1.4 + i) * 0.025; s.m.color.lerp(s.p <= pos ? cNaranja : gris, Math.min(1, dt * 8)); });
    const i0 = Math.min(3, pos | 0), f = pos - i0, A = SITIOS[i0], B = SITIOS[i0 + 1], lado = 1.12 * Math.sin(Math.min(1, Math.min(f, 1 - f) < 0.12 ? 1 - Math.min(f, 1 - f) / 0.12 : 0) * Math.PI / 2);
    yo.visible = t > 1.5; yo.scale.setScalar(Math.max(0.001, rebote((t - 1.5) / 0.6))); yo.position.set(A[0] + (B[0] - A[0]) * f + lado * 0.35, altura(Math.min(pos, 3.999)) + (anda ? Math.abs(Math.sin(t * 11)) * 0.12 : Math.abs(Math.sin(t * 2.4)) * 0.03), A[1] + (B[1] - A[1]) * f + lado);
    const giro = -Math.atan2((B[1] - A[1]) * Math.sign(meta - pos || 1), (B[0] - A[0]) * Math.sign(meta - pos || 1)); yo.rotation.y += Math.atan2(Math.sin((anda ? giro : -1.1) - yo.rotation.y), Math.cos((anda ? giro : -1.1) - yo.rotation.y)) * Math.min(1, dt * 8);
    // Miniescenas
    tele.rotation.y = 0.5 + Math.sin(t * 0.7) * 0.7;
    puertas.forEach((p, i) => { p.rotation.y = -1.75 * suave((Math.sin(t * 1.3 - i * 1.5) - 0.1) / 0.5); });
    const c = (t * 0.32) % 1, v = c < 0.35 ? 0 : c < 0.75 ? Math.pow((c - 0.35) / 0.4, 2) * 1.9 : 1.9 * (1 - suave((c - 0.75) / 0.25)); cohete.position.set(c < 0.35 && c > 0.2 ? Math.sin(t * 60) * 0.012 : 0, 0.14 + v, 0.15); const arde = c > 0.2 && c < 0.78; fuego.visible = arde; fuego.scale.set(1, 0.8 + Math.sin(t * 38) * 0.25, 1);
    nube.forEach((n, i) => { const q = (c - 0.24) / 0.4, s = q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0; n.scale.setScalar(Math.max(0.001, s * (0.8 + (i % 3) * 0.25))); n.position.set(Math.cos(n.userData.a) * (0.2 + q * 0.75), 0.18, 0.15 + Math.sin(n.userData.a) * (0.2 + q * 0.75)); });
    const u = (t * 0.42) % 1; via.getPointAt(Math.min(1, Math.max(0, suave(u * 1.15) * 0.35 + u * 0.65)), paquete.position); paquete.rotation.set(t * 2, t * 1.6, 0); hoyos.forEach((h, i) => { h.scale.setScalar(1 + Math.max(0, 1 - Math.abs(u - (i ? 0.72 : 0.14)) * 8) * 0.18); });
    const w = t * 0.55; arana.position.set(Math.sin(w) * 0.62, Math.sin(w * 2) * 0.3 - 0.08, 0); arana.rotation.z = Math.atan2(Math.cos(w * 2) * 0.6, Math.cos(w) * 0.62) - Math.PI / 2; patas.forEach((p, i) => { p.rotation.z = Math.sin(t * 12 + i * 1.7) * 0.18; });
    const k = fin > 0 ? rebote((t - fin) / 0.9) : 0; medalla.visible = k > 0.01; medalla.scale.setScalar(Math.max(0.001, k)); medalla.position.set(0.1, 3.3 + k * 0.5 + Math.sin(t * 1.7) * 0.08, -1.2); medalla.rotation.y = 0.2 + Math.sin(t * 1.2) * 0.45 + (1 - suave((t - fin) / 1.8)) * 10;
  });
  return Object.assign(W.api, { bloque(i) { tocado = true; ir(i); } });
}
