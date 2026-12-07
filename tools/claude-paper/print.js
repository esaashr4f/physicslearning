const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const frag = fs.readFileSync(process.argv[2], 'utf8'); const TITLE = process.argv[4] || 'AS Physics A: everything to know'; const SUB = process.argv[5] || 'OCR H156 · definitions, facts, equations, graphs, practicals, marking rules';
  const css = `@page { size: A4; margin: 11mm 10mm 12mm; }
  body { font-family: "Liberation Sans", Arial, sans-serif; font-size: 8.3pt; line-height: 1.32; color: #111; margin: 0; }
  header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.5pt solid #111; padding-bottom: 3pt; margin-bottom: 6pt; }
  header h1 { font-size: 15pt; margin: 0; } header span { font-size: 8pt; color: #555; }
  main { column-count: 2; column-gap: 7mm; column-rule: 0.4pt solid #ccc; }
  section { margin: 0 0 6pt; }
  h2 { font-size: 10pt; margin: 6pt 0 3pt; padding: 2pt 4pt; background: #1f2a44; color: #fff; break-after: avoid; }
  h3 { font-size: 8.8pt; margin: 5pt 0 2pt; color: #1f2a44; break-after: avoid; border-bottom: 0.5pt solid #bbb; }
  p { margin: 0 0 3pt; } .small { font-size: 8pt; }
  ul.tight { margin: 0 0 3pt; padding-left: 11pt; } ul.tight li { margin: 0 0 2pt; break-inside: avoid; }
  dl.defs { margin: 0; } dl.defs dt { font-weight: bold; margin-top: 2.5pt; break-after: avoid; } dl.defs dd { margin: 0 0 0 7pt; break-inside: avoid; }
  .not { font-weight: bold; color: #b3261e; font-size: 7.4pt; text-transform: uppercase; letter-spacing: .04em; }
  table { border-collapse: collapse; width: 100%; margin: 2pt 0 4pt; font-size: 7.8pt; break-inside: auto; }
  td, th { border: 0.5pt solid #999; padding: 1.5pt 3pt; vertical-align: top; text-align: left; } th { background: #eef1f6; }
  tr { break-inside: avoid; } table.eq td { width: 33%; }
  b { font-weight: bold; }
  .tag { display: inline-block; width: 9pt; font-weight: bold; } .tag.w { color: #b3261e; } .tag.r { color: #1e7a3c; }
  ul.wr { list-style: none; padding: 0; margin: 0 0 3pt; } ul.wr li { margin: 0 0 3pt; break-inside: avoid; }
  table.nm td:first-child { width: 45%; color: #8a1c14; } .spec { font-weight: normal; font-size: 8pt; opacity: .8; }`;
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent(`<html><head><meta charset="utf-8"><style>${css}</style></head><body><header><h1>${TITLE}</h1><span>${SUB}</span></header><main>${frag}</main></body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: process.argv[3], format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:7pt;width:100%;text-align:center;color:#666;font-family:Liberation Sans,Arial">' + TITLE + ' · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>', margin: { top: '11mm', bottom: '13mm', left: '10mm', right: '10mm' } });
  await b.close(); })();
