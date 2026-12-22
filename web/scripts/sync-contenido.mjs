#!/usr/bin/env node
// Sincroniza los writeups del repo (fuente de verdad) hacia el sitio Astro.
// Reemplaza a scripts/generar-sitio.py: lee los README.md con front-matter,
// filtra por estado=publicado, normaliza la sintaxis de MkDocs, copia las
// capturas a public/ y escribe markdown limpio en src/content/.
//
// El flujo de autoría NO cambia: se siguen editando los README.md de siempre.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(__dirname, "..");
const REPO = path.resolve(WEB, "..");
const CONTENT = path.join(WEB, "src", "content");
const PUBLIC_W = path.join(WEB, "public", "w");
const BASE = "/hacking-journey";

// Colecciones: carpeta de origen -> nombre de colección Astro
const COLECCIONES = [
  { dir: "maquinas/htb", col: "maquinas", maquinas: true },
  { dir: "certificaciones", col: "certificaciones" },
  { dir: "herramientas", col: "herramientas" },
  { dir: "preparacion", col: "preparacion" },
];

function rmrf(p) {
  fs.rmSync(p, { recursive: true, force: true });
}
function ensure(p) {
  fs.mkdirSync(p, { recursive: true });
}
function walkReadmes(root) {
  const out = [];
  if (!fs.existsSync(root)) return out;
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) out.push(...walkReadmes(full));
    else if (entry.name === "README.md") out.push(full);
  }
  return out;
}

// Normaliza el cuerpo markdown de MkDocs Material a markdown estándar.
function normalizarCuerpo(body, publicPrefix) {
  let b = body;
  // Quita iconos :material-xxx: / :fontawesome-...:
  b = b.replace(/:(?:material|fontawesome)[\w-]*(?:-[\w-]+)*:/g, "");
  // Imágenes con attr-list: ![alt](src){ .clase } -> reescribe src y guarda clase
  b = b.replace(/!\[([^\]]*)\]\(([^)]+)\)(\{[^}]*\})?/g, (m, alt, src, attrs) => {
    let nsrc = src.trim();
    if (!/^https?:\/\//.test(nsrc) && !nsrc.startsWith("/")) {
      nsrc = `${publicPrefix}/${nsrc.replace(/^\.\//, "")}`;
    }
    const cls = attrs && /\.maquina-icono/.test(attrs) ? ' class="icono"' : "";
    // usamos HTML para poder marcar el icono y dar loading lazy
    return `<img src="${nsrc}" alt="${alt.replace(/"/g, "&quot;")}"${cls} loading="lazy" />`;
  });
  // Enlaces-botón: [txt](url){ .md-button ... } -> enlace normal con clase boton
  b = b.replace(/\[([^\]]+)\]\(([^)]+)\)\{[^}]*\.md-button[^}]*\}/g,
    (m, txt, url) => `<a class="boton-md" href="${url.trim()}">${txt}</a>`);
  // Cualquier otro attr-list suelto { .algo } tras texto: se elimina
  b = b.replace(/\{\s*\.[^}]*\}/g, "");
  // Admoniciones MkDocs (!!! tipo "titulo" + cuerpo indentado 4 espacios) -> cita (blockquote).
  {
    const lineas = b.split("\n");
    const out = [];
    for (let i = 0; i < lineas.length; i++) {
      const mAdm = lineas[i].match(/^!!!\s+\w+\s*(?:"([^"]*)")?\s*$/);
      if (!mAdm) { out.push(lineas[i]); continue; }
      if (mAdm[1]) out.push(`> **${mAdm[1]}**`);
      let primera = true;
      let j = i + 1;
      for (; j < lineas.length; j++) {
        const ln = lineas[j];
        if (ln.trim() === "") { out.push(">"); continue; }
        if (/^(\s{4}|\t)/.test(ln)) {
          if (primera && mAdm[1]) out.push(">");
          out.push(`> ${ln.replace(/^(\s{4}|\t)/, "")}`);
          primera = false;
        } else break;
      }
      i = j - 1;
    }
    b = out.join("\n");
  }
  // Secciones marcadas PENDIENTE (p. ej. "## Qué he aprendido\n\nPENDIENTE"):
  // se conserva el encabezado (para que el Índice siga teniendo su ancla) y se
  // sustituye el "PENDIENTE" crudo por una nota limpia. En el README fuente sigue
  // el marcador PENDIENTE como recordatorio para el autor.
  b = b.replace(/^PENDIENTE\s*$/gm, "> _Sección en preparación._");
  b = b.trim();
  // Quita el H1 inicial (la plantilla ya muestra la cabecera)
  b = b.replace(/^#\s+.*\n+/, "");
  // Quita el enlace-icono inicial que repite el icono de la cabecera
  b = b.replace(/^\[\s*<img[^>]*class="icono"[^>]*>\s*\]\([^)]*\)\s*\n+/, "");
  return b.trim();
}

function fechaISO(v) {
  if (!v) return "";
  if (v instanceof Date) {
    return `${v.getUTCFullYear()}-${String(v.getUTCMonth() + 1).padStart(2, "0")}-${String(
      v.getUTCDate()
    ).padStart(2, "0")}`;
  }
  const s = String(v).trim();
  const m = s.match(/\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : s;
}
function yamlEscapar(v) {
  return JSON.stringify(v == null ? "" : String(v));
}
function yamlArray(a) {
  if (!Array.isArray(a)) return "[]";
  return "[" + a.map((x) => yamlEscapar(x)).join(", ") + "]";
}

function slugDe(file, base) {
  // carpeta que contiene el README
  return path.basename(path.dirname(file));
}

let total = 0;
const resumen = {};

// Limpia salidas previas
rmrf(CONTENT);
rmrf(PUBLIC_W);

for (const { dir, col, maquinas } of COLECCIONES) {
  const root = path.join(REPO, dir);
  const readmes = walkReadmes(root).filter((f) => {
    // ignora el README índice de nivel superior de cada carpeta
    const rel = path.relative(root, f);
    return rel.includes(path.sep); // debe estar dentro de una subcarpeta
  });
  const colDir = path.join(CONTENT, col);
  ensure(colDir);
  resumen[col] = 0;

  for (const file of readmes) {
    const raw = fs.readFileSync(file, "utf8");
    const { data, content } = matter(raw);
    const estado = (data.estado || "").trim();
    // Máquinas: además de las publicadas, se muestran las "activa" (bloqueadas,
    // writeup disponible al retirarse). Las "pendiente" NO se publican: son
    // writeups a medias; se guardan en el repo como borrador pero no salen en la
    // web (lo que dice la GUIA). El resto de colecciones solo muestra lo publicado.
    const estadosVisibles = maquinas ? ["publicado", "activa"] : ["publicado"];
    if (!estadosVisibles.includes(estado)) continue;

    const slug = slugDe(file);
    const srcDir = path.dirname(file);

    // dificultad desde la ruta para máquinas
    let dificultad = data.dificultad || "";
    if (maquinas) {
      const rel = path.relative(root, file).split(path.sep);
      dificultad = rel[0] || dificultad; // facil|media|dificil|insane
    }

    // copia capturas -> public/w/<col>/<slug>/
    const publicPrefix = `${BASE}/w/${col}/${slug}`;
    const capturasSrc = path.join(srcDir, "capturas");
    if (fs.existsSync(capturasSrc)) {
      const dst = path.join(PUBLIC_W, col, slug, "capturas");
      ensure(dst);
      for (const f of fs.readdirSync(capturasSrc)) {
        fs.copyFileSync(path.join(capturasSrc, f), path.join(dst, f));
      }
    }

    // icono (máquinas): capturas/<slug>-icono.png
    let icono = "";
    const iconoFile = path.join(capturasSrc, `${slug}-icono.png`);
    if (fs.existsSync(iconoFile)) icono = `${publicPrefix}/capturas/${slug}-icono.png`;

    const cuerpo = normalizarCuerpo(content, publicPrefix);

    // front-matter normalizado para Astro
    const fm = [];
    fm.push("---");
    fm.push(`titulo: ${yamlEscapar(data.titulo || slug)}`);
    fm.push(`slug: ${yamlEscapar(slug)}`);
    fm.push(`coleccion: ${yamlEscapar(col)}`);
    fm.push(`fecha: ${yamlEscapar(fechaISO(data.fecha))}`);
    if (maquinas) {
      fm.push(`estado: ${yamlEscapar(estado || "publicado")}`);
      fm.push(`dificultad: ${yamlEscapar(dificultad)}`);
      fm.push(`so: ${yamlEscapar(data.so || "")}`);
      fm.push(`tecnicas: ${yamlArray(data.tecnicas)}`);
      fm.push(`herramientas: ${yamlArray(data.herramientas)}`);
      fm.push(`htb: ${yamlEscapar(data.htb || "")}`);
      fm.push(`icono: ${yamlEscapar(icono)}`);
    } else {
      if (data.entidad != null) fm.push(`entidad: ${yamlEscapar(data.entidad)}`);
      if (data.situacion != null) fm.push(`situacion: ${yamlEscapar(data.situacion)}`);
      if (data.tipo != null) fm.push(`tipo: ${yamlEscapar(data.tipo)}`);
      if (data.enlace != null) fm.push(`enlace: ${yamlEscapar(data.enlace)}`);
      if (data.repo != null) fm.push(`repo: ${yamlEscapar(data.repo)}`);
      fm.push(`temas: ${yamlArray(data.temas)}`);
    }
    fm.push("---");

    fs.writeFileSync(path.join(colDir, `${slug}.md`), `${fm.join("\n")}\n\n${cuerpo}\n`);
    resumen[col]++;
    total++;
  }
}

ensure(CONTENT);
console.log("Contenido sincronizado:", JSON.stringify(resumen), `(total ${total})`);
