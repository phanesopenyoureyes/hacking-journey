---
titulo: "Administrator"
fecha: 2026-12-07
plataforma: htb
so: windows
dificultad: Media
estado: publicado
tecnicas: [active-directory, bloodhound, genericall, forcechangepassword, password-safe, kerberoasting, dcsync]
herramientas: [nmap, bloodhound, bloodyAD, ftp, john, impacket, evil-winrm]
htb: "https://app.hackthebox.com/machines/Administrator"
---

# Administrator

[![Icono de la máquina Administrator en Hack The Box](capturas/administrator-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Administrator)

## Resumen

Máquina **Windows** sobre **Active Directory** de tipo *assumed breach*: se empieza con
credenciales de **`Olivia`** y se encadenan permisos del dominio hasta el DCSync final.

La cadena:

1. **`Olivia`** tiene **GenericAll** sobre **`Michael`**, y `Michael` tiene
   **ForceChangePassword** sobre **`Benjamin`** → con **bloodyAD** se van tomando las cuentas una
   a una.
2. `Benjamin` pertenece al grupo **Share Moderators**, que da acceso al **FTP** del DC. Allí hay
   un **`Backup.psafe3`** (base de datos de **Password Safe**).
3. Se **crackea** el fichero con John, se abre con la clave y dentro están las contraseñas de
   varios trabajadores. **`emily`** entra por **WinRM** → flag de usuario.
4. `emily` tiene permisos de escritura sobre **`ethan`** → **Kerberoasting dirigido** y su
   contraseña **sí** se crackea.
5. `ethan` tiene los permisos de **replicación** del dominio (**DCSync**): con
   **secretsdump** se vuelca el hash de **Administrator** → flag de root.

## Reconocimiento

La máquina es *assumed breach*: Hack The Box entrega la cuenta **`Olivia`** para empezar.

El escaneo de puertos muestra Kerberos, LDAP, SMB, DNS, WinRM y un **FTP** (puerto 21): es un
**controlador de dominio**.

![Puertos abiertos](capturas/administrator-01-puertos.png)

![Detección de versiones](capturas/administrator-02-versiones.png)

## Enumeración del dominio con BloodHound

Con la cuenta inicial se recogen los datos del dominio y se cargan en **BloodHound**:

![Recolección para BloodHound](capturas/administrator-03-bloodhound.png)

Partiendo de **`Olivia`**, ésta tiene **GenericAll** sobre **`Michael`**: control total, como si
ya tuviéramos esa cuenta.

![Olivia → GenericAll sobre Michael](capturas/administrator-04-olivia-genericall-michael.png)

Y `Michael`, a su vez, tiene **ForceChangePassword** sobre **`Benjamin`**: puede cambiarle la
contraseña.

![Michael → ForceChangePassword sobre Benjamin](capturas/administrator-05-michael-forcechange-benjamin.png)

`Benjamin` es miembro de un grupo poco habitual, **Share Moderators**:

![Benjamin, miembro de Share Moderators](capturas/administrator-06-benjamin-grupos.png)

## Tomando las cuentas: Olivia → Michael → Benjamin

El dilema es que, aunque controlemos a `Benjamin`, no está en el grupo *Remote Management*, así
que no entra por WinRM ni RDP. Pero sí nos sirve para acceder al **FTP** del DC.

Con **GenericAll**, `Olivia` cambia la contraseña de `Michael` con **bloodyAD**:

![bloodyAD: cambio de contraseña de Michael](capturas/administrator-07-bloodyad-michael.png)

Y con `Michael`, gracias a **ForceChangePassword**, se cambia la de `Benjamin`:

![bloodyAD: cambio de contraseña de Benjamin](capturas/administrator-08-bloodyad-benjamin.png)

## FTP → Password Safe → `emily`

Un **FTP en un controlador de dominio** no es nada habitual: por ahí va el camino. Con `Benjamin`
(del grupo Share Moderators) se accede:

![Acceso FTP como Benjamin](capturas/administrator-09-ftp.png)

Dentro hay un fichero **`Backup.psafe3`**, la base de datos de la aplicación **Password Safe**:

![Backup.psafe3 en el FTP](capturas/administrator-10-backup-psafe3.png)

Se extrae el hash del fichero y se **crackea** con John, obteniendo la contraseña maestra:

![Crackeo del .psafe3 con John](capturas/administrator-11-crack-psafe3.png)

Con esa clave se abre la base de datos en Password Safe:

![Base de datos abierta en Password Safe](capturas/administrator-12-passwordsafe.png)

Y dentro están las contraseñas de varios trabajadores (`alexander`, `emily`, `emma`):

![Credenciales de los trabajadores](capturas/administrator-13-credenciales-trabajadores.png)

Probando las cuentas, **`emily`** entra por **WinRM**:

![Shell por WinRM como emily](capturas/administrator-14-winrm-emily.png)

Y la flag de usuario:

```powershell
type C:\Users\emily\Desktop\user.txt   # [censurada]
```

![Flag de usuario](capturas/administrator-15-user-flag.png)

## De `emily` a `ethan` — Kerberoasting dirigido

`emily` tiene permisos de escritura sobre la cuenta **`ethan`**. Igual que en otras máquinas de
AD, eso permite un **Kerberoasting dirigido**: se le **escribe un SPN**, se pide su ticket de
servicio y se intenta crackear.

![Escritura del SPN a ethan](capturas/administrator-16-escribir-spn-ethan.png)

![Kerberoasting de ethan](capturas/administrator-17-kerberoast-ethan.png)

Esta vez la contraseña **sí** se crackea:

![Contraseña de ethan crackeada](capturas/administrator-18-crack-ethan.png)

## Escalada de privilegios — DCSync

Revisando a **`ethan`** en BloodHound, tiene sobre el dominio los permisos
**GetChanges**, **GetChangesAll** y **GetChangesInFilteredSet**:

![Permisos de replicación de ethan](capturas/administrator-19-ethan-dcsync.png)

Esos tres permisos juntos conforman el derecho de **replicación del directorio**, que es
justo lo que permite el ataque **DCSync**: pedirle al DC, haciéndose pasar por otro DC, que
**replique los secretos** del dominio (los hashes de todas las cuentas, Administrator incluido).

Con **secretsdump** (`-just-dc`) se vuelcan los hashes del NTDS:

![DCSync con secretsdump](capturas/administrator-20-secretsdump-dcsync.png)

Con el hash NT de **Administrator** se entra por **WinRM** (*pass-the-hash*) → flag de root:

```powershell
type C:\Users\Administrator\Desktop\root.txt   # [censurada]
```

![Shell como Administrator y flag de root](capturas/administrator-21-root-flag.png)

![Máquina resuelta](capturas/administrator-22-solved.png)

## Mitigación

- **ACLs del dominio:** minimizar permisos como **GenericAll** y **ForceChangePassword** entre
  usuarios. La cadena `Olivia → Michael → Benjamin` existe solo por ACLs demasiado abiertas.
- **FTP en el DC:** un controlador de dominio no debería exponer un servicio FTP, y menos con
  **copias de seguridad** accesibles. Las *backups* con credenciales deben estar fuera del
  alcance de cuentas de usuario.
- **Password Safe / gestores de contraseñas:** proteger los ficheros `.psafe3` con contraseñas
  maestras fuertes; una clave débil convierte la base de datos en un listado de credenciales.
- **Kerberoasting:** cuentas con SPN con contraseñas largas y gestionadas (*gMSA*); restringir
  quién puede escribir SPN a otras cuentas.
- **DCSync:** los permisos de replicación (**GetChanges / GetChangesAll**) deben estar limitados
  a los controladores de dominio; auditar qué cuentas los tienen asignados.

## Lo que me costó / Lo que aprendí

Administrator es una cadena de AD muy "de manual", pero precisamente por eso se disfruta: cada
paso te da la cuenta que necesitas para el siguiente. Lo que más me gustó fue encadenar
**GenericAll → ForceChangePassword** para ir saltando de `Olivia` a `Michael` a `Benjamin`, y
darme cuenta de que una cuenta puede ser útil **no por dónde entra, sino por a qué llega** (a
`Benjamin` no se conecta por WinRM, pero su grupo abre el FTP).

El giro bonito es el **`Backup.psafe3`**: encontrar un FTP raro en un DC y acabar crackeando un
gestor de contraseñas para sacar credenciales de medio dominio. Y el final, el **DCSync**, es de
esos que conviene tener clarísimos: si una cuenta tiene **GetChanges + GetChangesAll**, se acabó
la partida, porque puede pedirle al DC todos los hashes como si fuera otro controlador. Me llevo
sobre todo la idea de **leer BloodHound como un mapa** y no rendirme cuando una cuenta parece un
callejón sin salida.
