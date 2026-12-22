// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Sitio estático para GitHub Pages en /hacking-journey.
// La salida va a ../site (ignorada por git) igual que hacía MkDocs.
// Nota: el lazy-loading de las imágenes de los writeups (E2) se aplica en un
// paso post-build (scripts/optimizar-html.mjs) para no cambiar el procesador
// de Markdown por defecto de Astro 7.
export default defineConfig({
  site: "https://phanesopenyoureyes.github.io",
  base: "/hacking-journey",
  outDir: "../site",
  trailingSlash: "always",
  build: { assets: "assets" },
  // Ningún script incrustado: la CSP del sitio solo admite ficheros propios.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap()],
  markdown: {
    // wrap: true evita que los comandos largos se corten por la derecha (B5).
    // Tema de alto contraste: los comentarios del código cumplen AA (E3).
    shikiConfig: { theme: "github-dark-high-contrast", wrap: true },
  },
});
