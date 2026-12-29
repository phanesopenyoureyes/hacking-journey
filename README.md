<div align="center">

```
ph4n3s@htb:~$ cat hacking-journey
```

# `Hacking-Journey`

**Writeups de máquinas de Hack The Box** · recon ──▶ foothold ──▶ privesc ──▶ root

[![Hack The Box](https://img.shields.io/badge/Hack_The_Box-ph4n3s-9FEF00?style=for-the-badge&logo=hackthebox&logoColor=black)](https://app.hackthebox.com/users/4011018)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Francisco_Guti%C3%A9rrez-8B5CF6?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/francisco-gutierrez-garcia)
[![Sitio web](https://img.shields.io/badge/Sitio_web-phanesopenyoureyes.github.io-9FEF00?style=for-the-badge&logo=githubpages&logoColor=black)](https://phanesopenyoureyes.github.io/hacking-journey/)

<br>

[![Portada del sitio web de writeups](web/public/portada.png)](https://phanesopenyoureyes.github.io/hacking-journey/)

<sub>▲ El sitio en vivo, con buscador y las máquinas agrupadas por dificultad · **[phanesopenyoureyes.github.io/hacking-journey](https://phanesopenyoureyes.github.io/hacking-journey/)**</sub>

</div>

---

Soy **Francisco Gutiérrez García** (alias **ph4n3s**), dedicado a la **seguridad
ofensiva**. Este repositorio
documenta mi progreso resolviendo máquinas de Hack The Box: para cada una explico el *porqué*
de cada paso —no solo el comando— y cierro con una nota de mitigación que describe cómo se
habría evitado el fallo. Es a la vez mi cuaderno de aprendizaje y una muestra de cómo trabajo
y documento.

> **Estado actual:** centrado en la **OSCP** (PEN-200). Los writeups quedan como archivo de consulta.

> [!TIP]
> **¿Tienes cinco minutos?** La tabla de abajo lista las máquinas resueltas con las técnicas
> de cada una. Entra en cualquiera para ver el writeup completo, o visita el
> [sitio web](https://phanesopenyoureyes.github.io/hacking-journey/), que tiene buscador.

## Qué hay en el repositorio

| Área | Contenido |
| --- | --- |
| [`maquinas/htb/`](./maquinas/htb) | Writeups de Hack The Box, por dificultad: `facil/`, `media/`, `dificil/`, `insane/` |
| [`certificaciones/`](./certificaciones) | Certificaciones obtenidas |
| [`preparacion/`](./preparacion) | Guías de preparación de certificaciones |
| [`herramientas/`](./herramientas) | Herramientas propias |
| [`.plantillas/`](./.plantillas) | Plantillas de writeup, certificación y herramienta |
| [`scripts/`](./scripts) | Scripts para crear contenido, validar y generar el índice |
| [`web/`](./web) | El sitio web (Astro): portada, listados y aspecto |

> [!NOTE]
> ¿Quieres añadir una máquina, una certificación o una herramienta? Mira
> [**GUIA.md**](./GUIA.md): se publica solo, incluso desde la web de GitHub sin
> instalar nada.

## Competencias que se trabajan

- Enumeración de servicios y mapeo de la superficie de ataque (SMB, FTP, HTTP, WebDAV, CGI).
- Identificación de vulnerabilidades a partir de la versión del servicio y su CVE.
- Escalada en Linux: `sudo` mal configurado, cron jobs, GTFOBins.
- Escalada en Windows: *token impersonation*, exploits de kernel, Metasploit.
- Revisión de configuraciones inseguras: credenciales por defecto, servicios expuestos,
  permisos excesivos y reúso de contraseñas.
- Redacción técnica ordenada: cada writeup sigue la misma plantilla y pasa un validador.

## Máquinas resueltas

> La tabla se genera automáticamente con `python scripts/generar-indice.py`. Solo aparecen
> las máquinas publicadas; las que están en preparación no se listan.

<!-- INDICE:INICIO -->

### Fácil

| Máquina | SO | Fecha | Técnicas |
| --- | --- | --- | --- |
| [Backdoor](maquinas/htb/facil/backdoor/) | Linux | 2026-12-27 | `enumeracion-web`, `fuzzing`, `wordpress`, `cve`, `path-traversal`, `lectura-de-ficheros`, `gdbserver`, `rce`, `suid` |
| [Sea](maquinas/htb/facil/sea/) | Linux | 2026-12-25 | `enumeracion-web`, `fuzzing`, `cve`, `xss`, `rce`, `credenciales-en-fichero`, `crackeo-de-hash`, `reutilizacion-de-credenciales`, `port-forwarding`, `inyeccion-de-comandos` |
| [Alert](maquinas/htb/facil/alert/) | Linux | 2026-12-24 | `enumeracion-web`, `fuzzing-vhost`, `xss`, `path-traversal`, `lectura-de-ficheros`, `crackeo-de-hash`, `reutilizacion-de-credenciales`, `port-forwarding`, `webshell` |
| [Headless](maquinas/htb/facil/headless/) | Linux | 2026-12-23 | `enumeracion-web`, `xss`, `robo-de-cookie`, `inyeccion-de-comandos`, `reverse-shell`, `sudo-misconfig` |
| [Soccer](maquinas/htb/facil/soccer/) | Linux | 2026-12-21 | `enumeracion-web`, `fuzzing`, `credenciales-por-defecto`, `carga-de-archivos`, `webshell`, `rce`, `fuzzing-vhost`, `inyeccion-sql`, `reutilizacion-de-credenciales`, `gtfobins` |
| [GoodGames](maquinas/htb/facil/goodgames/) | Linux | 2026-12-18 | `enumeracion-web`, `fuzzing`, `inyeccion-sql`, `crackeo-de-hash`, `reutilizacion-de-credenciales`, `ssti`, `rce`, `escape-de-contenedor` |
| [Blunder](maquinas/htb/facil/blunder/) | Linux | 2026-12-17 | `enumeracion-web`, `fuzzing`, `bludit`, `cve`, `fuerza-bruta-bypass`, `rce`, `credenciales-en-fichero`, `crackeo-de-hash`, `sudo-misconfig` |
| [BoardLight](maquinas/htb/facil/boardlight/) | Linux | 2026-12-16 | `enumeracion-web`, `fuzzing-vhost`, `dolibarr`, `cve`, `rce`, `credenciales-en-config`, `reutilizacion-de-credenciales`, `suid`, `enlightenment` |
| [Analytics](maquinas/htb/facil/analytics/) | Linux | 2026-12-15 | `enumeracion-web`, `metabase`, `cve`, `rce`, `credenciales-en-entorno`, `kernel-exploit`, `gameoverlay` |
| [Devvortex](maquinas/htb/facil/devvortex/) | Linux | 2026-12-14 | `enumeracion-web`, `fuzzing-vhost`, `joomla`, `cve`, `webshell`, `credenciales-en-bd`, `crackeo-de-hash`, `sudo-misconfig`, `apport` |
| [Secret](maquinas/htb/facil/secret/) | Linux | 2026-12-11 | `enumeracion-web`, `exposicion-git`, `falsificacion-jwt`, `inyeccion-de-comandos`, `pwnkit` |
| [Haystack](maquinas/htb/facil/haystack/) | Linux | 2026-12-09 | `elasticsearch`, `fuga-de-informacion`, `reutilizacion-de-credenciales`, `pwnkit` |
| [Bounty](maquinas/htb/facil/bounty/) | Windows | 2026-11-30 | `enumeracion-web`, `carga-de-archivos`, `web-config`, `rce`, `seimpersonate`, `juicypotato` |
| [Networked](maquinas/htb/facil/networked/) | Linux | 2026-11-25 | `enumeracion-web`, `fuzzing`, `carga-de-archivos`, `webshell`, `inyeccion-de-comandos`, `cron-abuse`, `sudo-misconfig` |
| [Connected](maquinas/htb/facil/connected/) | Linux | 2026-11-19 | `enumeracion-web`, `freepbx`, `cve`, `inyeccion-sql`, `rce`, `incron`, `suid` |
| [Mirai](maquinas/htb/facil/mirai/) | Linux | 2026-11-18 | `credenciales-por-defecto`, `fuzzing`, `pi-hole`, `sudo-misconfig`, `recuperacion-de-datos` |
| [Active](maquinas/htb/facil/active/) | Windows | 2026-11-17 | `enumeracion-smb`, `gpp-passwords`, `kerberoasting`, `crackeo-de-hash`, `active-directory` |
| [Return](maquinas/htb/facil/return/) | Windows | 2026-11-15 | `ldap-passback`, `captura-de-credenciales`, `winrm`, `server-operators`, `abuso-de-servicio` |
| [Horizontall](maquinas/htb/facil/horizontall/) | Linux | 2026-11-11 | `enumeracion-web`, `vhosts`, `strapi`, `cve`, `rce`, `pwnkit` |
| [Postman](maquinas/htb/facil/postman/) | Linux | 2026-11-08 | `redis`, `inyeccion-clave-ssh`, `crackeo-de-hash`, `webmin`, `cve` |
| [Keeper](maquinas/htb/facil/keeper/) | Linux | 2026-11-07 | `request-tracker`, `credenciales-por-defecto`, `keepass`, `cve`, `clave-ssh` |
| [Delivery](maquinas/htb/facil/delivery/) | Linux | 2026-11-06 | `osticket`, `mattermost`, `fuga-de-informacion`, `reutilizacion-de-credenciales`, `crackeo-de-hash` |
| [Broker](maquinas/htb/facil/broker/) | Linux | 2026-11-05 | `activemq`, `cve`, `rce`, `sudo-misconfig`, `gtfobins` |
| [Sau](maquinas/htb/facil/sau/) | Linux | 2026-11-04 | `ssrf`, `cve`, `inyeccion-de-comandos`, `reverse-shell`, `sudo-misconfig`, `gtfobins` |
| [Pilgrimage](maquinas/htb/facil/pilgrimage/) | Linux | 2026-11-03 | `exposicion-git`, `imagemagick`, `lectura-de-ficheros`, `cve`, `reutilizacion-de-credenciales`, `binwalk-rce` |
| [Bank](maquinas/htb/facil/bank/) | Linux | 2026-11-01 | `dns`, `vhosts`, `enumeracion-web`, `carga-de-archivos`, `suid` |
| [Antique](maquinas/htb/facil/antique/) | Linux | 2026-10-31 | `snmp`, `telnet`, `cups`, `lectura-de-ficheros`, `cve` |
| [Irked](maquinas/htb/facil/irked/) | Linux | 2026-10-30 | `enumeracion-web`, `unrealircd-backdoor`, `esteganografia`, `suid`, `path-hijacking` |
| [Buff](maquinas/htb/facil/buff/) | Windows | 2026-10-28 | `enumeracion-web`, `carga-de-archivos`, `rce`, `pivoting`, `chisel`, `buffer-overflow` |
| [ServMon](maquinas/htb/facil/servmon/) | Windows | 2026-10-27 | `ftp-anonimo`, `path-traversal`, `nvms-1000`, `reutilizacion-de-credenciales`, `nsclient-abuse` |
| [Cap](maquinas/htb/facil/cap/) | Linux | 2026-10-26 | `idor`, `analisis-de-pcap`, `reutilizacion-de-credenciales`, `linux-capabilities` |
| [Traverxec](maquinas/htb/facil/traverxec/) | Linux | 2026-10-25 | `enumeracion-web`, `rce`, `crackeo-de-hash`, `sudo-misconfig`, `gtfobins` |
| [Optimum](maquinas/htb/facil/optimum/) | Windows | 2026-10-24 | `http-file-server`, `rce`, `kernel-exploit` |
| [Devel](maquinas/htb/facil/devel/) | Windows | 2026-10-23 | `ftp-anonimo`, `carga-de-archivos`, `iis`, `kernel-exploit` |
| [Nibbles](maquinas/htb/facil/nibbles/) | Linux | 2026-10-22 | `enumeracion-web`, `fuzzing`, `carga-de-archivos`, `sudo-misconfig` |
| [Bashed](maquinas/htb/facil/bashed/) | Linux | 2026-10-21 | `enumeracion-web`, `exposicion-de-herramienta`, `sudo-misconfig`, `cron-abuse` |
| [Shocker](maquinas/htb/facil/shocker/) | Linux | 2026-10-20 | `enumeracion-web`, `fuzzing`, `shellshock`, `sudo-misconfig`, `gtfobins` |
| [Knife](maquinas/htb/facil/knife/) | Linux | 2026-10-19 | `enumeracion-web`, `php-backdoor`, `sudo-misconfig`, `gtfobins` |
| [Granny](maquinas/htb/facil/granny/) | Windows | 2026-10-18 | `iis`, `webdav`, `buffer-overflow`, `token-impersonation` |
| [Blue](maquinas/htb/facil/blue/) | Windows | 2026-10-16 | `enumeracion-smb`, `ms17-010`, `eternalblue` |
| [Legacy](maquinas/htb/facil/legacy/) | Windows | 2026-10-16 | `enumeracion-smb`, `ms08-067` |
| [Lame](maquinas/htb/facil/lame/) | Linux | 2026-10-15 | `enumeracion-smb`, `samba`, `rce` |
| [Validation](maquinas/htb/facil/validation/) | Linux | 2026-10-12 | `inyeccion-sql`, `webshell`, `reutilizacion-de-credenciales` |

### Media

| Máquina | SO | Fecha | Técnicas |
| --- | --- | --- | --- |
| [Zipping](maquinas/htb/media/zipping/) | Linux | 2026-12-22 | `enumeracion-web`, `lectura-de-ficheros`, `inyeccion-sql`, `bypass-de-filtro`, `into-outfile`, `lfi`, `rce`, `library-hijacking` |
| [Union](maquinas/htb/media/union/) | Linux | 2026-12-19 | `enumeracion-web`, `inyeccion-sql`, `lectura-de-ficheros`, `credenciales-en-fichero`, `reutilizacion-de-credenciales`, `cve`, `pkexec` |
| [DarkTrust](maquinas/htb/media/darktrust/) | Windows | 2026-12-12 | `iis`, `cve`, `credenciales-winscp`, `dll-hijacking`, `seimpersonate`, `godpotato` |
| [Certified](maquinas/htb/media/certified/) | Windows | 2026-12-08 | `active-directory`, `bloodhound`, `writeowner`, `genericwrite`, `kerberoasting`, `shadow-credentials`, `adcs-esc9` |
| [Administrator](maquinas/htb/media/administrator/) | Windows | 2026-12-07 | `active-directory`, `bloodhound`, `genericall`, `forcechangepassword`, `password-safe`, `kerberoasting`, `dcsync` |
| [StreamIO](maquinas/htb/media/streamio/) | Windows | 2026-12-05 | `inyeccion-sql`, `lfi`, `rce`, `pivoting`, `mssql`, `crackeo-de-hash`, `credenciales-firefox`, `bloodhound`, `laps`, `active-directory` |
| [Monteverde](maquinas/htb/media/monteverde/) | Windows | 2026-12-02 | `enumeracion-smb`, `rpcclient`, `credenciales-por-defecto`, `winrm`, `azure-ad-connect`, `extraccion-de-credenciales` |
| [Resolute](maquinas/htb/media/resolute/) | Windows | 2026-11-29 | `enumeracion-ldap`, `password-spray`, `winrm`, `pstranscript`, `dnsadmins`, `dll-injection`, `reutilizacion-de-credenciales` |
| [Cascade](maquinas/htb/media/cascade/) | Windows | 2026-11-23 | `enumeracion-ldap`, `cascadelegacypwd`, `tightvnc`, `reversing-dotnet`, `crackeo-de-hash`, `ad-recycle-bin`, `reutilizacion-de-credenciales` |
| [Bedside](maquinas/htb/media/bedside/) | Linux | 2026-11-22 | `enumeracion-web`, `fuzzing`, `pdfminer`, `cve`, `deserializacion-pickle`, `rce`, `docker`, `path-traversal`, `clave-ssh`, `sudo-misconfig` |
| [Solid State](maquinas/htb/media/solid-state/) | Linux | 2026-11-10 | `apache-james`, `credenciales-por-defecto`, `cve`, `rce`, `pop3`, `cron-abuse` |
| [Querier](maquinas/htb/media/querier/) | Windows | 2026-11-09 | `enumeracion-smb`, `mssql`, `fuga-de-informacion`, `crackeo-de-hash`, `evasion-av`, `gpp-passwords` |
| [Cronos](maquinas/htb/media/cronos/) | Linux | 2026-11-02 | `dns`, `vhosts`, `inyeccion-sql`, `bypass-autenticacion`, `inyeccion-de-comandos`, `cron-abuse` |

### Insane

| Máquina | SO | Fecha | Técnicas |
| --- | --- | --- | --- |
| [Reddish](maquinas/htb/insane/reddish/) | Linux | 2026-11-16 | `pivoting`, `node-red`, `chisel`, `redis`, `rsync-wildcard`, `contenedor-privilegiado` |

<!-- INDICE:FIN -->

## Metodología

```mermaid
flowchart LR
    A(Reconocimiento) --> B(Enumeración)
    B --> C(Explotación)
    C --> D(Acceso inicial)
    D --> E(Escalada)
    E --> F(Mitigación)
    style F fill:#9FEF00,stroke:#9FEF00,color:#000
```

Cada writeup sigue ese recorrido y se cierra con una nota de mitigación.

## Aviso legal

> [!WARNING]
> Todo el contenido tiene **fines exclusivamente educativos**.
>
> - Solo se publican writeups de máquinas **retiradas** de Hack The Box, conforme a sus normas.
> - Las técnicas se aplican únicamente en **entornos de laboratorio autorizados**.
> - El autor no se responsabiliza del uso indebido de esta información. Atacar sistemas sin
>   autorización es ilegal.

## Licencias

- Los **writeups y textos** se publican bajo [CC BY 4.0](./LICENSE-writeups).
- El **código** (`scripts/`) se publica bajo [Apache 2.0](./LICENSE-code).

---

<div align="center">

**Francisco Gutiérrez García** · [Hack The Box](https://app.hackthebox.com/users/4011018) · [LinkedIn](https://www.linkedin.com/in/francisco-gutierrez-garcia)

</div>
