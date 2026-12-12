# Saleng Digital website

The studio's own site: cream, forest green and one gold accent. Plain HTML, CSS and JS. No build step, so what you see in the folder is what goes live.

One exception: the 3D first screen. Edit `assets/js/hero3d.js` or `icons3d.js`, then run `npm install` (once) and `npm run build:3d` to rebuild `assets/js/hero3d.min.js`, which is the file the page actually loads (three.js is bundled inside, so nothing comes from another server). `assets/img/hero-poster.webp` is a still of the first icon shown until the 3D draws, and instead of it on data saver or 2G: re-take it with `make-poster.mjs` if the first icon changes.

## Pages
- `index.html`: the home page (3D first screen, 3 systems, Who we build for, How we build + Pricing, quotes, contact). Its styles are inside the file.
- `work/*.html`: one page per system we built ("See the build"). Kiosk and Virtual Office pages exist but are not linked from the home page.
- `business.html?type=org|health|retail`: the "Who we build for" groups. The words and which systems show live in `assets/js/biz.js`.

## Edit
- **Subpage look** (all `work/` pages and `business.html`): `assets/css/sub.css`. Fade-in on scroll: `assets/js/sub.js`.
- **Images**: `assets/img/` (demo data only, WebP).

## Check
With the local server running: `node tests/subpages.check.mjs` checks every subpage loads, uses the new look, has Message us, has no broken links, and that each group page shows the right group.

## Run locally
```
node serve.mjs
```
Open http://127.0.0.1:8765/. If that port is taken: `node serve.mjs . 8766`.

## Going live
GitHub Pages, like the pitch deck. Nothing is pushed until Wayne asks.
