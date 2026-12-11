# brouwerijnooitgedacht.nl

Nieuwe, volledig statische website voor **Brouwerij Nooitgedacht** — gebaseerd op het uiterlijk
van de huidige WordPress-site, maar met een speelse laag: gouden bubbels, handgeschreven accenten
en een hoop kleine bewegingen.

Gebouwd met **Astro 5 + Svelte 5**. Alle inhoud staat in Markdown-bestanden, alle pagina's worden
bij de build als HTML gegenereerd. Geen database, geen server, geen cookies.

---

## Lokaal draaien

Vereist **Node 20 of nieuwer**.

```bash
npm install
npm run dev
```

Open daarna <http://localhost:4321>. De dev-server kijkt naar Astro-, Svelte-, CSS- en
Markdown-bestanden en herlaadt automatisch.

Overige commando's:

```bash
npm run build      # statische site in ./dist
npm run preview    # bekijk ./dist op http://localhost:4321
npm run check      # TypeScript + Astro-diagnostiek
```

`npm run preview` gebruikt dezelfde poort als `npm run dev`; draai je beide tegelijk, geef preview
dan een andere poort:

```bash
npm run preview -- --port 4322
```

Bij de eerste start op een nieuwe machine kan `npm run dev` één keer een platform-specifieke
Rollup-binary ophalen. Zie [Native dependencies na Docker/macOS](#native-dependencies-na-dockermacos).

### Vanuit Docker of een andere machine

Standaard luistert de dev-server alleen op localhost. Wil je hem vanaf de host of een ander
apparaat bereiken, start met:

```bash
npm run dev -- --host 0.0.0.0
```

Map vervolgens poort **4321** door. Voor een preview gelden dezelfde opties:

```bash
npm run preview -- --host 0.0.0.0 --port 4322
```

### Private studio lokaal

De studio staat ook lokaal op <http://localhost:4321/studio/>. De Astro-route leest de
versleutelde pagina uit `studio-src/studio.lock.html`; die zit bij de build. Het wachtwoord staat in `.env`.

De oude `public/studio/index.html` is vervangen door de Astro-route; laat die oude file niet staan,
anders krijgt Astro een conflict tussen de publieke file en de route.

Is de versleutelde pagina nog niet aanwezig of heb je de studio-bron aangepast? Genereer hem dan:

```bash
npm run studio:build
```

Dit leest `STUDIO_PASSWORD` uit `.env`. Zonder wachtwoord stopt het script met een fout en blijft
de bestaande versleutelde versie staan. Zie ook
[Besloten studio (`/studio`)](#besloten-studio-studio).

---

## Native dependencies na Docker/macOS

Rollup **en esbuild** gebruiken platform-specifieke native binaries. Deel je `node_modules`
tussen Docker (Linux) en macOS, dan krijg je fouten als:

```text
Cannot find module @rollup/rollup-darwin-arm64
```

of:

```text
Specifically the "@esbuild/linux-arm64" package is present but this platform
needs the "@esbuild/darwin-arm64" package instead.
```

Dat is geen codefout: de map `node_modules` is op het ene platform geïnstalleerd en op het andere
gebruikt. De oplossing is **opnieuw installeren op de machine waar je de dev-server start**:

```bash
rm -rf node_modules
npm install
npm run dev
```

Lukt dat niet door de npm-bug met optionele dependencies, verwijder dan ook de lockfile:

```bash
rm -rf node_modules package-lock.json
npm install
```

Deel `node_modules` liever niet tussen macOS en Linux/Docker. Zet de map buiten je Dropbox-sync of
installeer per machine; `.gitignore` houdt hem al uit Git, maar Dropbox kijkt daar niet naar.

`scripts/ensure-rollup.mjs` is een vangnet voor **alleen Rollup**: het draait bij `npm install`,
`npm run dev`, `npm start` en `npm run build` en haalt de juiste Rollup-binary op zonder de rest
van `node_modules` aan te raken. Voor esbuild (en sharp/workerd) is een schone install op het
huidige platform nodig; die heeft meerdere geneste kopieën en is niet betrouwbaar los te patchen.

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

## Besloten studio (`/studio`)

De site bevat een private ontwerpstudio voor brieven, posters, flyers en social posts, in de
Nooitgedacht-huisstijl. Hij staat op <https://brouwerijnooitgedacht.nl/studio/> en is met een
wachtwoord beveiligd.

De studio is **één zelfstandige HTML-pagina** die met AES-256-GCM versleuteld in
`studio-src/studio.lock.html` staat. De browser ontsleutelt hem pas na het juiste wachtwoord
(PBKDF2-SHA256, 310.000 rondes). Er is geen server, geen database en er wordt niets verstuurd.
Bezoekers die geen wachtwoord hebben zien alleen het lock-scherm; de bron bevat geen leesbare
ontwerpen.

### Wat zit erin

- **Sjablonen:** brief, poster proefavond, flyer brouwsessie, uitnodiging, bierkaart,
  Instagram vierkant/story/post, LinkedIn banner, Facebook post, carousel en blanco formaten.
- **Formaten:** A4/A5/A3/Letter, Instagram 1:1, 4:5 en 9:16, LinkedIn, Facebook en presentatie.
- **Bewerken:** tekst, vormen, iconen (bier, fles, hop, fust, bubbels…), afbeeldingen, kleuren,
  lagen, undo/redo, marges en hulpijnen.
- **Exporteren:** PNG (1×/2×/3×), PDF/printen met snijtekens, en ontwerpen opslaan/openen als
  JSON. Ontwerpen worden automatisch in de browser bewaard.
- **Huisstijl:** ITC Avant Garde (koppen), Montserrat (tekst) en Caveat (handschrift), met het
  officiële logo uit `src/design/`. De fonts en logo's zitten als data-URI in de versleutelde
  pagina, dus de studio werkt zonder externe assets.

### Wachtwoord en opnieuw bouwen

Het wachtwoord staat **niet** in de bron of in deze README. Lokaal staat het in `.env`
(`STUDIO_PASSWORD=...`, gitignored); op Cloudflare zet je het als build-environment-variabele.

```bash
npm run studio:build     # versleutelt studio-src/studio.html → studio-src/studio.lock.html
npm run studio:plain     # schrijft een onversleutelde testversie naar /tmp
```

`npm run build` draait eerst `scripts/build-studio.mjs --optional`: als `STUDIO_PASSWORD` is gezet,
wordt de studio opnieuw versleuteld; anders blijft de bestaande versleutelde versie staan. Zo kan
Cloudflare ook bouwen zonder het wachtwoord in de buildomgeving (de versleutelde pagina is dan
meegecommit).

**Wachtwoord wijzigen:** pas `STUDIO_PASSWORD` aan (in `.env`) en run `npm run studio:build`,
daarna opnieuw deployen. Het oude wachtwoord werkt daarna niet meer.

### Bestanden

```
studio-src/
├── studio.html          # de editor (bron, met placeholders voor fonts/logo's)
├── lock.html            # het wachtwoordscherm
├── studio.lock.html     # gegenereerde, versleutelde lock-pagina
├── logo-black.webp      # breed logo, zwart
├── logo-white.webp      # gestapeld logo, wit
└── logo-black-square.webp
public/fonts/            # ITC Avant Garde + Montserrat + Caveat (woff2)
scripts/build-studio.mjs # injecteert assets + versleutelt naar studio-src/studio.lock.html
src/pages/studio/index.astro # serveert de lock op /studio/
```

De studio is `noindex, nofollow`, krijgt `Cache-Control: no-store` via `public/_headers` en staat
niet in de sitemap. De link staat alleen klein in de footer.

> **Let op:** dit is client-side encryptie. Het houdt casual bezoekers en zoekmachines buiten,
> maar iemand die het bestand heeft kan offline op het wachtwoord proberen. Gebruik een lang
> wachtwoord. Voor identiteitsgebaseerde toegang is Cloudflare Access (Zero Trust) de betere optie.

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

- **Palet** uit het logo: zwart `#1b1b1b`, goud `#e6b84e`, lichtgoud `#f6dda4`,
  markeergeel `#ffd84d`, crème `#fff9ea` en papier `#fffdf6`.
- **Typografie** uit `src/design/`: ITC Avant Garde voor koppen, Montserrat voor tekst en Caveat
  voor handgeschreven accenten. De site host de subset-fonts zelf in `public/fonts/`.
- **Logo's** uit `src/design/`: het brede kleurenlogo in de header, de zwarte gestapelde variant
  in de footer.
- **Vormtaal**: een donkere preheader, hairline-boven sectionkoppen, uppercase navigatie,
  afgeronde kaarten, gedraaide fotolijsten, gouden offset-schaduwen, stip-patronen en bubbels.
  Speels, maar de tekst blijft leidend.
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
| `npm run studio:build` | studio versleutelen met `STUDIO_PASSWORD` |
| `npm run studio:plain` | onversleutelde testversie in `/tmp` |
| `npm run deploy`| build + `wrangler pages deploy dist`           |
