// node preview.js in.svg|in.html out.png  -> renders an SVG (or HTML fragment) at 2x on white for checking
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [inp, out] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 2 });
  await p.setContent(`<html><body style="margin:16px;background:#fff;font:14.5px 'Liberation Sans',Arial">${fs.readFileSync(inp, 'utf8')}</body></html>`);
  const el = await p.$('body > *'); await el.screenshot({ path: out }); await b.close(); })();
