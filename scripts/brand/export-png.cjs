// Render the PNG exports of the RedZaap logo from the SVGs in public/brand.
// Needs Playwright with Chromium (not a project dependency):
//   npx playwright install chromium   (if it isn't already installed)
//   node scripts/brand/export-png.cjs
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..', '..');
const brand = join(root, 'public', 'brand');
const jobs = [
  ['redzaap-app-icon.svg', 180, 180, join(root, 'app', 'apple-icon.png')],
  ['redzaap-app-icon.svg', 512, 512, join(brand, 'redzaap-app-icon-512.png')],
  ['redzaap-mark.svg', 512, 512, join(brand, 'redzaap-mark-512.png')],
  ['redzaap-logo.svg', 1032, 256, join(brand, 'redzaap-logo-1032.png')],
];

(async () => {
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [svg, w, h, out] of jobs) {
  const data = readFileSync(join(brand, svg)).toString('base64');
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${data}" width=${w} height=${h} style="display:block">`);
  await page.screenshot({ path: out, omitBackground: true });
  console.log('wrote', out);
}
await browser.close();
})();
