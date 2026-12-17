  shm() {
    const [A, setA] = useState(.10), [f0, setF] = useState(1), [g, setG] = useState(0), [fd, setFd] = useState(1);
    const w0 = 2 * Math.PI * f0, wd = 2 * Math.PI * fd;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const Tw = 4 / f0, tt = t % Tw, x = A * Math.exp(-g * tt) * Math.cos(w0 * tt);
      // spring and mass
      const cx = 70, top = 24, eq = h * .45, sc = (h * .3) / .2, my = eq + x * sc;
      ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - 30, top); ctx.lineTo(cx + 30, top); ctx.stroke();
      ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.moveTo(cx, top); for (let i = 1; i <= 14; i++) ctx.lineTo(cx + (i % 2 ? 12 : -12), top + (my - 18 - top) * i / 15); ctx.lineTo(cx, my - 18); ctx.stroke();
      ctx.fillStyle = C.acc; ctx.fillRect(cx - 18, my - 18, 36, 36);
      plotLine(ctx, [[cx - 40, eq], [cx + 40, eq]], C.ink3, 1, [3, 3]); ctx.fillStyle = C.ink3; ctx.fillText("x = 0", cx + 30, eq - 4);
      // graphs x, v, a against time
      const x0 = 150, W = w - x0 - 200, H = (h - 40) / 3;
      [["x", C.acc, s => A * Math.exp(-g * s) * Math.cos(w0 * s), A], ["v", C.ink2, s => -A * w0 * Math.exp(-g * s) * Math.sin(w0 * s), A * w0], ["a", C.pen, s => -w0 * w0 * A * Math.exp(-g * s) * Math.cos(w0 * s), A * w0 * w0]].forEach(([lab, col, fn, mx], i) => {
        const y0 = 20 + H * i + H / 2; plotLine(ctx, [[x0, y0], [x0 + W, y0]], C.rule, 1); ctx.fillStyle = col; ctx.fillText(lab, x0 - 16, y0 + 4);
        const pts = []; for (let k = 0; k <= 200; k++) { const s = k / 200 * Tw; pts.push([x0 + k / 200 * W, y0 - fn(s) / (mx || 1) * H * .42]); } plotLine(ctx, pts, col, 2);
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x0 + tt / Tw * W, y0 - fn(tt) / (mx || 1) * H * .42, 4, 0, 7); ctx.fill();
      });
      // resonance curve inset
      const rx = w - 170, ry = h / 2 + 40, rw = 150, rh = 70; axes(ctx, rx, ry, rw, rh, C, "f", "");
      const amp = om => 1 / Math.sqrt((w0 * w0 - om * om) ** 2 + (2 * Math.max(g, .03) * om) ** 2); const am = amp(w0 * Math.sqrt(Math.max(.01, 1 - 2 * (Math.max(g, .03) / w0) ** 2)));
      const pts = []; for (let k = 0; k <= 100; k++) { const om = k / 100 * 3 * w0; pts.push([rx + k / 100 * rw, ry - amp(om) / am * rh]); } plotLine(ctx, pts, C.ink2, 1.5);
      ctx.fillStyle = C.pen; ctx.beginPath(); ctx.arc(rx + Math.min(1, wd / (3 * w0)) * rw, ry - amp(wd) / am * rh, 3.5, 0, 7); ctx.fill();
      ctx.fillStyle = C.ink2; ctx.fillText("amplitude vs driving f", rx - 4, ry - rh - 10); ctx.fillText("red dot: your driving f", rx - 4, ry + 32);
    }, [A, f0, g, fd], true);
    const amp = om => 1 / Math.sqrt((w0 * w0 - om * om) ** 2 + (2 * Math.max(g, .03) * om) ** 2);
    return html`<${SimFrame} title="Simple harmonic motion and resonance" h=${320} canvasRef=${r} controls=${html`<${Slider} id="sh-a" label="Amplitude A (m)" min=${.02} max=${.2} step=${.01} value=${A} set=${setA} /><${Slider} id="sh-f" label="Natural frequency f₀ (Hz)" min=${.25} max=${2} step=${.05} value=${f0} set=${setF} /><${Slider} id="sh-g" label="Damping" min=${0} max=${.8} step=${.05} value=${g} set=${setG} /><${Slider} id="sh-d" label="Driving frequency (Hz)" min=${.1} max=${3} step=${.05} value=${fd} set=${setFd} />`}
      readouts=${[["ω = 2πf", f2(w0) + " rad s⁻¹"], ["Period T", f2(1 / f0) + " s"], ["v max = ωA", f2(w0 * A) + " m s⁻¹"], ["a max = ω²A", f2(w0 * w0 * A) + " m s⁻²"], ["Driven amplitude", Math.abs(fd - f0) < .06 ? "at resonance" : "×" + f2(amp(wd) / amp(0), 1) + " of static"]]} />`;
  },
  circular() {
    const [m, setM] = useState(.5), [v, setV] = useState(3), [R, setR] = useState(.6);
    const om = v / R, a = v * v / R, F = m * a;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const cx = w * .6, cy = h / 2, rp = Math.min(h * .38, w * .3) * (R / 1.2 + .3) / 1.3, ang = t * Math.min(om, 6);
      ctx.strokeStyle = C.rule; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, rp, 0, 7); ctx.stroke();
      ctx.fillStyle = C.ink3; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
      const px = cx + rp * Math.cos(ang), py = cy + rp * Math.sin(ang);
      plotLine(ctx, [[cx, cy], [px, py]], C.ink3, 1, [4, 4]);
      const vl = 20 + v * 9, fl = 18 + Math.min(F, 60) * 1.4;
      arrow(ctx, px, py, px - vl * Math.sin(ang), py + vl * Math.cos(ang), C.acc);
      arrow(ctx, px, py, px - fl * Math.cos(ang), py - fl * Math.sin(ang), C.pen, 3);
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill();
      ctx.fillStyle = C.acc; ctx.fillText("velocity (tangent)", 16, 26); ctx.fillStyle = C.pen; ctx.fillText("resultant force (to centre)", 16, 44);
      ctx.fillStyle = C.ink2; ctx.fillText("No outward force acts.", 16, 68); ctx.fillText("Speed constant,", 16, 86); ctx.fillText("velocity changing.", 16, 102);
    }, [m, v, R], true);
    return html`<${SimFrame} title="Circular motion" canvasRef=${r} controls=${html`<${Slider} id="cm-m" label="Mass m (kg)" min=${.1} max=${2} step=${.1} value=${m} set=${setM} /><${Slider} id="cm-v" label="Speed v (m s⁻¹)" min=${.5} max=${6} step=${.1} value=${v} set=${setV} /><${Slider} id="cm-r" label="Radius r (m)" min=${.2} max=${1.2} step=${.05} value=${R} set=${setR} />`}
      readouts=${[["ω = v / r", f2(om) + " rad s⁻¹"], ["Period T = 2πr / v", f2(2 * Math.PI * R / v) + " s"], ["a = v² / r", f2(a) + " m s⁻²"], ["F = mv² / r", f2(F) + " N"]]} />`;
  },
  gas() {
    const [T, setT] = useState(300), [V, setV] = useState(1);
    const n = .04, R = 8.31, k = 1.38e-23, mm = 4.65e-26, Vm = V * 1e-3;
    const p = n * R * T / Vm, crms = Math.sqrt(3 * k * T / mm);
    const st = useRef(null);
    if (!st.current) st.current = { last: 0, ps: Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), a: Math.random() * 6.283, s: .6 + Math.random() * .8 })), hits: 0 };
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const S = st.current, dt = Math.min(.05, t - S.last); S.last = t;
      const bw = (w - 60) * (.35 + .65 * (V - .5) / 1.5), bh = h - 50, bx = 30, by = 25, sp = .18 * Math.sqrt(T / 300) * (220 / bw);
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = C.ink3; ctx.fillRect(bx + bw, by, 6, bh);
      for (const q of S.ps) { q.x += Math.cos(q.a) * q.s * sp * dt * 3; q.y += Math.sin(q.a) * q.s * sp * dt * 3 * bw / bh;
        if (q.x < 0) { q.x = -q.x; q.a = Math.PI - q.a; } if (q.x > 1) { q.x = 2 - q.x; q.a = Math.PI - q.a; } if (q.y < 0) { q.y = -q.y; q.a = -q.a; } if (q.y > 1) { q.y = 2 - q.y; q.a = -q.a; }
        ctx.fillStyle = q.s > 1.15 ? C.pen : C.acc; ctx.beginPath(); ctx.arc(bx + q.x * bw, by + q.y * bh, 4, 0, 7); ctx.fill(); }
      ctx.fillStyle = C.ink2; ctx.fillText(`T = ${T} K   V = ${V.toFixed(2)} × 10⁻³ m³`, bx, h - 8);
    }, [T, V], true);
    return html`<${SimFrame} title="Ideal gas: particles in a box" canvasRef=${r} controls=${html`<${Slider} id="g-t" label="Temperature (K)" min=${50} max=${600} step=${10} value=${T} set=${setT} fmt=${x => x + " K = " + (x - 273) + " °C"} /><${Slider} id="g-v" label="Volume (× 10⁻³ m³)" min=${.5} max=${2} step=${.05} value=${V} set=${setV} />`}
      readouts=${[["p = nRT / V (n = 0.04 mol)", f2(p / 1000, 1) + " kPa"], ["pV / T", f2(p * Vm / T, 3) + " J K⁻¹ (constant)"], ["Mean KE = 3⁄2 kT", f2(1.5 * k * T) + " J"], ["c rms (nitrogen)", f2(crms, 0) + " m s⁻¹"]]} />`;
  },
  orbit() {
    const [M, setM] = useState(1), [rr, setRr] = useState(6.6);
    const G = 6.67e-11, Me = 5.97e24, Re = 6.37e6, GM = G * M * Me, rad = rr * Re;
    const T = 2 * Math.PI * Math.sqrt(rad ** 3 / GM), v = Math.sqrt(GM / rad), g = GM / rad ** 2, Vg = -GM / rad;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const cx = w * .6, cy = h / 2, sc = Math.min(h * .44, w * .34) / 10.5, pr = Re * Math.cbrt(M) / Re * sc;
      for (let k = 1; k <= 4; k++) { ctx.strokeStyle = C.rule; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.arc(cx, cy, pr + k * 2.3 * sc, 0, 7); ctx.stroke(); } ctx.setLineDash([]);
      ctx.fillStyle = C.acc; ctx.beginPath(); ctx.arc(cx, cy, pr, 0, 7); ctx.fill();
      ctx.strokeStyle = C.ink3; ctx.beginPath(); ctx.arc(cx, cy, rr * sc, 0, 7); ctx.stroke();
      const ang = t * 2 * Math.PI / (T / 3600) * 2, sx = cx + rr * sc * Math.cos(ang), sy = cy + rr * sc * Math.sin(ang);
      arrow(ctx, sx, sy, sx - 26 * Math.cos(ang), sy - 26 * Math.sin(ang), C.pen, 2.5);
      ctx.fillStyle = C.ink; ctx.fillRect(sx - 5, sy - 5, 10, 10);
      ctx.fillStyle = C.ink2; ctx.fillText("dotted rings: equipotentials", 16, 26); ctx.fillStyle = C.pen; ctx.fillText("gravitational force", 16, 44);
      if (M === 1 && Math.abs(T / 3600 - 24) < .6) { ctx.fillStyle = C.acc; ctx.fillText("Geostationary: T ≈ 24 h", 16, 68); }
    }, [M, rr], true);
    return html`<${SimFrame} title="Orbits and gravitational fields" canvasRef=${r} controls=${html`<${Slider} id="o-m" label="Planet mass (Earth masses)" min=${.5} max=${3} step=${.1} value=${M} set=${setM} /><${Slider} id="o-r" label="Orbit radius (Earth radii)" min=${1.2} max=${10} step=${.1} value=${rr} set=${setRr} />`}
      readouts=${[["Period T", f2(T / 3600, 2) + " h"], ["Orbital speed v = √(GM/r)", f2(v, 0) + " m s⁻¹"], ["g = GM / r²", f2(g) + " N kg⁻¹"], ["V = −GM / r", f2(Vg) + " J kg⁻¹"], ["T² / r³", f2(T * T / rad ** 3) + " s² m⁻³"]]} />`;
  },
  capacitor() {
    const [Cu, setC] = useState(470), [Rk, setR] = useState(47), [V0, setV0] = useState(9), [mode, setMode] = useState("discharge");
    const tau = Cu * 1e-6 * Rk * 1e3;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const x0 = 50, y0 = h - 36, W = (w - 110) * .62, H = h - 70, Tm = 5 * tau;
      axes(ctx, x0, y0, W, H, C, "t / s", "V / V");
      const fn = s => mode === "discharge" ? V0 * Math.exp(-s / tau) : V0 * (1 - Math.exp(-s / tau));
      const pts = []; for (let k = 0; k <= 200; k++) { const s = k / 200 * Tm; pts.push([x0 + k / 200 * W, y0 - fn(s) / V0 * H * .92]); } plotLine(ctx, pts, C.acc, 2.5);
      const tx = x0 + tau / Tm * W, ty = y0 - fn(tau) / V0 * H * .92; plotLine(ctx, [[tx, y0], [tx, ty], [x0, ty]], C.pen, 1, [4, 4]);
      ctx.fillStyle = C.pen; ctx.fillText(`t = RC: V = ${mode === "discharge" ? "0.37" : "0.63"} V₀`, tx + 6, ty - 6);
      const cur = (t % 6) / 6 * Tm; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x0 + cur / Tm * W, y0 - fn(cur) / V0 * H * .92, 4, 0, 7); ctx.fill();
      if (mode === "discharge") { const lx = x0 + W + 40, lw = w - lx - 16; axes(ctx, lx, y0, lw, H, C, "t", "ln V");
        const l0 = Math.log(V0), lmin = Math.log(V0) - 5; plotLine(ctx, [[lx, y0 - (l0 - lmin) / (l0 - lmin + .5) * H], [lx + lw, y0 - .0001]], C.ink2, 2);
        ctx.fillStyle = C.ink2; ctx.fillText("gradient = −1/RC", lx + 4, y0 - H * .55); }
    }, [Cu, Rk, V0, mode], true);
    return html`<${SimFrame} title="Capacitor charge and discharge" canvasRef=${r} controls=${html`<div class="seg" role="group" aria-label="Mode">${["charge", "discharge"].map(m => html`<button key=${m} aria-pressed=${mode === m} onClick=${() => setMode(m)}><b>${m === "charge" ? "Charging" : "Discharging"}</b></button>`)}</div><${Slider} id="c-c" label="C (μF)" min=${100} max=${2200} step=${10} value=${Cu} set=${setC} /><${Slider} id="c-r" label="R (kΩ)" min=${1} max=${100} step=${1} value=${Rk} set=${setR} /><${Slider} id="c-v" label="Supply V₀ (V)" min=${1} max=${12} step=${.5} value=${V0} set=${setV0} />`}
      readouts=${[["Time constant τ = RC", f2(tau) + " s"], ["Q₀ = CV₀", f2(Cu * 1e-6 * V0) + " C"], ["Energy ½CV₀²", f2(.5 * Cu * 1e-6 * V0 * V0) + " J"], ["Half-time = RC ln 2", f2(tau * Math.LN2) + " s"]]} />`;
  },
  decay() {
    const [N0, setN0] = useState(8000), [th, setTh] = useState(6);
    const lam = Math.LN2 / th;
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const x0 = 56, y0 = h - 36, W = (w - 120) * .62, H = h - 70, Tm = 5 * th;
      axes(ctx, x0, y0, W, H, C, "t / s", "N");
      const pts = []; for (let k = 0; k <= 200; k++) { const s = k / 200 * Tm; pts.push([x0 + k / 200 * W, y0 - Math.exp(-lam * s) * H * .92]); } plotLine(ctx, pts, C.acc, 2.5);
      for (let k = 1; k <= 3; k++) { const tx = x0 + k * th / Tm * W, ty = y0 - Math.pow(.5, k) * H * .92; plotLine(ctx, [[tx, y0], [tx, ty], [x0, ty]], C.pen, 1, [3, 4]); ctx.fillStyle = C.pen; ctx.fillText(`${k}t½`, tx - 8, y0 + 14); }
      const cur = (t % 8) / 8 * Tm, Nn = N0 * Math.exp(-lam * cur); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x0 + cur / Tm * W, y0 - Nn / N0 * H * .92, 4, 0, 7); ctx.fill();
      ctx.fillStyle = C.ink2; ctx.fillText(`N = ${Math.round(Nn)}   A = λN = ${f2(lam * Nn, 1)} Bq`, x0 + 10, 18);
      const lx = x0 + W + 44, lw = w - lx - 16; axes(ctx, lx, y0, lw, H, C, "t", "ln N");
      plotLine(ctx, [[lx, y0 - H * .9], [lx + lw, y0 - H * .9 + lam * Tm / Math.log(N0) * H * .9]], C.ink2, 2); ctx.fillStyle = C.ink2; ctx.fillText("gradient = −λ", lx + 4, y0 - H * .3);
    }, [N0, th], true);
    return html`<${SimFrame} title="Radioactive decay" canvasRef=${r} controls=${html`<${Slider} id="d-n" label="Starting nuclei N₀" min=${1000} max=${10000} step=${500} value=${N0} set=${setN0} /><${Slider} id="d-h" label="Half-life (s)" min=${1} max=${20} step=${.5} value=${th} set=${setTh} />`}
      readouts=${[["Decay constant λ = ln 2 / t½", f2(lam, 3) + " s⁻¹"], ["Initial activity A₀ = λN₀", f2(lam * N0, 0) + " Bq"], ["After 3 half-lives", Math.round(N0 / 8) + " nuclei left"], ["Units", "λ in s⁻¹ when A in Bq"]]} />`;
  },
  beam() {
    const [mode, setMode] = useState("E"), [v6, setV] = useState(20), [E, setE] = useState(20), [B, setB] = useState(2);
    const e = 1.6e-19, me = 9.11e-31, v = v6 * 1e6, L = .05;
    const yDef = e * E * 1e3 * L * L / (2 * me * v * v), rB = me * v / (e * B * 1e-3);
    const r = useSimCanvas((ctx, w, h, t, C) => {
      const x0 = 40, cy = h / 2;
      if (mode === "E") { const px = 140, pl = w - 220, sc = pl / L;
        ctx.fillStyle = C.pen; ctx.fillRect(px, cy - 70, pl, 6); ctx.fillStyle = C.acc; ctx.fillRect(px, cy + 64, pl, 6);
        ctx.fillStyle = C.ink2; ctx.fillText("+", px - 14, cy + 72); ctx.fillText("−", px - 14, cy - 62);
        for (let k = 0; k < 6; k++) arrow(ctx, px + 30 + k * pl / 6, cy + 60, px + 30 + k * pl / 6, cy - 60, C.rule, 1);
        const vs = 64 / .02, pts = [[x0, cy], [px, cy]]; let hit = false;
        for (let k = 0; k <= 60; k++) { const x = k / 60 * L; const y = e * E * 1e3 * x * x / (2 * me * v * v); if (y > .02) { hit = true; break; } pts.push([px + x * sc, cy + y * vs]); }
        if (!hit) { const slope = e * E * 1e3 * L / (me * v * v); const ex = w - 20; pts.push([ex, Math.min(h - 4, cy + (yDef + slope * (ex - px - pl) / sc) * vs)]); }
        plotLine(ctx, pts, C.ink, 2.5); ctx.fillStyle = hit ? C.pen : C.ink2; ctx.fillText(hit ? "hits the plate: speed it up or lower E" : "parabola inside the field, straight line after", px, h - 12);
        ctx.fillText("Force on electron: towards +, constant", px, 18);
      } else { const R = Math.min(h * .42, rB / .05 * 120);
        ctx.fillStyle = C.ink3; for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) ctx.fillText("×", 150 + i * (w - 190) / 10, 30 + j * (h - 50) / 6);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, cy + R); ctx.lineTo(150, cy + R); ctx.arc(150, cy, R, Math.PI / 2, Math.PI / 2 - Math.PI, true); ctx.stroke();
        arrow(ctx, 150, cy + R, 150, cy + R - 28, C.pen); ctx.fillStyle = C.ink2; ctx.fillText("B into the page: force always at right angles to v", 150, h - 10);
      }
    }, [mode, v6, E, B]);
    return html`<${SimFrame} title="Electrons in electric and magnetic fields" canvasRef=${r} controls=${html`<div class="seg" role="group" aria-label="Field">${[["E", "Electric field"], ["B", "Magnetic field"]].map(([m, l]) => html`<button key=${m} aria-pressed=${mode === m} onClick=${() => setMode(m)}><b>${l}</b></button>`)}</div><${Slider} id="b-v" label="Speed (× 10⁶ m s⁻¹)" min=${5} max=${50} step=${1} value=${v6} set=${setV} />${mode === "E" ? html`<${Slider} id="b-e" label="E (kV m⁻¹)" min=${1} max=${60} step=${1} value=${E} set=${setE} />` : html`<${Slider} id="b-b" label="B (mT)" min=${.5} max=${10} step=${.1} value=${B} set=${setB} />`}`}
      readouts=${mode === "E" ? [["Force F = eE", f2(e * E * 1e3) + " N"], ["Time in plates L / v", f2(L / v) + " s"], ["Deflection at exit", f2(yDef * 1000, 2) + " mm"], ["Speed through E and B undeflected", "v = E / B"]] : [["Force F = BQv", f2(B * 1e-3 * e * v) + " N"], ["Radius r = mv / BQ", f2(rB * 100, 2) + " cm"], ["Period 2πm / BQ", f2(2 * Math.PI * me / (e * B * 1e-3)) + " s"], ["Work done by B", "zero: speed unchanged"]]} />`;
  },
