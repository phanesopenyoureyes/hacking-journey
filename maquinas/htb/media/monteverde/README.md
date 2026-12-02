---
titulo: "Monteverde"
fecha: 2026-12-02
plataforma: htb
so: windows
dificultad: Media
estado: publicado
tecnicas: [enumeracion-smb, rpcclient, credenciales-por-defecto, winrm, azure-ad-connect, extraccion-de-credenciales]
herramientas: [nmap, rpcclient, smbclient, evil-winrm]
htb: "https://app.hackthebox.com/machines/Monteverde"
---

# Monteverde

[![Icono de la máquina Monteverde en Hack The Box](capturas/monteverde-icono.png){ .maquina-icono }](https://app.hackthebox.com/machines/Monteverde)

## Resumen

Máquina **Windows** sobre **Active Directory**. Con una sesión que permite consultar **rpcclient** se
enumeran los **usuarios** del dominio; uno de ellos, **`SABatchJobs`**, tiene como **contraseña su
propio nombre de usuario**. Con esa cuenta se accede por SMB al recurso compartido de **`mhope`**,
donde queda un fichero con **su contraseña**. `mhope` entra por **WinRM** → flag de usuario.

Para escalar, la máquina tiene instalado **Azure AD Connect** (servicio **ADSync**): esa herramienta
guarda las credenciales de una cuenta de sincronización muy privilegiada (`MSOL_...`) **cifradas en una
base de datos SQL local**. Como la enumeración de servicios está capada, se confirma el servicio
**leyendo el Registro**, se extraen y **descifran** esas credenciales y se obtiene la cuenta de
**Administrator** → flag de root.

## Reconocimiento

Ping para ver el TTL (cercano a **128** → Windows):

![Ping y TTL](capturas/monteverde-01-ping.png)

El escaneo de puertos muestra Kerberos, LDAP, SMB, DNS y WinRM → es un **controlador de dominio**:

![Puertos abiertos](capturas/monteverde-02-puertos.png)

![Detección de versiones](capturas/monteverde-03-versiones.png)

## Enumeración

No se pueden listar los recursos compartidos de forma directa:

![No se ven las shares](capturas/monteverde-04-smb.png)

Pero con **`rpcclient`** sí se pueden enumerar los **usuarios** y **grupos** del dominio:

![Usuarios por rpcclient](capturas/monteverde-05-rpcclient-usuarios.png)

![Grupos del dominio](capturas/monteverde-06-grupos.png)

Entre ellos hay uno que llama la atención:

![Usuario interesante](capturas/monteverde-07-usuario-interesante.png)

## Acceso inicial — `SABatchJobs` → `mhope` → WinRM

El usuario **`SABatchJobs`** tiene como **contraseña su propio nombre de usuario** (un clásico de
cuentas de servicio mal configuradas):

![SABatchJobs: contraseña = usuario](capturas/monteverde-08-sabatchjobs.png)

Con esa cuenta se accede por SMB al recurso compartido de **`mhope`**:

![Recurso compartido de mhope](capturas/monteverde-09-share-mhope.png)

Y ahí dentro queda un fichero con **la contraseña de `mhope`**:

![Contraseña de mhope](capturas/monteverde-10-password-mhope.png)

Con esa contraseña, `mhope` entra por **WinRM**:

![Shell por WinRM como mhope](capturas/monteverde-11-winrm-mhope.png)

Y la flag de usuario:

```powershell
type C:\Users\mhope\Desktop\user.txt   # [censurada]
```

![Flag de usuario](capturas/monteverde-12-user-flag.png)

## Escalada de privilegios — Azure AD Connect (ADSync)

En la máquina aparece una **base de datos** local:

![Base de datos local](capturas/monteverde-13-database.png)

La máquina tiene instalado **Azure AD Connect** (antes *DirSync*), la herramienta de Microsoft que
**sincroniza el Active Directory local con Azure AD / Entra ID**. El servicio que hace esa
sincronización se llama **ADSync**.

¿Por qué interesa a un atacante? Porque Azure AD Connect **guarda las credenciales** de una cuenta de
sincronización (normalmente una cuenta con muchísimos privilegios en el dominio, tipo `MSOL_...`). Esas
credenciales están **cifradas en una base de datos SQL local**. Si se consiguen extraer y descifrar, se
obtiene una cuenta muy potente. Por eso el primer paso es **confirmar que ADSync está ahí**.

El problema es que la máquina tiene la enumeración de servicios **capada**: `Get-Service`, `tasklist`,
`sc query`, `wmic service` y `net start` dan todas **Access Denied**.

La idea clave para esquivarlo: **todo servicio de Windows está registrado en el Registro**, bajo
`HKLM:\SYSTEM\CurrentControlSet\Services\<NombreDelServicio>`. Aunque no haya permiso para preguntarle
al *Service Control Manager* (que es lo que usan `sc`, `Get-Service`, etc.), **sí se puede leer la clave
del Registro directamente** y confirmar que el servicio existe y sus propiedades (ruta del binario,
cuenta con la que corre, etc.):

![Lectura del servicio en el Registro](capturas/monteverde-14-registro.png)

![Propiedades del servicio ADSync](capturas/monteverde-15-registro2.png)

Confirmado el servicio, se **extraen las credenciales** cifradas de la base de datos local de ADSync:

![Comando para extraer la clave](capturas/monteverde-16-extraer-clave.png)

Y se **descifran**, obteniendo las credenciales de la cuenta privilegiada:

![Credenciales descifradas](capturas/monteverde-17-descifrado.png)

Con esa cuenta (Administrator) se obtiene la flag de root:

```powershell
type C:\Users\Administrator\Desktop\root.txt   # [censurada]
```

![Flag de root](capturas/monteverde-18-root-flag.png)

![Máquina resuelta](capturas/monteverde-19-solved.png)

## Mitigación

- **Contraseña = usuario / credenciales por defecto:** las cuentas de servicio (como `SABatchJobs`)
  nunca deben tener contraseñas débiles, predecibles o iguales al nombre de usuario. Aplicar
  contraseñas largas y gestionadas (idealmente *gMSA*).
- **Credenciales en recursos compartidos:** no dejar contraseñas en ficheros accesibles por SMB; revisar
  los permisos de los recursos compartidos para que una cuenta cualquiera no pueda leer datos de otros
  usuarios.
- **Azure AD Connect / ADSync:** el servidor de sincronización es, en la práctica, **Tier 0** (tan
  crítico como el propio DC). La cuenta `MSOL_...` tiene privilegios altísimos: hay que proteger el
  servidor como un controlador de dominio, limitar quién puede iniciar sesión en él y vigilar el acceso
  a la base de datos local de ADSync.
- **Defensa en profundidad:** capar `Get-Service`/`tasklist` no sirve de nada si el Registro sigue siendo
  legible; las restricciones de enumeración deben ser coherentes y no dar falsa sensación de seguridad.

## Lo que me costó / Lo que aprendí

Lo que me llevo de Monteverde es el detalle de **`SABatchJobs`**: probar la contraseña = nombre de
usuario parece una tontería, pero es justo el tipo de descuido que aparece en cuentas de servicio
reales. A partir de ahí, la cadena `SABatchJobs → share de mhope → WinRM` es muy "de AD": una credencial
floja abre la puerta y lo demás es **recoger credenciales que la gente deja tiradas** en recursos
compartidos.

La escalada me enseñó dos cosas. La primera, qué es **Azure AD Connect** y por qué es tan goloso: guarda
las credenciales de una cuenta `MSOL_` con muchísimos privilegios, cifradas en una base de datos local
que, si llegas a ella, puedes descifrar. La segunda, y la que de verdad me gustó, es el truco de leer el
**Registro** (`HKLM:\SYSTEM\CurrentControlSet\Services`) cuando `Get-Service` y compañía dan *Access
Denied*: si te capan el camino "normal", casi siempre hay otro más abajo. Capar la enumeración no es
seguridad real.
