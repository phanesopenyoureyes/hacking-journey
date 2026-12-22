// Filtros del listado de máquinas (D5: externalizado, sin script inline).
(function () {
  var estado = { dif: '', so: '', q: '' };
  var tarjetas = Array.prototype.slice.call(document.querySelectorAll('#rejilla .tarjeta'));
  var conteo = document.getElementById('conteo');
  var vacio = document.getElementById('vacio');
  var buscar = document.getElementById('buscar');

  function aplicar() {
    var n = 0;
    tarjetas.forEach(function (t) {
      var okDif = !estado.dif || t.dataset.dif === estado.dif;
      var okSo = !estado.so || t.dataset.so === estado.so;
      var q = estado.q.trim().toLowerCase();
      var okQ = !q || t.dataset.nombre.indexOf(q) > -1 || (t.dataset.tec || '').indexOf(q) > -1 || (t.dataset.tecLabel || '').indexOf(q) > -1;
      var ver = okDif && okSo && okQ;
      t.classList.toggle('oculta', !ver);
      if (ver) n++;
    });
    if (conteo) conteo.textContent = n;
    if (vacio) vacio.hidden = n !== 0;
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
  if (buscar) buscar.addEventListener('input', function () { estado.q = buscar.value; aplicar(); });

  // Mapa slug -> etiqueta legible (B7)
  var tecLabels = {};
  try { tecLabels = JSON.parse(document.getElementById('tec-labels').textContent || '{}'); } catch (e) {}

  // Prefiltro por ?dif= o ?so= (atajos de la portada): pulsa la píldora que toca
  ['dif', 'so'].forEach(function (f) {
    var v = new URLSearchParams(location.search).get(f);
    if (v) document.querySelectorAll('.pildora[data-filtro="' + f + '"]').forEach(function (b) { if (b.dataset.valor === v) b.click(); });
  });

  // Prefiltro por ?tec= (slug) o ?q= (texto). Si es un slug conocido, muestra su etiqueta bonita.
  var params = new URLSearchParams(location.search);
  var tec = params.get('tec');
  var q = params.get('q');
  var inicial = tec ? (tecLabels[tec] || tec.replace(/-/g, ' ')) : q;
  if (inicial && buscar) { buscar.value = inicial; estado.q = inicial; aplicar(); }
})();
