// Capturas de los writeups: clic (o Intro) para verlas a pantalla completa.
(function () {
  var imgs = document.querySelectorAll('.prosa img:not(.icono)');
  if (!imgs.length || !window.HTMLDialogElement) return;
  var d = document.createElement('dialog'), caja = document.createElement('div'), img = document.createElement('img'), pie = document.createElement('p'), x = document.createElement('button');
  d.className = 'visor'; d.setAttribute('aria-label', 'Captura ampliada'); x.type = 'button'; x.textContent = '\u00d7'; x.setAttribute('aria-label', 'Cerrar');
  caja.appendChild(img); d.appendChild(caja); d.appendChild(pie); d.appendChild(x); document.body.appendChild(d);
  function cerrar() { d.close(); }
  x.addEventListener('click', cerrar); caja.addEventListener('click', cerrar);
  Array.prototype.forEach.call(imgs, function (i) {
    if (i.closest('a')) return;
    i.tabIndex = 0; i.setAttribute('role', 'button');
    function abrir() { img.src = i.currentSrc || i.src; img.alt = i.alt; pie.textContent = i.alt; d.showModal(); }
    i.addEventListener('click', abrir);
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
  });
})();
