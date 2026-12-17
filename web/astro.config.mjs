// @ts-check
import { defineConfig } from "astro/config";

// Sitio estático para GitHub Pages en /hacking-journey.
// La salida va a ../site (ignorada por git) igual que hacía MkDocs.
export default defineConfig({
  site: "https://phanesopenyoureyes.github.io",
  base: "/hacking-journey",
  outDir: "../site",
  trailingSlash: "always",
  build: { assets: "assets" },
  markdown: {
    shikiConfig: { theme: "github-dark", wrap: false },
  },
});
