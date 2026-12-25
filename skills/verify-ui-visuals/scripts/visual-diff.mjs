#!/usr/bin/env node
// Optional helper for verify-ui-visuals: pixel diff with masks and JSON metrics.
// Requires pixelmatch + pngjs from the project, cwd, --modules <dir>, or NODE_PATH.

import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

function fail(msg, code = 1) {
  if (msg) console.error(`visual-diff: ${msg}`);
  process.exit(code);
}

function usage(msg) {
  if (msg) console.error(`visual-diff: ${msg}`);
  console.error(
    'Usage: node visual-diff.mjs <reference.png> <actual.png> <diff.png> ' +
      '[--threshold 0.1] [--mask x,y,w,h]... [--modules <dir>] [--json]',
  );
  process.exit(2);
}

const argv = process.argv.slice(2);
const positional = [];
const roots = [];
const masks = [];
let threshold = 0.1;

for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--json') continue;
  if (a === '-h' || a === '--help') usage();
  if (a === '--threshold') {
    threshold = Number(argv[++i]);
    if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
      fail('--threshold must be a number between 0 and 1', 2);
    }
    continue;
  }
  if (a === '--mask') {
    const raw = argv[++i];
    const parts = String(raw ?? '').split(',').map(Number);
    if (!raw || parts.length !== 4 || parts.some((n) => !Number.isFinite(n) || n < 0)) {
      fail('--mask must be x,y,w,h with non-negative numbers', 2);
    }
    masks.push({ x: parts[0], y: parts[1], w: parts[2], h: parts[3] });
    continue;
  }
  if (a === '--modules') {
    const dir = argv[++i];
    if (!dir) fail('--modules requires a directory', 2);
    roots.push(path.resolve(dir));
    continue;
  }
  if (a.startsWith('--')) usage(`unknown option ${a}`);
  positional.push(a);
}

if (positional.length !== 3) usage('expected <reference.png> <actual.png> <diff.png>');
const [refPath, actPath, diffPath] = positional;
const searchRoots = [
  ...roots,
  process.cwd(),
  ...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean),
];

async function loadDep(name) {
  for (const root of searchRoots) {
    let req;
    let resolved;
    try {
      req = createRequire(path.join(root, 'index.js'));
      resolved = req.resolve(name);
    } catch {
      continue;
    }
    try {
      const mod = req(name);
      return mod?.default ?? mod;
    } catch (e) {
      if (e && (e.code === 'ERR_REQUIRE_ESM' || e.code === 'ERR_REQUIRE_ASYNC_MODULE')) {
        const mod = await import(pathToFileURL(resolved).href);
        return mod.default ?? mod;
      }
      fail(`failed to load "${name}" from ${root}: ${e?.message ?? e}`);
    }
  }
  fail(
    `missing dependency "${name}". Install it in the target project or a shared dir ` +
      `(for example: npm install --no-save pixelmatch pngjs) and pass --modules <dir containing ` +
      `node_modules>. Searched: ${searchRoots.join(', ')}`,
  );
}

const pixelmatchMod = await loadDep('pixelmatch');
const pngMod = await loadDep('pngjs');
const pixelmatch = typeof pixelmatchMod === 'function' ? pixelmatchMod : pixelmatchMod?.default;
const PNG = pngMod?.PNG ?? pngMod?.default?.PNG;
if (typeof pixelmatch !== 'function' || !PNG?.sync) {
  fail('loaded pixelmatch/pngjs modules have an unexpected shape');
}

const ref = PNG.sync.read(readFileSync(refPath));
const act = PNG.sync.read(readFileSync(actPath));
if (ref.width !== act.width || ref.height !== act.height) {
  fail(
    `dimension mismatch: reference ${ref.width}x${ref.height}, actual ${act.width}x${act.height}; ` +
      'capture at the Figma frame size/export scale',
  );
}

const { width, height } = ref;
const totalPixels = width * height;
const maskFlags = new Uint8Array(totalPixels);
for (const m of masks) {
  const x0 = Math.max(0, Math.floor(m.x));
  const y0 = Math.max(0, Math.floor(m.y));
  const x1 = Math.min(width, Math.floor(m.x + m.w));
  const y1 = Math.min(height, Math.floor(m.y + m.h));
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) maskFlags[y * width + x] = 1;
  }
}

let maskedPixels = 0;
for (let i = 0; i < totalPixels; i++) {
  if (!maskFlags[i]) continue;
  maskedPixels++;
  const o = i * 4;
  ref.data[o] = ref.data[o + 1] = ref.data[o + 2] = 0;
  ref.data[o + 3] = 255;
  act.data[o] = act.data[o + 1] = act.data[o + 2] = 0;
  act.data[o + 3] = 255;
}

const diff = new PNG({ width, height });
const changedPixels = pixelmatch(ref.data, act.data, diff.data, width, height, { threshold });
writeFileSync(diffPath, PNG.sync.write(diff));

const unmaskedPixels = totalPixels - maskedPixels;
const metrics = {
  reference: refPath,
  actual: actPath,
  diff: diffPath,
  width,
  height,
  threshold,
  masks,
  totalPixels,
  maskedPixels,
  unmaskedPixels,
  changedPixels,
  changedRatio:
    unmaskedPixels > 0 ? Number((changedPixels / unmaskedPixels).toFixed(6)) : 0,
};
console.log(JSON.stringify(metrics, null, 2));
