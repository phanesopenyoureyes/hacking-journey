---
titulo: "Blunder"
fecha: 2026-12-17
plataforma: htb
so: linux
dificultad: Fácil
estado: publicado
tecnicas: [enumeracion-web, fuzzing, bludit, cve, fuerza-bruta-bypass, rce, credenciales-en-fichero, crackeo-de-hash, sudo-misconfig]
herramientas: [nmap, ffuf, curl, metasploit, nc]
htb: "https://app.hackthebox.com/machines/Blunder"
---

# Blunder

[![Icono de la máquina Blunder en Hack The Box](capturas/blunder-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Blunder)

## Resumen

Máquina **Linux** que sirve un **Bludit 3.9.2**, un CMS *flat-file* (sin base de datos, basado en
ficheros) con varios fallos conocidos. Un `todo.txt` filtra el usuario **fergus** y la propia web
regala la contraseña en uno de sus artículos. La protección anti–fuerza bruta de Bludit se evita con
**CVE-2019-17240**, y ya autenticado se consigue ejecución de código con **CVE-2019-16113** (RCE
autenticado por *path traversal* en la subida de imágenes), lo que da una shell como `www-data`.

En las bases de datos de Bludit hay un segundo usuario, **Hugo**, con su contraseña en forma de hash
**SHA-1**. Crackeado, sirve para hacer `su hugo` y leer la flag de usuario.

Para root, la versión de **sudo (1.8.25p1)** es vulnerable a **CVE-2019-14287**: la regla
`(ALL, !root) /bin/bash` pretende dejar ejecutar `/bin/bash` como cualquier usuario *menos* root,
pero pasando un UID `-1` (`#-1`) se obtiene precisamente una shell de **root**.

## Reconocimiento

El TTL cercano a **63** indica **Linux**:

![Ping y TTL 63](capturas/blunder-01-ping.png)

El escaneo completo de puertos solo deja el **80/tcp (HTTP)** abierto:

![Escaneo de puertos: solo el 80](capturas/blunder-02-puertos.png)

El escaneo de versiones confirma **Apache 2.4.41 (Ubuntu)** y un sitio titulado *"Blunder | A blunder
of interesting facts"*:

![Detección de versiones](capturas/blunder-03-versiones.png)

La web es un blog de curiosidades. Un detalle importante: en el artículo sobre **Stephen King** se
menciona al personaje **RolandDeschain** ("the best fictional character ... in The Dark tower
series"), un dato que luego resulta ser la pista de la contraseña:

![Web principal de Blunder](capturas/blunder-04-web.png)

## Enumeración

Fuzzeando con **ffuf** aparecen rutas interesantes: `/admin`, `install.php`, `todo.txt`, `.gitignore`
y `.git/`:

![Fuzzing de contenido con ffuf](capturas/blunder-05-ffuf.png)

En `/admin` hay un panel de login de **Bludit**:

![Login de Bludit](capturas/blunder-06-bludit-login.png)

El HTML del panel revela la versión del CMS, **Bludit 3.9.2** (se ve en los `?version=3.9.2` de los
recursos):

![Versión de Bludit: 3.9.2](capturas/blunder-07-version-bludit.png)

El fichero `todo.txt` filtra un nombre de usuario, **fergus**:

![todo.txt revela al usuario fergus](capturas/blunder-08-todo-fergus.png)

## Acceso inicial — Bludit 3.9.2

Bludit **3.9.2** arrastra varios CVE. El primero, **CVE-2019-17240**, permite **saltarse la protección
anti–fuerza bruta** del login falsificando la cabecera `X-Forwarded-For`:

> Detalle oficial del fallo en el NVD: [CVE-2019-17240](https://nvd.nist.gov/vuln/detail/CVE-2019-17240).

Por ese *bypass*, la fuerza bruta **no funciona con hydra ni medusa**; se usa un PoC específico de
CVE-2019-17240 que sí respeta el truco de la cabecera. Con el usuario `fergus` y un diccionario, la
contraseña que sale es la pista de la web — **`RolanDeschain`**:

![PoC de fuerza bruta CVE-2019-17240](capturas/blunder-10-bruteforce-poc.png)

Ya autenticados, Bludit 3.9.2 tiene **más CVE**. El aprovechable aquí es **CVE-2019-16113**, un **RCE
autenticado** por *path traversal* en la subida de imágenes (`bl-kernel/ajax/upload-images.php`):

![CVE-2019-16113: RCE autenticado](capturas/blunder-11-cve-16113.png)

Tras probar varios PoC de terceros que no funcionaban, se tira de **Metasploit**, que trae el módulo
`exploit/linux/http/bludit_upload_images_exec` listo:

![Módulo de Metasploit para Bludit](capturas/blunder-12-metasploit.png)

El módulo devuelve una **reverse shell** como `www-data`, que se estabiliza con `python3`:

![Reverse shell como www-data](capturas/blunder-13-reverse-shell.png)

## Flag de usuario — de `www-data` a `hugo`

Bludit guarda sus datos en ficheros. En `bl-content/databases/` está `users.php`:

![Bases de datos de Bludit](capturas/blunder-14-databases.png)

Ese `users.php` (el del segundo Bludit instalado, `bludit-3.10.0a`) contiene al usuario **Hugo** con
su contraseña en forma de **hash SHA-1**:

![Hash SHA-1 del usuario Hugo](capturas/blunder-15-hash-hugo.png)

El hash se crackea y da una contraseña reutilizable:

![Contraseña de Hugo crackeada](capturas/blunder-16-password-crackeada.png)

Con ella se hace `su hugo` y se lee la flag de usuario:

![su hugo y flag de usuario](capturas/blunder-17-user-flag.png)

## Escalada de privilegios — CVE-2019-14287 (sudo)

La versión de **sudo** es la **1.8.25p1**:

![Versión de sudo 1.8.25p1](capturas/blunder-18-sudo-version.png)

`sudo -l` muestra que `hugo` puede ejecutar `/bin/bash` como cualquier usuario **excepto root**
(`(ALL, !root) /bin/bash`):

![sudo -l de hugo](capturas/blunder-19-sudo-l.png)

Esa versión de sudo es vulnerable a **CVE-2019-14287**: la restricción `!root` se basa en el nombre
`root`, pero sudo acepta un **UID numérico**, y `-u#-1` (que se resuelve a 0) **se cuela como root**.
Con `sudo -u#-1 /bin/bash` se obtiene shell de **root**:

![sudo -u#-1 /bin/bash → root](capturas/blunder-20-root.png)

Y la flag final:

![Flag de root](capturas/blunder-21-root-flag.png)

![Máquina Blunder resuelta](capturas/blunder-22-solved.png)

## Mitigación

- **Bludit desactualizado:** actualizar Bludit a una versión parcheada; 3.9.2 acumula varios CVE
  críticos (bypass de fuerza bruta y RCE). No dejar instalaciones viejas (el segundo `bludit-3.10.0a`
  con el `users.php` de Hugo) accesibles.
- **CVE-2019-17240:** el *bypass* de fuerza bruta vía `X-Forwarded-For` se corrige actualizando; aun
  así, conviene limitar intentos de login a nivel de servidor/WAF y no fiarlo solo a la aplicación.
- **Contraseñas adivinables y filtraciones:** la contraseña estaba literalmente escrita en la web, y
  `todo.txt` filtraba el usuario. No publicar ficheros de notas (`todo.txt`) ni usar como contraseña
  datos presentes en el propio sitio.
- **Hash SHA-1 sin sal:** las contraseñas guardadas como SHA-1 se crackean en segundos. Usar funciones
  de derivación lentas y con sal (bcrypt, Argon2).
- **CVE-2019-14287 (sudo):** actualizar sudo a 1.8.28 o superior. Las reglas con `!root` como única
  barrera son peligrosas; es mejor **permitir explícitamente** (listas blancas) que denegar.

## Lo que me costó / Lo que aprendí

Blunder es un buen recordatorio de que la pista no siempre está en una herramienta, sino en **leer la
web**: la contraseña (`RolanDeschain`) estaba en un artículo, y lo fácil era pasarla por alto. También
me costó la fuerza bruta: me empeñé en que **hydra/medusa** no sacaban nada hasta que entendí que el
propio **CVE-2019-17240** es el que rompe la protección, y que para eso hacía falta el **PoC** que
falsea `X-Forwarded-For`, no un diccionario normal.

En la explotación perdí tiempo con **PoC de terceros** de CVE-2019-16113 que no tiraban; al final
**Metasploit** lo resolvió limpio, y aprendí que a veces no pasa nada por usar el módulo ya hecho
cuando el PoC manual se resiste. Y el final con **sudo** es de los que conviene memorizar: ver
`(ALL, !root)` y una versión `1.8.25p1` debería disparar directamente **CVE-2019-14287** y el truco
del `#-1`.
