/* ---------- The topic table: every topic as an element, filled by how well you know it ---------- */
const SHORT = { "c-measure": "Units", "c-uncertainty": "Uncertainty", "c-graphs": "Graphs", "c-vectors": "Vectors", "c-kin-graphs": "Motion graphs", "c-suvat": "Suvat", "c-projectiles": "Projectiles", "c-newton": "Newton", "c-drag": "Drag", "c-moments": "Moments", "c-pressure": "Pressure", "c-energy": "Energy", "c-springs": "Springs", "c-materials": "Materials", "c-momentum": "Momentum", "c-current": "Current", "c-resistance": "Resistance", "c-resistivity": "Resistivity", "c-kirchhoff": "Circuits", "c-internal": "E.m.f.", "c-divider": "Dividers", "c-waves": "Waves", "c-em-light": "Light", "c-superposition": "Interference", "c-stationary": "Stationary", "c-photons": "Photons", "c-photoelectric": "Photoelectric", "c-duality": "Duality", "c5-temperature": "Temperature", "c5-heat": "Heat", "c5-gas": "Gases", "c5-circular": "Circular", "c5-shm": "SHM", "c5-damping": "Damping", "c5-gfield": "Gravity", "c5-orbits": "Orbits", "c5-stars": "Stars", "c5-cosmology": "Cosmology", "c6-capacitors": "Capacitors", "c6-rc": "Discharge", "c6-efield-point": "Point charges", "c6-efield-uniform": "Uniform field", "c6-magnetic": "Magnetism", "c6-induction": "Induction", "c6-nucleus-particles": "Nucleus", "c6-radioactivity": "Decay", "c6-nuclear-energy": "Fission, fusion", "c6-xray-nuclear-imaging": "X-rays", "c6-ultrasound": "Ultrasound" };
const SYM = { "c-measure": "SI", "c-uncertainty": "Δx", "c-graphs": "mx+c", "c-vectors": "cos θ", "c-kin-graphs": "s–t", "c-suvat": "v²", "c-projectiles": "g", "c-newton": "F", "c-drag": "D", "c-moments": "Fd", "c-pressure": "p", "c-energy": "E", "c-springs": "k", "c-materials": "σ", "c-momentum": "mv", "c-current": "I", "c-resistance": "R", "c-resistivity": "ρ", "c-kirchhoff": "ΣI", "c-internal": "ε", "c-divider": "V", "c-waves": "λ", "c-em-light": "n", "c-superposition": "ax/D", "c-stationary": "½λ", "c-photons": "hf", "c-photoelectric": "φ", "c-duality": "h/p", "c5-temperature": "T", "c5-heat": "c", "c5-gas": "pV", "c5-circular": "ω", "c5-shm": "ω²x", "c5-damping": "f₀", "c5-gfield": "GM", "c5-orbits": "T²", "c5-stars": "L", "c5-cosmology": "H₀", "c6-capacitors": "C", "c6-rc": "CR", "c6-efield-point": "Qq", "c6-efield-uniform": "V/d", "c6-magnetic": "BIL", "c6-induction": "NΦ", "c6-nucleus-particles": "Z", "c6-radioactivity": "N₀", "c6-nuclear-energy": "mc²", "c6-xray-nuclear-imaging": "μ", "c6-ultrasound": "Z²" };
const MOD_NAME = { 1: "Practical skills", 2: "Foundations", 3: "Forces and motion", 4: "Electrons, waves and photons", 5: "Newtonian world and astrophysics", 6: "Particles and medical physics" };
function TopicTable({ data, nav, marks }) {
  const CS = data.concepts?.concepts || []; const M = useMemo(() => Object.fromEntries(CS.map(c => [c.id, mastery(data, c, marks)])), [CS, marks, data.asAll]);
  const mods = [...new Set(CS.map(c => c.module))].sort(), groups = mods.includes(1) && mods.includes(2) ? [[1, 2], ...mods.filter(m => m > 2).map(m => [m])] : mods.map(m => [m]);
  const phone = usePhone(), sec = CS.filter(c => M[c.id].lvl >= 3).length;
  return html`<section class="ptable" aria-label="How well you know each topic">
    <header><h2>Your topics</h2><p>${sec} of ${CS.length} secure</p></header>
    ${groups.map(g => { const L = CS.filter(c => g.includes(c.module)), cells = L.map(c => { const m = M[c.id]; return html`<a key=${c.id} class=${"el l" + m.lvl} href=${"#concepts-" + c.id} onClick=${e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); nav("concepts", c.id); }} title=${`${c.title}: ${LVL[m.lvl]}${m.n ? `, ${m.got}/${m.max} marks` : ""}`}><b>${SYM[c.id] || c.title.slice(0, 2)}</b><span>${SHORT[c.id] || c.title}</span><span class="sr-only">${LVL[m.lvl]}</span></a>`; }), name = g.length > 1 ? "Modules 1 and 2" : "Module " + g[0], sub = g.length > 1 ? "Skills and foundations" : MOD_NAME[g[0]];
      return phone ? html`<details class="pt-fold" key=${g[0]}><summary><b>${name}</b><span>${L.filter(c => M[c.id].lvl >= 3).length} of ${L.length}</span><i class="strip" aria-hidden="true">${L.map(c => html`<i key=${c.id} class=${"el l" + M[c.id].lvl}></i>`)}</i></summary><div class="pt-cells">${cells}</div></details>`
        : html`<div class="pt-row" key=${g[0]}><h3>${name}<small>${sub}</small></h3><div class="pt-cells">${cells}</div></div>`; })}
    <ul class="pt-key">${LVL.map((l, i) => html`<li key=${i}><i class=${"el l" + i}></i>${l}</li>`)}</ul>
  </section>`;
}

/* ---------- Today (A level) ---------- */
const PHASES_AL = [
  { w: "Now to mid February", end: "2027-02-15", t: "Learn Module 5", d: "Thermal physics and gases, then circular motion, oscillations, gravitational fields and astrophysics.", mod: 5 },
  { w: "Mid February to late March", end: "2027-03-28", t: "Learn Module 6", d: "Electric fields, electromagnetism, then capacitors, decay and X-rays together, because they share the same exponential maths.", mod: 6 },
  { w: "April to the exams", end: "2027-06-09", t: "Sit full papers", d: "Timed papers, marked, then your weakest topics. Leave Paper 3 practice until last because it mixes everything.", mod: null },
];
const curPhase = () => { const i = PHASES_AL.findIndex(p => new Date() < new Date(p.end)); return i < 0 ? 2 : i; };
function nextTopics(data, marks) {
  const CS = data.concepts?.concepts || [], ph = PHASES_AL[curPhase()], S = c => mastery(data, c, marks);
  const seq = CS.filter(c => ph.mod ? c.module === ph.mod : c.module >= 5); const main = seq.find(c => S(c).lvl < 3) || CS.find(c => S(c).lvl < 3);
  const weight = c => topicParts(data, c).reduce((t, p) => t + (+p.marks || 0), 0);
  const base = CS.filter(c => c.module <= 4 && S(c).lvl < 3).map(c => [c, S(c)]).sort((a, b) => (b[1].lvl === 2) - (a[1].lvl === 2) || weight(b[0]) - weight(a[0]))[0]?.[0];
  return { main, base };
}
const daysTo = d => { const a = new Date(d), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((a - b) / DAY); };
function ALHome({ data, nav, start, resume }) {
  const marks = useMarks(); const now = Date.now(); const ph = PHASES_AL[curPhase()];
  const left = EXAMS_AL.map(e => ({ ...e, days: daysTo(e.d) })), nextE = left.find(e => e.days >= 0);
  const { main, base } = useMemo(() => nextTopics(data, marks), [data, marks, data.asAll]);
  const rec = Object.entries(marks), redo = rec.filter(([, r]) => isRedo(r)), ready = redo.filter(([, r]) => redoReady(r));
  const week = rec.filter(([, r]) => now - new Date(r.d) < 7 * DAY), wm = week.reduce((t, [, r]) => t + r.max, 0);
  const draft = store.get("mock-draft", null), last = store.get("last-q", null);
  const Row = ({ t, d, act, go, alt }) => html`<li><div><b>${t}</b><p class="wide-only">${d}</p></div><div class="row-acts">${alt || null}<button class="btn ghost" onClick=${go}>${act}</button></div></li>`;
  const fresh = !rec.length;
  return html`<div class="ins"><div class="ins-inner pg today">
    <header class="page-head"><h1>${!nextE ? "Your exams are done" : nextE.days ? `${plural(nextE.days, "day")} until ${PAPERS[nextE.p].name}` : `${PAPERS[nextE.p].name} is today`}</h1>
      <ol class="exam-line">${left.map(e => html`<li key=${e.p} class=${e === nextE ? "now" : ""}><b>${PAPERS[e.p].name}</b><span>${e.when.replace(" 2027", "")}</span></li>`)}</ol></header>
    ${draft ? html`<section class="card resume"><div><b>You have a mock in progress</b><p>${PAPERS[draft.paper].name}, ${SLABEL[draft.slug]}. ${draft.phase === "sit" ? `${clock(elapsedOf(draft))} used.` : "You were marking it."}</p></div><button class="btn go" onClick=${() => { store.set("mock-go", true); nav("mock"); }}>Carry on</button></section>` : null}
    ${draft ? null : html`<${ResumeSet} resume=${resume} />`}
    ${main ? html`<section class="next-up"><div><p class="when">${ph.t}, ${ph.w.replace(/^(Now|Mid)/, x => x.toLowerCase())}</p><h2>${main.title}</h2>
        <p>${main.stats ? `Worth ${main.stats.marks} marks across the ${SESSIONS.length} past exam series.` : ""} ${mastery(data, main, marks).n ? `You've marked ${plural(mastery(data, main, marks).n, "part")} so far.` : "Read the topic, then try its past questions."}</p>
        <div class="row-acts"><button class="btn go big" onClick=${() => { store.set("topic-mem", null); nav("concepts", main.id); }}>Learn this topic</button><button class="btn ghost big" onClick=${() => nav("topicqs", main.id)}>Practise it</button></div></div>
        <div class="big-el" aria-hidden="true"><b>${SYM[main.id] || ""}</b></div></section>` : null}
    <section><h2 class="sec-h">Then</h2><ul class="do-list">
      ${redo.length ? html`<${Row} t=${`Redo ${plural(ready.length || redo.length, "question")}`} d=${ready.length ? "You dropped marks on these more than two days ago. Doing them again is the fastest way to gain marks." : "Marked in the last two days. Leave them a little longer so it's a real test."} act="Open redo list" go=${() => nav("topicqs", "redo")} />` : null}
      ${base ? html`<${Row} t=${`Strengthen: ${base.title}`} d=${`Modules 1 to 4 are about half of the marks. ${mastery(data, base, marks).n ? `You're on ${Math.round(mastery(data, base, marks).pct * 100)}% here.` : "You haven't marked anything on this one yet."}`} act="Practise" go=${() => nav("topicqs", base.id)} alt=${html`<button class="btn quiet" onClick=${() => nav("concepts", base.id)}>Learn</button>`} />` : null}
      <${Row} t="Mixed set of ten" d="Ten questions from ten different topics, so you practise working out which physics to use." act="Start" go=${() => nav("topicqs", "mixed")} />
      ${last && !fresh ? html`<${Row} t="Go back to your last question" d=${`${PAPERS[last.paper]?.name}, ${SLABEL[last.slug] || last.slug}, question ${last.n}`} act="Open" go=${() => goQuestion(last.paper, last.slug, String(last.n))} />` : null}
    </ul></section>
    <${TopicTable} data=${data} nav=${nav} marks=${marks} />
    ${fresh ? html`<p class="muted">The table fills in as you mark questions. Reveal a mark scheme, give yourself a mark, and the topic updates.</p>` : html`<p class="muted">In the last seven days you marked ${plural(week.length, "part")}, worth ${plural(wm, "mark")}.</p>`}
  </div></div>`;
}

/* ---------- Results ---------- */
const backupKeys = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(h556:|h156:|physics:)/.test(k)) o[k] = localStorage.getItem(k); } return o; };
function resultsText(data, marks) {
  const CS = data.concepts?.concepts || [], M = CS.map(c => [c, mastery(data, c, marks)]), att = store.get("attempts", []), pi = partIndex(data);
  const o = [`My revision data for ${COURSE_L}, ${new Date().toLocaleDateString("en-GB")}`]; if (AL) o.push("Exams: Paper 1 on 21 May 2027, Paper 2 on 27 May 2027, Paper 3 on 8 June 2027. I am teaching myself.");
  if (att.length) { o.push("", "MOCKS"); for (const a of att) { const s = Object.values(a.scores || {}).reduce((x, y) => x + y, 0); const g = a.complete !== false && (!a.section || a.section === "all") ? gradeInfo(data.playbook, a.slug, a.paper, s, a.max) : null; o.push(`- ${new Date(a.date).toLocaleDateString("en-GB")}: ${PAPERS[a.paper].name}, ${SLABEL[a.slug]}${a.section && a.section !== "all" ? " Section " + a.section : ""}: ${s}/${a.max}${g ? ` (${gradeTxt(g)})` : ""}, ${Math.round(a.seconds / 60)} min${a.complete === false ? ", only partly marked" : ""}`); } }
  o.push("", "TOPICS (marks on questions I have marked, weakest first)"); for (const [c, m] of M.filter(x => x[1].n).sort((a, b) => a[1].pct - b[1].pct)) o.push(`- ${c.title}: ${m.got}/${m.max} (${Math.round(m.pct * 100)}%), ${LVL[m.lvl]}`);
  const un = M.filter(x => !x[1].n); if (un.length) o.push(`Not started: ${un.map(x => x[0].title).join("; ")}`);
  const why = {}; for (const r of Object.values(marks)) if (isRedo(r) && r.why) why[r.why] = (why[r.why] || 0) + (r.max - r.s); if (Object.keys(why).length) o.push("", "WHY I LOST MARKS", ...Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, n]) => `- ${WHY_L[k]}: ${plural(n, "mark")}`));
  const rd = Object.entries(marks).filter(([, r]) => isRedo(r)).sort((a, b) => new Date(b[1].d) - new Date(a[1].d)).slice(0, 25); if (rd.length) { o.push("", "QUESTIONS I DROPPED MARKS ON (newest first)"); for (const [k, r] of rd) { const p = pi[k]; if (p) o.push(`- ${refLabel(p)}: ${r.s}/${r.max}${r.why ? `, ${WHY_L[r.why].toLowerCase()}` : ""}. ${p.context || ""}`); } }
  return o.join("\n");
}
function Progress({ data, goTech, open, nav }) {
  const marks = useMarks(); const [ver, bump] = useState(0), [del, setDel] = useState(null), [msg, setMsg] = useState(""); const attempts = store.get("attempts", []), pi = partIndex(data);
  const CS = data.concepts?.concepts || [], rec = Object.entries(marks);
  /* older mocks were saved before per-question marks existed: use them too */
  const agg = useMemo(() => { const by = { move: {}, type: {} }; const seen = {}; for (const [k, r] of rec) seen[k] = r.s; for (const a of attempts) for (const [q, s] of Object.entries(a.scores || {})) seen[`${a.paper}:${a.slug}:${q}`] ??= s;
    const add = (g, k, s, m) => { const o = by[g][k] ||= { got: 0, max: 0 }; o.got += s; o.max += m; }; for (const [k, s] of Object.entries(seen)) { const p = pi[k]; if (!p) continue; const m = +p.marks || 0; add("type", p.type, s, m); (p.moves || []).forEach(x => add("move", x, s, m)); } return by; }, [marks, ver, data.asAll]);
  const weak = (g, min) => Object.entries(agg[g]).filter(([, o]) => o.max >= min).map(([k, o]) => [k, o, o.got / o.max]).filter(x => x[2] < .9).sort((a, b) => a[2] - b[2]).slice(0, 6);
  const topics = CS.map(c => [c, mastery(data, c, marks)]).filter(x => x[1].n && x[1].max >= 3 && x[1].pct < .9).sort((a, b) => a[1].pct - b[1].pct).slice(0, 6);
  const why = {}; for (const [, r] of rec) if (isRedo(r) && r.why) why[r.why] = (why[r.why] || 0) + (r.max - r.s); const whyR = Object.entries(why).sort((a, b) => b[1] - a[1]), whyM = Math.max(1, ...whyR.map(x => x[1]));
  const LES = new Set((data.techniques?.lessons || []).map(l => l.id));
  const Bars = ({ rows }) => html`<ul class="rbars">${rows.map(([k, l, o, p, go]) => html`<li key=${k}>${go ? html`<button class="link" onClick=${go}>${l}</button>` : html`<span>${l}</span>`}<span class="rb-t"><i class=${p >= .75 ? "good" : p < .5 ? "bad" : ""} style=${{ width: Math.max(2, Math.round(p * 100)) + "%" }}></i></span><em>${o.got}/${o.max}</em></li>`)}</ul>`;
  const total = rec.reduce((t, [, r]) => [t[0] + r.s, t[1] + r.max], [0, 0]);
  const [paste, setPaste] = useState(null);
  const backupText = () => { store.set("backed-up", new Date().toISOString()); return JSON.stringify({ app: "physics", v: 1, at: new Date().toISOString(), data: backupKeys() }); };
  const restore = () => { try { const j = JSON.parse(paste.slice(paste.indexOf("{"), paste.lastIndexOf("}") + 1)); if (j.app !== "physics" || !j.data) throw 0; const put = Object.entries(j.data).filter(([k, v]) => /^(h556:|h156:|physics:)/.test(k) && typeof v === "string"); put.forEach(([, v]) => JSON.parse(v)); put.forEach(([k, v]) => localStorage.setItem(k, v)); setMsg("Restored. Reloading…"); setTimeout(() => location.reload(), 700); } catch { setMsg("That isn't a complete backup from this app. Copy it again and paste all of it."); } };
  const pq = store.get("pq", {}), pqs = (data.practice?.questions || []).filter(q => pq[q.id] != null); for (const q of pqs) { total[0] += pq[q.id]; total[1] += q.marks; }
  const any = rec.length || attempts.length || pqs.length;
  return html`<div class="lesson results"><header class="page-head"><h1>My results</h1><p>Everything you've marked, and what to work on next. Copy it into a chat to get a plan based on your real marks.</p></header>
    <div class="row-acts"><${CopyBtn} get=${() => resultsText(data, marks)} label="Copy my results for chat" cls="btn" />${any ? html`<button class="btn ghost" onClick=${() => nav("topicqs", "redo")}>Open redo list</button>` : null}</div>
    ${any ? html`<dl class="mk-facts"><div><dt>Parts marked</dt><dd>${rec.length + pqs.length}</dd></div><div><dt>Marks scored</dt><dd>${total[1] ? Math.round(total[0] / total[1] * 100) + "%" : "None yet"}</dd></div><div><dt>Mocks saved</dt><dd>${attempts.length}</dd></div></dl>` : html`<div class="empty-card"><b>Nothing marked yet</b><p>Reveal the mark scheme on any past question and give yourself a mark, or sit a mock. Your weak topics and habits appear here.</p><button class="btn go" onClick=${() => nav("topicqs")}>Choose a topic to practise</button></div>`}
    <${TopicTable} data=${data} nav=${nav} marks=${marks} />
    ${attempts.length ? html`<section><h2 class="sec-h">Mocks</h2><ul class="att">${attempts.map((a, i) => [a, i]).reverse().map(([a, i]) => { const s = Object.values(a.scores || {}).reduce((x, y) => x + y, 0); const g = a.complete !== false && (!a.section || a.section === "all") ? gradeInfo(data.playbook, a.slug, a.paper, s, a.max) : null;
      return html`<li key=${a.date}><div><b>${PAPERS[a.paper].name}, ${SLABEL[a.slug]}${a.section && a.section !== "all" ? `, Section ${a.section}` : ""}</b><small>${new Date(a.date).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}, ${Math.round(a.seconds / 60)} minutes${a.complete === false ? ", partly marked" : ""}${g?.next ? `, ${plural(g.next[1], "mark")} below ${g.next[0]}` : ""}</small></div><span class="att-s"><b>${s}<i>/${a.max}</i></b><small>${g ? gradeTxt(g) : Math.round(s / Math.max(1, a.max) * 100) + "%"}</small></span>
        ${del === i ? html`<button class="ib pen" onClick=${() => { const n = store.get("attempts", []); n.splice(i, 1); store.set("attempts", n); setDel(null); bump(x => x + 1); }}>Delete for good</button>` : html`<button class="ib quiet" onClick=${() => setDel(i)} aria-label="Delete this result">Delete</button>`}</li>`; })}</ul></section>` : null}
    ${any ? html`<div class="r2">
      ${topics.length ? html`<section><h2 class="sec-h">Weakest topics</h2><${Bars} rows=${topics.map(([c, m]) => [c.id, c.title, m, m.pct, () => nav("topicqs", c.id)])} /></section>` : null}
      ${whyR.length ? html`<section><h2 class="sec-h">Why you lose marks</h2><ul class="rbars">${whyR.map(([k, n]) => html`<li key=${k}><span>${WHY_L[k]}</span><span class="rb-t"><i class="bad" style=${{ width: n / whyM * 100 + "%" }}></i></span><em>${plural(n, "mark")}</em></li>`)}</ul></section>` : null}
      ${weak("type", 4).length ? html`<section><h2 class="sec-h">Weakest question types</h2><${Bars} rows=${weak("type", 4).map(([k, o, p]) => [k, tl(k), o, p, GUIDE[k] ? () => nav("guide", k) : null])} /></section>` : null}
      ${weak("move", 4).length ? html`<section><h2 class="sec-h">Weakest techniques</h2><${Bars} rows=${weak("move", 4).map(([k, o, p]) => [k, MOVE_LABEL[k] || k, o, p, LES.has(k) ? () => goTech(k) : null])} /></section>` : null}
    </div>` : null}
    ${(() => { const pl = attempts.flatMap(a => Object.values(a.plans || {})); if (!pl.length) return null; const c = k => pl.filter(x => x === k).length; return html`<section><h2 class="sec-h">Planning on Combination Papers</h2><p>Your 30-second plan was right ${c("right")} times out of ${pl.length}, partly right ${c("partly")}, and wrong ${c("wrong")}.</p></section>`; })()}
    <section class="card backup"><div><h2>Back up your progress</h2><p>Your marks are saved only in this browser. Copy a backup now and then and keep it in your notes, or paste it into the app on another device.</p>${msg ? html`<p role="status"><b>${msg}</b></p>` : null}</div><div class="row-acts"><${CopyBtn} get=${backupText} label="Copy backup" cls="btn ghost" /><button class="btn quiet" aria-expanded=${paste != null} onClick=${() => setPaste(p => p == null ? "" : null)}>Restore a backup</button></div>
      ${paste != null ? html`<div class="paste"><label for="bk-in">Paste your backup here. It replaces the marks in this browser.</label><textarea id="bk-in" rows="4" value=${paste} onInput=${e => setPaste(e.target.value)}></textarea><button class="btn" disabled=${!paste.trim()} onClick=${restore}>Replace my marks with this backup</button></div>` : null}</section>
  </div>`;
}

/* ---------- Topics ---------- */
function Checks({ list }) {
  const [on, setOn] = useState({}); useEffect(() => setOn({}), [list]);
  return html`<ol class="checks">${list.map((c, i) => html`<li key=${i}><p>${c.q}</p>${on[i] ? html`<p class="ck-a">${c.a}</p>` : html`<button class="ib" onClick=${() => setOn(o => ({ ...o, [i]: true }))}>Show answer</button>`}</li>`)}</ol>`;
}
function ConceptsView({ data, open, goTech, item, nav, start }) {
  const ref = useRef(null), marks = useMarks(); const CS = data.concepts?.concepts || [];
  const mem = useRef(store.get("topic-mem", null)), [tab, setTab] = useState(() => mem.current && (!item || mem.current.id === item) ? mem.current.tab : "learn"), [as, setAs] = useState(() => store.get("tq-as", false));
  const cur = CS.some(x => x.id === item) ? item : (CS.some(x => x.id === store.get("concept", null)) ? store.get("concept", null) : CS[0]?.id);
  const born = useRef(true);
  useEffect(() => { store.set("concept", cur); if (!born.current) setTab("learn"); }, [cur]);
  useEffect(() => {
    const el = ref.current; if (!el) return; const back = born.current && mem.current?.id === cur ? mem.current.y || 0 : 0; born.current = false; el.scrollTo(0, back);
    let t = 0; const save = () => store.set("topic-mem", { id: cur, tab, y: el.scrollTop }); save(); const h = () => { clearTimeout(t); t = setTimeout(save, 150); }; el.addEventListener("scroll", h, { passive: true }); return () => { clearTimeout(t); el.removeEventListener("scroll", h); };
  }, [cur, tab]);
  if (!CS.length) return html`<div class="ins"><div class="ins-inner pg"><h1>Topics are still loading</h1></div></div>`;
  const i = CS.findIndex(x => x.id === cur), c = CS[i], m = mastery(data, c, marks), nxt = CS[i + 1], prv = CS[i - 1];
  const mods = [...new Set(CS.map(x => x.module))].sort(); const findQ = r => data.all.find(q => q.paper == r.paper && q.slug === r.slug && q.q === r.q);
  const codes = c.spec || []; const defs = (data.definitions?.items || []).filter(d => (d.spec || []).some(s => specHit(codes, s)));
  const secs = new Set(codes.map(s => s.split("(")[0])); const parts = topicParts(data, c), needs = {}; for (const p of parts) for (const n of p.needs || []) needs[n] = (needs[n] || 0) + 1;
  const know = (data.knowledge?.items || []).filter(k => (k.spec || []).some(s => secs.has(s.split("(")[0])) || needs[k.id] >= Math.max(3, parts.length * .12)).sort((a, b) => (needs[b.id] || 0) - (needs[a.id] || 0)).slice(0, 24);
  const outcomes = (data.spec?.outcomes || []).filter(o => specHit(codes, o.code));
  const idea = Array.isArray(c.idea) ? c.idea : String(c.idea || "").split(/\n\n+/);
  const wrong = [...(c.misconceptions || [])]; const canAs = AL && c.module <= 4, qlist = topicParts(data, c, { as: canAs && as });
  const L = arr => html`<ul>${arr.map((x, j) => html`<li key=${j}>${typeof x === "string" ? x : x.wrong ? html`<span><b class="bad">Wrong:</b> ${x.wrong} <b class="good">Right:</b> ${x.right}</span>` : (x.text || x.trap || "")}</li>`)}</ul>`;
  const text = () => [`${c.title} (${COURSE_L})`, "", c.principle ? "Built on: " + c.principle : "", ...idea, "", "STEP BY STEP", ...(c.buildup || []).map((x, j) => `${j + 1}. ${String(x).replace(/^\s*\d+[.)]\s*/, "")}`), ...(c.more?.length ? ["", "HARDER EXAM IDEAS", ...c.more.map(x => `- ${x.h}: ${x.t}`)] : []), "", "DEFINITIONS", ...defs.map(d => `- ${d.term}: ${d.model}`), "", "WHERE MARKS ARE LOST", ...(c.traps || []).map(x => "- " + (typeof x === "string" ? x : x.text || x.right || "")), "", "SPECIFICATION", ...outcomes.map(o => `- ${o.code} ${o.text}`), "", `My marks on this topic: ${m.n ? `${m.got}/${m.max}` : "none yet"}`].filter((x, j, a) => x !== "" || a[j - 1] !== "").join("\n");
  return html`<div class="ins topic" ref=${ref}><div class="ins-inner"><div class="tq-layout">
    <nav class="tq-nav" aria-label="Topics">${mods.map(mm => html`<${React.Fragment} key=${mm}><h2>Module ${mm}</h2>${CS.filter(x => x.module === mm).map(x => html`<a key=${x.id} href=${"#concepts-" + x.id} title=${x.title} class=${cur === x.id ? "on" : ""} aria-current=${cur === x.id ? "page" : null} onClick=${e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); nav("concepts", x.id); }}><i class=${"el l" + mastery(data, x, marks).lvl}></i><span>${SHORT[x.id] || x.title}</span></a>`)}</${React.Fragment}>`)}</nav>
    <article class="lesson">
      <div class="phone-pick"><${TopicPick} data=${data} value=${cur} onPick=${id => nav("concepts", id)} /></div>
      <header class="tp-head"><div><h1>${c.title}</h1><p>${c.principle}</p></div><div class="big-el small" aria-hidden="true"><b>${SYM[c.id] || ""}</b></div></header>
      <div class="tp-bar"><div class="tabs2" role="tablist">${[["learn", "Learn"], ["remember", "Remember"], ["exam", `Exam questions (${parts.length})`]].map(([k, l]) => html`<button key=${k} role="tab" aria-selected=${tab === k} onClick=${() => setTab(k)}>${l}</button>`)}</div><${CopyBtn} get=${text} /></div>
      ${tab === "learn" ? html`<div class="read">
        ${idea.map((p, j) => html`<section key=${j}>${c.leads?.[j] ? html`<h2>${c.leads[j].replace(/[.:]$/, "")}</h2>` : null}<p>${p}</p></section>`)}
        ${(c.fig || []).map((f, j) => html`<figure key=${j}><div dangerouslySetInnerHTML=${{ __html: f.svg }}></div><figcaption>${f.caption}</figcaption></figure>`)}
        ${c.sim && SIMS[c.sim] ? html`<section class="wide"><h2>Try it</h2>${c.sim_guide ? html`<p>${c.sim_guide}</p>` : null}<${Sim} id=${c.sim} /></section>` : null}
        ${c.buildup?.length ? html`<section><h2>Step by step from the principle</h2><ol class="steps">${c.buildup.map((x, j) => html`<li key=${j}>${String(x).replace(/^\s*\d+[.)]\s*/, "")}</li>`)}</ol></section>` : null}
        ${c.worked?.length ? html`<section><h2>Worked examples</h2>${c.worked.map((w, j) => html`<details class="wk" key=${j} open=${j === 0}><summary>${w.title}</summary><p>${w.problem}</p><ol class="steps">${w.steps.map((s, k) => html`<li key=${k}>${s}</li>`)}</ol><p class="ans2"><b>Answer</b> ${w.answer}</p></details>`)}</section>` : null}
        ${c.more?.length ? html`<section><h2>Harder exam ideas</h2><p class="muted">Finer points that past papers have asked for, or could.</p>${c.more.map((x, j) => html`<details class="wk" key=${j}><summary>${x.h}</summary><p>${x.t}</p></details>`)}</section>` : null}
        ${c.see?.length ? html`<p class="muted">Some questions on this topic also need ${c.see.map((id, j) => html`<${React.Fragment} key=${id}>${j ? " and " : ""}<a class="link" href=${"#concepts-" + id} onClick=${e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); nav("concepts", id); }}>${CS.find(x => x.id === id)?.title}</a></${React.Fragment}>`)}.</p>` : null}
        ${wrong.length ? html`<section><h2>Ideas to watch for</h2>${L(wrong)}</section>` : null}
        ${c.lab?.length ? html`<section><h2>In the lab</h2>${c.lab.map((l, j) => html`<details class="wk" key=${j}><summary>${l.title}</summary><dl class="lab">${[["apparatus", "Apparatus"], ["change", "Change"], ["measure", "Measure"], ["plot", "Plot"], ["uncertainty", "Uncertainty"]].filter(([k]) => l[k]).map(([k, n]) => html`<div key=${k}><dt>${n}</dt><dd>${Array.isArray(l[k]) ? l[k].join("; ") : l[k]}</dd></div>`)}</dl></details>`)}</section>` : null}
        ${c.checks?.length ? html`<section><h2>Check yourself</h2><${Checks} list=${c.checks} /></section>` : null}
        <div class="tp-next"><button class="btn go big" onClick=${() => setTab("exam")}>Try the exam questions</button></div>
      </div>` : tab === "remember" ? html`<div class="read">
        ${defs.length ? html`<section><h2>Definitions to know word for word</h2><dl class="deflist">${defs.map(d => html`<div key=${d.id}><dt>${d.term}</dt><dd>${d.model}${d.also ? html`<small>${d.also}</small>` : null}</dd></div>`)}</dl><button class="btn ghost" onClick=${() => nav("definitions", defs[0].id)}>Drill these definitions</button></section>` : null}
        ${know.length ? html`<section><h2>Ideas and equations these questions use</h2><dl class="deflist">${know.map(k => html`<div key=${k.id}><dt>${k.name}${k.sheet === true ? html`<em>in the booklet</em>` : k.recall ? html`<em class="bad">learn it</em>` : null}</dt>${k.text ? html`<dd>${k.text}</dd>` : null}</div>`)}</dl></section>` : null}
        ${c.translate?.length ? html`<section><h2>What to write in the exam</h2><dl class="deflist two">${c.translate.map((t, j) => html`<div key=${j}><dt>${t.understand}</dt><dd>${t.write}</dd></div>`)}</dl></section>` : null}
        ${c.traps?.length ? html`<section class="lose"><h2>Where marks are lost</h2>${L(c.traps)}</section>` : null}
        ${outcomes.length ? html`<section><h2>What the specification says</h2><dl class="deflist codes2">${outcomes.map(o => html`<div key=${o.code}><dt>${o.code}</dt><dd>${o.text}</dd></div>`)}</dl></section>` : null}
      </div>` : html`<div class="read full">
        <section class="tq-stat"><span class=${"lvl l" + m.lvl}>${LVL[m.lvl]}</span><span>${m.n ? `${m.got} of ${m.max} marks on the ${plural(m.n, "part")} you've marked` : "Nothing marked on this topic yet"}</span></section>
        ${c.exam_shapes?.length ? html`<details class="wk"><summary>How the exams test this topic</summary><ul class="shapes">${c.exam_shapes.map((s, j) => html`<li key=${j}><b>${s.shape}</b>${s.marks_typical ? ` Usually ${s.marks_typical} marks.` : ""}<div>${(s.refs || []).map((r, k) => html`<button key=${k} class="link" onClick=${() => open(r.paper, r.slug, findQ(r))}>${refLabel(r)}</button>`)}</div></li>`)}</ul></details>` : null}
        <div class="filters">${canAs ? html`<label class="tick"><input type="checkbox" checked=${as} onChange=${e => { setAs(e.target.checked); store.set("tq-as", e.target.checked); }} />Add AS paper questions</label>` : null}<span class="grow"></span><button class="btn go" onClick=${() => start(qlist, c.title, 0)}>Start from the easiest</button></div>
        <${PartList} data=${data} list=${qlist} marks=${marks} start=${start} title=${c.title} limit0=${15} />
      </div>`}
      <footer class="tp-foot">${prv ? html`<button class="btn quiet" onClick=${() => nav("concepts", prv.id)}>Previous: ${SHORT[prv.id] || prv.title}</button>` : html`<span></span>`}${nxt ? html`<button class="btn quiet" onClick=${() => nav("concepts", nxt.id)}>Next: ${SHORT[nxt.id] || nxt.title}</button>` : null}</footer>
    </article></div></div></div>`;
}

/* ---------- Practice set ---------- */
function PracticeSet({ data, item }) {
  const P = data.practice?.questions || []; const [style, setStyle] = useState("all"), [state, setState] = useState("all"), [on, setOn] = useState(item || null), [shown, setShown] = useState({}), [marks, setMarks] = useState(() => store.get("pq", {}));
  useEffect(() => { store.set("pq", marks); }, [marks]); useEffect(() => { if (item) setTimeout(() => document.querySelector(".pq2.open")?.scrollIntoView({ block: "start" }), 60); }, [item]);
  const SL = { "six-mark": "Six-mark", uncertainty: "Uncertainty", linearise: "Choosing what to plot", ratio: "Ratio and scaling", "show-that": "Show that", mcq: "Multiple choice", exponential: "Exponentials and logs", synoptic: "Mixed topics", explain: "Explain", calculation: "Calculation", practical: "Practical" };
  const styles = [...new Set(P.map(q => q.style))]; const sl = s => SL[s] || tl(s) || s;
  const list = P.filter(q => (style === "all" || q.style === style) && (state === "all" || (state === "new" ? marks[q.id] == null : marks[q.id] != null && marks[q.id] < q.marks)));
  const lines = s => String(s || "").split("\n").map((l, i) => html`<p key=${i}>${l}</p>`);
  return html`<div class="lesson"><header class="page-head"><h1>Practice set</h1><p>${P.length} original questions in the styles that are hardest to find practice for. Answer on paper, then mark yourself.</p></header>
    <div class="filters"><select value=${style} onChange=${e => setStyle(e.target.value)} aria-label="Style"><option value="all">All styles</option>${styles.map(s => html`<option key=${s} value=${s}>${sl(s)}</option>`)}</select><select value=${state} onChange=${e => setState(e.target.value)} aria-label="Progress"><option value="all">All questions</option><option value="new">Not tried</option><option value="redo">To redo</option></select></div>
    <div class="pqs">${list.map(q => { const o = on === q.id, m = marks[q.id]; return html`<article class=${"pq2" + (o ? " open" : "")} key=${q.id}>
      <button class="pq-h" aria-expanded=${o} onClick=${() => setOn(o ? null : q.id)}><span class=${"st " + (m == null ? "none" : m >= q.marks ? "good" : "redo")}>${m == null ? "" : m >= q.marks ? html`<${Icon} n="check" size=${12} />` : `${m}/${q.marks}`}</span><span class="tx"><b>${q.title}</b><small>${sl(q.style)}, ${data.spec?.sections?.[q.topic]?.toLowerCase() || q.topic}</small></span><span class="mk">${q.marks}<i>${q.marks === 1 ? "mark" : "marks"}</i></span></button>
      ${o ? html`<div class="pq-b"><div class="pq-stem">${lines(q.stem)}</div>
        ${q.options?.length ? html`<ol class="pq-opts" type="A">${q.options.map((x, i) => html`<li key=${i}>${x.replace(/^[A-D][\s.)]+/, "")}</li>`)}</ol>` : null}
        ${q.parts?.length ? html`<div class="pq-parts">${q.parts.map((p, i) => html`<div key=${i}><b>${p.label}</b><div>${p.text}</div><span>[${p.marks}]</span></div>`)}</div>` : null}
        ${!shown[q.id] ? html`<button class="btn" onClick=${() => setShown(s => ({ ...s, [q.id]: true }))}>Show mark scheme</button>` : html`<div class="pq-ms">
          <p class="ans2"><b>Answer</b> ${q.answer}</p>${q.explain ? html`<p>${q.explain}</p>` : null}
          ${q.working?.length ? html`<h3>Working</h3><ol class="steps">${q.working.map((w, i) => html`<li key=${i}>${w}</li>`)}</ol>` : null}
          ${q.scheme?.length ? html`<h3>Mark scheme</h3><div class="msx"><table><tbody>${q.scheme.map((s, i) => html`<tr key=${i}>${q.scheme.some(x => x.code) ? html`<td class="mk">${s.code || ""}</td>` : null}<td>${s.point}${s.guidance ? html`<div class="gd">${s.guidance}</div>` : null}</td></tr>`)}</tbody></table></div>` : null}
          ${q.levels ? html`<h3>Levels</h3><dl class="codes">${Object.entries(q.levels).sort((a, b) => parseInt(b[0].match(/\d/)) - parseInt(a[0].match(/\d/))).map(([k, v]) => html`<${React.Fragment} key=${k}><dt>${k}</dt><dd>${v}</dd></${React.Fragment}>`)}</dl>` : null}
          ${q.why ? html`<p class="muted"><b>Tip.</b> ${q.why}</p>` : null}
          <div class=${"mark-row" + (m == null ? "" : m >= q.marks ? " good" : " redo")}><div class="score-row"><b>Your mark</b><${ScoreBtns} max=${q.marks} value=${m ?? null} label="Your mark" onPick=${k => setMarks(x => ({ ...x, [q.id]: k }))} /><span class="of">out of ${q.marks}</span></div></div>
          <${CopyBtn} get=${() => [q.title, q.stem, ...(q.options || []), ...(q.parts || []).map(p => `${p.label} ${p.text} [${p.marks}]`), "", "Answer: " + q.answer, ...(q.working || []), ...(q.scheme || []).map(s => `- ${s.code || ""} ${s.point}`), m != null ? `My mark: ${m}/${q.marks}` : ""].join("\n")} /></div>`}
      </div>` : null}</article>`; })}</div>
  </div>`;
}
