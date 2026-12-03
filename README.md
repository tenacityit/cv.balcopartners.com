# cv.balcopartners.com

Horizontal-scroll CV site for Bobbi Koz Paley, served by GitHub Pages.

- `index.html` — one `<section class="panel">` per screen; long texts for the pop-out reader live in `<template id="t-…">` blocks at the bottom, opened by buttons with `data-open="…"`.
- `assets/style.css`, `assets/main.js` — layout, horizontal scrolling (wheel / arrows / swipe), reveal animations, pop-out reader.
- `assets/img/` — photos (extracted from the original CV PDFs).
- `assets/fonts/` — self-hosted Anton + Jost.
- `assets/Bobbi-Koz-Paley-CV.pdf` — the downloadable CV.
- `cv-source/` — HTML source of the CV PDF. Rebuild after edits with `node cv-source/build-pdf.js` (needs Playwright).
- `CNAME` — custom domain.
