// Helpers y etiquetas compartidas por páginas y componentes.

export const BASE = '/hacking-journey';

// Datos personales y de contacto (fuente única: los usan hero, cabecera,
// pie, "Sobre mí", los CTA de los writeups y el JSON-LD).
export const PERFIL = {
  nombre: 'Francisco Gutiérrez García',
  alias: 'ph4n3s',
  rol: 'Seguridad ofensiva',
  subtitulo: 'Seguridad ofensiva · alias ph4n3s en Hack The Box',
  idioma: 'C1 inglés · Cambridge',
};

export const CONTACTO = {
  linkedin: 'https://www.linkedin.com/in/francisco-gutierrez-garcia',
  github: 'https://github.com/phanesopenyoureyes',
  htb: 'https://app.hackthebox.com/users/4011018',
  email: 'francisco.gutierrez.garcia@protonmail.com',
  repo: 'https://github.com/phanesopenyoureyes/hacking-journey',
};

// Certificación en preparación (portada y Certificaciones). No tiene página
// propia: enlaza a la oficial. Al obtenerla, crear su ficha y quitarla de aquí.
export const EN_PREPARACION = {
  titulo: 'OSCP — OffSec Certified Professional',
  entidad: 'OffSec · curso PEN-200',
  enlace: 'https://www.offsec.com/courses/pen-200/',
};

// Sigla corta de una certificación a partir de su título ("eJPT — ..." -> "eJPT").
export function siglaCert(titulo) {
  return String(titulo || '').split('—')[0].trim();
}

export const TEC_LABEL = {
  "enumeracion-web": "Enumeración web", "enumeracion-smb": "Enumeración SMB",
  "reutilizacion-de-credenciales": "Reutilización de credenciales",
  "credenciales-por-defecto": "Credenciales por defecto",
  "inyeccion-sql": "Inyección SQL", "inyeccion-de-comandos": "Inyección de comandos",
  "inyeccion-clave-ssh": "Inyección de clave SSH",
  "clave-ssh": "Clave SSH", "crackeo-de-hash": "Crackeo de hash",
  "fuga-de-informacion": "Fuga de información", "lectura-de-ficheros": "Lectura de ficheros",
  "carga-de-archivos": "Carga de archivos",
  "exposicion-git": "Exposición de .git", "exposicion-de-herramienta": "Exposición de herramienta",
  "sudo-misconfig": "sudo mal configurado", "cron-abuse": "Abuso de cron",
  "path-hijacking": "Path hijacking", "token-impersonation": "Token impersonation",
  "kernel-exploit": "Exploit de kernel", "buffer-overflow": "Buffer overflow",
  "reverse-shell": "Reverse shell",
  "bypass-autenticacion": "Bypass de autenticación", "php-backdoor": "Backdoor PHP",
  "unrealircd-backdoor": "Backdoor UnrealIRCd", "binwalk-rce": "RCE en binwalk",
  "nsclient-abuse": "Abuso de NSClient++", "ftp-anonimo": "FTP anónimo",
  "esteganografia": "Esteganografía", "http-file-server": "HTTP File Server",
  "request-tracker": "Request Tracker", "nvms-1000": "NVMS-1000",
  "cve": "CVE", "rce": "RCE", "ssrf": "SSRF", "dns": "DNS", "iis": "IIS", "snmp": "SNMP",
  "suid": "SUID", "cups": "CUPS", "smb": "SMB", "ssh": "SSH", "ftp": "FTP", "webdav": "WebDAV",
  "redis": "Redis", "webmin": "Webmin", "keepass": "KeePass", "activemq": "ActiveMQ",
  "osticket": "osTicket", "mattermost": "Mattermost", "imagemagick": "ImageMagick",
  "gtfobins": "GTFOBins", "vhosts": "vhosts", "telnet": "Telnet", "chisel": "Chisel",
  "pivoting": "Pivoting", "fuzzing": "Fuzzing", "samba": "Samba", "webshell": "Webshell",
  "shellshock": "Shellshock", "eternalblue": "EternalBlue", "ms17-010": "MS17-010",
  "ms08-067": "MS08-067", "irked": "Irked",
  "mssql": "MSSQL", "evasion-av": "Evasión de AV", "gpp-passwords": "Contraseñas en GPP",
  "apache-james": "Apache James", "pop3": "POP3",
  "strapi": "Strapi", "pwnkit": "PwnKit",
  "lpd": "LPD (RFC 1179)", "path-traversal": "Path traversal",
  "jetdirect-pjl": "HP JetDirect/PJL", "scm-rights": "Fuga de descriptor (SCM_RIGHTS)",
  "ldap-passback": "LDAP passback", "captura-de-credenciales": "Captura de credenciales",
  "winrm": "WinRM", "server-operators": "Server Operators",
  "abuso-de-servicio": "Abuso de servicio (binpath)",
  "node-red": "Node-RED", "rsync-wildcard": "Rsync wildcard injection",
  "contenedor-privilegiado": "Contenedor privilegiado",
  "kerberoasting": "Kerberoasting", "active-directory": "Active Directory",
  "pi-hole": "Pi-hole", "recuperacion-de-datos": "Recuperación de datos",
  "enumeracion-ldap": "Enumeración LDAP", "cascadelegacypwd": "cascadeLegacyPwd",
  "tightvnc": "TightVNC", "reversing-dotnet": "Reversing .NET",
  "ad-recycle-bin": "AD Recycle Bin",
  "password-spray": "Password spraying", "pstranscript": "PowerShell Transcript",
  "dnsadmins": "DnsAdmins", "dll-injection": "Inyección de DLL",
  "web-config": "web.config", "seimpersonate": "SeImpersonate", "juicypotato": "JuicyPotato",
  "rpcclient": "rpcclient", "azure-ad-connect": "Azure AD Connect",
  "extraccion-de-credenciales": "Extracción de credenciales",
  "lfi": "LFI", "credenciales-firefox": "Credenciales de Firefox",
  "bloodhound": "BloodHound", "laps": "LAPS",
  "pdfminer": "pdfminer.six", "deserializacion-pickle": "Deserialización (pickle)",
  "docker": "Docker",
  "writeowner": "WriteOwner", "genericwrite": "GenericWrite",
  "genericall": "GenericAll", "forcechangepassword": "ForceChangePassword",
  "shadow-credentials": "Shadow Credentials", "adcs-esc9": "ADCS ESC9",
  "password-safe": "Password Safe", "dcsync": "DCSync",
  "elasticsearch": "Elasticsearch", "falsificacion-jwt": "Falsificación de JWT",
  "credenciales-winscp": "Credenciales de WinSCP", "dll-hijacking": "Secuestro de DLL",
  "godpotato": "GodPotato",
  "fuzzing-vhost": "Fuzzing de subdominios", "joomla": "Joomla",
  "credenciales-en-bd": "Credenciales en base de datos", "apport": "Apport (CVE-2023-1326)",
  "freepbx": "FreePBX", "incron": "incron",
  "metabase": "Metabase", "gameoverlay": "GameOver(lay)",
  "credenciales-en-entorno": "Credenciales en variables de entorno",
  "dolibarr": "Dolibarr", "enlightenment": "Enlightenment",
  "credenciales-en-config": "Credenciales en configuración",
  "idor": "IDOR", "xss": "XSS", "port-forwarding": "Port forwarding", "wordpress": "WordPress", "gdbserver": "gdbserver", "analisis-de-pcap": "Análisis de PCAP",
  "linux-capabilities": "Linux capabilities",
  // Temas de certificaciones, herramientas y preparación (evitan "Enumeracion", "Htb"...).
  "enumeracion": "Enumeración", "organizacion": "Organización", "htb": "HTB",
  "pentesting": "Pentesting", "redes": "Redes", "web": "Web",
  "ingles": "Inglés", "idiomas": "Idiomas", "informe": "Informe", "bash": "Bash",
};

// Minutos de lectura de un texto en Markdown (200 palabras por minuto).
export function minutos(md) {
  const n = String(md || '').replace(/```[\s\S]*?```/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(n / 200));
}

export const DIFICULTADES = ['facil', 'media', 'dificil', 'insane'];
export const DIF_LABEL = { facil: 'Fácil', media: 'Media', dificil: 'Difícil', insane: 'Insane' };
export const SO_LABEL = { linux: 'Linux', windows: 'Windows', otro: 'Otro', bsd: 'BSD' };

export function etiquetaTecnica(slug) {
  if (TEC_LABEL[slug]) return TEC_LABEL[slug];
  return String(slug || '').replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

// Clase y atributo para que Google Translate no toque una etiqueta. Las de la
// lista de arriba van siempre a mano: si están en español, su inglés se pone en
// FIJOS (public/js/lang.js). Las que no estén en la lista las traduce Google.
export const fija = (slug) => (TEC_LABEL[slug] ? { class: 'notranslate', translate: 'no' } : {});

export function labelDif(d) { return DIF_LABEL[d] || d; }
export function labelSo(s) { return SO_LABEL[s] || (s ? s[0].toUpperCase() + s.slice(1) : 'Otro'); }

export function anio(fecha) {
  const s = typeof fecha === 'string' ? fecha : (fecha ? new Date(fecha).toISOString() : '');
  return s.slice(0, 4);
}

export function fechaLegible(fecha) {
  const s = typeof fecha === 'string' ? fecha : (fecha ? new Date(fecha).toISOString().slice(0, 10) : '');
  const [a, m, d] = s.split('-');
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  if (!a) return '';
  if (!m) return a;
  return `${d ? d + ' ' : ''}${meses[parseInt(m, 10) - 1] || ''} ${a}`;
}
