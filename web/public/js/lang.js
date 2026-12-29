/*
 * Selector de idioma ES / EN.
 *
 * El idioma nativo del sitio es el ESPAÑOL. Al pulsar "EN" se traduce la página
 * al inglés con el widget de traducción de Google (en cliente) y se muestra un
 * aviso de que es una traducción automática, con el correo del autor.
 *
 * El botón ES/EN ya está en la cabecera (Base.astro); aquí solo se cablea.
 */
(function () {
  "use strict";

  var EMAIL = "francisco.gutierrez.garcia@protonmail.com";

  // --- almacenamiento / cookies del widget de Google ---
  function setCookie(n, v) {
    document.cookie = n + "=" + v + ";path=/;SameSite=Lax";
    document.cookie = n + "=" + v + ";path=/;domain=" + location.hostname + ";SameSite=Lax";
  }
  function delCookie(n) {
    var past = ";expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = n + "=;path=/" + past;
    document.cookie = n + "=;path=/;domain=" + location.hostname + past;
  }
  function currentLang() {
    try { return localStorage.getItem("site-lang") || "es"; } catch (e) { return "es"; }
  }
  function storeLang(l) { try { localStorage.setItem("site-lang", l); } catch (e) {} }

  // --- widget de Google Translate (oculto; lo gobierna nuestro botón) ---
  function ensureWidget() {
    if (document.getElementById("google_translate_element")) return;
    var d = document.createElement("div");
    d.id = "google_translate_element";
    d.style.display = "none";
    document.body.appendChild(d);
    window.googleTranslateElementInit = function () {
      try {
        new google.translate.TranslateElement(
          { pageLanguage: "es", includedLanguages: "en", autoDisplay: false },
          "google_translate_element"
        );
      } catch (e) {}
    };
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.body.appendChild(s);
  }
  // Fuerza la traducción manejando el <select> que crea el widget.
  function driveTranslate(to) {
    var tries = 0;
    (function attempt() {
      var sel = document.querySelector("select.goog-te-combo");
      if (sel) {
        sel.value = to === "en" ? "en" : "";
        sel.dispatchEvent(new Event("change"));
      } else if (tries++ < 60) {
        setTimeout(attempt, 150);
      }
    })();
  }

  // --- aviso (popup) de traducción automática ---
  function showDisclaimer() {
    if (document.getElementById("lang-modal")) return;
    var ov = document.createElement("div");
    ov.id = "lang-modal";
    ov.className = "lang-modal__overlay";
    ov.innerHTML =
      '<div class="lang-modal__box" role="dialog" aria-modal="true" aria-labelledby="lang-modal-title">' +
        '<h2 id="lang-modal-title" class="lang-modal__title">\uD83C\uDF10 Automatic English translation</h2>' +
        '<p class="lang-modal__text">Sorry if some of the English on this site isn\u2019t perfectly correct \u2014 it is an ' +
        '<strong>automatic translation</strong>. The author, <strong>Francisco Guti\u00e9rrez Garc\u00eda</strong>, ' +
        'is a native <strong>Spanish</strong> speaker, so the original (and most accurate) version is the Spanish one.</p>' +
        '<p class="lang-modal__text">If anything is unclear or you have a question, feel free to email me at ' +
        '<a class="lang-modal__mail" href="mailto:' + EMAIL + '">' + EMAIL + '</a>.</p>' +
        '<button type="button" class="lang-modal__btn">Got it</button>' +
      '</div>';
    document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    ov.querySelector(".lang-modal__btn").addEventListener("click", close);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", function esc(e) {
      if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc); }
    });
  }

  // --- textos con traducción fijada a mano (el resto lo traduce Google) ---
  var FIJOS = {
    "Página oficial": "Official page",
    "Destacadas": "Featured",
    "Ruta recomendada": "Recommended path",
    "Ahora estoy centrado en la OSCP (PEN-200). Los writeups quedan como archivo de consulta.": "I'm currently focused on the OSCP (PEN-200). The writeups remain here as a reference archive."
  };
  function ponerFijos() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var es = n.nodeValue.trim();
      if (!Object.prototype.hasOwnProperty.call(FIJOS, es)) continue;
      n.nodeValue = n.nodeValue.replace(es, FIJOS[es]);
      n.parentNode.classList.add("notranslate");
      n.parentNode.setAttribute("translate", "no");
    }
  }

  // --- acciones del selector ---
  function goEnglish() {
    storeLang("en");
    setCookie("googtrans", "/es/en");
    showDisclaimer();
    ponerFijos();
    ensureWidget();
    driveTranslate("en");
    syncToggle();
  }
  function goSpanish() {
    storeLang("es");
    delCookie("googtrans");
    location.reload(); // recarga limpia al idioma original
  }

  function syncToggle() {
    var l = currentLang();
    var btns = document.querySelectorAll(".lang-switch [data-lang]");
    Array.prototype.forEach.call(btns, function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-lang") === l);
    });
  }

  // --- cablear los selectores (cabecera y menú móvil; ya existen en el HTML) ---
  function wire() {
    var wraps = document.querySelectorAll(".lang-switch");
    if (!wraps.length) return;
    Array.prototype.forEach.call(wraps, function (wrap) {
      if (wrap.dataset.wired) return;
      wrap.dataset.wired = "1";
      var es = wrap.querySelector('[data-lang="es"]');
      var en = wrap.querySelector('[data-lang="en"]');
      if (es) es.addEventListener("click", function () { if (currentLang() !== "es") goSpanish(); });
      if (en) en.addEventListener("click", goEnglish);
    });
    syncToggle();
    // Si el visitante dejó el sitio en inglés, se vuelve a aplicar.
    if (currentLang() === "en") { ponerFijos(); ensureWidget(); driveTranslate("en"); }
  }

  if (document.readyState !== "loading") wire();
  else document.addEventListener("DOMContentLoaded", wire);
})();
