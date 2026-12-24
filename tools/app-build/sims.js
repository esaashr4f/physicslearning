    </div>
  </div></div>`;
}

/* ---------- Simulations ---------- */
function cssv(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888"; }
const SIM_META = new WeakMap(); // canvas ref -> { animate, st }, so SimFrame can offer Pause
const SIM_NARROW = 560;
/* draw(ctx, w, h, t, C) runs once per change, or every frame while `animate` is on, visible and not paused. t is in seconds and never jumps back. */
function useSimCanvas(draw, deps, animate) {
  const ref = useRef(null), fn = useRef(draw), stRef = useRef(null);
  if (!stRef.current) stRef.current = { t: REDUCED ? 1.3 : 0, last: 0, paused: REDUCED, kick: () => {} };
  const st = stRef.current; fn.current = draw;
  SIM_META.set(ref, { animate: !!animate, st });
  useEffect(() => {
    const cv = ref.current; if (!cv) return; let raf = 0, alive = true, seen = true, C = null;
    const palette = () => { C = { ink: cssv("--ink"), ink2: cssv("--ink-2"), ink3: cssv("--ink-3"), acc: cssv("--accent"), pen: cssv("--pen"), ok: cssv("--ok"), rule: cssv("--rule"), surf: cssv("--surface"), surf2: cssv("--surface-2"), font: cssv("--f-body") }; };
    const running = () => animate && seen && !st.paused;
    const frame = now => {
      raf = 0; if (!alive) return;
      if (running()) { if (st.last) st.t += Math.min(.1, Math.max(0, (now - st.last) / 1000)); st.last = now; } else st.last = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 3), w = cv.clientWidth, h = cv.clientHeight;
      if (w && h) {
        const W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
        ctx.font = "500 13px " + C.font; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.lineJoin = "round"; ctx.lineCap = "butt"; ctx.globalAlpha = 1;
        ctx._w = w; ctx._h = h; ctx._bg = C.surf2;
        fn.current(ctx, w, h, st.t, C);
      }
      if (running()) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && alive) raf = requestAnimationFrame(frame); };
    st.kick = kick; palette(); kick();
    const repaint = () => { palette(); kick(); };
    const ro = new ResizeObserver(kick); ro.observe(cv);
    const io = window.IntersectionObserver ? new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) kick(); }) : null; if (io) io.observe(cv);
    const mo = new MutationObserver(repaint); mo.observe(document.documentElement, { attributes: true });
    const mq = matchMedia("(prefers-color-scheme: dark)"); mq.addEventListener?.("change", repaint);
    document.fonts?.ready?.then(() => { if (alive) kick(); });
    return () => { alive = false; st.kick = () => {}; cancelAnimationFrame(raf); ro.disconnect(); io?.disconnect(); mo.disconnect(); mq.removeEventListener?.("change", repaint); };
  }, []);
  useEffect(() => { st.kick(); }, deps);
  return ref;
}
function Slider({ id, label, min, max, step, value, set, fmt }) {
  const txt = fmt ? fmt(value) : String(value).replace("-", "−");
  return html`<label class="sl" for=${id} style=${{ gridTemplateColumns: "minmax(0, 1fr) auto", gap: "4px 10px", fontSize: "13px", minWidth: 0 }}><span>${label}</span><b style=${{ font: "600 14px/1.35 var(--f-body)", fontVariantNumeric: "tabular-nums", textAlign: "right", whiteSpace: "nowrap" }}>${txt}</b><input id=${id} type="range" min=${min} max=${max} step=${step} value=${value} aria-valuetext=${txt} onInput=${e => set(+e.target.value)} style=${{ gridColumn: "1 / -1", width: "100%", margin: 0, height: "26px" }} /></label>`;
}
function SimSeg({ label, opts, value, set }) {
  return html`<div class="seg" role="group" aria-label=${label} style=${{ gridColumn: "1 / -1", justifySelf: "start", display: "flex", flexWrap: "wrap", maxWidth: "100%" }}>${opts.map(([k, l]) => html`<button type="button" key=${k} aria-pressed=${value === k} onClick=${() => set(k)} style=${{ minHeight: "32px", justifyContent: "center" }}><b>${l}</b></button>`)}</div>`;
}
function SimFrame({ title, canvasRef, controls, readouts, h = 300, hm, note, legend }) {
  const [narrow, setNarrow] = useState(false), [, bump] = useState(0);
  React.useLayoutEffect(() => {
    const cv = canvasRef.current; if (!cv) return; const m = () => setNarrow(cv.clientWidth < SIM_NARROW); m();
    const ro = new ResizeObserver(m); ro.observe(cv); return () => ro.disconnect();
  }, []);
  const meta = SIM_META.get(canvasRef), paused = meta?.st.paused;
  const toggle = () => { meta.st.paused = !meta.st.paused; meta.st.last = 0; meta.st.kick(); bump(n => n + 1); };
  const small = { fontSize: "12px", color: "var(--ink-2)", lineHeight: 1.35 };
  return html`<div class="sim" style=${{ gridTemplateColumns: "minmax(0, 1fr)" }}><div class="sim-top" style=${{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", minHeight: "30px" }}><span class="eyebrow" style=${{ lineHeight: 1.5 }}>Simulation · ${title}</span>
      ${meta?.animate ? html`<button type="button" onClick=${toggle} aria-label=${paused ? "Play the animation" : "Pause the animation"} style=${{ flex: "none", border: "1px solid var(--rule)", background: "var(--surface)", borderRadius: "8px", padding: "5px 12px", minWidth: "68px", font: "600 13px/1.4 var(--f-body)", color: "var(--ink-2)", cursor: "pointer" }}>${paused ? "Play" : "Pause"}</button>` : null}</div>
    <canvas ref=${canvasRef} style=${{ height: (narrow ? hm || h : h) + "px" }} role="img" aria-label=${title + (readouts ? ". " + readouts.map(([k, v]) => k + ": " + v).join(". ") : "")}></canvas>
    ${legend?.length ? html`<div style=${{ display: "flex", flexWrap: "wrap", gap: "4px 16px", ...small, fontSize: "13px" }}>${legend.map(([col, lab, kind], i) => html`<span key=${i} style=${{ display: "inline-flex", alignItems: "center", gap: "7px" }}><svg width="22" height="10" aria-hidden="true" style=${{ flex: "none" }}>${kind === "dot" ? html`<circle cx="11" cy="5" r="4.5" fill=${`var(${col})`} />` : kind === "area" ? html`<rect x="2" y="0" width="18" height="10" rx="2" fill=${`var(${col})`} opacity=".3" />` : kind === "cross" ? html`<path d="M7 1l8 8M15 1l-8 8" stroke=${`var(${col})`} strokeWidth="1.6" />` : html`<line x1="1" x2="21" y1="5" y2="5" stroke=${`var(${col})`} strokeWidth="2.5" strokeDasharray=${kind === "dash" ? "5 3" : undefined} opacity=${kind === "faint" ? .55 : 1} />`}</svg>${lab}</span>`)}</div>` : null}
    ${note ? html`<p style=${{ margin: 0, fontSize: "14px", lineHeight: 1.5, color: "var(--ink-2)" }}>${note}</p>` : null}
    <div class="sim-ctl" style=${{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: "12px 24px", alignItems: "end" }}>${controls}</div>
    ${readouts && html`<div class="sim-out" style=${{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))", gap: "8px" }}>${readouts.map(([k, v], i) => html`<span key=${i} style=${{ alignContent: "start", minWidth: 0 }}><small style=${small}>${k}</small><b style=${{ font: "600 14px/1.35 var(--f-body)", fontVariantNumeric: "tabular-nums", overflowWrap: "break-word" }}>${v}</b></span>`)}</div>`}</div>`;
}
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
/* Exam-style number. No d: 3 significant figures. d given: that many decimal places. Very large or small: a.bc × 10ⁿ. `scale` rounds rounding-error leftovers (F cos 90°) to 0. */
const f2 = (x, d, scale = 0) => {
  if (!isFinite(x)) return "∞"; if (x === 0 || Math.abs(x) < 1e-9 * Math.abs(scale)) return "0";
  const m = Math.abs(x);
  if (m >= 1e4 || m < 1e-2) { const [a, b] = x.toExponential(2).split("e"); return a.replace("-", "−") + " × 10" + [...String(+b)].map(c => SUP[c]).join(""); }
  const s = d === undefined ? x.toFixed(Math.max(0, 2 - Math.floor(Math.log10(+m.toPrecision(3))))) : x.toFixed(d);
  return +s === 0 ? s.replace("-", "") : s.replace("-", "−");
};
function txt(ctx, s, x, y, col, align = "left", bold) { // label with a halo (none when ctx._bg is null), kept inside the canvas
  const keep = ctx.font; if (bold) ctx.font = keep.replace("500", "700");
  const tw = ctx.measureText(s).width; let l = align === "right" ? x - tw : align === "center" ? x - tw / 2 : x;
  l = Math.max(4, Math.min(ctx._w - tw - 4, l)); y = Math.max(14, Math.min(ctx._h - 5, y));
  if (ctx._bg) { ctx.save(); ctx.setLineDash([]); ctx.globalAlpha = .9; ctx.strokeStyle = ctx._bg; ctx.lineWidth = 4; ctx.strokeText(s, l, y); ctx.restore(); }
  ctx.fillStyle = col; ctx.fillText(s, l, y); ctx.font = keep;
}
function arrow(ctx, x1, y1, x2, y2, col, w = 2.5) {
  const len = Math.hypot(x2 - x1, y2 - y1); if (len < 1.5) return;
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.min(len, 5 + w * 2.2), k = .42;
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.setLineDash([]);
  if (len > L) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - L * .8 * Math.cos(a), y2 - L * .8 * Math.sin(a)); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - L * Math.cos(a - k), y2 - L * Math.sin(a - k)); ctx.lineTo(x2 - L * Math.cos(a + k), y2 - L * Math.sin(a + k)); ctx.closePath(); ctx.fill();
}
function plotLine(ctx, pts, col, w = 2, dash) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]); }
function dot(ctx, x, y, r, col, ring) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 2; ctx.stroke(); } }
function faded(ctx, a, f) { ctx.save(); ctx.globalAlpha = a; f(); ctx.restore(); }
const niceMax = x => { if (!(x > 0)) return 1; const p = 10 ** Math.floor(Math.log10(x)), m = x / p; return +([1, 1.5, 2, 3, 4, 5, 6, 8, 10].find(k => m <= k * 1.0001) * p).toPrecision(6); };
function ticks(a, b, n) { const raw = (b - a) / Math.max(1, n), p = 10 ** Math.floor(Math.log10(raw)), m = raw / p, s = (m <= 1.001 ? 1 : m <= 2.001 ? 2 : m <= 5.001 ? 5 : 10) * p, out = []; for (let i = Math.ceil(a / s - 1e-9); i * s <= b + s * 1e-6; i++) out.push(i * s); return [out, Math.max(0, -Math.floor(Math.log10(s) + 1e-9))]; }
/* Graph with numbered axes inside the box (x, y, w, h). Returns pixel functions X, Y and drawing helpers clipped to the graph. */
function graph(ctx, C, { x, y, w, h, xr, yr, xl, yl, ml, mt = 26, xt, yt, hideX }) {
  const lab = (v, d) => v.toFixed(d).replace("-", "−"), fix = (t, n, r) => t ? [t, Math.max(...t.map(v => (String(+v.toPrecision(6)).split(".")[1] || "").length))] : ticks(r[0], r[1], n);
  const mb = hideX ? 10 : 42, [ys, yd] = fix(yt, (h - mt - mb) / 34, yr); const tw = Math.max(...ys.map(v => ctx.measureText(lab(v, yd)).width));
  const x0 = x + (ml ?? Math.ceil(tw) + 18), x1 = x + w - 18, y1 = y + mt, y0 = y + h - mb, W = x1 - x0, H = y0 - y1;
  const X = v => x0 + (v - xr[0]) / (xr[1] - xr[0]) * W, Y = v => y0 - (v - yr[0]) / (yr[1] - yr[0]) * H; const [xs, xd] = fix(xt, W / 52, xr);
  ctx.lineWidth = 1; ctx.strokeStyle = C.rule; ctx.setLineDash([]); ctx.beginPath(); const c = v => Math.round(v) + .5;
  xs.forEach(v => { ctx.moveTo(c(X(v)), y1); ctx.lineTo(c(X(v)), y0); }); ys.forEach(v => { ctx.moveTo(x0, c(Y(v))); ctx.lineTo(x1, c(Y(v))); }); ctx.stroke();
  const zy = yr[0] < 0 && yr[1] > 0 ? Y(0) : y0, zx = xr[0] < 0 && xr[1] > 0 ? X(0) : x0;
  ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(c(zx), y1 - 4); ctx.lineTo(c(zx), y0); ctx.moveTo(x0, c(zy)); ctx.lineTo(x1 + 4, c(zy)); ctx.stroke();
  ys.forEach(v => txt(ctx, lab(v, yd), x0 - 7, Y(v) + 4.5, C.ink2, "right")); if (!hideX) xs.forEach(v => txt(ctx, lab(v, xd), X(v), y0 + 17, C.ink2, "center"));
  if (yl) txt(ctx, yl, x + 6, y1 - 12, C.ink, "left", true); if (xl && !hideX) txt(ctx, xl, x1, y0 + 35, C.ink, "right", true);
  const clip = f => { ctx.save(); ctx.beginPath(); ctx.rect(x0 - 1, y1 - 2, W + 3, H + 4); ctx.clip(); f(); ctx.restore(); };
  const line = (pts, col, lw = 2.5, dash) => clip(() => plotLine(ctx, pts.map(([a, b]) => [X(a), Y(b)]), col, lw, dash));
  const fn = (f, col, lw, dash, n = 300) => line(Array.from({ length: n + 1 }, (_, i) => { const v = xr[0] + (xr[1] - xr[0]) * i / n; return [v, f(v)]; }), col, lw, dash);
  const area = (pts, col, a = .18) => clip(() => faded(ctx, a, () => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([p, q], i) => i ? ctx.lineTo(X(p), Y(q)) : ctx.moveTo(X(p), Y(q))); ctx.closePath(); ctx.fill(); }));
  return { X, Y, x0, x1, y0, y1, W, H, line, fn, area, clip, dot: (a, b, col, r = 5) => dot(ctx, X(a), Y(b), r, col, C.surf2) };
}
/* The settings before the current change began, for a faint "previous curve". */
function usePrev(v) {
  const r = useRef(null), k = JSON.stringify(v), n = performance.now();
  if (!r.current) r.current = { k, v, g: null, at: -1e9 }; else if (k !== r.current.k) { if (n - r.current.at > 700) r.current.g = r.current.v; r.current.k = k; r.current.v = v; r.current.at = n; }
  return r.current.g;
}
/* Phase that keeps its value when the rate changes, so moving a slider never makes the picture jump. */
function usePhase() { const r = useRef({ t: null, p: 0 }); return (t, rate) => { const s = r.current; s.p += Math.max(0, Math.min(.1, s.t === null ? t : t - s.t)) * rate; s.t = t; return s.p; }; }
function halves(w, h, gap = 12, f = .5) { return w < SIM_NARROW ? [{ x: 0, y: 4, w, h: h * f - 4 }, { x: 0, y: h * f + 4, w, h: h * (1 - f) - 4 }] : [{ x: 0, y: 4, w: w * f - gap / 2, h: h - 4 }, { x: w * f + gap / 2, y: 4, w: w * (1 - f) - gap / 2, h: h - 4 }]; }
function spring(ctx, x, y1, y2, col, r = 10) { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x, y1); const a = y1 + 4, b = y2 - 4; ctx.lineTo(x, a); for (let i = 1; i < 14; i++) ctx.lineTo(x + (i % 2 ? r : -r), a + (b - a) * i / 14); ctx.lineTo(x, b); ctx.lineTo(x, y2); ctx.stroke(); }
const PREV = ["--ink-2", "previous setting", "faint"];

const SIMS = {
  shm() {
    const [view, setView] = useState("free"), [A, setA] = useState(.10), [f0, setF] = useState(1), [z, setZ] = useState(0), [fd, setFd] = useState(.6);
    const w0 = 2 * Math.PI * f0, g = z * w0, wn = w0 * Math.sqrt(1 - z * z), adv = usePhase(), driven = view === "driven";
    // released from rest at x = A, with damping force proportional to velocity: x'' = −ω₀²x − 2γx'
    const X = s => A * Math.exp(-g * s) * (Math.cos(wn * s) + g / wn * Math.sin(wn * s)), Vv = s => -A * w0 * w0 / wn * Math.exp(-g * s) * Math.sin(wn * s), Ac = s => -w0 * w0 * X(s) - 2 * g * Vv(s);
    const amp = (f, zz) => 1 / Math.sqrt((1 - (f / f0) ** 2) ** 2 + (2 * zz * f / f0) ** 2);
    const R = amp(fd, z), fr = f0 * Math.sqrt(Math.max(0, 1 - 2 * z * z)), top = z > 0 ? 1 / (2 * z * Math.sqrt(1 - z * z)) : Infinity, REF = .05;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const narrow = w < SIM_NARROW, sw = narrow ? 48 : 90, cx = sw / 2 + 4, mass = y => { ctx.fillStyle = C.acc; ctx.beginPath(); ctx.rect(cx - 14, y - 12, 28, 24); ctx.fill(); }, roof = y => { ctx.strokeStyle = C.ink2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 20, y); ctx.lineTo(cx + 20, y); ctx.stroke(); };
      if (driven) {
        const [a, b] = halves(w, h, 8, .5), p = adv(t, 2 * Math.PI * fd), lag = Math.atan2(2 * z * fd / f0, 1 - (fd / f0) ** 2), Rm = Math.min(R, 10);
        const G = graph(ctx, C, { x: a.x + sw - 6, y: a.y, w: a.w - sw + 6, h: a.h, mt: 58, xr: [-4, 0], yr: [-10, 10], xl: "time / s (0 = now)", yl: "displacement / cm" });
        G.fn(s => Math.cos(p + 2 * Math.PI * fd * s), C.ink3, 1.5, [5, 4]); G.fn(s => Rm * Math.cos(p + 2 * Math.PI * fd * s - lag), C.acc, 2.5, null, 500);
        const xm = Rm * Math.cos(p - lag), y = G.Y(xm), ry = 14 - Math.cos(p) * G.H / 20; roof(ry); spring(ctx, cx, ry, y - 12, C.ink2, narrow ? 8 : 10); mass(y); G.dot(0, xm, C.acc);
        const Q = graph(ctx, C, { ...b, xr: [0, 3], yr: [0, 10], xl: "driving frequency / Hz", yl: "amplitude ÷ static amplitude" });
        const curve = zz => { const pts = []; for (let i = 0; i <= 600; i++) pts.push(i / 200); const pk = f0 * Math.sqrt(Math.max(0, 1 - 2 * zz * zz)); pts.push(pk); return pts.sort((m, n) => m - n).map(f => [f, Math.min(200, amp(f, zz))]); };
        faded(ctx, .55, () => Q.line(curve(REF), C.ink2, 2)); Q.line([[f0, 0], [f0, 10]], C.ink3, 1, [4, 4]); Q.line(curve(z), C.acc, 2.5);
        if (top > 10.05) arrow(ctx, Q.X(fr), Q.y1 + 16, Q.X(fr), Q.y1 - 6, C.acc, 2);
        txt(ctx, "f₀", Q.X(f0) + 8, Q.y0 - 7, C.ink2);
        if (R > 10) arrow(ctx, Q.X(fd), Q.y1 + 14, Q.X(fd), Q.y1 - 8, C.pen, 3); else Q.dot(fd, R, C.pen, 6);
        return;
      }
      const T = 4, tt = t % T, H = h - 4, h1 = H * (view === "free" ? .42 : .5), gw = w - sw, ml = 52;
      const P = graph(ctx, C, { x: sw, y: 0, w: gw, h: h1, ml, mt: 44, xr: [0, T], yr: [-.2, .2], yl: "x / m", hideX: true, yt: [-.2, -.1, 0, .1, .2] });
      const y = P.Y(X(tt)); roof(8); spring(ctx, cx, 8, y - 12, C.ink2, narrow ? 8 : 10); mass(y);
      plotLine(ctx, [[cx + 14, y], [P.X(tt), y]], C.ink3, 1, [2, 4]); P.fn(X, C.acc, 2.5, null, 600); P.dot(tt, X(tt), C.acc);
      if (view === "free") {
        const v0 = niceMax(A * w0), a0 = niceMax(A * w0 * w0), h2 = (H - h1) * .44;
        const Q = graph(ctx, C, { x: sw, y: h1, w: gw, h: h2, ml, xr: [0, T], yr: [-v0, v0], yl: "v / m s⁻¹", hideX: true, yt: [-v0, 0, v0] }); Q.fn(Vv, C.ok, 2.5, null, 600); Q.dot(tt, Vv(tt), C.ok);
        const S = graph(ctx, C, { x: sw, y: h1 + h2, w: gw, h: H - h1 - h2, ml, xr: [0, T], yr: [-a0, a0], yl: "a / m s⁻²", xl: "t / s", yt: [-a0, 0, a0] }); S.fn(Ac, C.pen, 2.5, null, 600); S.dot(tt, Ac(tt), C.pen);
      } else {
        const Q = graph(ctx, C, { x: sw, y: h1, w: gw, h: H - h1, ml, xr: [0, T], yr: [0, 100], yl: "energy / % of starting energy", xl: "t / s", yt: [0, 25, 50, 75, 100] });
        const pe = s => 100 * (X(s) / A) ** 2, ke = s => 100 * (Vv(s) / (A * w0)) ** 2; Q.fn(ke, C.pen, 2, null, 600); Q.fn(pe, C.acc, 2, null, 600); Q.fn(s => pe(s) + ke(s), C.ink, 2.5, null, 600); Q.dot(tt, ke(tt), C.pen); Q.dot(tt, pe(tt), C.acc); Q.dot(tt, pe(tt) + ke(tt), C.ink);
      }
    }, [view, A, f0, z, fd], true);
    const word = z === 0 ? "none" : z < .15 ? "light" : "heavier";
    return html`<${SimFrame} title="Simple harmonic motion and resonance" h=${driven ? 340 : 440} hm=${driven ? 620 : 520} canvasRef=${r}
      legend=${driven ? [["--accent", "the mass, and the resonance curve for your damping"], ["--ink-3", "the driver (top of the spring)", "dash"], ["--ink-2", "resonance curve for light damping, for comparison", "faint"], ["--pen", "your driving frequency", "dot"]] : view === "free" ? [["--accent", "displacement"], ["--ok", "velocity"], ["--pen", "acceleration"]] : [["--accent", "potential energy (and displacement)"], ["--pen", "kinetic energy"], ["--ink", "total energy"]]}
      note=${driven ? (R > 10 ? "Off the scale: at this frequency with so little damping the amplitude is more than 10 times the static amplitude. Add damping to bring it down." : "More damping makes the peak lower and wider, and moves it to a slightly lower frequency.") : view === "free" ? "Upwards is positive. v is the gradient of the x graph and a is the gradient of the v graph." : z ? "Damping takes energy out of the oscillation, so the total falls." : "Energy swaps between the two stores twice in every cycle. The total stays the same."}
      controls=${html`<${SimSeg} label="View" value=${view} set=${v => { setView(v); if (v === "driven" && z === 0) setZ(.1); }} opts=${[["free", "x, v and a"], ["energy", "Energy"], ["driven", "Driven: resonance"]]} />
        ${driven ? html`<${Slider} id="sh-d" label="Driving frequency (Hz)" min=${.1} max=${3} step=${.01} value=${fd} set=${setFd} fmt=${x => x.toFixed(2)} />` : html`<${Slider} id="sh-a" label="Starting displacement A (m)" min=${.02} max=${.2} step=${.01} value=${A} set=${setA} fmt=${x => x.toFixed(2)} />`}
        <${Slider} id="sh-f" label="Natural frequency f₀ (Hz)" min=${.25} max=${2} step=${.05} value=${f0} set=${setF} fmt=${x => x.toFixed(2)} /><${Slider} id="sh-g" label="Damping" min=${0} max=${.6} step=${.01} value=${z} set=${setZ} fmt=${x => x ? `${x.toFixed(2)} (${word})` : "none"} />`}
      readouts=${driven ? [["Amplitude of the driver", "1.00 cm"], ["Amplitude of the mass", R > 200 ? "grows without limit" : f2(R) + " cm"], ["Amplitude is largest at", fr > 0 ? f2(fr) + " Hz" : "very low f"], ["Largest amplitude", top === Infinity ? "no limit without damping" : f2(top) + " cm"]]
        : [["ω = 2πf₀", f2(w0) + " rad s⁻¹"], ["Period T = 1/f₀", f2(1 / f0) + " s"], [z ? "Largest speed (less than ωA)" : "Largest speed ωA", f2(z ? A * w0 * Math.exp(-g * Math.atan2(wn, g) / wn) : A * w0) + " m s⁻¹"], [z ? "Starting acceleration ω²A" : "Largest acceleration ω²A", f2(w0 * w0 * A) + " m s⁻²"]]} />`;
  },
  circular() {
    const [m, setM] = useState(.5), [v, setV] = useState(3), [R, setR] = useState(.6), adv = usePhase();
    const om = v / R, a = v * v / R, F = m * a, rel = .55 + .45 * R / 1.2, want = 9 + 2.4 * F;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const cx = w / 2, cy = h / 2, rp = (Math.min(h, w, 320) / 2 - 40) * rel, ang = adv(t, om * .4), px = cx + rp * Math.cos(ang), py = cy - rp * Math.sin(ang);
      ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, rp, 0, 7); ctx.stroke();
      plotLine(ctx, [[cx, cy], [px, py]], C.ink3, 1, [4, 4]); dot(ctx, cx, cy, 3.5, C.ink2);
      const vl = 14 + v * 11, fl = Math.max(18, Math.min(want, rp - 8));
      arrow(ctx, px, py, px - vl * Math.sin(ang), py - vl * Math.cos(ang), C.acc, 3); arrow(ctx, px, py, px - fl * Math.cos(ang), py + fl * Math.sin(ang), C.pen, 3); dot(ctx, px, py, 9, C.ink, C.surf2);
    }, [m, v, R], true);
    return html`<${SimFrame} title="Circular motion" h=${340} hm=${320} canvasRef=${r} legend=${[["--accent", "velocity, along the tangent"], ["--pen", "resultant force, towards the centre"]]}
      note=${"Shown at 0.4 of real speed. The speed is constant but the direction of the velocity keeps changing, so there is an acceleration. No outward force acts." + (want > (160 - 40) * rel - 8 ? " The force arrow is cut short here: the force is off its scale." : "")}
      controls=${html`<${Slider} id="cm-m" label="Mass m (kg)" min=${.1} max=${2} step=${.1} value=${m} set=${setM} fmt=${x => x.toFixed(1)} /><${Slider} id="cm-v" label="Speed v (m s⁻¹)" min=${.5} max=${6} step=${.1} value=${v} set=${setV} fmt=${x => x.toFixed(1)} /><${Slider} id="cm-r" label="Radius r (m)" min=${.2} max=${1.2} step=${.05} value=${R} set=${setR} fmt=${x => x.toFixed(2)} />`}
      readouts=${[["ω = v / r", f2(om) + " rad s⁻¹"], ["Period T = 2πr / v", f2(2 * Math.PI * R / v) + " s"], ["a = v² / r", f2(a) + " m s⁻²"], ["F = mv² / r", f2(F) + " N"]]} />`;
  },
  gas() {
    const [T, setT] = useState(300), [V, setV] = useState(1), prev = usePrev(T);
    const n = .04, R = 8.31, k = 1.38e-23, mm = 4.65e-26, Vm = V * 1e-3, p = n * R * T / Vm, crms = Math.sqrt(3 * k * T / mm);
    const f = (c, TT) => 4 * Math.PI * (mm / (2 * Math.PI * k * TT)) ** 1.5 * c * c * Math.exp(-mm * c * c / (2 * k * TT)), pk = TT => f(Math.sqrt(2 * k * TT / mm), TT);
    const st = useRef(null);
    if (!st.current) { const nr = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); // speeds drawn from the same distribution, as a fraction of the r.m.s. speed
      st.current = { last: 0, ps: Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), a: Math.random() * 6.283, s: Math.hypot(nr(), nr(), nr()) / Math.sqrt(3) })) }; }
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const S = st.current, dt = Math.min(.05, Math.max(0, t - S.last)); S.last = t; const [a, b] = halves(w, h, 12, w < SIM_NARROW ? .42 : .46);
      const by = a.y + 34, bh = a.h - 48, bx = a.x + 14, full = a.w - 36, bw = full * V / 2, sp = 95 * Math.sqrt(T / 300) * dt;
      txt(ctx, "Gas in a cylinder with a piston", bx, a.y + 18, C.ink, "left", true);
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + full, by); ctx.lineTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + full, by + bh); ctx.stroke();
      ctx.fillStyle = C.ink3; ctx.fillRect(bx + bw, by + 2, 8, bh - 4);
      for (const q of S.ps) { q.x += Math.cos(q.a) * q.s * sp / bw; q.y += Math.sin(q.a) * q.s * sp / bh;
        if (q.x < 0) { q.x = -q.x; q.a = Math.PI - q.a; } if (q.x > 1) { q.x = 2 - q.x; q.a = Math.PI - q.a; } if (q.y < 0) { q.y = -q.y; q.a = -q.a; } if (q.y > 1) { q.y = 2 - q.y; q.a = -q.a; }
        dot(ctx, bx + 5 + q.x * (bw - 10), by + 5 + q.y * (bh - 10), 4, q.s > 1.25 ? C.pen : C.acc); }
      const G = graph(ctx, C, { ...b, ml: 22, mt: 30, xr: [0, 1800], yr: [0, pk(100) * 1.06], xl: "speed / m s⁻¹", yl: "relative number of molecules", yt: [0], xt: w < SIM_NARROW ? [0, 500, 1000, 1500] : null });
      if (prev && prev !== T) faded(ctx, .55, () => G.fn(c => f(c, prev), C.ink2, 2));
      const pts = []; for (let i = 0; i <= 300; i++) pts.push([i * 6, f(i * 6, T)]); G.area([[0, 0], ...pts, [1800, 0]], C.acc); G.line(pts, C.acc, 2.5);
      G.line([[crms, 0], [crms, f(crms, T)]], C.pen, 2, [5, 4]); G.dot(crms, f(crms, T), C.pen);
      txt(ctx, `r.m.s. speed ${f2(crms, 0)} m s⁻¹`, G.X(crms) + 12, G.Y(f(crms, T)) - 4, C.pen);
    }, [T, V], true);
    return html`<${SimFrame} title="Ideal gas: particles in a box" h=${320} hm=${520} canvasRef=${r} legend=${[["--accent", "speed distribution now"], ...(prev && prev !== T ? [["--ink-2", `at ${prev} K`, "faint"]] : []), ["--pen", "faster than 1.25 × the r.m.s. speed", "dot"]]}
      note="Hotter gas: the curve moves right, gets lower and spreads out. The area under it stays the same because the number of molecules has not changed. The peak is the most likely speed, which is a little less than the r.m.s. speed."
      controls=${html`<${Slider} id="g-t" label="Temperature" min=${100} max=${600} step=${10} value=${T} set=${setT} fmt=${x => x + " K (" + String(x - 273).replace("-", "−") + " °C)"} /><${Slider} id="g-v" label="Volume (× 10⁻³ m³)" min=${.5} max=${2} step=${.05} value=${V} set=${setV} fmt=${x => x.toFixed(2)} />`}
      readouts=${[["p = nRT / V (n = 0.040 mol)", f2(p / 1000) + " kPa"], ["pV / T (constant)", f2(p * Vm / T) + " J K⁻¹"], ["Mean kinetic energy = 3⁄2 kT", f2(1.5 * k * T) + " J"], ["r.m.s. speed (nitrogen)", f2(crms, 0) + " m s⁻¹"]]} />`;
  },
  orbit() {
    const [M, setM] = useState(1), [rr, setRr] = useState(6.6), adv = usePhase();
    const G = 6.67e-11, Me = 5.97e24, Re = 6.37e6, GM = G * M * Me, rad = rr * Re;
    const T = 2 * Math.PI * Math.sqrt(rad ** 3 / GM), v = Math.sqrt(GM / rad), g = GM / rad ** 2, Vg = -GM / rad, dV = M <= 1 ? 10 : M <= 2 ? 20 : 30;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const [a, b] = halves(w, h, 8, w < SIM_NARROW ? .5 : .54), cx = a.x + a.w / 2, cy = a.y + a.h / 2, sc = (Math.min(a.w, a.h) / 2 - 10) / 10;
      ctx.save(); ctx.beginPath(); ctx.rect(a.x, a.y - 4, a.w, a.h + 4); ctx.clip();
      const rings = []; for (let k = 1; k < 30; k++) { const q = GM / (k * dV * 1e6) / Re; if (q > 1.02 && q < Math.hypot(a.w, a.h) / 2 / sc) rings.push([k * dV, q]); }
      rings.forEach(([, q]) => { ctx.strokeStyle = C.ink3; ctx.lineWidth = 1; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.arc(cx, cy, q * sc, 0, 7); ctx.stroke(); }); ctx.setLineDash([]);
      dot(ctx, cx, cy, sc, C.acc);
      let last = 1; rings.slice().sort((a, b) => a[1] - b[1]).forEach(([V, q]) => { if ((q - last) * sc >= 20 && q * sc < a.h / 2 - 8) { txt(ctx, "−" + V, cx, cy - q * sc + 4.5, C.ink2, "center"); last = q; } });
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, rr * sc, 0, 7); ctx.stroke();
      const ang = adv(t, 2 * Math.PI * 2 / (T / 3600)) + .6, sx = cx + rr * sc * Math.cos(ang), sy = cy - rr * sc * Math.sin(ang), L = Math.min(30, (rr - 1) * sc);
      arrow(ctx, sx, sy, sx - L * Math.cos(ang), sy + L * Math.sin(ang), C.pen, 3); ctx.save(); ctx.translate(sx, sy); ctx.rotate(-ang); ctx.fillStyle = C.ink; ctx.fillRect(-5, -5, 10, 10); ctx.restore(); ctx.restore();
      const gm = niceMax(9.82 * M), vm = niceMax(62.6 * M), hh = b.h * .47, xt = [1, 2, 4, 6, 8, 10], ml = 48; // both graphs start at the surface, r = 1 Earth radius
      const P = graph(ctx, C, { x: b.x, y: b.y, w: b.w, h: hh, ml, xr: [1, 10], yr: [0, gm], xt, yt: [0, gm / 2, gm], hideX: true, yl: "g / N kg⁻¹" }); P.fn(q => GM / (q * Re) ** 2, C.pen, 2.5); P.dot(rr, g, C.pen);
      const Q = graph(ctx, C, { x: b.x, y: b.y + hh, w: b.w, h: b.h - hh, ml, xr: [1, 10], yr: [-vm, 0], xt, yt: [-vm, -vm / 2, 0], yl: "V / MJ kg⁻¹", xl: "r / Earth radii" }); Q.fn(q => -GM / (q * Re) / 1e6, C.acc, 2.5); Q.dot(rr, Vg / 1e6, C.acc);
    }, [M, rr], true);
    return html`<${SimFrame} title="Orbits and gravitational fields" h=${380} hm=${660} canvasRef=${r} legend=${[["--ink-2", "orbit"], ["--pen", "gravitational force on the satellite"], ["--ink-3", `equipotentials, labelled in MJ kg⁻¹`, "dash"]]}
      note=${`2 hours pass every second. The dotted lines are ${dV} MJ kg⁻¹ apart, so they are close together where the field is strong and spread out further away. Changing the mass changes the field, not the size of the planet. At twice the distance g is a quarter and V is half as negative.` + (M === 1 && Math.abs(T / 3600 - 24) < .4 ? " This is about 24 h: a geostationary orbit, if it is above the equator and goes from west to east." : "")}
      controls=${html`<${Slider} id="o-m" label="Planet mass (Earth masses)" min=${.5} max=${3} step=${.1} value=${M} set=${setM} fmt=${x => x.toFixed(1)} /><${Slider} id="o-r" label="Orbit radius (Earth radii)" min=${1.2} max=${10} step=${.1} value=${rr} set=${setRr} fmt=${x => x.toFixed(1)} />`}
      readouts=${[["Orbit radius r", f2(rad) + " m"], ["Period T", f2(T / 3600) + " h"], ["Orbital speed v = √(GM/r)", f2(v, 0) + " m s⁻¹"], ["g = GM / r²", f2(g) + " N kg⁻¹"], ["V = −GM / r", f2(Vg) + " J kg⁻¹"], ["T² / r³ (depends only on M)", f2(T * T / rad ** 3) + " s² m⁻³"]]} />`;
  },
  capacitor() {
    const [Cu, setC] = useState(470), [Rk, setR] = useState(47), [V0, setV0] = useState(9), [mode, setMode] = useState("discharge"), [Tm, setTm] = useState(60);
    const tau = Cu * 1e-6 * Rk * 1e3, dis = mode === "discharge", prev = usePrev([tau, V0]);
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const [a, b] = halves(w, h, 12, w < SIM_NARROW ? .52 : .56), fn = (s, ta = tau, v = V0) => dis ? v * Math.exp(-s / ta) : v * (1 - Math.exp(-s / ta)), cur = (t % 6) / 6 * Tm;
      const G = graph(ctx, C, { ...a, xr: [0, Tm], yr: [0, 12], xl: "t / s", yl: "capacitor p.d. V / V" });
      if (prev) faded(ctx, .55, () => G.fn(s => fn(s, ...prev), C.ink2, 2)); G.fn(s => fn(s), C.acc, 2.5, null, 600);
      if (tau <= Tm) { G.line([[tau, 0], [tau, fn(tau)], [0, fn(tau)]], C.pen, 1.5, [4, 4]); G.dot(tau, fn(tau), C.pen); const right = G.X(tau) + 150 > G.x1; txt(ctx, `t = RC, ${dis ? "0.37" : "0.63"} V₀`, G.X(tau) + (right ? -10 : 10), G.Y(fn(tau)) + (dis === right ? 20 : -8) + (!dis && !right ? 28 : 0), C.pen, right ? "right" : "left"); }
      G.dot(cur, fn(cur), C.ink);
      if (dis) { const Q = graph(ctx, C, { ...b, xr: [0, Tm], yr: [-3, 3], xl: "t / s", yl: "ln (V / V)", yt: [-3, -2, -1, 0, 1, 2, 3], xt: b.w < 330 ? [0, 1, 2, 3].map(i => +(i * Tm / 3).toFixed(2)) : null });
        if (prev) faded(ctx, .55, () => Q.fn(s => Math.log(prev[1]) - s / prev[0], C.ink2, 2)); Q.fn(s => Math.log(V0) - s / tau, C.acc, 2.5); if (Math.log(fn(cur)) > -3) Q.dot(cur, Math.log(fn(cur)), C.ink);
      } else { const Q = graph(ctx, C, { ...b, xr: [0, Tm], yr: [0, 12], xl: "t / s", yl: "resistor p.d. / V", xt: b.w < 330 ? [0, 1, 2, 3].map(i => +(i * Tm / 3).toFixed(2)) : null });
        if (prev) faded(ctx, .55, () => Q.fn(s => prev[1] * Math.exp(-s / prev[0]), C.ink2, 2)); Q.fn(s => V0 * Math.exp(-s / tau), C.ok, 2.5, null, 600); Q.dot(cur, V0 - fn(cur), C.ink); }
    }, [Cu, Rk, V0, mode, Tm], true);
    return html`<${SimFrame} title="Capacitor charge and discharge" h=${330} hm=${580} canvasRef=${r} legend=${[["--accent", "capacitor p.d."], ...(dis ? [] : [["--ok", "resistor p.d."]]), ...(prev ? [PREV] : []), ["--pen", "one time constant", "dot"]]}
      note=${(dis ? "After each time constant V falls to 0.37 of what it was. The ln V graph is a straight line: its gradient is −1/RC and its intercept is ln V₀." : "At every moment the capacitor p.d. and the resistor p.d. add up to the supply p.d.") + (5 * tau < Tm / 12 ? " The change is too quick to see here: choose a shorter time axis." : tau > Tm ? " One time constant is longer than this time axis." : "")}
      controls=${html`<${SimSeg} label="Mode" value=${mode} set=${setMode} opts=${[["charge", "Charging"], ["discharge", "Discharging"]]} /><${SimSeg} label="Time axis" value=${Tm} set=${setTm} opts=${[[60, "0 to 60 s"], [6, "0 to 6 s"], [.6, "0 to 0.6 s"]]} /><${Slider} id="c-c" label="Capacitance C (μF)" min=${100} max=${2200} step=${10} value=${Cu} set=${setC} /><${Slider} id="c-r" label="Resistance R (kΩ)" min=${1} max=${100} step=${1} value=${Rk} set=${setR} /><${Slider} id="c-v" label=${dis ? "Starting p.d. V₀ (V)" : "Supply p.d. V₀ (V)"} min=${1} max=${12} step=${.5} value=${V0} set=${setV0} fmt=${x => x.toFixed(1)} />`}
      readouts=${[["Time constant τ = RC", f2(tau) + " s"], ["Gradient of ln V graph, −1/RC", f2(-1 / tau) + " s⁻¹"], ["Time to halve, RC ln 2", f2(tau * Math.LN2) + " s"], ["Q₀ = CV₀", f2(Cu * 1e-6 * V0) + " C"], ["Energy ½CV₀²", f2(.5 * Cu * 1e-6 * V0 * V0) + " J"], ["Starting current V₀/R", f2(V0 / (Rk * 1e3)) + " A"]]} />`;
  },
  decay() {
    const [N0, setN0] = useState(8000), [th, setTh] = useState(6), lam = Math.LN2 / th, prev = usePrev([N0, th]);
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const [a, b] = halves(w, h, 12, w < SIM_NARROW ? .54 : .58), cur = (t % 8) / 8 * 60, Nn = N0 * Math.exp(-lam * cur);
      const G = graph(ctx, C, { ...a, xr: [0, 60], yr: [0, 10000], xl: "t / s", yl: "undecayed nuclei N" });
      if (prev) faded(ctx, .55, () => G.fn(s => prev[0] * Math.pow(.5, s / prev[1]), C.ink2, 2));
      for (let k = 1; k <= 3; k++) { const y = N0 * .5 ** k; G.line([[k * th, 0], [k * th, y], [0, y]], C.pen, 1.2, [3, 4]); G.dot(k * th, y, C.pen, 4); }
      G.fn(s => N0 * Math.exp(-lam * s), C.acc, 2.5, null, 600); G.dot(cur, Nn, C.ink);
      txt(ctx, `t = ${cur.toFixed(0)} s`, G.x1 - 4, G.y1 + 16, C.ink2, "right"); txt(ctx, `N = ${Math.round(Nn)}`, G.x1 - 4, G.y1 + 34, C.ink2, "right"); txt(ctx, `A = λN = ${f2(lam * Nn)} Bq`, G.x1 - 4, G.y1 + 52, C.ink2, "right");
      const Q = graph(ctx, C, { ...b, xr: [0, 60], yr: [0, 10], xl: "t / s", yl: "ln N", xt: [0, 20, 40, 60] });
      if (prev) faded(ctx, .55, () => Q.fn(s => Math.log(prev[0]) - Math.LN2 / prev[1] * s, C.ink2, 2)); Q.fn(s => Math.log(N0) - lam * s, C.acc, 2.5); if (Nn >= 1) Q.dot(cur, Math.log(Nn), C.ink);
    }, [N0, th], true);
    return html`<${SimFrame} title="Radioactive decay" h=${330} hm=${580} canvasRef=${r} legend=${[["--accent", "now"], ...(prev ? [PREV] : []), ["--pen", "after 1, 2 and 3 half-lives", "dot"]]} note="N halves in every half-life, wherever you start. The ln N graph is a straight line: its gradient is −λ and its intercept is ln N₀."
      controls=${html`<${Slider} id="d-n" label="Starting nuclei N₀" min=${1000} max=${10000} step=${500} value=${N0} set=${setN0} /><${Slider} id="d-h" label="Half-life (s)" min=${1} max=${20} step=${.5} value=${th} set=${setTh} fmt=${x => x.toFixed(1)} />`}
      readouts=${[["Decay constant λ = ln 2 / t½", f2(lam) + " s⁻¹"], ["Starting activity A₀ = λN₀", f2(lam * N0) + " Bq"], ["Left after 3 half-lives", "N₀ / 8 = " + Math.round(N0 / 8)], ["ln N₀", f2(Math.log(N0))]]} />`;
  },
  beam() {
    const [mode, setMode] = useState("E"), [q, setQ] = useState(-1), [v6, setV] = useState(20), [E, setE] = useState(20), [B, setB] = useState(2);
    const e = 1.6e-19, me = 9.11e-31, v = v6 * 1e6, L = .05, hg = .02, Ev = E * 1e3, Bt = B * 1e-3, el = q < 0, who = el ? "electron" : "positron";
    const FE = e * Ev, FB = Bt * e * v, yDef = FE * L * L / (2 * me * v * v), rB = me * v / (e * Bt), hitsE = yDef >= hg, xHit = L * Math.sqrt(hg / yDef);
    // path between the plates in SI units, y upwards. Top plate positive, so E points down. B is into the page.
    const inside = useMemo(() => { const k = q * e / me, b = mode === "X" ? Bt : 0;
      const acc = (vx, vy) => [-k * vy * b, k * (-Ev + vx * b)]; let x = 0, y = 0, vx = v, vy = 0; const dt = L / v / 400, pts = [[0, 0, vx, vy]]; let end = "exit";
      for (let i = 0; i < 4000; i++) { const [a1, b1] = acc(vx, vy), [a2, b2] = acc(vx + a1 * dt / 2, vy + b1 * dt / 2), [a3, b3] = acc(vx + a2 * dt / 2, vy + b2 * dt / 2), [a4, b4] = acc(vx + a3 * dt, vy + b3 * dt);
        const nvx = vx + dt * (a1 + 2 * a2 + 2 * a3 + a4) / 6, nvy = vy + dt * (b1 + 2 * b2 + 2 * b3 + b4) / 6, nx = x + dt * (vx + nvx) / 2, ny = y + dt * (vy + nvy) / 2; let fr = 1;
        if (nx >= L) { fr = (L - x) / (nx - x); end = "exit"; } else if (nx < 0) { fr = x / (x - nx); end = "back"; } if (Math.abs(ny) >= hg && (hg - Math.abs(y)) / Math.abs(ny - y) <= fr) { fr = (hg - Math.abs(y)) / Math.abs(ny - y); end = "hit"; }
        const stop = nx >= L || nx < 0 || Math.abs(ny) >= hg; x += fr * (nx - x); y += fr * (ny - y); vx = nvx; vy = nvy; pts.push([x, y, vx, vy]); if (stop) break; }
      return { pts, end, y, x }; }, [mode, q, v6, E, B]);
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const walker = (P, sgnF) => { // P: [px, py, ux, uy] along the path; draws the moving particle
        let tot = 0; const cum = P.map((p, i) => tot += i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), s = (t * 150) % (tot + 60); if (s > tot) return; const i = Math.max(1, cum.findIndex(c => c >= s)), f = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), p = P[i - 1].map((c, j) => c + (P[i][j] - c) * f), m = Math.hypot(p[2], p[3]) || 1;
        arrow(ctx, p[0], p[1], p[0] + 38 * p[2] / m, p[1] + 38 * p[3] / m, C.acc, 2.5); const F = sgnF(p); if (F) arrow(ctx, p[0], p[1], p[0] + F[0], p[1] + F[1], C.pen, 3); dot(ctx, p[0], p[1], 6, C.ink, C.surf2); };
      const crosses = (x0, y0, x1, y1) => { ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.3; ctx.beginPath(); const nx = Math.max(1, Math.round((x1 - x0) / 38)), ny = Math.max(1, Math.round((y1 - y0) / 38)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = x0 + (i + .5) * (x1 - x0) / nx, y = y0 + (j + .5) * (y1 - y0) / ny; if (x > w - 70 && y > h - 42) continue; ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); } ctx.stroke(); };
      const bar = (sc, cm) => { const x1 = w - 14, x0 = x1 - cm * sc / 100, y = h - 12; plotLine(ctx, [[x0, y - 4], [x0, y + 4], [x0, y], [x1, y], [x1, y - 4], [x1, y + 4]], C.ink2, 1.5); txt(ctx, cm + " cm", (x0 + x1) / 2, y - 8, C.ink2, "center"); };
      if (mode === "B") {
        const xb = w < SIM_NARROW ? 70 : 150, sc = .74 * h / .126, R = rB * sc, d = el ? 1 : -1, y0 = el ? h * .13 : h * .87;
        faded(ctx, .08, () => { ctx.fillStyle = C.acc; ctx.fillRect(xb, 0, w - xb, h); }); crosses(xb, 0, w, h); plotLine(ctx, [[xb, 0], [xb, h]], C.ink3, 1, [4, 4]);
        const P = [[0, y0, 1, 0], [xb, y0, 1, 0]], n = 400; let done = false; for (let i = 1; i <= n; i++) { const a = Math.PI * i / n, x = xb + R * Math.sin(a), y = y0 + d * R * (1 - Math.cos(a)); P.push([x, y, Math.cos(a), d * Math.sin(a)]); if (x > w || y < -8 || y > h + 8) { done = true; break; } } if (!done) P.push([0, y0 + d * 2 * R, -1, 0]);
        if (!done && R > 16) { const cy = y0 + d * R; arrow(ctx, xb, cy, xb + R * .866, cy - d * R * .5, C.ink3, 1.5); dot(ctx, xb, cy, 3, C.ink2); if (R > 40) txt(ctx, "r", xb + R * .43 - 4, cy - d * R * .25 + (d > 0 ? -8 : 18), C.ink, "center", true); }
        plotLine(ctx, P, C.ink, 2.5); walker(P, p => p[0] > xb ? [-d * p[3] / Math.hypot(p[2], p[3]) * 32, d * p[2] / Math.hypot(p[2], p[3]) * 32] : null); bar(sc, 2); return;
      }
      const sc = Math.min((w - 24) / .082, (h - 60) / .054), px = Math.max(34, (w - L * sc) * .38), cy = h / 2 - 6, X = x => px + x * sc, Y = y => cy - y * sc, pl = L * sc;
      if (mode === "X") crosses(px, Y(hg), px + pl, Y(-hg));
      for (let k = 0; k < 6; k++) arrow(ctx, px + (k + .5) * pl / 6, Y(hg) + 6, px + (k + .5) * pl / 6, Y(-hg) - 6, C.ink3, 1);
      ctx.fillStyle = C.pen; ctx.fillRect(px, Y(hg) - 8, pl, 8); ctx.fillStyle = C.acc; ctx.fillRect(px, Y(-hg), pl, 8); txt(ctx, "+", px - 8, Y(hg) + 1, C.pen, "right", true); txt(ctx, "−", px - 8, Y(-hg) + 9, C.acc, "right", true);
      const P = [[0, cy, 1, 0], ...inside.pts.map(p => [X(p[0]), Y(p[1]), p[2], -p[3]])], l = P[P.length - 1]; if (inside.end !== "hit") { const m = Math.hypot(l[2], l[3]), D = Math.min(...[l[2] > 0 ? (w - l[0]) / l[2] * m : Infinity, l[2] < 0 ? -l[0] / l[2] * m : Infinity, l[3] > 0 ? (h - l[1]) / l[3] * m : Infinity, l[3] < 0 ? -l[1] / l[3] * m : Infinity]); P.push([l[0] + D * l[2] / m, l[1] + D * l[3] / m, l[2], l[3]]); }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); plotLine(ctx, [[px + pl, cy], [w, cy]], C.ink3, 1, [4, 4]); plotLine(ctx, P, C.ink, 2.5); ctx.restore();
      if (inside.end === "hit") dot(ctx, l[0], l[1], 6, C.pen, C.surf2);
      if (mode === "E" && inside.end === "exit" && yDef * sc > 12) { const x = px + pl + 8, y = Y(-q * yDef); plotLine(ctx, [[x, cy], [x, y]], C.pen, 2); txt(ctx, "y", x + 7, (cy + y) / 2 + 4.5, C.pen, "left", true); }
      walker(P, p => { if (p[0] < px || p[0] > px + pl) return null; if (mode === "E") return [0, q * 32]; const vy = -p[3], Fx = -q * vy * Bt, Fy = q * (-Ev + p[2] * Bt), big = Math.max(Ev, v * Bt), kf = 60 / big; return Math.hypot(Fx, Fy) * kf < 3 ? null : [Fx * kf, -Fy * kf]; }); bar(sc, 1);
    }, [mode, q, v6, E, B], true);
    const vs = Ev / Bt, straight = Math.abs(v - vs) / v < .005, way = inside.y > 0 ? "up" : "down";
    const note = mode === "E" ? (hitsE ? `It hits the ${el ? "top" : "bottom"} plate before it gets out. Make it faster or lower E.` : `The force on the ${who} is constant and points towards the ${el ? "positive" : "negative"} plate. The path is a parabola between the plates and a straight line after them.`)
      : mode === "B" ? (el ? "The electron moves right, so the conventional current is to the left. The field is into the page, so Fleming's left-hand rule gives a force down." : "The positron moves right, so the conventional current is to the right. The field is into the page, so Fleming's left-hand rule gives a force up.") + " The force is always at right angles to the velocity, so the path is part of a circle and the speed stays the same."
        : straight ? "The electric and magnetic forces are equal and opposite, so it goes straight through. This is a velocity selector: only v = E/B gets through undeflected." : `${v > vs ? "It is faster than E/B, so the magnetic force is bigger" : "It is slower than E/B, so the electric force is bigger"} and it bends ${v > vs ? (el ? "down" : "up") : (el ? "up" : "down")} at first.`;
    return html`<${SimFrame} title="Electrons in electric and magnetic fields" h=${340} hm=${mode === "B" ? 340 : 270} canvasRef=${r} legend=${[["--accent", "velocity"], ["--pen", mode === "X" ? "resultant force" : "force"], ...(mode !== "E" ? [["--ink-3", "B into the page", "cross"]] : []), ...(mode !== "B" ? [["--ink-3", "electric field, from + to −"]] : [])]} note=${note}
      controls=${html`<${SimSeg} label="Field" value=${mode} set=${setMode} opts=${[["E", "Electric field"], ["B", "Magnetic field"], ["X", "Both fields"]]} /><${SimSeg} label="Particle" value=${q} set=${setQ} opts=${[[-1, "Electron"], [1, "Positron"]]} /><${Slider} id="b-v" label="Speed (× 10⁶ m s⁻¹)" min=${5} max=${50} step=${1} value=${v6} set=${setV} />${mode !== "B" ? html`<${Slider} id="b-e" label="E (kV m⁻¹)" min=${1} max=${60} step=${1} value=${E} set=${setE} />` : null}${mode !== "E" ? html`<${Slider} id="b-b" label="B (mT)" min=${.5} max=${5} step=${.1} value=${B} set=${setB} fmt=${x => x.toFixed(1)} />` : null}`}
      readouts=${mode === "E" ? [["Force F = eE", f2(FE) + " N"], ["Acceleration F / m", f2(FE / me) + " m s⁻²"], hitsE ? ["Time before it hits", f2(xHit / v) + " s"] : ["Time between plates L / v", f2(L / v) + " s"], ["Deflection y at exit", hitsE ? `Hits the plate after ${f2(xHit * 100)} cm` : f2(yDef * 1000) + " mm"]]
        : mode === "B" ? [["Force F = BQv", f2(FB) + " N"], ["Radius r = mv / BQ", f2(rB * 100) + " cm"], ["Time for a full circle, 2πm / BQ", f2(2 * Math.PI * me / (e * Bt)) + " s"], ["Work done by the field", "0 J"]]
          : [["Electric force eE", f2(FE) + " N"], ["Magnetic force BQv on entry", f2(FB) + " N"], ["E / B", f2(vs) + " m s⁻¹"], ["Result", inside.end === "hit" ? `Hits the ${inside.y > 0 ? "top" : "bottom"} plate` : inside.end === "back" ? "Turns back out" : straight ? "Straight through" : `Leaves ${f2(Math.abs(inside.y) * 1000)} mm ${way}`]]} />`;
  },
  vector() {
    const [mode, setMode] = useState("resolve"), [F, setF] = useState(40), [th, setTh] = useState(35), [P, setP] = useState(40), [Q, setQ] = useState(30), [al, setAl] = useState(60);
    const rad = Math.PI / 180, x = F * Math.cos(th * rad), y = F * Math.sin(th * rad), rx = P + Q * Math.cos(al * rad), ry = Q * Math.sin(al * rad), Rr = Math.hypot(rx, ry), dir = Rr > 1e-6 ? Math.atan2(ry, rx) / rad : 0;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      if (mode === "resolve") {
        const s = Math.min((w - 110) / 60, (h - 80) / 60), ox = Math.max(78, (w - 60 * s) / 2), oy = h - 40, X = ox + x * s, Y = oy - y * s;
        plotLine(ctx, [[ox - 10, oy], [ox + 62 * s, oy]], C.rule, 1.5); plotLine(ctx, [[ox, oy + 10], [ox, oy - 62 * s]], C.rule, 1.5);
        plotLine(ctx, [[X, oy], [X, Y]], C.ink3, 1.5, [4, 4]); plotLine(ctx, [[ox, Y], [X, Y]], C.ink3, 1.5, [4, 4]);
        arrow(ctx, ox, oy, X, oy, C.acc, 3); arrow(ctx, ox, oy, ox, Y, C.ok, 3); arrow(ctx, ox, oy, X, Y, C.pen, 3.5);
        if (th < 88 && x * s > 24) txt(ctx, "F cos θ", (ox + X) / 2, oy + 22, C.acc, "center", true); if (y * s > 24) txt(ctx, "F sin θ", ox - 10, (oy + Y) / 2 + 5, C.ok, "right", true);
        if (th > 8 && F * s > 60) { ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox, oy, 34, -th * rad, 0); ctx.stroke(); if (th > 20) txt(ctx, "θ", ox + 46 * Math.cos(th * rad / 2), oy - 46 * Math.sin(th * rad / 2) + 5, C.ink, "center", true); }
        txt(ctx, `F = ${F} N`, X + 10, Y - 10, C.pen, "left", true);
      } else {
        const span = P + 2 * Q, s = Math.min((w - 50) / span, (h - 70) / (Q * 1.05)), ox = (w - span * s) / 2 + Q * s, oy = h - 40, pt = (a, b) => [ox + a * s, oy - b * s], A = pt(P, 0), Bq = pt(Q * Math.cos(al * rad), ry), E = pt(rx, ry);
        plotLine(ctx, [pt(-Q, 0), pt(P + Q, 0)], C.rule, 1.5); plotLine(ctx, [Bq, E], C.acc, 1.5, [4, 4]);
        arrow(ctx, ox, oy, ...A, C.acc, 3); arrow(ctx, ...A, ...E, C.ok, 3); if (Rr * s > 2) arrow(ctx, ox, oy, ...E, C.pen, 3.5); faded(ctx, .45, () => arrow(ctx, ox, oy, ...Bq, C.ok, 2.5));
        txt(ctx, "P", (ox + A[0]) / 2, oy + 22, C.acc, "center", true); if (al > 14) txt(ctx, "Q", (A[0] + E[0]) / 2 + 14, (A[1] + E[1]) / 2 + 5, C.ok, "left", true); if (Rr * s > 30 && ry * s > 24) txt(ctx, "R", (ox + E[0]) / 2 - 8, (oy + E[1]) / 2 - 10, C.pen, "right", true);
      }
    }, [mode, F, th, P, Q, al]);
    const res = mode === "resolve";
    return html`<${SimFrame} title=${res ? "Resolving a vector" : "Adding two vectors"} h=${330} hm=${res ? 330 : 240} canvasRef=${r} legend=${res ? [["--pen", "the force"], ["--accent", "horizontal component"], ["--ok", "vertical component"]] : [["--accent", "P"], ["--ok", "Q, moved to the tip of P"], ["--pen", "resultant R"]]}
      note=${res ? "The component next to the angle is F cos θ. The other one is F sin θ." : "Put the vectors tip to tail. The resultant goes from the start of the first to the tip of the second."}
      controls=${html`<${SimSeg} label="Mode" value=${mode} set=${setMode} opts=${[["resolve", "Resolve one vector"], ["add", "Add two vectors"]]} />${res ? html`<${Slider} id="sv-f" label="Force F (N)" min=${5} max=${60} step=${1} value=${F} set=${setF} /><${Slider} id="sv-t" label="Angle θ (°)" min=${0} max=${90} step=${1} value=${th} set=${setTh} />` : html`<${Slider} id="sv-p" label="Vector P (N)" min=${5} max=${50} step=${1} value=${P} set=${setP} /><${Slider} id="sv-q" label="Vector Q (N)" min=${5} max=${50} step=${1} value=${Q} set=${setQ} /><${Slider} id="sv-a" label="Angle between P and Q (°)" min=${0} max=${180} step=${1} value=${al} set=${setAl} />`}`}
      readouts=${res ? [["Horizontal F cos θ", f2(x, undefined, F) + " N"], ["Vertical F sin θ", f2(y, undefined, F) + " N"], ["Check √(x² + y²)", f2(Math.hypot(x, y)) + " N"]] : [["Resultant R", f2(Rr, undefined, P + Q) + " N"], ["Angle of R from P", Rr > 1e-6 ? f2(dir, 1) + "°" : "no direction"], ["Largest possible, P + Q", P + Q + " N"], ["Smallest possible, |P − Q|", Math.abs(P - Q) + " N"]]} />`;
  },
  kinematics() {
    const [u, setU] = useState(4), [a, setA] = useState(2), [T, setT] = useState(5);
    const v = u + a * T, s = u * T + .5 * a * T * T, ts = a ? -u / a : -1, turns = ts > 0 && ts < T, smax = turns ? u * ts / 2 : 0, dist = turns ? smax + Math.abs(s - smax) : Math.abs(s), S = q => u * q + .5 * a * q * q;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const [L, R] = halves(w, h, 10, .5), hi = niceMax(Math.max(2, u, v)), lo = v < 0 ? -niceMax(-v) : 0;
      const G = graph(ctx, C, { ...L, xr: [0, 10], yr: [lo, hi], xl: "t / s", yl: "velocity v / m s⁻¹", ml: 50 });
      if (turns) { G.area([[0, 0], [0, u], [ts, 0]], C.acc); G.area([[ts, 0], [T, v], [T, 0]], C.pen); } else G.area([[0, 0], [0, u], [T, v], [T, 0]], v < 0 ? C.pen : C.acc);
      G.line([[T, 0], [T, v]], C.ink3, 1.5, [4, 4]); G.line([[0, u], [T, v]], C.acc, 2.5); G.dot(T, v, C.acc); if (turns) G.dot(ts, 0, C.ink, 4);
      const sh = niceMax(Math.max(5, s, smax)), sl = s < 0 ? -niceMax(-s) : 0;
      const Q = graph(ctx, C, { ...R, xr: [0, 10], yr: [sl, sh], xl: "t / s", yl: "displacement s / m", ml: 50 }); Q.line(Array.from({ length: 101 }, (_, i) => [T * i / 100, S(T * i / 100)]), C.ok, 2.5); Q.dot(T, s, C.ok); if (turns) Q.dot(ts, smax, C.ink, 4);
    }, [u, a, T]);
    return html`<${SimFrame} title="Velocity–time and displacement–time graphs" h=${310} hm=${560} canvasRef=${r} legend=${[["--accent", "area above the axis: forwards", "area"], ...(v < 0 ? [["--pen", "area below the axis: backwards", "area"]] : []), ...(turns ? [["--ink", "stops and turns round", "dot"]] : [])]}
      note=${turns ? `It stops at t = ${f2(ts)} s and then moves backwards. Displacement is the area above the axis minus the area below. Distance is the two areas added.` : "The gradient of the v–t graph is the acceleration and the area under it is the displacement. The gradient of the s–t graph is the velocity."}
      controls=${html`<${Slider} id="sk-u" label="Starting velocity u (m s⁻¹)" min=${0} max=${10} step=${.5} value=${u} set=${setU} fmt=${x => x.toFixed(1)} /><${Slider} id="sk-a" label="Acceleration a (m s⁻²)" min=${-2} max=${4} step=${.5} value=${a} set=${setA} fmt=${x => x.toFixed(1).replace("-", "−")} /><${Slider} id="sk-t" label="Time t (s)" min=${1} max=${10} step=${.5} value=${T} set=${setT} fmt=${x => x.toFixed(1)} />`}
      readouts=${[["v = u + at", f2(v) + " m s⁻¹"], ["Displacement s = ut + ½at²", f2(s) + " m"], ["Check s = ½(u + v)t", f2((u + v) / 2 * T) + " m"], ["Distance travelled", f2(dist) + " m"]]} />`;
  },
  projectile() {
    const [v0, setV] = useState(20), [th, setTh] = useState(45), [k, setK] = useState(0), prev = usePrev([v0, th, k]);
    const path = (v, an, kk) => { const c = Math.cos(an * Math.PI / 180), s = Math.sin(an * Math.PI / 180), g = 9.81;
      if (!kk) { const tt = 2 * v * s / g; return { tt, x: v * c * tt, top: (v * s) ** 2 / (2 * g), vx: v * c, pts: Array.from({ length: 121 }, (_, i) => { const q = tt * i / 120; return [v * c * q, Math.max(0, v * s * q - g * q * q / 2)]; }) }; }
      let x = 0, y = 0, vx = v * c, vy = v * s, tt = 0, top = 0; const dt = .002, pts = [[0, 0]], ac = (a, b) => { const sp = Math.hypot(a, b); return [-kk * sp * a, -g - kk * sp * b]; };
      for (let i = 0; i < 1e5; i++) { const [a1, b1] = ac(vx, vy), [a2, b2] = ac(vx + a1 * dt / 2, vy + b1 * dt / 2), nx = x + (vx + a1 * dt / 2) * dt, ny = y + (vy + b1 * dt / 2) * dt; vx += a2 * dt; vy += b2 * dt; if (ny < 0) { const f = y / (y - ny); x += f * (nx - x); tt += f * dt; pts.push([x, 0]); break; } x = nx; y = ny; tt += dt; top = Math.max(top, y); if (i % 5 === 0) pts.push([x, y]); }
      return { tt, x, top, vx, pts }; };
    const a = useMemo(() => path(v0, th, 0), [v0, th]), b = useMemo(() => path(v0, th, k), [v0, th, k]), c = useMemo(() => prev && path(...prev), [prev]);
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const mx = Math.max(a.x, c ? c.x : 0) * 1.04, my = Math.max(a.top, c ? c.top : 0) * 1.08, pw = w - 70, ph = h - 72, s = Math.min(pw / mx, ph / my);
      const G = graph(ctx, C, { x: 0, y: 4, w, h: h - 4, ml: 52, xr: [0, pw / s], yr: [0, ph / s], xl: "horizontal distance x / m", yl: "height y / m" });
      if (c) faded(ctx, .55, () => G.line(c.pts, C.ink2, 2)); if (k) G.line(a.pts, C.ink3, 1.5, [5, 4]); G.line(b.pts, k ? C.pen : C.acc, 2.5); G.dot(b.x, 0, k ? C.pen : C.acc);
    }, [v0, th, k, prev]);
    return html`<${SimFrame} title="Projectile motion" h=${330} hm=${260} canvasRef=${r} legend=${[k ? ["--pen", "with air resistance"] : ["--accent", "no air resistance"], ...(k ? [["--ink-3", "same launch without air resistance", "dash"]] : []), ...(prev ? [PREV] : [])]}
      note=${k ? "Air resistance acts against the motion all the way. The path is lower and shorter, and it comes down more steeply than it went up." : "The horizontal velocity stays the same. Only the vertical velocity changes, at 9.81 m s⁻² downwards."}
      controls=${html`<${Slider} id="sp-v" label="Launch speed (m s⁻¹)" min=${5} max=${40} step=${1} value=${v0} set=${setV} /><${Slider} id="sp-t" label="Angle above horizontal (°)" min=${5} max=${85} step=${1} value=${th} set=${setTh} /><${Slider} id="sp-k" label="Air resistance" min=${0} max=${.05} step=${.005} value=${k} set=${setK} fmt=${x => x ? x.toFixed(3) : "off"} />`}
      readouts=${[["Range", f2(b.x) + " m"], ["Greatest height", f2(b.top) + " m"], ["Time of flight", f2(b.tt) + " s"], ["Horizontal velocity", k ? `falls from ${f2(a.vx)} to ${f2(b.vx)} m s⁻¹` : f2(a.vx) + " m s⁻¹ (constant)"]]} />`;
  },
  terminal() {
    const [m, setM] = useState(.5), [k, setK] = useState(.02), prev = usePrev([m, k]), g = 9.81;
    const vt = Math.sqrt(m * g / k), V = (s, a = vt) => a * Math.tanh(g * s / a), pvt = prev ? Math.sqrt(prev[0] * g / prev[1]) : 0;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const sw = w < SIM_NARROW ? 78 : 130, tt = (t % 7) / 6 * 10, s = Math.min(10, tt), top = niceMax(Math.max(vt, pvt) * 1.05);
      const G = graph(ctx, C, { x: sw, y: 4, w: w - sw, h: h - 4, xr: [0, 10], yr: [0, top], xl: "t / s", yl: "v / m s⁻¹" });
      G.line([[0, vt], [10, vt]], C.ink3, 1.5, [5, 4]); if (prev) faded(ctx, .55, () => G.fn(q => V(q, pvt), C.ink2, 2)); G.fn(q => V(q), C.acc, 2.5); G.dot(s, V(s), C.acc);
      const cx = sw / 2 + 2, cy = h * .46, dr = (V(s) / vt) ** 2, U = Math.min(86, h * .28); arrow(ctx, cx, cy, cx, cy + 14 + U, C.pen, 3); if (dr > .01) arrow(ctx, cx, cy, cx, cy - (14 + U) * dr, C.ok, 3); dot(ctx, cx, cy, 13, C.ink, C.surf2);
      txt(ctx, "a now", cx, 22, C.ink2, "center"); txt(ctx, f2(g * (1 - dr), 2) + " m s⁻²", cx, 40, C.ink, "center", true); txt(ctx, "weight", cx, cy + U + 34, C.pen, "center");
    }, [m, k, prev], true);
    return html`<${SimFrame} title="Falling with drag" h=${330} hm=${330} canvasRef=${r} legend=${[["--accent", "velocity"], ["--pen", "weight"], ["--ok", "drag"], ["--ink-3", "terminal velocity", "dash"], ...(prev ? [PREV] : [])]}
      note=${"Here drag = kv². It grows with speed, so the resultant force and the acceleration get smaller. At terminal velocity drag = weight and the resultant force is zero." + (V(10) < .98 * vt ? " This one is still speeding up after 10 s." : "")}
      controls=${html`<${Slider} id="st-m" label="Mass (kg)" min=${.1} max=${2} step=${.1} value=${m} set=${setM} fmt=${x => x.toFixed(1)} /><${Slider} id="st-k" label="Drag constant k (N s² m⁻²)" min=${.005} max=${.1} step=${.005} value=${k} set=${setK} fmt=${x => x.toFixed(3)} />`}
      readouts=${[["Terminal velocity √(mg/k)", f2(vt) + " m s⁻¹"], ["Weight mg", f2(m * g) + " N"], ["Acceleration at the start", "9.81 m s⁻²"], ["Speed after 10 s", f2(V(10)) + " m s⁻¹"]]} />`;
  },
  moments() {
    const [m1, setM1] = useState(3), [d1, setD1] = useState(.3), [m2, setM2] = useState(2), [d2, setD2] = useState(.4);
    const ac = m1 * 9.81 * d1, cw = m2 * 9.81 * d2, net = cw - ac, bal = Math.abs(net) < .01, tilt = Math.max(-.22, Math.min(.22, net / 40));
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const cx = w / 2, cy = h * .4, L = Math.min(w - 50, 600) / 2, at = (d, o = 0) => [cx + d * Math.cos(tilt) - o * Math.sin(tilt), cy + d * Math.sin(tilt) + o * Math.cos(tilt)];
      ctx.fillStyle = C.ink2; ctx.beginPath(); ctx.moveTo(cx, cy + 5); ctx.lineTo(cx - 15, cy + 38); ctx.lineTo(cx + 15, cy + 38); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt); ctx.fillStyle = C.ink3; ctx.fillRect(-L, -5, 2 * L, 10); ctx.fillStyle = C.surf2; for (let i = 1; i < 10; i++) ctx.fillRect((i / 5 - 1) * L - .5, -5, 1, 10);
      const box = (d, m, col, s) => { const x = s * d / .5 * (L - 14), q = 14 + m * 6; ctx.fillStyle = col; ctx.fillRect(x - 9, -5 - q, 18, q); }; box(d1, m1, C.acc, -1); box(d2, m2, C.pen, 1); ctx.restore();
      const fr = (d, m, col, s) => { const [x, y] = at(s * d / .5 * (L - 14), 5), len = 18 + m * 13; arrow(ctx, x, y, x, y + len, col, 3); txt(ctx, f2(m * 9.81) + " N", s < 0 ? Math.min(x + 20, cx - 24) : Math.max(x - 20, cx + 24), y + len + 18, col, s < 0 ? "right" : "left", true); }; fr(d1, m1, C.acc, -1); fr(d2, m2, C.pen, 1);
      dot(ctx, cx, cy, 4, C.ink, C.surf2);
    }, [m1, d1, m2, d2]);
    return html`<${SimFrame} title="Principle of moments" h=${290} hm=${280} canvasRef=${r} legend=${[["--accent", "turns it anticlockwise"], ["--pen", "turns it clockwise"]]} note=${bal ? "Balanced: the clockwise moment equals the anticlockwise moment about the pivot." : `The ${net > 0 ? "clockwise" : "anticlockwise"} moment is bigger, so the beam turns ${net > 0 ? "clockwise" : "anticlockwise"}.`}
      controls=${html`<${Slider} id="sm-m1" label="Left mass (kg)" min=${.5} max=${5} step=${.5} value=${m1} set=${setM1} fmt=${x => x.toFixed(1)} /><${Slider} id="sm-d1" label="Left distance from pivot (m)" min=${.05} max=${.5} step=${.05} value=${d1} set=${setD1} fmt=${x => x.toFixed(2)} /><${Slider} id="sm-m2" label="Right mass (kg)" min=${.5} max=${5} step=${.5} value=${m2} set=${setM2} fmt=${x => x.toFixed(1)} /><${Slider} id="sm-d2" label="Right distance from pivot (m)" min=${.05} max=${.5} step=${.05} value=${d2} set=${setD2} fmt=${x => x.toFixed(2)} />`}
      readouts=${[["Anticlockwise moment", f2(ac) + " N m"], ["Clockwise moment", f2(cw) + " N m"], ["Resultant moment", bal ? "0 N m" : f2(Math.abs(net)) + " N m " + (net > 0 ? "clockwise" : "anticlockwise")]]} />`;
  },
  upthrust() {
    const [ro, setRo] = useState(600), [rf, setRf] = useState(1000);
    const frac = Math.min(1, ro / rf), V = .001, W = ro * V * 9.81, U = rf * V * frac * 9.81, sinks = ro > rf;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      ctx._bg = null; const wl = h * .38, s = 90, x = w / 2 - s / 2, y = sinks ? wl + 34 : wl - s * (1 - frac), k = 78 / 9.81, cy = y + s / 2;
      ctx.fillStyle = C.ink3; ctx.fillRect(x, y, s, s); faded(ctx, .2, () => { ctx.fillStyle = C.acc; ctx.fillRect(0, wl, w, h - wl); }); plotLine(ctx, [[0, wl], [w, wl]], C.acc, 2);
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 2; ctx.strokeRect(x, y, s, s); const lw = Math.max(8, W * k * .85), lu = Math.max(8, U * k * .85);
      arrow(ctx, w / 2 - 14, cy, w / 2 - 14, cy + lw, C.pen, 3.5); arrow(ctx, w / 2 + 14, cy, w / 2 + 14, cy - lu, C.ok, 3.5);
      txt(ctx, `weight ${f2(W)} N`, x - 10, cy + 5, C.pen, "right", true); txt(ctx, `upthrust ${f2(U)} N`, x + s + 10, cy + 5, C.ok, "left", true);
    }, [ro, rf]);
    return html`<${SimFrame} title="Floating and upthrust (1 litre block)" h=${350} canvasRef=${r} legend=${[["--pen", "weight"], ["--ok", "upthrust"], ["--accent", "fluid", "area"]]} note=${sinks ? "It sinks: even when it is fully under, the upthrust is less than the weight." : `It floats with ${Math.round(frac * 100)}% of its volume under the surface. The upthrust equals the weight.`}
      controls=${html`<${Slider} id="su-o" label="Block density (kg m⁻³)" min=${100} max=${2000} step=${50} value=${ro} set=${setRo} /><${Slider} id="su-f" label="Fluid density (kg m⁻³)" min=${700} max=${1500} step=${50} value=${rf} set=${setRf} />`}
      readouts=${[["Weight of block", f2(W) + " N"], ["Upthrust = weight of fluid displaced", f2(U) + " N"], ["Volume under the surface", sinks ? "100% (sinks)" : f2(frac * 100) + "% = ρ of block ÷ ρ of fluid"]]} />`;
  },
  spring() {
    const [k, setK] = useState(40), [x, setX] = useState(.12);
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const sw = w < SIM_NARROW ? 62 : 120, cx = sw / 2 + 4, y1 = 60 + x / .2 * (h - 150);
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 22, 14); ctx.lineTo(cx + 22, 14); ctx.stroke(); spring(ctx, cx, 14, y1, C.ink2, 10); arrow(ctx, cx, y1, cx, y1 + 16 + k * x * 2.6, C.pen, 3); dot(ctx, cx, y1, 4, C.ink);
      plotLine(ctx, [[cx + 14, 60], [cx + 26, 60]], C.ink3, 1.5); plotLine(ctx, [[cx + 14, y1], [cx + 26, y1]], C.ink3, 1.5); if (y1 - 60 > 26) { arrow(ctx, cx + 20, (y1 + 60) / 2, cx + 20, y1, C.acc, 1.5); arrow(ctx, cx + 20, (y1 + 60) / 2, cx + 20, 60, C.acc, 1.5); }
      const G = graph(ctx, C, { x: sw, y: 4, w: w - sw, h: h - 4, xr: [0, .2], yr: [0, 20], xl: "extension x / m", yl: "force F / N" });
      G.area([[0, 0], [x, k * x], [x, 0]], C.acc); G.line([[0, 0], [.2, k * .2]], C.acc, 2.5); G.line([[x, 0], [x, k * x], [0, k * x]], C.pen, 1.5, [4, 4]); G.dot(x, k * x, C.pen);
    }, [k, x]);
    return html`<${SimFrame} title="Force–extension and elastic energy" h=${320} canvasRef=${r} legend=${[["--accent", "area = energy stored = ½Fx", "area"], ["--pen", "force on the spring"]]} note=${`The gradient of the line is the force constant, ${k} N m⁻¹. Double the extension and the force doubles, but the energy stored goes up 4 times.`}
      controls=${html`<${Slider} id="ss-k" label="Force constant k (N m⁻¹)" min=${10} max=${100} step=${5} value=${k} set=${setK} /><${Slider} id="ss-x" label="Extension x (m)" min=${.01} max=${.2} step=${.01} value=${x} set=${setX} fmt=${v => v.toFixed(2)} />`}
      readouts=${[["F = kx", f2(k * x) + " N"], ["E = ½kx²", f2(.5 * k * x * x) + " J"], ["At twice the extension", f2(2 * k * x) + " N and " + f2(2 * k * x * x) + " J"]]} />`;
  },
  stressstrain() {
    const [mat, setMat] = useState("steel");
    const curves = { steel: { n: "Steel", E: "200 GPa", line: [.1, 250], pts: [[.15, 318], [.45, 342], [.85, 355], [1.1, 312]], end: [1.1, 312], uts: [.85, 355], b: "ductile", note: "Straight at first (Hooke's law), then a large plastic extension. After the ultimate tensile strength it gets thinner at one place and breaks." }, glass: { n: "Glass", E: "70 GPa", line: [.08, 70], pts: [], end: [.08, 70], b: "brittle", note: "Straight line all the way to where it breaks. There is no plastic region." }, rubber: { n: "Rubber", E: "about 0.01 GPa (changes)", line: null, pts: [[0, 0], [.15, 14], [.4, 26], [.7, 42], [.95, 80], [1.1, 135]], end: [1.1, 135], b: "polymeric", note: "Curved from the start, with very large strains. It returns to its original length when you unload it." } };
    const c = curves[mat], path = o => { // smooth curve through the points that never overshoots them
      const p = o.line ? [o.line, ...o.pts] : o.pts, d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0])), m = p.map((_, i) => i === 0 ? (o.line ? o.line[1] / o.line[0] : d[0]) : i === p.length - 1 ? d[i - 1] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])), out = [[0, 0]];
      d.forEach((_, i) => { const [a, b] = [p[i], p[i + 1]], hh = b[0] - a[0]; for (let j = 0; j < 16; j++) { const t = j / 16; out.push([a[0] + hh * t, (1 + 2 * t) * (1 - t) ** 2 * a[1] + t * (1 - t) ** 2 * hh * m[i] + t * t * (3 - 2 * t) * b[1] + t * t * (t - 1) * hh * m[i + 1]]); } }); out.push(p[p.length - 1]); return out; };
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const G = graph(ctx, C, { x: 0, y: 4, w, h: h - 4, ml: 24, xr: [0, 1.2], yr: [0, 400], xt: [0], yt: [0], xl: "strain", yl: "stress" });
      Object.entries(curves).forEach(([k, o]) => { if (k !== mat) faded(ctx, .55, () => G.line(path(o), C.ink2, 2)); }); if (mat === "steel") G.area([[0, 0], c.line, [c.line[0], 0]], C.acc); G.line(path(c), C.acc, 3);
      const m = (p, s, col, dx, dy) => { if (p) { G.dot(...p, col); txt(ctx, s, G.X(p[0]) + dx, G.Y(p[1]) + dy, col, dx < 0 ? "right" : "left"); } };
      if (mat === "steel") { m(c.line, "limit of proportionality", C.ink, 12, 16); m(c.uts, "ultimate tensile strength", C.pen, w < SIM_NARROW ? -10 : 0, -14); m(c.end, "breaks", C.ink, -8, 24); } else m(c.end, "breaks", C.ink, mat === "glass" ? 12 : -12, 0);
    }, [mat]);
    return html`<${SimFrame} title="Stress–strain curves" h=${330} canvasRef=${r} legend=${[["--accent", c.n + " (" + c.b + ")"], ["--ink-2", "the other two materials", "faint"]]} note=${c.note + " The gradient of the straight part is the Young modulus. The strain axis is not to scale between materials."}
      controls=${html`<${SimSeg} label="Material" value=${mat} set=${setMat} opts=${[["steel", "Steel (ductile)"], ["glass", "Glass (brittle)"], ["rubber", "Rubber (polymeric)"]]} />`}
      readouts=${[["Typical Young modulus", c.E], ["Type", c.b], ["Plastic deformation", mat === "steel" ? "yes, a lot" : mat === "glass" ? "none before it breaks" : "little or none"]]} />`;
  },
  collision() {
    const [m1, setM1] = useState(2), [u1, setU1] = useState(4), [m2, setM2] = useState(1), [u2, setU2] = useState(-2), [e, setE] = useState(1);
    const meet = u1 > u2, v1 = meet ? (m1 * u1 + m2 * u2 + m2 * e * (u2 - u1)) / (m1 + m2) : u1, v2 = meet ? (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / (m1 + m2) : u2;
    const p0 = m1 * u1 + m2 * u2, p1 = m1 * v1 + m2 * v2, k0 = .5 * m1 * u1 * u1 + .5 * m2 * u2 * u2, k1 = .5 * m1 * v1 * v1 + .5 * m2 * v2 * v2, ps = m1 * 6 + m2 * 6, lost = k0 - k1;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const cx = w / 2, off = Math.min(150, w / 4 + 4), sv = (off - 14) / 9.5;
      const row = (y, a, b, lab, stick) => { const wa = 34 + m1 * 9, wb = 34 + m2 * 9, ha = 26 + m1 * 4, hb = 26 + m2 * 4, xa = stick ? cx - wa / 2 - 1 : cx - off, xb = stick ? cx + wb / 2 + 1 : cx + off;
        txt(ctx, lab, 14, y - 62, C.ink, "left", true); plotLine(ctx, [[14, y], [w - 14, y]], C.ink3, 1.5); ctx.fillStyle = C.acc; ctx.fillRect(xa - wa / 2, y - ha, wa, ha); ctx.fillStyle = C.pen; ctx.fillRect(xb - wb / 2, y - hb, wb, hb);
        ctx.fillStyle = C.surf; ctx.font = ctx.font.replace("500", "700"); ctx.textAlign = "center"; ctx.fillText("A", xa, y - ha / 2 + 5); ctx.fillText("B", xb, y - hb / 2 + 5); ctx.textAlign = "left"; ctx.font = ctx.font.replace("700", "500");
        if (stick) { if (Math.abs(a) > .005) arrow(ctx, cx - a * sv / 2, y + 16, cx + a * sv / 2, y + 16, C.ink, 3); txt(ctx, f2(a, 2, 6) + " m s⁻¹ together", cx, y + 40, C.ink, "center"); }
        else [[xa, a, C.acc], [xb, b, C.pen]].forEach(([x, v, col]) => { if (Math.abs(v) > .005) arrow(ctx, x - v * sv / 2, y + 16, x + v * sv / 2, y + 16, col, 3); txt(ctx, f2(v, 2, 6) + " m s⁻¹", x, y + 40, C.ink, "center"); }); };
      row(h * .33, u1, u2, "Before"); row(h * .82, v1, v2, meet ? "After" : "No collision", meet && e === 0);
    }, [m1, u1, m2, u2, e]);
    return html`<${SimFrame} title="1D collision: momentum and kinetic energy" h=${320} canvasRef=${r} legend=${[["--accent", "trolley A"], ["--pen", "trolley B"]]} note=${"Right is positive. " + (!meet ? "A is on the left and is not moving right faster than B, so they never meet. Change the velocities." : e === 1 ? "Perfectly elastic: momentum and kinetic energy are both conserved." : (e === 0 ? "They stick together. " : "") + "Inelastic: momentum is conserved, but some kinetic energy is transferred to other forms.")}
      controls=${html`<${Slider} id="sc-m1" label="Mass of A (kg)" min=${.5} max=${5} step=${.5} value=${m1} set=${setM1} fmt=${x => x.toFixed(1)} /><${Slider} id="sc-u1" label="Velocity of A (m s⁻¹)" min=${-6} max=${6} step=${.5} value=${u1} set=${setU1} fmt=${x => x.toFixed(1).replace("-", "−")} /><${Slider} id="sc-m2" label="Mass of B (kg)" min=${.5} max=${5} step=${.5} value=${m2} set=${setM2} fmt=${x => x.toFixed(1)} /><${Slider} id="sc-u2" label="Velocity of B (m s⁻¹)" min=${-6} max=${6} step=${.5} value=${u2} set=${setU2} fmt=${x => x.toFixed(1).replace("-", "−")} /><${Slider} id="sc-e" label="Bounciness (0 = stick, 1 = elastic)" min=${0} max=${1} step=${.1} value=${e} set=${setE} fmt=${x => x.toFixed(1)} />`}
      readouts=${[["Momentum before", f2(p0, 2, ps) + " kg m s⁻¹"], ["Momentum after", f2(p1, 2, ps) + " kg m s⁻¹"], ["Kinetic energy before", f2(k0, 2) + " J"], ["Kinetic energy after", f2(k1, 2, k0) + " J"], ["Kinetic energy lost", f2(lost, 2, k0) + " J"]]} />`;
  },
  uncertainty() {
    const [eb, setEb] = useState(.6), xs = [1, 2, 3, 4, 5, 6], ys = xs.map((x, i) => 2 * x + 1 + [0.3, -0.4, 0.2, -0.1, 0.35, -0.25][i]);
    const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n, m = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0), c = my - m * mx;
    // every line through one bar end and another bar end that also passes through all the other bars
    const lines = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (const s of [1, -1]) { const g = (ys[j] + s * eb - ys[i] + s * eb) / (xs[j] - xs[i]), k = ys[i] - s * eb - g * xs[i]; if (xs.every((x, q) => Math.abs(g * x + k - ys[q]) <= eb + 1e-9)) lines.push([g, k]); }
    lines.sort((a, b) => a[0] - b[0]); const lo = lines[0], hi = lines[lines.length - 1], worst = hi[0] - m >= m - lo[0] ? hi : lo, un = Math.abs(worst[0] - m);
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const G = graph(ctx, C, { x: 0, y: 4, w, h: h - 4, xr: [0, 7], yr: [0, 16], xl: "x", yl: "y", xt: [0, 1, 2, 3, 4, 5, 6, 7], yt: [0, 4, 8, 12, 16] }), L = ([g, k], col, lw, d) => G.line([[.4, g * .4 + k], [6.6, g * 6.6 + k]], col, lw, d);
      L(lo, C.ok, 2, [7, 4]); L(hi, C.pen, 2, [7, 4]); L([m, c], C.acc, 2.5);
      xs.forEach((x, i) => { const px = G.X(x), a = G.Y(ys[i] - eb), b = G.Y(ys[i] + eb); plotLine(ctx, [[px, a], [px, b]], C.ink, 2); plotLine(ctx, [[px - 5, a], [px + 5, a]], C.ink, 2); plotLine(ctx, [[px - 5, b], [px + 5, b]], C.ink, 2); dot(ctx, px, G.Y(ys[i]), 3.5, C.ink); });
    }, [eb]);
    return html`<${SimFrame} title="Best and worst lines" h=${380} hm=${360} canvasRef=${r} legend=${[["--accent", "best fit"], ["--pen", "steepest acceptable line", "dash"], ["--ok", "shallowest acceptable line", "dash"]]} note="Both dashed lines pass through every error bar. In the exam you draw the best line and one worst acceptable line, then the uncertainty in the gradient is the difference between the two gradients."
      controls=${html`<${Slider} id="su-eb" label="Size of the error bars" min=${.5} max=${1.5} step=${.1} value=${eb} set=${setEb} fmt=${x => "±" + x.toFixed(1)} />`}
      readouts=${[["Best gradient", f2(m)], ["Steepest", f2(hi[0])], ["Shallowest", f2(lo[0])], [`Uncertainty |best − ${worst === hi ? "steepest" : "shallowest"}|`, "±" + f2(un)], ["Percentage uncertainty", f2(un / m * 100) + "%"]]} />`;
  },
  drift() {
    const [I, setI] = useState(2), [d, setD] = useState(.5), adv = usePhase();
    const A = Math.PI * (d * 1e-3) ** 2 / 4, v = I / (8.5e28 * A * 1.6e-19);
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const th = 18 + d * 58, y = h / 2 + 8, p = adv(t, 60 * Math.sqrt(v / 7.5e-4)), W = w - 40;
      ctx.fillStyle = C.surf; ctx.fillRect(20, y - th / 2, W, th); ctx.strokeStyle = C.ink3; ctx.lineWidth = 2; ctx.strokeRect(20, y - th / 2, W, th);
      ctx.save(); ctx.beginPath(); ctx.rect(20, y - th / 2, W, th); ctx.clip(); const n = Math.round(th * W / 900); for (let i = 0; i < n; i++) { const u = (i * .618034) % 1, z = (i * .7548777) % 1; dot(ctx, 20 + W - ((u * W + p) % W), y - th / 2 + 6 + z * (th - 12), 3.2, C.acc); } ctx.restore();
      arrow(ctx, 24, 28, 74, 28, C.pen, 3); txt(ctx, "conventional current", 82, 32.5, C.pen); arrow(ctx, w - 24, h - 20, w - 74, h - 20, C.acc, 3); txt(ctx, "electrons", w - 82, h - 15.5, C.acc, "right");
    }, [I, d], true);
    return html`<${SimFrame} title="Mean drift velocity in copper" canvasRef=${r} h=${210} note="n = 8.5 × 10²⁸ free electrons per m³. The dots are speeded up a lot and are not to scale: real drift is very slow, so check the reading in mm s⁻¹. Halve the diameter and the area is 4 times smaller, so v is 4 times bigger."
      controls=${html`<${Slider} id="sd-i" label="Current I (A)" min=${.5} max=${5} step=${.5} value=${I} set=${setI} fmt=${x => x.toFixed(1)} /><${Slider} id="sd-d" label="Wire diameter (mm)" min=${.2} max=${1.5} step=${.1} value=${d} set=${setD} fmt=${x => x.toFixed(1)} />`}
      readouts=${[["Area A = πd² / 4", f2(A) + " m²"], ["v = I / (nAe)", f2(v) + " m s⁻¹"], ["The same speed in mm s⁻¹", f2(v * 1000) + " mm s⁻¹"]]} />`;
  },
  iv() {
    const [comp, setComp] = useState("resistor"), [V, setV] = useState(3);
    const Ifn = { resistor: v => v / 10, lamp: v => v / (4 + 1.4 * Math.abs(v)), diode: v => v > .6 ? .35 * (v - .6) ** 1.5 : 0, thermistor: v => v / 16 * (1 + Math.abs(v) * .12) }[comp], i = Ifn(V), off = Math.abs(i) > .8;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const G = graph(ctx, C, { x: 0, y: 4, w, h: h - 4, xr: [-6, 6], yr: [-.8, .8], xl: "p.d. V / V", yl: "current I / A", yt: [-.8, -.4, 0, .4, .8], xt: w < SIM_NARROW ? [-6, -4, -2, 0, 2, 4, 6] : null });
      if (!off && Math.abs(i) > 1e-6) G.line([[0, 0], [V, i]], C.ink3, 1.5, [4, 4]); G.fn(Ifn, C.acc, 2.5, null, 600); if (!off) G.dot(V, i, C.pen, 6);
    }, [comp, V]);
    return html`<${SimFrame} title="I–V characteristics" h=${340} hm=${320} canvasRef=${r} legend=${[["--accent", "characteristic"], ["--pen", "your p.d.", "dot"], ...(off || Math.abs(i) < 1e-6 ? [] : [["--ink-3", "line from the origin: steeper means a smaller R", "dash"]])]}
      note=${{ resistor: "Constant resistance at constant temperature, so I is proportional to V: a straight line through the origin.", lamp: "A bigger current heats the filament. The ions vibrate more, the resistance rises and the curve gets less steep.", diode: "It hardly conducts until about 0.6 V in the forward direction. In reverse, the resistance is very large. An LED needs a bigger p.d. to start.", thermistor: "A bigger current heats it. More charge carriers are freed, the resistance falls and the curve gets steeper." }[comp] + (off ? " This current is off the scale: a real diode needs a series resistor to protect it." : "")}
      controls=${html`<${SimSeg} label="Component" value=${comp} set=${setComp} opts=${[["resistor", "Fixed resistor"], ["lamp", "Filament lamp"], ["diode", "Diode"], ["thermistor", "NTC thermistor"]]} /><${Slider} id="si-v" label="P.d. V (V)" min=${-6} max=${6} step=${.1} value=${V} set=${setV} fmt=${x => x.toFixed(1).replace("-", "−")} />`}
      readouts=${[["Current I", off ? "off the scale" : f2(i) + " A"], ["Resistance R = V / I", Math.abs(i) > 1e-6 ? (off ? "very small" : f2(V / i) + " Ω") : comp === "diode" ? "very large" : f2({ resistor: 10, lamp: 4, thermistor: 16 }[comp]) + " Ω (cold)"], ["Is it ohmic?", comp === "resistor" ? "yes" : "no"]]} />`;
  },
  internal() {
    const [E, setE] = useState(6), [r0, setR0] = useState(1), [R, setR] = useState(5), I = E / (R + r0), V = E - I * r0;
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const G = graph(ctx, C, { x: 0, y: 4, w, h: h - 4, xr: [0, niceMax(E / r0)], yr: [0, niceMax(E * 1.02)], xl: "current I / A", yl: "terminal p.d. V / V" });
      G.line([[0, E], [niceMax(E / r0), E]], C.ink3, 1.5, [5, 4]); G.line([[0, E], [E / r0, 0]], C.acc, 2.5);
      G.line([[I, 0], [I, V]], C.ok, 3); G.line([[I, V], [I, E]], C.pen, 3); G.dot(I, V, C.ink, 6);
    }, [E, r0, R]);
    return html`<${SimFrame} title="E.m.f. and internal resistance" h=${320} canvasRef=${ref} legend=${[["--accent", "V = ε − Ir"], ["--ok", "terminal p.d."], ["--pen", "lost volts Ir"], ["--ink-3", "e.m.f.", "dash"]]} note=${`The intercept on the V axis is the e.m.f. (${f2(E)} V) and the gradient is −r (${f2(-r0)} Ω). Lower the load resistance and the current rises, so more volts are lost inside the cell.`}
      controls=${html`<${Slider} id="sir-e" label="E.m.f. ε (V)" min=${1.5} max=${12} step=${.5} value=${E} set=${setE} fmt=${x => x.toFixed(1)} /><${Slider} id="sir-r" label="Internal resistance r (Ω)" min=${.1} max=${5} step=${.1} value=${r0} set=${setR0} fmt=${x => x.toFixed(1)} /><${Slider} id="sir-R" label="Load resistance R (Ω)" min=${.5} max=${30} step=${.5} value=${R} set=${setR} fmt=${x => x.toFixed(1)} />`}
      readouts=${[["I = ε / (R + r)", f2(I) + " A"], ["Terminal p.d. V = ε − Ir", f2(V) + " V"], ["Lost volts Ir", f2(I * r0) + " V"], ["Power in the load VI", f2(V * I) + " W"]]} />`;
  },
  divider() {
    const [sensor, setSensor] = useState("ldr"), [lvl, setLvl] = useState(50), [R1, setR1] = useState(10), [across, setAcross] = useState("fixed");
    const Rs = sensor === "ldr" ? 100 * Math.pow(.01, lvl / 100) : 50 * Math.exp(-lvl / 25), Vin = 6, Vs = Vin * Rs / (Rs + R1), Vf = Vin - Vs, Vout = across === "fixed" ? Vf : Vs, nm = sensor === "ldr" ? "LDR" : "thermistor";
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const cx = w * .5, xl = cx - Math.min(150, w * .34), xo = cx + Math.min(150, w * .34), top = 26, bot = h - 26, mid = h / 2, wire = p => plotLine(ctx, p, C.ink2, 2);
      wire([[cx, top], [xl, top], [xl, bot], [cx, bot]]); wire([[cx, top], [cx, bot]]); const a = across === "sensor" ? top : mid, b = across === "sensor" ? mid : bot; wire([[cx, a], [xo, a]]); wire([[cx, b], [xo, b]]); [[cx, mid], [cx, a === top ? top : bot]].forEach(p => dot(ctx, ...p, 4, C.ink2)); dot(ctx, xo, a, 4.5, C.surf2, C.ink2); dot(ctx, xo, b, 4.5, C.surf2, C.ink2);
      ctx.fillStyle = C.surf2; ctx.fillRect(xl - 14, mid - 5, 28, 10); wire([[xl - 16, mid - 5], [xl + 16, mid - 5]]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.moveTo(xl - 8, mid + 5); ctx.lineTo(xl + 8, mid + 5); ctx.stroke(); txt(ctx, "6 V", xl + 24, mid + 5, C.ink, "left", true);
      const bh = mid - top - 34, part = (y, share, col) => { ctx.fillStyle = C.surf2; ctx.fillRect(cx - 14, y, 28, bh); faded(ctx, .35, () => { ctx.fillStyle = col; ctx.fillRect(cx - 14, y + bh * (1 - share), 28, bh * share); }); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(cx - 14, y, 28, bh); };
      part(top + 17, Vs / Vin, C.acc); part(mid + 17, Vf / Vin, C.pen); const ys = top + 17 + bh / 2, yf = mid + 17 + bh / 2;
      if (sensor === "ldr") { arrow(ctx, cx - 44, ys - 30, cx - 20, ys - 12, C.ink2, 1.5); arrow(ctx, cx - 44, ys - 14, cx - 20, ys + 4, C.ink2, 1.5); } else plotLine(ctx, [[cx - 34, ys + 26], [cx - 22, ys + 26], [cx + 22, ys - 26]], C.ink2, 2);
      txt(ctx, nm, cx + 24, ys - 4, C.ink); txt(ctx, f2(Vs) + " V", cx + 24, ys + 14, C.acc, "left", true); txt(ctx, "fixed", cx + 24, yf - 4, C.ink); txt(ctx, f2(Vf) + " V", cx + 24, yf + 14, C.pen, "left", true); const vm = (a + b) / 2; arrow(ctx, xo, vm - 14, xo, a + 9, C.ink2, 1.5); arrow(ctx, xo, vm + 12, xo, b - 9, C.ink2, 1.5); txt(ctx, "Vout", xo, vm + 4.5, C.ink, "center", true);
    }, [sensor, lvl, R1, across]);
    return html`<${SimFrame} title="Potential divider with a sensor (6 V supply)" h=${330} canvasRef=${ref} legend=${[["--accent", "share of the p.d. across the sensor", "area"], ["--pen", "share across the fixed resistor", "area"]]}
      note=${(sensor === "ldr" ? "More light → LDR resistance falls → smaller share of the p.d. across the LDR → " : "Hotter → thermistor resistance falls → smaller share of the p.d. across the thermistor → ") + (across === "fixed" ? "bigger share across the fixed resistor, so Vout rises." : "Vout falls.")}
      controls=${html`<${SimSeg} label="Sensor" value=${sensor} set=${setSensor} opts=${[["ldr", "LDR"], ["th", "NTC thermistor"]]} /><${SimSeg} label="Output" value=${across} set=${setAcross} opts=${[["fixed", "Output across fixed resistor"], ["sensor", "Output across sensor"]]} /><${Slider} id="sdv-l" label=${sensor === "ldr" ? "Light intensity" : "Temperature"} min=${0} max=${100} step=${1} value=${lvl} set=${setLvl} fmt=${x => sensor === "ldr" ? x + "%" : x + " °C"} /><${Slider} id="sdv-r" label="Fixed resistor (kΩ)" min=${1} max=${50} step=${1} value=${R1} set=${setR1} />`}
      readouts=${[["Sensor resistance", f2(Rs) + " kΩ"], ["Current", f2(Vin / (Rs + R1)) + " mA"], ["Vout", f2(Vout) + " V"], ["p.d.s add to", "6.00 V"]]} />`;
  },
  circuit2() {
    const [e1, setE1] = useState(9), [e2, setE2] = useState(8), [R1, setR1] = useState(4), [R2, setR2] = useState(6), [R3, setR3] = useState(10), [loop, setLoop] = useState(1), adv1 = usePhase(), adv2 = usePhase(), adv3 = usePhase();
    const VJ = (e1 / R1 + e2 / R2) / (1 / R1 + 1 / R2 + 1 / R3), I1 = (e1 - VJ) / R1, I2 = (e2 - VJ) / R2, I3 = VJ / R3;
    const r3 = x => Math.round(x * 1000) / 1000, a1 = r3(I1), a2 = r3(I2), a3 = r3(a1 + a2), fix3 = x => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(3).replace("-", "−"), amps = x => fix3(x) + " A", vo = x => f2(Math.abs(x), 2);
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const L = Math.max(24, w / 2 - 270), Rr = w - L, M = w / 2, top = 58, bot = h - 34, H = bot - top, narrow = w < SIM_NARROW;
      const hi = loop === 1 ? [[M, bot], [L, bot], [L, top], [M, top]] : loop === 2 ? [[M, bot], [Rr, bot], [Rr, top], [M, top]] : [[L, bot], [L, top], [Rr, top], [Rr, bot]];
      faded(ctx, .16, () => { ctx.strokeStyle = C.acc; ctx.lineWidth = 16; ctx.beginPath(); hi.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.stroke(); });
      plotLine(ctx, [[M, bot], [L, bot], [L, top], [Rr, top], [Rr, bot], [M, bot], [M, top]], C.ink2, 2);
      const run = (p, I, adv) => { const seg = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), len = seg.reduce((a, b) => a + b), rate = Math.sign(I) * Math.min(150, Math.abs(I) * 45), ph = adv(t, rate), n = Math.floor(len / 26), gap = len / n; for (let i = 0; i < n; i++) { let s = (((i * gap + ph) % len) + len) % len, k = 0; while (k < seg.length - 1 && s > seg[k]) s -= seg[k++]; const f = s / seg[k]; dot(ctx, p[k][0] + (p[k + 1][0] - p[k][0]) * f, p[k][1] + (p[k + 1][1] - p[k][1]) * f, 3, C.pen); } };
      run([[M, bot], [L, bot], [L, top], [M, top]], a1, adv1); run([[M, bot], [Rr, bot], [Rr, top], [M, top]], a2, adv2); run([[M, top], [M, bot]], a3, adv3);
      const res = (x, y, vert, s, lx, ly, al) => { const a = vert ? 18 : 46, b = vert ? 46 : 18; ctx.fillStyle = C.surf2; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(x - a / 2, y - b / 2, a, b); ctx.fill(); ctx.stroke(); txt(ctx, s, lx, ly, C.ink, al); };
      const cell = (x, s, al) => { const y = top + H * .72; ctx.fillStyle = C.surf2; ctx.fillRect(x - 12, y - 4, 24, 8); plotLine(ctx, [[x - 16, y - 4], [x + 16, y - 4]], C.ink, 2); plotLine(ctx, [[x - 8, y + 4], [x + 8, y + 4]], C.ink, 5); txt(ctx, "+", x + (al === "left" ? 13 : -13), y - 10, C.ink2, al === "left" ? "left" : "right"); txt(ctx, s, x + (al === "left" ? 22 : -22), y + 6, C.ink, al, true); };
      const amm = (x, y, s) => { ctx.fillStyle = C.surf2; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); ctx.stroke(); txt(ctx, s, x, y + 5, C.ink, "center", true); };
      const d = M - L, x1 = L + d * .32, x2 = Rr - d * .32, am1 = M - d * .3, am2 = M + d * .3; res(x1, top, false, `R₁ ${R1} Ω`, x1, top + 28, "center"); res(x2, top, false, `R₂ ${R2} Ω`, x2, top + 28, "center"); res(M, top + H * .4, true, `R₃ ${R3} Ω`, M + 18, top + H * .4 + 5, "left");
      amm(am1, top, "A₁"); amm(am2, top, "A₂"); amm(M, top + H * .76, "A₃"); cell(L, `ε₁ ${e1.toFixed(1)} V`, "left"); cell(Rr, `ε₂ ${e2.toFixed(1)} V`, "right"); dot(ctx, M, top, 5, C.ink); dot(ctx, M, bot, 5, C.ink);
      const flow = (x, y, I, dx, dy) => { if (Math.abs(I) > 5e-4) { const s = Math.sign(I) * 13; arrow(ctx, x - dx * s, y - dy * s, x + dx * s, y + dy * s, C.pen, 3); } };
      flow(am1, top - 24, a1, 1, 0); flow(am2, top - 24, a2, -1, 0); flow(M - 24, top + H * .76, a3, 0, 1); txt(ctx, amps(Math.abs(a1)), am1, top - 36, C.pen, "center", true); txt(ctx, amps(Math.abs(a2)), am2, top - 36, C.pen, "center", true); txt(ctx, amps(a3), M - 34, top + H * .76 + (narrow ? -26 : 5), C.pen, "right", true);
    }, [e1, e2, R1, R2, R3, loop], true);
    // the last term is worked out from the others so the rounded numbers on screen always add up
    const r2 = x => Math.round(x * 100) / 100, t1 = r2(I1 * R1), t2 = r2(I2 * R2), t3a = r2(e1 - t1), t3b = r2(e2 - t2), sg = (x, minus) => (x < 0) === minus ? "+ " + vo(x) : "− " + vo(x);
    const sums = { 1: [`ε₁ − I₁R₁ − I₃R₃ = ${vo(e1)} ${sg(t1, true)} ${sg(t3a, true)} = 0`], 2: [`ε₂ − I₂R₂ − I₃R₃ = ${vo(e2)} ${sg(t2, true)} ${sg(t3b, true)} = 0`], 3: [`ε₁ − I₁R₁ + I₂R₂ − ε₂ = ${vo(e1)} ${sg(t1, true)} ${sg(r2(e2 - e1 + t1), false)} − ${vo(e2)} = 0`] }[loop][0];
    const into = [["I₁", a1, "left"], ["I₂", a2, "right"]], back = into.filter(x => x[1] < -5e-4), box = { background: "var(--accent-soft)", borderRadius: "8px", padding: "9px 12px", fontSize: "14px", lineHeight: 1.5, color: "var(--ink)", display: "block" };
    return html`<${SimFrame} title="Two loops, two sources: Kirchhoff's laws" h=${330} hm=${320} canvasRef=${ref} legend=${[["--pen", "conventional current: arrows show the real direction"], ["--accent", "the loop you are adding up", "faint"]]}
      note=${html`<span style=${box}><b>First law, at the top junction:</b> I₁ + I₂ = ${fix3(a1)} ${a2 < 0 ? "−" : "+"} ${fix3(Math.abs(a2))} = ${fix3(a3)} A = I₃</span><span style=${{ ...box, marginTop: "6px" }}><b>Second law, ${{ 1: "left loop", 2: "right loop", 3: "outer loop" }[loop]}:</b> ${sums} (in volts)</span>
        ${back.length ? html`<span style=${{ display: "block", marginTop: "8px" }}>${back[0][0]} is negative, so the real current goes the other way: the other source pushes current backwards through the ${back[0][2]} source.</span>` : null}`}
      controls=${html`<${SimSeg} label="Loop" value=${loop} set=${setLoop} opts=${[[1, "Left loop"], [2, "Right loop"], [3, "Outer loop"]]} /><${Slider} id="k-e1" label="Source ε₁ (V)" min=${1} max=${12} step=${.5} value=${e1} set=${setE1} fmt=${x => x.toFixed(1)} /><${Slider} id="k-e2" label="Source ε₂ (V)" min=${1} max=${12} step=${.5} value=${e2} set=${setE2} fmt=${x => x.toFixed(1)} /><${Slider} id="k-r1" label="R₁ (Ω)" min=${1} max=${20} step=${1} value=${R1} set=${setR1} /><${Slider} id="k-r2" label="R₂ (Ω)" min=${1} max=${20} step=${1} value=${R2} set=${setR2} /><${Slider} id="k-r3" label="R₃ (Ω), shared by both loops" min=${1} max=${50} step=${1} value=${R3} set=${setR3} />`}
      readouts=${[["I₁ (from ε₁ to the junction)", amps(a1)], ["I₂ (from ε₂ to the junction)", amps(a2)], ["I₃ (down through R₃)", amps(a3)], ["p.d. across R₃", f2(VJ) + " V"]]} />`;
  },
  wave() {
    const [kind, setKind] = useState("t"), [A, setA] = useState(1), [lam, setLam] = useState(2), [f, setF] = useState(.5), [dx, setDx] = useState(.5), adv = usePhase();
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const p = adv(t, 2 * Math.PI * f), y = x => A * Math.sin(2 * Math.PI * x / lam - p), top = kind === "l" ? 96 : 0, G = graph(ctx, C, { x: 0, y: 4 + top, w, h: h - 4 - top, ml: 44, xr: [0, 6], yr: [-2, 2], xl: "distance along the wave / m", yl: "displacement / cm" });
      G.fn(y, C.acc, 2.5, null, 600);
      if (kind === "l") { txt(ctx, "Air particles moving left and right", 6, 18, C.ink, "left", true); const amp = Math.min(.14 * lam, .3) * .5, X = x => G.X(x) + amp * y(x) / 6 * G.W; ctx.save(); ctx.beginPath(); ctx.rect(G.x0, 28, G.W, 66); ctx.clip(); const gap = Math.max(.06, 48 / G.W); for (let i = -4; i * gap <= 6.3; i++) for (let j = 0; j < 5; j++) { const x = (i + (j % 2) / 2) * gap; dot(ctx, X(x), 36 + j * 12, 1.8, C.ink2); } dot(ctx, X(1), 60, 6, C.ok, C.surf2); dot(ctx, X(1 + dx), 60, 6, C.pen, C.surf2); ctx.restore(); }
      G.dot(1, y(1), C.ok, 7); G.dot(1 + dx, y(1 + dx), C.pen, 6);
    }, [kind, A, lam, f, dx], true);
    let ph = (dx / lam * 360) % 360; if (ph > 359.99) ph = 0;
    return html`<${SimFrame} title=${kind === "t" ? "Progressive transverse wave" : "Progressive longitudinal wave"} h=${kind === "t" ? 310 : 400} hm=${kind === "t" ? 290 : 380} canvasRef=${ref} legend=${[["--ok", "particle at 1 m", "dot"], ["--pen", "second particle", "dot"]]} note=${kind === "t" ? "The dots only move up and down. The wave pattern, and the energy, moves to the right." : "The particles only move left and right about a fixed point. Where they bunch up is a compression, where they spread out is a rarefaction. On the graph, displacement to the right is positive. The movement is exaggerated."}
      controls=${html`<${SimSeg} label="Type of wave" value=${kind} set=${setKind} opts=${[["t", "Transverse"], ["l", "Longitudinal"]]} /><${Slider} id="sw-a" label="Amplitude (cm)" min=${.2} max=${2} step=${.1} value=${A} set=${setA} fmt=${x => x.toFixed(1)} /><${Slider} id="sw-l" label="Wavelength λ (m)" min=${.5} max=${4} step=${.1} value=${lam} set=${setLam} fmt=${x => x.toFixed(1)} /><${Slider} id="sw-f" label="Frequency f (Hz)" min=${.1} max=${1.5} step=${.1} value=${f} set=${setF} fmt=${x => x.toFixed(1)} /><${Slider} id="sw-d" label="Distance between the dots (m)" min=${0} max=${4} step=${.05} value=${dx} set=${setDx} fmt=${x => x.toFixed(2)} />`}
      readouts=${[["Wave speed v = fλ", f2(f * lam) + " m s⁻¹"], ["Period T = 1/f", f2(1 / f) + " s"], ["Phase difference = Δx/λ × 360°", ph.toFixed(0) + "° = " + f2(ph * Math.PI / 180, 2) + " rad"], ["Intensity (∝ A²), compared with 1.0 cm", "× " + f2(A * A)]]} />`;
  },
  refraction() {
    const [n1, setN1] = useState(1.5), [n2, setN2] = useState(1), [th, setTh] = useState(30);
    const s2 = n1 * Math.sin(th * Math.PI / 180) / n2, tir = s2 > 1, t2 = tir ? null : Math.asin(s2) * 180 / Math.PI, Cc = n1 > n2 ? Math.asin(n2 / n1) * 180 / Math.PI : null;
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const cx = w / 2, cy = h / 2, L = Math.min(w, h) / 2 - 14, _ = ctx._bg = null, a = th * Math.PI / 180, b = tir ? 0 : t2 * Math.PI / 180, mid = (x1, y1, x2, y2, col) => { arrow(ctx, x1, y1, x1 + (x2 - x1) * .56, y1 + (y2 - y1) * .56, col, 3); plotLine(ctx, [[x1, y1], [x2, y2]], col, 3); };
      [[0, n1], [cy, n2]].forEach(([y, n]) => faded(ctx, .04 + (n - 1) * .24, () => { ctx.fillStyle = C.acc; ctx.fillRect(0, y, w, cy); })); plotLine(ctx, [[0, cy], [w, cy]], C.ink2, 2); plotLine(ctx, [[cx, 10], [cx, h - 10]], C.ink2, 1.5, [6, 5]);
      mid(cx - L * Math.sin(a), cy - L * Math.cos(a), cx, cy, C.pen); if (th) faded(ctx, tir ? 1 : .35, () => mid(cx, cy, cx + L * Math.sin(a), cy - L * Math.cos(a), C.pen)); if (!tir) mid(cx, cy, cx + L * Math.sin(b), cy + L * Math.cos(b), C.acc);
      const arc = (r, s, e, deg, base, lab, col) => { ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r, s, e); ctx.stroke(); if (deg > 16) txt(ctx, lab, cx + (r + 16) * Math.cos(base), cy + (r + 16) * Math.sin(base) + 5, col, "center", true); }; if (th > 4) arc(40, -Math.PI / 2 - a, -Math.PI / 2, th, -Math.PI / 2 - a / 2, "θ₁", C.ink); if (!tir && t2 > 4) arc(40, Math.PI / 2 - b, Math.PI / 2, t2, Math.PI / 2 - b / 2, "θ₂", C.ink);
      txt(ctx, `n₁ = ${n1.toFixed(2)}`, 12, 22, C.ink, "left", true); txt(ctx, `n₂ = ${n2.toFixed(2)}`, 12, h - 12, C.ink, "left", true); txt(ctx, "normal", cx + 8, h - 14, C.ink2);
    }, [n1, n2, th]);
    return html`<${SimFrame} title="Refraction and total internal reflection" h=${340} hm=${320} canvasRef=${ref} legend=${[["--pen", "incident and reflected ray"], ...(tir ? [] : [["--accent", "refracted ray"]])]} note=${tir ? "Total internal reflection: the angle of incidence is bigger than the critical angle, so all the light reflects." : n1 === n2 ? "The refractive index is the same on both sides, so the ray does not bend." : n1 > n2 ? "The light speeds up as it crosses, so it bends away from the normal. A little light also reflects." : "The light slows down as it crosses, so it bends towards the normal. It can never be totally internally reflected in this direction."}
      controls=${html`<${Slider} id="sr-n1" label="n₁ (where the light starts)" min=${1} max=${2.4} step=${.05} value=${n1} set=${setN1} fmt=${x => x.toFixed(2)} /><${Slider} id="sr-n2" label="n₂ (where the light goes)" min=${1} max=${2.4} step=${.05} value=${n2} set=${setN2} fmt=${x => x.toFixed(2)} /><${Slider} id="sr-t" label="Angle of incidence θ₁ (°)" min=${0} max=${89} step=${1} value=${th} set=${setTh} />`}
      readouts=${[["n₁ sin θ₁ = n₂ sin θ₂", tir ? "no θ₂ (sin θ₂ would be " + f2(s2) + ")" : "θ₂ = " + t2.toFixed(1) + "°"], ["Critical angle, sin C = n₂/n₁", Cc ? Cc.toFixed(1) + "°" : "none: n₁ is not bigger than n₂"], ["Speeds v₁/v₂ = n₂/n₁", f2(n2 / n1)]]} />`;
  },
  polariser() {
    const [ang, setAng] = useState(30), I = Math.cos(ang * Math.PI / 180) ** 2;
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const narrow = w < SIM_NARROW, ph = narrow ? 128 : 0, gx = narrow ? 0 : 200, R = 34, disc = (cx, cy, a, lab) => { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.translate(cx, cy); ctx.rotate(a); ctx.strokeStyle = C.ink2; ctx.lineWidth = 2; ctx.beginPath(); for (let i = -4; i <= 4; i++) { ctx.moveTo(i * 9, -R); ctx.lineTo(i * 9, R); } ctx.stroke(); ctx.restore(); ctx.strokeStyle = C.ink2; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); txt(ctx, lab, cx, cy + R + 20, C.ink2, "center"); };
      const lamp = (cx, cy) => { dot(ctx, cx, cy, R, "#101214"); faded(ctx, I, () => dot(ctx, cx, cy, R, "#FFD866")); ctx.strokeStyle = C.ink2; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); txt(ctx, "what you see", cx, cy + R + 20, C.ink2, "center"); };
      if (narrow) { const g = w / 6; disc(g, 48, 0, "filter 1"); disc(3 * g, 48, ang * Math.PI / 180, "filter 2"); lamp(5 * g, 48); } else { disc(56, h * .27, 0, "filter 1"); disc(146, h * .27, ang * Math.PI / 180, "filter 2"); lamp(101, h * .68); }
      const G = graph(ctx, C, { x: gx, y: 4 + ph, w: w - gx, h: h - 4 - ph, xr: [0, 360], yr: [0, 1], xl: "angle between the filters / °", yl: "transmitted intensity ÷ maximum", xt: [0, 90, 180, 270, 360], yt: [0, .25, .5, .75, 1] }); G.fn(a => Math.cos(a * Math.PI / 180) ** 2, C.acc, 2.5); G.dot(ang, I, C.pen, 6);
    }, [ang]);
    return html`<${SimFrame} title="Polarised light through a rotating filter" h=${320} hm=${400} canvasRef=${ref} note="Only transverse waves can be polarised. After the first filter the oscillations are in one plane. The intensity follows cos² of the angle, so in one full turn it is brightest twice (0° and 180°) and dark twice (90° and 270°)."
      controls=${html`<${Slider} id="spo-a" label="Turn filter 2 (°)" min=${0} max=${360} step=${5} value=${ang} set=${setAng} />`}
      readouts=${[["Intensity = maximum × cos² θ", f2(I * 100, undefined, 100) + "% of maximum"], ["Amplitude = maximum × cos θ", f2(Math.abs(Math.cos(ang * Math.PI / 180)) * 100, undefined, 100) + "% of maximum"]]} />`;
  },
  emlight() { return html`<div style=${{ display: "grid", gap: "14px", gridTemplateColumns: "minmax(0, 1fr)" }}><${SIMS.refraction} /><${SIMS.polariser} /></div>`; },
  interference() {
    const [a, setA] = useState(3), [lam, setLam] = useState(1), [py, setPy] = useState(0);
    const D = 20, PD = y => Math.hypot(D, y + a / 2) - Math.hypot(D, y - a / 2), pm = Math.abs(PD(py)), pd = pm / lam, inten = y => Math.cos(Math.PI * PD(y) / lam) ** 2;
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const xs = 26, gw = w < SIM_NARROW ? 62 : 130, xe = w - gw - 34, top = 32, sy = (h - top - 14) / 20, mid = top + 10 * sy, Y = v => mid - v * sy;
      for (let y = top; y < h - 14; y++) faded(ctx, .08 + .92 * inten((mid - y) / sy), () => { ctx.fillStyle = C.acc; ctx.fillRect(xe, y, 16, 1); });
      const pts = []; for (let v = -10; v <= 10.001; v += .05) pts.push([xe + 26 + inten(v) * gw * .85, Y(v)]); plotLine(ctx, [[xe + 26, top], [xe + 26, h - 14]], C.ink3, 1.5); plotLine(ctx, pts, C.acc, 2);
      [a / 2, -a / 2].forEach((s, i) => plotLine(ctx, [[xs, Y(s)], [xe, Y(py)]], i ? C.pen : C.ok, 2)); [a / 2, -a / 2].forEach((s, i) => dot(ctx, xs, Y(s), 7, i ? C.pen : C.ok, C.surf2)); dot(ctx, xe + 8, Y(py), 7, C.ink, C.surf2);
      txt(ctx, "sources", 8, 19, C.ink2); txt(ctx, "screen", xe + 8, 19, C.ink2, w < SIM_NARROW ? "right" : "center"); txt(ctx, "intensity", w - 8, 19, C.ink2, "right"); txt(ctx, "P", xe - 8, Y(py) + (py > 9 ? 18 : -10), C.ink, "right", true);
    }, [a, lam, py]);
    const fr = pd % 1, kind = fr < .05 || fr > .95 ? "constructive: maximum" : Math.abs(fr - .5) < .05 ? "destructive: minimum" : "in between";
    return html`<${SimFrame} title="Two-source interference" h=${340} hm=${320} canvasRef=${ref} legend=${[["--ok", "path from the top source"], ["--pen", "path from the bottom source"], ["--ink", "point P", "dot"]]} note="The two sources are in phase. A whole number of wavelengths of path difference gives a maximum. A half number (0.5, 1.5, 2.5…) gives a minimum. x = λD/a works well near the centre when a is much smaller than D."
      controls=${html`<${Slider} id="si-a" label="Source separation a (m)" min=${1} max=${6} step=${.1} value=${a} set=${setA} fmt=${x => x.toFixed(1)} /><${Slider} id="si-l" label="Wavelength λ (m)" min=${.3} max=${2} step=${.05} value=${lam} set=${setLam} fmt=${x => x.toFixed(2)} /><${Slider} id="si-p" label="Position of P from the centre (m)" min=${-10} max=${10} step=${.1} value=${py} set=${setPy} fmt=${x => x.toFixed(1).replace("-", "−")} />`}
      readouts=${[["Path difference", f2(pm, 2) + " m = " + f2(pd, 2) + " λ"], ["At P", kind], ["Fringe spacing x = λD/a (D = 20 m)", f2(lam * D / a) + " m"]]} />`;
  },
  stationary() {
    const [kind, setKind] = useState("string"), [n, setN] = useState(2), [show, setShow] = useState(true), closed = kind === "closed", str = kind === "string";
    const pick = k => { setKind(k); if (k === "closed" && n % 2 === 0) setN(n - 1); if (k !== "closed" && n > 6) setN(6); };
    const kL = closed ? n * Math.PI / 2 : n * Math.PI, wL = closed ? 4 : 2, frac = n === 1 ? `${wL}L` : `${wL}L/${n}`, nodes = str ? Array.from({ length: n + 1 }, (_, i) => i / n) : closed ? Array.from({ length: (n + 1) / 2 }, (_, i) => 2 * i / n) : Array.from({ length: n }, (_, i) => (i + .5) / n), antis = str ? Array.from({ length: n }, (_, i) => (i + .5) / n) : closed ? Array.from({ length: (n + 1) / 2 }, (_, i) => (2 * i + 1) / n) : Array.from({ length: n + 1 }, (_, i) => i / n);
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const x0 = 30, L = w - 60, y0 = h / 2 - 6, A = (h / 2 - 62) / 2, om = 2.6, sh = kind === "open" ? Math.PI / 2 : 0, y = (fn) => { const p = []; for (let i = 0; i <= 240; i++) p.push([x0 + L * i / 240, y0 - fn(kL * i / 240)]); return p; };
      if (str) { ctx.fillStyle = C.ink3; ctx.fillRect(x0 - 8, y0 - 26, 8, 52); ctx.fillRect(x0 + L, y0 - 26, 8, 52); } else { const g = 2 * A + 14; faded(ctx, .07, () => { ctx.fillStyle = C.acc; ctx.fillRect(x0, y0 - g, L, 2 * g); }); ctx.strokeStyle = C.ink2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 + L, y0 - g); ctx.lineTo(x0, y0 - g); if (closed) ctx.lineTo(x0, y0 + g); else ctx.moveTo(x0, y0 + g); ctx.lineTo(x0 + L, y0 + g); ctx.stroke(); }
      plotLine(ctx, [[x0, y0], [x0 + L, y0]], C.ink3, 1, [4, 4]); faded(ctx, .35, () => { [1, -1].forEach(s => plotLine(ctx, y(k => s * 2 * A * Math.sin(k + sh)), C.ink2, 1.5, [3, 4])); });
      if (show) faded(ctx, .75, () => { plotLine(ctx, y(k => A * Math.sin(k + sh - om * t)), C.acc, 1.8); plotLine(ctx, y(k => A * Math.sin(k + sh + om * t)), C.ok, 1.8); }); plotLine(ctx, y(k => 2 * A * Math.sin(k + sh) * Math.cos(om * t)), C.ink, 3);
      const base = y0 + 2 * A + 32; nodes.forEach(f => { dot(ctx, x0 + f * L, y0, 5, C.pen, C.surf2); txt(ctx, "N", x0 + f * L, base, C.pen, "center", true); }); antis.forEach(f => txt(ctx, "A", x0 + f * L, base, C.ink2, "center", true));
      const by = h - 9; plotLine(ctx, [[x0, by - 5], [x0, by + 5]], C.ink2, 1.5); plotLine(ctx, [[x0 + L, by - 5], [x0 + L, by + 5]], C.ink2, 1.5); plotLine(ctx, [[x0, by], [x0 + L, by]], C.ink2, 1.5); txt(ctx, "L", x0 + L / 2, by - 6, C.ink2, "center", true);
    }, [kind, n, show], true);
    return html`<${SimFrame} title=${"Stationary wave: " + { string: "string fixed at both ends", open: "pipe open at both ends", closed: "pipe closed at one end" }[kind]} h=${320} hm=${300} canvasRef=${ref} legend=${[["--ink", str ? "the string (resultant)" : "displacement of the air (resultant)"], ...(show ? [["--accent", "wave moving right"], ["--ok", "wave moving left"]] : []), ["--pen", "N: node", "dot"]]}
      note=${{ string: "Two waves with the same frequency and amplitude travel in opposite directions and superpose. The ends cannot move, so there is a node at each end.", open: "The air is free to move at an open end, so there is an antinode at each end. All harmonics are possible.", closed: "Air cannot move at the closed end (a node) and moves most at the open end (an antinode). Only odd harmonics fit, so there is no 2nd, 4th or 6th harmonic." }[kind] + (str ? "" : " The line is a graph of displacement: the air really moves along the pipe, not across it.")}
      controls=${html`<${SimSeg} label="What is vibrating" value=${kind} set=${pick} opts=${[["string", "String"], ["open", "Open pipe"], ["closed", "Closed pipe"]]} /><${Slider} id="sst-n" label=${closed ? "Harmonic (odd only)" : "Harmonic n"} min=${1} max=${closed ? 7 : 6} step=${closed ? 2 : 1} value=${n} set=${setN} /><label style=${{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "var(--ink-2)", minHeight: "32px" }}><input type="checkbox" id="sst-s" checked=${show} onChange=${e => setShow(e.target.checked)} style=${{ width: "18px", height: "18px", accentColor: "var(--accent)" }} />Show the two travelling waves</label>`}
      readouts=${[["Wavelength", "λ = " + frac + (!closed && n % 2 === 0 ? " = L" + (n > 2 ? "/" + n / 2 : "") : "")], ["Frequency", n === 1 ? `f₁ = v/${wL}L (fundamental)` : `f = ${n}v/${wL}L = ${n} × f₁`], ["Node to next node", "λ/2 = " + (closed ? (n === 1 ? "2L" : `2L/${n}`) : (n === 1 ? "L" : `L/${n}`))], ["Next harmonic", closed ? `${n + 2} × f₁` : `${n + 1} × f₁`]]} />`;
  },
  photoelectric() {
    const [f, setF] = useState(8), [I, setI] = useState(50), [phi, setPhi] = useState(2.3), adv = usePhase(), adv2 = usePhase();
    const E = 6.63e-34 * f * 1e14 / 1.6e-19, ke = E - phi, emits = ke > 0, f0 = phi * 1.6e-19 / 6.63e-34 / 1e14;
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const [a, b] = halves(w, h, 10, w < SIM_NARROW ? .42 : .48), plate = a.x + a.w * .56, y0 = a.y + 32, H = a.h - 48, n = Math.max(1, Math.round(I / 8)), p = adv(t, .55), q = adv2(t, .25 + Math.sqrt(Math.max(0, ke)) * .45);
      txt(ctx, "photons", a.x + 12, a.y + 18, C.pen, "left", true); txt(ctx, emits ? "electrons" : "no electrons", a.x + a.w - 8, a.y + 18, emits ? C.acc : C.ink2, "right", true); ctx.fillStyle = C.ink3; ctx.fillRect(plate, y0 - 4, 14, H + 8);
      for (let i = 0; i < n; i++) { const x = a.x + 6 + ((p + i * .618) % 1) * (plate - a.x - 34), y = y0 + 6 + ((i * .7549 + .1) % 1) * (H - 12); ctx.strokeStyle = C.pen; ctx.lineWidth = 2; ctx.beginPath(); for (let s = 0; s <= 24; s++) ctx.lineTo(x + s, y + 4 * Math.sin(s * f * .09)); ctx.stroke(); }
      if (emits) for (let i = 0; i < n; i++) { const x = plate + 20 + ((q + i * .618) % 1) * (a.x + a.w - plate - 26), y = y0 + 6 + ((i * .5698 + .3) % 1) * (H - 12); dot(ctx, x, y, 4.5, C.acc); }
      const G = graph(ctx, C, { ...b, xr: [0, 15], yr: [0, 5], xl: "frequency / 10¹⁴ Hz", yl: "maximum kinetic energy / eV", xt: [0, 3, 6, 9, 12, 15], yt: [0, 1, 2, 3, 4, 5] }); G.line([[f0, 0], [16, 6.63e-34 * 16e14 / 1.6e-19 - phi]], C.acc, 2.5); G.dot(f0, 0, C.ok, 5); G.dot(f, Math.max(0, ke), C.pen, 6);
    }, [f, I, phi], true);
    return html`<${SimFrame} title="Photoelectric effect" h=${320} hm=${520} canvasRef=${ref} legend=${[["--pen", "your light", "dot"], ["--ok", "threshold frequency", "dot"], ["--accent", "gradient = h"]]} note=${emits ? "One photon gives all its energy to one electron. More photons per second means more electrons per second, but not faster ones." : "No emission: each photon has less energy than the work function. More photons per second makes no difference."}
      controls=${html`<${Slider} id="spe-f" label="Frequency (× 10¹⁴ Hz)" min=${3} max=${15} step=${.1} value=${f} set=${setF} fmt=${x => x.toFixed(1)} /><${Slider} id="spe-i" label="Photons per second (relative)" min=${10} max=${100} step=${5} value=${I} set=${setI} fmt=${x => x + "%"} /><${Slider} id="spe-p" label="Work function φ (eV)" min=${1.8} max=${5} step=${.1} value=${phi} set=${setPhi} fmt=${x => x.toFixed(1)} />`}
      readouts=${[["Wavelength λ = c/f", f2(3e8 / (f * 1e14)) + " m"], ["Photon energy hf", f2(E) + " eV"], ["Maximum KE = hf − φ", emits ? f2(ke) + " eV" : "none emitted"], ["Threshold frequency φ/h", f2(f0) + " × 10¹⁴ Hz"]]} />`;
  },
  debroglie() {
    const [V, setV] = useState(1000), L = x => 6.63e-34 / Math.sqrt(2 * 9.11e-31 * 1.6e-19 * x), lam = L(V), v = Math.sqrt(2 * 1.6e-19 * V / 9.11e-31);
    const ref = useSimCanvas((ctx, w, h, t, C) => {
      const [a, b] = halves(w, h, 10, w < SIM_NARROW ? .5 : .46), R0 = Math.min(a.w, a.h - 28) / 2 - 8, cx = a.x + a.w / 2, cy = a.y + 24 + R0 + 4, R = R0 * .54 * lam / L(200);
      txt(ctx, "Pattern on the screen", a.x + 10, a.y + 17, C.ink, "left", true); dot(ctx, cx, cy, R0, "#0b1320"); const glow = (r, al) => { const lw = Math.max(3, r * .09); [[2.2, .25], [1, .9]].forEach(([k, o]) => faded(ctx, al * o, () => { ctx.strokeStyle = "#7fe08a"; ctx.lineWidth = lw * k; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); })); }; glow(R, 1); glow(R * 1.73, .65); faded(ctx, .3, () => dot(ctx, cx, cy, 6, "#7fe08a")); dot(ctx, cx, cy, 3.5, "#c9ffd0");
      const G = graph(ctx, C, { ...b, xr: [0, 5000], yr: [0, 10], xl: "accelerating p.d. V / V", yl: "wavelength λ / 10⁻¹¹ m", xt: w < SIM_NARROW ? [0, 2000, 4000] : [0, 1000, 2000, 3000, 4000, 5000].filter((_, i) => b.w > 330 || i % 2 === 0) }), pts = []; for (let x = 100; x <= 5000; x += 20) pts.push([x, L(x) * 1e11]); G.line(pts, C.acc, 2.5); G.dot(V, lam * 1e11, C.pen, 6);
    }, [V]);
    return html`<${SimFrame} title="Electron diffraction through graphite" h=${330} hm=${560} canvasRef=${ref} legend=${[["--pen", "your p.d.", "dot"]]} note="Electrons diffract, so they behave as waves. A higher p.d. gives them more momentum, so λ = h/p is shorter and the rings are smaller. Make V 4 times bigger and the wavelength and the ring radius both halve. The gaps between the atoms are about 10⁻¹⁰ m, similar to the wavelength."
      controls=${html`<${Slider} id="sdb-v" label="Accelerating p.d. (V)" min=${200} max=${5000} step=${100} value=${V} set=${setV} />`}
      readouts=${[["Speed v = √(2eV/m)", f2(v) + " m s⁻¹"], ["Momentum p = mv", f2(9.11e-31 * v) + " kg m s⁻¹"], ["Wavelength λ = h/p", f2(lam) + " m"]]} />`;
  }
};
function Sim({ id }) { const S = SIMS[id]; return S ? html`<${S} />` : null; }
