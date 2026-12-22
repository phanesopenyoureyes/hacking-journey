// Movimiento del sitio: entradas al hacer scroll, cinta, parallax y progreso.
// Con "movimiento reducido" en el sistema no se activa nada y se ve todo quieto.
(function () {
  var raiz = document.documentElement;
  var cab = document.querySelector('.cabecera'), prog = document.querySelector('.progreso i');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var para = [], cinta = document.querySelector('.cinta__tira');

  if (!reduce && 'IntersectionObserver' in window) {
    // Las piezas antiguas (.reveal) usan el mismo sistema. Lo que ya está en
    // pantalla al cargar no se esconde, para que no parpadee.
    document.querySelectorAll('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) el.setAttribute('data-sube', ''); });
    // Retardo en cascada dentro de cada grupo
    document.querySelectorAll('[data-cascada]').forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (h, i) { h.style.setProperty('--d', (i % 6) * 80 + 'ms'); });
    });
    raiz.classList.add('mov');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dentro'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      document.querySelectorAll('[data-sube], [data-lineas]').forEach(function (el) { io.observe(el); });
    }); });
    para = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  }

  var y0 = scrollY, vel = 0, x = 0, pedido = false, ultimo = 0;
  function alBajar() {
    pedido = false;
    var alto = raiz.scrollHeight - innerHeight;
    if (prog) prog.style.setProperty('--p', alto > 0 ? Math.min(1, scrollY / alto) : 0);
    if (cab) cab.classList.toggle('bajada', scrollY > 10);
    para.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.transform = 'translate3d(0,' + (k * parseFloat(el.dataset.parallax)).toFixed(1) + 'px,0)';
    });
  }
  function pedir() { vel += scrollY - y0; y0 = scrollY; if (!pedido) { pedido = true; requestAnimationFrame(alBajar); } }
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); alBajar();

  // Cinta: avanza sola y se acelera con el scroll
  if (cinta && !reduce) {
    var visible = false;
    var avanzar = function (t) {
      if (!visible) return;
      var dt = Math.min(50, t - ultimo) / 1000; ultimo = t;
      vel *= 0.9; x -= (70 + Math.min(900, Math.abs(vel) * 6)) * dt;
      var mitad = cinta.scrollWidth / 2; if (mitad && -x >= mitad) x += mitad;
      cinta.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      requestAnimationFrame(avanzar);
    };
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !visible) { visible = true; ultimo = performance.now(); requestAnimationFrame(avanzar); } visible = v; }).observe(cinta.parentNode);
  }
})();
