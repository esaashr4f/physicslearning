function gradeInfo(pb, slug, paper, score, max) {
  const only = ["supp", "defs", "units", "graphs"].includes(slug); if (only || !pb?.boundaries) return null;
  const real = pb.boundaries[slug]; let arr, est = false;
  if (real) arr = real[paper - 1];
  else { const all = Object.values(pb.boundaries); const w = all[0][paper - 1]?.length; if (!w) return null; const full = PAPERS[paper].total; arr = Array.from({ length: w }, (_, i) => Math.round(all.reduce((s, x) => s + x[paper - 1][i], 0) / all.length * (max || full) / full)); est = true; }
  if (!arr) return null; const G = arr.length === 6 ? ["A*", "A", "B", "C", "D", "E"] : ["A", "B", "C", "D", "E"];
  let g = "U", next = null; for (let i = 0; i < G.length; i++) if (score >= arr[i]) { g = G[i]; next = i ? [G[i - 1], arr[i - 1] - score] : null; break; } if (g === "U") next = [G[G.length - 1], arr[arr.length - 1] - score];
  return { g, est, next };
}
const gradeTxt = i => i ? `${i.est ? "about " : ""}grade ${i.g}` : null;
const clock = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
const minsFor = (paper, slug, max) => { const P = PAPERS[paper]; return !max || max === P.total ? P.mins : Math.round(max * P.mins / P.total); };
const longTime = m => { const h = Math.floor(m / 60), x = m % 60; return [h ? plural(h, "hour") : "", x ? plural(x, "minute") : ""].filter(Boolean).join(" "); };
const elapsedOf = d => Math.floor(((d.ms || 0) + (d.from ? Date.now() - d.from : 0)) / 1000);
function McqAns({ p }) { return html`<div class="mcq-ans"><span>Answer</span><b>${(String(p.answer).match(/^[A-D]\b/) || [p.answer])[0]}</b><p>${p.why || p.marking_points?.join(" ") || ""}</p></div>`; }
function MockExam({ data, nav }) {
  const phone = usePhone();
  const [draft, setDraftS] = useState(() => store.get("mock-draft", null)), [menu, setMenu] = useState(false);
  const setDraft = f => setDraftS(o => { const n = typeof f === "function" ? f(o) : f; store.set("mock-draft", n); return n; });
  const [pick, setPick] = useState(() => ({ paper: 1, slug: AL ? "jun2019" : "jun2024", section: "all" })), [view, setView] = useState(false), [saved, setSaved] = useState(null), [, tick] = useState(0), [ask, setAsk] = useState(null);
  /* the clock only runs while the paper is on screen */
  const stop = o => o && o.from ? { ...o, ms: (o.ms || 0) + Date.now() - o.from, from: null } : o;
  const carryOn = () => { setDraft(o => o && o.phase === "sit" && !o.from ? { ...o, from: Date.now() } : o); setView(true); };
  useEffect(() => {
    if (store.get("mock-go", false)) { store.set("mock-go", false); if (draft) carryOn(); }
    const h = () => { const n = stop(store.get("mock-draft", null)); store.set("mock-draft", n); setDraftS(n); };
    addEventListener("pagehide", h); return () => { removeEventListener("pagehide", h); store.set("mock-draft", stop(store.get("mock-draft", null))); };
  }, []);
  const D = view && draft ? draft : null, { paper, slug } = D || pick, section = (D || pick).section || "all";
  const reg = data.regions[`p${paper}-${slug}`], partsAll = data.byPaper[`${paper}:${slug}`] || [];
  const parts = useMemo(() => partsAll.filter(p => !p.withdrawn), [partsAll]);
  const qsAll = useMemo(() => buildQuestions(reg, partsAll), [reg, partsAll]);
  const qs = qsAll.filter(q => section === "all" || (section === "A" ? q.mcq : !q.mcq));
  const inSet = new Set(qs.flatMap(q => q.parts.map(p => p.q))), mine = parts.filter(p => inSet.has(p.q));
  const max = mine.reduce((t, p) => t + (+p.marks || 0), 0), mins = minsFor(paper, slug, max);
  useEffect(() => { if (!D?.from) return; const id = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(id); }, [D?.from]);
  const top = useRef(null); useEffect(() => { top.current?.closest(".ins")?.scrollTo(0, 0); }, [D?.phase, view]);
  const isPart = section !== "all";
  const start = () => { setDraft({ paper, slug, section, phase: "sit", ms: 0, from: Date.now(), begun: new Date().toISOString(), scores: {}, why: {}, plans: {} }); setSaved(null); setView(true); };
  if (!D) {
    const S = railFor(pick.paper).filter(s => !s.ext && data.byPaper[`${pick.paper}:${s.slug}`]); const att = store.get("attempts", []); const done = new Set(att.map(a => a.paper + ":" + a.slug)); const hasA = qsAll.some(q => q.mcq) && qsAll.some(q => !q.mcq);
    const dl = draft && `${PAPERS[draft.paper].name}, ${SLABEL[draft.slug]}${draft.section && draft.section !== "all" ? ", Section " + draft.section : ""}`;
    return html`<div class="lesson mk-setup" ref=${top}><header class="page-head"><h1>Sit a mock</h1><p>Answer on paper against the clock, then mark yourself against the mark scheme. You can leave at any point and carry on later.</p></header>
      ${saved ? html`<section class="card saved" role="status"><div><b>${saved.title}: ${saved.got}/${saved.max}${saved.grade ? `, ${saved.grade}` : ""}</b><p>Saved to your results. ${saved.lost ? `${plural(saved.lost, "part")} went onto your redo list.` : "Full marks on every part."}</p></div><button class="btn" onClick=${() => nav("progress")}>See my results</button></section>` : null}
      ${draft ? html`<section class="card resume"><div><b>You have a mock in progress</b><p>${dl} · ${clock(elapsedOf(draft))} used · ${draft.phase === "sit" ? "still answering" : `${Object.keys(draft.scores).length} parts marked`}</p></div><div class="row-acts"><button class="btn go" onClick=${carryOn}>Carry on</button>${ask === "drop" ? html`<button class="btn pen" onClick=${() => { setDraft(null); setAsk(null); }}>Yes, throw it away</button>` : html`<button class="btn ghost" onClick=${() => setAsk("drop")}>Discard</button>`}</div></section>` : null}
      <section class="card mk-pick">
        <div class="seg">${PAPER_IDS.map(p => html`<button key=${p} aria-pressed=${pick.paper === p} onClick=${() => setPick(o => ({ ...o, paper: p, section: "all", slug: data.byPaper[`${p}:${o.slug}`] ? o.slug : "cover" }))}><b>${PAPERS[p].name}</b><small>${PAPERS[p].sub}</small></button>`)}</div>
        <h2>Which exam?</h2>
        ${phone ? html`<select value=${pick.slug} aria-label="Which exam" onChange=${e => setPick(o => ({ ...o, slug: e.target.value, section: "all" }))}>${S.map(s => html`<option key=${s.slug} value=${s.slug}>${s.label.replace(/^Claude Paper: /, "")}${done.has(pick.paper + ":" + s.slug) ? " (done)" : ""}</option>`)}</select>` : html`<div class="mk-grid">${S.map(s => html`<button key=${s.slug} class="mk-opt" aria-pressed=${pick.slug === s.slug} onClick=${() => setPick(o => ({ ...o, slug: s.slug, section: "all" }))}><b>${s.label.replace(/^Claude Paper: /, "")}</b><small>${done.has(pick.paper + ":" + s.slug) ? "Done" : !isReal(s.slug) ? (isCombo(s.slug) ? "Mixed topics" : "Written for this app") : AL && ["jun2024", "jun2025"].includes(s.slug) ? "Save for last" : "Real paper"}</small></button>`)}</div>`}
        ${hasA ? html`<h2>How much of it?</h2><div class="seg mk-len">${[["all", "Whole paper"], ["A", "Section A only"], ["B", "Section B only"]].map(([k, l]) => html`<button key=${k} aria-pressed=${pick.section === k} onClick=${() => setPick(o => ({ ...o, section: k }))}><b>${l}</b></button>`)}</div>` : null}
        <dl class="mk-facts"><div><dt>Marks</dt><dd>${max}</dd></div><div><dt>Time</dt><dd>${longTime(mins)}</dd></div><div><dt>Pace</dt><dd>${(mins / Math.max(1, max)).toFixed(1)} min a mark</dd></div></dl>
        <p class="muted">Have paper, a ruler and your calculator ready. The formulae booklet opens from inside the mock. ${isCombo(slug) ? "Before each question, spend 30 seconds writing a plan: the idea, the equations, the route. You'll rate the plan as well as the answer." : ""}</p>
        <button class="btn go big" disabled=${!qs.length || !!draft} onClick=${start}>Start ${PAPERS[paper].name}, ${SLABEL[slug]}</button>${draft ? html`<p class="muted">Finish or discard the mock in progress first.</p>` : null}
      </section></div>`;
  }
  const secs = elapsedOf(D), over = secs > mins * 60, mark = D.phase === "mark", nM = mine.filter(p => D.scores[p.q] != null).length, got = mine.reduce((t, p) => t + (D.scores[p.q] || 0), 0), allDone = nM === mine.length;
  const gi = allDone && !isPart ? gradeInfo(data.playbook, slug, paper, got, max) : null;
  const pause = () => setDraft(o => o.from ? stop(o) : { ...o, from: Date.now() });
  const leave = () => { setDraft(stop); setView(false); setAsk(null); }, wantFinish = where => over || secs > mins * 45 ? finish() : setAsk(where);
  const finish = () => { setDraft(o => ({ ...o, ms: (o.ms || 0) + (o.from ? Date.now() - o.from : 0), from: null, phase: "mark" })); setAsk(null); };
  const askFinish = html`<span>You still have ${longTime(Math.max(1, Math.round(mins - secs / 60)))} left. Stop and mark now?</span><button class="btn" onClick=${finish}>Yes, mark it</button><button class="btn ghost" onClick=${() => setAsk(null)}>Keep going</button>`;
  const save = () => {
    const att = store.get("attempts", []), marked = mine.filter(p => D.scores[p.q] != null), mMax = marked.reduce((t, p) => t + (+p.marks || 0), 0);
    att.push({ id: Date.now().toString(36), paper, slug, section, date: new Date().toISOString(), seconds: elapsedOf(D), scores: D.scores, max: mMax, full: max, complete: allDone, ...(isCombo(slug) ? { plans: D.plans } : {}) }); store.set("attempts", att);
    for (const p of marked) saveMark(p, { s: D.scores[p.q], ...(D.why?.[p.q] ? { why: D.why[p.q] } : {}) });
    setSaved({ title: `${PAPERS[paper].name}, ${SLABEL[slug]}`, got, max: mMax, grade: gradeTxt(gi), lost: marked.filter(p => D.scores[p.q] < +p.marks).length }); setDraft(null); setView(false); setAsk(null);
  };
  return html`<div class="mk-live" ref=${top}>
    <div class="mock-bar"><div class="mb-t"><b>${PAPERS[paper].name}, ${SLABEL[slug]}${isPart ? ", Section " + section : ""}</b><small>${mark ? `${nM} of ${mine.length} parts marked` : D.from ? "Write your answers on paper" : "Paused"}</small></div>
      ${mark ? html`<span class="mock-score">${got}<i>/${allDone ? max : mine.filter(p => D.scores[p.q] != null).reduce((t, p) => t + +p.marks, 0)}</i>${gi ? html`<em>${gradeTxt(gi)}</em>` : null}</span>` : html`<span class=${"mock-time" + (over ? " over" : "")} role="timer">${over ? "+" + clock(secs - mins * 60) : clock(mins * 60 - secs)}<i>${over ? "over time" : "left"}</i></span>`}
      ${phone ? html`<div class="row-acts">${mark ? html`<button class="btn go" disabled=${!nM} onClick=${() => allDone ? save() : setAsk("save")}>Save</button>` : html`<button class="ib" onClick=${pause}>${D.from ? "Pause" : "Resume"}</button>`}<button class="ib dots" aria-label="Mock options" onClick=${() => setMenu(true)}><i></i><i></i><i></i></button></div>
        <${Sheet} open=${menu} title=${`${PAPERS[paper].name}, ${SLABEL[slug]}`} onClose=${() => setMenu(false)}><div class="toolsheet">${mark ? null : html`<${BookletBtn} />`}${mark ? (nM ? null : html`<button class="ib" onClick=${() => { setMenu(false); setDraft(o => ({ ...o, phase: "sit", from: Date.now() })); }}>Back to answering</button>`) : html`<button class="ib" onClick=${() => { setMenu(false); wantFinish("finish"); }}>Finish and mark</button>`}<button class="ib" onClick=${() => { setMenu(false); leave(); }}>Leave and carry on later</button></div></${Sheet}>` : html`<div class="row-acts">${mark ? (nM ? null : html`<button class="ib" onClick=${() => setDraft(o => ({ ...o, phase: "sit", from: Date.now() }))}>Back to answering</button>`) : html`<${BookletBtn} label="Formulae" /><button class="ib" onClick=${pause}>${D.from ? "Pause" : "Resume"}</button>`}<button class="ib" onClick=${leave}>Leave</button>
        ${mark ? html`<button class="btn go" disabled=${!nM} onClick=${() => allDone ? save() : setAsk("save")}>Save result</button>` : html`<button class="btn" onClick=${() => wantFinish("finish")}>Finish and mark</button>`}</div>`}
      <div class="mb-track"><i style=${{ width: (mark ? nM / Math.max(1, mine.length) : Math.min(1, secs / (mins * 60))) * 100 + "%" }}></i></div>
    </div>
    ${ask === "finish" ? html`<div class="card askbar" role="alert">${askFinish}</div>` : null}
    ${ask === "save" ? html`<div class="card askbar" role="alert"><span>${plural(mine.length - nM, "part")} not marked yet. If you save now there's no grade, and unmarked parts are left out.</span><button class="btn" onClick=${save}>Save anyway</button><button class="btn ghost" onClick=${() => { setAsk(null); const p = mine.find(p => D.scores[p.q] == null); document.querySelector(`[data-mk="${CSS.escape(p.q)}"]`)?.scrollIntoView({ block: "center" }); }}>Go to the next one</button></div>` : null}
    ${!D.from && !mark ? html`<div class="card paused"><b>Paused</b><p>The paper is hidden while the clock is stopped.</p><button class="btn go" onClick=${pause}>Carry on</button></div>` : qs.map(q => html`<section class=${"card mq" + (mark ? " marking" : "")} key=${q.n}>
      <h2>Question ${q.n}<span class="pill mk">${plural(q.marks, "mark")}</span></h2>
      ${mark && isCombo(slug) ? html`<div class="plan-row"><span>Was your 30-second plan right?</span><span class="why-row">${[["right", "Right"], ["partly", "Partly"], ["wrong", "Wrong"]].map(([k, l]) => html`<button key=${k} aria-pressed=${D.plans[q.n] === k} onClick=${() => setDraft(o => ({ ...o, plans: { ...o.plans, [q.n]: k } }))}>${l}</button>`)}</span></div>` : null}
      ${q.rows.map(r => html`<div class=${"mrow" + (mark ? " two" : "")} key=${r.label}>
        <div class="side qp">${r.qp.map((s, i) => html`<div class="zoomable" key=${i} onClick=${e => openZoom(e.currentTarget)}><${Crop} url=${pdfUrl(paper, slug, "qp")} seg=${s} box=${reg.qp} side="qp" /></div>`)}</div>
        ${mark ? html`<div class="side ms">
          ${q.mcq && r.parts[0]?.answer ? html`<${McqAns} p=${r.parts[0]} />` : r.parts.some(p => p.ms?.length && p.ms[0].answer) ? r.parts.map(p => html`<${MsRows} key=${p.q} p=${p} />`) : r.ms.map((u, i) => html`<div class="side" key=${i}>${u.segs.map((s, j) => html`<div class="zoomable" key=${j} onClick=${e => openZoom(e.currentTarget)}><${Crop} url=${pdfUrl(paper, slug, "ms")} seg=${s} box=${reg.ms} side="ms" /></div>`)}</div>`)}
          ${!q.mcq && r.msPage ? html`<${Crop} url=${pdfUrl(paper, slug, "ms")} seg=${[r.msPage, 0, 0]} box=${reg.ms} full=${true} side="ms" />` : null}
          ${!q.mcq && r.shared ? html`<div class="shared">Marked together with ${r.shared}, shown above.</div>` : null}
          ${!q.mcq && r.sharedPage ? html`<div class="shared">On mark scheme page ${r.sharedPage}, shown above.</div>` : null}
          ${r.parts.filter(p => !p.withdrawn).map(p => { const v = D.scores[p.q]; return html`<div class=${"mark-row" + (v == null ? "" : v >= +p.marks ? " good" : " redo")} key=${p.q} data-mk=${p.q}><div class="score-row"><b>${p.q}</b><${ScoreBtns} max=${+p.marks || 0} value=${v ?? null} label=${"Mark for " + p.q} onPick=${k => setDraft(o => ({ ...o, scores: { ...o.scores, [p.q]: k } }))} /><span class="of">out of ${p.marks}</span></div>
            ${p.ms_note ? html`<div class="msnote"><b>${p.ms_note.verdict === "error" ? "Mark scheme error" : "Mark scheme quirk"}</b> ${p.ms_note.note}</div>` : null}
            ${v != null && v < +p.marks ? html`<${WhyPick} value=${D.why?.[p.q]} label="What went wrong?" onPick=${k => setDraft(o => ({ ...o, why: { ...o.why, [p.q]: k } }))} />` : null}</div>`; })}
        </div>` : null}
      </div>`)}
    </section>`)}
    ${mark ? html`<div class="mk-end"><button class="btn go big" disabled=${!nM} onClick=${() => allDone ? save() : setAsk("save")}>Save result</button>${ask === "save" ? html`<p class="muted">${plural(mine.length - nM, "part")} not marked yet. <button class="link" onClick=${save}>Save anyway</button></p>` : null}</div>` : D.from ? ask === "finish-end" ? html`<div class="card askbar" role="alert">${askFinish}</div>` : html`<div class="mk-end"><button class="btn big" onClick=${() => wantFinish("finish-end")}>Finish and mark</button></div>` : null}
  </div>`;
}
