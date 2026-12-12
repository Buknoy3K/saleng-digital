// Checks the subpages (case pages + "Who we build for" pages) match the new look and have no broken links.
// Needs the local server running: node serve.mjs   Then: node tests/subpages.check.mjs
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const BASE = process.argv[2] || 'http://127.0.0.1:8765/';
const PAGES = ['work/fresh-crops.html', 'work/doc-rena.html', 'work/ccdc.html', 'work/garcia.html',
  'work/auntie-analyn.html', 'work/virtual-office.html', 'business.html'];
const GROUPS = { org: 'Cooperatives', health: 'Schools and offices', retail: 'Shops and services',
  services: 'Schools and offices', make: 'Shops and services', other: 'Cooperatives', constructor: 'Cooperatives' };
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);

let fails = 0;
const bad = (page, why) => { fails++; console.log(`FAIL ${page}: ${why}`); };
const checked = new Set();

async function linkOk(url) {
  if (checked.has(url)) return true;
  const r = await fetch(url);
  if (r.ok) checked.add(url);
  return r.ok;
}

for (const page of PAGES) {
  const url = new URL(page, BASE);
  const r = await fetch(url);
  if (!r.ok) { bad(page, `does not load (${r.status})`); continue; }
  const html = await r.text();
  if (/site\.css/.test(html)) bad(page, 'still uses the old site.css');
  if (!/sub\.css/.test(html)) bad(page, 'does not use sub.css');
  if (/Book a free audit/i.test(html)) bad(page, 'still says "Book a free audit"');
  if (!/href="https:\/\/m\.me\/[^"]+"[^>]*>[\s\S]{0,200}?Message us/.test(html)) bad(page, 'no Message us link');
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
    const target = new URL(ref, url);
    if (!(await linkOk(target))) bad(page, `broken link ${ref}`);
  }
}

if (!CHROME) { console.log('FAIL: no Chrome or Edge found, so the group pages could not be checked.'); process.exit(1); }
// "Who we build for" pages are filled in by a script, so read them through a real browser.
for (const [type, name] of Object.entries(GROUPS)) {
  const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--virtual-time-budget=4000', '--dump-dom',
    new URL(`business.html?type=${type}`, BASE).href], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const h1 = (dom.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '';
  if (!h1.replace(/<[^>]+>/g, '').includes(name)) bad(`business.html?type=${type}`, `heading should say "${name}"`);
}

console.log(fails ? `\n${fails} problem(s).` : 'All subpage checks passed.');
process.exit(fails ? 1 : 0);
