/* ---------- Study record: marks on every question part, mistakes, redo list ---------- */
const pdfUrl = (paper, slug, kind) => /^as-/.test(slug) ? `pdf/p${paper}-${slug.slice(3)}-${kind}.pdf` : `${PDF}p${paper}-${slug}-${kind}.pdf`;
const pk = p => `${p.paper}:${p.slug}:${p.q}`;
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const WHY = [["know", "Didn't know it"], ["misread", "Misread it"], ["method", "Wrong method"], ["maths", "Maths slip"], ["units", "Units or s.f."], ["wording", "Wording too vague"], ["time", "Ran out of time"]];
const WHY_L = Object.fromEntries(WHY);
const readMarks = () => store.get("marks", {});
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
/* take back today's mark without losing the earlier tries */
function undoMark(p) {
  const all = readMarks(), k = pk(p), r = all[k]; if (!r) return; const h = (r.h || []).slice(0, -1);
  if (!h.length) delete all[k]; else { const [d, s] = h[h.length - 1]; all[k] = { ...r, h, d, s }; }
  store.set("marks", all); dispatchEvent(new Event("marks-changed"));
}
function saveMark(p, patch) {
  const all = readMarks(), k = pk(p), old = all[k], now = new Date().toISOString();
  if (patch === null) delete all[k];
  else {
    const r = { ...(old || {}), ...patch, max: +p.marks || 0 };
    if (patch.s != null) {
      r.d = now; const h = (old?.h || []).slice(); const last = h[h.length - 1];
      if (last && sameDay(last[0], now)) h[h.length - 1] = [now, patch.s]; else { h.push([now, patch.s]); if (!patch.why) delete r.why; }
      r.h = h; if (patch.s >= r.max) delete r.why;
    }
    all[k] = r;
  }
  store.set("marks", all); dispatchEvent(new Event("marks-changed"));
}
function useMarks() {
  const [m, setM] = useState(readMarks);
  useEffect(() => { const h = () => setM(readMarks()); addEventListener("marks-changed", h); return () => removeEventListener("marks-changed", h); }, []);
  return m;
}
const DAY = 864e5;
const isRedo = r => r && r.s < r.max;
const redoReady = r => isRedo(r) && Date.now() - new Date(r.d) > 2 * DAY;
/* every part we can look up, real papers first */
const allParts = data => data._parts ||= Object.values(data.byPaper).flat();
const partIndex = data => data._pi ||= Object.fromEntries(allParts(data).map(p => [pk(p), p]));
const slugAge = s => { const m = String(s).match(/(\d{4})/); return m ? +m[1] + (/nov/.test(s) ? .5 : 0) : 0; };
const specHit = (codes, sp) => sp && codes.some(c => sp === c || sp.startsWith(c + "(") || (/\($/.test(c) ? false : c === sp.split("(")[0]));
/* all past-paper parts that test a topic; `as` adds the AS papers */
function topicParts(data, c, { as = false } = {}) {
  const key = c.id + (as ? "+" : ""); const cache = data._tp ||= {}; if (cache[key]) return cache[key];
  const codes = c.spec || [];
  const list = [...data.all, ...(as ? data.asAll || [] : [])].filter(p => !p.withdrawn && (p.spec_points || []).some(sp => specHit(codes, sp)));
  const prim = p => { const sp = p.spec_points || []; return !specHit(codes, sp[0]) ? 2 : sp.every(s => specHit(codes, s) || s.slice(0, 3) === sp[0].slice(0, 3)) ? 0 : 1; };
  list.sort((a, b) => prim(a) - prim(b) || (a.difficulty || 2) - (b.difficulty || 2) || slugAge(b.slug) - slugAge(a.slug));
  return cache[key] = list;
}
const topicsOf = (data, p) => (data.concepts?.concepts || []).filter(c => (p.spec_points || []).slice(0, 2).some(sp => specHit(c.spec || [], sp))).slice(0, 2);
/* mastery: latest mark on each part where this is the main topic */
function mastery(data, c, marks) {
  let got = 0, max = 0, n = 0;
  for (const p of topicParts(data, c, { as: true })) { const r = marks[pk(p)]; if (!r) continue; got += r.s; max += r.max; n++; }
  for (const q of data.practice?.questions || []) { const pq = store.get("pq", {})[q.id]; if (pq != null && (c.spec || []).some(s => s.startsWith(q.topic))) { got += pq; max += q.marks; n++; } }
  const pct = max ? got / max : 0;
  const lvl = !n ? 0 : max < 10 ? 1 : pct >= .9 && max >= 20 ? 4 : pct >= .75 ? 3 : 2;
  return { got, max, n, pct, lvl };
}
const LVL = ["Not started", "Started", "Needs work", "Secure", "Mastered"];

/* ---------- Clipboard: everything can be taken into a chat ---------- */
let CLIP_FALLBACK = null;
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  try { const t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;opacity:0"; ([...document.querySelectorAll("dialog[open]")].pop() || document.body).appendChild(t); t.select(); const ok = document.execCommand("copy"); t.remove(); if (ok) return true; } catch {}
  CLIP_FALLBACK?.({ text }); return false;
}
function CopyBtn({ get, label = "Copy for chat", cls = "ib" }) {
  const [st, setSt] = useState("");
  const go = async () => { setSt("…"); const t = await get(); const ok = await copyText(t); setSt(ok ? "Copied" : ""); setTimeout(() => setSt(""), 1800); };
  return html`<button class=${cls + (st === "Copied" ? " ok" : "")} onClick=${go} aria-live="polite"><${Icon} n=${st === "Copied" ? "check" : "copy"} size=${15} /><span>${st === "Copied" ? "Copied" : label}</span></button>`;
}
function ClipDialog() {
  const [d, setD] = useState(null); const ref = useRef(null);
  useEffect(() => { CLIP_FALLBACK = setD; return () => { CLIP_FALLBACK = null; }; }, []);
  useEffect(() => { if (d && !ref.current.open) ref.current.showModal(); }, [d]);
  return html`<dialog ref=${ref} class="sheet-dlg" onClose=${() => setD(null)}>${d ? html`<div class="dlg-in"><header><h2>${d.img ? "Copy this picture" : "Copy this text"}</h2><button class="ib" onClick=${() => ref.current.close()}>Close</button></header>
    <p class="muted">${d.img ? "Your browser blocked the clipboard. Right-click or press and hold the picture, then copy or save it." : "Your browser blocked the clipboard. The text is selected: copy it from here."}</p>
    ${d.img ? html`<img src=${d.img} alt="The question" />` : html`<textarea readonly rows="16" ref=${el => el && setTimeout(() => el.select(), 30)}>${d.text}</textarea>`}</div>` : null}</dialog>`;
}
/* text of one cut-out, read live from the PDF */
async function segText(url, seg, box, side) {
  try {
    const [page, y0, y1] = seg; const [pw, ph] = (box.sizes && box.sizes[page - 1]) || [box.w, box.h];
    const inset = side === "ms" ? 24 : 26; const x0 = seg.length > 4 ? seg[3] : inset, x1 = seg.length > 4 ? seg[4] : pw - inset;
    const doc = await getDoc(url); const pg = await doc.getPage(page); const tc = await pg.getTextContent(); const vh = pg.getViewport({ scale: 1 }).height;
    const it = tc.items.filter(i => i.str.trim()).map(i => ({ x: i.transform[4], y: vh - i.transform[5], w: i.width, s: i.str, f: Math.hypot(i.transform[2], i.transform[3]) })).filter(i => i.y >= y0 - 1 && i.y <= y1 + 3 && i.x >= x0 - 2 && i.x <= x1 + 2);
    it.sort((a, b) => a.y - b.y || a.x - b.x);
    const lines = []; for (const i of it) { const L = lines.find(l => Math.abs(l.y - i.y) < 5.5 && lines.indexOf(l) >= lines.length - 3); if (L) L.items.push(i); else lines.push({ y: i.y, items: [i] }); }
    return lines.map(l => { l.items.sort((a, b) => a.x - b.x); let s = "", end = null; for (const i of l.items) { if (end != null && i.x - end > i.f * .22 && !/\s$/.test(s)) s += " "; s += i.s; end = i.x + i.w; } return s.replace(/[.…_]{6,}/g, "").replace(/\s+/g, " ").trim(); }).filter(Boolean).join("\n");
  } catch { return ""; }
}
const COURSE_L = AL ? "OCR A Level Physics A (H556)" : "OCR AS Physics A (H156)";
const refLabel = p => `${/^as-/.test(p.slug) ? "AS " : ""}Paper ${p.paper}, ${(SLABEL[p.slug] || p.slug).replace(/^AS /, "")}, Q${p.q}`;
function partText(p, data, marks) {
  const r = marks?.[pk(p)], er = data && erFor(data.examiners, p); const o = [];
  o.push(`Q${p.q} [${plural(+p.marks || 0, "mark")}] ${tl(p.type)}${p.spec_points?.length ? ` · spec ${p.spec_points.join(", ")}` : ""}`);
  if (p.context) o.push(`What it asks: ${p.context}`);
  if (p.answer) o.push(`Answer: ${p.answer}`);
  if (p.ms?.length && p.ms[0].answer) o.push("Mark scheme:", ...p.ms.map(m => `- ${m.mark || ""} ${strip(m.answer)}${m.guidance ? ` (guidance: ${strip(m.guidance)})` : ""}`));
  else if (p.marking_points?.length) o.push("Marking points:", ...p.marking_points.map(x => "- " + x));
  if (p.allow_reject_ignore?.length) o.push("Allow / reject:", ...p.allow_reject_ignore.map(x => "- " + x));
  if (p.why) o.push(`Why: ${p.why}`);
  if (p.pitfalls?.length) o.push("Where marks are lost: " + p.pitfalls.join("; "));
  if (er?.common_errors?.length) o.push("Examiners saw: " + er.common_errors.join("; "));
  if (r) o.push(`MY MARK: ${r.s}/${r.max}${r.why ? `, because: ${WHY_L[r.why] || r.why}` : ""}`);
  return o.join("\n");
}
const strip = s => String(s || "").replace(/<sup>(.*?)<\/sup>/g, (_, x) => "^(" + x + ")").replace(/<sub>(.*?)<\/sub>/g, (_, x) => "_{" + x + "}").replace(/<br\s*\/?>/g, "; ").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
async function questionText(q, reg, paper, slug, data, marks) {
  const o = [`${/^as-/.test(slug) ? "OCR AS Physics A (H156)" : COURSE_L} · ${PAPERS[paper].name}, ${SLABEL[slug]} · Question ${q.n} (${plural(q.marks, "mark")})`, "", "QUESTION (read from the PDF, so symbols may be imperfect and diagrams are missing)"];
  for (const r of q.rows) for (const s of r.qp) o.push(await segText(pdfUrl(paper, slug, "qp"), s, reg.qp, "qp"));
  o.push("", "MARKING"); for (const p of q.parts) o.push(partText(p, data, marks), "");
  return o.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
async function questionImage(q, reg, paper, slug) {
  const url = pdfUrl(paper, slug, "qp"), doc = await getDoc(url), S = 2.2, cs = [];
  for (const r of q.rows) for (const seg of r.qp) { const [page, y0, y1] = seg, box = reg.qp; const [pw] = (box.sizes && box.sizes[page - 1]) || [box.w]; const x0 = seg.length > 4 ? seg[3] : 26, x1 = seg.length > 4 ? seg[4] : pw - 26;
    const pg = await doc.getPage(page), c = document.createElement("canvas"); c.width = (x1 - x0) * S; c.height = (y1 - y0) * S;
    await pg.render({ canvasContext: c.getContext("2d", { alpha: false }), viewport: pg.getViewport({ scale: S, offsetX: -x0 * S, offsetY: -y0 * S }) }).promise; cs.push(c); }
  const o = document.createElement("canvas"); o.width = Math.max(...cs.map(c => c.width)); o.height = cs.reduce((t, c) => t + c.height, 0); const g = o.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, o.width, o.height); let y = 0; for (const c of cs) { g.drawImage(c, 0, y); y += c.height; }
  return new Promise(res => o.toBlob(res, "image/png"));
}
function CopyImg({ get }) {
  const [st, setSt] = useState("");
  const go = async () => { setSt("…"); const pr = get(); let ok = false; try { await navigator.clipboard.write([new ClipboardItem({ "image/png": pr })]); ok = true; } catch {} if (!ok) CLIP_FALLBACK?.({ img: URL.createObjectURL(await pr) }); setSt(ok ? "Copied" : ""); setTimeout(() => setSt(""), 1800); };
  return html`<button class=${"ib" + (st === "Copied" ? " ok" : "")} onClick=${go} title="Copy a picture of the question, diagrams included"><${Icon} n=${st === "Copied" ? "check" : "image"} size=${15} /><span>${st === "Copied" ? "Copied" : st === "…" ? "Drawing…" : "Copy picture"}</span></button>`;
}

/* ---------- Marking a part ---------- */
function ScoreBtns({ max, value, onPick, label }) {
  return html`<span class="score-btns" role="group" aria-label=${label}>${Array.from({ length: max + 1 }, (_, k) => html`<button key=${k} class=${k === max ? "full" : ""} aria-pressed=${value === k} onClick=${() => onPick(k)}>${k}</button>`)}</span>`;
}
/* phones get their own, quieter layouts: one control instead of a strip of them */
const PHONE_MQ = matchMedia("(max-width: 900px)");
function usePhone() { const [p, setP] = useState(PHONE_MQ.matches); useEffect(() => { const f = () => setP(PHONE_MQ.matches); PHONE_MQ.addEventListener("change", f); return () => PHONE_MQ.removeEventListener("change", f); }, []); return p; }
function Sheet({ open, onClose, title, children }) {
  const ref = useRef(null); useEffect(() => { const d = ref.current; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return html`<dialog ref=${ref} class="sheet-dlg btm" aria-label=${title} onClose=${e => { if (e.target === ref.current) onClose(); }} onClick=${e => { if (e.target === ref.current) onClose(); }}>${open ? html`<div class="dlg-in"><header><h2>${title}</h2><button class="ib" onClick=${onClose}>Close</button></header>${children}</div>` : null}</dialog>`;
}
function WhyPick({ value, onPick, label }) {
  const phone = usePhone();
  if (phone) return html`<select class="why-sel" value=${value || ""} aria-label=${label} onChange=${e => onPick(e.target.value || undefined)}><option value="">${label}</option>${WHY.map(([k, l]) => html`<option key=${k} value=${k}>${l}</option>`)}</select>`;
  return html`<div class="why-row"><span>${label}</span>${WHY.map(([k, l]) => html`<button key=${k} aria-pressed=${value === k} onClick=${() => onPick(value === k ? undefined : k)}>${l}</button>`)}</div>`;
}
function MarkRow({ p }) {
  const m = useMarks(), r = m[pk(p)], max = +p.marks || 0; if (!max || p.withdrawn) return null;
  const now = r && sameDay(r.d, new Date()), old = r && !now;
  return html`<div class=${"mark-row" + (now ? (r.s >= r.max ? " good" : " redo") : "")}>
    <div class="score-row"><b>Your mark</b><${ScoreBtns} max=${max} value=${now ? r.s : null} label=${"Your mark for " + p.q} onPick=${k => now && r.s === k ? undoMark(p) : saveMark(p, { s: k })} /><span class="of">out of ${max}</span></div>
    ${old ? html`<p class="tiny">Last time you got ${r.s}/${r.max}${r.why ? `, and the reason was "${WHY_L[r.why].toLowerCase()}"` : ""}.</p>` : null}
    ${now && r.s < r.max ? html`<${WhyPick} value=${r.why} label="What went wrong?" onPick=${k => saveMark(p, { why: k })} /><p class="tiny">Saved to your redo list.</p>` : null}
    ${now && r.h?.length > 1 ? html`<p class="tiny">Your tries: ${r.h.map(x => x[1]).join(", then ")}.</p>` : null}
  </div>`;
}
function MsRows({ p }) {
  const X = s => html`<span dangerouslySetInnerHTML=${{ __html: s || "" }}></span>`;
  return html`<div class="msx">
    ${p.ms_levels ? html`<div class="blk"><span class="h">Levels</span><dl class="codes">${(Array.isArray(p.ms_levels) ? p.ms_levels.map((l, i) => typeof l === "string" ? ["", l] : [l.level || l[0] || "", l.text || l.desc || l[1] || ""]) : Object.entries(p.ms_levels)).map(([k, v], i) => html`<${React.Fragment} key=${i}><dt>${k}</dt><dd>${X(v)}</dd></${React.Fragment}>`)}</dl></div>` : null}
    ${p.ms_indicative ? Object.entries(p.ms_indicative).map(([k, v]) => html`<div class="blk" key=${k}><span class="h">${k}</span><ul>${[].concat(v).map((x, i) => html`<li key=${i}>${X(x)}</li>`)}</ul></div>`) : null}
    ${!p.ms_indicative && p.ms?.length ? html`<table><tbody>${p.ms.map((m, i) => html`<tr key=${i}><td class="mk">${m.mark}</td><td>${X(m.answer)}${m.guidance ? html`<div class="gd">${X(m.guidance)}</div>` : null}</td></tr>`)}</tbody></table>` : null}
  </div>`;
}
/* big view of a cut-out, for small screens and small print */
function openZoom(node) {
  const c0 = node.querySelector("canvas"), crop = node.querySelector(".crop"); if (!c0) return; store.set("zoomed", true);
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  const d = el("dialog", "zoom-dlg"), bar = el("header", "zoom-bar"), w = el("div", "zoom-in"), close = el("button", "ib", "Close"), out = el("button", "ib", "−"), inn = el("button", "ib", "+"), lab = el("b", "", "Enlarged"), g = el("span", "grow");
  out.setAttribute("aria-label", "Smaller"); inn.setAttribute("aria-label", "Bigger"); d.setAttribute("aria-label", "Enlarged question");
  let cv = document.createElement("canvas"); cv.width = c0.width; cv.height = c0.height; cv.getContext("2d").drawImage(c0, 0, 0);
  bar.append(lab, g, out, inn, close); w.append(cv); d.append(bar, w); document.body.appendChild(d); d.showModal();
  let fit = w.clientWidth, W = 0, t = null;
  const max = () => Math.max(1100, fit * 4);
  const sharp = async () => { if (!crop?.__big) return; const at = W, n = await crop.__big(at).catch(() => null); if (!n || at !== W || !d.isConnected) return; n.style.width = W + "px"; cv.replaceWith(n); cv = n; };
  const size = (nw, cx = w.clientWidth / 2, cy = w.clientHeight / 2) => { nw = Math.min(max(), Math.max(fit, nw)); const k = nw / (W || nw), x = (w.scrollLeft + cx) * k - cx, y = (w.scrollTop + cy) * k - cy; W = nw; cv.style.width = W + "px"; w.scrollLeft = x; w.scrollTop = y; clearTimeout(t); t = setTimeout(sharp, 180); };
  size(fit < 700 ? fit * 1.6 : Math.min(fit, 1300)); w.scrollLeft = 0; w.scrollTop = 0;
  out.onclick = () => size(W / 1.3); inn.onclick = () => size(W * 1.3); close.onclick = () => d.close();
  const gap = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); let p = null;
  w.addEventListener("touchstart", e => { if (e.touches.length === 2) p = { g: gap(e), W }; }, { passive: true });
  w.addEventListener("touchmove", e => { if (!p || e.touches.length !== 2) return; e.preventDefault(); const b = w.getBoundingClientRect(); size(p.W * gap(e) / p.g, (e.touches[0].clientX + e.touches[1].clientX) / 2 - b.left, (e.touches[0].clientY + e.touches[1].clientY) / 2 - b.top); }, { passive: false });
  w.addEventListener("touchend", () => { p = null; }); w.addEventListener("wheel", e => { if (!e.ctrlKey) return; e.preventDefault(); const b = w.getBoundingClientRect(); size(W * Math.exp(-e.deltaY / 200), e.clientX - b.left, e.clientY - b.top); }, { passive: false });
  d.onclose = () => d.remove();
}
/* booklet in a panel that sits over whatever you are doing */
function BookletBtn({ label = "Formulae booklet" }) {
  const [on, setOn] = useState(false); const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (on && !d.open) d.showModal(); }, [on]);
  return html`<${React.Fragment}><button class="ib" onClick=${() => setOn(true)}><${Icon} n="cheatsheet" size=${15} /><span>${label}</span></button>
    <dialog ref=${ref} class="book-dlg" onClose=${() => setOn(false)} onClick=${e => { if (e.target === ref.current) ref.current.close(); }}>${on ? html`<div class="book-in"><${Pane} kind="ms" title="Formulae booklet" subtitle="" url="pdf/booklet.pdf" jump=${{ page: 2, nonce: 1 }} /><button class="ib book-x" onClick=${() => ref.current.close()}>Close</button></div>` : null}</dialog></${React.Fragment}>`;
}

/* ---------- Questions by topic ---------- */
function TopicPick({ data, value, onPick, marks }) {
  const CS = data.concepts?.concepts || [], mods = [...new Set(CS.map(c => c.module))].sort();
  return html`<select class="tp-select" value=${value} onChange=${e => onPick(e.target.value)} aria-label="Topic">${mods.map(m => html`<optgroup key=${m} label=${"Module " + m}>${CS.filter(c => c.module === m).map(c => html`<option key=${c.id} value=${c.id}>${c.title}</option>`)}</optgroup>`)}</select>`;
}
const DIFF_L = ["", "Easy", "Standard", "Hard"];
function PartList({ data, list, marks, start, title, limit0 = 25 }) {
  const [limit, setLimit] = useState(limit0); useEffect(() => { setLimit(limit0); }, [title]);
  return html`<div class="plist">${list.slice(0, limit).map((p, i) => { const r = marks[pk(p)];
    return html`<button key=${pk(p)} class="prow" onClick=${() => start(list, title, i)}>
      <span class=${"st " + (!r ? "none" : r.s >= r.max ? "good" : "redo")} title=${!r ? "Not tried" : `${r.s}/${r.max}`}>${!r ? "" : r.s >= r.max ? html`<${Icon} n="check" size=${12} />` : `${r.s}/${r.max}`}</span>
      <span class="tx"><b>${p.context || tl(p.type)}</b><small>${refLabel(p)}<span class="wide-only">, ${tl(p.type).toLowerCase()}</span>${p.difficulty ? ", " + DIFF_L[p.difficulty].toLowerCase() : ""}</small></span>
      <span class="mk">${p.marks}<i>${+p.marks === 1 ? "mark" : "marks"}</i></span></button>`; })}
    ${list.length > limit ? html`<button class="btn ghost more" onClick=${() => setLimit(l => l + 50)}>Show ${Math.min(50, list.length - limit)} more of ${list.length}</button>` : null}</div>`;
}
const startLabel = L => { const n = new Set(L.map(p => `${p.paper}:${p.slug}:${qnum(p.q)}`)).size; return n === L.length ? `Start ${plural(n, "question")}` : `Start ${plural(n, "question")} (${plural(L.length, "part")})`; };
/* a set you left part-way through */
const savedSet = () => { const q = store.get("queue", null); return q && q.list?.length && !q.done && Date.now() - new Date(q.at) < 14 * DAY ? q : null; };
function ResumeSet({ resume }) {
  const [q, setQ] = useState(savedSet); if (!q || (q.i === 0 && q.list.length === 1)) return null;
  return html`<section class="card resume"><div><b>Carry on with your set</b><p>${q.title}, question ${q.i + 1} of ${q.list.length}</p></div><div class="row-acts"><button class="btn go" onClick=${() => resume(q)}>Carry on</button><button class="btn ghost" onClick=${() => { store.set("queue", null); setQ(null); }}>Discard</button></div></section>`;
}
function TopicQs({ data, item, setItem, start, resume, nav }) {
  const marks = useMarks(); const CS = data.concepts?.concepts || [];
  const mode = item === "redo" || item === "mixed" ? item : "topic";
  const c = CS.find(x => x.id === item) || CS.find(x => x.id === store.get("tq-topic", "")) || CS[0];
  const [type, setType] = useState("all"), [status, setStatus] = useState("all"), [as, setAsS] = useState(() => store.get("tq-as", false)), [mix, setMix] = useState(() => store.get("mixed", null));
  useEffect(() => { if (mode === "topic" && c) store.set("tq-topic", c.id); setType("all"); }, [c?.id, mode]);
  const pi = partIndex(data);
  const redo = useMemo(() => Object.entries(marks).filter(([, r]) => isRedo(r)).map(([k, r]) => [pi[k], r]).filter(x => x[0]).sort((a, b) => new Date(a[1].d) - new Date(b[1].d)).map(x => x[0]), [marks, data]);
  /* the ten stay the same until you ask for different ones */
  const newMix = () => { const pool = data.all.filter(p => !p.withdrawn && !marks[pk(p)] && p.type !== "graph-plot"), by = {}; for (const p of pool) (by[(p.topic || "x").split(" ")[0]] ||= []).push(p); const ks = Object.keys(by).sort(() => Math.random() - .5), out = []; for (const k of ks) { if (out.length >= 10) break; out.push(pk(by[k][Math.floor(Math.random() * by[k].length)])); } store.set("mixed", out); setMix(out); };
  const mixed = (mix || []).map(k => pi[k]).filter(Boolean);
  useEffect(() => { if (mode === "mixed" && data.ready && !mixed.length) newMix(); }, [mode, data.ready]);
  const pqRedo = (data.practice?.questions || []).filter(q => { const s = store.get("pq", {})[q.id]; return s != null && s < q.marks; });
  if (!c) return null;
  const canAs = AL && c.module <= 4;
  const base = mode === "redo" ? redo : mode === "mixed" ? mixed : topicParts(data, c, { as: canAs && as });
  const types = [...new Set(base.map(p => p.type))];
  const list = base.filter(p => (type === "all" || p.type === type) && (mode !== "topic" || status === "all" || (status === "new" ? !marks[pk(p)] : status === "redo" ? isRedo(marks[pk(p)]) : marks[pk(p)] && !isRedo(marks[pk(p)]))));
  const M = mastery(data, c, marks), title = mode === "redo" ? "Redo list" : mode === "mixed" ? "Mixed set" : c.title;
  const ready = redo.filter(p => redoReady(marks[pk(p)])).length;
  const phone = usePhone(), filt = (status !== "all") + (type !== "all") + (canAs && as ? 1 : 0), F = (x) => phone && mode === "topic" ? html`<details class="wk flt"><summary>Filter${filt ? ` (${filt} on)` : ""}</summary><div class="filters">${x}</div></details>` : x;
  return html`<div class="ins"><div class="ins-inner pg">
    <header class="page-head"><h1>${mode === "redo" ? "Questions to redo" : mode === "mixed" ? "Mixed practice" : "Questions by topic"}</h1>
      <p>${mode === "redo" ? "Every part you dropped marks on, oldest first. A part leaves the list when you score full marks on it." : mode === "mixed" ? "Ten parts you haven't tried, each from a different topic. Working out which physics to use is what the exam tests." : "Pick a topic and work through every past question on it, easiest first."}</p></header>
    <${ResumeSet} resume=${resume} />
    <div class="seg tq-modes"><button aria-pressed=${mode === "topic"} onClick=${() => setItem(c.id)}><b>By topic</b></button><button aria-pressed=${mode === "redo"} onClick=${() => setItem("redo")}><b>To redo${redo.length ? ` (${redo.length})` : ""}</b></button><button aria-pressed=${mode === "mixed"} onClick=${() => setItem("mixed")}><b>Mixed set</b></button></div>
    ${mode === "topic" ? html`<section class="card tq-head"><div class="tq-top"><${TopicPick} data=${data} value=${c.id} onPick=${setItem} /><button class="link" onClick=${() => { store.set("topic-mem", null); nav("concepts", c.id); }}>Learn this topic first</button></div>
      <div class="tq-stat"><span class=${"lvl l" + M.lvl}>${LVL[M.lvl]}</span><span>${M.n ? `${M.got} of ${M.max} marks on the ${plural(M.n, "part")} you've marked` : "You haven't marked a question on this topic yet"}</span></div></section>` : null}
    <div class="filters">${F(html`<${React.Fragment}>
      ${mode === "topic" ? html`<select value=${status} onChange=${e => setStatus(e.target.value)} aria-label="Progress"><option value="all">All questions</option><option value="new">Not tried</option><option value="redo">To redo</option><option value="done">Full marks</option></select>` : null}
      ${mode !== "mixed" && types.length > 1 ? html`<select value=${type} onChange=${e => setType(e.target.value)} aria-label="Question type"><option value="all">All types</option>${types.map(t => html`<option key=${t} value=${t}>${tl(t)}</option>`)}</select>` : null}
      ${mode === "topic" && canAs ? html`<label class="tick"><input type="checkbox" checked=${as} onChange=${e => { setAsS(e.target.checked); store.set("tq-as", e.target.checked); }} />Add AS paper questions</label>` : null}</${React.Fragment}>`)}
      ${mode === "mixed" ? html`<button class="ib" onClick=${newMix}>Pick ten different ones</button>` : null}
      ${mode === "redo" && redo.length ? html`<span class="muted">${ready ? `${ready} ready now, marked more than two days ago` : "Marked in the last two days. Best left a little longer."}</span>` : null}
      <span class="grow"></span>${list.length ? html`<button class="btn go" onClick=${() => start(list, title, 0)}>${startLabel(list)}</button>` : null}
    </div>
    ${list.length ? html`<${PartList} data=${data} list=${list} marks=${marks} start=${start} title=${title} />` : mode === "redo" && pqRedo.length ? null : html`<div class="empty-card"><b>${mode === "redo" ? "Nothing to redo" : "No questions match"}</b><p>${mode === "redo" ? "When you mark a past question or a mock and drop a mark, that part appears here." : "Try a different filter."}</p></div>`}
    ${mode === "redo" && pqRedo.length ? html`<section><h2 class="sec-h">From the practice set</h2><div class="plist">${pqRedo.map(q => html`<button key=${q.id} class="prow" onClick=${() => nav("practice", q.id)}><span class="st redo">${store.get("pq", {})[q.id]}/${q.marks}</span><span class="tx"><b>${q.title}</b><small>Practice set</small></span><span class="mk">${q.marks}<i>${q.marks === 1 ? "mark" : "marks"}</i></span></button>`)}</div></section>` : null}
  </div></div>`;
}
