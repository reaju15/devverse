// Redraws og.jpg, the link preview picture: node src/make-images.cjs
// Needs Playwright. Not part of the site build.
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
(async () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, f)).toString('base64');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>@font-face{font-family:B;src:url(data:font/woff2;base64,${read('fonts/baloo-2.woff2')})}
    body{margin:0;display:flex;height:630px;align-items:center;color:#1b2a52;font:38px/1.1 B;text-align:center}div{width:640px}</style>
    <div><img width="560" src="data:image/png;base64,${read('logo.png')}"><br>Chai packets, ready to brew</div>
    <img width="560" height="630" style="object-fit:cover" src="data:image/jpeg;base64,${read('product.jpg')}">`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(__dirname, 'og.jpg'), type: 'jpeg', quality: 85 });
  await browser.close();
})();
