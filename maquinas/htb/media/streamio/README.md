---
titulo: "StreamIO"
fecha: 2026-12-05
plataforma: htb
so: windows
dificultad: Media
estado: publicado
tecnicas: [inyeccion-sql, lfi, rce, pivoting, mssql, crackeo-de-hash, credenciales-firefox, bloodhound, laps, active-directory]
herramientas: [nmap, ffuf, burpsuite, hashcat, chisel, evil-winrm, firefox-decrypt, bloodhound, bloodyad]
htb: "https://app.hackthebox.com/machines/StreamIO"
---

# StreamIO

[![Icono de la máquina StreamIO en Hack The Box](capturas/streamio-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/StreamIO)

## Resumen

Máquina **Windows** sobre **Active Directory** (`streamio.htb`), larga y con varias fases. El sitio
web (IIS) tiene un subdominio **`watch.streamio.htb`** con un buscador de películas vulnerable a
**inyección SQL**; de ahí se sacan usuarios y **hashes MD5**, que se crackean. Con esas credenciales se
entra al **panel de administración**, que tiene una **LFI** en el parámetro `debug`. Usando el *wrapper*
`php://filter` se lee el **código fuente** de `master.php` y se descubre que ejecuta
`eval(file_get_contents($_POST['include']))` → **RCE**.

Ya dentro, el código filtra las credenciales de una **base de datos MSSQL interna**; con **chisel** se
monta un túnel hasta ella y en la BD `streamio_backup` aparece el hash de **`nikk37`**, que se crackea →
**WinRM** y flag de usuario. En el perfil de `nikk37` hay un **`logins.json` de Firefox**: al
descifrarlo salen credenciales de dominio, y una (**`JDgodd`**) es válida. Con **BloodHound** se ve que
`JDgodd` **posee** (Owns/WriteOwner) el grupo **CORE STAFF**, que tiene **ReadLAPSPassword** sobre el
DC. Abusando de esa cadena con **bloodyAD** se lee la contraseña **LAPS** del administrador local →
**Administrator** y flag de root.

## Reconocimiento

Ping para ver el TTL (cercano a **128** → Windows):

![Ping y TTL](capturas/streamio-01-ping.png)

El escaneo muestra DNS, Kerberos, LDAP, SMB, kpasswd y WinRM además de **80/443** → es un
**controlador de dominio** que además sirve web:

![Puertos abiertos](capturas/streamio-02-puertos.png)

La web del puerto 80 es un **IIS** sencillo:

![Web en el puerto 80](capturas/streamio-03-web-80.png)

Y la del **443** es el sitio de StreamIO, con un formulario y un **login**:

![Web en el puerto 443](capturas/streamio-04-web-443.png)

![Login](capturas/streamio-05-login.png)

## Enumeración — subdominios

Fuzzeando subdominios (vhosts) aparece **`watch.streamio.htb`**:

![Fuzzing: subdominio watch](capturas/streamio-06-fuzz-watch.png)

Que es otra web, un buscador de películas:

![watch.streamio.htb](capturas/streamio-07-watch.png)

## Inyección SQL → usuarios y hashes

El buscador de películas es vulnerable a **inyección SQL**:

![Inyección SQL en el buscador](capturas/streamio-08-sqli.png)

La consulta tiene **6 columnas** (la web, por cierto, filtra palabras como `ORDER` y `NULL`, así que
hay que ajustar los *payloads* a mano con Burp):

![La consulta tiene 6 columnas](capturas/streamio-09-columnas.png)

Con un `UNION` se enumeran las **tablas** de la base de datos:

![Tablas de la base de datos](capturas/streamio-10-tablas.png)

Y de la tabla de usuarios se extraen **usuarios y hashes**:

![Usuarios y hashes por SQLi](capturas/streamio-11-usuarios.png)

Los hashes son **MD5**:

![Hashes identificados como MD5](capturas/streamio-12-hash-md5.png)

Crackeándolos se obtienen varias contraseñas:

![Contraseñas crackeadas](capturas/streamio-13-passwords.png)

## LFI → lectura de código fuente → RCE

Con una de esas credenciales se accede al **panel de administración**, que tiene una **LFI** en el
parámetro `debug` (se lee, por ejemplo, `C:\Windows\win.ini`):

![LFI en el panel de administración](capturas/streamio-14-lfi.png)

En lugar de leer un fichero cualquiera, se usa el *wrapper* **`php://filter`** con
`convert.base64-encode`: así PHP no ejecuta el fichero, sino que devuelve **su código fuente** en
base64.

![Lectura del fuente con php://filter](capturas/streamio-15-php-filter.png)

Al decodificar `master.php` aparece la línea clave: hace
**`eval(file_get_contents($_POST['include']))`**. Es decir, ejecuta como código PHP **lo que le
mandemos por POST** en el parámetro `include` → **RCE**:

![Código vulnerable: eval(file_get_contents(...))](capturas/streamio-16-codigo-rce.png)

Modificando la petición para apuntar `include` a un fichero PHP propio, se consigue **ejecución de
comandos**:

![Petición que logra RCE](capturas/streamio-17-rce.png)

![Shell en el servidor](capturas/streamio-18-shell.png)

## Pivoting a la base de datos interna (MSSQL)

Leyendo `index.php` desde la shell se encuentran las credenciales con las que la web se conecta a una
**base de datos MSSQL** que es **interna** del dominio:

![Credenciales de la base de datos en index.php](capturas/streamio-19-db-creds.png)

Como la BD no es accesible directamente, se monta un túnel con **chisel** (servidor en el atacante,
cliente en la víctima) para reenviar el puerto **1433**:

![Túnel con chisel hacia el 1433](capturas/streamio-20-chisel.png)

A través del túnel se enumeran las bases de datos; además de `STREAMIO` hay una **`streamio_backup`**:

![Bases de datos en el MSSQL interno](capturas/streamio-21-bases-datos.png)

En `streamio_backup` hay un usuario nuevo que **no estaba** en la web (`nikk37`), con su hash:

![Hash de nikk37 en streamio_backup](capturas/streamio-22-nikk-hash.png)

Que se crackea:

![Contraseña de nikk37 crackeada](capturas/streamio-23-nikk-password.png)

Con esa contraseña, `nikk37` entra por **WinRM** y se obtiene la flag de usuario:

```powershell
type C:\Users\nikk37\Desktop\user.txt   # [censurada]
```

![Flag de usuario (nikk37)](capturas/streamio-24-user-flag.png)

## Escalada 1 — credenciales de Firefox (`JDgodd`)

En el perfil de `nikk37` hay un **`logins.json` de Firefox** (el fichero donde Firefox guarda las
credenciales cifradas), junto con su `key4.db`:

![logins.json de Firefox](capturas/streamio-25-logins-json.png)

Descifrándolo con **firefox_decrypt** salen varias credenciales de `slack.streamio.htb`:

![Credenciales descifradas de Firefox](capturas/streamio-26-credenciales.png)

Probando esas credenciales contra el dominio (password spraying con **netexec**), la de **`JDgodd`**
es válida:

![JDgodd es válida en el dominio](capturas/streamio-27-spray-jdgodd.png)

## Escalada 2 — BloodHound: Owns → CORE STAFF → ReadLAPSPassword

Ya con un usuario de dominio, se recogen datos con **BloodHound** para ver qué permite `JDgodd`:

![Recogida con BloodHound](capturas/streamio-28-bloodhound.png)

El camino es claro: **`JDGODD`** es **dueño** (Owns) y tiene **WriteOwner** sobre el grupo
**CORE STAFF**, y ese grupo tiene **ReadLAPSPassword** sobre el **DC**. Es decir, si `JDgodd` se da
permisos sobre el grupo, puede leer la contraseña **LAPS** del administrador local del DC:

![Camino de ataque en BloodHound](capturas/streamio-29-ataque.png)

Se abusa de la cadena con **bloodyAD**: como `JDgodd` ya es dueño del grupo, se concede a sí mismo
**GenericAll** sobre CORE STAFF:

![bloodyAD: GenericAll sobre CORE STAFF](capturas/streamio-30-bloodyad.png)

Y con ese control se lee el atributo **`ms-Mcs-AdmPwd`** (la contraseña **LAPS**) del DC:

![Lectura de la contraseña LAPS del DC](capturas/streamio-31-laps.png)

Con esa contraseña se entra como **Administrator** por WinRM y se obtiene la flag de root:

```powershell
type "C:\Documents and Settings\Martin\Desktop\root.txt"   # [censurada]
```

![Acceso como Administrator y flag de root](capturas/streamio-32-root-flag.png)

## Mitigación

- **Inyección SQL:** usar **consultas parametrizadas**; filtrar palabras (`ORDER`, `NULL`) es un
  parche cosmético que se salta fácil. Nunca concatenar entrada del usuario en la consulta.
- **Hashes MD5:** MD5 sin *salt* es trivial de crackear; usar algoritmos lentos y con *salt*
  (bcrypt, Argon2) para contraseñas.
- **LFI / `php://filter` / `eval`:** no construir rutas de `include` con entrada del usuario y
  **jamás** usar `eval(file_get_contents($_POST[...]))`. Deshabilitar *wrappers* peligrosos y validar
  estrictamente cualquier parámetro que llegue a `include`.
- **Credenciales en el código / reutilización:** las credenciales de BD no deben ir en claro en el
  código accesible por la web, y no se deben **reutilizar** contraseñas entre servicios (web, Slack,
  dominio).
- **logins.json de Firefox:** los navegadores guardan credenciales descifrables si se tiene el
  perfil; no almacenar credenciales corporativas en navegadores de servidores.
- **ACLs de AD (Owns/WriteOwner) y LAPS:** revisar los permisos sobre grupos privilegiados —que un
  usuario normal **posea** un grupo con `ReadLAPSPassword` es una escalada directa a administrador del
  DC— y restringir quién puede leer las contraseñas LAPS.

## Lo que me costó / Lo que aprendí

StreamIO es larga y encadena muchas cosas, y justo eso es lo que me llevo: cada paso **da la pista**
del siguiente. La SQLi con la web filtrando `ORDER`/`NULL` me obligó a pelearme con Burp y entender
de verdad la consulta en vez de tirar de `sqlmap`. Y el truco de la **LFI con `php://filter`** para
leer el código fuente antes de lanzar la RCE es de esos que, una vez lo ves, no se olvidan: primero
**lees** el código, descubres el `eval`, y entonces sabes exactamente **cómo** explotarlo.

La parte de dominio me enseñó dos clásicos muy rentables: el **`logins.json` de Firefox** como fuente
de credenciales dentro de una máquina, y **leer BloodHound como un mapa** en vez de ir a ciegas. Ver
la cadena `JDgodd → Owns CORE STAFF → ReadLAPSPassword → DC` y entender que "poseer un grupo" es, en
la práctica, poder leer la contraseña del administrador, fue el momento en el que la máquina pasó de
parecer un muro a tener una salida evidente.
