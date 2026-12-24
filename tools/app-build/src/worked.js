let WORKED = null;
function WorkedReal({ type }) {
  const [w, setW] = useState(WORKED), [i, setI] = useState(0);
  useEffect(() => { if (!WORKED) fetch(DATA + "worked.json").then(r => r.ok ? r.json() : null).then(j => { WORKED = j || { examples: [], rules: {} }; setW(WORKED); }).catch(() => {}); }, []);
  useEffect(() => setI(0), [type]);
  const L = (w?.examples || []).filter(e => e.type === type), ex = L[i] || L[0]; if (!ex) return null;
  const R = w.rules || {}, toRule = id => { window.__jump = "r-" + id; location.hash = "#givens"; };
  return html`<section class="wex"><h2 class="sec-h">Worked example on a real question</h2>
    ${L.length > 1 ? html`<div class="seg">${L.map((e, j) => html`<button key=${j} aria-pressed=${ex === e} onClick=${() => setI(j)}><b>Example ${j + 1}</b></button>`)}</div>` : null}
    <p class="muted">${ex.source ? html`<button class="link" onClick=${() => goQuestion(ex.source.paper, ex.source.slug, ex.source.q)}>${refLabel(ex.source)}</button>, ` : "Original question in exam style, "}${plural(+ex.marks, "mark")}. ${ex.why_this_one}</p>
    <p><b>The question.</b> ${ex.setup}</p>${ex.spot ? html`<p><b>Before you write.</b> ${ex.spot}</p>` : null}
    <ol class="steps">${ex.steps.map((s, k) => html`<li key=${k}><div>${s.think}${s.mark ? html` <span class="wmark">${s.mark}</span>` : null}</div>
      ${s.rules?.length ? html`<div class="wrules">${s.rules.filter(r => R[r]).map(r => html`<button key=${r} class="wrule" title=${R[r].s} onClick=${() => toRule(r)}>Given: ${R[r].n}</button>`)}</div>` : null}
      ${s.write ? html`<pre class="model">${s.write}</pre>` : null}</li>`)}</ol>
    <p class="ans2"><b>Answer</b> ${ex.answer}</p>
    ${type === "level-of-response" ? html`<p class="muted">Six-mark answers are marked as a whole, by level. The numbers show roughly what each strand adds.</p>` : null}
    ${ex.trap ? html`<p><b>The usual wrong answer.</b> ${ex.trap}</p>` : null}
  </section>`;
}
