// Cloudflare Worker configuration for the new site.
// `cf deploy ./dist` uploads the prebuilt Astro output as static assets and
// attaches the Worker to the custom subdomain.
export default {
  worker: {
    name: 'brouwerij-nooitgedacht-web',
    compatibilityDate: '2025-01-01',
    assets: {
      notFoundHandling: '404-page',
    },
    domains: ['nieuw.brouwerijnooitgedacht.nl'],
  },
};
