const wordHit = (text, k) => { const w = k.toLowerCase().trim(); if (!w) return false; if (w.length > 3) return text.includes(w); return new RegExp("(^|[^a-z0-9])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z0-9])").test(text); };
function DefDrill({ data, open, item }) {
  const D = data.definitions, all = data.all;
  const [topic, setTopic] = useState("all"), [mode, setMode] = useState("all"), [known, setKnown] = useState(() => store.get("defs", {}));
  const [order, setOrder] = useState(null), [curId, setCurId] = useState(item || null), [txt, setTxt] = useState(""), [shown, setShown] = useState(false), [list, setList] = useState(false);
  useEffect(() => { store.set("defs", known); }, [known]);
  useEffect(() => { if (item) { setCurId(item); setTopic("all"); setMode("all"); setList(false); } }, [item]);
  if (!D) return null;
  const pool = D.items.filter(d => (topic === "all" || d.topic === topic) && (mode === "all" || !known[d.id] || d.id === curId));
  const seq = order ? order.map(id => pool.find(d => d.id === id)).filter(Boolean) : pool;
  const cur = seq.find(d => d.id === curId) || seq[0], i = seq.indexOf(cur);
  useEffect(() => { setTxt(""); setShown(false); }, [cur?.id]);
  const topics = [...new Set(D.items.map(d => d.topic))], low = txt.toLowerCase();
  const step = k => { const rest = seq.filter(d => mode === "all" || !k?.[d.id] || d.id === cur.id); const j = rest.indexOf(cur); const n = rest[(j + 1) % rest.length]; setCurId(n && n !== cur ? n.id : null); if (n === cur) { setTxt(""); setShown(false); } };
  const refs = cur ? (cur.ms_refs || []).filter(r => r.def !== false).map(r => all.find(q => q.paper == r.paper && q.slug === r.slug && q.q === r.q)).filter(Boolean).sort((a, b) => slugAge(b.slug) - slugAge(a.slug)) : [];
  const refused = cur ? cur.refused.map(r => ({ ...r, hit: txt.trim() && wordHit(low, r.t) && !(r.unless || []).some(u => low.includes(u.toLowerCase())) })) : [];
  const mark = d => { let out = [d.model]; for (const g of d.keys) { const alt = g.find(k => d.model.toLowerCase().includes(k.toLowerCase())); if (!alt) continue; out = out.flatMap(p => { if (typeof p !== "string") return [p]; const j = p.toLowerCase().indexOf(alt.toLowerCase()); return j < 0 ? [p] : [p.slice(0, j), html`<mark key=${alt + j}>${p.slice(j, j + alt.length)}</mark>`, p.slice(j + alt.length)]; }); } return out; };
  const doneN = D.items.filter(d => known[d.id]).length;
  return html`<div class="lesson defs"><header class="page-head"><h1>Definitions</h1><p>Write each one from memory, then check it against the words the mark scheme needs. You know ${doneN} of ${D.items.length}.</p></header>
    <div class="filters"><select value=${topic} onChange=${e => { setTopic(e.target.value); setCurId(null); }} aria-label="Topic"><option value="all">All topics</option>${topics.map(t => html`<option key=${t} value=${t}>${t}</option>`)}</select>
      <select value=${mode} onChange=${e => { setMode(e.target.value); setCurId(null); }} aria-label="Which definitions"><option value="all">All definitions</option><option value="review">Still to learn</option></select>
      <button class="ib" onClick=${() => { setOrder(D.items.map(d => d.id).sort(() => Math.random() - .5)); setCurId(null); }}>Shuffle</button><span class="grow"></span><button class="ib" aria-pressed=${list} onClick=${() => setList(v => !v)}>${list ? "Back to the cards" : "See them as a list"}</button></div>
    ${list ? html`<dl class="deflist">${pool.map(d => html`<div key=${d.id}><dt>${d.term}${known[d.id] ? html`<em>known</em>` : null}</dt><dd>${d.model}</dd></div>`)}</dl>`
    : !cur ? html`<div class="empty-card"><b>You know every one in this set</b><p>Choose all definitions to go over them again.</p></div>` : html`<section class="dcard">
      <p class="muted">${cur.topic}, ${i + 1} of ${seq.length}</p><h2>${cur.term}</h2>
      <textarea placeholder="Write it as you would in the exam…" value=${txt} onInput=${e => setTxt(e.target.value)} aria-label=${"Your definition of " + plain(cur.term)} rows="3"></textarea>
      ${!shown ? html`<div class="row-acts"><button class="btn go" onClick=${() => setShown(true)}>Check it</button><button class="btn quiet" onClick=${() => step(known)}>Skip</button></div>` : html`
        <div class="dmodel"><h3>What to write</h3><p>${mark(cur)}</p>${cur.also ? html`<p class="muted">${[].concat(cur.also).join(" ")}</p>` : null}</div>
        ${txt.trim() ? html`<div class="dcheck"><h3>Key words in your answer</h3><ul>${cur.keys.map((g, j) => { const hit = g.some(k => wordHit(low, k)); return html`<li key=${j} class=${hit ? "ok" : "no"}><${Icon} n=${hit ? "check" : "close"} size=${15} />${g[0]}${!hit && g.length > 1 ? html`<small>or ${g.slice(1, 4).join(", ")}</small>` : null}</li>`; })}</ul><p class="tiny">This only looks for words, so check the meaning yourself.</p></div>` : null}
        ${refused.length ? html`<div class="dref"><h3>What loses the mark</h3><ul>${refused.map((r, j) => html`<li key=${j} class=${r.hit ? "hit" : ""}>${r.hit ? html`<b>You wrote this. </b>` : null}“${r.t}”: ${r.why}</li>`)}</ul></div>` : null}
        <div class="row-acts"><button class="btn go" onClick=${() => { const k = { ...known, [cur.id]: true }; setKnown(k); step(k); }}>I knew it</button><button class="btn ghost" onClick=${() => { const k = { ...known }; delete k[cur.id]; setKnown(k); step(k); }}>Not yet</button></div>
        ${refs.length ? html`<details class="wk"><summary>How past mark schemes worded it</summary>${refs.slice(0, 2).map(q => { const reg = data.regions[`p${q.paper}-${q.slug}`], u = msUnitFor(reg, q.q); return html`<div class="dd-ref" key=${pk(q)}><button class="link" onClick=${() => open(q.paper, q.slug, q)}>${refLabel(q)}</button>${u ? u.segs.map((sg, j) => html`<${Crop} key=${j} url=${pdfUrl(q.paper, q.slug, "ms")} seg=${sg} box=${reg.ms} side="ms" />`) : null}</div>`; })}${refs.length > 2 ? html`<p>Also asked in ${refs.slice(2).map((q, j) => html`<${React.Fragment} key=${pk(q)}>${j ? ", " : ""}<button class="link" onClick=${() => open(q.paper, q.slug, q)}>${refLabel(q)}</button></${React.Fragment}>`)}</p>` : null}</details>` : null}`}
    </section>`}
  </div>`;
}
