// Renders cv-source/cv.html to assets/Bobbi-Koz-Paley-CV.pdf
// Usage: node cv-source/build-pdf.js   (needs Playwright + Chromium)
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const src = 'file://' + path.join(__dirname, 'cv.html');
  const out = path.join(__dirname, '..', 'assets', 'Bobbi-Koz-Paley-CV.pdf');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(src, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
  await browser.close();
  console.log('wrote', out);
})();
