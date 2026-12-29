function PageTone() {
  const [lit, setLit] = useState(() => { try { return localStorage.getItem("physics:pages") === "light"; } catch { return false; } });
  return html`<label class="switch pg-tone"><span>Darken exam pages in dark mode</span><input type="checkbox" role="switch" checked=${!lit} onChange=${() => { const n = !lit; setLit(n); try { localStorage.setItem("physics:pages", n ? "light" : "dark"); } catch {} syncDark(); }} /><i></i></label>`;
}
function Settings({ open, onClose }) {
  const ref = useRef(null); useEffect(() => { const d = ref.current; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return html`<dialog ref=${ref} class="sheet-dlg set-dlg" onClose=${onClose} onClick=${e => { if (e.target === ref.current) onClose(); }}><div class="dlg-in"><header><h2>Settings</h2><button class="ib" onClick=${onClose}>Close</button></header>
    <section><h3>Course</h3><div class="seg"><button aria-pressed=${!AL} onClick=${() => AL && setCourse("as")}><b>AS level</b></button><button aria-pressed=${AL} onClick=${() => !AL && setCourse("al")}><b>A level</b></button></div><p class="muted">Your marks are kept separately for each course.</p></section>
    <section><h3>Appearance</h3><${ThemeSwitch} /><${PageTone} /></section>
    <section class="set-keys"><h3>Keyboard</h3><dl class="keys"><div><dt><kbd>/</kbd></dt><dd>Search</dd></div><div><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Previous and next question</dd></div><div><dt><kbd>R</kbd></dt><dd>Show the mark scheme</dd></div></dl></section>
  </div></dialog>`;
}
function PaperPicker({ sel, setSel, grid }) {
  const S = railFor(sel.paper), real = S.filter(s => isReal(s.slug) || s.ext), own = S.filter(s => !isReal(s.slug) && !s.ext);
  const chip = s => html`<button key=${s.slug} class="chip" aria-pressed=${sel.slug === s.slug} onClick=${() => setSel(o => ({ ...o, slug: s.slug, q: null }))}>${isReal(s.slug) || s.ext ? (s.slug === "specimen" ? "Specimen" : `${s.m === "June" ? "June" : "Nov"} ${s.y}`) : s.label.replace(/^Claude Paper: (.)/, (_, c) => c.toUpperCase()).replace("Combination Paper", "Combination")}</button>`;
  const ref = useRef(null); useEffect(() => { const el = ref.current?.querySelector('[aria-pressed="true"]'); if (el) ref.current.scrollLeft = el.offsetLeft - ref.current.clientWidth / 2 + el.clientWidth / 2; }, [sel.slug, sel.paper]);
  return html`<div class=${grid ? "rail grid" : "rail"}><div class="seg" role="group" aria-label="Paper">${PAPER_IDS.map(p => html`<button key=${p} aria-pressed=${sel.paper === p} title=${PAPERS[p].sub} onClick=${() => setSel(s => ({ ...s, paper: p, slug: railFor(p).some(x => x.slug === s.slug) ? s.slug : "cover", q: null }))}><b>${PAPERS[p].name}</b></button>`)}</div>
    <div class="sessions" role="group" aria-label="Exam" ref=${ref}>${real.map(chip)}<i class="sep" aria-hidden="true"></i>${own.map(chip)}</div></div>`;
}
/* the saved set, if this question is where it had got to */
const queueAt = q => { const Q = q && savedSet(), it = Q?.list[Q.i]; return it && it.paper === q.paper && it.slug === q.slug && qnum(it.parts[0]) === qnum(q.q) ? Q : null; };
/* the practical lab is its own set of files, loaded only when opened */
function LabHost({ data, item, nav, start }) {
  const ref = useRef(null), lab = useRef(null), cur = useRef({}); cur.current = { data, nav, start, item }; const [bad, setBad] = useState(false);
  useEffect(() => {
    let off = false; if (!document.querySelector("link[data-lab]")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "lab/lab.css"; l.dataset.lab = "1"; document.head.append(l); }
    import(new URL("lab/lab.js", document.baseURI).href).then(m => { if (off) return; lab.current = m.mount(ref.current, { item: cur.current.item, store, nav: (p, i) => cur.current.nav(p, i), start: (q, t) => cur.current.start(q, t), questions: () => cur.current.data.all }); }, () => setBad(true));
    return () => { off = true; lab.current?.destroy(); lab.current = null; };
  }, []);
  useEffect(() => { lab.current?.show(item); }, [item]);
  return html`<div class="ins lab-ins">${bad ? html`<div class="empty-card"><b>The lab did not load</b><p>Check your connection, then try again.</p><button class="btn go" onClick=${() => location.reload()}>Try again</button></div>` : html`<div ref=${ref}></div>`}</div>`;
}
function App() {
  const [data, setData] = useState({ all: [], byPaper: {}, ins: {}, regions: {}, ready: false }), [fail, setFail] = useState(false);
  const init = store.get("sel", { paper: 1, slug: "jun2024" });
  const [sel, setSel] = useState(() => { const h = parseHash(location.hash); const q = h.page === "questions" && parseQ(h.item); return q ? { paper: q.paper, slug: q.slug, q: { q: q.q }, nonce: 1 } : { paper: PAPERS[init.paper] ? init.paper : 1, slug: SLABEL[init.slug] ? init.slug : "jun2024", q: null, nonce: 0 }; });
  const [route, setRoute] = useState(() => parseHash(location.hash)), [queue, setQueueR] = useState(() => { const h = parseHash(location.hash); return h.page === "questions" ? queueAt(parseQ(h.item)) : null; });
  const setQueueS = Q => { if (Q) store.set("queue", Q); setQueueR(Q); };
  const [specQ, setSpecQ] = useState({ q: "", n: 0 }), [pal, setPal] = useState(false), [cfg, setCfg] = useState(false);
  useEffect(() => { store.set("sel", { paper: sel.paper, slug: sel.slug }); }, [sel.paper, sel.slug]);
  useEffect(() => { const h = () => { const r = parseHash(location.hash); setRoute(r); const q = r.page === "questions" && parseQ(r.item); if (q) { setQueueR(queueAt(q)); setSel(s => ({ paper: q.paper, slug: q.slug, q: { q: q.q }, nonce: s.nonce + 1 })); } }; addEventListener("popstate", h); return () => removeEventListener("popstate", h); }, []);
  useEffect(() => { const k = e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPal(p => !p); } else if (e.key === "/" && !e.target.closest("input, textarea, select") && !document.querySelector("dialog[open]")) { e.preventDefault(); setPal(true); } }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  const nav = (page, item) => { const h = "#" + page + (item ? "-" + item : ""); if (location.hash !== h) { try { history.pushState(null, "", h); } catch {} } if (page !== "questions") setQueueS(null); setRoute({ page, item: item || null }); };
  const titleOf = () => route.page === "concepts" ? data.concepts?.concepts?.find(c => c.id === route.item)?.title : route.page === "techniques" ? data.techniques?.lessons?.find(l => l.id === route.item)?.title.split(":")[0] : route.page === "guide" && route.item ? tl(route.item) : null;
  useEffect(() => { const p = PAGE[route.page], t = titleOf(); document.title = route.page === "home" ? "Physics" : `${t || p.label} · Physics`; document.querySelector("main.main")?.focus({ preventScroll: true });
    const on = document.querySelector(".subnav [aria-current]"), sn = on?.parentElement; if (on) sn.scrollLeft = on.offsetLeft - sn.clientWidth / 2 + on.clientWidth / 2;
    const t2 = setTimeout(() => { const o = document.querySelector(".tq-nav .on"), nv = o?.closest(".tq-nav"); if (o && nv) { nv.scrollTop = o.offsetTop - 120; nv.scrollLeft = o.offsetLeft - 16; } }, 60); return () => clearTimeout(t2); }, [route.page, route.item, data.ready]);
  useEffect(() => {
    const J = (u, d) => fetch(u).then(r => r.ok ? r.json() : d).catch(() => d);
    const need = n => !AL || AL_HAVE.has(n); const g = (n, d = null) => need(n) ? J(`${DATA}${n}.json`, d) : Promise.resolve(d);
    const names = ["questions", "insights", "regions", "spec", "playbook", "nearmiss", "examiners", "techniques", "rootcause", "definitions", "knowledge", "subskills", "gaps", "skill-lessons", "textbook", "concepts", "practice", "coverage", "jun2026", "jun2026-p2"];
    Promise.all(names.map(n => n === "skill-lessons" && AL ? J("data/skill-lessons.json", null) : g(n, n === "questions" ? [] : n === "insights" || n === "regions" ? {} : null))).then(([all, ins, regions, spec, playbook, nearmiss, examiners, techniques, rootcause, definitions, knowledge, subskills, gaps, skillLessons, textbook, concepts, practice, coverage, j26, j26b]) => {
      if (!all.length) { setFail(true); return; }
      KNOW = Object.fromEntries((knowledge?.items || []).map(i => [i.id, i]));
      const rcIndex = {}; for (const r of rootcause?.parts || []) rcIndex[`${r.paper}:${r.slug}:${r.q}`] = r;
      const nmIndex = {}; for (const it of nearmiss?.items || []) for (const r of it.refs || []) (nmIndex[`${r.paper}:${r.slug}:${r.q}`] ||= []).push(it);
      const byPaper = {}; const put = q => (byPaper[`${q.paper}:${q.slug}`] ||= []).push(q);
      all.forEach(put); (coverage?.parts || []).forEach(put); [j26, j26b].forEach(x => Array.isArray(x) && x.forEach(put)); Object.assign(regions, coverage?.regions || {});
      const base = { all, byPaper, ins, regions, spec, playbook, nearmiss, nmIndex, examiners, techniques, rootcause, rcIndex, definitions, knowledge, subskills, gaps, skillLessons, textbook, concepts, practice, coverage, asAll: [], ready: true };
      setData(base);
      /* the AS papers join the A level course: same topics, more questions */
      if (AL) Promise.all(["questions", "regions", "examiners"].map(n => J(`data/${n}.json`, null))).then(([aq, ar, ae]) => {
        if (!aq) return; const asAll = aq.map(q => ({ ...q, slug: "as-" + q.slug })), by2 = { ...byPaper }, reg2 = { ...regions }, ex2 = { ...examiners };
        for (const q of asAll) (by2[`${q.paper}:${q.slug}`] ||= []).push(q);
        for (const [k, v] of Object.entries(ar || {})) reg2[k.replace(/^(p\d)-/, "$1-as-")] = v; for (const [k, v] of Object.entries(ae || {})) ex2[k.replace(/^(p\d)-/, "$1-as-")] = v;
        setData({ ...base, asAll, byPaper: by2, regions: reg2, examiners: ex2 });
      });
    });
  }, []);
  const goTech = id => ({ know: 1, skills: 1, defs: 1, gaps: 1 })[id] ? nav({ know: "knowledge", skills: "skills", defs: "definitions", gaps: PAGE.gaps ? "gaps" : "knowledge" }[id]) : nav("techniques", id);
  const openSpec = code => { setSpecQ(o => ({ q: code, n: o.n + 1 })); nav("spec"); };
  const open = (paper, slug, q) => { setQueueS(null); setSel(s => ({ paper: +paper, slug, q: q ? (typeof q === "string" ? { q } : q) : null, nonce: s.nonce + 1 })); nav("questions", q ? `p${paper}-${slug}-q${q.q || q}` : null); };
  const setQueue = Q => { setQueueS(Q); if (Q && !Q.done) { const it = Q.list[Q.i]; setSel(s => ({ paper: it.paper, slug: it.slug, q: { q: it.parts[0] }, nonce: s.nonce + 1 })); } };
  /* a set is a list of whole questions, each knowing which of its parts were asked for */
  const start = (list, title, i = 0) => { const out = [], seen = {}; let at = 0; list.forEach((p, k) => { const key = `${p.paper}:${p.slug}:${qnum(p.q)}`; if (!(key in seen)) { seen[key] = out.length; out.push({ paper: p.paper, slug: p.slug, parts: [] }); } out[seen[key]].parts.push(p.q); if (k === i) at = seen[key]; }); if (!out.length) return; const back = queue?.done ? queue.back : { page: route.page, item: route.item }; nav("questions"); setQueue({ title, list: out, i: at, back, at: new Date().toISOString() }); };
  const resume = Q => { nav("questions"); setQueue(Q); };
  useEffect(() => { const h = e => { const { paper, slug, q } = e.detail; open(paper, slug, q); }; addEventListener("h156-open", h); return () => removeEventListener("h156-open", h); });
  const index = useSearchIndex(data), phone = usePhone();
  const run = a => a.spec ? openSpec(a.spec) : a.q ? open(a.q.paper, a.q.slug, a.q) : nav(a.page, a.item);
  const P = PAGE[route.page] || PAGE.home, v = P.id, S = SECTIONS.find(s => s.id === P.sec);
  useEffect(() => { store.set("sec-" + P.sec, { page: v, item: v === "questions" ? null : route.item }); }, [v, route.item]);
  const goSec = s => { if (P.sec === s.id) return nav(s.items[0][0]); const l = store.get("sec-" + s.id, null); if (l && PAGE[l.page]?.sec === s.id) nav(l.page, l.item); else nav(s.items[0][0]); };
  const link = (id, item) => ({ href: "#" + id, onClick: e => { if (e.metaKey || e.ctrlKey || e.button === 1) return; e.preventDefault(); nav(id, item); } });
  const loading = html`<div class="ins"><div class="ins-inner pg">${fail ? html`<div class="empty-card"><b>The questions didn't load</b><p>Check your connection, then try again.</p><button class="btn go" onClick=${() => location.reload()}>Try again</button></div>` : html`<div class="skel" aria-busy="true" aria-label="Loading"><i></i><i></i><i></i></div>`}</div></div>`;
  const sheet = (file, title, intro) => html`<${CheatSheet} key=${file} src=${"data/" + file + ".html"} title=${title} intro=${intro} />`;
  const asNote = AL ? " Written from the AS papers, so it covers Modules 1 to 4." : "";
  const body = !data.ready && v !== "papers" ? loading
    : v === "home" ? (AL ? html`<${ALHome} data=${data} nav=${nav} start=${start} resume=${resume} />` : html`<${Home} data=${data} nav=${nav} openSpec=${openSpec} />`)
    : v === "questions" && queue?.done ? html`<${SetSummary} data=${data} Q=${queue} nav=${nav} start=${start} />`
    : v === "questions" ? html`<div class="with-rail">${queue || phone ? html`<span hidden></span>` : html`<${PaperPicker} sel=${sel} setSel=${setSel} />`}<${QBench} data=${data} sel=${sel} setSel=${setSel} queue=${queue} setQueue=${setQueue} nav=${nav} /></div>`
    : v === "topicqs" ? html`<${TopicQs} data=${data} item=${route.item} setItem=${id => nav("topicqs", id)} start=${start} resume=${resume} nav=${nav} />`
    : v === "papers" ? html`<div class="with-rail"><${PaperPicker} sel=${sel} setSel=${setSel} /><${Bench} data=${data} sel=${sel} setSel=${setSel} /></div>`
    : v === "concepts" ? html`<${ConceptsView} data=${data} open=${open} goTech=${goTech} item=${route.item} nav=${nav} start=${start} />`
    : v === "guide" ? html`<${QuestionGuide} data=${data} open=${open} goTech=${goTech} item=${route.item} setItem=${id => nav("guide", id)} />`
    : v === "techniques" ? html`<${Techniques} data=${data} open=${open} item=${route.item} setItem=${id => nav("techniques", id)} />`
    : v === "skills" ? html`<${Page}><${SkillsBreakdown} data=${data} open=${open} item=${route.item} /></${Page}>`
    : v === "definitions" ? html`<${Page} narrow=${true}><${DefDrill} data=${data} open=${open} item=${route.item} /></${Page}>`
    : v === "knowledge" ? html`<${Page}><${KnowledgeMap} data=${data} open=${open} /></${Page}>`
    : v === "gaps" ? html`<${Page}><${GapCheck} data=${data} /></${Page}>`
    : v === "words" ? sheet("glossary", "Words explained", "What the exam's words and mark scheme codes mean, in plain English, with examples.")
    : v === "givens" ? sheet("givens", "The Givens", "The rules of the exam world: what you can assume, what a question can switch off, and which rule wins when two clash. Choose a past paper reference to open that question." + asNote)
    : v === "cheatsheet" ? html`<${CheatSheet} />`
    : v === "traps" ? sheet("traps", "Traps and misconceptions", "The tempting wrong ideas and the slips mark schemes punish, topic by topic. Read a topic before you practise it and again after marking." + asNote)
    : v === "lab" ? html`<${LabHost} data=${data} item=${route.item} nav=${nav} start=${start} />`
    : v === "mock" ? html`<${Page}><${MockExam} data=${data} nav=${nav} /></${Page}>`
    : v === "practice" ? html`<${Page} narrow=${true}><${PracticeSet} data=${data} item=${route.item} /></${Page}>`
    : v === "progress" ? html`<${Page}><${Progress} data=${data} goTech=${goTech} open=${open} nav=${nav} /></${Page}>`
    : v === "spec" ? html`<${SpecView} data=${data} open=${open} query=${specQ} />`
    : v === "strategy" ? html`<${Playbook} data=${data} open=${open} openSpec=${openSpec} item=${route.item} setItem=${id => nav("strategy", id)} />`
    : v === "textbook" ? html`<${TextbookView} data=${data} open=${open} />`
    : AL ? html`<${ALAnalysis} data=${data} open=${open} openSpec=${openSpec} />` : html`<${Insights} data=${data} open=${open} />`;
  return html`<div class="shell">
      <a class="skip" href="#main" onClick=${e => { e.preventDefault(); document.querySelector("main.main")?.focus(); }}>Skip to content</a>
      <nav class="dock" aria-label="Sections">
        <a class="logo" ...${link("home")} aria-label="Physics, home"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M3 16C6.2 5 9.8 5 13 16s6.8 11 10 0" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><circle cx="27" cy="11" r="3" fill="var(--accent)"/></svg></a>
        ${SECTIONS.map(s => html`<a key=${s.id} class="dk" href=${"#" + s.items[0][0]} aria-current=${P.sec === s.id ? "page" : null} onClick=${e => { if (e.metaKey || e.ctrlKey || e.button === 1) return; e.preventDefault(); goSec(s); }}><${Icon} n=${s.icon} size=${22} /><span>${s.label}</span></a>`)}
        <span class="grow"></span>
        <button class="dk" onClick=${() => setCfg(true)}><${Icon} n="gear" size=${22} /><span>${AL ? "A level" : "AS level"}</span></button>
      </nav>
      <div class="mainwrap">
        <header class="topbar">
          ${S.items.length > 1 && phone ? html`<label class="secpick"><span>${P.label}</span><${Icon} n="down" size=${16} /><select value=${v} onChange=${e => nav(e.target.value)} aria-label=${S.label + " pages"}>${S.items.map(([id, label]) => html`<option key=${id} value=${id}>${label}</option>`)}</select></label>` : S.items.length > 1 ? html`<nav class="subnav" aria-label=${S.label}>${S.items.map(([id, label]) => html`<a key=${id} ...${link(id)} aria-current=${v === id ? "page" : null}>${label}</a>`)}</nav>` : html`<b class="tb-title">Physics</b>`}
          <button class="searchbtn" onClick=${() => setPal(true)} aria-label="Search"><${Icon} n="search" size=${17} /><span>Search</span><kbd>/</kbd></button>
          <button class="gearbtn" onClick=${() => setCfg(true)} aria-label="Settings"><${Icon} n="gear" size=${20} /></button>
        </header>
        <main class="main" id="main" tabindex="-1">${body}</main>
      </div>
      <${Palette} open=${pal} onClose=${() => setPal(false)} index=${index} run=${run} /><${Settings} open=${cfg} onClose=${() => setCfg(false)} /><${ClipDialog} />
    </div>`;
}

ReactDOM.createRoot(document.getElementById("root")).render(COURSE === "as" || COURSE === "al" ? html`<${App} />` : html`<${CourseChooser} />`);
})();
