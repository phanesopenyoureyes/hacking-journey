// Preparación del eJPT: la hoja de cálculo hecha objeto, con una casilla por
// máquina. Lo que marca el visitante en la tabla se enciende aquí.
import { BoxGeometry, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { crearTaller, filo, lienzo, placa, rebote, std } from './taller.js';
import ejpt from '../lib/hojas/ejpt.json';

const CORTOS = ['Enumeración', 'Servicios', 'Explotación', 'Pivoting', 'Web'];

// Todos los rótulos en una sola textura; cada plano mira a su trozo
function rotulos(textos, cols, w, h, pintar) {
  const filas = Math.ceil(textos.length / cols), t = lienzo(cols * w, filas * h, (c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    textos.forEach((x, i) => { c.save(); c.translate((i % cols) * w + w / 2, Math.floor(i / cols) * h + h / 2); pintar(c, x, w, h); c.restore(); });
  });
  const m = new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
  return (i, ancho, alto) => {
    const g = new PlaneGeometry(ancho, alto), u = (i % cols) / cols, v = 1 - (Math.floor(i / cols) + 1) / filas, a = g.attributes.uv;
    for (let k = 0; k < 4; k++) a.setXY(k, u + a.getX(k) / cols, v + a.getY(k) / filas);
    return new Mesh(g, m);
  };
}
const cabe = (c, txt, max, px, peso, fam) => { do c.font = `${peso} ${px}px "${fam}", sans-serif`; while (c.measureText(txt).width > max && (px -= 2) > 10); c.fillText(txt, 0, 2); };

export function crear(canvas, opts) {
  const datos = ejpt, cortos = CORTOS, decir = opts.alCambiar || (() => {});
  const W = crearTaller(canvas, { ...opts, PX: 13.4, PZ: 8.6, giro: -0.2, alto: 2.2, encuadre: 41.8 });
  const { raiz, M, claro } = W;
  const C = { base: new Color(claro ? 0x3a4c86 : 0x27345f), activa: new Color(0x2f62f0), hecha: new Color(0x0f9a68) };
  // La hoja del eJPT mira de frente a la luz: tonos más oscuros para que se lea el nombre
  Object.values(C).forEach((c) => c.multiplyScalar(claro ? 0.42 : 0.6));
  const lista = datos.flatMap((b, i) => b.m.map((m, k) => ({ ...m, bloque: i, k }))), porNombre = Object.fromEntries(lista.map((e) => [e.n, e]));
  const tinta = claro ? '#1c2750' : '#dfe6ff';
  const mundo = new Group(); raiz.add(mundo);

  // ---------- Casillas ----------
  const CW = 1.2, CH = 0.98;
  const geo = new RoundedBoxGeometry(1.1, 0.4, 0.88, 3, 0.1);
  const rot = rotulos(lista.map((e) => e.n), 8, 256, 150, (c, x, w, h) => { c.fillStyle = '#fff'; cabe(c, x, w * 0.9, 58, 600, 'Instrument Sans'); });
  const papel = std(claro ? 0xf6f8ff : 0x18213f, 0.05, 0.7);
  // Hoja inclinada: letras arriba, bloques a la izquierda, casillas en medio
  mundo.position.set(0, 0.35, 3.1); mundo.rotation.x = 0.86;
  placa(mundo, papel, 12.1, 0.16, 6.2, 0.3, 0, -0.16, -3, 0.03); filo(mundo, M.led, 12.1, 6.2, 0.3, 0, 0.03).position.z = -3;
  placa(mundo, std(claro ? 0xdde4fa : 0x24305a, 0.05, 0.7), 11.7, 0.03, 0.55, 0.14, 0, 0.0, -5.68, 0.01);
  const cab = rotulos('ABCDEFGH'.split(''), 4, 128, 80, (c, x) => { c.fillStyle = tinta; c.font = '500 50px "JetBrains Mono", monospace'; c.fillText(x, 0, 2); });
  for (let i = 0; i < 8; i++) { const p = cab(i, 0.8, 0.5); p.rotation.x = -Math.PI / 2; p.position.set(-3.2 + i * CW, 0.05, -5.68); mundo.add(p); }
  const lat = rotulos(cortos, 1, 420, 150, (c, x, w) => { c.fillStyle = tinta; cabe(c, x, w * 0.94, 66, 600, 'Instrument Sans'); });
  cortos.forEach((_, i) => { const p = lat(i, 1.9, 0.68); p.rotation.x = -Math.PI / 2; p.position.set(-4.92, 0.03, -4.85 + i * CH); mundo.add(p); });
  const raya = new MeshBasicMaterial({ color: claro ? 0xb9c5ea : 0x34426f });
  for (let i = 0; i <= 5; i++) { const r = new Mesh(new BoxGeometry(11.7, 0.012, 0.018), raya); r.position.set(0, 0.012, -5.34 + i * CH); mundo.add(r); }
  for (let i = 0; i <= 8; i++) { const r = new Mesh(new BoxGeometry(0.018, 0.012, 4.9), raya); r.position.set(-3.8 + i * CW, 0.012, -5.34 + 2.45); mundo.add(r); }
  lista.forEach((e, i) => {
    const g = new Group(); e.mat = std(C.base, 0, 0.85, { envMapIntensity: 0.12 }); e.reposo = C.base; e.mat.color.copy(e.reposo); e.i = i; e.salto = -9; e.g = g;
    const cubo = new Mesh(geo, e.mat); cubo.castShadow = cubo.receiveShadow = true; g.add(cubo); const r = rot(i, 1.08, 0.63); g.add(r);
    e.p = [-3.2 + e.k * CW, 0.2, -4.85 + e.bloque * CH]; r.rotation.x = -Math.PI / 2; r.position.y = 0.205;
    g.position.set(...e.p); g.userData.n = e.n; mundo.add(g); W.pulsables.push(g);
  });

  // ---------- Cursor de selección, como el de una hoja de cálculo ----------
  const cursor = new Group(), mCur = new MeshBasicMaterial({ color: claro ? 0x0b1330 : 0xffffff, toneMapped: false }); mundo.add(cursor);
  const [a, b] = [1.17, 0.95], g = 0.045;
  [[a, g, 0, b / 2], [a, g, 0, -b / 2], [g, b, a / 2, 0], [g, b, -a / 2, 0], [0.14, 0.14, a / 2, -b / 2]].forEach(([w, h, x, y]) => { const m = new Mesh(new BoxGeometry(w, h, g), mCur); m.position.set(x, y, 0); cursor.add(m); });
  cursor.rotation.x = -Math.PI / 2;

  let hechas = new Set(opts.hechas || []), activo = -1, elegida = lista[0], tocado = false, espera = 2.6, ruleta = null;
  const elegir = (e) => { elegida = e; e.salto = W.t; };
  const texto = (e) => `${e.n}: ${e.t}`;
  function bloque(i, avisa = true) { activo = i; const l = lista.filter((e) => i < 0 || e.bloque === i); l.forEach((e, k) => { e.salto = W.t + k * 0.035; }); elegida = l[0]; if (avisa) decir(i, i < 0 ? '' : `${datos[i].n}: ${l.length} ${l.length === 1 ? 'máquina' : 'máquinas'}.`); }
  W.alPulsar((o) => { const e = porNombre[o.userData.n]; tocado = true; elegir(e); opts.alPulsar?.(e.n); });

  W.empezar((t, dt) => {
    if (!tocado && t > espera) { bloque((activo + 1) % datos.length); espera = t + 3.4; }
    if (!tocado && activo >= 0 && !ruleta) { const l = datos[activo].m, q = Math.max(0, 3.4 - (espera - t)); elegida = porNombre[l[Math.min(l.length - 1, Math.floor(q / 3.4 * Math.min(l.length, 7)))].n]; }
    if (ruleta && t > ruleta.t) { ruleta.k++; if (ruleta.k > 13) { activo = ruleta.fin.bloque; elegir(ruleta.fin); decir(activo, `Te toca ${texto(ruleta.fin)}`); ruleta = null; } else { elegida = lista[(ruleta.k * 37 + ruleta.fin.i) % lista.length]; ruleta.t = t + 0.05 + ruleta.k * 0.013; } }
    lista.forEach((e) => {
      const n = 0.45 + e.bloque * 0.12 + e.k * 0.05, q = t - e.salto, s = q > 0 && q < 0.5 ? Math.sin(q / 0.5 * Math.PI) : 0;
      e.g.visible = t > n; const cae = 1 - rebote((t - n) / 0.7), sube = e.bloque === activo ? 1 : 0; e.alza = (e.alza || 0) + (sube - (e.alza || 0)) * Math.min(1, dt * 7);
      e.g.position.set(e.p[0], e.p[1] + cae * 4 + e.alza * 0.12 + s * 0.35, e.p[2]);
      e.mat.color.lerp(hechas.has(e.n) ? C.hecha : sube ? C.activa : e.reposo, Math.min(1, dt * 8));
    });
    const p = elegida.g.position, k = Math.min(1, dt * 16); cursor.visible = t > 2; cursor.position.x += (p.x - cursor.position.x) * k; cursor.position.y += (p.y + 0.23 - cursor.position.y) * k; cursor.position.z += (p.z - cursor.position.z) * k;
  });
  return Object.assign(W.api, {
    bloque(i) { tocado = true; bloque(i); },
    hechas(l) { const n = new Set(l); lista.forEach((e) => { if (n.has(e.n) !== hechas.has(e.n)) e.salto = W.t; }); hechas = n; },
    mira(n) { if (porNombre[n] && !ruleta) { tocado = true; elegir(porNombre[n]); } },
    ruleta(n) { tocado = true; ruleta = { k: 0, t: W.t, fin: porNombre[n] }; decir(-1, 'Eligiendo…'); },
  });
}
