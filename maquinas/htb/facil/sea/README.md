---
titulo: "Sea"
fecha: 2026-12-25
plataforma: htb
so: linux
dificultad: Fácil
estado: publicado
tecnicas: [enumeracion-web, fuzzing, cve, xss, rce, credenciales-en-fichero, crackeo-de-hash, reutilizacion-de-credenciales, port-forwarding, inyeccion-de-comandos]
herramientas: [nmap, ffuf, feroxbuster, nc, hashcat, linpeas, ssh, burpsuite]
htb: "https://app.hackthebox.com/machines/Sea"
---

# Sea

[![Icono de la máquina Sea en Hack The Box](capturas/sea-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Sea)

## Resumen

Máquina **Linux** con una web hecha en **WonderCMS 3.2.0**, vulnerable a **CVE-2023-41425**: un **XSS** que, cuando lo abre el administrador, acaba en ejecución de código. El payload se le hace llegar a través del formulario de contacto y da una shell como `www-data`. En los ficheros de la web está el hash del CMS; una vez crackeado, la contraseña sirve también para el usuario `amay`.

La escalada a **root** está en un panel de monitorización que solo escucha en local. Al analizar un fichero de log, el parámetro `log_file` permite **inyectar comandos**, que se ejecutan como `root`.

## Reconocimiento

El TTL de la respuesta (63) apunta a un sistema **Linux**:

![Ping y TTL de Linux](capturas/sea-01-ping-linux.png)

Hay dos puertos abiertos, **SSH** (22) y **HTTP** (80), este último con Apache 2.4.41:

![Escaneo de puertos con nmap](capturas/sea-02-nmap-puertos.png)

![Versiones de los servicios](capturas/sea-03-nmap-versiones.png)

## Enumeración

### La web

Es la página de una empresa que organiza carreras de bicicletas:

![Página principal](capturas/sea-04-web.png)

En «How to participate» hay un enlace de contacto que apunta al dominio `sea.htb`. Con el dominio resuelto, el primer *fuzzing* encuentra `contact.php` y los directorios `data`, `messages`, `plugins` y `themes`:

![Rutas encontradas con ffuf](capturas/sea-05-ffuf.png)

Lo único interesante a simple vista es el formulario de `contact.php`, que tiene un campo para una página web. Puse la dirección de mi máquina para ver si alguien abría el enlace, pero el formulario devolvió un error:

![Prueba del formulario de contacto](capturas/sea-06-formulario-contacto.png)

### Identificar el CMS

Volví al *fuzzing*, esta vez dentro del tema de la web, `/themes/bike`, y ahí aparecen un `README.md` y un fichero `version`:

![Ficheros del tema bike](capturas/sea-07-feroxbuster-tema.png)

El primero identifica el software, **WonderCMS**, y el segundo indica **3.2.0**:

![README del tema de WonderCMS](capturas/sea-08-readme-wondercms.png)

![Versión 3.2.0](capturas/sea-09-version.png)

## Explotación

### CVE-2023-41425: de XSS a RCE

Las versiones de WonderCMS de la 3.2.0 a la 3.4.2 son vulnerables a [CVE-2023-41425](https://nvd.nist.gov/vuln/detail/CVE-2023-41425), un XSS que permite ejecutar código en el servidor. Usé esta [prueba de concepto](https://github.com/prodigiousMind/CVE-2023-41425), que genera un fichero `xss.js`, lo sirve por HTTP y da el enlace que hay que enviar al administrador:

![Ejecución de la prueba de concepto](capturas/sea-10-exploit.png)

En esa captura puse la IP de la víctima. La que hay que indicar es la **propia**, porque es de donde se descarga `xss.js` y donde se recibe la shell. El payload enviado en el campo «Website» ya lleva la correcta:

![Payload en el campo Website](capturas/sea-11-envio-payload.png)

El ataque depende de que el administrador simulado abra el enlace, y puede tardar. Para saber si lo ha hecho se consulta la ruta de la *reverse shell*: mientras devuelva `404`, todavía no está instalada:

![La reverse shell todavía no está instalada](capturas/sea-12-comprobacion-404.png)

Hay que repetir el `curl` hasta que deje de dar `404`. Entonces llega la shell como **`www-data`** (a partir de aquí la IP de la máquina es otra, `10.129.125.226`):

![Reverse shell como www-data](capturas/sea-13-shell-www-data.png)

**Impacto:** ejecución remota de código en el servidor sin tener credenciales.

### De `www-data` a `amay`

WonderCMS guarda su base de datos en un fichero, `/var/www/sea/data/database.js`, que contiene el hash de la contraseña:

![Hash en database.js](capturas/sea-14-database-js.png)

Es un hash **bcrypt**. En el fichero, las barras aparecen escapadas (`\/`), así que hay que quitar las barras invertidas antes de pasarlo a `hashcat` (modo 3200):

![Contraseña crackeada con hashcat](capturas/sea-15-hashcat.png)

La contraseña está **reutilizada**: es también la del usuario `amay`, que tiene la flag de usuario:

![Sesión como amay y flag de usuario censurada](capturas/sea-16-shell-amay.png)

## Escalada de privilegios

### Un servicio solo accesible en local

`linpeas` muestra dos puertos que solo escuchan en `127.0.0.1`:

![Puertos que escuchan en local](capturas/sea-17-puertos-locales.png)

Sin sudo no puedo leer el proceso interno, que es de otro usuario, pero sí puedo **reenviar su puerto** por SSH y atacarlo desde mi máquina con el navegador y Burp. Redirigí el `8080` al puerto `6767` local, y pide usuario y contraseña:

![El servicio interno pide credenciales](capturas/sea-18-login-servicio-interno.png)

Las credenciales de `amay` vuelven a funcionar. Es un panel de monitorización en desarrollo, con una opción para analizar ficheros de log:

![Panel System Monitor](capturas/sea-19-system-monitor.png)

### Inyección de comandos en `log_file`

Al interceptar la petición con Burp se ve que la ruta del log viaja en el parámetro `log_file`. Al cambiarla por `/etc/passwd`, la respuesta muestra parte de su contenido:

![Lectura parcial de /etc/passwd](capturas/sea-20-lectura-passwd.png)

Con `/root/root.txt`, en cambio, no aparece nada:

![La flag de root no se muestra](capturas/sea-21-lectura-sin-salida.png)

No es un error de permisos: el panel responde que no hay «patrones sospechosos». Solo enseña las líneas que considera sospechosas, no el fichero completo.

El siguiente paso fue probar si el valor llega a una shell, escribiendo la salida de un comando en un fichero para leerlo después como `amay`:

```text
log_file=$(id > /tmp/pwn)&analyze_log=
```

![Inyección de comandos en log_file](capturas/sea-22-inyeccion-comandos.png)

La respuesta no muestra nada, pero el fichero existe y confirma que el comando se ejecutó como **`root`**:

![El comando se ejecuta como root](capturas/sea-23-id-root.png)

Con el mismo método se obtiene la flag de root:

![Flag de root censurada](capturas/sea-24-flag-root.png)

**Impacto:** ejecución de cualquier comando como `root`, es decir, compromiso total del sistema.

![Máquina completada](capturas/sea-25-solved.png)

## Puntos débiles expuestos

| Debilidad | Qué permite al atacante |
| --- | --- |
| WonderCMS 3.2.0 sin actualizar (CVE-2023-41425) | Ejecución remota de código si el administrador abre un enlace |
| Fichero `version` y `README.md` del tema accesibles | Identificar el CMS y su versión |
| Contraseña débil y reutilizada en el CMS, el sistema y el panel interno | Pasar de `www-data` a `amay` y entrar en el panel |
| Parámetro `log_file` sin validar en un panel que corre como `root` | Escalada directa a `root` |

## Mitigación

- **CMS:** actualizar WonderCMS a una versión posterior a la 3.4.2.
- **Información expuesta:** bloquear el acceso público a ficheros como `version` y `README.md`.
- **Credenciales:** usar contraseñas robustas y distintas para cada servicio. Bcrypt es lento de atacar, pero no protege una contraseña que está en un diccionario.
- **Inyección de comandos:** no construir comandos de shell con datos del usuario y aceptar solo los ficheros de log de una **lista permitida**.
- **Panel interno:** ejecutarlo con un usuario **sin privilegios**. Escuchar solo en `127.0.0.1` no protege frente a quien ya tiene una sesión en la máquina.

## Lo que me costó

Lo que más confunde es el exploit: mientras la ruta de la *reverse shell* da 404 parece que no funciona, pero solo hay que insistir con `curl` hasta que el administrador simulado abre el enlace.

En la escalada, me quedé primero en la lectura de ficheros, que no enseñaba la flag. Lo que lo desbloqueó fue escribir la salida del comando en un archivo y leerlo como `amay`: si la web no muestra el resultado, se puede sacar por otro sitio.
