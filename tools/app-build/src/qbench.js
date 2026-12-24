function PartNote({ p, showAnswer, nm, er, rc, data, focus, exam }) {
  const L = arr => arr && arr.length ? html`<ul>${arr.map((x, i) => html`<li key=${i}>${x}</li>`)}</ul>` : null;
  const tops = data && showAnswer ? topicsOf(data, p) : [];
  if (!showAnswer) return html`<div class="note quiet"><header><b>${p.q}</b><span>${plural(+p.marks || 0, "mark")}, ${tl(p.type).toLowerCase()}</span>${focus ? html`<span class="onset">In your set</span>` : null}</header></div>`;
  const has = p.marking_points?.length || p.allow_reject_ignore?.length || p.pitfalls?.length || p.equations?.length;
  return html`<div class="note">
    <header><b>${p.q}</b><span>${plural(+p.marks || 0, "mark")}, ${tl(p.type).toLowerCase()}</span>${focus ? html`<span class="onset">In your set</span>` : null}${p.withdrawn ? html`<span class="bad">Withdrawn by OCR</span>` : null}</header>
    ${p.type !== "mcq" && p.answer ? html`<div class="ans">${p.answer}</div>` : null}
    ${p.ms_note ? html`<div class="msnote"><b>${p.ms_note.verdict === "error" ? "Mark scheme error" : "Mark scheme quirk"}</b> ${p.ms_note.note}</div>` : null}
    ${exam ? null : html`<${MarkRow} p=${p} />`}
    <div class="folds">
    ${has ? html`<details><summary>What earns the marks</summary>
      ${p.marking_points?.length && !p.ms?.length ? L(p.marking_points) : null}
      ${p.allow_reject_ignore?.length ? html`<div class="blk"><span class="h">Allowed and refused</span>${L(p.allow_reject_ignore)}</div>` : null}
      ${p.pitfalls?.length ? html`<div class="blk pen"><span class="h">Where marks are lost</span>${L(p.pitfalls)}</div>` : null}
      ${p.equations?.length ? html`<div class="blk"><span class="h">Equations</span><p>${p.equations.join(",  ")}</p></div>` : null}
    </details>` : null}
    ${er || nm?.length ? html`<details class="er"><summary>What examiners saw${er?.performance ? html`<em>${er.performance}</em>` : null}</summary>
      ${er?.common_errors?.length ? html`<div class="blk pen"><span class="h">Common mistakes</span>${L(er.common_errors)}</div>` : null}
      ${er?.misconceptions?.length ? html`<div class="blk pen"><span class="h">Misconceptions</span>${L(er.misconceptions)}</div>` : null}
      ${er?.mcq_distractor ? html`<div class="blk"><span class="h">Most popular wrong answer</span><p>${er.mcq_distractor}</p></div>` : null}
      ${er?.good_practice?.length ? html`<div class="blk"><span class="h">What strong answers did</span>${L(er.good_practice)}</div>` : null}
      ${rc ? html`<div class="blk"><span class="h">Why, and how to fix it</span><p>${rc.what_went_wrong} ${rc.fix}</p></div>` : null}
      ${nm?.length ? html`<div class="blk pen"><span class="h">Easy to write, scores nothing</span><ul>${nm.slice(0, 3).map((it, i) => html`<li key=${i}>${it.looks_right}. Write instead: ${it.what_scores}</li>`)}</ul></div>` : null}
    </details>` : null}
    ${p.assumed ? html`<details><summary>What you need to know</summary><p>${p.assumed}</p>${p.needs?.length ? html`<div class="need-chips">${p.needs.map(i => { const it = KNOW[i]; return it ? html`<span key=${i} class=${it.kind || ""}>${it.name}</span>` : null; })}</div>` : null}</details>` : null}
    ${IDEAL_AVAIL.has(p.paper + ":" + p.slug) && !p.withdrawn ? html`<${Ideal} p=${p} />` : null}
    ${EXPL_AVAIL.has(p.paper + ":" + p.slug) && !p.withdrawn ? html`<${Explained} p=${p} />` : null}
    ${p.decode ? html`<details class="decode"><summary>How to see through it</summary><dl class="dec">
      <dt>What it really is</dt><dd>${p.decode.really}</dd><dt>Cues</dt><dd>${p.decode.cues}</dd>
      <dt>Route</dt><dd><ol>${(p.decode.route || []).map((x, i) => html`<li key=${i}>${x}</li>`)}</ol></dd></dl></details>` : null}
    ${p.working?.length ? html`<details><summary>Worked solution</summary><ol class="steps">${p.working.map((x, i) => html`<li key=${i}>${x}</li>`)}</ol>${p.trap ? html`<p><b>The trap here:</b> ${p.trap}</p>` : null}</details>` : p.trap ? html`<details><summary>The trap in this part</summary><p>${p.trap}</p></details>` : null}
    ${p.transfers?.length ? html`<details><summary>Real questions like this one</summary><div class="tr-links">${p.transfers.map((r, i) => html`<button key=${i} class="link" onClick=${() => goQuestion(r.paper, r.slug, r.q)}>${refLabel(r)}</button>`)}</div></details>` : null}
    </div>
    ${tops.length ? html`<p class="learn-links">Topic: ${tops.map((c, i) => html`<${React.Fragment} key=${c.id}>${i ? ", " : ""}<a href=${"#concepts-" + c.id}>${c.title}</a></${React.Fragment}>`)}</p>` : null}
  </div>`;
}
function SetSummary({ data, Q, nav, start }) {
  const marks = useMarks(), pi = partIndex(data), parts = Q.list.flatMap(x => x.parts.map(q => pi[`${x.paper}:${x.slug}:${q}`])).filter(Boolean);
  const whole = Q.list.flatMap(x => (data.byPaper[`${x.paper}:${x.slug}`] || []).filter(p => x.parts.some(q => qnum(q) === qnum(p.q))));
  const done = whole.filter(p => { const r = marks[pk(p)]; return r && r.d >= Q.at; }), got = done.reduce((t, p) => t + marks[pk(p)].s, 0), max = done.reduce((t, p) => t + marks[pk(p)].max, 0);
  const redo = done.filter(p => isRedo(marks[pk(p)])), left = parts.filter(p => !done.includes(p)), b = Q.back || {}, back = () => nav(b.page || "topicqs", b.item);
  const topic = (data.concepts?.concepts || []).find(c => c.id === b.item);
  return html`<div class="ins"><div class="ins-inner pg set-end"><header class="page-head"><h1>${done.length ? `${got} out of ${max}` : "Set finished"}</h1><p>${Q.title}. ${done.length ? (redo.length ? `You dropped marks on ${plural(redo.length, "part")}. They're on your redo list, and it's best to try them again in a couple of days.` : "Full marks on everything you marked.") : "You didn't give yourself any marks, so nothing was saved."}</p></header>
    <div class="row-acts">${topic && redo.length ? html`<button class="btn go" onClick=${() => { store.set("topic-mem", null); nav("concepts", topic.id); }}>Read the topic again</button>` : null}<button class=${"btn " + (topic && redo.length ? "ghost" : "go")} onClick=${back}>Done</button></div>
    ${redo.length ? html`<section><h2 class="sec-h">Marks dropped</h2><${PartList} data=${data} list=${redo} marks=${marks} start=${start} title="Marks dropped" /></section>` : null}
    ${left.length ? html`<section><h2 class="sec-h">Not marked</h2><${PartList} data=${data} list=${left} marks=${marks} start=${start} title="Not marked" /></section>` : null}</div></div>`;
}
function QBench({ data, sel, setSel, queue, setQueue, nav }) {
  if (extOf(sel) && !extOf(sel).ext.pdf) return html`<${ExtBench} data=${data} sel=${sel} />`;
  const QX = extOf(sel), qNoMs = !!(QX && QX.ext.noms);
  const { paper, slug } = sel; const key = `p${paper}-${slug}`; const reg = data.regions[key]; const parts = data.byPaper[`${paper}:${slug}`] || [];
  const marks = useMarks(); const qs = useMemo(() => buildQuestions(reg, parts), [reg, parts]);
  const [cur, setCur] = useState(() => { const l = store.get("last-q", null); return !sel.q && l && l.paper === paper && l.slug === slug ? Math.max(0, qs.findIndex(x => x.n === l.n)) : 0; });
  const [practice, setPractice] = useState(() => store.get("practice", true)); const [shown, setShown] = useState({});
  const mainRef = useRef(null), first = useRef(true);
  const qpUrl = pdfUrl(paper, slug, "qp"), msUrl = pdfUrl(paper, slug, "ms");
  useEffect(() => { store.set("practice", practice); }, [practice]);
  useEffect(() => { if (first.current) { first.current = false; return; } setCur(0); setShown({}); }, [paper, slug]);
  useEffect(() => {
    if (!sel.q) return; const i = qs.findIndex(x => x.n === qnum(sel.q.q)); if (i < 0) return; setCur(i); if (queue) setShown({});
    const t = setTimeout(() => { const lab = ancestor(String(sel.q.q).replace(/\)\d+$/, ")"), qs[i].rows.map(r => r.label)); const rows = qs[i].rows; if (lab && rows.length > 1 && lab !== rows[0].label) mainRef.current?.querySelector(`[data-row="${CSS.escape(lab)}"]`)?.scrollIntoView(); else if (mainRef.current) mainRef.current.scrollTop = 0; }, 350);
    return () => clearTimeout(t);
  }, [sel.nonce, qs.length]);
  const ci = Math.max(0, Math.min(cur, qs.length - 1)), q = qs[ci];
  useEffect(() => { if (!q) return; store.set("last-q", { paper, slug, n: q.n }); if (!/^#questions/.test(location.hash)) return; try { history.replaceState(null, "", `#questions-p${paper}-${slug}-q${q.n}`); } catch {} }, [ci, paper, slug, q?.n]);
  const Q = queue; const inQ = Q ? new Set(Q.list[Q.i]?.parts || []) : null;
  const partSet = inQ && q?.parts.some(p => !p.withdrawn && !inQ.has(p.q));
  const goQ = d => { if (Q) { const j = Q.i + d; if (j >= 0 && j < Q.list.length) setQueue({ ...Q, i: j }); return; } const i = ci + d; if (i < 0 || i >= qs.length) return; setCur(i); if (mainRef.current) mainRef.current.scrollTop = 0; };
  const go = useRef(goQ); go.current = goQ; const revealAll = () => setShown(s => ({ ...s, ...Object.fromEntries((q?.rows || []).map(r => [key + r.label, true])) })); const rev = useRef(revealAll); rev.current = revealAll;
  useEffect(() => {
    const k = e => { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || e.target.closest("input, select, textarea")) return;
      const key = e.key.toLowerCase(); if (key === "arrowright" || key === "j") go.current(1); else if (key === "arrowleft" || key === "k") go.current(-1); else if (key === "r") rev.current(); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  const swipe = useRef(null), phone = usePhone(), [sheet, setSheet] = useState(null);
  if (!reg) return html`<div class="qempty pad">This paper isn't split into questions. Open it under Whole papers instead.</div>`;
  const stOf = x => { const r = x.parts.filter(p => !p.withdrawn).map(p => marks[pk(p)]); return !r.some(Boolean) ? "" : r.some(isRedo) ? "redo" : r.every(Boolean) ? "good" : "part"; };
  const navBtn = x => { const i = qs.indexOf(x), s = stOf(x); return html`<button key=${x.n} class=${"qn" + (i === ci ? " on" : "") + (s ? " " + s : "")} onClick=${() => { setCur(i); if (mainRef.current) mainRef.current.scrollTop = 0; }} aria-current=${i === ci ? "true" : null} aria-label=${`Question ${x.n}, ${plural(x.marks, "mark")}${s === "good" ? ", full marks" : s === "redo" ? ", to redo" : ""}`}>${x.n}</button>`; };
  const secA = qs.filter(x => x.mcq), secB = qs.filter(x => !x.mcq);
  const prev = Q ? Q.i > 0 : ci > 0, next = Q ? Q.i < Q.list.length - 1 : ci < qs.length - 1;
  const got = q ? q.parts.reduce((t, p) => t + (marks[pk(p)]?.s || 0), 0) : 0, nMk = q ? q.parts.filter(p => marks[pk(p)]).length : 0;
  return html`<div class=${"qb" + (Q ? " queue" : "")}>
    ${Q || phone ? null : html`<nav class="qnav" aria-label="Questions">
      ${secA.length ? html`<div class="grp"><span>Section A</span><div class="nums">${secA.map(navBtn)}</div></div>` : null}
      <div class="grp"><span>${secA.length ? "Section B" : "Questions"}</span><div class="nums">${secB.map(navBtn)}</div></div>
    </nav>`}
    <div class="qmain" ref=${mainRef} onTouchStart=${e => { const t = e.touches[0]; let el = e.target, sc = false; while (el && el !== mainRef.current) { if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== "visible") { sc = true; break; } el = el.parentElement; } swipe.current = sc || e.touches.length > 1 ? null : { x: t.clientX, y: t.clientY, t: Date.now() }; }}
      onTouchEnd=${e => { const s0 = swipe.current; swipe.current = null; if (!s0) return; const t = e.changedTouches[0], dx = t.clientX - s0.x, dy = t.clientY - s0.y; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy) && Date.now() - s0.t < 700) goQ(dx < 0 ? 1 : -1); }}><div class="qcard">
      ${Q ? html`<div class="q-queue"><button class="ib" onClick=${() => { const b = Q.back; nav(b?.page || "topicqs", b?.item); }}>Leave set</button><b>${Q.title}</b><span>${Q.i + 1} of ${Q.list.length}</span><div class="mb-track"><i style=${{ width: (Q.i + 1) / Q.list.length * 100 + "%" }}></i></div></div>` : null}
      ${q ? html`
        ${phone ? html`<div class="qhead ph"><div>${Q ? null : html`<button class="pickbtn" onClick=${() => setSheet("paper")}>${PAPERS[paper].name}, ${SLABEL[slug]}<${Icon} n="down" size=${15} /></button>`}<h2>${Q ? `Question ${q.n}` : html`<button onClick=${() => setSheet("num")} aria-label=${`Question ${q.n}. Choose another question`}>Question ${q.n}<${Icon} n="down" size=${20} /></button>`}</h2>${Q ? html`<p>${/^as-/.test(slug) ? "AS " : ""}${PAPERS[paper].name}, ${SLABEL[slug].replace(/^AS /, "")}</p>` : null}</div><button class="ib dots" aria-label="Question tools" onClick=${() => setSheet("tools")}><i></i><i></i><i></i></button></div>
        <${Sheet} open=${sheet === "paper"} title="Choose a paper" onClose=${() => setSheet(null)}><${PaperPicker} sel=${sel} setSel=${f => { setSel(f); }} grid=${true} /><button class="btn go" onClick=${() => setSheet(null)}>Done</button></${Sheet}>
        <${Sheet} open=${sheet === "num"} title="Choose a question" onClose=${() => setSheet(null)}><div class="numsheet" onClick=${e => { if (e.target.closest(".qn")) setSheet(null); }}>${secA.length ? html`<div><h3>Section A</h3><div class="nums">${secA.map(navBtn)}</div></div>` : null}<div><h3>${secA.length ? "Section B" : "Questions"}</h3><div class="nums">${secB.map(navBtn)}</div></div></div></${Sheet}>
        <${Sheet} open=${sheet === "tools"} title=${"Question " + q.n} onClose=${() => setSheet(null)}><div class="toolsheet"><label class="switch"><span>Hide answers until I ask</span><input type="checkbox" role="switch" checked=${practice} onChange=${() => setPractice(v => !v)} /><i></i></label><${CopyBtn} get=${() => questionText(q, reg, paper, slug, data, marks)} /><${CopyImg} get=${() => questionImage(q, reg, paper, slug)} /><${BookletBtn} label="Formulae booklet" /></div></${Sheet}>` : html`<${React.Fragment}><div class="qhead">
          <div><h2>Question ${q.n}</h2><p>${Q || /^as-/.test(slug) ? `${/^as-/.test(slug) ? "AS " : ""}${PAPERS[paper].name}, ${SLABEL[slug].replace(/^AS /, "")}, ` : ""}${plural(q.marks, "mark")}${nMk ? html`<span class=${got >= q.marks ? "good" : ""}>, you have ${got}</span>` : null}</p></div>
          <div class="nav">
            <button class="ib" onClick=${() => goQ(-1)} disabled=${!prev} aria-label="Previous question"><${Icon} n="back" size=${16} /></button>
            <button class="ib" onClick=${() => goQ(1)} disabled=${!next} aria-label="Next question"><${Icon} n="arrow" size=${16} /></button>
          </div>
        </div>
        <div class="qtools">
          <label class="switch"><input type="checkbox" role="switch" checked=${practice} onChange=${() => setPractice(v => !v)} /><i></i><span>Hide answers</span></label>
          <span class="grow"></span>
          <${CopyBtn} get=${() => questionText(q, reg, paper, slug, data, marks)} /><${CopyImg} get=${() => questionImage(q, reg, paper, slug)} /><${BookletBtn} label="Formulae" />
        </div></${React.Fragment}>`}
        ${phone && !store.get("zoomed", false) ? html`<p class="tiny tapnote">Tap a question to enlarge it.</p>` : null}
        ${qNoMs ? html`<p class="shared">This paper's mark scheme isn't stored here, so each part shows the answer and marking points from the analysis.</p>` : null}
        ${q.rows.map(r => {
          const open = !practice || shown[key + r.label]; const hasMs = r.ms.length || r.msPage || r.shared || r.sharedPage; const rm = r.parts.reduce((s, p) => s + (+p.marks || 0), 0), txt = r.parts.some(p => p.ms?.length && p.ms[0].answer);
          return html`<div class=${"qrowx" + (r.parts.length ? "" : " stem")} key=${key + r.label} data-row=${r.label}>
            <div class="side qp">${r.qp.map((s, i) => html`<div class="zoomable" key=${i} onClick=${e => openZoom(e.currentTarget)} title="Click to enlarge"><${Crop} url=${qpUrl} seg=${s} box=${reg.qp} side="qp" /></div>`)}
              ${open && hasMs && !q.mcq && !txt && (r.ms.length || (!qNoMs && r.msPage)) ? html`<div class="msimg"><h3>Mark scheme</h3>${r.ms.map((u, i) => u.segs.map((s, j) => html`<div class="zoomable" key=${u.label + i + "-" + j} onClick=${e => openZoom(e.currentTarget)}><${Crop} url=${msUrl} seg=${s} box=${reg.ms} side="ms" /></div>`))}${!qNoMs && r.msPage ? html`<${Crop} url=${msUrl} seg=${[r.msPage, 0, 0]} box=${reg.ms} full=${true} side="ms" />` : null}</div>` : null}</div>
            ${!r.parts.length && !hasMs ? null : html`<div class="side ms">
              ${!open ? html`<button class="reveal" onClick=${() => setShown(s => ({ ...s, [key + r.label]: true }))}><b>Show the mark scheme${r.label === String(q.n) ? "" : " for " + r.label.replace(/^\d+/, "")}</b><small>${plural(rm, "mark")}</small>${partSet && r.parts.some(p => inQ.has(p.q)) ? html`<em>In your set</em>` : null}</button>` : html`
                ${q.mcq && r.parts[0]?.answer ? html`<${McqAns} p=${r.parts[0]} />` : null}
                ${!q.mcq && txt ? r.parts.map(p => html`<${MsRows} key=${p.q} p=${p} />`) : null}
                ${!txt && r.shared ? html`<p class="shared">Marked together with ${r.shared}, shown above.</p>` : null}
                ${!q.mcq && !txt && !qNoMs && r.sharedPage ? html`<p class="shared">On mark scheme page ${r.sharedPage}, shown above.</p>` : null}
                ${r.parts.map(p => html`<${PartNote} key=${p.q} p=${p} data=${data} showAnswer=${true} focus=${inQ?.has(p.q)} nm=${data.nmIndex?.[pk(p)]} er=${erFor(data.examiners, p)} rc=${data.rcIndex?.[pk(p)]} />`)}`}
            </div>`}
          </div>`;
        })}
        <div class="qfoot">
          ${prev ? html`<button class="btn ghost" onClick=${() => goQ(-1)}>Previous</button>` : html`<span></span>`}
          ${next ? html`<button class="btn go" onClick=${() => goQ(1)}>Next question</button>` : Q ? html`<button class="btn go" onClick=${() => setQueue({ ...Q, done: true })}>Finish set</button>` : html`<button class="btn go" onClick=${() => nav("progress")}>See my results</button>`}
        </div>` : html`<div class="qempty">No questions found for this paper.</div>`}
    </div></div>
  </div>`;
}
