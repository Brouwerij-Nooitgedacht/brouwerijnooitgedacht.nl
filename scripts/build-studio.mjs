#!/usr/bin/env node
/**
 * Build the private Nooitgedacht Studio.
 *
 * - injects the brand fonts, design tokens (src/styles/tokens.css) and SVG logos
 *   (public/images/brand) into studio-src/studio.html
 * - encrypts the result with AES-256-GCM (PBKDF2-SHA256, 310k rounds)
 * - writes a self-contained lock screen to studio-src/studio.lock.html (served by src/pages/studio/index.astro)
 *
 * Usage:
 *   STUDIO_PASSWORD='...' npm run studio:build
 *   npm run studio:build -- --plain   # write an unencrypted copy to /tmp for testing
 *   node scripts/build-studio.mjs --optional  # keep existing output when no password is set
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'studio-src');
const OUT = path.join(ROOT, 'studio-src', 'studio.lock.html');
const ITERATIONS = 310_000;

// --- load .env (tiny, dependency-free) ------------------------------------
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
}

const args = new Set(process.argv.slice(2));
const optional = args.has('--optional');
const plain = args.has('--plain');
const password = process.env.STUDIO_PASSWORD || '';
const hasOutput = fs.existsSync(OUT);

// --- read + inject assets -------------------------------------------------
const font = (file) => fs.readFileSync(path.join(ROOT, 'public', 'fonts', file)).toString('base64');

let html = fs.readFileSync(path.join(SRC, 'studio.html'), 'utf8');

// --- design system --------------------------------------------------------
// The Studio takes its colours, type and logos from the same files as the site:
// src/styles/tokens.css (copied verbatim from Design System/Tokens) and
// public/images/brand/*.svg. Change a token there and rebuild; the Studio follows.
const tokensCss = fs.readFileSync(path.join(ROOT, 'src', 'styles', 'tokens.css'), 'utf8');
const tokens = {};
for (const m of tokensCss.matchAll(/--(nd-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
  tokens[m[1]] = m[2].trim();
}
// resolve var(--nd-…) references (beer trios point at the brand yellows)
for (const [k, v] of Object.entries(tokens)) {
  const ref = v.match(/^var\(--(nd-[a-z0-9-]+)\)$/);
  if (ref && tokens[ref[1]]) tokens[k] = tokens[ref[1]];
}
for (const k of ['nd-ink', 'nd-black', 'nd-white', 'nd-paper', 'nd-cream', 'nd-yellow', 'nd-yellow-soft', 'nd-yellow-pale', 'nd-yellow-deep']) {
  if (!/^#[0-9a-f]{6}$/i.test(tokens[k] || '')) {
    console.error(`✗ Token --${k} ontbreekt of is geen hex-kleur in src/styles/tokens.css`);
    process.exit(1);
  }
}

// SVG logos from public/images/brand. Width/height are added from the viewBox so
// the browser knows the logo's natural size; `recolor` turns every fill into one colour.
const brandSvg = (file, recolor) => {
  let svg = fs.readFileSync(path.join(ROOT, 'public', 'images', 'brand', file), 'utf8');
  svg = svg.replace(/<\?xml[^>]*>\s*/, '').replace(/<!--[\s\S]*?-->/g, '');
  const vb = svg.match(/viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"/);
  if (vb) {
    svg = svg.replace(/<svg\b([^>]*)>/, (tag, attrs) => {
      const clean = attrs.replace(/\s(width|height)="[^"]*"/g, '');
      return `<svg${clean} width="${vb[1]}" height="${vb[2]}">`;
    });
  }
  if (recolor) {
    svg = svg.replace(/fill:\s*#[0-9a-f]{3,6}/gi, `fill:${recolor}`).replace(/fill="#[0-9a-f]{3,6}"/gi, `fill="${recolor}"`);
    // paths without an explicit fill default to black: give the root the colour too
    svg = svg.replace(/<svg\b/, `<svg fill="${recolor}"`);
  }
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
};

const replacements = {
  __FONT_ITC_400__: font('itc-avant-garde-400.woff2'),
  __FONT_ITC_500__: font('itc-avant-garde-500.woff2'),
  __FONT_ITC_600__: font('itc-avant-garde-600.woff2'),
  __FONT_ITC_700__: font('itc-avant-garde-700.woff2'),
  __FONT_MONT_400__: font('montserrat-400.woff2'),
  __FONT_MONT_500__: font('montserrat-500.woff2'),
  __FONT_MONT_700__: font('montserrat-700.woff2'),
  __ND_TOKENS_CSS__: tokensCss.replace(/\/\*[\s\S]*?\*\//g, ''),
  __ND_TOKENS_JSON__: JSON.stringify(tokens),
  // wide one-line logo (as in the site header): ink, white, and colour-on-dark
  __LOGO_WIDE_INK__: brandSvg('nooitgedacht-logo-site.svg', tokens['nd-ink']),
  __LOGO_WIDE_WHITE__: brandSvg('nooitgedacht-logo-site.svg', tokens['nd-white']),
  __LOGO_WIDE_COLOR__: brandSvg('nooitgedacht-logo-site.svg'),
  // stacked logo: black, white, and colour-on-dark
  __LOGO_STACK_INK__: brandSvg('nooitgedacht-logo-zwart.svg', tokens['nd-ink']),
  __LOGO_STACK_WHITE__: brandSvg('nooitgedacht-logo-zwart.svg', tokens['nd-white']),
  __LOGO_STACK_COLOR__: brandSvg('nooitgedacht-logo-kleur-op-donker.svg'),
  __BUBBLES__: brandSvg('bubbels.svg'),
};

for (const [token, value] of Object.entries(replacements)) {
  html = html.split(token).join(value);
}

const leftover = html.match(/__[A-Z0-9_]+__/g);
if (leftover) {
  console.error(`✗ Niet alle placeholders zijn vervangen: ${[...new Set(leftover)].join(', ')}`);
  process.exit(1);
}

if (plain) {
  const target = '/tmp/nooitgedacht-studio-plain.html';
  fs.writeFileSync(target, html);
  console.log(`✓ Plaintext studio geschreven naar ${target} (${(html.length / 1024).toFixed(0)} kB)`);
  process.exit(0);
}

// --- password -------------------------------------------------------------
if (!password) {
  if (optional && hasOutput) {
    console.log('• STUDIO_PASSWORD ontbreekt — bestaande versleutelde studio blijft behouden.');
    process.exit(0);
  }
  console.error(
    '✗ STUDIO_PASSWORD ontbreekt.\n' +
      '  Zet hem in .env of geef hem mee: STUDIO_PASSWORD="..." npm run studio:build'
  );
  process.exit(1);
}

if (password.length < 8) {
  console.error('✗ Het wachtwoord moet minimaal 8 tekens zijn.');
  process.exit(1);
}

// --- encrypt --------------------------------------------------------------
const salt = crypto.randomBytes(16);
const iv = crypto.randomBytes(12);
const key = crypto.pbkdf2Sync(password.normalize('NFKC'), salt, ITERATIONS, 32, 'sha256');
const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
const ciphertext = Buffer.concat([cipher.update(html, 'utf8'), cipher.final()]);
const box = Buffer.concat([ciphertext, cipher.getAuthTag()]);

// sanity check: decrypt with the same password before writing
const verifyKey = crypto.pbkdf2Sync(password.normalize('NFKC'), salt, ITERATIONS, 32, 'sha256');
const decipher = crypto.createDecipheriv('aes-256-gcm', verifyKey, iv);
decipher.setAuthTag(box.subarray(-16));
const decrypted = Buffer.concat([decipher.update(box.subarray(0, -16)), decipher.final()]).toString('utf8');
if (decrypted !== html) {
  console.error('✗ Encryptie-verificatie mislukt; er is niets geschreven.');
  process.exit(1);
}

const payload = {
  v: 1,
  kdf: {
    name: 'PBKDF2',
    hash: 'SHA-256',
    iterations: ITERATIONS,
    salt: salt.toString('base64'),
  },
  cipher: {
    name: 'AES-GCM',
    iv: iv.toString('base64'),
    tagLength: 128,
  },
  box: box.toString('base64'),
};

let lock = fs.readFileSync(path.join(SRC, 'lock.html'), 'utf8');
lock = lock.replace('__PAYLOAD__', JSON.stringify(payload));
lock = lock.split('__ND_TOKENS_CSS__').join(replacements.__ND_TOKENS_CSS__);

if (lock.includes('__PAYLOAD__')) {
  console.error('✗ Payload-placeholder niet vervangen.');
  process.exit(1);
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, lock);

const kb = (n) => `${(n / 1024).toFixed(0)} kB`;
console.log(`✓ Studio versleuteld: ${path.relative(ROOT, OUT)}`);
console.log(`  plaintext ${kb(html.length)} → lock shell ${kb(lock.length)}`);
console.log(`  PBKDF2-SHA256 · ${ITERATIONS.toLocaleString('nl-NL')} rondes · AES-256-GCM`);
