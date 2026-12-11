import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const bieren = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/bieren' }),
  schema: z.object({
    naam: z.string(),
    ondertitel: z.string(),
    soort: z.string(),
    alcohol: z.string().optional(),
    kleur: z.string().optional(),
    foto: z.string(),
    volgorde: z.number().default(99),
    smaak: z.array(z.string()).default([]),
    samenvatting: z.string(),
    eten: z.string().optional(),
    beschikbaar: z.boolean().default(true),
  }),
});

const brouwers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/brouwers' }),
  schema: z.object({
    naam: z.string(),
    rol: z.string(),
    foto: z.string(),
    favoriet: z.string(),
    volgorde: z.number().default(99),
    quote: z.string().optional(),
  }),
});

const projecten = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projecten' }),
  schema: z.object({
    titel: z.string(),
    datum: z.coerce.date(),
    categorie: z.string(),
    foto: z.string(),
    samenvatting: z.string(),
    uitgelicht: z.boolean().default(false),
    volgorde: z.number().default(99),
  }),
});

const tijdlijn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tijdlijn' }),
  schema: z.object({
    jaar: z.number(),
    titel: z.string(),
    foto: z.string().optional(),
    volgorde: z.number().default(99),
  }),
});

const paginas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/paginas' }),
  schema: z.object({
    titel: z.string(),
    beschrijving: z.string(),
    eyebrow: z.string().optional(),
    intro: z.string().optional(),
    donker: z.boolean().default(false),
    hero_titel: z.string().optional(),
    hero_tekst: z.string().optional(),
    statement: z.string().optional(),
  }),
});

export const collections = { bieren, brouwers, projecten, tijdlijn, paginas };
