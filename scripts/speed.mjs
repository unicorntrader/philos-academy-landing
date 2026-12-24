#!/usr/bin/env node
// Weekly speed check. Lighthouse mobile defaults: simulated slow 4G, 4x CPU slowdown.
//   node scripts/speed.mjs                     measure the live site and add the result to SPEED-LOG.md
//   node scripts/speed.mjs --no-log            measure without writing to the log
//   node scripts/speed.mjs --no-log /faq       measure chosen pages only
// Needs Google Chrome. npx downloads Lighthouse the first time.
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SITE = 'https://www.philomastery.com';
const PAGES = ['/', '/modules', '/faq'];
const RUNS = 3;
const TARGET = 2.5; // seconds until the main content shows (LCP)

const args = process.argv.slice(2);
const chosen = args.filter(a => a.startsWith('/'));
const dir = mkdtempSync(join(tmpdir(), 'speed-'));
const median = xs => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const rows = [];

for (const page of chosen.length ? chosen : PAGES) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const out = join(dir, 'run.json');
    execFileSync('npx', ['-y', 'lighthouse@13.9.1', SITE + page, '--only-categories=performance',
      '--output=json', '--output-path=' + out, '--chrome-flags=--headless=new', '--quiet'], { stdio: 'ignore' });
    runs.push(JSON.parse(readFileSync(out, 'utf8')).audits);
  }
  const m = key => median(runs.map(a => a[key].numericValue));
  const heaviest = runs[0]['network-requests'].details.items
    .sort((a, b) => b.transferSize - a.transferSize).slice(0, 3)
    .map(f => `${new URL(f.url).pathname.split('/').pop() || '(page)'} ${Math.round(f.transferSize / 1024)} KB`);
  const lcp = m('largest-contentful-paint') / 1000;
  rows.push(`| ${page} | ${lcp.toFixed(2)}s | ${(m('interactive') / 1000).toFixed(2)}s | ${m('cumulative-layout-shift').toFixed(3)} | ${Math.round(m('total-byte-weight') / 1024)} KB | ${lcp < TARGET ? 'pass' : 'MISS'} | ${heaviest.join(', ')} |`);
  console.log(rows.at(-1));
}
rmSync(dir, { recursive: true, force: true });

if (!args.includes('--no-log') && !chosen.length) {
  const day = new Date().toISOString().slice(0, 10);
  appendFileSync(new URL('../SPEED-LOG.md', import.meta.url),
    `\n## ${day}, live site\n\n| Page | Main content | Fully loaded | Layout shift | Weight | Target ${TARGET}s | Heaviest files |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
}
