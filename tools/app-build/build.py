import re,json,os
B=os.path.dirname(os.path.abspath(__file__))+'/'; R=lambda p:open(B+p,encoding='utf8').read()
h=R('base-v53.html'); S=lambda n:R('src/'+n)
def rep(a,b,n=1):
    global h
    c=h.count(a); assert c>=1 and (n==0 or c==n),(c,a[:90]); h=h.replace(a,b)
def fn(start,end,new):
    "replace from `start` text up to (not including) `end`"
    global h
    i=h.index(start); j=h.index(end,i+len(start)); h=h[:i]+new+h[j:]
# data first: GUIDE corrections before formatting changes
rep('const html = htm.bind(React.createElement);\n',S('core.js'))
sims=R('sims.js'); i=h.index('/* ---------- Simulations ---------- */'); j=h.index('function ConceptsView(')
k=sims.index('/* ---------- Simulations ---------- */'); h=h[:i]+sims[k:].rstrip()+'\n\n'+h[j:]
fn('function PartNote(','function ExtBench(','')
fn('function QBench(','/* ---------- Specification coverage ---------- */',S('study.js')+S('qbench.js')+'\n')
fn('function ConceptsView(','function gradeFor(','')
fn('function gradeFor(','function pagesTxt(',S('mock.js')+S('views.js')+R('src/home_as.js') if os.path.exists(B+'src/home_as.js') else S('mock.js')+S('views.js'))
fn('function DefDrill(','/* ---------- Techniques ---------- */',S('defs.js')+'\n')
fn('const NAV = AL ? [','function CheatSheet(',S('nav.js'))
fn('const ST_ART = {','const MODS_AL',''); fn('function App() {','</script>',S('app.js'))
rep('gradeFor(data.playbook, lastA.slug, lastA.paper, lastScore) ? " · " + gradeFor(data.playbook, lastA.slug, lastA.paper, lastScore) : ""','gradeInfo(data.playbook, lastA.slug, lastA.paper, lastScore, lastA.max) ? ", " + gradeTxt(gradeInfo(data.playbook, lastA.slug, lastA.paper, lastScore, lastA.max)) : ""')
# icons
rep('  check: "M5 12.5l4.5 4.5L19 7",','  check: "M5 12.5l4.5 4.5L19 7",\n  copy: "M9 9h11v11H9zM5 15H4V4h11v1",\n  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9v.01",\n  down: "M6 9l6 6 6-6",\n  back: "M19 12H5M11 6l-6 6 6 6",\n  flask: "M9 3h6M10 3v6L4.6 18.2A1.9 1.9 0 0 0 6.3 21h11.4a1.9 1.9 0 0 0 1.7-2.8L14 9V3M7.5 15h9",\n  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",')
# availability per course
rep('const EXPL_AVAIL = new Set([','const EXPL_AVAIL = new Set(AL ? [] : ['); rep('const IDEAL_AVAIL = new Set([','const IDEAL_AVAIL = new Set(AL ? [] : [')
rep("SLABEL.cover = COVER.label;","SLABEL.cover = COVER.label; if (AL) [['specimen','Specimen'],['jun2016','June 2016'],['jun2017','June 2017'],['jun2018','June 2018'],['jun2019','June 2019'],['nov2020','November 2020'],['nov2021','November 2021'],['jun2022','June 2022'],['jun2023','June 2023'],['jun2024','June 2024'],['jun2025','June 2025']].forEach(([s, l]) => { SLABEL['as-' + s] = 'AS ' + l; });")
# worked examples per course, all of them
fn('let WORKED = null;','function QuestionGuide(',R('src/worked.js'))
rep('o[q.paper == 1 ? "p1" : "p2"]++;','o["p" + q.paper]++;'); rep('marks: 0, p1: 0, p2: 0 }','marks: 0, p1: 0, p2: 0, p3: 0 }',0)
rep('Paper 1: ${s.p1}, Paper 2: ${s.p2}</span>','${PAPER_IDS.map(p => `Paper ${p}: ${s["p" + p] || 0}`).join(", ")}</span>')
rep('<pre class="model">${G.ex}</pre>','${[].concat(G.ex).map((x, i) => html`<pre class="model" key=${i}>${x}</pre>`)}')
rep('data.playbook?.commands || []).map(c => [c.word, c.need])','data.playbook?.commands || []).map(c => [c.word, c.need])')
G=json.load(open(B+'guide_al.json')); gal={}
for t,v in G.items(): gal[t]={'ex':v['model'],'fix':[[f['field'],f['index'],f['old'],f['new']] for f in v.get('as_only',[])]}
i=h.index('/* ---------- App shell: navigation') if '/* ---------- App shell: navigation' in h else h.index('const ICONS = {')
h=h[:i]+'const GUIDE_AL = '+json.dumps(gal,ensure_ascii=False)+';\nif (AL) for (const [t, v] of Object.entries(GUIDE_AL)) { const G = GUIDE[t]; if (!G) continue; G.ex = v.ex; for (const [f, i, o, n] of v.fix) { if (i == null) { if (Array.isArray(G[f])) { const j = G[f].indexOf(o); if (j >= 0) G[f][j] = n; else G[f] = [].concat(n); } else G[f] = n; } else if (G[f]?.[i] === o) G[f][i] = n; } }\n'+h[i:]
# skills
rep('${Ls.example.solution.map((x, j)','${[].concat(Ls.example.solution).map((x, j)')
# cheat sheet references open AS papers in A level
rep('goQuestion(+pp, sl, qq); return;','goQuestion(+pp, (AL ? "as-" : "") + sl, qq); return;')
# strategy: one section at a time
rep('function Playbook({ data, open, openSpec }) {','function Playbook({ data, open, openSpec, item, setItem }) {')
rep(', ["pb-trend", "Trends"]];','].filter(([id]) => id !== "pb-lost" || data.rootcause); const curSec = SECTIONS.some(s => s[0] === "pb-" + item) ? "pb-" + item : "pb-strategy";\n  useEffect(() => { ref.current?.querySelectorAll(".pb-body > section").forEach(s => { s.hidden = s.id !== curSec; }); ref.current?.scrollTo(0, 0); });')
h=h.replace('const curSec =','const curSec =')
i=h.index('        <section id="pb-trend">'); j=h.index('</section>',i)+10; h=h[:i]+h[j:]
rep('html`<button key=${id} onClick=${() => goto(id)}>${t}</button>`','html`<button key=${id} class=${id === curSec ? "on" : ""} aria-current=${id === curSec ? "page" : null} onClick=${() => setItem(id.slice(3))}>${t}</button>`')
rep(' How often each letter was the right answer: A ${letters.A}, B ${letters.B}, C ${letters.C}, D ${letters.D}.','')
# search
rep('act: { page: "definitions" }','act: { page: "definitions", item: d.id }'); rep('act: { page: "skills" }','act: { page: "skills", item: s.id }')
rep('kind: "Concept", label','kind: "Topic", label'); rep('"Question type", "Concept",','"Question type", "Topic",'); rep('placeholder="Search questions, concepts, definitions, spec codes…"','placeholder="Search questions, topics, definitions…"')
rep('`${q.slug === "supp" ? "Claude practicals" : q.slug === "defs" ? "Claude definitions" : q.slug === "units" ? "Claude units" : q.slug === "graphs" ? "Claude graphs" : "P" + q.paper + " Claude Paper"} Q${q.q}`','refLabel(q)')
rep('function SkillsBreakdown({ data, open }) {','function SkillsBreakdown({ data, open, item }) {'); 
i=h.index('function SkillsBreakdown('); h=h[:i]+h[i:].replace('const [openId, setOpenId] = useState(null);','const [openId, setOpenId] = useState(item || null); useEffect(() => { if (item) { setOpenId(item); setTimeout(() => document.querySelector(".sk-row button[aria-expanded=true]")?.scrollIntoView({ block: "center" }), 80); } }, [item]);',1)
# specification: every paper
rep('${[["all", "Both papers"], ["1", "Paper 1"], ["2", "Paper 2"]].map','${[["all", "All papers"], ...PAPER_IDS.map(p => [String(p), PAPERS[p].name])].map')
rep('22 papers show what is examined','${SESSIONS.length * PAPER_IDS.length} papers show what is examined')
# course chooser
rep('function CourseChooser({ combined }) {','function CourseChooser() {'); i=h.index('    { id: "combined", code'); j=h.index('\n',i); h=h[:i]+h[j+1:]
i=h.index('    ${combined ? html`'); j=h.index('\n',i); h=h[:i]+h[j+1:]
rep('<p class="eyebrow">OCR A Physics</p>',''); rep('You can switch at any time from the top bar. Your progress is kept separately for each course.','You can switch in Settings whenever you like. Your marks are kept separately for each course.')
rep('Modules 1 to 4. Two papers of 70 marks. Everything built so far: questions, concepts, Claude Papers, mock exams and progress.','Modules 1 to 4. Two papers of 70 marks each.')
rep('Papers 1 and 2 (100 marks each) and Paper 3 (70 marks). Your exams: 21 May, 27 May and 8 June 2027.','Papers 1 and 2 are 100 marks each and Paper 3 is 70. Includes every AS question too.')
rep('meta: "22 papers · 825 question parts"','meta: "22 past papers"')
rep('"mock", "Mock exam"]] },\n','"mock", "Sit a mock"]] },\n') if '"mock", "Mock exam"]] },\n' in h else None
# AS plan targets
h=h.replace('Aim for about 82 out of 140 (around 41 per paper) for a safe B, and about 95 out of 140 (around 48 per paper) for a safe A. These sit just above the highest boundaries of recent years.','Aim for about 94 out of 140 (47 per paper) for a safe B, and about 107 out of 140 (54 per paper) for a safe A. These sit just above the highest boundaries so far.')
h=h.replace('a B has needed between 63 and 80 out of 140, and an A between 76 and 93.','a B has needed between 76 and 93 out of 140, and an A between 89 and 106.')
# phone: a menu instead of the side lists
rep('<nav class="pb-toc" aria-label="Playbook sections">','<div class="toc-sel"><select value=${curSec} aria-label="Section" onChange=${e => setItem(e.target.value.slice(3))}>${SECTIONS.map(([id, t]) => html`<option key=${id} value=${id}>${t}</option>`)}</select></div><nav class="pb-toc" aria-label="Playbook sections">')
rep('<nav class="tq-nav" aria-label="Techniques">','<div class="toc-sel"><select value=${cur} aria-label="Technique" onChange=${e => setCur(e.target.value)}>${A ? html`<option value="anatomy">How a question is built</option>` : null}<option value="overview">Overview</option>${lessons.map(l => html`<option key=${l.id} value=${l.id}>${l.title.split(":")[0]}</option>`)}</select></div><nav class="tq-nav" aria-label="Techniques">')
rep('<nav class="tq-nav" aria-label="Question types">','<div class="toc-sel"><select value=${cur?.type || ""} aria-label="Question type" onChange=${e => setItem(e.target.value || null)}><option value="">All types</option>${types.map(t => html`<option key=${t.type} value=${t.type}>${tl(t.type)}</option>`)}</select></div><nav class="tq-nav" aria-label="Question types">')
# quieter markup in the older pages
rep('const leafs = spec.outcomes.filter(o => !isParent.has(o.code));','const leafs = spec.outcomes.filter(o => AL || !isParent.has(o.code));')
rep('<h3>Practical skills: the biggest single source of marks</h3>','<h3>${(AL && PR.prac_title) || "Practical skills: the biggest single source of marks"}</h3>')
rep('<p class="sub">Every part OCR\'s examiners rated "poorly answered" (${rcd.parts.length} parts, ${rcd.parts.reduce((t, r) => t + (+r.marks || 0), 0)} marks), with causes worked out from the examiners\' reports.','<p class="sub">${AL && PR.lost_sub ? PR.lost_sub + " Causes are" : html`Every part OCR\'s examiners rated "poorly answered" (${rcd.parts.length} parts, ${rcd.parts.reduce((t, r) => t + (+r.marks || 0), 0)} marks), with causes`} worked out from the examiners\' reports.')
rep('style=${{ margin: "0 0 10px" }}>Tested before but missing from the last four exams. OCR doesn\'t rotate topics on a fixed cycle, so this doesn\'t predict they will come up. Treat them as gaps to cover.</p>','style=${{ margin: "0 0 10px" }}>${(AL && PR.stale_sub) || "Tested before but missing from the last four exams. OCR doesn\'t rotate topics on a fixed cycle, so this doesn\'t predict they will come up. Treat them as gaps to cover."}</p>')
rep('<span class="lbl">Jump to</span>\n','<select class="q-jump" aria-label="Go to question" value=${active || ""} onChange=${e => jumpTo(qs.find(q => q.q === e.target.value))}><option value="" disabled>Go to question</option>${qs.map(q => html`<option key=${q.q} value=${q.q}>${q.q} (${plural(+q.marks || 0, "mark")})</option>`)}</select>\n')
rep(' extra=${msExtra} cover=${coverEl}',' cover=${coverEl}')
rep('The question index for this paper isn\'t loaded yet. Scroll the pages directly.</span>`}\n        </div>','The question index for this paper isn\'t loaded yet. Scroll the pages directly.</span>`}\n        </div>\n        <div class=${"ms-tools" + (mob === "qp" ? " hide-mob" : "")}>${msExtra}</div>')
rep('<div class="stamp">EXAMINER ONLY</div>\n','')
rep('title="Cover the mark scheme until you choose to reveal it">Practice mode</button>','title="Cover the mark scheme until you choose to reveal it">Hide answers</button>')
rep('subtitle=${`${PAPERS[paper].name} · ${sess}`} url=${qpUrl}','subtitle="" url=${qpUrl}')
rep('subtitle=${right === "booklet" || noMs ? "Data, formulae and relationships" : `${PAPERS[paper].name} · ${sess}`} url=${msUrl}','subtitle="" url=${msUrl}')
rep('label: k, v }))} /></div>\n    </section>\n    <section class="panel"><h4>Topics by marks','label: MOVE_LABEL[k] || k, v }))} /></div>\n    </section>\n    <section class="panel"><h4>Topics by marks')
i=h.index('        <section class="side-card">\n          <h2>Your numbers</h2>'); k=h.index('      </aside>',i); h=h[:i]+h[k:]
rep('<div class="stage-body">\n              <div class="stage-top"><h2>${st.title}</h2>','<details class="stage-body" open=${cur}>\n              <summary class="stage-top"><h2>${st.title}</h2>')
rep('${st.mod ? modShare(st.mod) + " of marks · " : ""}${d}/${T.length} done</span></div>','${d} of ${T.length}</span></summary>')
rep('<p>${st.why}${st.stat ? " " + st.stat({ need }) : ""}</p>\n','<p>${st.why}${st.mod ? ` Worth about ${modShare(st.mod)} of the marks.` : ""}${st.stat ? " " + st.stat({ need }) : ""}</p>\n')
i=h.index('class=${"stage" + (cur'); k=h.index('            </div>\n          </li>`; })}',i); h=h[:k]+'            </details>\n'+h[k+len('            </div>\n'):]
rep('function TextbookView(','const TYPE_ORDER = ["mcq", "calculation-single-step", "calculation-multi-step", "explain", "define-state", "show-that", "sketch-draw", "describe", "practical-method", "graph-read", "graph-gradient", "uncertainty-error", "level-of-response", "compare-suggest"];\n'+'function TextbookView(')
rep('  const [t, setT] = useState(THEME0);','  const [t, setT] = useState(THEME0); useEffect(syncDark, [t]);')
rep('const THEME0 =','const DARK_MQ = matchMedia("(prefers-color-scheme: dark)"); function syncDark() { const r = document.documentElement, t = r.dataset.theme; r.classList.toggle("is-dark", t ? t === "dark" : DARK_MQ.matches); try { r.classList.toggle("lit-pages", localStorage.getItem("physics:pages") === "light"); } catch {} }\nDARK_MQ.addEventListener("change", syncDark); setTimeout(syncDark);\nconst THEME0 =')
rep('    ${T.checks && html`','    ${T.checks?.length ? html`'); 
i=h.index('${T.checks?.length ? html`'); k=h.index('</table></div></div>`}',i); h=h[:k]+'</table></div></div>` : null}'+h[k+len('</table></div></div>`}'):]
i=h.index('      <div class="ev">\n        <div><b>${s2.parts.length}</b>'); h=h[:i]+'      ${!st.by[L.id] && L.id !== "six-mark" ? html`<p class="muted">${plural(s2.parts.length, "chosen question")} below to practise on.</p>` : html`<div class="ev">'+h[i+len('      <div class="ev">'):]
k=h.index('\n      </div>\n      <div class="cols2">',i); h=h[:k]+'\n      </div>`}\n      <div class="cols2">'+h[k+len('\n      </div>\n      <div class="cols2">'):]
h=re.sub(r'\n +<span class="eyebrow">(?:Knowledge map|\$\{G\.gaps\.length\})[^\n]*','',h)
rep('Everything the papers assume you know','Knowledge checklist'); rep('Final gap check</h3>\n    <p','Gap check</h3>\n    <p')
rep('The maths skills M1–M26','The maths skills',0)
rep('<span class="st">${ph.when}</span><h4>${ph.name}</h4>','<h4>${ph.name.replace(/^\\d+ · /, "")}</h4><p class="tiny">${ph.when}</p>')
rep('<div class="cards2">${pb.strategy.phases','<div class="phases">${pb.strategy.phases')
rep('<span class="eyebrow">Skills breakdown · ${all.length} parts tagged</span>','')
rep('<span class="eyebrow">Worked example (original)</span>','<span class="h">Worked example</span>',0); rep('<span class="eyebrow">Model layout (original example)</span>','<span class="h">Model answer</span>')
rep('${o.parts.length} · ${o.marks} m</span></button>','${plural(o.parts.length, "part")}</span></button>')
rep('How to <em>answer</em> these papers','Exam strategy'); rep('Every skill the papers use, defined','Skills')
h=re.sub(r'font: "600 10px/1 var\(--f-mono\)", letterSpacing: "[^"]+", textTransform: "uppercase"','font: "650 14.5px/1.4 var(--f-body)"',h)
k=h.index('<script>\n(() => {'); js=h[k:]; js=re.sub(r'fontSize: "(\d+(?:\.\d+)?)px"',lambda m:'fontSize: "%gpx"'%(max(13.5,float(m[1])+1.5) if float(m[1])<15 else float(m[1])),js); js=re.sub(r',? ?textTransform: "uppercase"','',js); h=h[:k]+js
# --- review fixes in the older pages
rep('    draw();\n    let w = ref.current.clientWidth;','    draw();\n    /* a sharper copy at any width, for the enlarged view */\n    ref.current.__big = async W => { const pg = await (await getDoc(url)).getPage(page), v1 = pg.getViewport({ scale: 1 }), pw = full ? v1.width : x1 - x0, k = Math.min(W * Math.min(window.devicePixelRatio || 1, 2.5), 3400) / pw; const c = document.createElement("canvas"); c.width = Math.ceil(pw * k); c.height = Math.ceil((full ? v1.height : y1 - y0) * k); await pg.render({ canvasContext: c.getContext("2d", { alpha: false }), viewport: full ? pg.getViewport({ scale: k }) : pg.getViewport({ scale: k, offsetX: -x0 * k, offsetY: -y0 * k }) }).promise; return c; };\n    let w = ref.current.clientWidth;')
rep('    return out;\n  }, [data.ready]);\n}\nconst KIND_ORDER','    out.push({ kind: "Page", label: "Questions to redo", sub: "Questions", act: { page: "topicqs", item: "redo" }, hay: "questions to redo list" }, { kind: "Page", label: "Mixed set", sub: "Questions", act: { page: "topicqs", item: "mixed" }, hay: "mixed set practice ten questions" });\n    for (const q of data.practice?.questions || []) out.push({ kind: "Question", label: q.title, sub: "Practice set", act: { page: "practice", item: q.id }, hay: (q.title + " practice set").toLowerCase() });\n    for (const r of out) { if (r.kind === "Topic") r.hay += " " + (SHORT[r.act.item] || "").toLowerCase(); const flat = r.hay.replace(/([a-zα-ω])\\.(?=[a-zα-ω]\\b)/g, "$1").replace(/([a-zα-ω]{2,})\\.(?=\\s|$)/g, "$1"); if (flat !== r.hay) r.hay += " " + flat; if (r.hay.includes("simple harmonic")) r.hay += " shm"; }\n    return out;\n  }, [data.ready]);\n}\nconst KIND_ORDER')
rep('const days = Math.max(0, Math.ceil((new Date(EXAMS_AL[0].d) - new Date()) / 864e5));','const days = Math.max(0, daysTo(EXAMS_AL[0].d));')
rep('meta: days + " days to Paper 1"','meta: plural(days, "day") + " to Paper 1"')
rep(' The same sheet is in the repo as a printable PDF.','')
rep(' Every figure is worked out from the tagged papers, so it updates as more series are added.',' Every figure is counted from the papers themselves.')
rep('Each question part was re-read and labelled with the maths skills, practical skills, and ways of using equations, definitions, facts and principles it needs. The numbers show how many parts need each skill and how many marks those parts are worth (one part can need several skills). Click any skill to see the questions and exactly where it is used in each.','The maths, practical and reasoning skills the papers use. Choose one to see how to do it and which questions need it. The number is how many past question parts use it.')
rep('Seen in: ${g.seen_where.join(", ")}','Seen in: ${g.seen_where.map(x => x.replace(/^P(\\d) (jun|nov)(\\d{4}) Q?/, (_, p, m, y) => `Paper ${p}, ${m === "jun" ? "June" : "November"} ${y}, question `).replace(/^P(\\d) specimen Q?/, "Paper $1, specimen, question ")).join("; ")}')
rep('else if (e.key === "Enter" && res[act]) { e.preventDefault(); run(','else if (e.key === "Escape") { e.preventDefault(); onClose(); }\n    else if (e.key === "Enter" && res[act]) { e.preventDefault(); run(')
# checklist: your ticks first, folded by kind, analysis last
i=h.index('function KnowledgeMap('); j=h.index('\nfunction ',i+10); K=h[i:j]
def kr(a,b):
    global K
    assert K.count(a)==1,(K.count(a),a[:80]); K=K.replace(a,b)
kr('<h3>Knowledge checklist</h3>','<h3>Checklist</h3>')
a=K.index('    <p class="lead">Each of the'); b=K.index('    ${kinds.map(k => { const items = Kn'); an=K[a:b]; z=K.rindex('  </div>`;\n}')
rows=K[b:z]; lead=an[:an.index('\n')+1]; rest=an[an.index('\n')+1:]
rows=rows.replace('return html`<div class="km-kind" key=${k}><h4>${KIND_PLURAL[k]} <small>${Kn.kinds[k]}</small></h4>','return html`<details class="fold" key=${k}><summary><b>${KIND_PLURAL[k]}</b><span>${items.filter(i => ticks[i.id]).length} of ${items.length}</span></summary><p class="muted">${Kn.kinds[k]}</p>'); e=rows.rindex('</div>`; })}'); rows=rows[:e]+'</details>`; })}'+rows[e+len('</div>`; })}'):]
K=K[:a]+'    <p class="lead">Everything the papers expect you to know. Tick what you could explain without looking. You have ticked ${ticked} of ${Kn.items.length}.</p>\n'+rows+'    <details class="fold"><summary><b>Where the marks come from</b></summary><div class="lesson">\n'+lead+rest+'    </div></details>\n'+K[z:]
h=h[:i]+K+h[j:]
# specification: one fold per module, open when you search or filter
rep('return html`<div class="mod" key=${mk}>\n          <h4>Module ${mk}: ${MODULES[mk]}</h4>','return html`<details class="mod fold" key=${mk + (s || filter !== "all" || paperF !== "all" || openCode ? "o" : "c")} open=${!!(s || filter !== "all" || paperF !== "all" || openCode?.startsWith(mk + "."))}><summary><b>Module ${mk}: ${MODULES[mk]}</b><span>${visible.reduce((t, sc) => t + sectionsBy[sc].filter(show).length, 0)} points</span></summary>')
i=h.index('return html`<details class="mod fold"'); j=h.index('          })}\n        </div>`;\n      })}',i); h=h[:j]+'          })}\n        </details>`;\n      })}'+h[j+len('          })}\n        </div>`;\n      })}'):]
i=h.index('function SpecView('); j=h.index('\nfunction ',i+10); K=h[i:j]
a=K.index('    ${spec.divergence && html`<section>'); b=K.index('    <section>\n      <div class="spec-tools">'); z=K.rindex('  </div></div>`;'); an=K[a:b]
K=K[:a]+K[b:z]+'    <details class="fold"><summary><b>What comes up, and what never has</b></summary><div class="lesson">\n'+an+'    </div></details>\n'+K[z:]; h=h[:i]+K+h[j:]
rep('Every past-paper question part (like 3(b)(ii)) is labelled with the learning outcomes it tests: the individual points in the OCR specification. Click any outcome to list every question on it, then open one to see it beside its mark scheme.','Every point in the specification, with the past questions on it. Choose a point to see its questions.')
# long sheets fold by section
rep('fetch(src).then(r => r.ok ? r.text() : "").then(setH)','fetch(src).then(r => r.ok ? r.text() : "").then(t => setH(foldSheet(t)))')
rep('function CheatSheet({','/* each heading in a long sheet becomes a fold; only the first starts open */\nfunction foldSheet(t) {\n  if (!t) return t; const D = new DOMParser().parseFromString("<body>" + t + "</body>", "text/html"), wrap = (hd, stop, cls) => { const d = D.createElement("details"), s = D.createElement("summary"); d.className = cls; s.innerHTML = hd.innerHTML; let n = hd.nextSibling; hd.replaceWith(d); d.appendChild(s); while (n && !(n.nodeType === 1 && stop(n))) { const x = n.nextSibling; d.appendChild(n); n = x; } return d; };\n  const big = t.length > 1e5; if (big) for (const x of [...D.querySelectorAll("section > h3")]) wrap(x, n => /^H[23]$/.test(n.tagName), "fold sub");\n  [...D.querySelectorAll("section > h2")].forEach((x, i) => { const d = wrap(x, n => n.tagName === "H2", "fold"); if (i === 0) d.open = true; });\n  D.querySelectorAll("p.small").forEach(x => { if (/^\\s*Jump to:/.test(x.textContent)) x.remove(); });\n  return D.body.innerHTML;\n}\nconst openFolds = el => { for (let d = el; d; d = d.parentElement) if (d.tagName === "DETAILS") d.open = true; el.querySelector?.(":scope > details.fold")?.setAttribute("open", ""); };\nfunction CheatSheet({')
rep('const el = document.getElementById(id); if (el) { el.scrollIntoView','const el = document.getElementById(id); if (el) { openFolds(el); el.scrollIntoView')
rep('e.preventDefault(); document.getElementById(a.dataset.jump)?.scrollIntoView(','e.preventDefault(); const to = document.getElementById(a.dataset.jump); if (to) openFolds(to); to?.scrollIntoView(')
# fonts, viewport, theme
i=h.index('<style>'); j=h.index('</style>',i); css=h[i:j]
def bump(n):
    n=float(n); return 13 if n<=11.5 else 13.5 if n<=12.5 else 14.5 if n<=13.5 else 15 if n<15 else n
def rule(m):
    r=m.group(0)
    if re.search(r'svg|\btext\b|tick',r.split('{')[0]): return r
    r=re.sub(r'(font-size:\s*)([\d.]+)px',lambda x:f'{x[1]}{bump(x[2]):g}px',r); r=re.sub(r'(font:[^;}]*?)([\d.]+)px',lambda x:f'{x[1]}{bump(x[2]):g}px',r,count=1)
    r=re.sub(r'text-transform:\s*uppercase;?','',r); r=re.sub(r'letter-spacing:\s*\.[\d]+em;?','',r); return r
css=re.sub(r'[^{}]+\{[^{}]*\}',rule,css); css=re.sub(r'"?(Literata|Newsreader|JetBrains Mono)"?','"Figtree"',css); h=h[:i]+css+h[j:]
rep('<span class="eyebrow">OCR A · ${AL ? "H556" : "H156"} specification · ${leafs.length} learning outcomes</span>','')
h=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]+>','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400..700&display=swap">',h,count=1)
rep('</style>\n\n<div id="root">',S('style.css')+'</style>\n\n<div id="root">')
i=h.index('</title>')+8; h=h[:i]+'\n<meta name="claude:search" content="Revision app for OCR Physics A, AS level (H156) and A level (H556). Past paper questions with mark schemes and marking, questions by topic, timed mocks, topic pages with worked examples and simulations, definitions, a realistic practical lab with 13 practicals to rehearse and be graded on, exam technique, paper analysis and saved results.">'+h[i:]
open(B+'../../app/index.html','w',encoding='utf8').write(h)
js=h[h.index('<script>\n(() => {')+9:h.rindex('</script>')]; open(B+'app.check.js','w').write(js); print(len(h))
