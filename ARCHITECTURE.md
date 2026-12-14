# Saleng Digital architecture
<!-- One screen. Plain words. Updated by /done whenever parts or connections change. -->

## In one paragraph
A static site (plain files, no server program, no database) hosted on GitHub Pages (repo Buknoy3K/saleng-digital, branch `main`) at saleng.digital; a push to `main` updates the live site. The browser loads the HTML page, its style sheet and a few small scripts. The home page carries its own styles; every other page shares `assets/css/sub.css`.

## Diagram
```mermaid
flowchart LR
  H[index.html + inline styles] --> X[hero3d.min.js: 3D first screen]
  H --> SC[showcase.js: phone bar, count-ups]
  W[work/*.html case pages] --> SUB[sub.css + sub.js]
  B[business.html?type=] --> SUB
  B --> BZ[biz.js: 3 groups]
  IMG[assets/img] --> H & W & B
```

## The parts
| Part | What it does | Where |
|---|---|---|
| Home page | 3D first screen, 3 systems, Who we build for, How we build + Pricing, quotes, contact | `index.html` (styles inside) |
| 3D first screen | One 3D icon at a time; three.js is bundled in, nothing loads from another server | `assets/js/hero3d.js`, `icons3d.js` → built into `hero3d.min.js` |
| Showcase helpers | Phone Message/Call bar, price count-ups | `assets/js/showcase.js` |
| Case pages | One page per system ("See the build"); kiosk and Virtual Office pages exist but are not linked from home | `work/*.html` |
| Who we build for | 3 groups: Cooperatives (`org`), Schools and offices (`health`), Shops and services (`retail`); old types `services`, `make` redirect | `business.html` + `assets/js/biz.js` |
| Subpage look | Colours, type, top bar, gallery, fade-in | `assets/css/sub.css`, `assets/js/sub.js` |
| Images | Client screenshots (demo data only) and photos | `assets/img/` (WebP) |

## Where data lives
No stored data. Words and prices are in the HTML; the group lists are in `biz.js`.

## Risky spots
- Editing `hero3d.js`/`icons3d.js` does nothing until `npm run build:3d`; the icon's place must match the `.intro-poster` CSS (same media queries).
- PC pages are drawn at 67% (`html{zoom:.67}`), in both `index.html` and `sub.css`.
- Home page text sizes come only from the `--t-*` scale at the top of `index.html` (6 sizes); adding a new size fails `tests/home.check.mjs`.
- Coop screenshots must never show the real address, CDA registration or TIN.

## How to run and check
- Run: `node serve.mjs`, then open http://127.0.0.1:8765/
- Test: `node tests/home.check.mjs` (green: "All home checks passed.") and `node tests/subpages.check.mjs` (green: "All subpage checks passed."). Screens: taste-skill `inspect.mjs <url> --widths 1440,390` with no script errors.
