---
titulo: "Devvortex"
fecha: 2026-12-14
plataforma: htb
so: linux
dificultad: Fácil
estado: publicado
tecnicas: [enumeracion-web, fuzzing-vhost, joomla, cve, webshell, credenciales-en-bd, crackeo-de-hash, sudo-misconfig, apport]
herramientas: [nmap, ffuf, joomla, hashcat, apport-cli]
htb: "https://app.hackthebox.com/machines/Devvortex"
---

# Devvortex

[![Icono de la máquina Devvortex en Hack The Box](capturas/devvortex-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Devvortex)

## Resumen

Máquina **Linux** con un servidor web **nginx** que redirige a `devvortex.htb`. Haciendo **fuzzing
de subdominios** aparece `dev.devvortex.htb`, que sirve un **CMS Joomla 4.2.6**.

Esa versión es vulnerable a **CVE-2023-23752**, un fallo de **divulgación de información** en la
API REST de Joomla que, sin autenticar, expone la **configuración del sistema** (incluidas las
credenciales de la base de datos) y el **listado de usuarios**. Con las credenciales del
administrador se entra al panel, se edita la plantilla **Cassiopeia** para colocar una **web shell**
en `error.php` y se obtiene una **reverse shell** como `www-data`.

Desde ahí se accede a la **base de datos de Joomla**, donde está el **hash** del usuario `logan`.
Se **crackea**, se entra por **SSH** (flag de usuario) y, para la escalada, `logan` puede ejecutar
**`apport-cli`** con `sudo`: la versión instalada es vulnerable a **CVE-2023-1326**, que permite
abrir un **shell de root** a través del paginador del propio programa.

## Reconocimiento

El TTL cercano a **63** indica **Linux**:

![Ping y TTL](capturas/devvortex-01-ping.png)

El escaneo completo de puertos muestra solo **SSH (22)** y **HTTP (80)**:

![Puertos abiertos](capturas/devvortex-02-puertos.png)

El escaneo de versiones confirma **OpenSSH 8.2p1** y **nginx 1.18.0** sobre Ubuntu, y que el 80
**redirige a `http://devvortex.htb/`**, así que se añade ese dominio al `/etc/hosts`:

![Detección de versiones](capturas/devvortex-03-versiones.png)

La web es una agencia de desarrollo web corriente, sin nada aprovechable a simple vista:

![Web principal](capturas/devvortex-04-web.png)

## Fuzzing de subdominios — `dev.devvortex.htb`

Haciendo **fuzzing de vhosts** con **ffuf** (variando la cabecera `Host`) aparece el subdominio
**`dev`**:

![ffuf: subdominio dev](capturas/devvortex-05-ffuf-vhost.png)

Añadido también al `/etc/hosts`, `dev.devvortex.htb` sirve un sitio distinto, montado sobre
**Joomla**:

![dev.devvortex.htb usa Joomla](capturas/devvortex-06-joomla.png)

Fuzzeando contenido en el subdominio se ve toda la estructura típica de Joomla expuesta
(`administrator`, `api`, `components`, `templates`, `configuration.php`…):

![Estructura de Joomla expuesta](capturas/devvortex-07-dev-contenido.png)

La versión se lee directamente en el manifiesto
`/administrator/manifests/files/joomla.xml` → **Joomla 4.2.6**:

![Versión de Joomla en el manifiesto](capturas/devvortex-08-version.png)

## CVE-2023-23752 — divulgación de información en la API

Las versiones de Joomla **4.0.0 a 4.2.7** tienen una vulnerabilidad en los *endpoints* de su
**API REST**: validan mal el parámetro `public`, de modo que una petición con `?public=true`
**salta la autenticación** y devuelve información que debería estar protegida.

![Joomla 4.2.6 y CVE-2023-23752](capturas/devvortex-09-cve.png)

Un atacante no autenticado puede consultar, por ejemplo:

- `/api/index.php/v1/config/application?public=true` → **credenciales de la base de datos** y el
  `secret` de la aplicación.
- `/api/index.php/v1/users?public=true` → **usuarios, correos y roles**.

Usando el exploit público de **K3ysTr0K3R** se automatiza la consulta. Devuelve los usuarios
(`lewis`, Super User, y `logan`) y, lo importante, las **credenciales del administrador `lewis`**:

![Exploit CVE-2023-23752: usuarios y credenciales](capturas/devvortex-10-exploit.png)

## Acceso al panel y web shell en la plantilla

Con esas credenciales se entra al **panel de administración** de Joomla:

![Panel de administración de Joomla](capturas/devvortex-11-admin-panel.png)

En **System → Templates** se puede ver y editar el código PHP de la plantilla **Cassiopeia**:

![Edición de plantillas](capturas/devvortex-12-templates.png)

La mayoría de ficheros no se pueden guardar (el servidor corre como `www-data` y no tiene permiso
sobre ellos):

![Fichero no editable](capturas/devvortex-13-no-editable.png)

Pero **`error.php`** sí es escribible. Se le añade una línea que ejecuta lo que llegue por un
parámetro de la URL, convirtiéndolo en una **web shell**:

![Web shell en error.php](capturas/devvortex-14-webshell.png)

Desde esa web shell se lanza una **reverse shell**:

![Comando de reverse shell](capturas/devvortex-15-revshell-cmd.png)

![Reverse shell recibida](capturas/devvortex-16-revshell.png)

## De la base de datos a `logan`

Ya como `www-data`, con las **credenciales de la base de datos** obtenidas antes se accede a
**MySQL**:

![Acceso a MySQL](capturas/devvortex-17-mysql.png)

En la tabla de usuarios de Joomla están los **hashes**. El de `lewis` ya lo teníamos en claro; lo
interesante es el de **`logan`**:

![Tabla de usuarios de Joomla](capturas/devvortex-18-db-users.png)

Ese hash es **bcrypt**. Se **crackea** con un diccionario y se obtiene la contraseña en claro de
`logan`:

![Hash de logan crackeado](capturas/devvortex-19-crack.png)

Como `logan` reutiliza esa contraseña para **SSH**, se entra y se lee la **flag de usuario**:

```bash
ssh logan@devvortex.htb
cat user.txt   # [censurada]
```

![Flag de usuario](capturas/devvortex-20-user-flag.png)

## Escalada de privilegios — apport-cli (CVE-2023-1326)

`sudo -l` muestra que `logan` puede ejecutar **`/usr/bin/apport-cli`** como **cualquier usuario**
(es decir, como root) sin contraseña:

![sudo -l de logan](capturas/devvortex-21-sudo.png)

La versión instalada de **apport-cli** es la **2.20.11**:

![Versión de apport-cli](capturas/devvortex-22-apport-version.png)

Esa versión es vulnerable a **CVE-2023-1326**. `apport` es la herramienta de Ubuntu para gestionar
informes de fallos (*crash reports*); al **ver** uno de esos informes desde `apport-cli`, el
programa los muestra con un **paginador** (`less`). Como se está ejecutando con `sudo`, desde
dentro del paginador se puede **lanzar un comando** (`!/bin/bash`) que hereda esos privilegios y
abre un **shell de root**:

![Explotación de apport-cli](capturas/devvortex-24-apport-exploit.png)

Con root, la flag final:

```bash
cat /root/root.txt   # [censurada]
```

![Flag de root](capturas/devvortex-25-root-flag.png)

![Máquina resuelta](capturas/devvortex-26-solved.png)

## Mitigación

- **CVE-2023-23752 (Joomla):** actualizar a **4.2.8 o superior**. La API REST nunca debe exponer la
  configuración ni el listado de usuarios a peticiones no autenticadas; conviene además no dejar
  accesible el panel ni el subdominio `dev` desde fuera.
- **Reutilización de contraseñas:** el hash de `logan` en la base de datos de Joomla era la misma
  contraseña que la de su cuenta del sistema. Nunca reutilizar credenciales entre servicios, y
  guardar los hashes con algoritmos fuertes (bcrypt lo es, pero no sirve de nada si la contraseña
  es débil y está en diccionario).
- **Permisos de la plantilla:** el editor de plantillas de Joomla permitía escribir PHP ejecutable.
  Debe limitarse quién tiene acceso al panel y, si es posible, deshabilitar la edición de ficheros
  desde la interfaz.
- **CVE-2023-1326 (apport-cli):** actualizar `apport`. Conceder `sudo` sobre programas que abren un
  **paginador** o un editor interactivo equivale casi siempre a dar root: hay que evitar incluirlos
  en `sudoers`.

## Lo que me costó / Lo que aprendí

Devvortex es una máquina muy "de manual" y por eso se aprende bien la cadena completa de un ataque
a un CMS. Lo que más me llevo es dónde mirar en **Joomla**: el `joomla.xml` del manifiesto para la
versión y, sobre todo, lo peligrosa que es una **API que filtra la configuración entera** —incluida
la contraseña de la base de datos— con solo añadir `?public=true`.

También es un buen recordatorio de dos clásicos: **reutilizar contraseñas** (el hash de la BD abría
directamente el SSH) y que dar **`sudo` sobre un programa interactivo** es dar root, porque casi
cualquiera de ellos tiene una forma de escapar a una shell. Aquí fue a través del paginador de
`apport-cli`, pero la idea es la misma que con `less`, `vi` o `man`.
