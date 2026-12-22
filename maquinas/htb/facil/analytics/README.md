---
titulo: "Analytics"
fecha: 2026-12-15
plataforma: htb
so: linux
dificultad: Fácil
estado: publicado
tecnicas: [enumeracion-web, metabase, cve, rce, credenciales-en-entorno, kernel-exploit, gameoverlay]
herramientas: [nmap, curl, metabase]
htb: "https://app.hackthebox.com/machines/Analytics"
---

# Analytics

[![Icono de la máquina Analytics en Hack The Box](capturas/analytics-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Analytics)

## Resumen

Máquina **Linux** que sirve una instancia de **Metabase** (plataforma de *business intelligence*).
La versión desplegada, **v0.46.6**, es vulnerable a **CVE-2023-38646**, un **RCE sin autenticación**
(CVSS 9.8): aprovechando el *setup-token* que la propia aplicación filtra, se ejecuta código y se
obtiene una shell dentro del **contenedor** de Metabase.

Dentro del contenedor, las **variables de entorno** (`env`) contienen las credenciales de un usuario
del sistema (`metalytics`). Esas credenciales sirven para entrar por **SSH** a la máquina real y leer
la flag de usuario.

El host corre **Ubuntu 22.04** con kernel **6.2.0-25-generic**, vulnerable a **GameOver(lay)**
(**CVE-2023-2640** y **CVE-2023-32629**), un fallo en **OverlayFS** que da **root** a cualquier
usuario local.

## Reconocimiento

El TTL cercano a **63** indica **Linux**:

![Ping y TTL](capturas/analytics-01-ping.png)

El escaneo completo de puertos deja **SSH (22)** y **HTTP (80)**:

![Puertos abiertos](capturas/analytics-02-puertos.png)

El escaneo de versiones confirma **OpenSSH 8.9p1** y **nginx 1.18.0** (Ubuntu), y que el 80 **redirige
a `analytical.htb`**, que se añade al `/etc/hosts`:

![Detección de versiones](capturas/analytics-03-versiones.png)

La web es una landing estática de una empresa de analítica de datos; no tiene nada aprovechable salvo
un enlace de **login**:

![Web principal](capturas/analytics-04-web.png)

![Sin contenido dinámico, solo el login](capturas/analytics-05-redireccion.png)

El login apunta a un subdominio, `data.analytical.htb`, que sirve el software **Metabase**:

![Login de Metabase](capturas/analytics-06-metabase.png)

## Identificación de la versión

Metabase expone su configuración (incluida la versión y el *setup-token*) en un *endpoint* público,
`/api/session/properties`. La versión es **v0.46.6**:

![Versión de Metabase vía /api/session/properties](capturas/analytics-07-version.png)

## Acceso inicial — CVE-2023-38646 (RCE sin autenticación)

Metabase **v0.46.6** es vulnerable a **CVE-2023-38646**, un RCE pre-autenticación de severidad
**crítica (CVSS 9.8)**:

![CVE-2023-38646](capturas/analytics-08-cve.png)

El fallo se apoya en el **`setup-token`** que la instalación filtra en `/api/session/properties`
(ese token solo debería existir durante la configuración inicial). Con él, el *endpoint* de
validación de bases de datos permite inyectar y ejecutar comandos. El PoC confirma la instancia
vulnerable y recupera el *setup-token*:

![Explotación con el PoC de CVE-2023-38646](capturas/analytics-09-exploit.png)

Lanzando el exploit se obtiene una **reverse shell**, pero dentro de un **contenedor** (el usuario es
`metabase`). Imprimiendo las **variables de entorno** con `env` aparecen las credenciales de otro
usuario, `metalytics`, en `META_USER` / `META_PASS`:

![Credenciales en las variables de entorno](capturas/analytics-10-env-creds.png)

## Flag de usuario — SSH como `metalytics`

Esas credenciales sirven para entrar por **SSH** a la máquina real (fuera del contenedor):

![Acceso por SSH como metalytics](capturas/analytics-11-ssh.png)

```bash
cat user.txt   # [censurada]
```

![Flag de usuario](capturas/analytics-12-user-flag.png)

## Escalada de privilegios — GameOver(lay)

El sistema es **Ubuntu 22.04** con kernel **6.2.0-25-generic**:

![Versión del kernel](capturas/analytics-13-kernel.png)

Ese kernel es vulnerable a **GameOver(lay)**, nombre con el que se conocen dos fallos de escalada
local en **OverlayFS**: **CVE-2023-2640** y **CVE-2023-32629**. El problema está en cómo OverlayFS
gestiona las *file capabilities* al copiar un fichero de la capa inferior a la superior: combinándolo
con **espacios de nombres de usuario** (*user namespaces*), un usuario sin privilegios puede crear un
binario con capacidades que se ejecuta como **root**.

> Ambos fallos están documentados oficialmente en el NVD: [CVE-2023-2640](https://nvd.nist.gov/vuln/detail/CVE-2023-2640) y [CVE-2023-32629](https://nvd.nist.gov/vuln/detail/CVE-2023-32629).

Se usa un PoC público que automatiza todo el truco en un `exploit.sh`:

![Preparación del exploit](capturas/analytics-15-exploit-setup.png)

Se descarga en la víctima, se le dan permisos y se ejecuta: shell de **root** y flag final:

```bash
./exploit.sh
cat /root/root.txt   # [censurada]
```

![Ejecución de GameOver(lay) y flag de root](capturas/analytics-16-root.png)

![Máquina resuelta](capturas/analytics-17-solved.png)

## Mitigación

- **CVE-2023-38646 (Metabase):** actualizar a una versión parcheada (0.46.6.1 / 0.46.7 o superior). El
  `setup-token` **nunca** debe seguir accesible una vez completada la instalación; conviene además no
  exponer la consola de administración a Internet.
- **Secretos en variables de entorno:** meter credenciales de otras cuentas en el entorno de un
  servicio es peligroso: cualquiera que logre ejecución en ese servicio las lee con un simple `env`.
  Usar gestores de secretos y limitar lo que ve cada proceso.
- **Reutilización de credenciales:** la contraseña del entorno del contenedor era válida para el
  **SSH** del host. Nunca reutilizar credenciales entre el contenedor y la máquina anfitriona.
- **GameOver(lay) (CVE-2023-2640 / CVE-2023-32629):** actualizar el kernel. Como mitigación temporal,
  se pueden **restringir los *user namespaces* sin privilegios**
  (`kernel.unprivileged_userns_clone=0`).

## Lo que me costó / Lo que aprendí

Analytics es una máquina muy limpia para entender dos cosas que se repiten mucho. La primera, cómo un
producto conocido (**Metabase**) con una versión concreta te da un **CVE crítico** casi servido: lo
importante fue saber **dónde leer la versión** (ese `/api/session/properties` que, de paso, filtraba
el `setup-token` que hace falta para el exploit).

La segunda es la diferencia entre tener shell **en un contenedor** y tenerla **en el host**. La
primera reverse caía dentro del contenedor de Metabase; la pista para salir estaban en el propio
`env`, con las credenciales de `metalytics` para el SSH real. Y para root, **GameOver(lay)** es de
esos exploits de kernel que conviene reconocer de memoria: Ubuntu 22.04 + OverlayFS + user namespaces
= escalada casi segura.
