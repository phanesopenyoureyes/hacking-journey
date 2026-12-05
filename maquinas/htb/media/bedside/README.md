---
titulo: "Bedside"
fecha: 2026-11-22
plataforma: htb
so: linux
dificultad: Media
estado: publicado
tecnicas: [enumeracion-web, fuzzing, pdfminer, cve, deserializacion-pickle, rce, docker, path-traversal, clave-ssh, sudo-misconfig]
herramientas: [nmap, ffuf, curl, python3, nc, ssh]
htb: "https://app.hackthebox.com/machines/Bedside"
---

# Bedside

[![Icono de la máquina Bedside en Hack The Box](capturas/bedside-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Bedside)

## Resumen

Máquina **Linux** (Debian) con tres saltos encadenados. En `research.bedside.htb` hay un **portal de
subida** servido por **`pdfminer.six`**, vulnerable a **CVE-2025-70559** (deserialización insegura de
*CMaps* con **pickle**). Subiendo un *pickle* malicioso y un PDF que lo referencia como *CMap*, al
procesarlo el servidor ejecuta nuestro código → **RCE**, pero dentro de un **contenedor Docker**
(`data-wrangler`).

Desde el contenedor se alcanza un servicio interno en `172.17.0.1:3000` (un visor de imágenes
construido con **esm.sh**) vulnerable a **path traversal**, con el que se lee `/etc/passwd` y la
**clave SSH privada** del usuario `developer` del **host**. Con ella se entra por SSH y se obtiene la
flag de usuario.

Para root, `developer` puede ejecutar con **sudo (NOPASSWD)** un script de entrenamiento que carga
*checkpoints* con **`torch.load`** (otra vez **pickle**). Dejando un *checkpoint* malicioso en el
directorio compartido `/datastore`, al ejecutarse el script como root se dispara el *payload* (SUID a
`/bin/bash`) → **root**.

## Reconocimiento

Ping para ver el TTL (cercano a **64** → Linux):

![Ping y TTL](capturas/bedside-01-ping.png)

El escaneo muestra solo **SSH (22)** y **HTTP (80)**:

![Puertos abiertos](capturas/bedside-02-puertos.png)

El 80 es **Apache 2.4.68** y redirige a **`bedside.htb`** (hay que añadirlo al `/etc/hosts`):

![Versiones de los servicios](capturas/bedside-03-versiones.png)

## Enumeración web

La web es la de una clínica ("Bedside Clinic"):

![Web principal](capturas/bedside-04-web.png)

Fuzzeando directorios aparecen `index.php`, `javascript/` y `jquery/`:

![Fuzzing de directorios](capturas/bedside-05-fuzz-dirs.png)

Y fuzzeando **subdominios** (vhosts) sale **`research.bedside.htb`**:

![Fuzzing de subdominios](capturas/bedside-06-fuzz-subdominio.png)

Ese subdominio es un **portal de investigación** con un **formulario de subida** que acepta imágenes
y **PDF** (y permite subir colecciones como *archivos*):

![Portal de investigación con subida](capturas/bedside-07-research-portal.png)

La cabecera de respuesta delata la tecnología: **`X-Powered-By: pdfminer.six`**:

![pdfminer.six en las cabeceras](capturas/bedside-08-pdfminer.png)

## Acceso inicial — CVE-2025-70559 (deserialización pickle en pdfminer.six)

`pdfminer.six` sufre **CVE-2025-70559**: una **deserialización insegura** en la carga de *CMaps*, que
se cachean con **pickle** sin validación (parche incompleto de CVE-2025-64512). Si se coloca un
*pickle* malicioso en una ruta accesible y un PDF lo referencia como *CMap*, al procesar el PDF se
ejecuta código:

![Detalle del CVE-2025-70559](capturas/bedside-09-cve.png)

Primero se genera el **pickle malicioso** (con `__reduce__` → *reverse shell*), comprimido en gzip:

![Pickle malicioso con __reduce__](capturas/bedside-10-pickle.png)

Después se construye un **PDF** cuya fuente usa un `Encoding`/*CMap* que apunta al *pickle* subido
(ruta URL-encodeada a `/uploads/...`):

![PDF que referencia el CMap malicioso](capturas/bedside-11-pdf-cmap.png)

Al subir ambos y procesarse el PDF, el *pickle* se deserializa y se obtiene **shell** —dentro de un
**contenedor Docker** (`datawrangler@data-wrangler`):

![Reverse shell en el contenedor](capturas/bedside-12-shell-docker.png)

## Pivoting — del contenedor al host (path traversal + clave SSH)

Estamos en Docker: `hostname -I` devuelve **dos IPs** (la del contenedor y la *gateway*
**`172.17.0.1`**, que es el host):

![Dos IPs: estamos en Docker](capturas/bedside-13-docker-ips.png)

En la *gateway* hay un servicio interno en el **puerto 3000**, un visor de imágenes de la clínica:

![Servicio interno en 172.17.0.1:3000](capturas/bedside-14-servicio-interno.png)

Está construido con **`esm.sh`** (un servidor de módulos con *hot reload*):

![Construido con esm.sh](capturas/bedside-15-esm.png)

Ese servidor es vulnerable a **path traversal** a través de su esquema de rutas de módulos
(`/pr/x/y@99/../../..`), con el parámetro `?raw=1&module=1`. Así se lee **`/etc/passwd`** del host y
se ve al usuario **`developer`**:

![Path traversal: /etc/passwd del host](capturas/bedside-16-path-traversal.png)

Y con la misma técnica se lee la **clave SSH privada** de `developer`:

![Lectura de la clave SSH privada](capturas/bedside-17-ssh-key.png)

Con esa clave se entra por **SSH** como `developer` al host y se obtiene la flag de usuario:

```bash
ssh -i id_rsa developer@bedside.htb
cat ~/user.txt   # [censurada]
```

![SSH como developer y flag de usuario](capturas/bedside-18-user-flag.png)

## Escalada de privilegios — sudo + torch.load (pickle) → root

`developer` puede ejecutar con **sudo sin contraseña** un script de entrenamiento:

![sudo -l: script de entrenamiento como root](capturas/bedside-19-sudo.png)

Ese script trabaja con el directorio **`/datastore`**, compartido con el contenedor (el grupo
`dataops`), y carga *checkpoints* de modelo con **`torch.load`**, que por debajo usa **pickle** →
misma clase de vulnerabilidad que al principio:

![Permisos de /datastore](capturas/bedside-20-datastore.png)

Se crea un **checkpoint malicioso** (`torch.save` de un objeto con `__reduce__`) cuyo *payload* pone
**SUID a `/bin/bash`**:

![Checkpoint malicioso con torch/pickle](capturas/bedside-21-torch-payload.png)

Se deja ese `.pt` en `/datastore/checkpoints/` (escribible desde el contenedor, compartido con el
host):

![Checkpoint colocado en /datastore](capturas/bedside-22-checkpoint.png)

Cuando `developer` ejecuta el script con `sudo`, `torch.load` deserializa el *checkpoint* y corre el
*payload* **como root**: `/bin/bash` queda **SUID** y con `bash -p` se obtiene una shell de **root**
y la flag final.

## Mitigación

- **Deserialización insegura (pickle):** nunca deserializar datos no confiables con `pickle` (ni
  directamente ni a través de `pdfminer`/`torch.load`). Actualizar `pdfminer.six` a una versión
  parcheada y, en ML, cargar modelos con formatos seguros (p. ej. `safetensors`) o
  `torch.load(..., weights_only=True)`.
- **Subida de archivos:** validar el tipo real de los ficheros y procesar documentos en un entorno
  aislado y sin permisos de ejecución.
- **Path traversal:** normalizar y validar rutas en el servidor de módulos; no exponer servicios de
  desarrollo (esm.sh con *hot reload*) en redes alcanzables.
- **Claves SSH:** las claves privadas no deben ser legibles por otros servicios ni filtrables por un
  *path traversal*; separar privilegios y rotar claves expuestas.
- **sudo + scripts que cargan datos:** un `sudo NOPASSWD` sobre un script que deserializa ficheros de
  un directorio escribible por otros es equivalente a dar root. Revisar las reglas de `sudo` y que los
  datos que el script carga no sean manipulables por usuarios sin privilegios.
- **Docker:** el contenedor compartía un directorio (`/datastore`) con el host y alcanzaba servicios
  internos; limitar el montaje de volúmenes y la conectividad del contenedor hacia la *gateway*.

## Lo que me costó / Lo que aprendí

Lo que me llevo de Bedside es que **la misma idea aparece tres veces**: *deserialización insegura*.
Primero con `pdfminer` (pickle en las *CMaps*), y al final con `torch.load` (pickle en los
*checkpoints* de modelo). Entender que `torch.load` **es pickle por debajo** fue lo que conectó el
principio con el final: una vez lo ves, el root es la misma jugada que el *foothold*.

La parte de en medio me enseñó a **no quedarme en el contenedor**: ver las dos IPs, mirar la
*gateway* `172.17.0.1` y encontrar ahí un servicio de desarrollo con **path traversal** fue la clave.
Leer `/etc/passwd` y luego la **clave SSH** del host desde dentro del Docker es un recordatorio de que
un contenedor mal aislado es solo un trampolín. Reconocer el patrón "esto es pickle / esto es un
Docker con acceso al host" es lo que, al final, hace que una máquina larga se lea como tres pasos
claros.
