---
type: architecture
tags: [architecture]
date: 2026-11-16
summary: "Architecture of Saleng Digital: A website for Saleng Digital"
links: ["[[Saleng Digital]]"]
---
# Saleng Digital Architecture

Project: [[Saleng Digital]]

## In one paragraph
A static site (plain files, no server program) in `C:\Users\User\Code\Saleng Digital`. Everything is on one long page (`index.html`) with six sections the menu scrolls to; the four client stories are separate pages in `work/`, and `business.html?type=<id>` shows our builds for one business type (filled in by `assets/js/biz.js`). They all share one stylesheet (`assets/css/site.css`) and one script (`assets/js/site.js`). The script draws the menu, footer and moving growth rings, and fills in the numbers from `assets/js/content.js`. It is hosted on GitHub Pages (repo Buknoy3K/saleng-digital, branch main) at saleng.digital; a push to main updates the live site.

## Diagram
```mermaid
flowchart LR
  C[content.js: phone, prices] --> S[site.js: menu, footer, rings]
  S --> P[index.html + 4 client story pages]
  CSS[site.css: Heartwood look] --> P
  I[assets/img: deck screenshots] --> P
```

## The parts
| Part | What it does | Built from | Where in the code |
|---|---|---|---|
| Pages | One home page with sections #services #work #pricing #about #contact; 4 client story pages | HTML | `index.html`, `work/*.html` |
| Look | Heartwood colours, type, layout | CSS | `assets/css/site.css` |
| Behaviour | Menu (highlights the section you are reading), footer, growth rings, giant word sizing, Work image preview, copy-number button | JavaScript | `assets/js/site.js` |
| First screen | Home page first screen: one 3D icon at a time (laptop, gear, card terminal, chat bubble, receipt, bolt) above "Saleng · Digital / Systems and automations / Built around how you work"; changes every 1.8 s, swipe or tap to change. Uses three.js 0.170 loaded from cdn.jsdelivr.net (needs internet; if it fails, the words still show) | JavaScript (module) | `assets/js/hero3d.js` (screen), `assets/js/icons3d.js` (3D icons and stage); `.intro` section and its CSS in `index.html` |
| Block models | Block-built isometric models that drop into place as they scroll in (and again when you come back): campfires on the 3 price cards (spark, flame, bonfire), builder and blocks above "Let's build yours." | JavaScript (SVG) | `assets/js/iso.js`; `ISO.mount()` in index.html fills every `data-iso="name"`; `data-build` = assemble, `data-rebuild` = again on return, `data-bob` = float; styles in the "Block by block" CSS block |
| Business types | The 6 business types (with descriptions and live-project counts), which builds belong to each, the little isometric 3D models and their looping animations (SVG), and fills in the business page | JavaScript | `assets/js/biz.js`; tiles in `index.html` #services; page `business.html?type=<id>` |
| Numbers | Phone, prices, "15 minutes", survey, blanks (`___`) | JavaScript | `assets/js/content.js` |
| Images | Client screenshots (demo data) and the photo of Doc. Rena's counter | WebP | `assets/img/` |

## How they connect
A visitor opens a page. `content.js` loads, then `site.js` adds the menu and footer, puts in the phone and prices, and starts the rings. Blanks still marked `___` show with an amber outline. The Call button stays off until the phone number is real.

## How to run and check
`node serve.mjs` in the code folder, then open http://127.0.0.1:8765/. All green means every page loads with no console errors, nothing scrolls sideways on a phone, and no link is broken.
