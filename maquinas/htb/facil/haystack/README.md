---
titulo: "Haystack"
fecha: 2026-12-09
plataforma: htb
so: linux
dificultad: Fácil
estado: publicado
tecnicas: [elasticsearch, fuga-de-informacion, reutilizacion-de-credenciales, pwnkit]
herramientas: [nmap, curl, ssh, pwnkit]
htb: "https://app.hackthebox.com/machines/Haystack"
---

# Haystack

[![Icono de la máquina Haystack en Hack The Box](capturas/haystack-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Haystack)

## Resumen

Máquina **Linux** cuyo nombre lo dice todo: hay que **buscar una aguja en un pajar**. El
puerto **9200** sirve un **Elasticsearch** con varios índices; dentro de uno de ellos, entre
cientos de frases en español, se esconden **dos citas con credenciales codificadas en base64**.
Decodificándolas se obtiene el usuario **`security`** y su contraseña, que entra por **SSH** →
flag de usuario.

Para la escalada, el **`pkexec`** del sistema está en la versión **0.112**, vulnerable a
**PwnKit (CVE-2021-4034)**: se sube el exploit y se obtiene **root**.

## Reconocimiento

El TTL cercano a **64** indica **Linux**:

![Ping y TTL](capturas/haystack-01-ping.png)

El escaneo de puertos muestra **SSH (22)**, **HTTP (80)** y el **9200**:

![Puertos abiertos](capturas/haystack-02-puertos.png)

El escaneo de versiones confirma SSH (OpenSSH 7.4) y **nginx** delante del 80 y del 9200:

![Detección de versiones](capturas/haystack-03-versiones.png)

## Enumeración — Elasticsearch

El puerto **9200** sirve un **Elasticsearch** (versión 6.4.2):

![Elasticsearch en el 9200](capturas/haystack-04-elasticsearch.png)

Elasticsearch es una base de datos orientada a búsquedas. Consultando `/_cat/indices?v` se ven
los **índices** disponibles; además del interno `.kibana`, hay dos con datos: **`quotes`** y
**`bank`**:

![Índices de Elasticsearch](capturas/haystack-05-indices.png)

El índice **`quotes`** contiene cientos de frases en español (el "pajar"). Volcando su contenido
y buscando entre ellas aparecen **dos citas sospechosas** que guardan algo codificado en
**base64** (la "aguja"):

![Cita con la clave](capturas/haystack-06-quote-clave.png)

![Cita con el usuario](capturas/haystack-07-quote-usuario.png)

## Acceso inicial — `security` por SSH

Decodificando ambas cadenas base64 se obtiene un **usuario** y una **contraseña**:

![Credenciales decodificadas](capturas/haystack-08-base64-credenciales.png)

Con esas credenciales, el usuario **`security`** entra directamente por **SSH**:

![Acceso por SSH como security](capturas/haystack-09-ssh-security.png)

Y la flag de usuario:

```bash
cat user.txt   # [censurada]
```

![Flag de usuario](capturas/haystack-10-user-flag.png)

## Escalada de privilegios — PwnKit (CVE-2021-4034)

Comprobando la versión de **`pkexec`** en el sistema, está en la **0.112**:

![Versión de pkexec](capturas/haystack-11-pkexec-version.png)

Esa versión es vulnerable a **PwnKit** (**CVE-2021-4034**), un fallo de corrupción de memoria en
`pkexec` (parte de Polkit) que permite a cualquier usuario local obtener **root** sin
autenticación. La arquitectura es `x86_64`, así que se usa el binario precompilado de
**ly4k/PwnKit**:

![Arquitectura y repo de PwnKit](capturas/haystack-12-pwnkit-repo.png)

Se levanta un servidor HTTP en la máquina atacante para servir el exploit:

![Servidor HTTP con el exploit](capturas/haystack-13-http-server.png)

Desde la víctima se descarga, se le dan permisos de ejecución y se lanza: se obtiene una shell
de **root** y la flag final:

```bash
./PwnKit
cat /root/root.txt   # [censurada]
```

![Ejecución de PwnKit y flag de root](capturas/haystack-14-root-flag.png)

![Máquina resuelta](capturas/haystack-15-solved.png)

## Mitigación

- **Datos sensibles en Elasticsearch:** nunca guardar credenciales (ni siquiera "escondidas" o
  codificadas en base64) dentro de los documentos. Base64 **no es cifrado**: cualquiera que
  pueda leer el índice las recupera.
- **Elasticsearch sin autenticación:** el 9200 no debería estar accesible sin autenticación ni
  control de acceso; habilitar seguridad (usuarios/roles) y no exponerlo a la red.
- **Reutilización de credenciales:** una credencial filtrada no debería valer para SSH; separar
  las credenciales de la aplicación de las del sistema.
- **PwnKit (CVE-2021-4034):** mantener **Polkit** actualizado. El fallo afecta a `pkexec` en
  versiones antiguas; aplicar los parches de la distribución cierra la escalada.

## Lo que me costó / Lo que aprendí

Haystack hace muy bien honor a su nombre: lo divertido no es la técnica, sino **buscar**. El
índice `quotes` tiene cientos de frases y la gracia está en no rendirse y filtrar hasta dar con
las dos que esconden el **base64**. Me llevo la idea de que **base64 no es cifrado**: es solo una
forma de "disimular", y en un pentest real cualquier dato que "parezca raro" dentro de una base
de datos merece una pasada por `base64 -d`.

La escalada fue directa gracias a **PwnKit**: me vino bien tener claro que, cuando veo un Linux,
una de las primeras cosas que miro es la versión de `pkexec`, porque **CVE-2021-4034** sigue
apareciendo en máquinas y entornos sin parchear y es una vía a root prácticamente universal.
