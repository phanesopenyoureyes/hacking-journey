// Textos de presentación de la portada, en los dos idiomas. Es el único sitio que
// hay que tocar. {total} es el número de writeups publicados: sale del mismo
// dato que el contador de perfil.sh.
export const PRESENTACION = {
  principal: {
    es: 'Estudiante de ASIR enfocado en pentesting. Busco prácticas en ciberseguridad.',
    en: 'Sysadmin student focused on pentesting. Looking for a cybersecurity internship.',
  },
  secundario: {
    es: '{total} writeups de Hack The Box en español, del primer escaneo a root.',
    en: '{total} Hack The Box writeups in Spanish, from first scan to root.',
  },
};

// Buscadores y tarjeta al compartir. Solo en español: los dos idiomas comparten URL.
export const SEO = {
  titulo: 'Francisco Gutiérrez · Pentesting y writeups de HTB',
  descripcion: 'Estudiante de ASIR enfocado en pentesting. {total} writeups de Hack The Box en español, del primer escaneo a root.',
};
