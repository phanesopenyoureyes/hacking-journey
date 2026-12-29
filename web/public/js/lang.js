/*
 * Selector de idioma ES / EN.
 *
 * El idioma nativo del sitio es el ESPAÑOL. Al pulsar "EN" la interfaz se pone en
 * inglés con los textos fijos de abajo, el cuerpo de los writeups lo traduce el
 * widget de Google (en cliente) y se muestra un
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
    ov.className = "lang-modal__overlay notranslate"; // ya está en inglés
    ov.setAttribute("translate", "no");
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
  // Clave: el texto español exacto. Al añadir una técnica en español a TEC_LABEL
  // (src/lib/datos.js) hay que poner aquí su inglés.
  var FIJOS = {
    // Menú, botones y pie
    "Saltar al contenido": "Skip to content",
    "Navegación principal": "Main navigation",
    "Navegación móvil": "Mobile navigation",
    "Menú": "Menu",
    "Cambiar tema": "Change theme",
    "Inicio": "Home",
    "Máquinas": "Machines",
    "Certificaciones": "Certifications",
    "Herramientas": "Tools",
    "Preparación": "Preparation",
    "Sobre mí": "About me",
    "Contacto": "Contact",
    "LinkedIn de Francisco Gutiérrez": "Francisco Gutiérrez on LinkedIn",
    "GitHub de Francisco Gutiérrez": "Francisco Gutiérrez on GitHub",
    "Writeups propios de máquinas retiradas de Hack The Box, con fines educativos.": "My own writeups of retired Hack The Box machines, for educational purposes.",
    "Repositorio": "Repository",
    "Textos CC BY 4.0 · Código Apache 2.0": "Texts CC BY 4.0 · Code Apache 2.0",
    "Página no encontrada": "Page not found",
    "La página que buscas no existe o se ha movido.": "The page you are looking for does not exist or has moved.",
    "Volver al inicio": "Back to home",
    // Portada
    "Writeups de Hack The Box en español.": "Hack The Box writeups in Spanish.",
    "Úsalos para aprender una técnica, repasar o salir de un atasco, desde el primer escaneo hasta root.": "Use them to learn a technique, review or get unstuck, from the first scan to root.",
    "Ver máquinas": "View machines",
    "ph4n3s en Hack The Box": "ph4n3s on Hack The Box",
    "Estudiante de ASIR": "ASIR student",
    "Ilustración 3D de un ordenador: en el monitor se resuelve la máquina Soccer de Hack The Box, desde el nmap hasta root.": "3D illustration of a computer: on the monitor, the Hack The Box machine Soccer is being solved, from nmap to root.",
    "Máquinas resueltas": "Machines solved",
    "Certificación": "Certification",
    "En preparación": "In progress",
    "Inglés": "English",
    "Las fases de cada writeup": "The phases of each writeup",
    "Reconocimiento": "Reconnaissance",
    "Enumeración": "Enumeration",
    "Explotación": "Exploitation",
    "Escalada": "Escalation",
    "Mitigación": "Mitigation",
    "Destacadas": "Featured",
    "Lo que me costó": "What I struggled with",
    "Leer el writeup": "Read the writeup",
    "de": "of",
    "Write ups": "Write-ups",
    "Busca la máquina que se te resiste o elige la técnica que quieras practicar.": "Search for the machine you are stuck on or pick the technique you want to practise.",
    "Buscar una máquina o una técnica": "Search for a machine or a technique",
    "Máquina o técnica": "Machine or technique",
    "Buscar": "Search",
    "Dificultad": "Difficulty",
    "Sistema": "System",
    "Técnica": "Technique",
    "Fácil": "Easy",
    "Media": "Medium",
    "Difícil": "Hard",
    "Insane": "Insane",
    "Otro": "Other",
    // Resúmenes de la portada (si cambia el writeup, los traduce Google hasta actualizarlos aquí)
    "Máquina Linux de una sola web, construida alrededor de una inyección SQL basada en UNION. El formulario Player Eligibility Check pasa el parámetro player a una consulta sin sanear.": "Linux machine with a single website, built around a UNION-based SQL injection. The Player Eligibility Check form passes the player parameter to a query without sanitising it.",
    "Union me costó precisamente por su punto ciego: lo normal es apoyarse en la diferencia entre una condición verdadera y una falsa, pero aquí ambas devolvían lo mismo (\"Congratulations\"), así que me pasé un buen rato sin entender por qué no avanzaba.": "I struggled with Union precisely because of its blind spot: normally you rely on the difference between a true and a false condition, but here both returned the same thing (\"Congratulations\"), so I spent quite a while without understanding why I was getting nowhere.",
    "Máquina Linux construida enteramente sobre una aplicación web. El acceso inicial encadena cuatro debilidades: una subida de ficheros que descomprime ZIP sin control, lo que permite leer ficheros del sistema mediante un symlink; una inyección SQL en /shop cuyo filtro se evade con un salto de línea; el privilegio FILE de un MySQL que corre como root, que convierte la inyección en escritura de ficheros (INTO OUTFILE); y un LFI que ejecuta lo escrito.": "Linux machine built entirely on a web application. Initial access chains four weaknesses: a file upload that unzips ZIP files without any checks, which allows reading system files through a symlink; an SQL injection in /shop whose filter is bypassed with a line break; the FILE privilege of a MySQL running as root, which turns the injection into file writing (INTO OUTFILE); and an LFI that executes what was written.",
    "Lo que más me costó fue la enumeración: me faltaba método para enumerar la base de datos y, sobre todo, binarios.": "What I struggled with most was enumeration: I lacked a method for enumerating the database and, above all, binaries.",
    "Máquina Windows muy \"de superficie pequeña\": solo expone IIS (443) y RDP (3389), y no da pistas —ni versiones concretas, ni rutas, ni fuzzing útil—. La vía es buscar CVE por fecha que encajen con la tecnología (IIS 10 / ASP.NET) y probar.": "Windows machine with a very small attack surface: it only exposes IIS (443) and RDP (3389), and gives no clues: no specific versions, no paths, no useful fuzzing. The way in is to search for CVEs by date that match the technology (IIS 10 / ASP.NET) and try them.",
    "DarkTrust me enseñó una forma de atacar que no había practicado tanto: cuando la máquina no te da pistas (ni versiones, ni rutas, ni fuzzing), la vía es ubicarte en el tiempo —mirar la fecha de la máquina y buscar qué CVE recientes encajan con la tecnología que ves—.": "DarkTrust taught me a way of attacking I had not practised as much: when the machine gives you no clues (no versions, no paths, no fuzzing), the way in is to place yourself in time: look at the machine's date and search for recent CVEs that match the technology you see.",
    // Máquinas y fichas de writeup
    "writeups publicados. Filtra por dificultad, sistema o busca por nombre.": "published writeups. Filter by difficulty or system, or search by name.",
    "Buscar máquina o técnica…": "Search machine or technique…",
    "Todas": "All",
    "Todos": "All",
    "Sistema operativo": "Operating system",
    "Listado de máquinas": "List of machines",
    "No hay máquinas que coincidan con el filtro.": "No machines match the filter.",
    "en curso": "in progress",
    "Activa": "Active",
    "Máquina activa en HTB — writeup al retirarse": "Active HTB machine — writeup once it retires",
    "Resuelta · writeup disponible cuando HTB la retire": "Solved · writeup available once HTB retires it",
    "máquinas": "machines",
    "Índice": "Contents",
    "Técnicas": "Techniques",
    "Ver en HTB": "View on HTB",
    "Más writeups": "More writeups",
    "Anterior": "Previous",
    "Siguiente": "Next",
    "Captura ampliada": "Enlarged screenshot",
    "Cerrar": "Close",
    // Títulos de sección
    "Resumen": "Summary",
    "Escalada de privilegios": "Privilege escalation",
    "Escalada de Privilegios": "Privilege escalation",
    "Puntos débiles expuestos": "Exposed weaknesses",
    "Lo que me costó / Lo que aprendí": "What I struggled with / What I learned",
    "Qué he aprendido": "What I have learned",
    "Post-explotación": "Post-exploitation",
    "Post-Explotación / Flags": "Post-exploitation / Flags",
    "Postexplotación": "Post-exploitation",
    "Acceso inicial": "Initial access",
    "Qué hace": "What it does",
    "Uso": "Usage",
    "El script": "The script",
    "Notas": "Notes",
    "Qué evalúa": "What it assesses",
    "Qué cubre": "What it covers",
    "Qué aprendí": "What I learned",
    "Destrezas": "Skills",
    "Cómo me preparé": "How I prepared",
    "Recursos": "Resources",
    "Ruta recomendada": "Recommended path",
    // Sobre mí
    "Seguridad ofensiva · alias": "Offensive security · alias",
    "en Hack The Box. Estudiante de ASIR.": "on Hack The Box. ASIR student.",
    "Este sitio reúne mis writeups de máquinas retiradas de Hack The Box y mi preparación de certificaciones.": "This site brings together my writeups of retired Hack The Box machines and my certification preparation.",
    "En cada máquina explico el": "For each machine I explain the",
    "porqué": "why",
    "de cada paso, no solo el comando, y cierro con la nota de mitigación que habría evitado el fallo: documento criterio y método, no solo el resultado.": "behind every step, not just the command, and I close with the mitigation note that would have prevented the flaw: I document judgement and method, not just the result.",
    "Casi todos van del reconocimiento a la escalada de privilegios, y todos cierran con la nota de mitigación.": "Almost all of them go from reconnaissance to privilege escalation, and they all close with the mitigation note.",
    "Ahora estoy centrado en la OSCP (PEN-200). Los writeups quedan como archivo de consulta.": "I'm currently focused on the OSCP (PEN-200). The writeups remain here as a reference archive.",
    "máquinas documentadas": "documented machines",
    "inglés de Cambridge, 2025": "Cambridge English, 2025",
    "Fines educativos.": "Educational purposes.",
    "Solo documento máquinas retiradas de Hack The Box, resueltas en entornos de laboratorio autorizados.": "I only document retired Hack The Box machines, solved in authorised lab environments.",
    // Certificaciones, herramientas y preparación
    "Los títulos que tengo y el que estoy preparando. Abre los que ya tengo: cada uno esconde algo que tocar.": "The certifications I hold and the one I am preparing for. Open the ones I already have: each one hides something to play with.",
    "Obtenida": "Obtained",
    "Ver el título": "View certificate",
    "Página oficial": "Official page",
    "Advanced, inglés de Cambridge": "Advanced, Cambridge English",
    "OffSec · curso PEN-200": "OffSec · PEN-200 course",
    "Temas": "Topics",
    "Más información": "More information",
    "Ver repositorio": "View repository",
    "certificaciones": "certifications",
    "herramientas": "tools",
    "preparación": "preparation",
    "Destrezas del examen": "Exam skills",
    "Bloques de la preparación": "Preparation blocks",
    "Toca el libro, la capilla, la barca o la pluma.": "Touch the book, the chapel, the boat or the pen.",
    "Ilustración 3D: un libro abierto del que salen una capilla gótica, un puente de piedra y un río con una barca.": "3D illustration: an open book from which a Gothic chapel, a stone bridge and a river with a boat emerge.",
    "Cinco bloques, en orden, hasta la medalla. Pulsa una isla para ir a ella.": "Five blocks, in order, up to the medal. Click an island to go to it.",
    "Ilustración 3D: cinco islas unidas por un camino, una por bloque del eJPT: telescopio, puertas, cohete, túnel y ventana web.": "3D illustration: five islands joined by a path, one per eJPT block: telescope, doors, rocket, tunnel and web window.",
    "El examen es una empresa entera. Cada planta es una fase: púlsalas para abrirlas.": "The exam is an entire company. Each floor is a phase: click them to open them.",
    "Ilustración 3D: el edificio de una empresa con una fase de la CPTS en cada planta: radar, caja fuerte, árbol del dominio, webs, escalera hasta root e informe en la azotea.": "3D illustration: a company building with one CPTS phase on each floor: radar, safe, domain tree, websites, stairs up to root and the report on the roof.",
    "Scripts y utilidades propias.": "My own scripts and utilities.",
    "Todavía no hay herramientas publicadas.": "No tools published yet.",
    "Creador de directorios de trabajo para HTB": "HTB working directory creator",
    "Escáner de red de contenedores": "Container network scanner",
    "Preparación de certificaciones": "Certification preparation",
    "Mis hojas de preparación, con las máquinas en orden, el tema de cada una y los labs que merecen la pena.": "My preparation sheets, with the machines in order, the topic of each one and the labs worth doing.",
    "Ver la preparación": "View the preparation",
    "Apuntes": "Notes",
    "Abrir la hoja": "Open the sheet",
    "Mi hoja de cálculo completa: máquinas, temas, plazos y labs. Ábrela, hazte una copia y ve marcando.": "My full spreadsheet: machines, topics, deadlines and labs. Open it, make a copy and tick things off.",
    "Máquinas, por orden": "Machines, in order",
    "Labs y Pro Labs": "Labs and Pro Labs",
    "Servicios": "Services",
    "Fundamentos": "Fundamentals",
    "Directorio Activo": "Active Directory",
    "Simulacro": "Mock exam",
    "Enumeración y metodología": "Enumeration and methodology",
    "Auditoría de servicios": "Service auditing",
    "Explotación y escalada": "Exploitation and escalation",
    "Fundamentos y enumeración": "Fundamentals and enumeration",
    "Contraseñas y servicios": "Passwords and services",
    "Pivoting y Active Directory": "Pivoting and Active Directory",
    "Aplicaciones y escalada": "Applications and escalation",
    "Informe y simulacro": "Report and mock exam",
    "Enumeración: mirar bien antes de tocar nada.": "Enumeration: look carefully before touching anything.",
    "Servicios: qué hay detrás de cada puerto.": "Services: what is behind each port.",
    "Explotación: entrar y subir hasta arriba.": "Exploitation: get in and climb to the top.",
    "Pivoting: cruzar a la red que no se ve.": "Pivoting: cross into the network you cannot see.",
    "Web: formularios, subidas y fallos.": "Web: forms, uploads and flaws.",
    "Labs del curso Penetration Testing Student": "Penetration Testing Student course labs",
    "Todo el temario guiado y, al final, labs sin guía.": "The whole syllabus guided and, at the end, unguided labs.",
    "Durante los bloques 1 a 5": "During blocks 1 to 5",
    "Simulacros tipo examen": "Exam-style mock tests",
    "Varios hosts, como el real: enumerar, explotar, pivotar y tomar notas.": "Several hosts, like the real one: enumerate, exploit, pivot and take notes.",
    "Al final, a contrarreloj": "At the end, against the clock",
    "Red de 3 máquinas centrada en pivoting.": "Network of 3 machines focused on pivoting.",
    "Con el bloque de pivoting": "With the pivoting block",
    "Blue, Ice, Ignite, Startup, RootMe y Skynet": "Blue, Ice, Ignite, Startup, RootMe and Skynet",
    "Metasploit, CMS, subida de archivos y escalada.": "Metasploit, CMS, file upload and escalation.",
    "Bloques 1 a 3 y web": "Blocks 1 to 3 and web",
    "Máquinas guiadas para coger soltura.": "Guided machines to gain confidence.",
    "Antes de empezar": "Before you start",
    "Active Directory completo, pivoting y movimiento lateral.": "Full Active Directory, pivoting and lateral movement.",
    "Justo antes de reservar el examen": "Right before booking the exam",
    "14 máquinas: pivoting, web, escalada en Linux y algo de AD.": "14 machines: pivoting, web, Linux escalation and some AD.",
    "Tras la fase 5, antes de Zephyr": "After phase 5, before Zephyr",
    "Una red pequeña para calentar.": "A small network to warm up.",
    "Antes de Zephyr": "Before Zephyr",
    "Chains de VulnLab": "VulnLab Chains",
    "Cadenas cortas de 2 o 3 máquinas con AD.": "Short chains of 2 or 3 machines with AD.",
    "Mientras haces las fases 3 y 5": "While you do phases 3 and 5",
    "Red corporativa grande de AD, más de lo que pide la CPTS.": "Large corporate AD network, more than the CPTS requires.",
    "Opcional, si te falta confianza": "Optional, if you lack confidence",
    // Etiquetas de técnicas y temas
    "Enumeración web": "Web enumeration",
    "Enumeración SMB": "SMB enumeration",
    "Enumeración LDAP": "LDAP enumeration",
    "Reutilización de credenciales": "Credential reuse",
    "Credenciales por defecto": "Default credentials",
    "Inyección SQL": "SQL injection",
    "Inyección de comandos": "Command injection",
    "Inyección de clave SSH": "SSH key injection",
    "Clave SSH": "SSH key",
    "Crackeo de hash": "Hash cracking",
    "Fuga de información": "Information disclosure",
    "Lectura de ficheros": "File read",
    "Carga de archivos": "File upload",
    "Exposición de .git": "Exposed .git",
    "Exposición de herramienta": "Exposed tool",
    "sudo mal configurado": "sudo misconfiguration",
    "Abuso de cron": "Cron abuse",
    "Exploit de kernel": "Kernel exploit",
    "Bypass de autenticación": "Authentication bypass",
    "Backdoor PHP": "PHP backdoor",
    "Backdoor UnrealIRCd": "UnrealIRCd backdoor",
    "RCE en binwalk": "binwalk RCE",
    "Abuso de NSClient++": "NSClient++ abuse",
    "FTP anónimo": "Anonymous FTP",
    "Esteganografía": "Steganography",
    "Evasión de AV": "AV evasion",
    "Contraseñas en GPP": "GPP passwords",
    "Fuga de descriptor (SCM_RIGHTS)": "Descriptor leak (SCM_RIGHTS)",
    "Captura de credenciales": "Credential capture",
    "Abuso de servicio (binpath)": "Service abuse (binpath)",
    "Contenedor privilegiado": "Privileged container",
    "Recuperación de datos": "Data recovery",
    "Inyección de DLL": "DLL injection",
    "Extracción de credenciales": "Credential extraction",
    "Credenciales de Firefox": "Firefox credentials",
    "Deserialización (pickle)": "Deserialization (pickle)",
    "Falsificación de JWT": "JWT forgery",
    "Credenciales de WinSCP": "WinSCP credentials",
    "Secuestro de DLL": "DLL hijacking",
    "Fuzzing de subdominios": "Subdomain fuzzing",
    "Credenciales en base de datos": "Credentials in database",
    "Credenciales en variables de entorno": "Credentials in environment variables",
    "Credenciales en configuración": "Credentials in configuration",
    "Análisis de PCAP": "PCAP analysis",
    "Organización": "Organisation",
    "Redes": "Networking",
    "Web": "Web",
    "Pivoting": "Pivoting",
    "Idiomas": "Languages",
    "Informe": "Reporting",
    "Credenciales en fichero": "Credentials in file",
    "Fuerza bruta bypass": "Brute-force protection bypass",
    "Escape de contenedor": "Container escape",
    "Robo de cookie": "Cookie theft",
    "War malicioso": "Malicious WAR",
    "Bypass de filtro": "Filter bypass",
    "Tomcat": "Tomcat",
    "Pkexec": "Pkexec",
    "Into outfile": "Into outfile",
    "Library hijacking": "Library hijacking",
    "Bludit": "Bludit",
    "Ssti": "Ssti",
    "Linux": "Linux",
    "Windows": "Windows",
    "Reading": "Reading",
    "Writing": "Writing",
    "Listening": "Listening",
    "Speaking": "Speaking",
    "script": "script"
  };
  // Textos con un número, una fecha o un nombre dentro
  var MESES = { ene: "Jan", feb: "Feb", mar: "Mar", abr: "Apr", may: "May", jun: "Jun", jul: "Jul", ago: "Aug", sep: "Sep", oct: "Oct", nov: "Nov", dic: "Dec" };
  var PATRONES = [
    [/^(\d+) min de lectura$/, function (m) { return m[1] + " min read"; }],
    [/^Las (\d+) máquinas$/, function (m) { return "All " + m[1] + " machines"; }],
    [/^(\d+) máquinas?$/, function (m) { return m[1] + (m[1] === "1" ? " machine" : " machines"); }],
    [/^(\d+) máquinas en (\d+) (fases|bloques)$/, function (m) { return m[1] + " machines in " + m[2] + (m[3] === "fases" ? " phases" : " blocks"); }],
    [/^Hoja de preparación (.+)$/, function (m) { return m[1] + " preparation sheet"; }],
    [/^Preparación (eJPT|CPTS)$/, function (m) { return m[1] + " preparation"; }],
    [/^Fase (\d): (.+)\.$/, function (m) { return FIJOS[m[2]] && "Phase " + m[1] + ": " + FIJOS[m[2]] + "."; }],
    [/^(\d+ )?(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic) (\d{4})$/, function (m) { return (m[1] || "") + MESES[m[2]] + " " + m[3]; }],
    // Flechas y números de apartado: se conservan y se traduce lo de dentro
    [/^(← |\d+\. )(.+)$/, function (m) { var e = ingles(m[2]); return e && m[1] + e; }],
    [/^(.+)( [→↗])$/, function (m) { var e = ingles(m[1]); return e && e + m[2]; }]
  ];
  function ingles(es) {
    es = es.replace(/\s+/g, " ").trim();
    if (Object.prototype.hasOwnProperty.call(FIJOS, es)) return FIJOS[es];
    for (var i = 0; i < PATRONES.length; i++) { var m = es.match(PATRONES[i][0]); if (m) return PATRONES[i][1](m) || null; }
    return null;
  }
  function proteger(el) { el.classList.add("notranslate"); el.setAttribute("translate", "no"); }
  function ponerFijos(raiz) {
    raiz = raiz || document.body;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode, en = ingles(n.nodeValue);
      if (!en || /^(SCRIPT|STYLE)$/.test(p.tagName) || p.closest("pre, code")) continue;
      // El cuerpo de los writeups es de Google: aquí solo sus títulos de sección
      if (p.closest(".prosa") && !p.closest(".otras") && !(/^H[2-4]$/.test(p.tagName) && p.childNodes.length === 1)) continue;
      n.nodeValue = n.nodeValue.match(/^\s*/)[0] + en + n.nodeValue.match(/\s*$/)[0];
      proteger(p);
    }
    Array.prototype.forEach.call(raiz.querySelectorAll("[aria-label], [placeholder], [title]"), function (el) {
      ["aria-label", "placeholder", "title"].forEach(function (a) {
        var e = el.hasAttribute(a) && ingles(el.getAttribute(a));
        if (e) { el.setAttribute(a, e); if (a === "placeholder") proteger(el); }
      });
    });
  }
  // Google se come los espacios y signos que rodean a un nombre protegido ("toEternalBlue(")
  // y deja suelto el artículo inicial: se protegen también, solo en inglés.
  function protegerEspacios() {
    function espacio(t) { var s = document.createElement("span"); proteger(s); s.textContent = t; return s; }
    Array.prototype.forEach.call(document.querySelectorAll(".prosa .notranslate, .toc .notranslate, .t .notranslate"), function (el) {
      if (/^H[1-6]$/.test(el.tagName) || el.closest("pre")) return;
      // El texto vecino puede estar fuera de la negrita que envuelve al nombre
      function borde(lado) {
        var n = el;
        while (!n[lado] && /^(STRONG|EM|B|I|A)$/.test(n.parentNode.tagName)) n = n.parentNode;
        return n;
      }
      var ini = borde("previousSibling"), fin = borde("nextSibling"), a = ini.previousSibling, d = fin.nextSibling;
      if (a && a.nodeType === 3) {
        var articulo = !a.previousSibling && /^\s*(El|La|Los|Las)\s+$/.test(a.nodeValue);
        var antes = articulo ? a.nodeValue : a.nodeValue.match(/[\s("«“]*$/)[0];
        if (antes) {
          a.nodeValue = a.nodeValue.slice(0, a.nodeValue.length - antes.length);
          ini.parentNode.insertBefore(espacio(articulo ? "The " : antes), ini);
        }
      }
      if (d && d.nodeType === 3) {
        var tras = d.nodeValue.match(/^[\s.,;:!?)"»”]*/)[0];
        if (tras) {
          d.nodeValue = d.nodeValue.slice(tras.length);
          fin.parentNode.insertBefore(espacio(tras), d);
        }
      }
    });
  }
  function ponerPagina() {
    if (document.documentElement.dataset.ingles) return;
    document.documentElement.dataset.ingles = "1";
    ponerFijos();
    protegerEspacios();
    document.title = document.title.replace(/[^·—]+/g, function (x) { var t = x.trim(); return x.replace(t, ingles(t) || t); });
    // Texto que va cambiando bajo las escenas 3D
    var estado = document.querySelector(".estado-red");
    if (estado && !estado.dataset.vigilado) {
      estado.dataset.vigilado = "1"; proteger(estado);
      new MutationObserver(function () { if (currentLang() === "en") ponerFijos(estado); }).observe(estado, { childList: true });
    }
    // Las tarjetas también se encuentran por la etiqueta en inglés
    Array.prototype.forEach.call(document.querySelectorAll(".tarjeta[data-tec-label]"), function (t) {
      if (t.dataset.en) return;
      t.dataset.en = "1";
      t.dataset.tecLabel += " · " + Array.prototype.map.call(t.querySelectorAll(".tec"), function (c) { return c.textContent; }).join(" · ").toLowerCase();
    });
    var b = document.getElementById("buscar");
    if (b && b.value) {
      if (new URLSearchParams(location.search).get("tec")) b.value = ingles(b.value) || b.value;
      else b.dispatchEvent(new Event("input"));
    }
    if (window.ajustarTecnicas) window.ajustarTecnicas(); // los chips cambian de ancho
  }

  // --- acciones del selector ---
  function goEnglish() {
    storeLang("en");
    setCookie("googtrans", "/es/en");
    showDisclaimer();
    ponerPagina();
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
    if (currentLang() === "en") { ponerPagina(); ensureWidget(); driveTranslate("en"); }
  }

  if (document.readyState !== "loading") wire();
  else document.addEventListener("DOMContentLoaded", wire);
})();
