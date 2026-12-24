// Typesets a coverage paper JSON into an OCR-style question paper PDF and mark scheme PDF,
// and writes the crop regions (page, y0, y1 in PDF points) for every part.
// usage: node typeset.js p1.json outdir
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');

const META = {
  1: { code: 'Paper 1', title: 'Modelling physics', date: 'Claude Paper', instr: 'Section A: answer all the questions. Section B: answer all the questions.', time: '2 hours 15 minutes' },
  2: { code: 'Paper 2', title: 'Exploring physics', date: 'Claude Paper', instr: 'Section A: answer all the questions. Section B: answer all the questions.', time: '2 hours 15 minutes' },
  3: { code: 'Paper 3', title: 'Unified physics', date: 'Claude Paper', instr: 'Answer all the questions.', time: '1 hour 30 minutes' },
};

const CSS = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #fff; }
body { font-family: "Liberation Sans", Arial, Helvetica, sans-serif; font-size: 14.67px; line-height: 1.28; color: #000; -webkit-print-color-adjust: exact; }
.page { position: relative; width: 794px; height: 1123px; overflow: hidden; page-break-after: always; break-after: page; }
.page.land { width: 1123px; height: 794px; }
.pno { position: absolute; top: 58px; left: 0; right: 0; text-align: center; font-weight: bold; font-size: 16px; }
.foot { position: absolute; bottom: 44px; left: 67px; font-size: 9.5px; }
.turn { position: absolute; bottom: 42px; right: 67px; font-weight: bold; font-size: 14.67px; }
.body { position: absolute; top: 100px; left: 67px; width: 660px; }
p { margin: 0 0 14px; }
.blk { position: relative; padding-left: 33px; }
.qn { position: absolute; left: 0; top: 0; font-weight: bold; }
.pl { position: absolute; left: 0; font-weight: bold; }
.pl2 { position: absolute; left: 33px; font-weight: bold; }
.ind { padding-left: 0; }
.ind2 { padding-left: 40px; }
.fig { margin: 4px 0 16px; }
.fig svg { display: block; max-width: 100%; height: auto; }
table.t, .blk table { border-collapse: collapse; margin: 2px 0 16px; }
.blk table th, .blk table td { border: 1px solid #000; padding: 5px 12px; text-align: center; font-size: 14px; }
table.t th, table.t td { border: 1px solid #000; padding: 5px 12px; text-align: center; font-size: 14px; }
table.t th { font-weight: bold; }
.eq { margin: 0 0 14px 0; }
.frac { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; margin: 0 2px; font-size: 0.95em; }
.frac > span:first-child { border-bottom: 1px solid #000; padding: 0 2px 1px; }
.frac > span:last-child { padding: 1px 2px 0; }
.ov { border-top: 1px solid #000; padding-top: 1px; }
.opts { margin: 0 0 14px; }
.opts div { display: flex; gap: 22px; margin-bottom: 10px; }
.opts b { width: 14px; }
.ya { display: flex; align-items: center; justify-content: space-between; margin: 12px 0 18px; }
.ya span.box { display: inline-block; width: 26px; height: 26px; border: 1px solid #000; margin-left: 12px; vertical-align: middle; }
.mk { font-weight: bold; }
.lines { margin: 6px 0 16px; }
.lines .ln { height: 34px; border-bottom: 1.4px dotted #000; margin-right: 46px; }
.lines .last { display: flex; align-items: flex-end; }
.lines .last .ln { flex: 1; margin-right: 12px; }
.lines .last .mk { width: 34px; text-align: right; }
.calc { margin: 0 0 16px; }
.ansl { display: flex; justify-content: flex-end; align-items: baseline; gap: 6px; margin-top: 10px; white-space: nowrap; }
.ansl .dots { display: inline-block; width: 230px; border-bottom: 1.4px dotted #000; transform: translateY(-3px); }
.ansl .mk { width: 34px; text-align: right; }
.endq { text-align: right; margin: -6px 0 16px; }
.sec { text-align: center; font-weight: bold; margin: 0 0 6px; }
.secsub { text-align: center; margin: 0 0 30px; }
.end { text-align: center; font-weight: bold; margin-top: 30px; }
/* cover */
.cov { position: absolute; inset: 0; }
.cov .t1 { position: absolute; top: 120px; left: 67px; font-size: 25px; font-weight: bold; }
.cov .t2 { position: absolute; top: 160px; left: 67px; font-size: 19px; font-weight: bold; }
.cov .t3 { position: absolute; top: 196px; left: 67px; font-size: 16px; }
.cov .t4 { position: absolute; top: 224px; left: 67px; font-size: 14.67px; font-weight: bold; }
.cov .need { position: absolute; top: 262px; left: 67px; width: 320px; border: 1px solid #000; border-radius: 10px; padding: 12px 14px; font-size: 12px; line-height: 1.4; }
.cov .cand { position: absolute; top: 400px; left: 67px; width: 660px; border: 1px solid #000; border-radius: 10px; padding: 14px 16px; font-size: 13px; }
.cov .cand .row { display: flex; align-items: center; gap: 10px; margin: 10px 0; }
.cov .cand .bx { display: inline-flex; } .cov .cand .bx i { display: inline-block; width: 24px; height: 26px; border: 1px solid #000; margin-left: -1px; }
.cov .cand .ul { flex: 1; border-bottom: 1px solid #000; height: 18px; }
.cov .info { position: absolute; top: 590px; left: 67px; width: 660px; font-size: 12.5px; line-height: 1.45; }
.cov .info h4 { margin: 14px 0 4px; font-size: 12.5px; }
.cov .info ul { margin: 0; padding-left: 18px; }
.cov .note { position: absolute; bottom: 44px; left: 67px; font-size: 9.5px; }
/* mark scheme */
.mh { position: absolute; top: 40px; left: 60px; right: 60px; display: flex; justify-content: space-between; font-size: 13px; }
.mbody { position: absolute; top: 76px; left: 60px; width: 1003px; }
.mpno { position: absolute; bottom: 30px; left: 0; right: 0; text-align: center; font-size: 12px; }
table.ms { border-collapse: collapse; width: 100%; font-size: 12.5px; line-height: 1.3; table-layout: fixed; }
table.ms th, table.ms td { border: 1px solid #000; padding: 4px 6px; vertical-align: top; text-align: left; }
table.ms th { text-align: center; font-weight: bold; }
table.ms td.c { text-align: center; font-weight: bold; }
table.ms td.q { font-weight: bold; }
table.ms td p { margin: 0 0 6px; }
.lvl { border: 1px solid #000; padding: 6px 8px; margin: 4px 0 8px; }
.mtitle { font-weight: bold; font-size: 14px; margin: 0 0 10px; }
.ann { border-collapse: collapse; font-size: 12.5px; }
.ann td, .ann th { border: 1px solid #000; padding: 4px 10px; text-align: left; }
`;

const PAGE_H = 1123, TOP = 100, BOTTOM = 1123 - 92; // usable content band
const PX2PT = 0.75;

async function main() {
  const [inp, outdir] = process.argv.slice(2);
  const NB = '\u00a0';   // keep numbers with their units and powers of ten on one line (outside diagrams)
  const glue = s => s.split(/(<svg.*?<\/svg>)/s).map((t, i) => i % 2 ? t : t
    .replace(/(\d) × (?=10)/g, '$1' + NB + '×' + NB)
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + NB)
    .replace(/\b(Fig\.|Table) (?=\d)/g, '$1' + NB).replace(/(± )/g, '±' + NB).replace(/(<i>[A-Za-z]<\/i>) = (?=\d)/g, '$1' + NB + '=' + NB)
    .replace(/(\d|\d<\/sup>) (?=(?:[mckMGµμnp]?(?:V|A|W|J|N|Pa|Hz|Ω|m|s|g|eV|C|F|T|Bq)|°C|K|u|ly|pc|rad|mol|years?|hours?|minutes?|days?)(?![A-Za-z]))/g, '$1' + NB)).join('');
  const walk = v => typeof v === 'string' ? glue(v) : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v;
  const data = walk(JSON.parse(fs.readFileSync(inp, 'utf8')));
  fs.mkdirSync(outdir, { recursive: true });
  const meta = { ...META[data.paper], ...(data.meta || {}) };
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1123, height: 1123 } });
  await page.setContent(`<html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div id="root"></div></body></html>`);
  await page.evaluate(() => document.fonts.ready);

  // ---------- question paper ----------
  const qp = await page.evaluate(({ data, meta, TOP, BOTTOM }) => {
    const root = document.getElementById('root'); root.innerHTML = '';
    const el = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
    const romanRe = /^\((?:i|ii|iii|iv|v|vi|vii|viii|ix|x)\)$/;
    const splitLabel = (q) => { const m = String(q).match(/^(\d+)((?:\([^)]+\))*)/); const parts = (m[2].match(/\([^)]+\)/g) || []); return { n: m[1], letter: parts.find(p => !romanRe.test(p) || parts.length > 1 && p === parts[0]) && parts[0], roman: parts.length > 1 ? parts[1] : (parts[0] && romanRe.test(parts[0]) && !/^\((?:i|v|x)\)$/.test('') ? null : null), all: parts }; };
    const mkLines = (n, marks) => { let h = '<div class="lines">'; for (let i = 0; i < n - 1; i++) h += '<div class="ln"></div>'; h += `<div class="last"><div class="ln"></div><span class="mk">[${marks}]</span></div></div>`; return h; };
    const space = (s, marks) => {
      if (!s || s.kind === 'none') return `<div class="endq"><span class="mk">[${marks}]</span></div>`;
      if (s.kind === 'mcq') return `<div class="ya"><span>Your answer<span class="box"></span></span><span class="mk">[1]</span></div>`;
      if (s.kind === 'lines' || s.kind === 'lor') return mkLines(s.n || 3, marks);
      if (s.kind === 'calc' || s.kind === 'lines-calc') {
        let h = s.kind === 'lines-calc' ? '<div class="lines">' + '<div class="ln"></div>'.repeat(s.n || 1) + '</div>' : '';
        h += `<div class="calc" style="height:${(s.h || 120) + (s.answers || [['', '']]).length * 34}px; position:relative">`;
        const a = s.answers || [];
        if (!a.length) return h.replace(/height:(\d+)px/, (m, v) => `height:${+v - 34}px`) + `<div style="position:absolute; right:0; bottom:0" class="mk">[${marks}]</div></div>`;
        h += `<div style="position:absolute; right:0; bottom:0; left:0">` + a.map((x, i) => `<div class="ansl"><span>${x[0]}</span><span class="dots"></span><span>${x[1] || ''}</span><span class="mk">${i === a.length - 1 ? `[${marks}]` : ''}</span></div>`).join('') + '</div></div>';
        return h;
      }
      if (s.kind === 'graph') return `<div class="fig">${s.svg}</div><div class="endq"><span class="mk">[${marks}]</span></div>`;
      if (s.kind === 'figure' || s.kind === 'table') return `<div class="endq"><span class="mk">[${marks}]</span></div>`;
      return `<div class="endq"><span class="mk">[${marks}]</span></div>`;
    };
    // build a flat list of blocks: {html, label (part q or null), keepNext, newPage}
    const blocks = [];
    const qs = data.questions;
    const isA = q => q.section === 'A';
    if (qs.some(isA)) blocks.push({ html: `<div><p class="sec">SECTION A</p><p class="secsub">You should spend a maximum of 20 minutes on this section.<br>Write your answer to each question in the box provided.</p></div>`, keepNext: true });
    let seenB = false;
    for (const q of qs) {
      if (!isA(q) && !seenB && qs.some(isA)) { seenB = true; blocks.push({ html: `<div><p class="sec">SECTION B</p><p class="secsub">Answer <b>all</b> the questions.</p></div>`, keepNext: true, newPage: true }); }
      const isLor = p => p.space && p.space.kind === 'lor';
      const qlab = q.n + (q.parts.length === 1 && isLor(q.parts[0]) && !/\(/.test(q.parts[0].q) ? '*' : '');   // the asterisk goes on the six-mark part's own label
      let first = true, prevLetter = null;
      if (q.stem || q.figure) {
        blocks.push({ html: `<div class="blk"><span class="qn">${qlab}</span>${q.stem || ''}${q.figure ? `<div class="fig">${q.figure}</div>` : ''}</div>`, keepNext: true, qhead: true, preOf: q.parts[0].q });
        first = false;
      }
      for (const p of q.parts) {
        const m = String(p.q).match(/^(\d+)((?:\([^)]+\))*)/); const segs = m[2].match(/\([^)]+\)/g) || [];
        const letter = segs[0] && !/^\((i|ii|iii|iv|v|vi)\)$/.test(segs[0]) ? segs[0] : null;
        const roman = letter ? segs[1] || null : segs[0] || null;
        const star = isLor(p) && segs.length ? '*' : '', LTX = letter && !roman ? letter + star : letter, RTX = roman ? roman + star : roman;
        let lab = '';
        if (first) lab += `<span class="qn">${qlab}</span>`;
        let pre = '';
        if (p.pre) pre += p.pre; if (p.pre_figure) pre += `<div class="fig">${p.pre_figure}</div>`;
        const newLetter = letter && letter !== prevLetter;
        let html;
        if (q.section === 'A') {
          let opts = '';
          if (p.options) opts = '<div class="opts">' + p.options.map(o => `<div><b>${o[0]}</b><span>${o[1]}</span></div>`).join('') + '</div>';
          if (p.options_table) { const t = p.options_table; opts = `<table class="t">${t.head ? '<tr>' + t.head.map(h => `<th>${h}</th>`).join('') + '</tr>' : ''}${t.rows.map(r => '<tr>' + r.map((c, i) => i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`).join('') + '</tr>').join('')}</table>`; }
          html = `<div class="blk">${lab}${pre}${p.text || ''}${p.figure ? `<div class="fig">${p.figure}</div>` : ''}${opts}${space(p.space, p.marks)}</div>`;
        } else {
          // letter label sits at the question-number column (OCR puts (a) under the number), roman indented
          const letterTag = newLetter ? `<span class="pl" style="left:0">${letter}</span>` : '';
          const romanTag = roman ? `<span class="pl2" style="left:33px">${roman}</span>` : '';
          const longLines = p.space && (p.space.kind === 'lor' || (p.space.kind === 'lines' && (p.space.n || 0) > 9));
          const body = `${p.text || ''}${p.figure ? `<div class="fig">${p.figure}</div>` : ''}${longLines ? '' : space(p.space, p.marks)}`;
          p._long = longLines;
          const nudge = first && !pre;   // number and (a) on the same line: "21 (a) ..."
          const LT = newLetter ? `<span class="pl" style="left:${nudge ? 0 : -33}px">${LTX}</span>` : '';
          const pad0 = nudge && letter ? 40 : 0;
          if (pre) {
            blocks.push({ html: `<div class="blk">${first ? lab : ''}<div style="position:relative">${LT}${pre}</div></div>`, keepNext: true, preOf: p.q });
            if (roman) html = `<div class="blk"><div style="position:relative; padding-left:40px"><span class="pl" style="left:0">${RTX}</span>${body}</div></div>`;
            else html = `<div class="blk"><div style="position:relative">${body}</div></div>`;
          } else if (roman) html = `<div class="blk">${first ? lab : ''}<div style="position:relative; padding-left:${pad0}px">${LT}<div style="position:relative; padding-left:40px"><span class="pl" style="left:0">${RTX}</span>${body}</div></div></div>`;
          else html = `<div class="blk">${first ? lab : ''}<div style="position:relative; padding-left:${pad0}px">${LT}${body}</div></div>`;
        }
        blocks.push({ html, label: p.q, firstOfQ: first, keepNext: !!p._long });
        if (p._long) {
          const n = p.space.n || 18, CH = 6;
          for (let k = 0; k < n; k += CH) {
            const m = Math.min(CH, n - k), last = k + CH >= n;
            const inner = last ? '<div class="ln"></div>'.repeat(m - 1) + `<div class="last"><div class="ln"></div><span class="mk">[${p.marks}]</span></div>` : '<div class="ln"></div>'.repeat(m);
            blocks.push({ html: `<div class="blk"><div class="lines" style="margin:0">${inner}</div></div>`, contOf: p.q, keepNext: false });
          }
        }
        prevLetter = letter || prevLetter; first = false;
      }
    }
    blocks.push({ html: `<div><p class="end" style="margin-top:14px">END OF QUESTION PAPER</p></div>`, isEnd: true });

    // measure
    const meas = document.createElement('div'); meas.className = 'body'; meas.style.position = 'relative'; meas.style.left = '0'; meas.style.top = '0'; root.appendChild(meas);
    const hs = blocks.map(bk => { const n = el(bk.html); n.style.display = 'flow-root'; meas.appendChild(n); return n.getBoundingClientRect().height; });
    meas.remove();
    // paginate: page 1 = cover
    const pages = [[]]; let y = TOP;
    const limit = BOTTOM;
    for (let i = 0; i < blocks.length; i++) {
      const bk = blocks[i]; let h = hs[i];
      let need = h, j = i; while (blocks[j].keepNext && j + 1 < blocks.length) { need += hs[j + 1] + 16; j++; }
      if (need > limit - TOP) need = h + (bk.keepNext && i + 1 < blocks.length ? Math.min(hs[i + 1], 260) : 0);
      if (bk.newPage && pages[pages.length - 1].length) { pages.push([]); y = TOP; }
      if (y + need > limit + (bk.isEnd ? 70 : 0) && pages[pages.length - 1].length) { pages.push([]); y = TOP; }
      pages[pages.length - 1].push({ i, y, h }); y += h + (blocks[i + 1] && blocks[i + 1].contOf ? 0 : 16);
    }
    // render pages
    root.innerHTML = '';
    const regions = {}; const N = pages.length + 1;
    const cover = document.createElement('div'); cover.className = 'page';
    cover.innerHTML = `<div class="cov">
      <div class="t1">A Level Physics A</div>
      <div class="t2">${meta.code}: ${meta.title}</div>
      <div class="t3">${data.series || "Claude Paper"}</div>
      <div class="t4">Time allowed: ${meta.time || '1 hour 30 minutes'}</div>
      <div class="need"><b>You must have:</b><br>• the Data, Formulae and Relationships Booklet<br><b>You can use:</b><br>• a scientific or graphical calculator<br>• a ruler (cm/mm)<br>• an HB pencil</div>
      <div class="cand">Please write clearly in black ink.
        <div class="row">Centre number <span class="bx">${'<i></i>'.repeat(5)}</span> &nbsp;&nbsp; Candidate number <span class="bx">${'<i></i>'.repeat(4)}</span></div>
        <div class="row">First name(s) <span class="ul"></span></div><div class="row">Last name <span class="ul"></span></div></div>
      <div class="info"><h4>INSTRUCTIONS</h4><ul><li>Use black ink. You can use an HB pencil, but only for graphs and diagrams.</li><li>Write your answer to each question in the space provided.</li><li>${meta.instr}</li><li>Where appropriate, your answer should be supported with working. Marks might be given for using a correct method, even if your answer is wrong.</li></ul>
      <h4>INFORMATION</h4><ul><li>The total mark for this paper is <b>${data.questions.reduce((t, q) => t + q.parts.reduce((u, p) => u + (+p.marks || 0), 0), 0)}</b>.</li><li>The marks for each question are shown in brackets <b>[ ]</b>.</li><li>Quality of extended response will be assessed in questions marked with an asterisk (*).</li><li>This document has <b>${N}</b> pages.</li></ul>
      <h4>ADVICE</h4><ul><li>Read each question carefully before you start your answer.</li></ul></div>
      <div class="note">Written for private revision. Not an official exam board publication.</div></div>`;
    root.appendChild(cover);
    pages.forEach((pg, k) => {
      const pn = k + 2; const d = document.createElement('div'); d.className = 'page';
      d.innerHTML = `<div class="pno">${pn}</div><div class="foot">${data.series || "Claude Paper"}</div>${k < pages.length - 1 ? '<div class="turn">Turn over</div>' : ''}`;
      for (const it of pg) {
        const n = el(blocks[it.i].html); n.style.display = 'flow-root'; n.style.position = 'absolute'; n.style.left = '67px'; n.style.top = it.y + 'px'; n.style.width = '660px'; d.appendChild(n);
        const lab = blocks[it.i].label || blocks[it.i].preOf;
        if (lab) (regions[lab] ||= []).push([pn, Math.max(0, it.y - 6), Math.min(1123, it.y + it.h + 2)]);
      }
      root.appendChild(d);
    });
    return { regions, pages: N };
  }, { data, meta, TOP, BOTTOM });
  await page.pdf({ path: path.join(outdir, 'qp.pdf'), width: '210mm', height: '297mm', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 }, preferCSSPageSize: true });

  // ---------- mark scheme (landscape) ----------
  const ms = await page.evaluate(({ data, meta }) => {
    const root = document.getElementById('root'); root.innerHTML = '';
    const head = `<div class="mh"><span>A Level Physics A · ${meta.code}</span><span>Mark Scheme</span><span>${data.series || "Claude Paper"}</span></div>`;
    const rowsA = [], blocks = [];
    const qs = data.questions;
    const A = qs.filter(q => q.section === 'A');
    // intro page
    blocks.push({ html: `<div><p class="mtitle">Annotations and abbreviations</p><table class="ann"><tr><th>Mark</th><th>Meaning</th></tr>
      <tr><td><b>M</b> marks</td><td>Method marks. Later accuracy (A) marks depend on them.</td></tr>
      <tr><td><b>A</b> marks</td><td>Accuracy or answer marks; they depend on an M mark, or allow a C mark to be scored.</td></tr>
      <tr><td><b>C</b> marks</td><td>Compensatory method marks: scored by correct working even if the final answer is wrong, or implied by a correct answer.</td></tr>
      <tr><td><b>B</b> marks</td><td>Independent marks that do not depend on other marks.</td></tr>
      <tr><td>ecf</td><td>error carried forward</td></tr><tr><td>AW</td><td>alternative wording</td></tr><tr><td>ORA</td><td>or reverse argument</td></tr>
      <tr><td>POT</td><td>powers of ten error: penalise once only</td></tr><tr><td>SF</td><td>If data are to 2 s.f., allow answers to 2 or more s.f. Penalise an answer given to fewer than 2 s.f. once only.</td></tr>
      <tr><td>XP</td><td>wrong physics: no marks for this part</td></tr></table></div>`, newPage: false });
    if (A.length) {
      blocks.push({ html: `<div><p class="mtitle" style="margin-top:6px">SECTION A</p><table class="ms"><colgroup><col style="width:9%"><col style="width:38%"><col style="width:7%"><col style="width:46%"></colgroup><tr><th>Question</th><th>Answer</th><th>Marks</th><th>Guidance</th></tr>${A.map(q => { const p = q.parts[0]; return `<tr><td class="c">${q.n}</td><td class="c">${p.answer}</td><td class="c">1</td><td>${(p.ms && p.ms[0] && p.ms[0].guidance) || ''}</td></tr>`; }).join('')}<tr><td></td><td style="text-align:right"><b>Total</b></td><td class="c">${A.reduce((t, q) => t + q.parts.reduce((u, p) => u + (+p.marks || 0), 0), 0)}</td><td></td></tr></table></div>`, newPage: true });
    }
    const B = qs.filter(q => q.section !== 'A');
    const colg = `<colgroup><col style="width:4%"><col style="width:5%"><col style="width:5%"><col style="width:40%"><col style="width:6%"><col style="width:40%"></colgroup>`;
    let firstB = true;
    for (const q of B) {
      let total = 0;
      q.parts.forEach((p, k) => {
        total += +p.marks || 0;
        const m = String(p.q).match(/^(\d+)((?:\([^)]+\))*)/); const segs = m[2].match(/\([^)]+\)/g) || [];
        const letter = segs[0] && !/^\((i|ii|iii|iv|v|vi)\)$/.test(segs[0]) ? segs[0] : '';
        const roman = letter ? segs[1] || '' : segs[0] || '';
        let ans = '', mk = '', gd = '';
        if (p.ms_levels) {
          ans = `<p><b>Please refer to the marking instructions on levels of response.</b></p>` + ['L3', 'L2', 'L1'].map(L => `<div class="lvl"><b>Level ${L[1]} (${L === 'L3' ? '5–6' : L === 'L2' ? '3–4' : '1–2'} marks)</b><br>${String(p.ms_levels[L]).replace(/^\s*(<b>)?\s*Level\s*\d\s*\([^)]*\)\s*(<\/b>)?\s*(<br\s*\/?>)?/i, '')}</div>`).join('') + `<div class="lvl"><b>0 marks</b><br>${String(p.ms_levels.L0 || 'No response or no response worthy of credit.').replace(/^\s*(<b>)?\s*0 marks\s*(<\/b>)?\s*(<br\s*\/?>)?/i, '')}</div>`;
          mk = 'B1 ×6';
          const ind = p.ms_indicative || {};
          gd = `<p><b>Indicative scientific points may include:</b></p>` + Object.entries(ind).map(([k, v]) => `<p><b>${k}</b></p><ul style="margin:0 0 6px;padding-left:16px">${v.map(x => `<li>${x}</li>`).join('')}</ul>`).join('');
        } else {
          ans = (p.ms || []).map(r => `<p>${r.answer}</p>`).join('');
          mk = (p.ms || []).map(r => `<p>${r.mark}</p>`).join('');
          gd = (p.ms || []).filter(r => r.guidance).map(r => `<p>${r.guidance}</p>`).join('');
        }
        const last = k === q.parts.length - 1;
        blocks.push({ label: p.q, newPage: firstB && k === 0, html: `<div><table class="ms">${colg}${firstB && k === 0 ? '<tr><th colspan="3">Question</th><th>Answer</th><th>Marks</th><th>Guidance</th></tr>' : ''}<tr><td class="q">${m[1]}</td><td class="q">${letter}</td><td class="q">${roman}</td><td>${ans}</td><td class="c">${mk}</td><td>${gd}</td></tr>${last ? `<tr><td></td><td></td><td></td><td style="text-align:right"><b>Total</b></td><td class="c">${total}</td><td></td></tr>` : ''}</table></div>` });
        firstB = false;
      });
    }
    const meas = document.createElement('div'); meas.style.width = '1003px'; root.appendChild(meas);
    const el = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
    const hs = blocks.map(bk => { const n = el(bk.html); meas.appendChild(n); return n.getBoundingClientRect().height; });
    meas.remove();
    const TOPM = 76, LIM = 794 - 70; const pages = [[]]; let y = TOPM;
    blocks.forEach((bk, i) => {
      if ((bk.newPage && pages[pages.length - 1].length) || (y + hs[i] > LIM && pages[pages.length - 1].length)) { pages.push([]); y = TOPM; }
      pages[pages.length - 1].push({ i, y, h: hs[i] }); y += hs[i] - 1;
    });
    root.innerHTML = ''; const regions = {};
    pages.forEach((pg, k) => {
      const d = document.createElement('div'); d.className = 'page land'; d.innerHTML = head + `<div class="mpno">${k + 1}</div>`;
      for (const it of pg) {
        const n = el(blocks[it.i].html); n.style.position = 'absolute'; n.style.left = '60px'; n.style.top = it.y + 'px'; n.style.width = '1003px'; d.appendChild(n);
        const lab = blocks[it.i].label; if (lab) (regions[lab] ||= []).push([k + 1, Math.max(0, it.y - 3), Math.min(794, it.y + it.h + 3)]);
      }
      root.appendChild(d);
    });
    return { regions, pages: pages.length };
  }, { data, meta });
  await page.addStyleTag({ content: '@page { size: A4 landscape; margin: 0; }' });
  await page.pdf({ path: path.join(outdir, 'ms.pdf'), preferCSSPageSize: true, width: '297mm', height: '210mm', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  await b.close();

  const toPt = (r) => Object.entries(r).map(([label, segs]) => ({ label, segs: segs.map(([p, a, z]) => [p, +(a * 0.75).toFixed(1), +(z * 0.75).toFixed(1)]) }));
  const out = {
    qp: { w: 595.3, h: 841.9, sizes: Array.from({ length: qp.pages }, () => [595.3, 841.9]), units: toPt(qp.regions) },
    ms: { w: 841.9, h: 595.3, sizes: Array.from({ length: ms.pages }, () => [841.9, 595.3]), units: toPt(ms.regions) },
  };
  fs.writeFileSync(path.join(outdir, 'regions.json'), JSON.stringify(out));
  console.log('qp pages', qp.pages, 'ms pages', ms.pages, 'parts', Object.keys(qp.regions).length);
}
main().catch(e => { console.error(e); process.exit(1); });
