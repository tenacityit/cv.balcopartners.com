# cv.balcopartners.com

Horizontal-scroll CV site for Bobbi Koz Paley. Static site (no build step), served by GitHub Pages from `main` at https://cv.balcopartners.com (custom domain set by `CNAME`; `.nojekyll` disables Jekyll).

## Structure
- `index.html` — one `<section class="panel">` per screen. Long texts for the pop-out reader live in `<template id="t-…">` blocks at the bottom, opened by buttons with `data-open="…"`.
- `assets/style.css`, `assets/main.js` — layout, horizontal scrolling (wheel / arrows / swipe), reveal animations, tile tilt/hover effects, pop-out reader.
- `assets/img/` — photos; `assets/fonts/` — self-hosted Anton + Jost; `assets/pops/` — pop-out content.
- `assets/Bobbi-Koz-Paley-CV.pdf` — downloadable CV, generated from `cv-source/cv.html`.

## Workflow
- Preview locally by serving the folder statically (e.g. `python3 -m http.server`); no install needed.
- Deploy = push to `main`; GitHub Pages publishes it. Commit small, working changes.
- After editing `cv-source/cv.html`, rebuild the PDF: `node cv-source/build-pdf.js` (needs Playwright + Chromium), then commit the updated PDF.
- Never remove or rename `CNAME` (it would break the custom domain).

## Conventions
- Keep it dependency-free: plain HTML/CSS/JS, fonts self-hosted.
- Check changes at desktop and mobile widths; horizontal scrolling must work with wheel, arrow keys and touch.
- This is a client's personal CV: don't change wording or facts without being asked.
