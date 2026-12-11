# Deploying on Cloudflare — what we need to set up

> **Current status (2026-12-11):** the repo is set up for a **Worker** on
> `nieuw.brouwerijnooitgedacht.nl` via `cloudflare.config.ts` and the `cf` CLI. See
> [`cloudflare-worker-subdomain.md`](cloudflare-worker-subdomain.md). This document is the later
> **Pages/apex cutover** plan; if the Worker also serves the apex, adapt the phases below. The old
> `wrangler.toml` has been removed; for the Pages route use the dashboard or add a Wrangler config.

**Goal:** serve `brouwerijnooitgedacht.nl` as a static site from **Cloudflare Pages**, replacing the
current WordPress origin at bHosted — without touching the mail records.

Companion docs: [`email-migration.md`](email-migration.md) (mail) · [`dns/soverin.zone`](dns/soverin.zone)
(DNS records). Read those before you start deleting DNS records — the apex zone carries both
website *and* mail.

Last verified: **2026-12-11**.

---

## 1. What we're actually deploying

The build is 100% static (`output: 'static'` in `astro.config.mjs`) — no SSR, no adapters, no
Functions, no environment secrets, no database. Verified on 2026-12-11:

| Metric | Value | Cloudflare Pages limit (Free) | Headroom |
|---|---|---|---|
| Pages built | 11 | — | — |
| Files in `dist/` | 117 | 20,000 | 0.6% used |
| Total size | 3.3 MB | — | — |
| Largest file | 0.3 MB (`images/hero-proeven.webp`) | 25 MiB per file | 1.2% used |
| Build time | ~3 s | 20 min timeout | — |
| Header rules | 7 header lines | 100 | ok |
| Redirect rules | 10 | 2,000 static + 100 dynamic | ok |

Asset health checks run against the build: **15/15 referenced images exist**, no case-sensitivity
mismatches, all 10 redirect targets resolve to a real page. `dist/_headers`, `dist/_redirects` and
`dist/404.html` are all produced.

**Cost:** the Free plan covers this comfortably (500 builds/month, unlimited bandwidth, free TLS).

---

## 2. Current state (before we start)

| Item | Value |
|---|---|
| Git remote | `github.com/Brouwerij-Nooitgedacht/brouwerijnooitgedacht.nl` |
| Branch | `main` |
| Local Node | v24 (⚠ not pinned — see §3) |
| DNS zone | Cloudflare (`dom` / `amy.ns.cloudflare.com`) |
| Apex A records | `172.67.152.51`, `104.21.80.170` — **proxied**, origin = bHosted WordPress |
| `www` record | none |
| Mail | `MX 10 mail.brouwerijnooitgedacht.nl`, `MX 20 mx.bhosted.nl` (migrating — see email doc) |

> ⚠️ **The apex zone is shared.** Website records (A/CNAME) and mail records (MX/TXT) live in the
> same place. Every change in this document touches **website records only**. Never delete MX, SPF,
> DKIM or DMARC while doing a deploy.

Repo state right now: only `README.md` is committed; `src/`, `public/`, `docs/`, config files are
all still untracked. **Git-integrated deploys need these committed first** (§3).

---

## 3. Phase 0 — Repo readiness

- [ ] Commit the site. `.pi/` is local agent state and must **not** be committed:

```bash
printf '\n.pi/\n' >> .gitignore
git add -A
git commit -m "Static Astro site: pages, content, components, deploy docs"
git push -u origin main
```

- [ ] Pin the Node version so local and build-image behaviour match. Local is v24, Astro needs
      ≥ 20.3; Cloudflare's current build image defaults to Node 22. Pick **one** of:

```bash
# Option A — commit a version file (recommended, applies everywhere incl. CI)
echo "22" > .nvmrc

# Option B — set NODE_VERSION=22 in the Pages project settings (dashboard only)
```

- [ ] Confirm the gate is green before the first deploy: `npm run check` → 0 errors, 0 warnings,
      0 hints.
- [ ] Confirm `npm run build` works from a clean clone (`rm -rf node_modules dist && npm ci && npm run build`).

Nothing in the build requires secrets. There is **no** `.env` to configure.

---

## 4. Phase 1 — Create the Pages project

**Dashboard → Workers & Pages → Create application → Pages → Connect to Git.**

| Setting | Value |
|---|---|
| Repository | `Brouwerij-Nooitgedacht/brouwerijnooitgedacht.nl` |
| Production branch | `main` |
| Framework preset | **Astro** |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (default) |
| Environment variables | `NODE_VERSION=22` (if not using `.nvmrc`) |

Notes:

- For the Pages route, add a Wrangler config with `pages_build_output_dir = "./dist"` (the repo
  currently uses `cloudflare.config.ts` for the Worker). Git integration gives previews and
  auto-deploy on push, which is what we want for a content site.
- Do **not** add `astro check` to the build command unless you want a red build on type errors;
  it's currently clean, but it roughly doubles build time. Keep it in CI/local instead.
- First build runs automatically. You get `https://<project>.pages.dev` — the project name in
  the Pages project is `brouwerij-nooitgedacht`.

### Alternative: direct upload from a laptop

```bash
npx wrangler login                 # once
npx wrangler pages project create brouwerij-nooitgedacht --production-branch main   # once
npx wrangler pages deploy dist      # build + upload dist/
```

Fine for a one-off, but every deploy then comes from someone's machine — prefer Git.

---

## 5. Phase 2 — Verify on `*.pages.dev` (before any DNS change)

Do all of this against the `pages.dev` URL first. This is the whole point of a staged cutover.

- [ ] Home page, all 11 routes, and `/av` load.
- [ ] Custom 404: request a garbage path, expect `404` status and the site's own `404.html`, not a
      Cloudflare error page.
- [ ] Security headers from `public/_headers` are present:

```bash
curl -sI https://<project>.pages.dev | grep -iE 'x-content-type-options|x-frame-options|referrer-policy|permissions-policy'
```

- [ ] Cache headers behave: `/_astro/*` immutable 1 year, images 30 days, HTML `max-age=0`.

```bash
curl -sI https://<project>.pages.dev/_astro/$(ls dist/_astro | head -1) | grep -i cache-control
curl -sI https://<project>.pages.dev/ | grep -i cache-control
```

- [ ] Redirects from `public/_redirects` fire as 301s:

```bash
for p in /winkel /winkelwagen /afrekenen /product-categorie/bier /tinkerbock-ontwikkelen-en-brouwen /privacybeleid; do
  printf '%-38s ' "$p"; curl -so /dev/null -w '%{http_code} -> %{redirect_url}\n' "https://<project>.pages.dev$p"
done
```

- [ ] Sitemap + robots: `/sitemap-index.xml` lists `sitemap-0.xml`, and `/av` is **absent** from it.
- [ ] Canonicals point at `https://brouwerijnooitgedacht.nl/...` (not `pages.dev`) — correct, since
      `site` in `astro.config.mjs` is unchanged.
- [ ] Lighthouse / mobile pass on home + `/bieren`. Bubbles must respect
      `prefers-reduced-motion` (DevTools → Rendering → emulate).

---

## 6. Phase 3 — Custom domain + DNS cutover

**Before you touch DNS, do this:** record the current origin IP.

- [ ] In the bHosted control panel, note the server IP behind the website. Cloudflare's proxy hides
      it, and after cutover you cannot recover it from DNS. Rollback (§10) depends on it.

Then:

- [ ] **Workers & Pages → project → Custom domains → Set up a custom domain** →
      `brouwerijnooitgedacht.nl` → Continue.
- [ ] Cloudflare will offer to **replace the existing proxied A records** with a flattened CNAME to
      `<project>.pages.dev`. Accept. Because the zone is on Cloudflare, apex flattening is handled
      for you — no A records needed.
- [ ] Confirm the MX/TXT records are untouched (compare against §2 and the email doc).
- [ ] Decide on `www` — there is **no `www` record today**. Either:

  **Option A (recommended): redirect `www` → apex**, one canonical hostname, no duplicate content.
  1. DNS → add `CNAME www → brouwerijnooitgedacht.nl`, **proxied** (orange cloud).
  2. Rules → **Redirect Rules** → Create rule:
     - When: `http.host eq "www.brouwerijnooitgedacht.nl"`
     - Then: **Static** redirect → `https://brouwerijnooitgedacht.nl` + *preserve query string*, **301**.

  **Option B:** add `www.brouwerijnooitgedacht.nl` as a **second custom domain** on the Pages
  project. Then `/winkel` etc. keep working on both hosts, but you serve duplicate content unless
  you also add a canonical/redirect — Option A is cleaner.

- [ ] Verify the live domain now serves Pages, not WordPress:

```bash
curl -sI https://brouwerijnooitgedacht.nl | grep -iE '^(server|cf-cache-status|x-litespeed-cache)'
# Expect: server: cloudflare, and NO x-litespeed-cache header (that header = still bHosted)
```

- [ ] Re-run the whole §5 checklist against the real domain.
- [ ] Check that mail still flows (send yourself a message from outside) — that proves the MX change
      in the email doc didn't collide with the website cutover.

---

## 7. Phase 4 — Zone settings worth setting

| Setting | Where | Value / why |
|---|---|---|
| SSL/TLS mode | SSL/TLS → Overview | **Full (strict)** — general default; Pages hostnames have no origin, but keep the zone strict for any other proxied record |
| Always Use HTTPS | SSL/TLS → Edge Certificates | **On** (free, one click) |
| HSTS | SSL/TLS → Edge Certificates | Enable **after** go-live is stable, with a short `max-age` (e.g. 6 months). ⚠ one-way door — browsers pin it. All subdomains must be HTTPS-only first (webmail at Soverin is). |
| Brotli | Speed → Optimization | On (default) |
| Early Hints | Speed → Optimization | On — cheap win for a static site |
| Rocket Loader | Speed → Optimization | **Off** — the site is already minimal JS; Rocket Loader adds a script shim and can break Svelte islands |
| Auto Minify | — | Retired by Cloudflare; do nothing. Astro already minifies. |
| Caching → Browser Cache TTL | Caching → Configuration | Leave **"Respect Existing Headers"** so `public/_headers` wins |
| Cache Rules | Caching → Cache Rules | Not needed. Default behaviour (no HTML edge-caching, assets by extension) plus `_headers` is correct. |
| Development Mode | Caching | Only for a few minutes while debugging; it bypasses edge cache |

Deliberately **not** doing: Argo, image resizing (images are pre-sized `.webp`), Workers on top,
Rocket Loader, Auto Minify, "Cache Everything" page rules.

---

## 8. Phase 5 — Observability and protection

- [ ] **Web Analytics** (Cloudflare dashboard → Analytics → Web Analytics): cookieless, no banner
      needed, one JS snippet or automatic injection for proxied zones. This is the only analytics we
      should add — the site ships zero trackers today and that's a feature.
- [ ] **Protect preview deployments** (optional but sensible): Workers & Pages → project →
      Settings → enable **Access policy** on `*.pages.dev`, so preview URLs aren't public. Zero Trust
      free tier covers a small team. Google/browser indexing of `pages.dev` is limited by the
      canonical tags anyway.
- [ ] **Uptime monitor**: Cloudflare Notifications → add a Health Check / uptime alert for
      `https://brouwerijnooitgedacht.nl`, e-mail to `info@`.
- [ ] Optional: `internet.nl` test on the domain (HTTPS + mail) — nice single scoreboard for both
      projects, screenshot it for the brewery.

---

## 9. Phase 6 — Decommission the old hosting

Only after the live domain has been stable for **2–4 weeks**, and only *after* the mail migration in
`email-migration.md` is complete (the bHosted package currently bundles both).

- [ ] Confirm no requests still hit the WordPress origin (Cloudflare → Analytics → filter by
      hostname/path; check `_redirects` covers old URLs that still get traffic).
- [ ] Check for orphaned WordPress assets people still link to (old `/wp-content/uploads/*` files).
      If those URLs matter, add 301s to `public/_redirects` **before** cancelling.
- [ ] Cancel the **webhosting** part at bHosted; keep the domain registration where it is (or
      transfer later — not required for Pages, since DNS is already on Cloudflare).
- [ ] Keep `docs/dns/` and this doc updated with what actually happened.

---

## 10. Rollback

Two independent levels:

**A. Bad deploy, DNS fine** — Workers & Pages → project → Deployments → pick the last good one →
**Rollback**. Atomic, seconds, no DNS involved. Deployments are retained 30 days / 100 most recent.

**B. Bad cutover, need the old site back** — requires the origin IP captured in §6:

1. DNS → delete the apex CNAME to `<project>.pages.dev`.
2. Re-add `A @ → <bHosted origin IP>`, **proxied**.
3. Propagation is immediate (Cloudflare is authoritative, TTL 300).
4. The WordPress site comes back; SSL mode Full (strict) requires a valid cert on the origin
   (bHosted provides one).

Because rollback B dies the moment bHosted hosting is cancelled, keep the old hosting paid until the
site has been stable for a while.

---

## 11. Day-2 runbook

| Task | How |
|---|---|
| Deploy a change | Push to `main` → automatic build + deploy (~1 min) |
| Preview a branch | Push any other branch → unique preview URL on the PR |
| Manual deploy (Pages) | `npx wrangler pages deploy dist` |
| Force a rebuild | Dashboard → Deployments → **Retry build** |
| Purge cache | Rarely needed (hashed `/_astro/*` filenames + HTML revalidate). Caching → Purge if you must. |
| Add a redirect | Edit `public/_redirects` (301s) — needs a deploy, keep old WooCommerce rules |
| Add a page | New `src/pages/*.astro` + content entry (see `AGENTS.md`) |

### Build failure triage

| Symptom | Likely cause |
|---|---|
| `getEntry(...) is undefined` / thrown error | Missing or renamed Markdown file in `src/content/paginas/` — the build fails by design |
| Zod error on frontmatter | Field name/type doesn't match `src/content.config.ts` |
| `Unsupported engine` / odd syntax errors | Node version drift — set `NODE_VERSION=22` or commit `.nvmrc` |
| 404 on an image in prod but works locally | Case-sensitive filesystem on the builder. Local macOS is case-insensitive; match the filename exactly. |
| Redirect works locally, not in prod | `_redirects` not in `public/`, or deployed elsewhere (it must end up in `dist/`) |
| Headers missing | Same for `public/_headers`; check with `curl -I` against `pages.dev` |

---

## 12. Checklist (short form)

```
[ ] Commit site; .pi/ ignored; push to main
[ ] Pin Node (22) via .nvmrc or NODE_VERSION
[ ] npm run check → 0/0/0 ; npm run build clean
[ ] Create Pages project (Git), Astro preset, dist
[ ] Verify on *.pages.dev: routes, 404, headers, cache, redirects, sitemap
[ ] RECORD bHosted origin IP (rollback insurance)
[ ] Add custom domain; accept A-record replacement
[ ] www → apex redirect rule (301, proxied CNAME)
[ ] Verify live domain has no x-litespeed-cache
[ ] Zone: Full (strict), Always Use HTTPS, Early Hints, Rocket Loader off
[ ] HSTS + Web Analytics + uptime alert
[ ] Wait 2-4 weeks → cancel bHosted webhosting
```
