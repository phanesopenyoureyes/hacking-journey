// eJPT: una red en miniatura. Desde el portátil se entra en las máquinas a la vista
// y, a través de una de ellas, en la red interna. Red inventada, sin nada del examen.
import { CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Object3D, PlaneGeometry, ShaderMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { AZUL, VERDE, VIOLETA, caja, crearTaller, lienzo, pieza, placa, rebote, std, suave, filo } from './taller.js';

export const NODOS = {
  web: { n: 'Web', x: -1.7, z: 0.9, de: 'tu', ok: 'Web: dentro. Es la primera puerta.' },
  ftp: { n: 'Ficheros', x: -1.5, z: -2.6, de: 'tu', ok: 'Ficheros: dentro. Hay credenciales reutilizadas.' },
  piv: { n: 'Pivote', x: 1.2, z: -0.9, de: 'web', ok: 'Pivote: dentro. Desde aquí se ve la red interna.' },
  bd: { n: 'Base de datos', x: 4.3, z: 1.2, de: 'piv', ok: 'Base de datos: dentro, pasando por el pivote.' },
  dom: { n: 'Dominio', x: 4.3, z: -2.5, de: 'piv', ok: 'Dominio: dentro. Red completa.' },
};

export function crear(canvas, opts) {
  const W = crearTaller(canvas, { ...opts, PX: 13.2, PZ: 9.2, giro: -0.36, alto: 1.5, encuadre: 43 });
  const { raiz, M } = W, decir = opts.alCambiar || (() => {});
  const cuerpo = std(0x20263a, 0.5, 0.42), gris = new Color(0x55618c);

  // ---------- Portátil ----------
  const tu = new Group(); tu.position.set(-4.7, 0, 0.6); tu.rotation.y = 0.5; raiz.add(tu);
  placa(tu, M.plataMate, 2.2, 0.12, 1.5, 0.16, 0, 0, 0.1, 0.02); placa(tu, M.mate, 1.9, 0.02, 0.8, 0.06, 0, 0.115, -0.08, 0.005);
  const tapa = new Group(); tapa.position.set(0, 0.1, -0.62); tapa.rotation.x = 1.3; tu.add(tapa); placa(tapa, M.plataMate, 2.2, 0.07, 1.5, 0.16, 0, -0.07, -0.72, 0.02);
  const lineas = ['$ escanear la red', '']; const tp = lienzo(640, 420);
  const pantalla = () => { const c = tp.ctx; c.fillStyle = '#080c19'; c.fillRect(0, 0, 640, 420); c.font = '500 40px "JetBrains Mono", monospace'; c.textBaseline = 'top'; lineas.slice(-6).forEach((l, i) => { c.fillStyle = l[0] === '$' ? '#eff2fc' : '#2fe6a0'; c.fillText(l, 30, 34 + i * 60); }); tp.needsUpdate = true; };
  const pp = new Mesh(new PlaneGeometry(2.0, 1.3), new MeshBasicMaterial({ map: tp, toneMapped: false })); pp.rotation.x = -Math.PI / 2; pp.position.set(0, 0.004, -0.72); tapa.add(pp); pantalla();

  // ---------- Muro entre la red a la vista y la interna ----------
  const muro = new Group(); raiz.add(muro); const vidrio = new MeshPhysicalMaterial({ color: 0x9dbbff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, side: DoubleSide, depthWrite: false, envMapIntensity: 2 });
  [[-3.05, 2.5], [1.75, 4.6]].forEach(([z, l]) => { const m = placa(muro, vidrio, 0.12, 1.5, l, 0.05, 2.75, 0, z, 0.02); m.castShadow = false; filo(m, M.led, 0.12, l, 0.05, 1.5, 0.018); });

  // ---------- Servidores ----------
  const est = {}, mGota = (c) => new MeshBasicMaterial({ color: c, toneMapped: false });
  Object.entries(NODOS).forEach(([id, d], i) => {
    const g = new Group(); g.position.set(d.x, 0, d.z); raiz.add(g); const luz = mGota(gris.clone());
    placa(g, cuerpo, 1.35, 2.1, 1.35, 0.26, 0, 0.1, 0, 0.04); placa(g, M.plataMate, 1.42, 0.09, 1.42, 0.28, 0, 2.2, 0, 0.02); filo(g, luz, 1.7, 1.7, 0.4, 0.03, 0.035);
    for (let k = 0; k < 4; k++) { caja(g, M.mate, 0.98, 0.32, 0.05, 0, 0.5 + k * 0.44, 0.66, 0.04); caja(g, luz, 0.3, 0.05, 0.03, -0.26, 0.5 + k * 0.44, 0.69, 0.012); pieza(g, new SphereGeometry(0.035, 10, 8), luz, 0.32, 0.5 + k * 0.44, 0.69); }
    const aro = new Mesh(new TorusGeometry(1, 0.03, 8, 48), new MeshBasicMaterial({ color: 0x5e9bff, transparent: true, opacity: 0, depthWrite: false })); aro.rotation.x = Math.PI / 2; g.add(aro);
    est[id] = { ...d, id, g, luz, aro, mia: false, t0: -9, mal: -9, i }; g.userData.id = id; W.pulsables.push(g); if (opts.nodos?.[id]) W.anclar(opts.nodos[id], g, 0, 2.55, 0);
  });

  // ---------- Conexiones ----------
  const pos = (id) => (id === 'tu' ? new Vector3(-4.2, 0.05, 0.4) : new Vector3(NODOS[id].x, 0.05, NODOS[id].z));
  Object.values(est).forEach((e) => {
    const a = pos(e.de), b = pos(e.id), c = new CatmullRomCurve3([a, new Vector3((a.x + b.x) / 2, 0.05, a.z), new Vector3((a.x + b.x) / 2, 0.05, b.z), b], false, 'catmullrom', 0.12);
    raiz.add(new Mesh(new TubeGeometry(c, 60, 0.035, 8), std(0x33406b, 0.2, 0.6)));
    e.via = new ShaderMaterial({ uniforms: { t: { value: 0 }, lleno: { value: 0 }, c: { value: new Color(0x5e9bff) } }, transparent: true, depthWrite: false,
      vertexShader: 'varying float u; void main(){ u = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float u; uniform float t, lleno; uniform vec3 c; void main(){ float d = fract(t - u); float p = smoothstep(0.22, 0.0, d); float a = step(u, lleno) * (0.45 + p * 0.55); gl_FragColor = vec4(c, a); }' });
    raiz.add(new Mesh(new TubeGeometry(c, 60, 0.05, 8), e.via));
  });

  // ---------- Medalla ----------
  const medalla = new Group(); raiz.add(medalla);
  const cara = lienzo(512, 512, (c) => { const g = c.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, '#3f7dff'); g.addColorStop(1, '#8a63ff'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 10; c.beginPath(); c.arc(256, 256, 214, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 210px "Big Shoulders Display", sans-serif'; c.fillText('eJPT', 256, 252); c.font = '600 36px "Instrument Sans", sans-serif'; c.fillText('octubre 2026', 256, 376); });
  const mCara = std(0xffffff, 0.25, 0.35, { map: cara }), moneda = new Mesh(new CylinderGeometry(1.35, 1.35, 0.2, 64), [M.plata, mCara, mCara]); moneda.rotation.set(Math.PI / 2, Math.PI / 2, 0); moneda.castShadow = true; medalla.add(moneda);
  medalla.add(new Mesh(new TorusGeometry(1.37, 0.09, 14, 72), M.plata));
  const conf = new InstancedMesh(new PlaneGeometry(0.16, 0.1), new MeshBasicMaterial({ side: DoubleSide, toneMapped: false }), 90), mu = new Object3D(); raiz.add(conf);
  for (let i = 0; i < 90; i++) conf.setColorAt(i, [AZUL, VIOLETA, VERDE, new Color(0xffffff)][i % 4]);

  // ---------- Juego ----------
  let tocado = false, fin = -99, cola = null; const demo = ['web', 'piv', 'ftp', 'bd', 'dom'];
  const vale = (id) => est[id].de === 'tu' || est[est[id].de].mia, cuantas = () => Object.values(est).filter((e) => e.mia).length;
  function atacar(id) {
    const e = est[id]; if (cola) return;
    if (e.mia) { e.mal = W.t; return decir(`${e.n}: ya es tuya.`, est); }
    if (!vale(id)) { e.mal = W.t; return decir(`${e.n}: aún no llegas. Entra antes en ${est[e.de].n}.`, est, true); }
    e.t0 = W.t; cola = id; lineas.push('$ ' + e.n.toLowerCase()); pantalla(); decir(`Atacando ${e.n}…`, est);
  }
  function reiniciar() { Object.values(est).forEach((e) => { e.mia = false; e.t0 = -9; }); fin = -99; cola = null; lineas.length = 1; pantalla(); decir('Pulsa una máquina para entrar.', est); }
  W.alPulsar((g) => { tocado = true; atacar(g.userData.id); });
  let espera = 3.2;

  W.empezar((t, dt) => {
    if (!tocado && !cola && t > espera) { const id = demo.find((d) => !est[d].mia); if (id) { atacar(id); espera = t + 2.3; } else if (t - fin > 7) { reiniciar(); espera = t + 1.6; } }
    tu.position.y = 4 * (1 - rebote((t - 0.35) / 0.9)); tu.visible = t > 0.35; tapa.rotation.x = 1.3 - 1.3 * (1 - suave((t - 1.1) / 0.8)) + 0; muro.scale.y = Math.max(0.001, suave((t - 1.1) / 0.8));
    Object.values(est).forEach((e) => {
      const n = 0.5 + e.i * 0.14, q = t - e.t0, m = t - e.mal; e.g.visible = t > n; e.g.position.y = 5 * (1 - rebote((t - n) / 0.9));
      e.g.position.x = e.x + (m < 0.5 ? Math.sin(m * 45) * 0.09 * (1 - m * 2) : 0);
      const avance = e.mia ? 1 : cola === e.id ? Math.min(1, q / 0.9) : 0; e.via.uniforms.lleno.value = avance; e.via.uniforms.t.value = t * 0.7;
      if (cola === e.id && q > 1.45) { e.mia = true; cola = null; lineas.push('dentro'); pantalla(); decir(e.ok, est); if (cuantas() === 5) { fin = t; decir('Red completa. Así se trabaja en el eJPT.', est); } }
      const h = t - e.t0 - 1.45, col = e.mia ? VERDE : m < 0.6 ? VIOLETA : cola === e.id ? AZUL : vale(e.id) ? AZUL : gris;
      e.luz.color.lerp(col, Math.min(1, dt * 8)); if (!e.mia && vale(e.id) && cola !== e.id) e.luz.color.multiplyScalar(1 - 0.012 * (1 + Math.sin(t * 5)));
      e.via.uniforms.c.value.copy(e.mia ? VERDE : AZUL);
      const v = cola === e.id && q > 0.8 ? (q - 0.8) / 0.65 : h > 0 && h < 0.8 ? h / 0.8 : 0; e.aro.visible = v > 0; e.aro.position.y = cola === e.id ? v * 2.3 : 0.1; e.aro.scale.setScalar(cola === e.id ? 1.05 : 1 + v * 1.6); e.aro.material.opacity = v > 0 ? 1 - v * 0.8 : 0; e.aro.material.color.copy(e.mia ? VERDE : AZUL);
      const salto = h > 0 && h < 0.7 ? Math.sin(h / 0.7 * Math.PI) * 0.35 : 0; e.g.position.y += salto;
    });
    const f = t - fin, k = fin > 0 ? rebote(f / 1.1) * (tocado ? 1 : 1 - suave((f - 6.3) / 0.6)) : 0; medalla.visible = k > 0.01; medalla.scale.setScalar(Math.max(0.001, k)); medalla.position.set(0.3, 2 + 2.6 * k + Math.sin(t * 1.8) * 0.1, 0.4); medalla.rotation.y = 0.36 + Math.sin(t * 1.1) * 0.5 + (1 - suave(f / 2)) * 12;
    conf.visible = f > 0 && f < 4; if (conf.visible) { for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 1 + (i % 9) * 0.32; mu.position.set(0.3 + Math.cos(a) * r * Math.min(1.8, f * 1.6), 4.4 + (2.6 + (i % 5) * 0.5) * f - 2.5 * f * f, 0.4 + Math.sin(a) * r * Math.min(1.4, f * 1.4)); mu.rotation.set(f * 5 + i, f * 4 + i * 2, i); mu.scale.setScalar(mu.position.y > 0 ? 1 : 0.001); mu.updateMatrix(); conf.setMatrixAt(i, mu.matrix); } conf.instanceMatrix.needsUpdate = true; }
  });
  return Object.assign(W.api, { accion(id) { tocado = true; if (id === 'reiniciar') reiniciar(); else atacar(id); } });
}
