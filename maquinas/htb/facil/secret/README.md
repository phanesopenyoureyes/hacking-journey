---
titulo: "Secret"
fecha: 2026-12-11
plataforma: htb
so: linux
dificultad: Fácil
estado: publicado
tecnicas: [enumeracion-web, exposicion-git, falsificacion-jwt, inyeccion-de-comandos, pwnkit]
herramientas: [nmap, ffuf, burp-suite, git, jwt, pwnkit]
htb: "https://app.hackthebox.com/machines/Secret"
---

# Secret

[![Icono de la máquina Secret en Hack The Box](capturas/secret-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Secret)

## Resumen

Máquina **Linux** con una **API de autenticación en Node.js** (DUMB Docs) que documenta su
propio funcionamiento. La web permite **descargar su código fuente**, y dentro va un **repositorio
`.git`**: aunque el `.env` actual tiene una clave señuelo, en el **historial de git** se recupera
el **`TOKEN_SECRET` real** con el que se firman los **JWT**.

Con esa clave se **falsifica un token de administrador** (`name: theadmin`), lo que da acceso a
un endpoint privado `/api/logs` que ejecuta `git log` concatenando un parámetro del usuario sin
sanear → **inyección de comandos** y shell como `dasith` (flag de usuario).

Para la escalada, el **`pkexec`** del sistema está en la versión **0.105**, vulnerable a
**PwnKit (CVE-2021-4034)** → root.

## Reconocimiento

El TTL cercano a **64** indica **Linux**:

![Ping y TTL](capturas/secret-01-ping.png)

El escaneo de puertos muestra **SSH (22)**, **HTTP (80)** y el **3000**:

![Puertos abiertos](capturas/secret-02-puertos.png)

El escaneo de versiones revela que tanto el 80 como el 3000 sirven **DUMB Docs**; el 3000 es un
**Node.js (Express)**:

![Detección de versiones](capturas/secret-03-versiones.png)

## Enumeración — la API DUMB Docs

La web es la documentación de una **API de autenticación basada en JWT**. Documenta sus propios
endpoints: registro de usuario, login, rutas privadas…

![Web DUMB Docs](capturas/secret-04-web-dumbdocs.png)

Según la documentación, los usuarios se crean con un **POST** a `/api/user/register`. Si se
accede por **GET**, la API responde `404`:

![/api/user/register por GET](capturas/secret-05-register-get-404.png)

La API es Node.js y espera el cuerpo en **JSON**. Enviando un `name`, `email` y `password` en el
POST se registra el usuario:

![Registro por POST con cuerpo JSON](capturas/secret-06-register-post.png)

![Usuario creado](capturas/secret-07-register-ok.png)

Haciendo login con esas credenciales, la API devuelve un **token de autenticación (JWT)** en la
cabecera `auth-token`:

![Login](capturas/secret-08-login-req.png)

![Token de autenticación en la respuesta](capturas/secret-09-login-token.png)

## El secreto en el historial de git

La web permite **descargar su código fuente**. Haciendo fuzzing con **ffuf** aparece, entre otras
rutas, **`/download`**:

![ffuf: ruta /download](capturas/secret-10-ffuf-download.png)

El código descargado incluye un **repositorio `.git`**. El `.env` que está a la vista contiene una
clave que parece un señuelo, pero lo interesante está en el **historial**:

![Repositorio git en el código fuente](capturas/secret-11-git-repo.png)

Mirando el log de commits se ve uno muy revelador, **"removed .env for security reasons"**, y otro
posterior, **"now we can view logs from server"**:

![git log](capturas/secret-12-git-log.png)

Que alguien "quite el `.env` por seguridad" en un commit significa que **en los commits anteriores
sigue estando**. Recuperando esa versión del `.env` del historial se obtiene el **`TOKEN_SECRET`
real** con el que el servidor firma los JWT. El código confirma cómo se usa: `verifytoken.js`
valida el token con `jwt.verify(token, process.env.TOKEN_SECRET)`:

![verifytoken.js usa TOKEN_SECRET](capturas/secret-13-verifytoken.png)

Y el segundo commit ("now we can view logs from server") apunta a un endpoint **`/api/logs`** que,
solo para el usuario `theadmin`, ejecuta `git log --oneline` **concatenando** un parámetro `file`
del usuario:

![Código del endpoint /api/logs](capturas/secret-14-logs-code.png)

## Falsificación del JWT de administrador

Un **JWT** tiene tres partes separadas por puntos: **cabecera**, **payload** y **firma**. Las dos
primeras son simplemente **base64url** (se pueden leer y modificar); la firma es un **HMAC-SHA256**
de `cabecera.payload` usando la clave secreta. Como ya tenemos esa clave (la del historial de git),
podemos **firmar cualquier payload que queramos**.

La cabecera indica el algoritmo (`HS256`):

![Cabecera del JWT](capturas/secret-15-jwt-header.png)

Y en el payload, el servidor solo mira el campo **`name`**. Basta con poner `name: theadmin`:

![Payload con name = theadmin](capturas/secret-16-jwt-payload-theadmin.png)

La idea, en esquema: dejar la cabecera igual, poner `theadmin` en el `name` del payload y **volver
a firmar** con la clave secreta:

![Esquema de la falsificación del JWT](capturas/secret-17-esquema-jwt.png)

Firmando con el **`TOKEN_SECRET` real** (el recuperado de git, no la clave señuelo) se obtiene un
token de administrador **válido**:

![Token de administrador falsificado](capturas/secret-18-forge-token.png)

## RCE — inyección de comandos en `/api/logs`

Con el token de `theadmin`, el endpoint `/api/logs` ejecuta `git log --oneline ${file}`. Como el
parámetro `file` se concatena directamente en el comando, se puede **inyectar**: añadiendo `;whoami`
se ejecuta ese comando y su salida aparece junto a la de `git log`:

![Inyección de comandos: ;whoami](capturas/secret-19-rce-whoami.png)

![La respuesta incluye la salida del comando](capturas/secret-20-rce-output.png)

Una reverse shell "normal" no sale, así que se envía **codificada en base64** y se descodifica en
el propio comando:

![Reverse shell en base64](capturas/secret-21-reverse-shell.png)

Ya con shell como **`dasith`**, la flag de usuario:

```bash
cat user.txt   # [censurada]
```

![Flag de usuario](capturas/secret-22-user-flag.png)

## Escalada de privilegios — PwnKit (CVE-2021-4034)

La versión de **`pkexec`** del sistema es la **0.105**:

![Versión de pkexec](capturas/secret-23-pkexec-version.png)

Esa versión es vulnerable a **PwnKit (CVE-2021-4034)**, el fallo de corrupción de memoria en
`pkexec` (Polkit) que da **root** a cualquier usuario local. Se sirve el binario precompilado de
**ly4k/PwnKit** desde la máquina atacante:

![Servidor HTTP con PwnKit](capturas/secret-24-http-server-pwnkit.png)

Se descarga en la víctima, se le dan permisos y se ejecuta: shell de **root** y flag final:

```bash
./PwnKit
cat /root/root.txt   # [censurada]
```

![Ejecución de PwnKit y flag de root](capturas/secret-25-root-flag.png)

![Máquina resuelta](capturas/secret-26-solved.png)

## Mitigación

- **Secretos en el historial de git:** quitar un fichero con `git rm` **no borra su contenido del
  historial**. Una clave filtrada en un commit sigue siendo recuperable: hay que **rotar el
  secreto** comprometido y limpiar el historial, nunca confiar en "borrarlo" en un commit nuevo.
- **No publicar el código fuente** (ni el `.git`) en una ruta accesible como `/download`.
- **JWT:** usar una **clave fuerte y privada** y, si es posible, algoritmos asimétricos (RS256)
  para que conocer el código no permita falsificar tokens. Nunca basar la autorización solo en un
  campo del payload que el cliente puede manipular.
- **Inyección de comandos:** no construir comandos concatenando entrada del usuario. Usar APIs que
  separen comando y argumentos, listas blancas y validación estricta.
- **PwnKit (CVE-2021-4034):** mantener **Polkit** actualizado.

## Lo que me costó / Lo que aprendí

Secret me gustó porque junta dos cosas muy de la vida real: **secretos en git** y **JWT mal
usados**. Lo que más me llevo es entender de verdad un **JSON Web Token**: que cabecera y payload
son solo base64 (cualquiera los lee y los cambia) y que **toda la seguridad está en la firma**. Si
consigues la clave con la que se firma, puedes decir que eres quien quieras — en este caso,
`theadmin`.

Y la lección de git es de las que no se olvidan: **borrar un `.env` en un commit nuevo no sirve de
nada** si el secreto sigue en el historial. El commit "removed .env for security reasons" es casi
una invitación a mirar el commit anterior. Lo demás —la **inyección de comandos** por concatenar
entrada en `git log` y el **PwnKit** para root— encaja de forma muy natural una vez entiendes la
cadena.
