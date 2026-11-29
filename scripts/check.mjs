// Lint-style checks for a no-build app: run with `npm run lint`.
// 1. The app's inline <script> and every lib/*.js parse (syntax check with node --check).
// 2. Every file the service worker caches exists, and every lib/*.js is cached and loaded by index.html.
// 3. Every $('id') the script uses exists in the HTML (catches typos that only fail on a phone).
// 4. No API keys committed.
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const problems = [];
const tmp = mkdtempSync(join(tmpdir(), 'sgcheck-'));

// 1. syntax
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
if (!inline.length) problems.push('index.html: no inline <script> found');
inline.forEach((code, i) => {
  const f = join(tmp, `inline-${i}.js`); writeFileSync(f, code);
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { problems.push(`index.html inline script ${i}: ${String(e.stderr || e.message).trim()}`); }
});
const libs = readdirSync(join(root, 'lib')).filter((f) => f.endsWith('.js'));
for (const f of [...libs.map((l) => join('lib', l)), 'sw.js']) {
  try { execFileSync(process.execPath, ['--check', join(root, f)], { stdio: 'pipe' }); } catch (e) { problems.push(`${f}: ${String(e.stderr || e.message).trim()}`); }
}

// 2. service worker + script tags
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
const files = JSON.parse((sw.match(/const FILES = (\[[^\]]*\])/) || [])[1]?.replace(/'/g, '"') || '[]');
for (const f of files) if (f !== './' && !existsSync(join(root, f))) problems.push(`sw.js caches a missing file: ${f}`);
for (const l of libs) {
  if (!files.includes(`./lib/${l}`)) problems.push(`sw.js does not cache ./lib/${l} (the app would break offline)`);
  if (!html.includes(`src="lib/${l}"`)) problems.push(`index.html does not load lib/${l}`);
}

// 3. element ids
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
const used = new Set([...inline.join('\n').matchAll(/\$\('([A-Za-z0-9_-]+)'\)/g)].map((m) => m[1]));
for (const id of used) if (!ids.has(id)) problems.push(`index.html: $('${id}') is used but no element has id="${id}"`);
const dup = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]).filter((x, i, a) => a.indexOf(x) !== i);
for (const d of new Set(dup)) problems.push(`index.html: duplicate id="${d}"`);

// 4. secrets
const all = [html, sw, ...libs.map((l) => readFileSync(join(root, 'lib', l), 'utf8'))].join('\n');
if (/AIza[0-9A-Za-z_-]{30,}/.test(all)) problems.push('A Google API key appears to be committed. Remove it.');
if (/\b(sk|rk|pk)_(live|test)_[0-9A-Za-z]{10,}/.test(all)) problems.push('A payment key appears to be committed. Remove it.');

if (problems.length) { console.error('✗ ' + problems.join('\n✗ ')); process.exit(1); }
console.log(`✓ checks passed (${inline.length} inline script, ${libs.length} lib files, ${used.size} element ids, ${files.length} cached files)`);
