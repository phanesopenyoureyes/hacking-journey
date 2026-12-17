// Contadores animados de la portada (D5: externalizado, sin script inline).
(function () {
  var nums = document.querySelectorAll('[data-contar]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animar(el) {
    var fin = parseInt(el.getAttribute('data-contar'), 10) || 0;
    if (reduce) { el.textContent = fin; return; }
    var ini = null, dur = 1100;
    function paso(t) {
      if (!ini) ini = t;
      var p = Math.min((t - ini) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(e * fin);
      if (p < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }
  if (!('IntersectionObserver' in window)) {
    nums.forEach(function (n) { animar(n); });
    return;
  }
  var io = new IntersectionObserver(function (ent) {
    ent.forEach(function (x) { if (x.isIntersecting) { animar(x.target); io.unobserve(x.target); } });
  }, { threshold: 0.4 });
  nums.forEach(function (n) { io.observe(n); });
})();
