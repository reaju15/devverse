// Redraws og.png and product.png from the illustrations: node src/make-images.cjs
// Needs Playwright. Not part of the site build.
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
(async () => {
  const { hero, packetFan } = await import('./art.mjs');
  const { default: site } = await import('../site.config.mjs');
  const font = fs.readFileSync(path.join(__dirname, 'fonts/baloo-2.woff2')).toString('base64');
  const logo = fs.readFileSync(path.join(__dirname, 'logo.png')).toString('base64');
  const css = `@font-face{font-family:B;src:url(data:font/woff2;base64,${font})}body{margin:0;color:#1b2a52;height:100vh;display:flex;align-items:center;justify-content:center}`;
  const shots = [
    ['og.png', 1200, 630, `<body style="background:linear-gradient(90deg,#fff 55%,#f0b35f 55%)"><div style="font:38px/1.1 B;width:660px;text-align:center"><img width="600" alt="${site.brand}" src="data:image/png;base64,${logo}"><br>Single-serve chai packet mix</div><div style="width:540px">${hero('')}</div>`],
    ['product.png', 1200, 1200, `<body style="background:#f0b35f"><div style="width:1100px">${packetFan(12)}</div>`],
  ];
  const browser = await chromium.launch();
  for (const [name, width, height, body] of shots) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(`<style>${css}</style>${body}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(__dirname, name) });
  }
  await browser.close();
})();
