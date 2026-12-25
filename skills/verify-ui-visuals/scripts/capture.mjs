#!/usr/bin/env node
// Optional helper for verify-ui-visuals: deterministic viewport screenshot via Playwright.
// Requires playwright or playwright-core from the project, cwd, --modules <dir>, or NODE_PATH.

import { createRequire } from 'node:module';
import { mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

function fail(msg, code = 1) {
  if (msg) console.error(`capture: ${msg}`);
  process.exit(code);
}

function usage(msg) {
  if (msg) console.error(`capture: ${msg}`);
  console.error(
    'Usage: node capture.mjs --url <url> --out <file.png> --viewport <WxH> ' +
      '[--dsf 1] [--wait-for <selector>] [--modules <dir>]',
  );
  process.exit(2);
}

const argv = process.argv.slice(2);
const opts = { dsf: 1 };
const roots = [];

for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-h' || a === '--help') usage();
  if (a === '--url' || a === '--out' || a === '--viewport' || a === '--wait-for') {
    const val = argv[++i];
    if (!val) usage(`${a} requires a value`);
    const key = a.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase());
    opts[key] = val;
    continue;
  }
  if (a === '--dsf') {
    opts.dsf = Number(argv[++i]);
    if (!Number.isFinite(opts.dsf) || opts.dsf <= 0) fail('--dsf must be a positive number', 2);
    continue;
  }
  if (a === '--modules') {
    const dir = argv[++i];
    if (!dir) fail('--modules requires a directory', 2);
    roots.push(path.resolve(dir));
    continue;
  }
  usage(`unknown argument ${a}`);
}

if (!opts.url || !opts.out || !opts.viewport) {
  usage('--url, --out and --viewport are required');
}
const match = /^(\d+)x(\d+)$/i.exec(opts.viewport);
if (!match) usage('--viewport must be WxH, for example 1440x900');
const width = Number(match[1]);
const height = Number(match[2]);

const searchRoots = [
  ...roots,
  process.cwd(),
  ...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean),
];

async function loadPlaywright() {
  const errors = [];
  for (const name of ['playwright', 'playwright-core']) {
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
        const pw = mod?.default ?? mod;
        if (pw?.chromium) return pw;
      } catch (e) {
        if (e && (e.code === 'ERR_REQUIRE_ESM' || e.code === 'ERR_REQUIRE_ASYNC_MODULE')) {
          const mod = await import(pathToFileURL(resolved).href);
          const pw = mod.default ?? mod;
          if (pw?.chromium) return pw;
        }
        errors.push(`${root}: ${e?.message ?? e}`);
      }
    }
  }
  fail(
    'missing Playwright. Install playwright or playwright-core in the project ' +
      '(npm i -D playwright && npx playwright install chromium), or pass --modules <dir containing ' +
      `node_modules>. Searched: ${searchRoots.join(', ')}` +
      (errors.length ? ` Errors: ${errors.join('; ')}` : ''),
  );
}

const pw = await loadPlaywright();
const outPath = path.resolve(opts.out);
mkdirSync(path.dirname(outPath), { recursive: true });

const browser = await pw.chromium.launch({ headless: true });
try {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: opts.dsf,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(opts.url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.addStyleTag({
    content:
      '*, *::before, *::after { animation: none !important; transition: none !important; ' +
      'caret-color: transparent !important; scroll-behavior: auto !important; }',
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  if (opts.waitFor) {
    await page.waitForSelector(opts.waitFor, { state: 'visible', timeout: 15000 });
  }
  await page.screenshot({
    path: outPath,
    fullPage: false,
    animations: 'disabled',
    caret: 'hide',
  });
  const bytes = statSync(outPath).size;
  let urlPath = String(opts.url).split(/[?#]/)[0];
  try {
    urlPath = new URL(opts.url).pathname;
  } catch {
    /* keep path-only fallback */
  }
  console.log(
    JSON.stringify(
      {
        urlPath,
        out: outPath,
        viewport: { width, height },
        deviceScaleFactor: opts.dsf,
        waitFor: opts.waitFor ?? null,
        bytes,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
