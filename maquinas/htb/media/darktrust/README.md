---
titulo: "DarkTrust"
fecha: 2026-12-12
plataforma: htb
so: windows
dificultad: Media
estado: publicado
tecnicas: [iis, cve, credenciales-winscp, dll-hijacking, seimpersonate, godpotato]
herramientas: [nmap, xfreerdp, netexec, winscppasswd, msfvenom, godpotato]
htb: "https://app.hackthebox.com/machines/DarkTrust"
---

# DarkTrust

[![Icono de la máquina DarkTrust en Hack The Box](capturas/darktrust-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/DarkTrust)

## Resumen

Máquina **Windows** muy "de superficie pequeña": solo expone **IIS (443)** y **RDP (3389)**, y
**no da pistas** —ni versiones concretas, ni rutas, ni fuzzing útil—. La vía es **buscar CVE por
fecha** que encajen con la tecnología (IIS 10 / ASP.NET) y probar.

La cadena:

1. El servidor es vulnerable a **NemesIIS (CVE-2026-142748)**, una inyección de código previa a
   la autenticación en la compilación de ASP.NET → **RCE** como `svc_web` (una shell semi-
   interactiva, muy limitada).
2. En `C:\Program Files\WinSCP\WinSCP.ini` hay una **sesión guardada de `sarah`** con la
   **contraseña cifrada** de WinSCP. Se extrae y **descifra** → acceso por **RDP** como `sarah`.
3. `sarah` no tiene permisos útiles, así que la única vía es **LPE**. El sistema está **sin
   parchear**: se explota **TrustFall (CVE-2026-88235)** mediante **secuestro de DLL** → shell
   como **`NT AUTHORITY\NETWORK SERVICE`**.
4. Esa cuenta tiene **SeImpersonatePrivilege** → **GodPotato** → **`NT AUTHORITY\SYSTEM`**.

> **Nota sobre los CVE.** `NemesIIS` ([CVE-2026-142748](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748)) es una ejecución remota de código en .NET Framework (CVSS 9.8, crítica) y `TrustFall` ([CVE-2026-88235](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-88235)) una escalada local de privilegios en los Servicing Stack Updates (CVSS 7.8, alta). Ambos son **vulnerabilidades reales de Microsoft**; los enlaces apuntan a su guía de seguridad oficial (MSRC).

## Reconocimiento

El TTL cercano a **128** indica **Windows**:

![Ping y TTL](capturas/darktrust-01-ping.png)

El escaneo de puertos es escueto: **443 (HTTPS)** y **3389 (RDP)**. Ni SMB, ni WinRM, ni nada más:

![Puertos abiertos](capturas/darktrust-02-puertos.png)

En el **443** hay una web corporativa (DarkTrust Advisory, una consultora de *compliance*):

![Web del puerto 443](capturas/darktrust-03-web.png)

Mirando las cabeceras, el servidor es **Microsoft-IIS/10.0** con **ASP.NET 4.0.30319**:

![Cabeceras: IIS 10 y ASP.NET](capturas/darktrust-04-iis-aspnet.png)

## Buscar el CVE por fecha

Aquí está la parte distinta de esta máquina: **no hay pistas**. No se ve una versión concreta del
software, no hay rutas interesantes y el fuzzing no devuelve nada aprovechable. La estrategia que
funciona es **fijarse en la fecha de la máquina** y buscar **vulnerabilidades recientes** que
afecten a esas tecnologías (IIS 10 / ASP.NET) en ese momento.

Buscando por ahí aparece la candidata más reciente y crítica: **NemesIIS (CVE-2026-142748)**, una
**inyección de código previa a la autenticación** en la compilación dinámica de ASP.NET que
permite **RCE**:

> Detalle oficial del CVE en la guía de seguridad de Microsoft (MSRC): [CVE-2026-142748](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748).

## Acceso inicial — NemesIIS (RCE)

Se usa un **PoC** público del CVE. Al lanzarlo, confirma que el host es vulnerable y abre una
**shell** como **`darktrust\svc_web`**:

![PoC de NemesIIS: shell como svc_web](capturas/darktrust-06-nemesiis-shell.png)

La shell es **muy limitada**: es semi-interactiva (cada línea son dos peticiones HTTP) y **no
mantiene el directorio** entre comandos —un `cd` no "persiste"—:

![La shell no mantiene estado](capturas/darktrust-07-shell-restringida.png)

La forma de ejecutar algo útil y ver su salida es **encadenar los comandos en una sola línea**.
Así se lee la flag de usuario:

```powershell
cd C:\Users\svc_web\Desktop && type user.txt   # [censurada]
```

![Flag de usuario](capturas/darktrust-08-user-flag.png)

## De `svc_web` a `sarah` — credenciales de WinSCP

Enumerando el sistema aparece un **`WinSCP.ini`** en `C:\Program Files\WinSCP\`, con una **sesión
guardada de `sarah`** y su **contraseña cifrada**:

![WinSCP.ini con la sesión de sarah](capturas/darktrust-09-winscp-ini.png)

WinSCP guarda las contraseñas con un **cifrado reversible** (no es un hash): con la clave del
propio WinSCP se pueden **recuperar en claro**. Hay herramientas que lo automatizan, como
**`winscppasswd`**:

![Herramienta winscppasswd](capturas/darktrust-10-winscppasswd-tool.png)

Para pasar el fichero a Kali sin tener subida de archivos, se **codifica en base64** con
PowerShell, se copia y se reconstruye al otro lado:

![Exfiltración del WinSCP.ini en base64](capturas/darktrust-11-exfil-base64.png)

Aplicando la herramienta al `WinSCP.ini`, se **descifra la contraseña** de `sarah`:

![Contraseña de sarah descifrada](capturas/darktrust-12-winscp-descifrado.png)

Se comprueba que la credencial es válida contra **RDP** (`Pwn3d!`):

![netexec confirma la credencial por RDP](capturas/darktrust-13-rdp-pwn3d.png)

Y se entra por **RDP** con `xfreerdp` como `sarah`:

![Sesión RDP como sarah](capturas/darktrust-14-rdp-sarah.png)

## Escalada de privilegios

### El sistema está sin parchear

`sarah` es un usuario normal, con **integridad media** y sin privilegios útiles:

![Privilegios y grupos de sarah](capturas/darktrust-15-sarah-priv.png)

Sin credenciales ni permisos que reutilizar, la única vía es un **exploit local (LPE)**. El
sistema es **Windows Server 2025** (build 26100):

![Versión del sistema operativo](capturas/darktrust-16-os-version.png)

Y los **hotfixes** instalados son muy pocos: la máquina está **sin parchear** (algo que ya
apuntaba el propio NemesIIS):

![Hotfixes instalados](capturas/darktrust-17-hotfixes.png)

### TrustFall (CVE-2026-88235) → NETWORK SERVICE

Buscando CVE de LPE recientes que encajen, el que mejor cuadra es **TrustFall (CVE-2026-88235)**:
solo pide **credenciales de un usuario local** (las tenemos) y un **sistema sin parchear** (lo
está). El PoC funciona por **secuestro de DLL**: se compila el exploit y se prepara una **DLL
maliciosa** con `msfvenom` que el proceso vulnerable cargará:

![Compilación del PoC de TrustFall](capturas/darktrust-18-compilar-trustfall.png)

![DLL con msfvenom](capturas/darktrust-19-msfvenom-dll.png)

Al dispararlo, cae una shell como **`NT AUTHORITY\NETWORK SERVICE`**:

![Shell como NETWORK SERVICE](capturas/darktrust-20-network-service.png)

### SeImpersonate → GodPotato → SYSTEM

`NETWORK SERVICE` no es el final, pero tiene el privilegio clave: **SeImpersonatePrivilege**
(`Enabled`):

![SeImpersonatePrivilege habilitado](capturas/darktrust-21-seimpersonate.png)

Con ese privilegio entra en juego la familia **"Potato"**: abusando de la impersonación de tokens
se puede suplantar a **SYSTEM**. Se usa **GodPotato**:

![GodPotato](capturas/darktrust-22-godpotato.png)

Al ejecutarlo, obtiene el token de **SYSTEM** y lanza una shell como **`NT AUTHORITY\SYSTEM`** →
root:

![Shell como SYSTEM](capturas/darktrust-23-system-root.png)

![Máquina resuelta](capturas/darktrust-24-solved.png)

## Mitigación

- **Parchear.** Toda la máquina se cae por estar **sin actualizar**: tanto el acceso inicial
  (NemesIIS) como la escalada (TrustFall) dependen de no tener los parches al día. Un ciclo de
  actualización serio habría cerrado ambas.
- **No guardar contraseñas en `WinSCP.ini`.** WinSCP las cifra de forma **reversible**: cualquiera
  que lea el fichero las recupera. Usar autenticación por **clave** o un gestor de secretos, y no
  dejar sesiones guardadas con contraseña en el disco.
- **Separar privilegios de las cuentas de servicio.** Que `NETWORK SERVICE` conserve
  **SeImpersonatePrivilege** permite el salto a SYSTEM con GodPotato; hay que revisar qué cuentas
  tienen ese privilegio y limitarlo.
- **Exponer lo mínimo.** Que solo haya IIS y RDP está bien, pero RDP sin **NLA** (como aquí) y un
  IIS sin parchear convierten esa superficie pequeña en suficiente.

## Lo que me costó / Lo que aprendí

DarkTrust me enseñó una forma de atacar que no había practicado tanto: cuando la máquina **no te
da pistas** (ni versiones, ni rutas, ni fuzzing), la vía es **ubicarte en el tiempo** —mirar la
fecha de la máquina y buscar qué **CVE recientes** encajan con la tecnología que ves—. Es menos
"enumerar a saco" y más "razonar qué es plausible ahora mismo".

Lo demás es muy Windows y muy de gusto: una **shell limitadísima** que te obliga a **encadenar
comandos** para ver salidas, un **WinSCP.ini** con una contraseña **cifrada pero reversible** (el
recordatorio de siempre: cifrado reversible ≠ seguro), y un final de libro con **SeImpersonate →
GodPotato → SYSTEM**. Me quedo sobre todo con la idea de que a veces el obstáculo no es técnico
sino de **enfoque**: saber *qué* buscar cuando no te dan nada.
