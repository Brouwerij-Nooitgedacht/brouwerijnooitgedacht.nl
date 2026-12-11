# AGENTS.md

Guidance for AI agents (and humans) working in this repository.

**This is the website of Brouwerij Nooitgedacht** — a Utrecht craft brewery (since 2017). It is a
100% static marketing site that replaces an older WordPress/WooCommerce site. No database, no
server-side code, no cookies, no tracking.

- Stack: **Astro 5** (static output) + **Svelte 5** islands + Markdown content collections
- Language: **all user-facing copy is Dutch (`nl-NL`)**, informal tone (*je/jij*, "Proost!")
- Hosting: **Cloudflare Worker** with static assets on `nieuw.brouwerijnooitgedacht.nl` (via `cloudflare.config.ts` and the `cf` CLI). A later apex/Pages plan lives in `docs/cloudflare-deploy.md`.
- Full project narrative: [`README.md`](README.md) (in Dutch). Ops/DNS notes: [`docs/`](docs/).

---

## Commands

```bash
npm install
npm run dev        # dev server on http://localhost:4321
npm run build      # static output in ./dist
npm run preview    # serve ./dist locally
npm run check      # astro check + TypeScript — THE gate, must stay clean
npm run deploy     # build + cf deploy ./dist
npm run deploy:staging # staging build for nieuw. + cf deploy ./dist
```

Node **>= 20** (`engines` in package.json).

**No linter, formatter, or test framework is configured.** Do not add Prettier, ESLint, Jest,
Vitest or Playwright unless explicitly asked — `astro check` is the only automated gate. Do not
reformat files you didn't otherwise touch.

Current baseline (verified 2026-12-11): `npm run check` → **0 errors, 0 warnings, 0 hints (29 files)**.
Keep it there.

---

## Where things live

| Path | Purpose |
|---|---|
| `src/pages/` | One file per route. Mostly **thin shells**: they fetch a `paginas` entry and wrap it in `BaseLayout` + components. |
| `src/content/paginas/` | Per-page copy & frontmatter (home, over, contact, bieren, speeltuin, av, …) |
| `src/content/bieren/` | Beers (3) |
| `src/content/brouwers/` | Brewers (6) |
| `src/content/projecten/` | "Speeltuin" projects |
| `src/content/tijdlijn/` | History entries per year |
| `src/content.config.ts` | Collection schemas (zod). **Source of truth for frontmatter fields.** |
| `src/data/site.ts` | Site-wide constants: name, tagline, description, **email**, city, `since`, `url`, `nav`, `cta` |
| `src/layouts/BaseLayout.astro` | `<head>`, SEO/OG/JSON-LD, skip-link, header/footer, scroll-reveal + scroll-progress scripts |
| `src/components/` | Astro for static markup; Svelte only where interaction is needed |
| `src/styles/global.css` | Design tokens + global classes (`.btn`, `.section`, `.wrap`, `.prose`, `.hand`, `.arrow-link`, …) |
| `public/` | Served verbatim: `images/`, `_headers`, `_redirects`, icons, `robots.txt`, `site.webmanifest` |
| `src/design/` | **Source design assets** (`.ai`, `.eps`, `.aep`, `.otf`, `.zip`, ~large). Reference material only. |
| `docs/` | Ops documentation: `email-migration.md`, `dns/soverin.zone` |
| `dist/`, `.astro/`, `node_modules/` | Generated, gitignored |

---

## Conventions

### Content first
- Prefer editing **Markdown** in `src/content/**` over editing markup in `src/pages/**`.
- Adding an entry = adding one `.md` file with matching frontmatter. It appears automatically;
  ordering comes from `volgorde` (defaults to `99`).
- Frontmatter is validated by zod in `src/content.config.ts`. Unknown/misspelled fields fail the
  build. If a new field is genuinely needed, update the schema **and** every existing file in that
  collection.
- Image paths in frontmatter are **absolute from `public/`** (`/images/brouwers/joost.webp`).
  Never import from `src/design/`.

### Never hardcode
- Site name, tagline, domain, email → import from `src/data/site.ts` (`site.email`, `site.url`).
- Colors, spacing, radii, easing → use CSS custom properties from `global.css`
  (`--ink`, `--ink-soft`, `--gold`, `--gold-deep`, `--gold-light`, `--yellow`, `--cream`,
  `--paper`, `--line`, `--radius-*`, `--space-*`, `--ease-*`). No new hex values, no Tailwind.
- Icons → `Icon.astro` (inline SVG, `name` + `size`). No emoji as UI icons.

### Component style
- Astro component = frontmatter, markup, then one scoped `<style>` block at the bottom.
- Class names: kebab-case, BEM-ish (`intro-card__bubbles`, `note__icon`). Dutch names are fine and
  already common.
- Svelte 5 **runes** only: `$props()`, `$state()`. No `export let`, no stores.
- Client directives are deliberate, don't sprinkle them:
  - `client:load` → nav (`Nav.svelte`), above-the-fold hero bubbles, the filter UI on `/bieren`,
    the copy-email button on `/contact`
  - `client:visible` → `ProostButton` and decorative bubbles further down the page
  - no directive → rendered at build time, **zero JS shipped**. Keep static components static.
- Scroll-reveal: add `data-reveal` (optionally `style="--reveal-delay:.1s"`). The observer lives in
  `BaseLayout.astro`; don't add a second implementation.

### Accessibility is a hard requirement
- Any new animation must respect `prefers-reduced-motion` (see the `@media` block at the bottom of
  `global.css` and the guard in `BaseLayout.astro`). `BubbleField` draws a single static frame when
  reduced motion is on.
- Decorative canvases/SVGs get `aria-hidden="true"`; keep the skip-link and keyboard operability
  intact; icon-only buttons need an accessible label.
- Small gold text on light backgrounds must use `--gold-deep` (`#8a6418`), not `--gold`, to hold
  WCAG AA contrast.

### SEO
- `BaseLayout` owns canonical URL, Open Graph, Twitter cards and `Organization` JSON-LD. Pass
  `title` / `description` from the page entry; don't hand-write meta tags in pages.
- Placeholder pages pass `noindex` (see `src/pages/av.astro`). `/av` is also filtered out of the
  sitemap in `astro.config.mjs` — if you change that page's status, update both.

---

## Things that will bite you

1. **`public/_headers` and `public/_redirects` are Cloudflare edge config.** They work on both
   Pages and Workers static assets, but must stay in `public/` with the leading underscore or they
   are silently ignored. Redirects are 301s from old WooCommerce URLs (`/winkel`, `/winkelwagen`,
   `/product-categorie/*`, …) — do not delete them lightly; they carry existing search rankings.
2. **`site` in `astro.config.mjs` is load-bearing.** Canonical URLs, OG images, sitemap and the
   `_redirects` targets follow it. The default is `https://brouwerijnooitgedacht.nl`; for the
   staging Worker build use `SITE_URL=https://nieuw.brouwerijnooitgedacht.nl`.
3. **Missing content throws at build time.** Pages do `const page = await getEntry('paginas', 'x')`
   followed by `if (!page) throw new Error(...)`. A renamed/missing Markdown file is a hard build
   failure, not a 404.
4. **`src/design/` is not web content.** Multi-MB `.ai`/`.aep`/`.otf` files live there. Copy a
   web-ready derivative (`.webp`, `.svg`) into `public/images/…` instead of importing the source.
5. **No webshop — by design.** Ordering goes through `mailto:` / the contact page. Don't add a
   cart, checkout, or payment provider without an explicit request (see README, "Wat er (nog) niet is").
6. **Don't invent legal or historical copy.** `/av` (algemene voorwaarden) and "jaar 5" of the
   tijdlijn are acknowledged placeholders awaiting real input from the brewery. Ask, don't fabricate.
7. **Mail/DNS is infrastructure, not code.** MX/SPF/DKIM/DMARC live at Cloudflare; the migration
   from Gmail send-as to Soverin is documented in `docs/email-migration.md`. Never "solve" a mail
   problem by editing site code, and never commit credentials or app passwords.

---

## Definition of done

- [ ] `npm run check` → 0 errors, 0 warnings, 0 hints
- [ ] `npm run build` succeeds; spot-check the affected route in `npm run preview`
- [ ] Copy is Dutch, tone consistent, no placeholder lorem/TODO left behind
- [ ] New/changed frontmatter matches the zod schema; other entries in the collection still build
- [ ] Interactive changes still work with `prefers-reduced-motion: reduce` and via keyboard
- [ ] No new dependencies unless justified (bundle stays small, output stays static)
- [ ] Images live under `public/images/`, appropriately sized (no 5 MB JPEGs)
- [ ] Generated dirs (`dist/`, `.astro/`, `node_modules/`, `.DS_Store`) not committed
