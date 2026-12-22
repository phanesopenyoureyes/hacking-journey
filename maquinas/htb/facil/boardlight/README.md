---
titulo: "BoardLight"
fecha: 2026-12-16
plataforma: htb
so: linux
dificultad: Fácil
estado: publicado
tecnicas: [enumeracion-web, fuzzing-vhost, dolibarr, cve, rce, credenciales-en-config, reutilizacion-de-credenciales, suid, enlightenment]
herramientas: [nmap, ffuf, dolibarr, mysql]
htb: "https://app.hackthebox.com/machines/BoardLight"
---

# BoardLight

[![Icono de la máquina BoardLight en Hack The Box](capturas/boardlight-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/BoardLight)

## Resumen

Máquina **Linux** con un **Apache** que sirve la web corporativa de `board.htb`. Haciendo **fuzzing
de subdominios** aparece `crm.board.htb`, que corre **Dolibarr 17.0.0** (un ERP/CRM).

Esa versión es vulnerable a **CVE-2023-30253**: entrando al panel con las credenciales por defecto
**`admin`/`admin`**, se abusa del editor de *websites* para ejecutar PHP (saltándose el filtro con
mayúsculas en la etiqueta `<?php`) → **RCE** como `www-data`. En el fichero de configuración de
Dolibarr (`conf.php`) están las **credenciales de la base de datos**.

Esa contraseña de base de datos está **reutilizada** por el usuario del sistema **`larissa`**, lo que
da acceso por **SSH** y la flag de usuario. Para root, el sistema tiene el binario **SUID**
`enlightenment_sys` (**Enlightenment 0.23.1**), vulnerable a **CVE-2022-37706** → **root**.

## Reconocimiento

El TTL cercano a **63** indica **Linux**:

![Ping y TTL](capturas/boardlight-01-ping.png)

El escaneo completo de puertos deja **SSH (22)** y **HTTP (80)**:

![Puertos abiertos](capturas/boardlight-02-puertos.png)

El escaneo de versiones confirma **OpenSSH 8.2p1** y **Apache 2.4.41** sobre Ubuntu:

![Detección de versiones](capturas/boardlight-03-versiones.png)

La web es la de una empresa de ciberseguridad:

![Web principal](capturas/boardlight-04-web.png)

El pie de página revela el dominio, **`board.htb`**, que se añade al `/etc/hosts`:

![Dominio board.htb](capturas/boardlight-05-dominio.png)

La web tiene un icono de **WordPress** entre sus servicios, que invita a enumerar por ahí… pero es un
señuelo; el camino real está en otro sitio:

![Pista de WordPress (señuelo)](capturas/boardlight-06-wordpress.png)

## Fuzzing de subdominios — `crm.board.htb`

Haciendo **fuzzing de vhosts** aparece el subdominio **`crm`**, que sirve **Dolibarr 17.0.0**
(ERP/CRM):

![crm.board.htb con Dolibarr 17.0.0](capturas/boardlight-07-dolibarr.png)

## Acceso inicial — CVE-2023-30253 (RCE en Dolibarr)

Dolibarr **17.0.0** es vulnerable a **CVE-2023-30253**, un **RCE para usuarios autenticados**
(CVSS 8.8), corregido en 17.0.1:

![CVE-2023-30253](capturas/boardlight-08-cve.png)

El panel acepta las **credenciales por defecto `admin`/`admin`**:

![Login con admin/admin](capturas/boardlight-09-admin-login.png)

El fallo está en el módulo de *websites*: Dolibarr bloquea las etiquetas `<?php` en minúscula, pero
**no** las variantes con mayúsculas (`<?PHP`). Escribiendo el código con esa variante se **salta el
filtro** y se consigue **ejecución de comandos** como `www-data`. Con una shell, se llega al
directorio de configuración de Dolibarr:

![Shell como www-data en el directorio de conf](capturas/boardlight-10-shell-conf.png)

El `conf.php` contiene las **credenciales de la base de datos** (`dolibarrowner` y su contraseña):

![Credenciales de la base de datos en conf.php](capturas/boardlight-11-db-creds.png)

## De la base de datos a `larissa`

Con esas credenciales se accede a **MySQL** y se leen los **hashes** de los usuarios de Dolibarr
(`dolibarr`/SuperAdmin y `admin`), que son **bcrypt** y no caen fácilmente:

![Hash del usuario dolibarr (SuperAdmin)](capturas/boardlight-12-hash-dolibarr.png)

![Hash del usuario admin](capturas/boardlight-13-hash-admin.png)

La clave no estaba en romper esos hashes, sino en una mala práctica muy común: la **contraseña de la
base de datos está reutilizada** por el usuario del sistema **`larissa`**. Probándola por **SSH**,
entra:

![Acceso por SSH como larissa](capturas/boardlight-14-ssh-larissa.png)

```bash
cat user.txt   # [censurada]
```

![Flag de usuario](capturas/boardlight-15-user-flag.png)

## Escalada de privilegios — Enlightenment (CVE-2022-37706)

Buscando binarios **SUID** aparece `enlightenment_sys`, parte de **Enlightenment** (un gestor de
ventanas X11), en versión **0.23.1-4**:

![Binario SUID de Enlightenment](capturas/boardlight-16-enlightenment.png)

Esa versión es vulnerable a **CVE-2022-37706**: `enlightenment_sys` monta rutas que el usuario
controla sin sanear correctamente los nombres, lo que permite engañarlo para ejecutar un comando con
sus privilegios (**root**).

> Detalle oficial del fallo en el NVD: [CVE-2022-37706](https://nvd.nist.gov/vuln/detail/CVE-2022-37706).

Se usa un PoC público que automatiza el abuso en un `exploit.sh`. Se sirve desde la máquina
atacante:

![Servidor HTTP con el exploit](capturas/boardlight-18-http-server.png)

Se descarga en la víctima, se le dan permisos y se ejecuta: shell de **root** y flag final:

```bash
./exploit.sh
cat /root/root.txt   # [censurada]
```

![Ejecución del exploit y flag de root](capturas/boardlight-19-root.png)

![Máquina resuelta](capturas/boardlight-20-solved.png)

## Mitigación

- **CVE-2023-30253 (Dolibarr):** actualizar a **17.0.1 o superior** y **cambiar las credenciales por
  defecto** (`admin`/`admin`). No exponer el CRM a Internet sin necesidad.
- **Credenciales en ficheros de configuración:** el `conf.php` guardaba la contraseña de la base de
  datos en claro. Es inevitable en parte, pero hay que **restringir los permisos** del fichero y, muy
  importante, **no reutilizar** esa contraseña para nada más.
- **Reutilización de contraseñas:** la contraseña de la base de datos abría la cuenta de `larissa`
  por SSH. Cada cuenta y cada servicio deben tener su **propia** credencial.
- **CVE-2022-37706 (Enlightenment):** actualizar el paquete. Revisar qué binarios tienen el bit
  **SUID**: cuantos menos, mejor, y ninguno que no lo necesite de verdad.

## Lo que me costó / Lo que aprendí

BoardLight es una máquina muy de "fundamentos", y justo por eso se aprende bien. Lo primero, no
dejarse llevar por el **señuelo de WordPress**: la web lo insinuaba, pero el camino real estaba en un
**subdominio** (`crm`) que solo aparece haciendo **fuzzing de vhosts**. Enumerar subdominios es un
paso que no se puede saltar.

Lo segundo, la cadena clásica de **credenciales**: de un RCE a leer el `conf.php`, y de ahí descubrir
que la **contraseña de la base de datos estaba reutilizada** para el SSH de `larissa`. Los hashes de
Dolibarr eran un callejón sin salida; la solución real era probar lo que ya tenía. Y para root, otro
clásico: revisar los **binarios SUID** y reconocer `enlightenment_sys` como vulnerable. Son tres
ideas sencillas encadenadas, y se quedan muy bien grabadas.
