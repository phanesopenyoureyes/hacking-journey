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

  // Técnicas de las tarjetas: mostrar enteras las que caben en una línea y
  // contar el resto en el chip "+N" (C2). Se mide el ancho real, así nunca se
  // corta una etiqueta a mitad de palabra.
  function ajustarTecnicas() {
    var listas = document.querySelectorAll('.tarjeta__tecnicas');
    Array.prototype.forEach.call(listas, function (ul) {
      // No medir tarjetas ocultas por un filtro: su ancho es 0 y daría una medida
      // falsa. Se reajustan cuando el filtro las vuelve a mostrar (ver aplicar()).
      if (ul.offsetParent === null) return;
      var mas = ul.querySelector('.tec-mas');
      var chips = Array.prototype.slice.call(ul.querySelectorAll('.tec'));
      chips.forEach(function (c) { c.hidden = false; });
      if (mas) mas.hidden = true;
      if (!chips.length) return;
      if (ul.scrollWidth <= ul.clientWidth) return; // caben todas
      if (mas) mas.hidden = false; // haremos falta el +N; ocupa sitio
      for (var i = chips.length - 1; i >= 0; i--) {
        if (ul.scrollWidth <= ul.clientWidth) break;
        chips[i].hidden = true;
      }
      var ocultos = chips.filter(function (c) { return c.hidden; }).length;
      if (mas) {
        if (ocultos > 0) { mas.hidden = false; mas.querySelector('span').textContent = ocultos; }
        else { mas.hidden = true; }
      }
    });
  }
  // Se expone para que el listado de máquinas la vuelva a llamar al filtrar
  // (maquinas.js se carga antes que este script, de ahí la comprobación allí).
  window.ajustarTecnicas = ajustarTecnicas;
  var tReaj;
  function reajustar() { clearTimeout(tReaj); tReaj = setTimeout(ajustarTecnicas, 120); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarTecnicas);
  ajustarTecnicas();
  window.addEventListener('load', ajustarTecnicas);
  window.addEventListener('resize', reajustar);
})();
