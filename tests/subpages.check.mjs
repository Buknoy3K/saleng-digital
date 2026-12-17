// Checks the subpages (case pages + "Who we build for" pages) match the new look and have no broken links.
// Needs the local server running: node serve.mjs   Then: node tests/subpages.check.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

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

// The CCDC piece shows Registrar OS (not the old Document Generator), on its own screenshots, everywhere it appears.
{
  const text = async p => (await fetch(new URL(p, BASE))).text();
  const home = await text('index.html'), biz = await text('assets/js/biz.js'), ccdc = await text('work/ccdc.html');
  for (const [p, src] of [['index.html', home], ['assets/js/biz.js', biz], ['work/ccdc.html', ccdc]]) {
    if (/document generator/i.test(src)) bad(p, 'still says "Document generator"');
    if (!/Registrar OS/.test(src)) bad(p, 'does not say "Registrar OS"');
    if (/docgen|ccdc-(?:doc|home|transcript|otr|gwa|portal|graduation|sls)/.test(src)) bad(p, 'still shows an old DOC GEN picture');
  }
  if (!/<h1 class="title">Registrar OS\.<\/h1>/.test(ccdc)) bad('work/ccdc.html', 'heading should be "Registrar OS."');
  const panel = (home.match(/<!-- 3 ·[\s\S]*?<\/section>/) || [''])[0];
  if (!/Registrar OS\./.test(panel) || !/Half an hour of typing\. Now, seconds\./.test(panel)) bad('index.html', 'panel 3 should say "Registrar OS." with the same line');
  const og = (home.match(/property="og:image" content="https:\/\/saleng\.digital\/([^"]+)"/) || [])[1];
  if (!og || !/regos-/.test(og)) bad('index.html', 'share picture should be a Registrar OS picture');
  else if (!(await linkOk(new URL(og, BASE)))) bad('index.html', `share picture ${og} is missing`);
  const shots = ccdc.match(/regos-[\w-]+\.webp/g) || [];
  if (new Set(shots).size < 7) bad('work/ccdc.html', `should show at least 7 Registrar OS pictures (has ${new Set(shots).size})`);

  // Every page of Registrar OS: 4 labelled sections, the Students app, and one finished paper per document type.
  for (const [id, title] of [['requests', 'Requests'], ['students', 'Students'], ['documents', 'Documents'], ['papers', 'Finished papers']]) {
    const sec = (ccdc.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`)) || [''])[0];
    if (!sec) { bad('work/ccdc.html', `no "${title}" section (id="${id}")`); continue; }
    if (!new RegExp(`<h2[^>]*>${title}`).test(sec)) bad('work/ccdc.html', `"${id}" section should be headed "${title}"`);
    if (!/regos-[\w-]+\.webp/.test(sec)) bad('work/ccdc.html', `"${title}" section has no pictures`);
  }
  for (const s of ['regos-students', 'regos-student', 'regos-sf10'])
    if (!ccdc.includes(`${s}.webp`)) bad('work/ccdc.html', `missing Students picture ${s}.webp`);
  const DOCS = ['grades', 'transcript', 'enrollment', 'grades_enrollment', 'graduation', 'grade_equivalency', 'gwa',
    'pending_id', 'cmi', 'first_gen', 'pce', 'transfer', 'otr', 'earned_units', 'sf10'];
  for (const d of DOCS)
    if (!ccdc.includes(`regos-paper-${d}.webp`)) bad('work/ccdc.html', `no finished paper for ${d} (regos-paper-${d}.webp)`);
  // Every picture opens full size when clicked.
  for (const [, img] of ccdc.matchAll(/<figure class="shot">([\s\S]*?)<\/figure>/g)) {
    const src = (img.match(/<img src="([^"]+)"/) || [])[1];
    if (src && !img.includes(`<a href="${src}"`)) bad('work/ccdc.html', `${src} does not open full size when clicked`);
  }
  // New Registrar OS look (2026-12-17): the board and Requests pictures are retaken; the Documents section stays as it was (Wayne's rule).
  const OLD = '4fe1701';   // last commit with the old-look pictures
  const same = f => { try { return execFileSync('git', ['show', `${OLD}:assets/img/${f}.webp`]).equals(readFileSync(`assets/img/${f}.webp`)); } catch { return false; } };
  for (const f of ['regos-board', 'regos-requests', 'regos-board-open', 'regos-request', 'regos-step-build', 'regos-step-release', 'regos-step-claimed', 'regos-history'])
    if (same(f)) bad(`assets/img/${f}.webp`, 'still the old Registrar OS look');
  for (const f of ['regos-documents', 'regos-certificate', 'regos-otr', 'regos-transfer'])
    if (!same(f)) bad(`assets/img/${f}.webp`, 'Documents section picture changed (it must stay as it was)');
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
