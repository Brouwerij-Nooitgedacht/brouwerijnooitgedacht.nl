# Email migration: brouwerijnooitgedacht.nl → Soverin

**Status:** planned · **Owner:** _tbd_ · **Target cutover:** before **January 2027**

Last verified against live DNS: **2026-12-11**. Re-check the "Current state" section before
executing — records and provider details may have changed since.

---

## 1. Why we're doing this

Google is removing Gmail's "Send as" for any address it does not host, together with Gmailify
and POP fetching ("Check mail from other accounts"), in **January 2027**.

From Google's own help page — <https://support.google.com/mail/answer/17101213>:

> **Send emails from third-party email address support ends:** The "Send as" feature allows you
> to send emails from a different address you own, such as work aliases or non-Gmail accounts.
> You will no longer be able to send mail from third-party email accounts in Gmail on the web or
> in the Gmail mobile apps.

Timeline: Q3 2026 announcement → Q3–Q4 2026 transition (new configurations already restricted) →
**January 2027 full removal**.

What keeps working (relevant to us):

| Still works | Impact |
|---|---|
| IMAP/SMTP access to Gmail from third-party clients | Gmail archive stays readable in Thunderbird/Apple Mail |
| Adding non-Google accounts in the **Gmail mobile app** | We can keep the Gmail app on phones, as a separate account |
| Forwarding from our provider into Gmail | Not needed after the move |

Consequence if we did nothing: replies to `info@` / `proost@` would silently go out from our
`@gmail.com` address, or fail. Not acceptable for a brewery brand.

---

## 2. Current state (verified 2026-12-11)

| Item | Value |
|---|---|
| DNS provider | **Cloudflare** (`dom.ns.cloudflare.com`, `amy.ns.cloudflare.com`) |
| Website | WordPress + LiteSpeed, proxied by Cloudflare — **hosted at bHosted** |
| Mail host | **bHosted** (NL) — *not* Gmail |
| MX | `10 mail.brouwerijnooitgedacht.nl`, `20 mx.bhosted.nl` |
| SPF | `v=spf1 a mx include:spf.bhosted.nl -all` |
| DKIM | at bHosted (per-domain key) |
| DMARC | **none — no `_dmarc` record exists** |
| Apex A | Cloudflare proxy IPs (172.67.152.51, 104.21.80.170) |

So the current setup is: bHosted mailboxes for `info@` / `proost@` → forwarded into a free Gmail
account → Gmail "Send as" over bHosted SMTP. **That last link is what breaks.**

Two problems worth fixing while we're in there:

1. **No DMARC.** Once we send directly from our own domain instead of relaying via Gmail/bHosted,
   missing policy is the classic cause of spam-foldering at Gmail/Outlook.
2. SPF uses `a` and `mx` mechanisms, which tie authentication to the (Cloudflare-proxied) website
   record. Replace with an explicit include.

---

## 3. Target state

**Soverin Mail Pro — 1 licence**, which provides one **shared mailbox**:

- Mailbox: `info@brouwerijnooitgedacht.nl`
- Aliases on it: `proost@` (plus any others: `brouwerij@`, `verkoop@`, …) — up to 100 addresses
- 50 GB shared mail storage, Nextcloud Groupware (webmail, calendar, contacts), Nextcloud Files
- 2–3 people work in the shared mailbox
- Hosted in the EU (NL), no scanning, no ads, IMAP/SMTP/POP + DANE/TLSA/DKIM/DMARC

**Cost:** €4/month per mailbox **excl. VAT**, billed yearly → ≈ **€48/yr + 21% VAT ≈ €58/yr**.
(VAT is reclaimable; the brewery is VAT-registered.)

Compare: Google Workspace Business Starter is ~€6.80/user/month ≈ €82/yr **per person** — and with
3 people that's ~€245/yr for the same "two addresses, one inbox" outcome.

**Kept as-is:** website hosting at bHosted, Cloudflare DNS, the free Gmail account (for Google
logins, YouTube, Play Store, etc.).

---

## 4. Access needed before starting

- [ ] **Cloudflare** account access for the `brouwerijnooitgedacht.nl` zone (DNS edits)
- [ ] **Registrar** access (whois login) — do **not** transfer the domain just for this; we only
      touch DNS. Confirm who holds the registrar login and add it to the password manager.
- [ ] **bHosted** control panel access (create mailbox passwords, read IMAP settings, later cancel
      only the mail product)
- [ ] **Gmail** account password (to remove send-as and set the auto-reply at the end)
- [ ] Payment method for Soverin

### Open questions for Soverin support (ask at signup)

1. Can the **shared mailbox** be accessed by 2–3 people with their **own credentials and 2FA**?
   (If it's one login only, use one shared login + per-device app passwords and note the tradeoff.)
2. Does the plan include a **catch-all** on our domain, so typo'd addresses don't vanish?
3. What is the current **DKIM selector and key** for our domain (we expect selector `soverin`)?
4. Is there a **mail import** tool we can point at the old bHosted IMAP account?

---

## 5. Execution plan

### Phase 0 — Freeze and back up (do first, no downtime)

- [ ] **Back up the Gmail account:** Google Takeout → select Mail → export as `.mbox`.
      Store the archive somewhere durable (not only on a laptop).
- [ ] **Back up the bHosted mailbox:** create a Thunderbird profile, add the IMAP account
      (`imap.bhosted.nl:993`, SSL/TLS), let it fully sync, then copy the profile directory aside.
      This is also the free fallback for Phase 5.
- [ ] **Inventory addresses:** list every address currently in use (website contact forms,
      invoices, KvK, Google Business Profile, Instagram/Facebook, email signatures, newsletters).
      Anything still pointing at the old setup gets updated in Phase 6.
- [ ] **Do not remove Gmail's "Send as" yet.** Google is already refusing *new* configurations;
      if we delete it now we cannot re-add it and we lose outbound mail until cutover.

### Phase 1 — Order Soverin

- [ ] Sign up for **Mail Pro**, 1 licence.
- [ ] Add domain `brouwerijnooitgedacht.nl` — choose **"I'll manage my own DNS"** (keep Cloudflare).
      Do not move nameservers to Soverin; Cloudflare is doing TLS + the website.
- [ ] Create the **shared mailbox** `info@brouwerijnooitgedacht.nl`.
- [ ] Add alias `proost@brouwerijnooitgedacht.nl` (+ any other aliases from the inventory).
- [ ] Enable **2FA** on the account; generate **app passwords** for each device/mail client.
- [ ] Note from the panel: the DKIM `p=` value (needed in Phase 2).

### Phase 2 — DNS at Cloudflare

MX TTL is already 300s, so changes propagate in minutes.

**Remove:**

- [ ] `MX 10 mail.brouwerijnooitgedacht.nl`
- [ ] `MX 20 mx.bhosted.nl`
- [ ] any `A`/`CNAME` for `mail` (if present)
- [ ] the old SPF TXT `v=spf1 a mx include:spf.bhosted.nl -all`
- [ ] any bHosted DKIM TXT(s) still in the zone

**Add / replace:**

| Type | Name | Value | Prio | Proxy |
|---|---|---|---|---|
| MX | `@` | `mx.soverin.net` | 10 | — |
| MX | `@` | `mx02.soverin.net` | 20 | — |
| MX | `@` | `mx03.soverin.net` | 30 | — |
| TXT | `@` | `v=spf1 include:soverin.net -all` | — | — |
| TXT | `soverin._domainkey` | `v=DKIM1; k=rsa; p=<from Soverin panel>` | — | — |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:dmarc@brouwerijnooitgedacht.nl; adkim=s; aspf=s; pct=100` | — | — |
| CNAME | `autoconfig` | `autoconfig.soverin.net` | — | DNS only |
| CNAME | `autodiscover` | `autodiscover.soverin.net` | — | DNS only |

- MX records must be **DNS only** (a proxied MX is invalid; Cloudflare blocks it anyway).
- A ready-to-import BIND file lives at `docs/dns/soverin.zone` — Cloudflare → DNS → **Import
  and Export** accepts it. Fill in the DKIM `p=` value first.
- `include:soverin.net` resolves to `v=spf1 ip4:185.233.34.0/24 ip6:2a10:de80::/32 -all`
  (verified 2026-12-11). `include:spf.soverin.net` also works — it redirects to the same.
- Keep `p=none` for now. We tighten to `quarantine`/`reject` in Phase 6.

Optional hardening, later, once mail flows: DNSSEC (Cloudflare one-click, then add the DS record at
the registrar) and MTA-STS. Not required for the migration.

### Phase 3 — Verify before switching clients

- [ ] Mail flow: send from an external Gmail and an Outlook address to both `info@` and `proost@`;
      confirm delivery in Soverin webmail.
- [ ] Outbound: log in to webmail as `info@`, send to Gmail/Outlook, check that Gmail shows
      "signed-by: brouwerijnooitgedacht.nl" and SPF/DKIM **pass** ("Show original").
- [ ] Repeat pretending to be `proost@` (From dropdown in webmail).
- [ ] Run <https://internet.nl/test-mail/> — target 100% on all tabs.
- [ ] Run <https://www.mail-tester.com> — target 9–10/10.
- [ ] DNS sanity check:

```bash
# MX should show only soverin hosts, in priority order 10/20/30
dig +short MX brouwerijnooitgedacht.nl

# exactly one SPF record, containing include:soverin.net
dig +short TXT brouwerijnooitgedacht.nl | grep spf1

# DKIM key present
dig +short TXT soverin._domainkey.brouwerijnooitgedacht.nl

# DMARC present
dig +short TXT _dmarc.brouwerijnooitgedacht.nl
```

> The free Gmail account must **not** be used to answer `info@` mail after cutover — replies would
> leave from `@gmail.com` and break brand/SPF alignment.

### Phase 4 — Clients (2–3 people)

Server settings:

| Protocol | Host | Port | Security |
|---|---|---|---|
| IMAP | `imap.soverin.net` | 993 | SSL/TLS |
| SMTP | `smtp.soverin.net` | 587 | STARTTLS (465 = SSL also works) |
| POP | `pop.soverin.net` | 995 | SSL/TLS |
| Webmail | `webmail.soverin.net` | 443 | — |

- Username = the **full email address**, never just `info`.
- Set up in Thunderbird / Apple Mail / Outlook, plus the **Gmail app on Android/iOS** by adding the
  account via *Add another account → Other* (this path survives the 2027 change).
- Use **app passwords** per device, not the main password.
- Add a shared calendar/address book in Nextcloud so the three of us see the same thing.
- Keep the personal `@gmail.com` account added alongside as a second account if anyone wants it —
  just never send *as* the brewery from it.

### Phase 5 — Migrate history

Order of preference:

1. **Soverin's own import tool** (ask support, see Open questions) — cleanest, server-side.
2. **`imapsync`** — precise, resumable, good for large mailboxes. Note it is licensed software for
   business use (small fee per mailbox); trial is fine for an initial run.

```bash
# bHosted -> Soverin, preserving folders and flags.
# Run once per address. Put passwords in files, not on the command line, in real use.
imapsync \
  --host1 imap.bhosted.nl   --ssl1 --port1 993 \
  --user1 info@brouwerijnooitgedacht.nl --password1 'BHOSTED-PASS' \
  --host2 imap.soverin.net  --ssl2 --port2 993 \
  --user2 info@brouwerijnooitgedacht.nl --password2 'SOVERIN-APPPASS' \
  --automap --addheader --skipsize --useheader 'Message-Id' \
  --logdir ./imapsync-logs --log

# Dry run first (no writes), to see what it would do:
#   add: --dry
# Re-run after cutover to catch stragglers; it only transfers what's new:
#   add: --delete2 --delete2foldersonly "Trash"   (only if you want Soverin to mirror deletes)
```

3. **Thunderbird drag-and-drop** — free, no licence, fine for a few GB. Copy folders from the
   bHosted account into the Soverin account in the folder pane.

Gmail archive: the Takeout `.mbox` can be imported into a local Thunderbird "Local Folders" mailbox
for reference. Don't push 10 years of Gmail into the new mailbox unless we actually want it there.

- [ ] Old bHosted mailbox left **reachable but not used** for ~1–2 weeks after cutover (it still
      answers on `imap.bhosted.nl` even though MX points elsewhere) so late/queued mail can be
      fetched manually.
- [ ] After that window, run Phase 5 again to sweep up anything that arrived late.

### Phase 6 — Retire the Gmail arrangement

- [ ] In Gmail → *Settings → Accounts and Import*: **remove** the `info@` / `proost@` entries under
      "Send mail as" and any POP/"Check mail from other accounts" entries.
- [ ] Remove any bHosted forwarding rule that still points at the Gmail address.
- [ ] Keep the Gmail account itself (Google logins, YouTube, Play Store, Analytics).
- [ ] Optional: Gmail auto-reply ("this address is no longer used, write to info@…") for a month,
      then leave it dormant.
- [ ] Update everything from the Phase 0 inventory: website contact form recipient, KvK, invoices,
      Google Business Profile, socials, newsletters, email signatures.
- [ ] After 2–4 weeks of clean DMARC reports: tighten `_dmarc` to `p=quarantine`, then `p=reject`.

### Phase 7 — Cleanup

- [ ] Cancel the bHosted **mail** product only. **Keep the hosting package** — the WordPress site
      with LiteSpeed runs there, and removing it takes the website down.
- [ ] Confirm nothing else on the domain still depends on bHosted mail (form mailers, cron jobs,
      WordPress SMTP plugins). If WordPress sends mail, point it at `smtp.soverin.net:587` with the
      `info@` app password, or install an SMTP plugin — otherwise order confirmations will fail
      SPF/DKIM.
- [ ] Store credentials in the password manager; document who holds Cloudflare, registrar, Soverin.
- [ ] Calendar reminder: re-run the internet.nl test in 3 months.

---

## 6. Rollback

DNS-only change, so rollback is cheap **until** bHosted mail is cancelled:

1. Restore the two old MX records (`mail.brouwerijnooitgedacht.nl` 10, `mx.bhosted.nl` 20).
2. Restore SPF `v=spf1 a mx include:spf.bhosted.nl -all` and the bHosted DKIM record.
3. Mail flows to bHosted again within the 300s TTL. Mail already delivered to Soverin stays there
   and can be copied back with the same `imapsync` command in reverse.

**Therefore:** do not cancel the bHosted mail product until Phases 3–6 have been stable for at
least two weeks.

---

## 7. Cost summary

| Item | Year 1 | Notes |
|---|---|---|
| Soverin Mail Pro, 1 licence | ≈€58 incl. VAT (€48 excl.) | shared mailbox, up to 100 addresses, 50 GB |
| bHosted hosting (keep) | unchanged | website only after cleanup |
| bHosted mail (cancel) | −€8 to −€16 | only after the two-week stable period |
| Gmail | €0 | keep the account, drop the aliases |
| **Net new spend** | **≈€45–55/yr** | no per-person fee |

Adding a second licence later (own login for a second person) = +€4/month excl. VAT.

---

## 8. Checklist (short form)

```
[ ] Takeout backup of Gmail            [ ] Soverin: 2FA + app passwords
[ ] Thunderbird backup of bHosted      [ ] Cloudflare: 3 MX + SPF + DKIM + DMARC + 2 CNAME
[ ] Address inventory                  [ ] Remove old MX/SPF/DKIM
[ ] Order Soverin, add domain          [ ] Test inbound/outbound, internet.nl, mail-tester
[ ] Create info@ + proost@ alias       [ ] Clients on desktop + Gmail app on phones
[ ] imapsync history                   [ ] Remove Gmail send-as, update all references
[ ] Wait 2 weeks                       [ ] Cancel bHosted MAIL only. Keep hosting.
[ ] DMARC -> quarantine -> reject
```
