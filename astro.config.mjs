// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || 'https://brouwerijnooitgedacht.nl',
  output: 'static',
  integrations: [
    svelte(),
    mdx(),
    sitemap({
      // /av is a noindex placeholder, so keep it out of the sitemap
      filter: (page) => !/\/(av|studio)\/?$/.test(page),
    }),
  ],
  build: {
    inlineStylesheets: 'auto',
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
});
