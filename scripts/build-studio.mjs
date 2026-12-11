#!/usr/bin/env node
/**
 * Build the private Nooitgedacht Studio.
 *
 * - injects the brand fonts + logos into studio-src/studio.html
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
const read = (file) => fs.readFileSync(path.join(SRC, file));
const base64 = (file) => read(file).toString('base64');
const font = (file) => fs.readFileSync(path.join(ROOT, 'public', 'fonts', file)).toString('base64');
const image = (file, mime) => `data:${mime};base64,${base64(file)}`;

let html = fs.readFileSync(path.join(SRC, 'studio.html'), 'utf8');

const replacements = {
  __FONT_ITC_400__: font('itc-avant-garde-400.woff2'),
  __FONT_ITC_500__: font('itc-avant-garde-500.woff2'),
  __FONT_ITC_600__: font('itc-avant-garde-600.woff2'),
  __FONT_ITC_700__: font('itc-avant-garde-700.woff2'),
  __FONT_MONT_400__: font('montserrat-400.woff2'),
  __FONT_MONT_500__: font('montserrat-500.woff2'),
  __FONT_MONT_700__: font('montserrat-700.woff2'),
  __FONT_CAVEAT_600__: font('caveat-600.woff2'),
  __LOGO_BLACK__: image('logo-black.webp', 'image/webp'),
  __LOGO_WHITE__: image('logo-white.webp', 'image/webp'),
  __LOGO_STACK__: image('logo-black-square.webp', 'image/webp'),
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
