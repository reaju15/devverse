// Redraws og.png and product.png from the illustrations: node src/make-images.cjs
// Needs Playwright. Not part of the site build.
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
(async () => {
  const { hero, packetFan } = await import('./art.mjs');
  const { default: site } = await import('../site.config.mjs');
  const font = fs.readFileSync(path.join(__dirname, 'fonts/yatra-one.woff2')).toString('base64');
  const css = `@font-face{font-family:Y;src:url(data:font/woff2;base64,${font})}body{margin:0;background:#ffb800;color:#3a0d2e;height:100vh;display:flex;align-items:center;justify-content:center}`;
  const shots = [
    ['og.png', 1200, 630, `<div style="font:66px/1.1 Y;width:540px;box-sizing:border-box;white-space:nowrap;padding-left:40px">${site.brand}<div style="font-size:34px;margin-top:24px">Single-serve chai packet mix</div></div><div style="width:590px">${hero('')}</div>`],
    ['product.png', 1200, 1200, `<div style="width:1100px">${packetFan(12)}</div>`],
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
