---
titulo: "Union"
fecha: 2026-12-19
plataforma: htb
so: linux
dificultad: Media
estado: publicado
tecnicas: [enumeracion-web, inyeccion-sql, lectura-de-ficheros, credenciales-en-fichero, reutilizacion-de-credenciales, cve, pkexec]
herramientas: [nmap, burpsuite, linpeas, pwnkit, ssh]
htb: "https://app.hackthebox.com/machines/Union"
---

# Union

[![Icono de la máquina Union en Hack The Box](capturas/union-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Union)

## Resumen

Máquina **Linux** de una sola web, construida alrededor de una **inyección SQL basada en UNION**.
El formulario *Player Eligibility Check* pasa el parámetro `player` a una consulta sin sanear. La
lógica de la app es engañosa (tanto una consulta rota como un jugador inexistente devuelven
*"Congratulations"*), así que la clave está en **UNION**: cuando la fila inyectada "coincide", la app
responde *"Sorry, **\<dato\>** you are not eligible"* y **refleja el dato**. Ese canal sirve para
enumerar la base de datos `november`, sacar la **primera flag**, leer ficheros con `LOAD_FILE` (incluido
`user.txt`) y, sobre todo, el `config.php` con las **credenciales de la base de datos**.

Enviar esa primera flag en `/challenge.php` hace que **el firewall abra el SSH** para nuestra IP. Con
las credenciales de `config.php` se entra por **SSH** como `uhc`, y la escalada es directa: la versión
de **`pkexec` (0.105)** es vulnerable a **PwnKit (CVE-2021-4034)**, que da **root**.

## Reconocimiento

TTL cercano a **63** → **Linux**, y una sola web abierta:

![Ping y TTL 63](capturas/union-01-ping.png)

nmap confirma solo el puerto **80**, **nginx 1.18.0 (Ubuntu)**, sin título y con `PHPSESSID`:

![Nmap: solo el puerto 80](capturas/union-02-nmap-puertos.png)

La web es la inscripción a un torneo, *Join the UHC - November Qualifiers*, con un **Player Eligibility
Check** (campo `player`):

![Web principal: Player Eligibility Check](capturas/union-03-web.png)

Cualquier nombre que no exista responde *"Congratulations … you may compete"* y ofrece *Complete the
challenge here*:

![Comprobación de jugador](capturas/union-04-check-pwned.png)

El enlace lleva a `/challenge.php`, que pide *Enter The First Flag*:

![challenge.php: Enter The First Flag](capturas/union-05-challenge-primera-flag.png)

Antes de escanear *vhosts*, conviene estudiar el parámetro `player`, que hace una petición directa al
servidor y puede tener alguna vulnerabilidad web. La petición (`POST /index.php`) se ve así:

![Petición del parámetro player en Burp](capturas/union-06-burp-player.png)

## El punto ciego de la inyección

Tras unas horas de análisis, la lógica de la base de datos funciona según este esquema: la app hace
`SELECT ... WHERE algo = '<entrada>'` y responde según el resultado:

![Esquema de la lógica de la base de datos](capturas/union-07-esquema-bd.png)

El **punto ciego** está en los dos últimos casos: tanto una consulta **rota** como un jugador que **no
existe** devuelven *"Congratulations"*. Eso puede hacer calentarse mucho la cabeza, porque la condición
verdadera y la falsa dan la **misma salida**.

En cuanto a la **sintaxis**: el administrador ya pone las comillas en la consulta, así que nuestra
entrada va **dentro** de ellas:

![Dónde encaja nuestra entrada entre comillas](capturas/union-08-esquema-comillas.png)

Una condición como `' or 1=1-- -` confirma que inyectamos, pero sigue devolviendo *"Congratulations"*
(no distingue verdadero de falso):

![Inyección con or 1=1](capturas/union-09-sqli-or.png)

Por lo mismo, **`ORDER BY` no sirve** aquí: como la condición verdadera y la falsa dan el mismo
*output*, nunca sabríamos el número de columnas. Hay que ir con **UNION**:

![ORDER BY no sirve en esta máquina](capturas/union-10-orderby-inutil.png)

## Explotación con UNION

Con `UNION SELECT 1,2` la app sigue diciendo *"Congratulations"* (dos columnas no encajan):

![UNION SELECT 1,2](capturas/union-11-union-1-2.png)

Pero con **una sola columna** y un dato real, la respuesta cambia a *"Sorry, **\<dato\>** you are not
eligible due to already qualifying"*: ese *"Sorry"* **refleja lo que pedimos**. `UNION SELECT @@version`
revela **MySQL 8.0.27**:

![UNION SELECT @@version → 8.0.27](capturas/union-12-union-version.png)

A partir de ahí se enumera todo por ese canal. Las bases de datos (la propia es **`november`**):

![Bases de datos](capturas/union-13-bases-datos.png)

Las tablas y columnas de `november`: **`flag(one)`** y **`players(player)`**:

![Tablas y columnas de november](capturas/union-14-tablas-columnas.png)

Y se vuelca la **primera flag** junto a los jugadores:

![Primera flag y jugadores](capturas/union-15-flag-jugadores.png)

## Acceso por SSH (abierto por el firewall)

Al enviar esa primera flag en `/challenge.php`, la app responde *"Welcome Back! Your IP Address has now
been granted SSH Access"*: **el firewall abre el puerto 22** para nuestra IP:

![La flag abre el acceso SSH](capturas/union-16-flag-enviada-ssh.png)

La misma inyección permite **leer ficheros** con `LOAD_FILE`. Primero `/etc/passwd` (existe el usuario
`uhc`):

![LOAD_FILE de /etc/passwd](capturas/union-17-loadfile-passwd.png)

La **flag de usuario** se lee directamente desde `/home/UHC/user.txt`:

![LOAD_FILE de user.txt](capturas/union-18-loadfile-user.png)

Y el `config.php` de la web, que suele tener las **credenciales de la base de datos**:

```php
$servername = "127.0.0.1";
$username = "uhc";
$password = "uhc-11qual-global-pw";
$dbname = "november";
```

![LOAD_FILE de config.php con credenciales](capturas/union-19-loadfile-config.png)

Esas credenciales entran por **SSH** (el puerto ya está abierto para nosotros):

![SSH como uhc](capturas/union-20-ssh-uhc.png)

## Escalada de privilegios — PwnKit (CVE-2021-4034)

Se sube **linpeas** con un servidor HTTP y `wget`:

![Sirviendo linpeas por HTTP](capturas/union-21-linpeas-serve.png)

![linpeas descargado](capturas/union-22-linpeas-descargado.png)

La máquina tiene una versión de **`pkexec` vulnerable** (**0.105**), afectada por **PwnKit
(CVE-2021-4034)**:

![pkexec --version 0.105](capturas/union-23-pkexec-version.png)

Se sube el exploit **PwnKit** igual que linpeas:

![Descarga de PwnKit](capturas/union-24-pwnkit-descarga.png)

Y al ejecutarlo se obtiene **root**:

![PwnKit → root](capturas/union-25-pwnkit-root.png)

![Flag de root](capturas/union-26-root-flag.png)

![Máquina Union resuelta](capturas/union-27-solved.png)

## Mitigación

- **Inyección SQL (UNION):** usar **consultas parametrizadas**. El problema de fondo no es el mensaje,
  sino concatenar `player` dentro del SQL; con *prepared statements* la inyección desaparece.
- **Mensajes que reflejan datos:** que el *"Sorry, \<dato\>"* devuelva el contenido de la consulta
  convierte una SQLi a ciegas en una de extracción directa. No reflejar valores internos en las
  respuestas.
- **`LOAD_FILE`:** el usuario de MySQL no debería tener el privilegio `FILE` ni `secure_file_priv`
  abierto; así no se pueden leer `/etc/passwd`, `user.txt` ni `config.php`.
- **Credenciales en `config.php`:** reutilizar la contraseña de la BD para el SSH encadena los dos
  accesos. Credenciales distintas por servicio y permisos mínimos para la cuenta de BD.
- **PwnKit (CVE-2021-4034):** **actualizar** `policykit-1`/`pkexec`; es un fallo de 2022 con parche
  disponible. Mantener el sistema al día cierra toda la escalada.

## Lo que me costó / Lo que aprendí

Union me costó precisamente por su **punto ciego**: lo normal es apoyarse en la diferencia entre una
condición verdadera y una falsa, pero aquí **ambas devolvían lo mismo** ("Congratulations"), así que me
pasé un buen rato sin entender por qué no avanzaba. El clic fue darme cuenta de que una consulta que
**coincide** sí cambiaba la respuesta a *"Sorry, \<dato\>"* y que ese mensaje **reflejaba** lo que
pedía: a partir de ahí, `UNION` con una sola columna fue un canal de extracción perfecto.

También aprendí que **`ORDER BY` no siempre vale** para contar columnas: si la app no distingue
verdadero de falso, hay que ir directo a `UNION`. Y me gustó el detalle de que la propia SQLi sirviera
para **tres cosas** —sacar la flag, abrir el SSH con ella y leer `config.php` para las credenciales—
antes de que el final con **PwnKit** rematara la escalada en un comando.
