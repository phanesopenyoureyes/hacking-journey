// Paso post-build. Trabaja sobre el HTML ya generado en ../site, así que no
// cambia el procesador de Markdown ni toca los README originales del repo.
// Hace tres cosas, todas deterministas e idempotentes:
//   E2  — marca las imágenes como lazy + async (la primera de cada página, eager).
//   B13 — marca el código (<pre>/<code>) con translate="no" (no se traduce).
//   B17 — genera un WebP de cada captura de los writeups y apunta el HTML a él,
//         añadiendo width/height para que no haya saltos de maquetación. Los PNG
//         originales del repo no se tocan; el WebP se crea solo en ../site.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const RAIZ = new URL('../../site', import.meta.url).pathname;
const BASE = '/hacking-journey';

function* htmls(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    const s = statSync(p);
    if (s.isDirectory()) yield* htmls(p);
    else if (e.endsWith('.html')) yield p;
  }
}

// Convierte una captura de contenido a WebP (si no existe ya) y devuelve su ruta
// relativa y sus dimensiones. Calidad alta y SIN reescalar, para que el texto de
// terminal se lea igual de bien en el visor ampliado. Cachea por ruta.
const cacheWebp = new Map();
async function aWebp(relPng) {
  if (cacheWebp.has(relPng)) return cacheWebp.get(relPng);
  const absPng = join(RAIZ, relPng);
  if (!existsSync(absPng)) { cacheWebp.set(relPng, null); return null; }
  const relWebp = relPng.replace(/\.(png|jpe?g)$/i, '.webp');
  const absWebp = join(RAIZ, relWebp);
  const meta = await sharp(absPng).metadata();
  if (!existsSync(absWebp)) {
    await sharp(absPng).webp({ quality: 82, effort: 5 }).toFile(absWebp);
  }
  const r = { relWebp, width: meta.width || 0, height: meta.height || 0 };
  cacheWebp.set(relPng, r);
  return r;
}

// ¿Es una captura de writeup/contenido convertible? (no los iconos de cabecera)
function esCaptura(src) {
  return /\/w\/[^"]*\/capturas\/[^"]*\.(png|jpe?g)$/i.test(src) && !/-icono\.(png|jpe?g)$/i.test(src);
}

let tocados = 0;
let imagenes = 0;
let webps = 0;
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
  // B17: capturas de contenido -> WebP + width/height. Se procesan una a una
  // porque la conversión es asíncrona (no se puede dentro de String.replace).
  const tags = [...nuevo.matchAll(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi)];
  for (const m of tags) {
    const tag = m[0];
    const src = m[1];
    if (/\bdata-mini\b/.test(tag)) continue; // miniaturas de la portada: tienen su propio paso
    if (!esCaptura(src)) continue;
    const relPng = src.replace(new RegExp('^' + BASE + '/'), '');
    const info = await aWebp(relPng);
    if (!info) continue;
    let t = tag.replace(src, `${BASE}/${info.relWebp}`);
    if (info.width && info.height && !/\bwidth\s*=/.test(t)) {
      t = t.replace(/<img\b/i, `<img width="${info.width}" height="${info.height}"`);
    }
    if (t !== tag) { nuevo = nuevo.replace(tag, t); cambiado = true; webps++; }
  }
  if (cambiado) { writeFileSync(fichero, nuevo); tocados++; }
}
console.log(`Optimización HTML: ${imagenes} imágenes marcadas, ${webps} capturas a WebP, en ${tocados} páginas.`);

// Capturas de la portada (data-mini): copia webp a 1200 px. Las originales
// siguen intactas en su writeup.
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
