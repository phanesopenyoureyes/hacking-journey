// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Sitio estático para GitHub Pages en /hacking-journey.
// La salida va a ../site (ignorada por git) igual que hacía MkDocs.
export default defineConfig({
  site: "https://phanesopenyoureyes.github.io",
  base: "/hacking-journey",
  outDir: "../site",
  trailingSlash: "always",
  build: { assets: "assets" },
  integrations: [sitemap()],
  markdown: {
    // wrap: true evita que los comandos largos se corten por la derecha (B5).
    shikiConfig: { theme: "github-dark", wrap: true },
  },
});
