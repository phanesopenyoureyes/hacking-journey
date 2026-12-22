// Filtros del listado de máquinas (D5: externalizado, sin script inline).
(function () {
  var estado = { dif: '', so: '', q: '', tec: '' };
  var tarjetas = Array.prototype.slice.call(document.querySelectorAll('#rejilla .tarjeta'));
  var conteo = document.getElementById('conteo');
  var vacio = document.getElementById('vacio');
  var buscar = document.getElementById('buscar');

  // Normaliza para poder buscar sin tildes ni mayúsculas ("inyeccion" == "inyección").
  function norm(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function aplicar() {
    var n = 0;         // visibles con estado "publicado" (lo que cuenta el contador)
    var visibles = 0;  // visibles de cualquier estado (para el mensaje "sin resultados")
    var q = norm(estado.q.trim());
    tarjetas.forEach(function (t) {
      var okDif = !estado.dif || t.dataset.dif === estado.dif;
      var okSo = !estado.so || t.dataset.so === estado.so;
      var okTec = true, okQ = true;
      if (estado.tec) {
        // Filtro exacto por técnica (?tec=slug): coincide como token completo en data-tec.
        okTec = (' ' + (t.dataset.tec || '') + ' ').indexOf(' ' + estado.tec + ' ') > -1;
      } else if (q) {
        // Búsqueda por texto, sin tildes, en nombre, slugs y etiquetas de técnica.
        okQ = norm(t.dataset.nombre).indexOf(q) > -1
          || norm(t.dataset.tec || '').indexOf(q) > -1
          || norm(t.dataset.tecLabel || '').indexOf(q) > -1;
      }
      var ver = okDif && okSo && okTec && okQ;
      t.classList.toggle('oculta', !ver);
      if (ver) { visibles++; if (t.dataset.estado === 'publicado') n++; }
    });
    if (conteo) conteo.textContent = n;
    if (vacio) vacio.hidden = visibles !== 0;
    // Reajusta el "+N" de técnicas en las tarjetas que acaban de hacerse visibles
    // (base.js se carga después, por eso se comprueba que exista).
    if (window.ajustarTecnicas) window.ajustarTecnicas();
  }

  document.querySelectorAll('.pildora').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filtro;
      estado[f] = b.dataset.valor;
      document.querySelectorAll('.pildora[data-filtro="' + f + '"]').forEach(function (o) { o.classList.remove('activa'); });
      b.classList.add('activa');
      aplicar();
    });
  });
  if (buscar) buscar.addEventListener('input', function () {
    estado.q = buscar.value;
    estado.tec = '';   // al escribir, cae el filtro exacto por técnica y vuelve la búsqueda por texto
    aplicar();
  });

  // Mapa slug -> etiqueta legible (B7)
  var tecLabels = {};
  try { tecLabels = JSON.parse(document.getElementById('tec-labels').textContent || '{}'); } catch (e) {}

  // Prefiltro por ?dif= o ?so= (atajos de la portada): pulsa la píldora que toca
  ['dif', 'so'].forEach(function (f) {
    var v = new URLSearchParams(location.search).get(f);
    if (v) document.querySelectorAll('.pildora[data-filtro="' + f + '"]').forEach(function (b) { if (b.dataset.valor === v) b.click(); });
  });

  // Prefiltro por ?tec= (slug exacto) o ?q= (texto libre).
  var params = new URLSearchParams(location.search);
  var tec = params.get('tec');
  var q = params.get('q');
  if (tec) {
    // Filtro exacto por técnica: el cuadro muestra la etiqueta bonita, pero filtra por slug exacto.
    estado.tec = tec;
    if (buscar) buscar.value = tecLabels[tec] || tec.replace(/-/g, ' ');
    aplicar();
  } else if (q && buscar) {
    buscar.value = q; estado.q = q; aplicar();
  }
})();
