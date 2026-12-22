// Paso post-build (E2): marca las imágenes de los writeups como lazy + async
// para que no bloqueen el primer pintado. Trabaja sobre el HTML ya generado en
// ../site, así que no cambia el procesador de Markdown ni toca el contenido de
// los writeups. La primera imagen de cada página se deja en "eager" (suele ser
// la más visible). Determinista e idempotente.
import { readFileSync, writeFileSync } from 'node:fs';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const RAIZ = new URL('../../site', import.meta.url).pathname;

function* htmls(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    const s = statSync(p);
    if (s.isDirectory()) yield* htmls(p);
    else if (e.endsWith('.html')) yield p;
  }
}

let tocados = 0;
let imagenes = 0;
for (const fichero of htmls(RAIZ)) {
  const html = readFileSync(fichero, 'utf8');
  let primera = true;
  let cambiado = false;
  let nuevo = html.replace(/<img\b([^>]*)>/gi, (etiqueta, attrs) => {
    // No tocar imágenes que ya declaran loading (iconos de tarjeta, etc.).
    if (/\bloading\s*=/.test(attrs)) { primera = false; return etiqueta; }
    imagenes++;
    cambiado = true;
    const loading = primera ? 'eager' : 'lazy';
    primera = false;
    const decoding = /\bdecoding\s*=/.test(attrs) ? '' : ' decoding="async"';
    return `<img${attrs} loading="${loading}"${decoding}>`;
  });
  // B13: el código de los writeups (bloques <pre> de Shiki y <code> en línea) no
  // debe traducirse con el widget de Google Translate. Se marca translate="no".
  nuevo = nuevo.replace(/<(pre|code)\b((?:[^>]*))>/gi, (etiqueta, tag, attrs) => {
    if (/\btranslate\s*=/.test(attrs)) return etiqueta;
    cambiado = true;
    return `<${tag}${attrs} translate="no">`;
  });
  if (cambiado) { writeFileSync(fichero, nuevo); tocados++; }
}
console.log(`Optimización HTML: ${imagenes} imágenes marcadas en ${tocados} páginas.`);

// Capturas de la portada (data-mini): copia webp a 1200 px. Las originales
// siguen intactas en su writeup.
const { default: sharp } = await import('sharp');
const { mkdirSync } = await import('node:fs');
const inicio = join(RAIZ, 'index.html');
let portada = readFileSync(inicio, 'utf8');
mkdirSync(join(RAIZ, 'mini'), { recursive: true });
for (const [, src] of portada.matchAll(/<img src="([^"]+)"[^>]*\bdata-mini\b/g)) {
  const rel = src.replace(/^\/hacking-journey\//, '');
  const mini = `mini/${rel.split('/').pop().replace(/\.\w+$/, '')}.webp`;
  await sharp(join(RAIZ, rel)).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toFile(join(RAIZ, mini));
  portada = portada.replace(src, `/hacking-journey/${mini}`);
}
writeFileSync(inicio, portada);
