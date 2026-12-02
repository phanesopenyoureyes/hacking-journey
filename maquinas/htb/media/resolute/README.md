---
titulo: "Resolute"
fecha: 2026-11-29
plataforma: htb
so: windows
dificultad: Media
estado: publicado
tecnicas: [enumeracion-ldap, password-spray, winrm, pstranscript, dnsadmins, dll-injection, reutilizacion-de-credenciales]
herramientas: [nmap, netexec, evil-winrm, winpeas]
htb: "https://app.hackthebox.com/machines/Resolute"
---

# Resolute

[![Icono de la máquina Resolute en Hack The Box](capturas/resolute-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Resolute)

## Resumen

Máquina **Windows** sobre **Active Directory** (`megabank.local`). Con una sesión **anónima** se
enumeran los usuarios por LDAP y se descubre una **contraseña en el campo "description"** de un
usuario. No es suya: haciendo **password spraying** con esa contraseña contra todos los usuarios,
resulta ser la de **`melanie`**, que entra por **WinRM** (flag de usuario). Con **winPEAS** aparece un
**transcript de PowerShell** con la contraseña de **`ryan`**. Y `ryan` pertenece al grupo
**DnsAdmins**, lo que permite cargar una **DLL maliciosa** en el servicio DNS (que corre como
`SYSTEM`) y, al reiniciarlo, obtener control total.

## Reconocimiento

Ping para ver el TTL (cercano a **128** → Windows):

![Ping y TTL](capturas/resolute-01-ping.png)

El escaneo de puertos muestra Kerberos, LDAP, SMB, kpasswd y WinRM → es un **controlador de dominio**:

![Puertos abiertos](capturas/resolute-02-puertos.png)

## Enumeración

SMB acepta **sesión anónima**:

![Login anónimo en SMB](capturas/resolute-03-smb-anon.png)

No se pueden listar los recursos, pero se confirma que la máquina es el DC del dominio
**`megabank.local`**:

![Dominio megabank.local](capturas/resolute-04-dominio.png)

Enumerando los usuarios del dominio, uno tiene una **contraseña en el campo `description`**:

![Contraseña en la descripción de un usuario](capturas/resolute-05-descripcion-marko.png)

## Acceso inicial — Password spraying (`melanie`)

Esa contraseña aparece en la descripción de un usuario, pero **no tiene por qué ser la suya**. Así
que preparo una lista con **todos los usuarios** y pruebo esa contraseña contra todos
(*password spraying*):

![Password spraying con la lista de usuarios](capturas/resolute-06-spray.png)

La contraseña resulta ser la de **`melanie`**:

![La contraseña es de melanie](capturas/resolute-07-melanie.png)

`melanie` entra por **WinRM**:

![WinRM como melanie](capturas/resolute-08-winrm-melanie.png)

Y la flag de usuario:

```powershell
type C:\Users\melanie\Desktop\user.txt   # [censurada]
```

![Flag de usuario](capturas/resolute-09-user-flag.png)

## Escalada 1 — Transcript de PowerShell (`ryan`)

Subo **winPEAS** y, entre sus hallazgos, aparece un **transcript de PowerShell** (un historial de
comandos ejecutados que quedó guardado):

![winPEAS encuentra un PowerShell transcript](capturas/resolute-10-winpeas-transcript.png)

En ese historial se filtró **otra contraseña**:

![Contraseña filtrada en el transcript](capturas/resolute-11-ryan-pwd.png)

Es la cuenta de **`ryan`**:

![Cuenta de ryan](capturas/resolute-12-ryan.png)

Que además deja una nota:

![Nota de ryan](capturas/resolute-13-nota.png)

## Escalada 2 — DnsAdmins → SYSTEM

Como `ryan`, un `whoami /all` muestra que pertenece al grupo **DnsAdmins**:

![ryan está en el grupo DnsAdmins](capturas/resolute-14-dnsadmins.png)

Pertenecer a **DnsAdmins** permite indicar al servicio DNS (que corre como **`SYSTEM`**) que cargue
una **DLL arbitraria** mediante `dnscmd`. El plan: generar una DLL maliciosa, decirle al DNS que la
use y **reiniciar el servicio** para que la ejecute como `SYSTEM`.

![Capacidad de dnscmd con DnsAdmins](capturas/resolute-15-dnscmd.png)

![DLL maliciosa](capturas/resolute-16-dll.png)

![Configurando dnscmd para cargar la DLL](capturas/resolute-17-dnscmd-config.png)

![Reinicio del servicio DNS](capturas/resolute-18-restart.png)

Tras reiniciar el servicio, la DLL se ejecuta como `SYSTEM` y obtenemos acceso privilegiado:

![Acceso como SYSTEM tras el reinicio](capturas/resolute-19-system.png)

Y con ello la flag de root:

```powershell
type C:\Users\Administrator\Desktop\root.txt   # [censurada]
```

![Flag de root](capturas/resolute-20-root-flag.png)

![Máquina resuelta](capturas/resolute-21-solved.png)

## Mitigación

- **Contraseñas en atributos de LDAP:** nunca poner contraseñas en el campo `description` (ni en
  ningún atributo) de los objetos del directorio: cualquier usuario autenticado —e incluso una sesión
  anónima mal configurada— puede leerlos.
- **Sesión anónima:** restringir la enumeración anónima de SMB/LDAP en el controlador de dominio.
- **Password spraying:** políticas de bloqueo de cuentas y contraseñas robustas y **no reutilizadas**
  entre usuarios; monitorizar intentos de autenticación fallidos en masa.
- **PowerShell Transcript:** los *transcripts* no deben quedar en rutas legibles por otros usuarios;
  revisar qué se registra para que no capturen credenciales en claro.
- **DnsAdmins:** es un grupo **muy sensible** (permite ejecución como `SYSTEM` vía DLL en el DNS). No
  meter cuentas de usuario en él y tratarlo como administrativo.

## Lo que me costó / Lo que aprendí

Lo que me llevo de Resolute es el detalle de la **contraseña en la descripción**: encontrarla es
fácil, pero el acierto fue **no asumir que era del usuario donde aparecía** y hacer **password
spraying** contra todos —acabó siendo de `melanie`—. Es una lección muy de AD: una credencial suelta
se prueba contra **todo el dominio**, no solo contra quien parece.

Las dos escaladas me enseñaron a **leer lo que deja el sistema**: un **transcript de PowerShell**
olvidado con la contraseña de `ryan`, y luego el grupo **DnsAdmins**, que no parece gran cosa hasta
que entiendes que te deja cargar una **DLL como SYSTEM** en el servicio DNS. Mirar siempre
`whoami /all` y preguntarse "¿qué me permite de verdad cada grupo?" fue lo que destrabó el root.
