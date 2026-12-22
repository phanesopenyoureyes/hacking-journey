// Movimiento del sitio: entradas al hacer scroll, cintas, luces y progreso.
// Todo arranca solo al entrar y no se para.
(function () {
  var raiz = document.documentElement, doc = document;
  var suave = matchMedia('(prefers-reduced-motion: reduce)').matches; // sin parallax ni inclinación
  var cab = doc.querySelector('.cabecera'), prog = doc.querySelector('.progreso i');
  var lista = function (q) { return Array.prototype.slice.call(doc.querySelectorAll(q)); };

  // Entradas al hacer scroll
  if ('IntersectionObserver' in window) {
    lista('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) el.setAttribute('data-sube', ''); });
    // Dentro de los writeups entran los títulos, las capturas y el código
    lista('.prosa > h2, .prosa > p > img, .prosa > img, .prosa > pre').forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) el.setAttribute('data-sube', ''); });
    lista('[data-cascada]').forEach(function (g) { Array.prototype.forEach.call(g.children, function (h, i) { h.style.setProperty('--d', (i % 6) * 90 + 'ms'); }); });
    raiz.classList.add('mov');
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dentro'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    requestAnimationFrame(function () { requestAnimationFrame(function () { lista('[data-sube], [data-lineas]').forEach(function (el) { io.observe(el); }); }); });
    // El prompt se escribe letra a letra
    var pr = doc.querySelector('[data-teclea]');
    if (pr) { var txt = pr.textContent, n = 0; pr.textContent = ''; (function letra() { pr.textContent = txt.slice(0, ++n); if (n < txt.length) setTimeout(letra, 95); })(); }
  }

  var cartas = matchMedia('(min-width: 1000px) and (min-height: 760px)').matches ? lista('.pila .proy') : [];

  // Índice de los writeups: marca la sección que se está leyendo
  var toc = lista('.toc a').map(function (a) { return { a: a, h: doc.getElementById(decodeURIComponent(a.hash.slice(1))) }; }).filter(function (x) { return x.h; });

  // Progreso, cabecera y parallax
  var para = suave ? [] : lista('[data-parallax]'), y0 = scrollY, vel = 0, pedido = false;
  function alBajar() {
    pedido = false;
    var alto = raiz.scrollHeight - innerHeight;
    if (prog) prog.style.setProperty('--p', alto > 0 ? Math.min(1, scrollY / alto) : 0);
    if (cab) cab.classList.toggle('bajada', scrollY > 10);
    if (toc.length) {
      var act = -1; toc.forEach(function (x, i) { if (x.h.getBoundingClientRect().top < innerHeight * 0.35) act = i; });
      toc.forEach(function (x, i) { x.a.classList.toggle('leida', i < act); if (i === act) x.a.setAttribute('aria-current', 'true'); else x.a.removeAttribute('aria-current'); });
    }
    // Al taparse, la carta de debajo se encoge
    cartas.forEach(function (c, i) {
      var sig = cartas[i + 1]; if (!sig) return;
      var k = Math.max(0, Math.min(1, 1 - (sig.getBoundingClientRect().top - 104) / c.offsetHeight));
      c.style.transform = 'scale(' + (1 - k * 0.07).toFixed(4) + ')';
    });
    para.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return;
      el.style.translate = '0 ' + (((r.top + r.height / 2 - innerHeight / 2) / innerHeight) * parseFloat(el.dataset.parallax)).toFixed(1) + 'px';
    });
  }
  function pedir() { vel += scrollY - y0; y0 = scrollY; if (!pedido) { pedido = true; requestAnimationFrame(alBajar); } }
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); alBajar();

  // Luz bajo el ratón en las tarjetas e inclinación de las ventanas
  if (matchMedia('(hover: hover)').matches) doc.addEventListener('pointermove', function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest('.panel, .tarjeta, .fase, .ficha-card, .ficha, .tarjeta-luz'), v = e.target.closest('.ventana'), r;
    if (c) { r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }
    if (v && !suave) { r = v.getBoundingClientRect(); v.style.setProperty('--rx', ((e.clientX - r.left) / r.width - 0.5) * 9 + 'deg'); v.style.setProperty('--ry', (0.5 - (e.clientY - r.top) / r.height) * 7 + 'deg'); }
  }, { passive: true });
  lista('.panel, .tarjeta, .fase, .ficha-card, .ficha, .tarjeta-luz, .ventana').forEach(function (el) { el.addEventListener('pointerleave', function () { ['--mx', '--my', '--rx', '--ry'].forEach(function (p) { el.style.removeProperty(p); }); }); });

  // Cintas: una hacia cada lado, y aceleran con el scroll
  var tiras = lista('.cinta__tira').map(function (el, i) { return { el: el, x: 0, dir: i % 2 ? 1 : -1 }; });
  if (tiras.length && 'IntersectionObserver' in window) {
    var visible = false, andando = false, ultimo = 0;
    var avanzar = function (t) {
      if (!visible) { andando = false; return; }
      var dt = Math.min(50, t - ultimo) / 1000; ultimo = t; vel *= 0.9;
      tiras.forEach(function (c) { var m = c.el.scrollWidth / 4; c.x = (c.x + (70 + Math.min(900, Math.abs(vel) * 6)) * dt) % m; c.el.style.transform = 'translate3d(' + (c.dir < 0 ? -c.x : c.x - m).toFixed(1) + 'px,0,0)'; });
      requestAnimationFrame(avanzar);
    };
    var arranca = function () { if (visible && !andando) { andando = true; ultimo = performance.now(); requestAnimationFrame(avanzar); } };
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; arranca(); }).observe(tiras[0].el.parentNode);
  }
})();
