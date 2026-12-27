# Máquinas de Hack The Box

Writeups de máquinas **retiradas** de Hack The Box, organizados por dificultad:
`facil/`, `media/`, `dificil/` e `insane/`. Cada máquina es una carpeta con su
writeup (`README.md`) y sus capturas en `capturas/`.

Para añadir una: `scripts/nuevo-writeup.sh <nombre> <dificultad>`. Solo se listan
abajo las máquinas publicadas; las que están en `pendiente` o `privado` no aparecen
en esta tabla ni en el sitio, aunque su carpeta exista.

La tabla se genera sola con `python scripts/generar-indice.py`. No la edites a mano.

<!-- INDICE:INICIO -->

### Fácil

| Máquina | SO | Fecha | Técnicas |
| --- | --- | --- | --- |
| [Backdoor](facil/backdoor/) | Linux | 2026-12-27 | `enumeracion-web`, `fuzzing`, `wordpress`, `cve`, `path-traversal`, `lectura-de-ficheros`, `gdbserver`, `rce`, `suid` |
| [Sea](facil/sea/) | Linux | 2026-12-25 | `enumeracion-web`, `fuzzing`, `cve`, `xss`, `rce`, `credenciales-en-fichero`, `crackeo-de-hash`, `reutilizacion-de-credenciales`, `port-forwarding`, `inyeccion-de-comandos` |
| [Alert](facil/alert/) | Linux | 2026-12-24 | `enumeracion-web`, `fuzzing-vhost`, `xss`, `path-traversal`, `lectura-de-ficheros`, `crackeo-de-hash`, `reutilizacion-de-credenciales`, `port-forwarding`, `webshell` |
| [Headless](facil/headless/) | Linux | 2026-12-23 | `enumeracion-web`, `xss`, `robo-de-cookie`, `inyeccion-de-comandos`, `reverse-shell`, `sudo-misconfig` |
| [Soccer](facil/soccer/) | Linux | 2026-12-21 | `enumeracion-web`, `fuzzing`, `credenciales-por-defecto`, `carga-de-archivos`, `webshell`, `rce`, `fuzzing-vhost`, `inyeccion-sql`, `reutilizacion-de-credenciales`, `gtfobins` |
| [GoodGames](facil/goodgames/) | Linux | 2026-12-18 | `enumeracion-web`, `fuzzing`, `inyeccion-sql`, `crackeo-de-hash`, `reutilizacion-de-credenciales`, `ssti`, `rce`, `escape-de-contenedor` |
| [Blunder](facil/blunder/) | Linux | 2026-12-17 | `enumeracion-web`, `fuzzing`, `bludit`, `cve`, `fuerza-bruta-bypass`, `rce`, `credenciales-en-fichero`, `crackeo-de-hash`, `sudo-misconfig` |
| [BoardLight](facil/boardlight/) | Linux | 2026-12-16 | `enumeracion-web`, `fuzzing-vhost`, `dolibarr`, `cve`, `rce`, `credenciales-en-config`, `reutilizacion-de-credenciales`, `suid`, `enlightenment` |
| [Analytics](facil/analytics/) | Linux | 2026-12-15 | `enumeracion-web`, `metabase`, `cve`, `rce`, `credenciales-en-entorno`, `kernel-exploit`, `gameoverlay` |
| [Devvortex](facil/devvortex/) | Linux | 2026-12-14 | `enumeracion-web`, `fuzzing-vhost`, `joomla`, `cve`, `webshell`, `credenciales-en-bd`, `crackeo-de-hash`, `sudo-misconfig`, `apport` |
| [Secret](facil/secret/) | Linux | 2026-12-11 | `enumeracion-web`, `exposicion-git`, `falsificacion-jwt`, `inyeccion-de-comandos`, `pwnkit` |
| [Haystack](facil/haystack/) | Linux | 2026-12-09 | `elasticsearch`, `fuga-de-informacion`, `reutilizacion-de-credenciales`, `pwnkit` |
| [Bounty](facil/bounty/) | Windows | 2026-11-30 | `enumeracion-web`, `carga-de-archivos`, `web-config`, `rce`, `seimpersonate`, `juicypotato` |
| [Networked](facil/networked/) | Linux | 2026-11-25 | `enumeracion-web`, `fuzzing`, `carga-de-archivos`, `webshell`, `inyeccion-de-comandos`, `cron-abuse`, `sudo-misconfig` |
| [Connected](facil/connected/) | Linux | 2026-11-19 | `enumeracion-web`, `freepbx`, `cve`, `inyeccion-sql`, `rce`, `incron`, `suid` |
| [Mirai](facil/mirai/) | Linux | 2026-11-18 | `credenciales-por-defecto`, `fuzzing`, `pi-hole`, `sudo-misconfig`, `recuperacion-de-datos` |
| [Active](facil/active/) | Windows | 2026-11-17 | `enumeracion-smb`, `gpp-passwords`, `kerberoasting`, `crackeo-de-hash`, `active-directory` |
| [Return](facil/return/) | Windows | 2026-11-15 | `ldap-passback`, `captura-de-credenciales`, `winrm`, `server-operators`, `abuso-de-servicio` |
| [Horizontall](facil/horizontall/) | Linux | 2026-11-11 | `enumeracion-web`, `vhosts`, `strapi`, `cve`, `rce`, `pwnkit` |
| [Postman](facil/postman/) | Linux | 2026-11-08 | `redis`, `inyeccion-clave-ssh`, `crackeo-de-hash`, `webmin`, `cve` |
| [Keeper](facil/keeper/) | Linux | 2026-11-07 | `request-tracker`, `credenciales-por-defecto`, `keepass`, `cve`, `clave-ssh` |
| [Delivery](facil/delivery/) | Linux | 2026-11-06 | `osticket`, `mattermost`, `fuga-de-informacion`, `reutilizacion-de-credenciales`, `crackeo-de-hash` |
| [Broker](facil/broker/) | Linux | 2026-11-05 | `activemq`, `cve`, `rce`, `sudo-misconfig`, `gtfobins` |
| [Sau](facil/sau/) | Linux | 2026-11-04 | `ssrf`, `cve`, `inyeccion-de-comandos`, `reverse-shell`, `sudo-misconfig`, `gtfobins` |
| [Pilgrimage](facil/pilgrimage/) | Linux | 2026-11-03 | `exposicion-git`, `imagemagick`, `lectura-de-ficheros`, `cve`, `reutilizacion-de-credenciales`, `binwalk-rce` |
| [Bank](facil/bank/) | Linux | 2026-11-01 | `dns`, `vhosts`, `enumeracion-web`, `carga-de-archivos`, `suid` |
| [Antique](facil/antique/) | Linux | 2026-10-31 | `snmp`, `telnet`, `cups`, `lectura-de-ficheros`, `cve` |
| [Irked](facil/irked/) | Linux | 2026-10-30 | `enumeracion-web`, `unrealircd-backdoor`, `esteganografia`, `suid`, `path-hijacking` |
| [Buff](facil/buff/) | Windows | 2026-10-28 | `enumeracion-web`, `carga-de-archivos`, `rce`, `pivoting`, `chisel`, `buffer-overflow` |
| [ServMon](facil/servmon/) | Windows | 2026-10-27 | `ftp-anonimo`, `path-traversal`, `nvms-1000`, `reutilizacion-de-credenciales`, `nsclient-abuse` |
| [Cap](facil/cap/) | Linux | 2026-10-26 | `idor`, `analisis-de-pcap`, `reutilizacion-de-credenciales`, `linux-capabilities` |
| [Traverxec](facil/traverxec/) | Linux | 2026-10-25 | `enumeracion-web`, `rce`, `crackeo-de-hash`, `sudo-misconfig`, `gtfobins` |
| [Optimum](facil/optimum/) | Windows | 2026-10-24 | `http-file-server`, `rce`, `kernel-exploit` |
| [Devel](facil/devel/) | Windows | 2026-10-23 | `ftp-anonimo`, `carga-de-archivos`, `iis`, `kernel-exploit` |
| [Nibbles](facil/nibbles/) | Linux | 2026-10-22 | `enumeracion-web`, `fuzzing`, `carga-de-archivos`, `sudo-misconfig` |
| [Bashed](facil/bashed/) | Linux | 2026-10-21 | `enumeracion-web`, `exposicion-de-herramienta`, `sudo-misconfig`, `cron-abuse` |
| [Shocker](facil/shocker/) | Linux | 2026-10-20 | `enumeracion-web`, `fuzzing`, `shellshock`, `sudo-misconfig`, `gtfobins` |
| [Knife](facil/knife/) | Linux | 2026-10-19 | `enumeracion-web`, `php-backdoor`, `sudo-misconfig`, `gtfobins` |
| [Granny](facil/granny/) | Windows | 2026-10-18 | `iis`, `webdav`, `buffer-overflow`, `token-impersonation` |
| [Blue](facil/blue/) | Windows | 2026-10-16 | `enumeracion-smb`, `ms17-010`, `eternalblue` |
| [Legacy](facil/legacy/) | Windows | 2026-10-16 | `enumeracion-smb`, `ms08-067` |
| [Lame](facil/lame/) | Linux | 2026-10-15 | `enumeracion-smb`, `samba`, `rce` |
| [Validation](facil/validation/) | Linux | 2026-10-12 | `inyeccion-sql`, `webshell`, `reutilizacion-de-credenciales` |

### Media

| Máquina | SO | Fecha | Técnicas |
| --- | --- | --- | --- |
| [Zipping](media/zipping/) | Linux | 2026-12-22 | `enumeracion-web`, `lectura-de-ficheros`, `inyeccion-sql`, `bypass-de-filtro`, `into-outfile`, `lfi`, `rce`, `library-hijacking` |
| [Union](media/union/) | Linux | 2026-12-19 | `enumeracion-web`, `inyeccion-sql`, `lectura-de-ficheros`, `credenciales-en-fichero`, `reutilizacion-de-credenciales`, `cve`, `pkexec` |
| [DarkTrust](media/darktrust/) | Windows | 2026-12-12 | `iis`, `cve`, `credenciales-winscp`, `dll-hijacking`, `seimpersonate`, `godpotato` |
| [Certified](media/certified/) | Windows | 2026-12-08 | `active-directory`, `bloodhound`, `writeowner`, `genericwrite`, `kerberoasting`, `shadow-credentials`, `adcs-esc9` |
| [Administrator](media/administrator/) | Windows | 2026-12-07 | `active-directory`, `bloodhound`, `genericall`, `forcechangepassword`, `password-safe`, `kerberoasting`, `dcsync` |
| [StreamIO](media/streamio/) | Windows | 2026-12-05 | `inyeccion-sql`, `lfi`, `rce`, `pivoting`, `mssql`, `crackeo-de-hash`, `credenciales-firefox`, `bloodhound`, `laps`, `active-directory` |
| [Monteverde](media/monteverde/) | Windows | 2026-12-02 | `enumeracion-smb`, `rpcclient`, `credenciales-por-defecto`, `winrm`, `azure-ad-connect`, `extraccion-de-credenciales` |
| [Resolute](media/resolute/) | Windows | 2026-11-29 | `enumeracion-ldap`, `password-spray`, `winrm`, `pstranscript`, `dnsadmins`, `dll-injection`, `reutilizacion-de-credenciales` |
| [Cascade](media/cascade/) | Windows | 2026-11-23 | `enumeracion-ldap`, `cascadelegacypwd`, `tightvnc`, `reversing-dotnet`, `crackeo-de-hash`, `ad-recycle-bin`, `reutilizacion-de-credenciales` |
| [Bedside](media/bedside/) | Linux | 2026-11-22 | `enumeracion-web`, `fuzzing`, `pdfminer`, `cve`, `deserializacion-pickle`, `rce`, `docker`, `path-traversal`, `clave-ssh`, `sudo-misconfig` |
| [Solid State](media/solid-state/) | Linux | 2026-11-10 | `apache-james`, `credenciales-por-defecto`, `cve`, `rce`, `pop3`, `cron-abuse` |
| [Querier](media/querier/) | Windows | 2026-11-09 | `enumeracion-smb`, `mssql`, `fuga-de-informacion`, `crackeo-de-hash`, `evasion-av`, `gpp-passwords` |
| [Cronos](media/cronos/) | Linux | 2026-11-02 | `dns`, `vhosts`, `inyeccion-sql`, `bypass-autenticacion`, `inyeccion-de-comandos`, `cron-abuse` |

### Insane

| Máquina | SO | Fecha | Técnicas |
| --- | --- | --- | --- |
| [Reddish](insane/reddish/) | Linux | 2026-11-16 | `pivoting`, `node-red`, `chisel`, `redis`, `rsync-wildcard`, `contenedor-privilegiado` |

<!-- INDICE:FIN -->
