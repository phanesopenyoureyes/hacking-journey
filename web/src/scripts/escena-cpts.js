// CPTS: el pentest a una empresa entera. Un edificio con una fase por planta que
// se abre como un cajón; en la azotea, el informe. Las luces del canto de cada
// planta son sus máquinas y se ponen verdes cuando el visitante las marca.
import { BoxGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, PointLight, RingGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { AZUL, VERDE, VIOLETA, caja, crearTaller, filo, lienzo, pieza, placa, rebote, std, suave } from './taller.js';
import datos from '../lib/hojas/cpts.json';

const AN = 6.4, FO = 4, AL = 1.5; // ancho, fondo y alto de planta

export function crear(canvas, opts) {
  const W = crearTaller(canvas, { ...opts, PX: 11.6, PZ: 9.4, giro: -0.42, alto: 3.75, encuadre: 53 });
  const { raiz, M, claro } = W, decir = opts.alCambiar || (() => {});
  const luzDe = (c) => new MeshBasicMaterial({ color: c, toneMapped: false });
  const forja = std(claro ? 0x34426f : 0x1d2645, 0.4, 0.45), suelo = std(claro ? 0xdfe6fa : 0x2b3863, 0.05, 0.7), blanco = std(0xeef2ff, 0.05, 0.5), azul = std(0x3c74ff, 0.15, 0.4), violeta = std(0x8a63ff, 0.15, 0.4), verde = std(0x2fc592, 0.1, 0.5);
  const vidrio = new MeshPhysicalMaterial({ color: 0x9dbbff, roughness: 0.05, transparent: true, opacity: claro ? 0.22 : 0.14, side: DoubleSide, depthWrite: false, envMapIntensity: 2 });
  const lAzul = luzDe(0x5e9bff), lVerde = luzDe(0x2fe6a0), lVioleta = luzDe(0xa27dff);
  const plano = (padre, map, w, h, x, y, z, extra) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, toneMapped: false, transparent: true, ...extra })); m.position.set(x, y, z); padre.add(m); return m; };
  const tubo = (padre, mat, pts, r) => { const m = new Mesh(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 40, r, 8), mat); m.castShadow = true; padre.add(m); return m; };

  // ---------- Parcela: acera, camino, árboles y farolas ----------
  const calle = new Group(); raiz.add(calle);
  placa(calle, suelo, 7.4, 0.12, 5.2, 0.5, 0, 0, -1.3, 0.03);
  for (let i = 0; i < 3; i++) placa(calle, suelo, 1.5, 0.05, 0.62, 0.14, 0, 0, 1.9 + i * 0.85, 0.015);
  const arboles = [[-4.7, 2.4, 1.1], [-4.8, -1.2, 1.35], [4.8, 1.6, 1.15], [4.7, -2.6, 1.4], [3.1, 3.5, 0.85], [-2.9, 3.5, 0.9]].map(([x, z, s], i) => {
    const g = new Group(); g.position.set(x, 0, z); calle.add(g); pieza(g, new CylinderGeometry(0.07, 0.1, 0.7, 10), std(0x8a6a4f, 0, 0.8), 0, 0.35, 0);
    pieza(g, new IcosahedronGeometry(0.52, 4), verde, 0, 1.05, 0); pieza(g, new IcosahedronGeometry(0.34, 4), verde, 0.28, 0.8, 0.12); g.userData = { s, i }; return g;
  });
  [[-1.5, 3], [1.5, 3]].forEach(([x, z]) => { pieza(calle, new CylinderGeometry(0.035, 0.05, 1.3, 10), M.plataMate, x, 0.65, z); pieza(calle, new SphereGeometry(0.13, 20, 14), lAzul, x, 1.36, z).castShadow = false; });

  // ---------- Edificio ----------
  const torre = new Group(); torre.position.set(0, 0.12, -1.3); raiz.add(torre);
  const plantas = datos.map((b, i) => {
    const g = new Group(); torre.add(g); const y = i * AL, techo = i === 5;
    if (!techo) { // lo que no se mueve: pared del fondo, cristales y pilares
      caja(g, forja, AN, AL - 0.04, 0.14, 0, AL / 2, -FO / 2 + 0.07, 0.04);
      [-1, 1].forEach((s) => { const v = caja(g, vidrio, 0.06, AL - 0.18, FO - 0.3, s * (AN / 2 - 0.05), AL / 2 + 0.06, 0, 0.02); v.castShadow = false; pieza(g, new CylinderGeometry(0.09, 0.09, AL, 14), M.plataMate, s * (AN / 2 - 0.1), AL / 2, FO / 2 - 0.12); });
      const l = new Mesh(new BoxGeometry(AN - 1.4, 0.04, 0.06), lAzul); l.position.set(0, AL - 0.12, -FO / 2 + 0.17); g.add(l);
      for (let k = 0; k < 7; k++) { const v = new Mesh(new PlaneGeometry(0.5, 0.52), luzDe(claro ? 0x8fb2ff : (k * 7 + i * 3) % 4 ? 0x23366e : 0x86a9ff)); v.rotation.y = Math.PI; v.position.set(-2.4 + k * 0.8, 0.8, -FO / 2 - 0.005); g.add(v); }
    }
    const cajon = new Group(); g.add(cajon);
    const piso = suelo.clone(); placa(cajon, [piso, forja], AN - 0.02, 0.16, FO, 0.22, 0, 0, 0, 0.03);
    // Luces: una por máquina de la fase
    const n = b.m.length, paso = Math.min(0.32, (AN - 0.7) / n), leds = b.m.map((m, k) => { const e = new Mesh(new BoxGeometry(Math.min(0.14, paso * 0.62), 0.075, 0.03), luzDe(0x5a6ba6)); e.position.set((k - (n - 1) / 2) * paso, 0.08, FO / 2 + 0.012); cajon.add(e); return { e, m: m.n, f: -9 }; });
    const mundo = new Group(); mundo.position.y = 0.16; cajon.add(mundo); g.userData.i = i; W.pulsables.push(g);
    return { g, cajon, piso, mundo, leds, y, i, a: 0, t0: -9 };
  });
  const pisoA = new Color(claro ? 0xc3cdec : 0x18213f), pisoB = new Color(claro ? 0xf1f5ff : 0x3a4c8c);
  const [P1, P2, P3, P4, P5, P6] = plantas.map((p) => p.mundo);

  // 1 · Enumeración: un radar que barre y encuentra equipos, y una lupa
  const tr = lienzo(256, 256, (c) => { c.translate(128, 128); const g = c.createConicGradient(0, 0, 0); g.addColorStop(0, 'rgba(94,155,255,0)'); g.addColorStop(0.72, 'rgba(94,155,255,0)'); g.addColorStop(1, 'rgba(140,185,255,.95)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 126, 0, 7); c.fill(); });
  const disco = new Group(); disco.position.set(-0.9, 0, 0.55); P1.add(disco); pieza(disco, new CylinderGeometry(1.2, 1.26, 0.1, 56), M.mate, 0, 0.05, 0);
  [0.4, 0.78, 1.14].forEach((r) => { const m = new Mesh(new RingGeometry(r - 0.015, r + 0.015, 60), lAzul); m.rotation.x = -Math.PI / 2; m.position.y = 0.104; disco.add(m); });
  const haz = plano(disco, tr, 2.3, 2.3, 0, 0.108, 0, { depthWrite: false }); haz.rotation.x = -Math.PI / 2;
  const ecos = [[0.62, 0.5], [0.95, 2.3], [0.55, 3.9], [1.0, 5.2]].map(([r, a]) => { const m = pieza(disco, new SphereGeometry(0.07, 16, 12), luzDe(0x2fe6a0), Math.cos(a) * r, 0.16, -Math.sin(a) * r); m.userData.a = a; return m; });
  const lupa = new Group(); lupa.position.set(1.65, 0.62, 0.7); P1.add(lupa); lupa.add(new Mesh(new TorusGeometry(0.42, 0.065, 14, 44), M.plata)); const lente = new Mesh(new CircleGeometry(0.4, 40), vidrio); lupa.add(lente); caja(lupa, violeta, 0.13, 0.62, 0.13, 0, -0.76, 0, 0.05); lupa.rotation.z = 0.7;

  // 2 · Contraseñas: caja fuerte, llave y candado
  const fuerte = new Group(); fuerte.position.set(-1.35, 0, -0.1); P2.add(fuerte); caja(fuerte, forja, 1.45, 1.2, 1.1, 0, 0.6, 0, 0.12); caja(fuerte, M.plataMate, 1.16, 0.94, 0.08, 0, 0.6, 0.56, 0.08);
  const rueda = new Group(); rueda.position.set(0, 0.6, 0.66); fuerte.add(rueda); rueda.add(new Mesh(new TorusGeometry(0.25, 0.04, 12, 36), M.plata)); for (let k = 0; k < 3; k++) { const r = caja(rueda, M.plata, 0.5, 0.05, 0.05, 0, 0, 0, 0.02); r.rotation.z = k * Math.PI / 3; } pieza(rueda, new SphereGeometry(0.08, 16, 12), lAzul, 0, 0, 0.03);
  const candado = new Group(); candado.position.set(1.95, 0.02, 0.35); P2.add(candado); caja(candado, violeta, 0.8, 0.62, 0.3, 0, 0.31, 0, 0.1); pieza(candado, new CylinderGeometry(0.07, 0.07, 0.02, 20), M.mate, 0, 0.34, 0.155).rotation.x = Math.PI / 2; const arco = new Group(); arco.position.set(-0.22, 0.6, 0); candado.add(arco); const asa = new Mesh(new TorusGeometry(0.22, 0.05, 12, 30, Math.PI), M.plata); asa.position.set(0.22, 0.08, 0); arco.add(asa); [0, 0.44].forEach((x) => pieza(arco, new CylinderGeometry(0.05, 0.05, 0.14, 12), M.plata, x, 0.02, 0));
  const llave = new Group(); P2.add(llave); llave.add(new Mesh(new TorusGeometry(0.17, 0.05, 12, 30), M.plata)); caja(llave, M.plata, 0.07, 0.56, 0.07, 0, -0.44, 0, 0.02); caja(llave, M.plata, 0.17, 0.07, 0.06, 0.1, -0.56, 0, 0.02); caja(llave, M.plata, 0.13, 0.07, 0.06, 0.08, -0.69, 0, 0.02);

  // 3 · Directorio Activo: árbol del dominio por el que se salta de nodo en nodo
  const nudos = [[0, 1.02, -0.7], [-1.35, 0.62, 0], [1.35, 0.62, 0], [-2.1, 0.2, 0.95], [-0.75, 0.2, 0.95], [0.75, 0.2, 0.95], [2.1, 0.2, 0.95]], padre = [0, 0, 0, 1, 1, 2, 2];
  const bolas = nudos.map((p, k) => { const m = luzDe(0x5e9bff), g = new Group(); g.position.set(...p); P3.add(g); if (k) pieza(g, new SphereGeometry(k < 3 ? 0.2 : 0.16, 28, 20), m, 0, 0, 0); else { pieza(g, new IcosahedronGeometry(0.28, 0), m, 0, 0, 0); } const aro = new Mesh(new TorusGeometry(k < 3 ? 0.31 : 0.25, 0.02, 8, 36), M.plata); aro.rotation.x = Math.PI / 2; g.add(aro); if (k) tubo(P3, M.plataMate, [nudos[padre[k]], [(p[0] + nudos[padre[k]][0]) / 2, (p[1] + nudos[padre[k]][1]) / 2 + 0.06, (p[2] + nudos[padre[k]][2]) / 2], p], 0.032); return { g, m }; });
  const ruta = [3, 1, 4, 1, 0, 2, 5, 2, 6, 2, 0], salto = pieza(P3, new SphereGeometry(0.1, 20, 14), luzDe(0xffffff), 0, 0, 0);

  // 4 · Web: ventanas de navegador y un cursor
  const vent = (tit, pintar) => lienzo(560, 380, (c) => { c.fillStyle = '#0d1430'; c.beginPath(); c.roundRect(0, 0, 560, 380, 34); c.fill(); c.fillStyle = '#26345f'; c.beginPath(); c.roundRect(0, 0, 560, 66, [34, 34, 0, 0]); c.fill(); ['#ff5f57', '#febc2e', '#28c840'].forEach((x, i) => { c.fillStyle = x; c.beginPath(); c.arc(38 + i * 34, 33, 11, 0, 7); c.fill(); }); c.fillStyle = '#cfdaff'; c.font = '500 26px "JetBrains Mono", monospace'; c.textBaseline = 'middle'; c.fillText(tit, 150, 35); pintar(c); });
  const barra = (c, x, y, w, h, col, r = 12) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const webs = [
    ['/login', -2, 0.1, 0.3, (c) => { barra(c, 120, 110, 320, 54, '#e8edff'); barra(c, 120, 184, 320, 54, '#e8edff'); barra(c, 120, 266, 320, 62, '#3c74ff', 30); c.fillStyle = '#16204a'; c.font = '500 30px "JetBrains Mono", monospace'; c.fillText("' OR 1=1-- -", 140, 138); c.fillText('••••••', 140, 214); }],
    ['/tienda', 0, -0.55, 0, (c) => { for (let i = 0; i < 6; i++) { const x = 40 + (i % 3) * 166, y = 96 + Math.floor(i / 3) * 138; barra(c, x, y, 148, 120, '#1d2a55', 18); barra(c, x + 14, y + 14, 120, 58, ['#5e9bff', '#a27dff', '#2fe6a0'][i % 3]); barra(c, x + 14, y + 86, 80, 14, '#cfdaff', 7); } }],
    ['/upload', 2, 0.1, -0.3, (c) => { c.strokeStyle = '#5e9bff'; c.lineWidth = 5; c.setLineDash([16, 12]); c.beginPath(); c.roundRect(70, 104, 420, 180, 24); c.stroke(); c.setLineDash([]); c.fillStyle = '#eff2fc'; c.textAlign = 'center'; c.font = '500 34px "JetBrains Mono", monospace'; c.fillText('foto.php.jpg', 280, 196); barra(c, 70, 312, 420, 22, '#26345f', 11); barra(c, 70, 312, 300, 22, '#2fe6a0', 11); }],
  ].map(([t, x, z, r, f]) => { const g = new Group(); g.position.set(x, 0.66, z); g.rotation.y = r; P4.add(g); caja(g, forja, 1.74, 1.18, 0.08, 0, 0, -0.05, 0.03); plano(g, vent(t, f), 1.66, 1.12, 0, 0, 0.001); caja(g, M.plataMate, 0.7, 0.05, 0.4, 0, -0.63, 0, 0.02); return g; });
  const tf = lienzo(128, 160, (c) => { c.beginPath(); [[14, 8], [14, 122], [43, 96], [64, 146], [88, 135], [67, 87], [106, 84]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#0b1330'; c.stroke(); });
  const flecha = plano(P4, tf, 0.42, 0.52, 0, 0.7, 1);

  // 5 · Escalada: de usuario a root, peldaño a peldaño
  const peld = std(0x93a6e0, 0.05, 0.6);
  for (let k = 0; k < 6; k++) { caja(P5, k === 5 ? azul : peld, 0.82, 0.16 * (k + 1), 1.5, -2.2 + k * 0.84, 0.08 * (k + 1), 0.2, 0.04); const l = new Mesh(new BoxGeometry(0.7, 0.025, 0.02), lAzul); l.position.set(-2.2 + k * 0.84, 0.16 * (k + 1) - 0.05, 0.96); P5.add(l); }
  const rotulo = (t, col) => lienzo(200, 200, (c) => { c.fillStyle = col; c.fillRect(0, 0, 200, 200); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '500 150px "JetBrains Mono", monospace'; c.fillText(t, 100, 108); });
  const cUser = new MeshBasicMaterial({ map: rotulo('$', '#4b5fa8'), toneMapped: false }), cRoot = new MeshBasicMaterial({ map: rotulo('#', '#0f9a68'), toneMapped: false }), dado = pieza(P5, new BoxGeometry(0.4, 0.4, 0.4), cUser, 0, 0, 0.35);

  // 6 · Azotea: helipuerto, bandera y el informe que se escribe
  placa(P6, std(claro ? 0x4a5a92 : 0x161e3a, 0.1, 0.6), 2.7, 0.06, 2.7, 1.3, -1.45, 0, 0.2, 0.015);
  const heli = plano(P6, lienzo(256, 256, (c) => { c.strokeStyle = '#8fb2ff'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 100px "Big Shoulders Display", sans-serif'; c.fillText('CPTS', 128, 134); }), 2.4, 2.4, -1.45, 0.068, 0.2, { depthWrite: false }); heli.rotation.x = -Math.PI / 2;
  pieza(P6, new CylinderGeometry(0.035, 0.045, 2.1, 12), M.plata, 2.75, 1.05, -1.5); const tela = lienzo(240, 150, (c) => { const g = c.createLinearGradient(0, 0, 240, 150); g.addColorStop(0, '#3c74ff'); g.addColorStop(1, '#8a63ff'); c.fillStyle = g; c.fillRect(0, 0, 240, 150); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 84px "Big Shoulders Display", sans-serif'; c.fillText('root', 120, 76); });
  const bandera = new Mesh(new PlaneGeometry(1.1, 0.68, 14, 1), new MeshBasicMaterial({ map: tela, side: DoubleSide, toneMapped: false })); bandera.position.set(2.18, 1.74, -1.5); P6.add(bandera); const bx = [...bandera.geometry.attributes.position.array];
  const ti = lienzo(420, 560), informe = new Group(); P6.add(informe); placa(informe, blanco, 1.5, 0.07, 2, 0.12, 0, -0.07, 0, 0.012); const hoja = plano(informe, ti, 1.42, 1.9, 0, 0.004, 0); hoja.rotation.x = -Math.PI / 2; informe.rotation.x = 1.15;
  let escrito = -1; const escribir = (n) => {
    if (n === escrito) return; escrito = n; const c = ti.ctx; c.fillStyle = '#f7f9ff'; c.fillRect(0, 0, 420, 560); c.fillStyle = '#16204a'; c.textBaseline = 'top'; c.textAlign = 'left'; c.font = '900 84px "Big Shoulders Display", sans-serif'; c.fillText('INFORME', 36, 30);
    [['Crítica', '#e0446a'], ['Alta', '#e08a1e'], ['Media', '#3c74ff']].forEach(([t, col], i) => { const y = 142 + i * 92; barra(c, 36, y, 118, 40, n > i * 2 ? col : '#d5ddf4', 20); c.fillStyle = '#fff'; c.font = '600 24px "Instrument Sans", sans-serif'; c.fillText(t, 54, y + 8); barra(c, 170, y + 4, 214, 13, n > i * 2 ? '#7f8fc4' : '#dfe5f7', 6); barra(c, 170, y + 26, 150, 13, n > i * 2 + 1 ? '#7f8fc4' : '#dfe5f7', 6); });
    for (let i = 0; i < 4; i++) barra(c, 36, 424 + i * 26, [348, 320, 336, 190][i], 12, n > 5 + i ? '#7f8fc4' : '#dfe5f7', 6);
    if (n > 9) { c.save(); c.translate(320, 480); c.rotate(-0.3); c.strokeStyle = '#0f9a68'; c.lineWidth = 7; c.strokeRect(-84, -36, 168, 72); c.fillStyle = '#0f9a68'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 50px "Big Shoulders Display", sans-serif'; c.fillText('ENTREGADO', 0, 3, 150); c.restore(); } ti.needsUpdate = true;
  };
  const luz = new PointLight(0xcfdcff, 0, 9, 1.4); torre.add(luz);

  // ---------- Juego ----------
  const lista = datos.flatMap((b, i) => b.m.map((m) => ({ ...m, i }))), por = Object.fromEntries(lista.map((e) => [e.n, e])), total = lista.length;
  let hechas = new Set(opts.hechas || []), activa = -1, tocado = false, espera = 2.9, ruleta = null; const gris = new Color(claro ? 0x9fb0e2 : 0x4a5a94), blancoC = new Color(0xffffff);
  function abrir(i) { if (i >= 0 && i !== activa) plantas[i].t0 = W.t; activa = i; }
  function bloque(i) { abrir(i); const n = i < 0 ? 0 : datos[i].m.length; decir(i, i < 0 ? '' : `Fase ${i + 1}. ${datos[i].n}: ${n} máquinas.`); }
  const destello = (n) => { const l = plantas[por[n].i].leds.find((x) => x.m === n); if (l) l.f = W.t; };
  W.alPulsar((g) => { tocado = true; opts.alBloque?.(g.userData.i); });

  W.empezar((t, dt) => {
    if (!tocado && t > espera) { bloque((activa + 1) % 6); espera = t + 3.8; }
    if (ruleta && t > ruleta.t) { ruleta.k++; if (ruleta.k > 9) { const e = por[ruleta.n]; abrir(e.i); destello(e.n); decir(e.i, `Te toca ${e.n}: ${e.t}`); ruleta = null; } else { abrir((ruleta.k * 5 + por[ruleta.n].i) % 6); ruleta.t = t + 0.13 + ruleta.k * 0.016; } }
    calle.scale.setScalar(Math.max(0.001, suave((t - 0.3) / 0.8)));
    arboles.forEach((g) => { g.scale.setScalar(Math.max(0.001, g.userData.s * rebote((t - 1.5 - g.userData.i * 0.09) / 0.8))); g.rotation.z = Math.sin(t * 1.1 + g.userData.i) * 0.03; });
    plantas.forEach((p) => {
      const n = 0.5 + p.i * 0.2; p.g.visible = t > n; p.g.position.y = p.y + 6 * (1 - rebote((t - n) / 0.8));
      p.a += ((p.i === activa ? 1 : 0) - p.a) * Math.min(1, dt * 6); p.cajon.position.z = p.i === 5 ? 0 : p.a * 2.35; p.piso.color.copy(pisoA).lerp(pisoB, p.a); p.mundo.scale.setScalar(p.i === 5 ? 1 : 1 + p.a * 0.04);
      p.leds.forEach((l, k) => { const q = t - l.f, h = hechas.has(l.m); l.e.material.color.lerp(h ? VERDE : p.i === activa ? ((t * 9 | 0) % Math.max(p.leds.length + 6, 12) === k ? blancoC : AZUL) : gris, Math.min(1, dt * 9)); l.e.scale.setScalar(q < 1.6 ? 1 + Math.abs(Math.sin(q * 6)) * 1.1 : 1); });
    });
    const pa = plantas[Math.max(0, activa)]; luz.position.lerp(new Vector3(0, pa.y + 2, 3.4), Math.min(1, dt * 6)); luz.intensity += ((activa >= 0 ? 9 : 0) - luz.intensity) * Math.min(1, dt * 4);
    // Miniescenas
    haz.rotation.z = t * 1.9; ecos.forEach((m) => { const q = ((t * 1.9 - m.userData.a) % 6.283 + 6.283) % 6.283; m.scale.setScalar(0.5 + Math.max(0, 1 - q / 4) * 0.95); });
    lupa.position.x = 1.65 + Math.sin(t * 0.9) * 0.22; lupa.position.y = 0.68 + Math.sin(t * 1.7) * 0.05;
    rueda.rotation.z = Math.sin(t * 0.8) * 3.2; const lz = 0.5 + 0.5 * Math.sin(t * 1.3); llave.position.set(0.5 + lz * 0.42, 0.98, 0.75); llave.rotation.set(0, t * 1.2, 0.25); arco.rotation.y = -suave((lz - 0.6) / 0.3) * 1.1; arco.position.y = 0.6 + suave((lz - 0.6) / 0.3) * 0.1;
    const s = (t * 1.25) % ruta.length, a = nudos[ruta[s | 0]], b = nudos[ruta[((s | 0) + 1) % ruta.length]], f = Math.min(1, (s % 1) * 1.6); salto.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * 0.3, a[2] + (b[2] - a[2]) * f + 0.05);
    bolas.forEach(({ g, m }, k) => { let u = 99; for (let j = 0; j <= (s | 0); j++) if (ruta[j] === k) u = 0; m.color.lerp(u === 0 ? VERDE : k ? AZUL : VIOLETA, Math.min(1, dt * 7)); if (!k) g.rotation.y = t * 0.9; });
    webs.forEach((g, k) => { g.position.y = 0.66 + Math.max(0, Math.sin(t * 1.4 - k * 1.1)) * 0.05; }); const w = (t * 0.45) % 3, wi = w | 0, wf = suave((w % 1) * 1.8), X = [-1.9, 0.2, 2.1]; flecha.position.set(X[wi] + (X[(wi + 1) % 3] - X[wi]) * wf, 0.5 + Math.sin(wf * Math.PI) * 0.12, 1.05); flecha.scale.setScalar(wf > 0.98 ? 0.86 : 1);
    const e = (t * 1.05) % 8, ei = Math.min(5, e | 0), ef = ei < 5 ? Math.min(1, (e % 1) * 1.7) : 0; dado.position.x = -2.2 + (ei + (ei < 5 ? ef : 0)) * 0.84; dado.position.y = 0.16 * (ei + 1 + (ei < 5 ? ef : 0)) + 0.2 + Math.sin(ef * Math.PI) * 0.26; dado.rotation.z = -ef * Math.PI / 2; dado.material = ei === 5 ? cRoot : cUser; if (ei === 5) dado.position.y += Math.abs(Math.sin((e - 5) * 4)) * 0.1;
    const bp = bandera.geometry.attributes.position; for (let k = 0; k < bp.count; k++) { const q = 0.55 - bx[k * 3]; bp.array[k * 3 + 2] = Math.sin(t * 4 - q * 5) * 0.09 * q; } bp.needsUpdate = true;
    const r6 = plantas[5].a, v = rebote((t - 2) / 0.8); informe.visible = t > 2; informe.scale.setScalar(Math.max(0.001, v * (0.78 + r6 * 0.32))); informe.position.set(1.25 - r6 * 0.5, 0.95 + r6 * 0.3 + Math.sin(t * 1.5) * 0.06, 0.6 + r6 * 0.7); informe.rotation.z = Math.sin(t * 0.8) * 0.06 - 0.06;
    escribir(tocado || hechas.size ? Math.floor(hechas.size / total * 10) : activa === 5 ? Math.min(10, Math.floor((t - plantas[5].t0) * 3.6)) : 3);
  });
  return Object.assign(W.api, {
    bloque(i) { tocado = true; bloque(i); },
    hechas(l) { const n = new Set(l); l.filter((m) => !hechas.has(m)).forEach(destello); hechas = n; },
    mira(n) { if (por[n] && !ruleta) { tocado = true; abrir(por[n].i); destello(n); decir(por[n].i, `${n}: ${por[n].t}`); } },
    ruleta(n) { tocado = true; ruleta = { k: 0, t: W.t, n }; decir(-1, 'Eligiendo…'); },
  });
}
