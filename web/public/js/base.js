// Interacciones base del layout (D5: externalizado para no usar scripts inline).
// Se carga con defer, así que el DOM ya está listo.
(function () {
  // Toggle de tema
  var tgl = document.getElementById('toggleTema');
  if (tgl) tgl.addEventListener('click', function () {
    var actual = document.documentElement.dataset.tema === 'claro' ? 'oscuro' : 'claro';
    document.documentElement.dataset.tema = actual;
    try { localStorage.setItem('tema', actual); } catch (e) {}
  });

  // Menú móvil
  var mm = document.getElementById('menuMovil');
  var nm = document.getElementById('navMovil');
  function cerrarMenu() {
    if (!nm) return;
    nm.classList.remove('abierto');
    if (mm) mm.setAttribute('aria-expanded', 'false');
  }
  if (mm && nm) {
    mm.addEventListener('click', function () {
      var ab = nm.classList.toggle('abierto');
      mm.setAttribute('aria-expanded', ab ? 'true' : 'false');
    });
    // Escape cierra el menú (E3: accesibilidad de teclado).
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nm.classList.contains('abierto')) {
        cerrarMenu();
        if (mm) mm.focus();
      }
    });
  }

  // Revelado al hacer scroll (con red de seguridad: si algo falla, se ve todo).
  var reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  } else {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    reveals.forEach(function (el) { io.observe(el); });
    setTimeout(function () { reveals.forEach(function (el) { el.classList.add('visible'); }); }, 1500);
  }
})();
