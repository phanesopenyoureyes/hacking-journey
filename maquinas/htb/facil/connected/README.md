---
titulo: "Connected"
fecha: 2026-11-19
plataforma: htb
so: linux
dificultad: Fácil
estado: publicado
tecnicas: [enumeracion-web, freepbx, cve, inyeccion-sql, rce, incron, suid]
herramientas: [nmap, searchsploit, curl]
htb: "https://app.hackthebox.com/machines/Connected"
---

# Connected

[![Icono de la máquina Connected en Hack The Box](capturas/connected-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Connected)

## Resumen

Máquina **Linux** (Season) que expone una centralita **FreePBX 16.0.40.7** sobre CentOS. Esa
versión es vulnerable a **CVE-2025-57819**, una **inyección SQL no autenticada** en la interfaz de
administración que se encadena hasta **ejecución remota de código**: el exploit planta un payload en
una tarea de **cron** que, al dispararse, devuelve una shell como el usuario **`asterisk`** (flag de
usuario).

Para la escalada, el sistema usa **incron** (un cron que reacciona a cambios en ficheros en vez de
al reloj). Un fichero de `/etc/incron.d/` hace que, al escribir en `/usr/local/asterisk/ha_trigger`,
se ejecute como **root** el script `/usr/sbin/sysadmin_ha`. Ese script hace `include` de un
`license.php` que está en un directorio **escribible por `asterisk`**. Colocando ahí un `license.php`
malicioso y disparando el trigger, el código se ejecuta como root → se crea una copia **SUID** de
`bash` → **root**.

## Reconocimiento

El TTL cercano a **63** indica **Linux**:

![Ping y TTL](capturas/connected-01-ping.png)

El escaneo de puertos muestra **SSH (22)**, **HTTP (80)** y **HTTPS (443)**:

![Puertos abiertos](capturas/connected-02-puertos.png)

La web redirige a `connected.htb` y sirve el panel de **FreePBX** (centralita VoIP basada en
Asterisk):

![Panel de FreePBX](capturas/connected-03-web.png)

El pie de página revela la versión exacta: **FreePBX 16.0.40.7**:

![Versión de FreePBX](capturas/connected-04-version.png)

## Enumeración

Las cabeceras confirman que detrás hay **Apache 2.4.6 (CentOS)** con **PHP 7.4.16**, y que el 80
redirige a `connected.htb` (que se añade al `/etc/hosts`):

![Cabeceras HTTP](capturas/connected-05-headers.png)

El `robots.txt` avisa de que la GUI está expuesta por error y pide no indexar `/www/images/`:

![robots.txt](capturas/connected-06-robots.png)

Los módulos de administración están presentes (`/admin/modules/…` responde `403`, no `404`), lo que
confirma la superficie de FreePBX:

![Enumeración de módulos](capturas/connected-07-modules.png)

## Acceso inicial — CVE-2025-57819 (SQLi no autenticada → RCE)

Buscando exploits para esta versión aparece un **RCE de FreePBX**:

![searchsploit freepbx](capturas/connected-08-searchsploit.png)

Se corresponde con **CVE-2025-57819**: una **inyección SQL sin autenticar** en el *endpoint* de
administración que permite llegar a **ejecución de comandos**. El exploit confirma que el objetivo es
vulnerable, **inyecta el payload dentro de una tarea de cron** y queda a la espera de que el cron se
dispare (unos 60 segundos) para recibir la conexión:

![Ejecución del exploit CVE-2025-57819](capturas/connected-09-exploit.png)

Cuando el cron salta, llega la **reverse shell** como el usuario **`asterisk`** (se ve el aviso
típico de FreePBX de que la máquina no está activada):

![Shell como asterisk](capturas/connected-10-shell-asterisk.png)

La flag de usuario:

```bash
cat user.txt   # [censurada]
```

![Flag de usuario](capturas/connected-11-user-flag.png)

## Escalada de privilegios — incron

Enumerando binarios **SUID** aparece lo típico de CentOS (incluido `pkexec`), nada que destaque como
vía directa:

![Binarios SUID](capturas/connected-12-suid.png)

El `pkexec` del sistema (polkit **0.112**) sería candidato a **PwnKit**, pero aquí hay una vía más
limpia y propia de la máquina:

![Versión de polkit](capturas/connected-13-polkit.png)

El sistema usa **incron**. A diferencia de cron (que ejecuta por tiempo), **incron ejecuta comandos
cuando cambia un fichero vigilado**. En `/etc/incron.d/` hay varias reglas:

![/etc/incron.d/](capturas/connected-14-incron-dir.png)

El fichero `legacy` define, entre otras, esta regla: al **escribir** (`IN_CLOSE_WRITE`) en
`/usr/local/asterisk/ha_trigger`, se ejecuta como **root** el script `/usr/sbin/sysadmin_ha`:

![Reglas de incron (legacy)](capturas/connected-15-incron-legacy.png)

La clave está en los permisos. Tanto el directorio de scripts de `sysadmin` como el propio
`ha_trigger` son **escribibles por `asterisk`**:

![Directorio de sysadmin escribible](capturas/connected-16-sysadmin-dir.png)

![Scripts de sysadmin](capturas/connected-17-sysadmin-scripts.png)

## Root

Leyendo `/usr/sbin/sysadmin_ha` se ve que hace `include_once` de
`/var/www/html/admin/modules/freepbx_ha/license.php`. Ese módulo **no existe**, pero su directorio
padre es escribible, así que se puede **crear** con un `license.php` malicioso.

El plan, que se ejecuta como `asterisk`:

1. Crear el directorio `…/modules/freepbx_ha/`.
2. Escribir en `license.php` un `system("cp /bin/bash /tmp/rootbash; chmod 4755 /tmp/rootbash")`.
3. Disparar el trigger con `echo 1 > /usr/local/asterisk/ha_trigger`.

Al escribir el trigger, **incron ejecuta `sysadmin_ha` como root**, que incluye el `license.php`
plantado y crea una copia **SUID** de `bash` en `/tmp/rootbash`. Ejecutándola con `-p` se mantiene el
UID efectivo de root:

```bash
/tmp/rootbash -p
cat /root/root.txt   # [censurada]
```

![Explotación de incron y flag de root](capturas/connected-18-root.png)

![Máquina resuelta](capturas/connected-19-solved.png)

## Mitigación

- **CVE-2025-57819 (FreePBX):** actualizar FreePBX/el módulo afectado a una versión parcheada y, muy
  importante, **no exponer la GUI de administración a Internet** (el propio `robots.txt` avisaba de
  que estaba expuesta por error). Restringir el acceso por IP o VPN.
- **incron con rutas escribibles:** ejecutar un script como root cuando cambia un fichero que un
  usuario sin privilegios puede escribir es una escalada servida. Los ficheros y directorios que
  disparan o que son incluidos por tareas privilegiadas **nunca** deben ser escribibles por cuentas
  de servicio como `asterisk`.
- **`include` de ficheros inexistentes:** que un script root incluya una ruta que no existe en un
  directorio escribible permite "rellenar el hueco" con código. Validar rutas y permisos de todo lo
  que se incluye.

## Lo que me costó / Lo que aprendí

De Connected me quedo con dos cosas. La primera, lo rápido que una **versión concreta en un pie de
página** (FreePBX 16.0.40.7) te lleva directo a un **CVE** y a una shell: enumerar bien la versión
vale más que mil fuzzeos.

La segunda, y la que más me gustó, es **incron**. Yo venía acostumbrado a buscar tareas de *cron*
por tiempo, y aquí el truco era un cron que reacciona a **cambios en ficheros**. Entender que
escribir en un fichero concreto dispara un script **root**, y que ese script incluye algo que yo
puedo crear, fue un cambio de chip bonito. Es la misma idea de siempre —un proceso privilegiado que
confía en algo que tú controlas— pero con una mecánica que no había visto antes.
