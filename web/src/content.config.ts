import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const maquinas = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/maquinas" }),
  schema: z.object({
    titulo: z.string(),
    slug: z.string(),
    coleccion: z.string(),
    estado: z.string().default("publicado"),
    fecha: z.string().default(""),
    dificultad: z.string().default(""),
    so: z.string().default(""),
    tecnicas: z.array(z.string()).default([]),
    herramientas: z.array(z.string()).default([]),
    htb: z.string().default(""),
    icono: z.string().default(""),
  }),
});

const base = {
  titulo: z.string(),
  slug: z.string(),
  coleccion: z.string(),
  fecha: z.string().default(""),
  temas: z.array(z.string()).default([]),
};

const certificaciones = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/certificaciones" }),
  schema: z.object({ ...base, entidad: z.string().default(""), enlace: z.string().default(""), situacion: z.string().default("") }),
});

const herramientas = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/herramientas" }),
  schema: z.object({ ...base, tipo: z.string().default(""), repo: z.string().default("") }),
});

const preparacion = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/preparacion" }),
  schema: z.object({ ...base, entidad: z.string().default(""), enlace: z.string().default("") }),
});

export const collections = { maquinas, certificaciones, herramientas, preparacion };
