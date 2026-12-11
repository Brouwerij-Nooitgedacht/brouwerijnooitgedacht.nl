#!/usr/bin/env node
/**
 * Rollup 4 ships its parser as a platform-specific optional dependency.
 * npm sometimes leaves the wrong one behind (or none at all) when a project
 * is moved between macOS, Linux and Docker. This script checks the binding
 * for the current machine and fetches only that package when it is missing.
 *
 * It deliberately avoids `npm install <pkg>` in the project: that can prune
 * unrelated packages. Instead it downloads the tarball with `npm pack` and
 * copies the package into node_modules.
 *
 * Runs from `postinstall`, `predev` and `prebuild`.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import process from 'node:process';

const require = createRequire(import.meta.url);
const soft = process.argv.includes('--soft');

function linuxLibc() {
  if (process.platform !== 'linux') return '';
  try {
    return process.report?.getReport()?.header?.glibcVersionRuntime ? 'gnu' : 'musl';
  } catch {
    return 'gnu';
  }
}

function packageName() {
  const { platform, arch } = process;
  if (platform === 'darwin') return `@rollup/rollup-darwin-${arch}`;
  if (platform === 'win32') return `@rollup/rollup-win32-${arch}-msvc`;
  if (platform === 'linux') return `@rollup/rollup-linux-${arch}-${linuxLibc()}`;
  if (platform === 'freebsd' || platform === 'openbsd') return `@rollup/rollup-${platform}-${arch}`;
  return null;
}

const name = packageName();
if (!name) process.exit(0);

// Requiring the package validates that the .node binary can load on this
// OS/architecture, not just that the directory exists.
try {
  require(name);
  process.exit(0);
} catch {
  // Missing, or built for another platform.
}

let version = 'latest';
try {
  version = require('rollup/package.json').version;
} catch {
  // rollup itself is not installed yet; latest is fine.
}

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rollup-native-'));
const [scope, shortName] = name.split('/');
const dest = path.join(process.cwd(), 'node_modules', scope, shortName);

console.log(`[rollup] Fetching ${name}@${version} for ${process.platform}/${process.arch}…`);

try {
  execFileSync(npm, ['pack', `${name}@${version}`, '--pack-destination', tmp], {
    stdio: 'inherit',
  });

  const tarball = fs.readdirSync(tmp).find((file) => file.endsWith('.tgz'));
  if (!tarball) throw new Error('npm pack produced no tarball');

  execFileSync('tar', ['-xzf', path.join(tmp, tarball), '-C', tmp], { stdio: 'inherit' });

  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(path.join(tmp, 'package'), dest, { recursive: true });

  // Validate in a fresh process (Node caches the initial failed resolution).
  execFileSync(process.execPath, ['-e', `require(${JSON.stringify(name)})`], {
    cwd: process.cwd(),
    stdio: 'inherit',
  });

  console.log(`[rollup] ${name} ready.`);
} catch {
  console.error(
    `\n[rollup] Could not install ${name}.\n` +
      'Run this on the machine where you start the dev server:\n\n' +
      '  rm -rf node_modules package-lock.json && npm install\n'
  );
  process.exit(soft ? 0 : 1);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
