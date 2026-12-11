# Deployen op een Cloudflare Worker — `nieuw.brouwerijnooitgedacht.nl`

De nieuwe site draait als **statische assets op een Cloudflare Worker**. De Worker heet
`brouwerij-nooitgedacht-web` en wordt via een Custom Domain gekoppeld aan
`nieuw.brouwerijnooitgedacht.nl`.

Config: [`cloudflare.config.ts`](../cloudflare.config.ts) · CLI: [`cf`](https://developers.cloudflare.com/cf/)

> Dit is de staging/subdomain-deploy. De latere apex-cutover staat in
> [`cloudflare-deploy.md`](cloudflare-deploy.md); dat document gaat uit van Cloudflare Pages en moet
> worden aangepast als de Worker ook de apex gaat bedienen.

---

## 1. Eenmalig: inloggen en controleren

```bash
npm i -g cf          # als cf nog niet geïnstalleerd is
cf auth whoami       # moet "authenticated: true" geven
cf auth login        # alleen als whoami niet ingelogd is
```

Controleer of de zone in je account zit en of `nieuw` al bestaat:

```bash
cf dns records list -z brouwerijnooitgedacht.nl
```

Een bestaande `nieuw`-record kan de Custom Domain in de weg zitten. Verwijder hem eerst via de
Cloudflare-dashboard (DNS → Records) of met `cf dns records delete`.

---

## 2. Builden

```bash
SITE_URL=https://nieuw.brouwerijnooitgedacht.nl npm run build
```

`SITE_URL` zorgt dat canonical-URL's, Open Graph en de sitemap naar het subdomein wijzen. Zonder
deze variabele wijzen ze naar de productie-apex.

Deze variant doet build + deploy in één keer:

```bash
npm run deploy:staging
```

---

## 3. Controleren zonder te deployen

```bash
cf deploy ./dist --dry-run
```

Dit leest de assets-only build, controleert de config en schrijft niets naar Cloudflare.

---

## 4. Deployen

```bash
cf deploy ./dist
```

> **Gebruik altijd de directory `./dist`.** `cf deploy` zonder directory probeert een volledige
> projectbuild te doen en verwacht daarna een Cloudflare Build Output (`config.json`). Deze statische
> Astro-build levert die niet; de assets-only variant met `./dist` is de juiste route.
>
> Geeft `cf` een fout over een ontbrekende `.cloudflare/output/v0/config.json`? Verwijder dan de
> oude buildstate en probeer opnieuw:
>
> ```bash
> rm -rf .cloudflare
> cf deploy ./dist
> ```
>
> Werkt je `cf` nog niet? Werk bij met `npm i -g cf@latest` en controleer `cf --version`.

De eerste deploy:

- maakt de Worker `brouwerij-nooitgedacht-web` aan;
- uploadt `dist/` als static assets;
- koppelt de Custom Domain `nieuw.brouwerijnooitgedacht.nl`;
- vraagt een certificaat aan.

Het kan een paar minuten duren voordat DNS en TLS actief zijn.

---

## 4b. Fallback: Wrangler

Als je `cf`-versie `cf deploy ./dist` niet ondersteunt (`Unknown command: ./dist`) of blijft hangen
op een Build Output-fout, gebruik dan Wrangler voor de deploy. De config staat klaar in
[`wrangler.worker.jsonc`](../wrangler.worker.jsonc):

```bash
SITE_URL=https://nieuw.brouwerijnooitgedacht.nl npm run build
npx wrangler@latest deploy --config wrangler.worker.jsonc
```

Wrangler maakt de Worker `brouwerij-nooitgedacht-web` en de Custom Domain ook automatisch aan. Het
gebruikt dezelfde `dist/`, dus `_headers`, `_redirects`, `404.html` en `/studio/` blijven werken.
Gebruik daarna niet tegelijk `cf deploy` en Wrangler voor dezelfde Worker; kies één CLI.

## 5. Verifiëren

```bash
curl -sI https://nieuw.brouwerijnooitgedacht.nl/ | head
curl -sI https://nieuw.brouwerijnooitgedacht.nl/studio/ | head
curl -sI https://nieuw.brouwerijnooitgedacht.nl/winkel | head
curl -s  https://nieuw.brouwerijnooitgedacht.nl/sitemap-index.xml | head
```

Verwacht:

- `/` → `200`
- `/studio/` → `200`, met `Cache-Control: no-store` en `X-Robots-Tag: noindex, nofollow`
- `/winkel` → `301` naar `/bieren`
- staging-host algemeen → `X-Robots-Tag: noindex, nofollow`

De staging-noindex staat in `public/_headers` en geldt alleen voor
`https://nieuw.brouwerijnooitgedacht.nl/*`. Verwijder dat blok wanneer de Worker naar de
productie-apex verhuist.

---

## 6. Als de Custom Domain niet automatisch koppelt

Meestal gaat dit goed. Als `cf deploy` de Worker wel uploadt maar de domain-koppeling niet doet:

1. Open **Cloudflare dashboard → Workers & Pages → `brouwerij-nooitgedacht-web`**.
2. Ga naar **Settings → Domains & Routes → Add → Custom Domain**.
3. Voer `nieuw.brouwerijnooitgedacht.nl` in.
4. Controleer of de zone actief is en of je API-token/gebruiker DNS- en Workers-rechten heeft.
5. Verwijder een eventuele oude `nieuw`-DNS-record en probeer opnieuw.

De config blijft leidend:

```ts
worker: {
  name: "brouwerij-nooitgedacht-web",
  compatibilityDate: "2025-01-01",
  assets: { notFoundHandling: "404-page" },
  domains: ["nieuw.brouwerijnooitgedacht.nl"],
}
```

---

## 7. Wat Cloudflare uit `dist/` gebruikt

- `dist/_headers` → beveiligingsheaders, caching en de staging-noindex
- `dist/_redirects` → oude WordPress/WooCommerce-URL's naar de nieuwe pagina's
- `dist/404.html` → via `notFoundHandling = "404-page"`
- `dist/studio/index.html` → de versleutelde studio op `/studio/`
- `dist/sitemap-index.xml` → sitemap

Workers static assets ondersteunt `_headers` en `_redirects`; er is geen aparte Worker-code nodig.
De Worker is assets-only (`entrypoint` ontbreekt in de config).

---

## 8. Automatisch deployen via GitHub Actions

De workflow staat in [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) en draait
alleen op `main` (of handmatig via **Run workflow** op `main`).

### Repository secrets

Ga naar **GitHub → Settings → Secrets and variables → Actions → New repository secret** en voeg toe:

| Secret | Verplicht | Waarde |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | ja | API-token met **Workers Scripts:Edit** (account) en **Workers Routes:Edit** (zone `brouwerijnooitgedacht.nl`), plus **Zone:Read** |
| `CLOUDFLARE_ACCOUNT_ID` | ja | Je Cloudflare account-ID (staat in `cf auth whoami`) |
| `STUDIO_PASSWORD` | nee | Alleen als CI de versleutelde studio opnieuw moet genereren |

Gebruik het token ***Edit Cloudflare Workers*** als basis en scope het op de juiste account en zone.
Custom Domains vereisen **Workers Routes:Write** voor de zone; zonder die permissie faalt het
koppelen van `nieuw.brouwerijnooitgedacht.nl`.

### Wat de workflow doet

1. `npm ci`
2. `npm run check`
3. `npm run build` met `SITE_URL=https://nieuw.brouwerijnooitgedacht.nl`
4. `cf auth whoami`
5. `cf deploy ./dist --dry-run`
6. `cf deploy ./dist`

De workflow gebruikt `cf@1.1.0` en de config in `cloudflare.config.ts`.

### Belangrijk om te committen

- `cloudflare.config.ts` — anders stopt `cf` met “missing config”
- `studio-src/studio.lock.html` — de versleutelde studio, tenzij je `STUDIO_PASSWORD` als secret zet
- `.github/workflows/deploy.yml`
- de eventuele wijzigingen in `package.json` / `package-lock.json`

Als je `STUDIO_PASSWORD` niet als secret wilt opslaan: commit `studio-src/studio.lock.html` en laat
de secret leeg. De build gebruikt dan de bestaande versleutelde versie.

## 9. Later naar de apex

Voor de uiteindelijke `brouwerijnooitgedacht.nl`:

- zet `domains` in `cloudflare.config.ts` op de apex (of voeg de apex als extra domain toe);
- bouw zonder `SITE_URL` (of met `SITE_URL=https://brouwerijnooitgedacht.nl`);
- verwijder de staging-noindex uit `public/_headers`;
- werk de DNS-cutover en MX-controles volgens [`cloudflare-deploy.md`](cloudflare-deploy.md) bij.

Raak MX, SPF, DKIM en DMARC nooit aan bij een website-cutover.
