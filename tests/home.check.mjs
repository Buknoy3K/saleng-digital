// Checks the home page first screen and its text sizes, at PC (1440px) and phone (390px) width.
// Needs the local server running: node serve.mjs   Then: node tests/home.check.mjs [url]
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const URL_ = process.argv[2] || 'http://127.0.0.1:8765/';
const HEADLINE = 'Software for the co-ops, schools and businesses of Benguet.';
const SENTENCE = 'Built around how you work.';
const MAX_SIZES = 6;   // display, heading, price, lead, body, small
const EDGE = 16;       // no text closer than this to the left or right screen edge
const DOTS_GAP = 6;    // phone: least empty px between the 3D icon and the dots under it
// fold: the headline must be on the first screen without scrolling. Every size: no first-screen words cut off.
const SCREENS = [{ name: 'PC', width: 1440, height: 900, mobile: false, fold: true }, { name: 'phone', width: 390, height: 844, mobile: true, fold: true },
  { name: 'small phone', width: 375, height: 667, mobile: true, fold: true }, { name: 'narrow phone', width: 360, height: 740, mobile: true, fold: true }, { name: 'laptop', width: 1280, height: 720, mobile: false, fold: true },
  { name: 'tablet', width: 820, height: 1180, mobile: true, fold: true }, { name: 'sideways tablet', width: 820, height: 513, mobile: false, fold: false }];
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);

let fails = 0;
const bad = (screen, why) => { fails++; console.log(`FAIL ${screen}: ${why}`); };
if (!CHROME) { console.log('FAIL: no Chrome or Edge found.'); process.exit(1); }

// --- a tiny Chrome remote-control client (Chrome DevTools Protocol over a WebSocket) ---
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'home-check-'))}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, no) => {
  let buf = '';
  chrome.stderr.on('data', d => { buf += d; const m = buf.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
  setTimeout(() => no(new Error('Chrome did not start')), 15000);
});
const ws = new WebSocket(wsUrl);
await new Promise(ok => ws.addEventListener('open', ok));
let nextId = 0; const waiting = new Map(); const errors = [];
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
});
const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
  const id = ++nextId; waiting.set(id, m => m.error ? no(new Error(m.error.message)) : ok(m.result));
  setTimeout(() => no(new Error(`Chrome did not answer ${method}`)), 30000);
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});
const sleep = ms => new Promise(ok => setTimeout(ok, ms));

// Runs inside the page: what the first screen says, the text sizes used, overlaps and edge gaps.
function probe(headline, sentence, edge) {
  const W = innerWidth, H = innerHeight;
  const shown = el => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } return true; };
  const intro = document.querySelector('.intro');
  const words = intro ? intro.innerText.replace(/\s+/g, ' ') : '';
  const lineOf = t => [...(intro?.querySelectorAll('h1,h2,p,a') || [])].find(e => e.innerText.replace(/\s+/g, ' ').trim() === t);
  const head = lineOf(headline), sent = lineOf(sentence);
  const inView = e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= H && r.width > 0; };
  // text sizes, as drawn (font size x any zoom), for every visible piece of text on the page
  const sizes = new Map(), nearEdge = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    const el = n.parentElement; if (!n.textContent.trim() || !el || el.closest('svg,script,style,[aria-hidden="true"]') || !shown(el)) continue;
    const px = Math.round(parseFloat(getComputedStyle(el).fontSize) * (el.currentCSSZoom || 1));
    if (!sizes.has(px)) sizes.set(px, n.textContent.trim().slice(0, 30));
    const range = document.createRange(); range.selectNodeContents(n);
    const clip = el.closest('[data-slides]')?.parentElement.getBoundingClientRect();   // the coop slide not showing is clipped off screen, not cut off
    for (const r of range.getClientRects()) if (r.width > 1 && !(clip && (r.right <= clip.left || r.left >= clip.right)) && (r.left < edge || r.right > W - edge)) { nearEdge.push(`"${n.textContent.trim().slice(0, 30)}" (${Math.round(Math.min(r.left, W - r.right))}px)`); break; }
  }
  // the 3D icon is drawn where the poster picture sits; its middle 60% is the icon itself
  const poster = document.querySelector('.intro-poster')?.getBoundingClientRect();
  const overlap = [];
  if (poster) {
    const ix = poster.width * .2, iy = poster.height * .2;
    const icon = { l: poster.left + ix, r: poster.right - ix, t: poster.top + iy, b: poster.bottom - iy };
    for (const e of intro.querySelectorAll('.intro-copy h1,.intro-copy h2,.intro-copy p,.intro-copy a')) {
      const r = e.getBoundingClientRect();
      if (r.left < icon.r && r.right > icon.l && r.top < icon.b && r.bottom > icon.t) overlap.push(e.innerText.trim().slice(0, 30));
    }
  }
  const box = intro?.getBoundingClientRect();
  const clipped = box ? [...intro.querySelectorAll('.intro-copy > *')].filter(e => { const r = e.getBoundingClientRect(); return r.bottom > box.bottom || r.top < box.top; }).map(e => e.innerText.trim().slice(0, 30)) : [];
  // phone: headline lines and room under the button
  const headLines = head ? Math.round(head.getBoundingClientRect().height / parseFloat(getComputedStyle(head).lineHeight)) : 0;
  const btn = intro?.querySelector('.intro-btn')?.getBoundingClientRect();
  const btnGap = btn && box ? Math.round(Math.min(box.bottom, H) - btn.bottom) : null;  // to the visible bottom of the first screen
  return { headLines, btnGap, clipped, words, head: !!head, headInView: !!head && inView(head), sent: !!sent, sentInView: !!sent && inView(sent),
    sizes: [...sizes].sort((a, b) => a[0] - b[0]), nearEdge, overlap };
}

// Runs inside the page on a screenshot of it: px of empty space between the lowest part of the 3D icon and the dots.
async function dotsGap(shot) {
  const img = new Image(); img.src = shot; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const top = Math.round(document.querySelector('.intro-dots').getBoundingClientRect().top);
  const bg = g.getImageData(5, top - 40, 1, 1).data;
  for (let y = top - 1; y > top - 200; y--) {
    const row = g.getImageData(0, y, img.width, 1).data;   // full width: wide icons can dip at their sides
    for (let i = 0; i < row.length; i += 4) if (Math.abs(row[i] - bg[0]) + Math.abs(row[i + 1] - bg[1]) + Math.abs(row[i + 2] - bg[2]) > 90) return top - 1 - y;
  }
  return 200;
}

// Runs inside the page: the coop panel slides sideways from Fresh Crops to the Coop OS demo while you scroll down.
// step 'start' reads the panel; step 'scroll' scrolls until the next panel touches the coop panel's bottom (end of the slide).
function slides(step) {
  const W = innerWidth, sec = document.querySelector('.p-coop'), track = sec?.querySelector('[data-slides]');
  const s = track ? [...track.children] : [];
  if (s.length !== 2) return { error: `coop panel should hold 2 slides (has ${s.length})` };
  const t = s[1].innerText;
  if (!/Coop OS/.test(t) || !/Demo/.test(t)) return { error: 'second slide should say "Coop OS" and "Demo"' };
  if (!s[1].querySelector('.crt img') || s[1].querySelector('.monitor, .tower')) return { error: 'Coop OS slide should show its screen in the retro TV, not the black PC' };
  if (step === 'scroll') {   // the panel first scrolls up and pins, then the slide plays: keep going until the next panel arrives
    const next = sec.nextElementSibling, gap = () => next.getBoundingClientRect().top - sec.getBoundingClientRect().bottom;
    for (let i = 0; i < 20 && gap() > 1; i++) scrollBy(0, Math.max(gap(), 50));
    return {};
  }
  const box = e => { const r = e.querySelector('.title').getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) }; };
  const a = box(s[0]), b = box(s[1]);
  const gold = +getComputedStyle(sec, '::before').opacity;   // the gold layer that fades in behind the Coop OS slide
  return { W, a, b, gold, onA: a.l >= 0 && a.r <= W, onB: b.l >= 0 && b.r <= W, under: b.t >= a.b };
}

try {
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Runtime.enable', {}, sessionId);
await send('Page.enable', {}, sessionId);

for (const s of SCREENS) {
  errors.length = 0;
  await send('Emulation.setDeviceMetricsOverride', { width: s.width, height: s.height, deviceScaleFactor: 1, mobile: s.mobile }, sessionId);
  await send('Page.navigate', { url: URL_ }, sessionId);
  await sleep(3500);  // page, fonts and the 3D icon
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(${probe})(${JSON.stringify(HEADLINE)},${JSON.stringify(SENTENCE)},${EDGE})`, returnByValue: true }, sessionId);
  const label = `${s.name} ${s.width}px`;
  if (exceptionDetails) { bad(label, `page check crashed: ${exceptionDetails.exception?.description || exceptionDetails.text}`); continue; }
  const p = result.value;
  if (!p.head) bad(label, `first screen does not show the headline "${HEADLINE}"`);
  else if (s.fold && !p.headInView) bad(label, 'headline is not fully on the first screen');
  if (!p.sent) bad(label, `first screen does not show "${SENTENCE}"`);
  else if (s.fold && !p.sentInView) bad(label, 'sentence is not fully on the first screen');
  if (s.mobile && s.width < 768 && p.headLines > 2) bad(label, `headline takes ${p.headLines} lines (most 2 on a phone)`);
  if (p.btnGap === null) bad(label, 'first screen has no Message us button');
  else if (s.mobile && s.width < 768 && p.btnGap < 56) bad(label, `button only ${p.btnGap}px above the bottom of the first screen (least 56)`);
  if (p.clipped.length) bad(label, `first-screen words cut off: ${p.clipped.join(', ')}`);
  if (p.sizes.length > MAX_SIZES) bad(label, `${p.sizes.length} text sizes (most ${MAX_SIZES}): ${p.sizes.map(([px, t]) => `${px}px "${t}"`).join(', ')}`);
  if (p.overlap.length) bad(label, `text over the 3D icon: ${p.overlap.join(', ')}`);
  if (p.nearEdge.length) bad(label, `text within ${EDGE}px of the edge: ${p.nearEdge.slice(0, 5).join(', ')}`);
  if (s.mobile && s.width < 768) {   // phones: watch the icons change for 10 s; none may come within DOTS_GAP px of the dots
    let least = Infinity;
    for (let i = 0; i < 25; i++) {
      const { data } = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
      const r = await send('Runtime.evaluate', { expression: `(${dotsGap})('data:image/png;base64,${data}')`, awaitPromise: true, returnByValue: true }, sessionId);
      if (r.exceptionDetails || typeof r.result?.value !== 'number') { least = NaN; break; }
      least = Math.min(least, r.result.value); await sleep(400);
    }
    if (Number.isNaN(least)) bad(label, 'icon-to-dots check could not measure (dots missing or page error)');
    else if (least < DOTS_GAP) bad(label, `3D icon comes ${least}px from the dots (least ${DOTS_GAP})`);
  }
  {   // coop panel: Fresh Crops first; after scrolling through it, the Coop OS demo is on screen
    const run = async step => (await send('Runtime.evaluate', { expression: `(${slides})('${step}')`, returnByValue: true }, sessionId)).result.value;
    const a = await run('start');
    if (a.error) bad(label, a.error);
    else {
      if (!a.onA || a.onB) bad(label, 'coop panel should start on Fresh Crops');
      if (!(a.gold < .1)) bad(label, `coop panel should start forest green (gold layer ${a.gold})`);
      await run('scroll'); await sleep(600);
      const b = await run('start');
      if (!b.onB || b.onA) bad(label, `after scrolling, the Coop OS demo should be on screen (title at ${b.b.l}..${b.b.r}px of ${b.W})`);
      if (!(b.gold > .9)) bad(label, `coop panel should turn gold behind the Coop OS demo (gold layer ${b.gold})`);
    }
  }
  if (s.name === 'PC' || s.name === 'phone') {   // reduce motion: no sliding, the two slides sit one under the other
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, sessionId);
    await send('Page.navigate', { url: URL_ }, sessionId); await sleep(2500);
    const r = (await send('Runtime.evaluate', { expression: `(${slides})('start')`, returnByValue: true }, sessionId)).result.value;
    if (!r.error && !(r.onA && r.onB && r.under)) bad(label, 'reduce motion: both coop slides should show, one under the other');
    await send('Emulation.setEmulatedMedia', { features: [] }, sessionId);
  }
  for (const e of errors) bad(label, `script error: ${e}`);
  console.log(`${label}: ${p.sizes.length} text sizes (${p.sizes.map(([px]) => px).join(', ')})`);
}

} catch (e) { bad('check', e.message); } finally { ws.close(); chrome.kill(); }
console.log(fails ? `\n${fails} problem(s).` : 'All home checks passed.');
process.exit(fails ? 1 : 0);
