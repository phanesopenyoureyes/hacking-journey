---
titulo: "Certified"
fecha: 2026-12-08
plataforma: htb
so: windows
dificultad: Media
estado: publicado
tecnicas: [active-directory, bloodhound, writeowner, genericwrite, kerberoasting, shadow-credentials, adcs-esc9]
herramientas: [nmap, bloodhound, bloodyAD, certipy, impacket, evil-winrm]
htb: "https://app.hackthebox.com/machines/Certified"
---

# Certified

[![Icono de la máquina Certified en Hack The Box](capturas/certified-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Certified)

## Resumen

Máquina **Windows** sobre **Active Directory** de tipo *assumed breach*: se empieza con unas
credenciales de bajo privilegio (**`judith.mader`**) y hay que **encadenar permisos mal
configurados del dominio** hasta llegar a Administrator.

La cadena es una colección de abusos de ACL muy típicos de AD:

1. `judith.mader` tiene **WriteOwner** sobre el grupo **MANAGEMENT** → con **bloodyAD** se
   hace **owner** del grupo.
2. El grupo MANAGEMENT tiene **GenericWrite** sobre **`management_svc`** → se le escribe un
   **SPN** y se hace **Kerberoasting**. El hash no se puede crackear, así que se abusa de otra
   forma: **Shadow Credentials** para obtener el **hash NT** de `management_svc`.
3. `management_svc` entra por **WinRM** → flag de usuario, y tiene **GenericAll** sobre
   **`ca_operator`**.
4. `ca_operator` puede inscribirse en una plantilla de certificado vulnerable a **ADCS ESC9**:
   se le cambia el **UPN** a `administrator`, se pide un certificado a su nombre y, al
   autenticarse con él, se obtiene el **hash NT de Administrator** → flag de root.

## Reconocimiento

La máquina es de tipo *assumed breach*: Hack The Box da unas credenciales iniciales de bajo
privilegio con las que empezar.

![Credenciales iniciales](capturas/certified-01-credenciales.png)

El TTL cercano a **128** confirma que es **Windows**:

![Ping y TTL](capturas/certified-02-ping.png)

El escaneo de puertos muestra Kerberos, LDAP, SMB, DNS y WinRM (y **no** hay puerto 80): es un
**controlador de dominio**.

![Puertos abiertos](capturas/certified-03-puertos.png)

Con un escaneo de versiones se obtiene el **nombre del dominio** (`certified.htb`):

![Nombre del dominio](capturas/certified-04-dominio.png)

## Enumeración del dominio con BloodHound

Con la cuenta inicial se recogen los datos del dominio y se cargan en **BloodHound** para
buscar rutas de ataque:

![Recolección para BloodHound](capturas/certified-05-bloodhound.png)

El primer eslabón: **`judith.mader`** tiene el permiso **WriteOwner** sobre el grupo
**MANAGEMENT**:

![judith.mader → WriteOwner sobre MANAGEMENT](capturas/certified-06-writeowner-management.png)

## De `judith.mader` a `management_svc`

Con **WriteOwner** se puede cambiar el **propietario** del grupo. Con **bloodyAD** me hago
**owner** del grupo MANAGEMENT:

![bloodyAD: hacerse owner del grupo](capturas/certified-07-bloodyad-owner.png)

Siendo owner del grupo, éste tiene **GenericWrite** sobre el usuario **`management_svc`**. Ese
permiso permite **escribirle un SPN** a la cuenta, lo que habilita un **Kerberoasting dirigido**
(*targeted Kerberoasting*): pedir su ticket de servicio y quedarse con el hash para intentar
crackearlo.

![GenericWrite sobre management_svc](capturas/certified-08-genericwrite-mgmtsvc.png)

![Escritura del SPN y solicitud del ticket](capturas/certified-09-escribir-spn.png)

![Hash Kerberos de management_svc](capturas/certified-10-hash-kerberoast.png)

### Shadow Credentials

El hash obtenido por Kerberoasting **no se puede crackear**, así que hay que abusar del
GenericWrite de otra manera. La técnica elegida es **Shadow Credentials**: cuando se tiene
control de escritura sobre una cuenta, se le puede añadir un par de claves en el atributo
`msDS-KeyCredentialLink` y, con ese certificado, autenticarse como esa cuenta vía PKINIT y
recuperar su **hash NT**. **Certipy** automatiza todo el proceso con `shadow auto`:

![Instalación de certipy-ad](capturas/certified-11-instalar-certipy.png)

![certipy shadow auto](capturas/certified-12-shadow-credentials.png)

![Hash NT de management_svc](capturas/certified-13-nthash-mgmtsvc.png)

Con ese hash, `management_svc` entra por **WinRM** (*pass-the-hash*) → flag de usuario:

```powershell
type C:\Users\management_svc\Desktop\user.txt   # [censurada]
```

![Shell por WinRM y flag de usuario](capturas/certified-14-user-flag.png)

## Escalada de privilegios — ADCS ESC9

`management_svc` tiene **GenericAll** sobre el usuario **`ca_operator`**:

![GenericAll sobre ca_operator](capturas/certified-15-genericall-caoperator.png)

Con GenericAll se puede **cambiar directamente la contraseña** de `ca_operator`:

![bloodyAD: cambio de contraseña de ca_operator](capturas/certified-16-bloodyad-pw-caoperator.png)

Ya como `ca_operator`, enumerando los **certificados** del dominio aparece una plantilla a la
que esta cuenta puede inscribirse:

![Plantilla CertifiedAuthentication](capturas/certified-17-template-esc9.png)

Esa plantilla es vulnerable a **ESC9**. El problema de ESC9 es que la plantilla **no incluye el
SID del solicitante** en el certificado emitido, sino que confía en el **UPN** (*User Principal
Name*). Si se tiene control sobre la cuenta solicitante, se puede:

1. **Cambiar el UPN** de `ca_operator` al de la víctima, `administrator`.
2. **Pedir un certificado** con esa cuenta: el certificado se emite **a nombre de
   `administrator`**.
3. **Revertir** el UPN de `ca_operator` a su valor original (para que todo cuadre).
4. **Autenticarse** con ese certificado y obtener un TGT y el **hash NT de Administrator**.

Primero se cambia el UPN de `ca_operator` a `administrator` con **certipy**:

![ESC9: UPN de ca_operator = administrator](capturas/certified-18-esc9-upn.png)

Se solicita el certificado con la plantilla vulnerable; se emite con UPN `administrator` y se
guarda el `.pfx`:

![certipy req → administrator.pfx](capturas/certified-19-certipy-req.png)

Se **revierte** el UPN de `ca_operator` y se **autentica** con el certificado, obteniendo el
**hash NT de Administrator**:

![certipy auth → hash de Administrator](capturas/certified-20-certipy-auth.png)

Con ese hash, `administrator` entra por **WinRM** (*pass-the-hash*) → se es `certified\administrator`:

![Shell por WinRM como Administrator](capturas/certified-21-winrm-administrator.png)

![Máquina resuelta](capturas/certified-22-solved.png)

## Mitigación

- **ACLs del dominio:** revisar y minimizar permisos como **WriteOwner**, **GenericWrite** y
  **GenericAll** entre usuarios y grupos. Son el combustible de casi toda la cadena; una
  auditoría periódica con BloodHound ayuda a detectarlos.
- **Cuentas de servicio y Kerberoasting:** las cuentas con SPN deben tener contraseñas largas y
  gestionadas (idealmente *gMSA*); y nadie que no lo necesite debería poder **escribir un SPN**
  a otra cuenta.
- **Shadow Credentials:** restringir quién puede modificar `msDS-KeyCredentialLink` y vigilar
  cambios en ese atributo; sin control de escritura sobre la cuenta, el ataque no es posible.
- **ADCS / ESC9:** configurar las plantillas de certificado para que incluyan el **SID** del
  solicitante (`szOID_NTDS_CA_SECURITY_EXT`) y no confíen solo en el UPN; limitar quién puede
  inscribirse y revisar las plantillas con herramientas como Certipy en modo auditoría.

## Lo que me costó / Lo que aprendí

Certified es, en el fondo, un recorrido por el catálogo de abusos de **Active Directory**:
WriteOwner → GenericWrite → Kerberoasting → Shadow Credentials → GenericAll → ADCS. Lo bonito es
que cada permiso te deja justo donde empieza el siguiente, y BloodHound te va marcando el
camino.

Lo que más me costó fue la parte final. Después del Kerberoasting me quedé atascado porque el
hash **no caía ni de broma**, y tuve que cambiar el chip: tener GenericWrite no es solo para
crackear contraseñas, también sirve para **Shadow Credentials** y sacar el hash NT directamente.
Y el broche fue **ESC9**: la primera vez que entiendes que puedes cambiarle el **UPN** a una
cuenta que controlas, pedir un certificado "a nombre de" Administrator y luego **autenticarte
como él**, se te queda cara de que ADCS da muchísimo juego. Me llevo que, en AD, cuando un
camino se cierra (un hash que no cae), casi siempre hay otro abuso del mismo permiso.
