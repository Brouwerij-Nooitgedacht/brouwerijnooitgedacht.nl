# brouwerijnooitgedacht.nl

Nieuwe, volledig statische website voor **Brouwerij Nooitgedacht** — gebaseerd op het uiterlijk
van de huidige WordPress-site, maar met een speelse laag: gouden bubbels, handgeschreven accenten
en een hoop kleine bewegingen.

Gebouwd met **Astro 5 + Svelte 5**. Alle inhoud staat in Markdown-bestanden, alle pagina's worden
bij de build als HTML gegenereerd. Geen database, geen server, geen cookies.

---

## Snel beginnen

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # statische site in ./dist
npm run preview    # bekijk ./dist lokaal
npm run check      # TypeScript + Astro-diagnostiek
```

Vereist Node 20 of nieuwer.

---

## Hoe het project in elkaar zit

```
src/
├── components/          herbruikbare bouwstenen
│   ├── BubbleField.svelte   canvas-bubbels (Svelte eiland)
│   ├── Nav.svelte           desktopnav + mobiel menu (Svelte eiland)
│   ├── BeerExplorer.svelte  filteren/zoeken op de bierenpagina
│   ├── ProostButton.svelte  knop met bierbubbel-explosie
│   ├── CopyEmail.svelte     e-mailadres kopiëren
│   ├── Header.astro / Footer.astro
│   ├── BeerCard.svelte      bierkaart (ook server-side gebruikt)
│   ├── BrouwerCard.astro / ProjectCard.astro
│   ├── Icon.astro           inline SVG-iconen (geen emoji-afhankelijkheid)
│   ├── Marquee.astro / PageHero.astro / CTABand.astro
│   └── ...
├── content/             alle bewerkbare inhoud (Markdown)
│   ├── bieren/          3 bieren
│   ├── brouwers/        6 brouwers
│   ├── projecten/       speeltuin-projecten
│   ├── tijdlijn/        geschiedenis per jaar
│   └── paginas/         teksten per pagina (home, over, contact, …)
├── data/site.ts         sitebrede gegevens (naam, e-mail, navigatie)
├── layouts/BaseLayout.astro
├── pages/               routes; de meeste pagina's zijn dunne schillen om content heen
└── styles/global.css    design tokens, typografie, knoppen, kaarten, animaties
```

### Content bewerken

Bijna alles is Markdown met frontmatter. Een nieuwe brouwer toevoegen is bijvoorbeeld een
bestandje `src/content/brouwers/naam.md`:

```md
---
naam: Naam
rol: Functie
foto: /images/brouwers/naam.webp
favoriet: Mijn favoriete bier
volgorde: 7
---

Korte biografie in Markdown.
```

De collecties en hun velden staan in `src/content.config.ts`. Na het toevoegen van een bestand
verschijnt het automatisch op de juiste pagina's (sorteren gebeurt op `volgorde`).

| Collectie   | Gebruikt op                                  |
| ----------- | -------------------------------------------- |
| `bieren`    | home, `/bieren`, bierkaarten                 |
| `brouwers`  | home (eerste 4), `/over/brouwers`            |
| `projecten` | home (kaarten), `/speeltuin` (volledige tekst) |
| `tijdlijn`  | `/over/geschiedenis`                         |
| `paginas`   | home, `/over`, `/speeltuin`, `/contact`, …   |

Afbeeldingen staan in `public/images/`. Nieuwe afbeeldingen kun je daar neerzetten en met een
pad als `/images/...` verwijzen.

### Componenten hergebruiken

- **Svelte** voor interactie: bubbels, mobiel menu, filters, proostknop, copy-knop.
- **Astro** voor alles wat statisch kan: kaarten, secties, CTA's, pagina-opbouw.
- Svelte-componenten zonder `client:*`-directive worden bij de build gerenderd en sturen **geen
  JavaScript** naar de browser. Alleen de echte eilanden hydrateren.

---

## Bubbels en beweging

`BubbleField.svelte` tekent een canvas met langzaam stijgende, wiebelende bellen. Je kunt ze
aanklikken: ze knallen uiteen in kleine druppels. Instellingen per gebruik:

```astro
<BubbleField client:visible density={0.8} speed={0.85} variant="light" interactive={true} />
```

- `density` — aantal bellen ten opzichte van het oppervlak
- `speed` — stijgsnelheid
- `variant` — `dark` (goud/wit op donker) of `light` (goud op licht)
- `interactive` — klikken laten bellen knappen

Verder zijn er:

- een gouden scrollvoortgangsbalk (klein script in `BaseLayout.astro`)
- een marquee met bierfeiten
- handgeschreven accenten (Caveat) en een licht wiebelende kaart-hover
- scroll-reveals via IntersectionObserver
- een `Proost!`-knop die een bubbel-explosie geeft

**Toegankelijkheid:** bij `prefers-reduced-motion` staan alle animaties uit, tekenen de bubbels
één statisch frame en verschijnen alle content direct. De site is volledig met het toetsenbord te
bedienen en heeft een skip-link.

---

## Wat er (nog) niet is

De huidige site is een WordPress/WooCommerce-website. In deze eerste statische versie is **geen
webshop** opgenomen. Dat is een bewuste keuze:

- De navigatie bevat daarom geen winkelwagen of afrekenen.
- Producten staan als informatieve bierkaarten op `/bieren`.
- Bestellen gaat via de mail (`proost@brouwerijnooitgedacht.nl`).
- Oude shop-URL's verwijzen met 301-redirects naar `/bieren` (zie `public/_redirects`).

Een echte winkel (Stripe Checkout, Snipcart of een headless commerce-koppeling) kan later worden
toegevoegd; de bierdata staat al als gestructureerde content klaar.

### Nog aan te vullen door de brouwerij

- **Jaar 5** in de tijdlijn is nog een placeholder ("Binnenkort…").
- **Jaar 3 en 4** zijn samengevoegd: de huidige site heeft daar identieke tekst staan.
- **Algemene voorwaarden** (`/av`) is een nette placeholder; de echte tekst moet nog worden
  aangeleverd. De oude privacy pagina is niet overgenomen.
- De **agenda** is de bestaande Google Calendar-embed. Die blijft gewoon werken.
- De **recepten** op `/speeltuin/gerechten` worden op verzoek per mail verstuurd; de oude site
  had een downloadlink die niet meer bestaat.

---

## Deployen op Cloudflare

De build is 100% statisch. Cloudflare Pages is de eenvoudigste route.

> Volledige stap-voor-stap, inclusief DNS-cutover, zone-instellingen, verificatiecommando's en
> rollback: [`docs/cloudflare-deploy.md`](docs/cloudflare-deploy.md).
> Werkafspraken voor ontwikkelaars en agents: [`AGENTS.md`](AGENTS.md).

### Optie A — via de Cloudflare-dashboard (aanbevolen)

1. Push deze repo naar GitHub/GitLab.
2. Maak in Cloudflare een **Pages**-project en koppel de repo.
3. Build command: `npm run build` — Output directory: `dist`.
4. Node-versie: 20 of hoger.
5. Klaar. Elke push naar `main` deployt automatisch.

### Optie B — vanaf je laptop met Wrangler

```bash
npx wrangler login
npm run deploy
```

`wrangler.toml` staat al klaar met `pages_build_output_dir = "./dist"`. De eerste keer vraagt
Wrangler om een projectnaam; daarna kun je `npm run deploy` blijven gebruiken.

### Wat er al geregeld is

- `public/_headers` — beveiligingsheaders en caching (hashed assets één jaar, afbeeldingen 30 dagen)
- `public/_redirects` — 301's van oude WordPress/WooCommerce-URL's naar de nieuwe pagina's
- `@astrojs/sitemap` — `sitemap-index.xml` bij de build
- `public/robots.txt` — verwijst naar de sitemap
- favicon, apple-touch-icon en webmanifest
- canonical-URL's, Open Graph en Twitter-kaarten
- `404.html` die Cloudflare Pages automatisch gebruikt

> Let op: de redirects gaan uit van het definitieve domein `brouwerijnooitgedacht.nl`. Pas
> `site` in `astro.config.mjs` aan als je eerst op een staging-domein deploys.

### DNS en e-mail

De domein- en e-mailmigratie staan apart beschreven in
[`docs/email-migration.md`](docs/email-migration.md). DNS-notities staan in `docs/dns/`.

> ⚠️ De apex-zone bevat zowel website- als mailrecords. Bij een deploy alleen de A/CNAME-records
> aanpassen — nooit MX, SPF, DKIM of DMARC.

---

## Ontwerpkeuzes

- **Palet** uit de bestaande Grow-thema en het logo: zwart `#1b1b1b`, goud `#ddaf4d`,
  lichtgoud `#f3d99b`, markeergeel `#fdcf32` en crème `#fff8e6`.
- **Typografie**: Raleway (zoals de huidige site) in de weights 300–800, plus Caveat voor
  handgeschreven accenten.
- **Vormtaal**: afgeronde kaarten, gedraaide fotolijsten, gouden offset-schaduwen, stip-patronen
  en bubbels. Speels, maar de tekst blijft leidend.
- **Contrast**: donker goud (`#8a6418`) wordt gebruikt voor kleine tekst op licht, zodat de
  contrastverhouding boven WCAG AA blijft.
- **Afbeeldingen** komen uit de huidige site (logo, brouwersfoto's, flessen, projectfoto's).

---

## Handige scripts

| Script          | Wat het doet                                   |
| --------------- | ---------------------------------------------- |
| `npm run dev`   | ontwikkelserver met hot reload                 |
| `npm run build` | productiebuild naar `dist/`                    |
| `npm run preview` | statische preview van `dist/`                |
| `npm run check` | Astro/TypeScript-controle (0 fouten op dit moment) |
| `npm run deploy`| build + `wrangler pages deploy dist`           |
