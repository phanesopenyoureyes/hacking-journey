// Comprueba que ninguna página del sitio construido se corte horizontalmente
// (scrollWidth > clientWidth) a los anchos de móvil, tablet y portátil.
// Se ejecuta DESPUÉS de `npm run build` (necesita el sitio en ../site).
// Uso: node scripts/comprobar-overflow.mjs   (desde la carpeta web/)
import { chromium } from 'playwright';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { execSync } from 'node:child_process';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'site');
const BASE = '/hacking-journey';
const PORT = 8099;
const ANCHOS = [375, 768, 1366]; // móvil, tablet, portátil
const TIPOS = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.xml': 'application/xml', '.ico': 'image/x-icon', '.json': 'application/json',
  '.woff2': 'font/woff2', '.txt': 'text/plain',
};

if (!existsSync(SITE)) {
  console.error(`No existe ${SITE}. Ejecuta "npm run build" antes.`);
  process.exit(2);
}

const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.startsWith(BASE)) p = p.slice(BASE.length);
    let fp = path.join(SITE, p);
    if (existsSync(fp) && statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    if (!existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(fp)] || 'application/octet-stream' });
    res.end(await readFile(fp));
  } catch (e) { res.writeHead(500); res.end(String(e)); }
});
await new Promise((r) => server.listen(PORT, r));

const htmls = execSync(`find ${SITE} -name '*.html'`).toString().trim().split('\n').filter(Boolean);
const urls = htmls.map((f) => BASE + '/' + path.relative(SITE, f).replace(/index\.html$/, '').replace(/\\/g, '/'));

const browser = await chromium.launch();
const problemas = [];
for (const ancho of ANCHOS) {
  const ctx = await browser.newContext({ viewport: { width: ancho, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  for (const u of urls) {
    await page.goto(`http://localhost:${PORT}${u}`, { waitUntil: 'load' }).catch(() => {});
    const m = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    if (m.sw - m.cw > 1) problemas.push({ ancho, u, sobra: m.sw - m.cw });
  }
  await ctx.close();
}
await browser.close();
server.close();

console.log(`Comprobadas ${urls.length} páginas × ${ANCHOS.join('/')} px = ${urls.length * ANCHOS.length} comprobaciones.`);
if (problemas.length === 0) {
  console.log('OK: ninguna página se corta horizontalmente.');
  process.exit(0);
} else {
  console.error(`RECORTES DETECTADOS: ${problemas.length}`);
  for (const p of problemas) console.error(`  [${p.ancho}px] sobra ${p.sobra}px  ${p.u}`);
  process.exit(1);
}
