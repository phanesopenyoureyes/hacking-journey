---
titulo: "Backdoor"
fecha: 2026-12-27
plataforma: htb
so: linux
dificultad: Fácil
estado: publicado
tecnicas: [enumeracion-web, fuzzing, wordpress, cve, path-traversal, lectura-de-ficheros, gdbserver, rce, suid]
herramientas: [nmap, ffuf, burpsuite, searchsploit, msfvenom, nc, linpeas, screen]
htb: "https://app.hackthebox.com/machines/Backdoor"
---

# Backdoor

[![Icono de la máquina Backdoor en Hack The Box](capturas/backdoor-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Backdoor)

## Resumen

Máquina **Linux** con un **WordPress** que tiene instalado el plugin eBook Download 1.1, vulnerable a **path traversal**. Leyendo `/proc/<PID>/cmdline` a través de ese fallo se descubre qué hay detrás del puerto 1337, que `nmap` no identifica: un **`gdbserver`** expuesto a la red. Con un exploit público se obtiene una shell como `user`.

La escalada a **root** aprovecha una sesión de **`screen`** que `root` deja abierta en segundo plano: como `screen` es SUID, `user` puede unirse a ella.

## Reconocimiento

El TTL de la respuesta (63) apunta a un sistema **Linux**:

![Ping y TTL de Linux](capturas/backdoor-01-ping-linux.png)

Hay tres puertos abiertos: **SSH** (22), un **WordPress 5.8.1** sobre Apache (80) y el **1337**, cuyo servicio `nmap` no consigue identificar:

![Escaneo de puertos y versiones con nmap](capturas/backdoor-02-nmap-puertos.png)

## Enumeración

### WordPress

La web es un WordPress sin nada llamativo a simple vista:

![Página principal](capturas/backdoor-03-web.png)

El *fuzzing* muestra las rutas habituales del CMS:

![Rutas encontradas con fuzzing](capturas/backdoor-04-fuzzing.png)

Dentro de `wp-content/plugins` el listado de directorios está activado, y deja ver un plugin instalado, `ebook-download`:

![Listado de plugins](capturas/backdoor-05-plugins.png)

Su fichero de información indica la versión, la **1.1**:

![Versión del plugin](capturas/backdoor-06-ebook-download-version.png)

### Path traversal en eBook Download

Las versiones anteriores a la 1.2 son vulnerables a [CVE-2016-10924](https://nvd.nist.gov/vuln/detail/CVE-2016-10924): el parámetro `ebookdownloadurl` no valida la ruta y permite descargar cualquier fichero que el servidor web pueda leer:

```text
http://backdoor.htb/wp-content/plugins/ebook-download/filedownload.php?ebookdownloadurl=../../../../../../../../../etc/passwd
```

![Lectura de /etc/passwd](capturas/backdoor-07-etc-passwd.png)

**Impacto:** lectura de ficheros del sistema sin autenticación.

### Qué hay en el puerto 1337

En Linux, `/proc/<PID>/cmdline` contiene el comando con el que se lanzó cada proceso. Con la lectura de ficheros se pueden recorrer los PID hasta dar con el que usa el puerto 1337. Lo hice con el Intruder de Burp, usando el PID como posición variable:

![Enumeración de procesos con Burp Intruder](capturas/backdoor-08-intruder-proc.png)

El proceso 1493 es el que se busca. Se trata de **`gdbserver`**, lanzado con el usuario `user` y escuchando en todas las interfaces:

![gdbserver en el puerto 1337](capturas/backdoor-09-gdbserver-cmdline.png)

## Explotación

### Ejecución de código en `gdbserver`

`gdbserver` permite depurar un programa a distancia y no pide autenticación: quien se conecta controla el proceso que se depura. `searchsploit` tiene un exploit de ejecución remota de comandos:

![Exploit para gdbserver en searchsploit](capturas/backdoor-10-searchsploit.png)

Primero se genera el payload con `msfvenom` y después se lanza el exploit contra el puerto 1337. El primer intento falla con una respuesta inesperada; al repetirlo, funciona:

![Generación del payload y ejecución del exploit](capturas/backdoor-11-exploit-gdbserver.png)

Con `nc` a la escucha se recibe la shell como **`user`**:

![Reverse shell como user](capturas/backdoor-12-shell-user.png)

Este usuario tiene la flag de usuario:

![Flag de usuario censurada](capturas/backdoor-13-flag-user.png)

**Impacto:** ejecución remota de código sin credenciales, por dejar una herramienta de depuración accesible desde la red.

## Escalada de privilegios

### Una sesión de `screen` de root

En los procesos que lista `linpeas` hay uno de `root` en segundo plano: una sesión de `screen` llamada `root`, con una shell dentro:

![Sesión de screen de root](capturas/backdoor-14-proceso-screen.png)

`screen` mantiene terminales abiertas aunque nadie esté conectado a ellas. Además, el binario es **SUID** y pertenece a `root`:

![El binario screen es SUID](capturas/backdoor-15-screen-suid.png)

Ese permiso es el que permite conectarse a sesiones de otros usuarios, siempre que la sesión lo admita. La opción `-x` une a una sesión ya abierta, indicada como `propietario/nombre`:

```bash
screen -x root/root
```

La sesión lo admite, y se entra directamente en la shell de `root`:

![Shell como root](capturas/backdoor-16-root.png)

**Impacto:** compromiso total del sistema, sin necesidad de ningún exploit.

![Máquina completada](capturas/backdoor-17-solved.png)

## Puntos débiles expuestos

| Debilidad | Qué permite al atacante |
| --- | --- |
| Listado de directorios activado en `wp-content/plugins` | Ver los plugins instalados y su versión |
| Plugin eBook Download 1.1 sin actualizar (CVE-2016-10924) | Leer ficheros del sistema, incluidos los procesos en `/proc` |
| `gdbserver` accesible desde la red y sin autenticación | Ejecución remota de código como `user` |
| Sesión de `screen` de `root` abierta a otros usuarios | Escalada directa a `root` |

## Mitigación

- **Plugin:** actualizar eBook Download a la 1.2 o posterior, o eliminarlo si no se usa.
- **Servidor web:** desactivar el listado de directorios (`Options -Indexes` en Apache).
- **`gdbserver`:** no dejarlo activo en un servidor en producción. Si hace falta depurar, que escuche solo en `127.0.0.1` y se acceda por un túnel SSH.
- **`screen`:** no dejar sesiones de `root` abiertas ni compartirlas con otros usuarios, y quitar el bit SUID si no se necesita el modo multiusuario.

## Qué he aprendido

- Una lectura de ficheros sirve para algo más que `/etc/passwd`: con `/proc/<PID>/cmdline` se pueden ver los procesos del servidor desde fuera e identificar un puerto que `nmap` no reconoce.
- Si un exploit falla a la primera, conviene repetirlo antes de descartarlo.
- Al revisar los procesos de `root` hay que fijarse también en las sesiones de terminal que se han quedado abiertas.
