/* Solves whatever the learner has actually wired up. Nodes are socket ids; leads are small resistors.
   Elements (a and b are socket ids, current is counted positive from a to b through the element):
     {t:'R', a, b, r, id}            resistor
     {t:'V', a, b, e, r, id}         source: a is the positive terminal, r its internal resistance (at least 0.001)
     {t:'N', a, b, f:v=>[i,g], id}   anything non-linear: current i and slope g=di/dv at p.d. v (a minus b)
     {t:'C', a, b, c, id}            capacitor; its p.d. is kept in caps[id]                                   */
export function solve(els, leads, caps = {}, dt = 0, memo = {}) {
  const ix = new Map(), n = k => { if (!ix.has(k)) ix.set(k, ix.size); return ix.get(k); };
  const E = els.concat(leads.map((l, i) => ({ t: 'R', a: l.a, b: l.b, r: .015 + (l.r || 0), id: 'lead' + i })));
  for (const e of E) { e._a = n(e.a); e._b = n(e.b); }
  const N = ix.size, nl = E.some(e => e.t === 'N'); let x = new Float64Array(N);
  const vd = e => x[e._a] - x[e._b];
  for (let it = 0; it < (nl ? 120 : 1); it++) {
    const A = Array.from({ length: N }, () => new Float64Array(N + 1));
    const G = (a, b, g) => { A[a][a] += g; A[b][b] += g; A[a][b] -= g; A[b][a] -= g; }, J = (a, b, i) => { A[a][N] -= i; A[b][N] += i; };
    for (let k = 0; k < N; k++) A[k][k] += 1e-10;
    for (const e of E) {
      if (e.t === 'R') G(e._a, e._b, 1 / Math.max(e.r, 1e-4));
      else if (e.t === 'V') { const r = Math.max(e.r || 0, 1e-3); G(e._a, e._b, 1 / r); J(e._a, e._b, -e.e / r); }
      else if (e.t === 'C') { const v0 = caps[e.id] || 0; if (dt > 0) { const g = e.c / dt; G(e._a, e._b, g); J(e._a, e._b, -g * v0); } else { G(e._a, e._b, 1e3); J(e._a, e._b, -1e3 * v0); } }
      else if (e.t === 'N') { const v = memo[e.id] ?? 0, [i, g] = e.f(v); G(e._a, e._b, Math.max(g, 1e-9)); J(e._a, e._b, i - Math.max(g, 1e-9) * v); }
    }
    for (let c = 0; c < N; c++) {
      let p = c; for (let r = c + 1; r < N; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (p !== c) { const t = A[p]; A[p] = A[c]; A[c] = t; }
      const d = A[c][c]; if (Math.abs(d) < 1e-18) continue;
      for (let r = c + 1; r < N; r++) { const f = A[r][c] / d; if (f) for (let k = c; k <= N; k++) A[r][k] -= f * A[c][k]; }
    }
    for (let r = N - 1; r >= 0; r--) { let s = A[r][N]; for (let k = r + 1; k < N; k++) s -= A[r][k] * x[k]; x[r] = Math.abs(A[r][r]) < 1e-18 ? 0 : s / A[r][r]; }
    if (!nl) break;
    let worst = 0;
    for (const e of E) if (e.t === 'N') { const v0 = memo[e.id] ?? 0; let d = vd(e) - v0; worst = Math.max(worst, Math.abs(d)); const lim = e.lim || .15; memo[e.id] = v0 + Math.max(-lim, Math.min(lim, d)); }
    if (worst < 1e-6) break;
  }
  const I = {};
  for (const e of E) {
    const v = vd(e);
    if (e.t === 'R') I[e.id] = v / Math.max(e.r, 1e-4);
    else if (e.t === 'V') I[e.id] = (v - e.e) / Math.max(e.r || 0, 1e-3);
    else if (e.t === 'N') I[e.id] = e.f(v)[0];
    else if (e.t === 'C') { const v0 = caps[e.id] || 0; I[e.id] = dt > 0 ? e.c * (v - v0) / dt : (v - v0) * 1e3; if (dt > 0) caps[e.id] = v; }
  }
  return { v: (a, b) => (ix.has(a) ? x[ix.get(a)] : 0) - (b == null ? 0 : ix.has(b) ? x[ix.get(b)] : 0), i: id => I[id] || 0, has: k => ix.has(k) };
}
