/* Apparatus shared by the practicals. Lengths are in metres; the bench top is y = 0, +x is right, +z is towards you. */
import * as T from './three.module.min.js';
export { T };
export const mm = .001;
/* plastics and paint get a thin clear coat, metals do not */
export const M = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .55, metalness: 0, ...(o.metalness > .4 ? {} : { clearcoat: .18, clearcoatRoughness: .35 }), ...o });
export const mats = {
  steel: M(0xc9ced6, { metalness: .9, roughness: .28 }), dark: M(0x24272d, { roughness: .5 }), black: M(0x15171b, { roughness: .6 }), brass: M(0xc9a24a, { metalness: .85, roughness: .32 }),
  wood: M(0xc79a62, { roughness: .7 }), white: M(0xf4f4f1, { roughness: .6 }), grey: M(0x8b919c, { roughness: .6 }), red: M(0xc8281e, { roughness: .45 }), blue: M(0x2457c5, { roughness: .45 }), green: M(0x1f8a4c, { roughness: .45 }), yellow: M(0xf0b51e, { roughness: .5 }),
  glass: new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .22, roughness: .05, metalness: 0, depthWrite: false }), water: new T.MeshPhysicalMaterial({ color: 0x9fd0f0, transparent: true, opacity: .4, roughness: .05, depthWrite: false }),
  copper: M(0xb86b3c, { metalness: .85, roughness: .35 }), paper: M(0xfdfdfb, { roughness: .9 })
};
const put = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
export const box = (w, h, d, m, x, y, z) => put(new T.Mesh(new T.BoxGeometry(w, h, d), m), x, y, z);
/* box with soft edges */
export function rbox(w, h, d, r, m, x, y, z) {
  const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r; s.moveTo(-a - r, -b); s.lineTo(-a - r, b); s.quadraticCurveTo(-a - r, b + r, -a, b + r); s.lineTo(a, b + r); s.quadraticCurveTo(a + r, b + r, a + r, b); s.lineTo(a + r, -b); s.quadraticCurveTo(a + r, -b - r, a, -b - r); s.lineTo(-a, -b - r); s.quadraticCurveTo(-a - r, -b - r, -a - r, -b);
  const bv = Math.min(r, h / 2) * .5, g = new T.ExtrudeGeometry(s, { depth: h - 2 * bv, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelOffset: -bv, bevelSegments: 2, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + bv, 0); g.computeVertexNormals();
  return put(new T.Mesh(g, m), x, y, z);
}
export function cyl(r, h, m, { x = 0, y = 0, z = 0, axis = 'y', r2 = r, seg = r > .02 ? 96 : r > .008 ? 56 : 32, open = false } = {}) { const c = put(new T.Mesh(new T.CylinderGeometry(r2, r, h, seg, 1, open), m), x, y, z); if (axis === 'x') c.rotation.z = -Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; return c; }
export const ball = (r, m, x, y, z) => put(new T.Mesh(new T.SphereGeometry(r, 24, 16), m), x, y, z);
export const group = (...k) => { const g = new T.Group(); k.flat().forEach(o => o && g.add(o)); return g; };
export const tube = (pts, r, m, seg = 40) => put(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new T.Vector3(...p))), seg, r, 10), m));
/* a texture painted with a 2D canvas */
export function paint(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.redraw = f => { f(x, w, h); t.needsUpdate = true; }; return t; }
export const FONT = '600 {}px Figtree, system-ui, sans-serif'; const F = (px, w = 600) => `${w} ${px}px Figtree, system-ui, sans-serif`;
/* flat printed panel lying on top of something, w by d metres, drawn with a canvas at `res` pixels per mm */
export function panel(w, d, draw, res = 8, o = {}) { const t = paint(Math.round(w * 1000 * res), Math.round(d * 1000 * res), (x, W, H) => { x.scale(res, res); draw(x, W / res, H / res); }); const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: t, roughness: .7, transparent: !!o.clear, depthWrite: !o.clear, polygonOffset: true, polygonOffsetFactor: -2, side: o.both ? T.DoubleSide : T.FrontSide })); m.receiveShadow = true; m.tex = t; if (!o.upright) m.rotation.x = -Math.PI / 2; return m; }
export const label = (text, hmm = 4, o = {}) => { const c = document.createElement('canvas').getContext('2d'); c.font = F(10); const w = c.measureText(text).width / 10 * hmm + 2; return panel(w * mm, hmm * 1.5 * mm, (x, W, H) => { if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, W, H); } x.fillStyle = o.color || '#fff'; x.font = F(hmm); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + hmm * .06); }, 14, { clear: !o.bg, upright: o.upright, both: o.both }); };

/* ---------- Seven-segment display. d.set('12.34', {unit}) ---------- */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd', '-': 'g', E: 'afged', r: 'eg', o: 'cdeg', L: 'fed', F: 'afge', O: 'abcdef', n: 'ceg', d: 'bcdeg', C: 'afed' };
export function display(w, d, { digits = 4, bg = '#b9c4a8', fg = '#15190f', upright = false, res = 10 } = {}) {
  let last = null; const m = panel(w, d, () => {}, res, { upright });
  m.set = (str, unit = '') => { const k = str + '|' + unit; if (k === last) return false; last = k;
    m.tex.redraw((x, W, H) => { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, W, H); const uw = unit ? W * (unit.length > 1 ? .24 : .17) : 0, h = H * .7, cw = (W - uw - W * .06) / digits, sw = cw * .62, t = Math.max(2, h * .11), y = H * .15; x.fillStyle = fg;
      const ch = []; for (const c of String(str)) { if (c === '.' || c === ':') { if (ch.length) ch[ch.length - 1].dot = c; else ch.push({ c: ' ', dot: c }); } else ch.push({ c }); }
      let px = W - uw - W * .03 - cw * ch.length; for (const { c, dot } of ch) { const s = SEG[c] || '', X = px + (cw - sw) / 2 - cw * .06, hv = (h - t) / 2, R = (a, b, ww, hh) => x.fillRect(a, b, ww, hh); if (s.includes('a')) R(X, y, sw, t); if (s.includes('g')) R(X, y + hv, sw, t); if (s.includes('d')) R(X, y + h - t, sw, t); if (s.includes('f')) R(X, y, t, hv + t); if (s.includes('b')) R(X + sw - t, y, t, hv + t); if (s.includes('e')) R(X, y + hv, t, hv + t); if (s.includes('c')) R(X + sw - t, y + hv, t, hv + t); if (dot === '.') R(px + cw * .88, y + h - t, t * 1.1, t * 1.1); if (dot === ':') { R(px + cw * .88, y + h * .28, t, t); R(px + cw * .88, y + h * .64, t, t); } px += cw; }
      if (unit) { x.font = F(H * .3, 700); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(unit, W - uw, y + h); } }); return true; };
  m.set(''); return m;
}

/* ---------- Scales ---------- */
/* A rule of length L metres marked every mm, lying along +x from its local origin (the zero mark). */
export function rule(L = 1, { w = .028, th = .006, wood = true, unit = 'cm' } = {}) {
  const g = new T.Group(), e = .006; g.add(box(L + 2 * e, th, w, wood ? M(0xe2bf86, { roughness: .6 }) : M(0xf3f1e6, { roughness: .35 }), L / 2, th / 2, 0));
  const n = Math.max(1, Math.round(L / .25)), S = L / n;
  for (let k = 0; k < n; k++) { const a = Math.round(k * S * 1000), b = Math.round((k + 1) * S * 1000), p = panel(S, w, (x, W, H) => { x.fillStyle = wood ? '#ecd2a0' : '#fbfaf3'; x.fillRect(0, 0, W, H); x.fillStyle = '#1b1712'; for (let i = a; i <= b; i++) { const X = i - a, l = i % 10 === 0 ? 8 : i % 5 === 0 ? 6 : 4; x.fillRect(X - .09, 0, .18, l); x.fillRect(X - .09, H - l, .18, l); } x.font = F(4.6); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = Math.ceil(a / 10) * 10; i <= b; i += 10) x.fillText(unit === 'mm' ? i : i / 10, i - a + (i === a && a === 0 ? 1.6 : 0), H / 2); }, 14); p.position.set(k * S + S / 2, th + .0002, 0); g.add(p); }
  return g;
}
/* Upright rule: zero at the bottom unless flip; faces +z */
export function uprightRule(L = 1, o = {}) { const r = rule(L, o), g = new T.Group(); r.rotation.set(Math.PI / 2, 0, 0); const h = new T.Group(); h.add(r); h.rotation.z = Math.PI / 2; g.add(h); if (o.flip) { h.rotation.z = -Math.PI / 2; h.position.y = L; } if (o.foot !== false) g.add(rbox(.07, .022, .045, .004, mats.dark, 0, .011, 0)); return g; }

/* ---------- Clamp stand: base, rod, one boss and clamp whose height you set ---------- */
export function stand(H = .6) { const g = group(rbox(.13, .014, .2, .008, mats.dark, 0, .007, .03), cyl(.006, H, mats.steel, { y: H / 2 })); const c = group(rbox(.026, .026, .026, .004, mats.dark), cyl(.0045, .11, mats.steel, { axis: 'z', z: .06 })); c.position.y = H * .85; g.add(c); g.clamp = c; return g; }
export function massDisc(kg, m = mats.brass) { const r = kg >= .5 ? .034 : kg >= .1 ? .019 : .011, h = kg / (Math.PI * r * r * 7800); return cyl(r, h, m, { y: h / 2 }); }

/* ---------- Things on the bench: each function registers an item with the lab ---------- */
const socketCols = { red: 0xd22b20, black: 0x1c1e22, yellow: 0xe9b31a, blue: 0x2457c5, green: 0x1f8a4c, white: 0xe8e8e8 };
export function socket(lab, id, parent, x, y, z, color = 'red', name = '') { const s = group(cyl(.0062, .009, M(socketCols[color], { roughness: .4 }), { y: .0045 }), cyl(.0025, .0094, mats.black, { y: .0047 })); s.position.set(x, y, z); parent.add(s); lab.term(id, s, { color, name }); return s; }

/* Digital multimeter. State s[id] = {r: range, blown: bool}. Sockets id.com, id.v, id.ma, id.a10. */
export const RANGES = [['off', 'Off'], ['600V', '600 V d.c.'], ['20V', '20 V d.c.'], ['2V', '2 V d.c.'], ['200mV', '200 mV d.c.'], ['2mA', '2 mA d.c.'], ['20mA', '20 mA d.c.'], ['200mA', '200 mA d.c.'], ['10A', '10 A d.c.'], ['200Ω', '200 Ω'], ['2kΩ', '2 kΩ'], ['20kΩ', '20 kΩ'], ['200kΩ', '200 kΩ']];
const FS = { '600V': [1, 600, 0], '20V': [1, 20, 2], '2V': [1, 2, 3], '200mV': [1e-3, 200, 1], '2mA': [1e-3, 2, 3], '20mA': [1e-3, 20, 2], '200mA': [1e-3, 200, 1], '10A': [1, 10, 2], '200Ω': [1, 200, 1], '2kΩ': [1e3, 2, 3], '20kΩ': [1e3, 20, 2], '200kΩ': [1e3, 200, 1] };
export function multimeter(lab, id, o = {}) {
  lab.init(id, { r: 'off', blown: false }); const g = new T.Group(), S = () => lab.s[id];
  g.add(rbox(.086, .032, .168, .01, M(0xf2b01c, { roughness: .5 }), 0, .016, 0), rbox(.076, .004, .158, .008, mats.dark, 0, .033, 0));
  const d = display(.062, .03, { digits: 5 }); d.position.set(0, .0355, -.052); g.add(d);
  const A = r => (RANGES.findIndex(q => q[0] === r) / RANGES.length) * Math.PI * 2;
  const face = panel(.074, .078, (x, W, H) => { x.fillStyle = '#24272d'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; RANGES.forEach(([r]) => { const a = A(r); x.fillStyle = r === 'off' ? '#fff' : /V/.test(r) ? '#9fc4ff' : /A/.test(r) ? '#ffc26b' : '#a7e8b5'; x.font = F(4.3, 700); x.fillText(r === 'off' ? 'OFF' : r, W / 2 + Math.sin(a) * 30.5, H / 2 - Math.cos(a) * 30); x.fillRect(W / 2 + Math.sin(a) * 22 - .5, H / 2 - Math.cos(a) * 22 - .5, 1, 1); }); }, 14); face.position.set(0, .0353, .004); g.add(face);
  const knob = group(cyl(.0165, .009, mats.black, { y: .0045 }), box(.003, .003, .015, mats.white, 0, .0095, -.007)); knob.position.set(0, .035, .004); g.add(knob);
  const sk = [['a10', -.029, 'red', '10A'], ['ma', -.0097, 'red', 'mA'], ['com', .0097, 'black', 'COM'], ['v', .029, 'red', 'VΩ']]; for (const [k, x, c, t] of sk) { socket(lab, `${id}.${k}`, g, x, .034, .066, c, `${t} socket`); const l = label(t, 4.4); l.position.set(x, .0356, .0525); g.add(l); }
  const net = () => { const r = S().r, n = [], e = lab.err(id, .004); if (/V$/.test(r)) n.push({ t: 'R', a: `${id}.v`, b: `${id}.com`, r: 1e7, id: `${id}V` }); else if (/mA$/.test(r) && !S().blown) n.push({ t: 'R', a: `${id}.ma`, b: `${id}.com`, r: { '2mA': 100, '20mA': 10, '200mA': 1 }[r] + .15, id: `${id}A` }); else if (r === '10A') n.push({ t: 'R', a: `${id}.a10`, b: `${id}.com`, r: .02, id: `${id}T` }); else if (/Ω$/.test(r)) n.push({ t: 'V', a: `${id}.v`, b: `${id}.com`, e: .3, r: { '200Ω': 600, '2kΩ': 3e3, '20kΩ': 3e4, '200kΩ': 3e5 }[r], id: `${id}O` }); void e; return n; };
  /* the reading in SI before rounding, or null */
  const raw = () => { const r = S().r, q = lab.sol; if (!q || r === 'off') return null; const k = 1 + lab.err(id, /V$/.test(r) ? .003 : /Ω/.test(r) ? .004 : .006); if (/V$/.test(r)) return q.v(`${id}.v`, `${id}.com`) * k; if (/mA$/.test(r)) return S().blown ? 0 : q.i(`${id}A`) * k; if (r === '10A') return q.i(`${id}T`) * k; const v = q.v(`${id}.v`, `${id}.com`), i = -q.i(`${id}O`); return i > 1e-10 ? v / i * k : 1e12; };
  const read = () => { const r = S().r; if (r === 'off') return { txt: '', val: null }; const [u, fs, dp] = FS[r], v = raw() / u; if (Math.abs(v) > fs * 1.0) return { txt: 'OL', val: null, unit: r.replace(/[\d.]/g, '') }; const j = (Math.sin(lab.clock * 7.3 + id.length) > .72 ? 1 : 0) * 10 ** -dp * (Math.abs(v) > 3 * 10 ** -dp ? 1 : 0); const t = (v + j).toFixed(dp); return { txt: /^-0\.?0*$/.test(t) ? t.slice(1) : t, val: +t * u, unit: r.replace(/[\d.]/g, '') }; };
  return lab.item({ id, name: o.name || 'Multimeter', obj: g, at: o.at || [0, 0], move: true, tray: o.tray, focus: { dir: [0, 1, .28], dist: .27 }, net, read, raw, live: () => S().r !== 'off',
    controls: () => [{ type: 'select', label: 'Dial', options: RANGES, get: () => S().r, set: v => { S().r = v; } }, ...(S().blown ? [{ type: 'button', label: 'Replace the fuse', do: () => { S().blown = false; } }] : [])],
    sync() { knob.rotation.y = -A(S().r); const i = lab.sol?.i(`${id}A`) || 0; if (Math.abs(i) > .5 && !S().blown) { S().blown = true; lab.flag('fuse', 'You have just blown the fuse in the milliamp socket. More than its limit went through it. Start on the 10 A range and socket, then move down if the reading is small enough.', 3); } const t = read(); d.set(t.txt, t.unit || ''); } });
}
/* Low-voltage d.c. supply with a knob, 0 to max volts. Sockets id.p and id.n. s[id] = {v, on} */
export function supply(lab, id, o = {}) {
  const max = o.max || 12; lab.init(id, { v: 0, on: false, trip: false }); const S = () => lab.s[id], g = new T.Group();
  g.add(rbox(.17, .085, .13, .008, M(0x4a5262, { roughness: .5 }), 0, .0425, 0)); const f = panel(.16, .076, (x, W, H) => { x.fillStyle = '#e9ebef'; x.fillRect(0, 0, W, H); x.fillStyle = '#23262c'; x.font = F(5.4, 700); x.textAlign = 'left'; x.fillText('D.C. supply', 34, 10); x.textAlign = 'center'; x.font = F(4.6); for (let i = 0; i <= 6; i++) { const a = (-135 + 45 * i) * Math.PI / 180; x.fillText(String(max / 6 * i), 58 + Math.sin(a) * 20, 40 - Math.cos(a) * 20); } x.fillText('volts', 58, 66); x.fillText('off', 19, 62); x.fillText('on', 19, 24); x.fillText('+', 108, 25); x.fillText('−', 138, 25); }, 10, { upright: true }); f.position.set(0, .043, .0657); g.add(f);
  const k = group(cyl(.013, .012, mats.black, { axis: 'z', z: .006 }), box(.002, .011, .002, mats.white, 0, .006, .0125)); k.position.set(-.022, .041, .066); g.add(k); const sw = box(.012, .02, .008, mats.red, -.061, .041, .068); g.add(sw); const lamp = ball(.003, M(0x551010, { emissive: 0xff2a1a, emissiveIntensity: 0 }), -.061, .07, .067); g.add(lamp);
  for (const [n, x, c, t] of [['p', .028, 'red', 'Red + socket'], ['n', .058, 'black', 'Black − socket']]) { const h = new T.Group(); h.position.set(x, .038, .066); h.rotation.x = Math.PI / 2; g.add(h); socket(lab, `${id}.${n}`, h, 0, 0, 0, c, t); }
  return lab.item({ id, name: o.name || 'Power supply', obj: g, at: o.at || [0, 0], move: true, tray: o.tray, focus: { dir: [0, .3, 1], dist: .34, up: .042 },
    net: () => S().on && !S().trip ? [{ t: 'V', a: `${id}.p`, b: `${id}.n`, e: S().v, r: o.r || .12, id: `${id}S` }] : [],
    controls: () => [{ type: 'toggle', label: 'Switched on', get: () => S().on, set: v => { S().on = v; S().trip = false; lab.log(v ? 'supply on' : 'supply off'); } }, { type: 'slider', label: 'Voltage knob', min: 0, max, step: max / 240, get: () => S().v, set: v => { S().v = v; } }],
    sync() { k.rotation.z = -(-135 + 270 * S().v / max) * Math.PI / 180; sw.rotation.x = S().on ? .3 : -.3; const i = Math.abs(lab.sol?.i(`${id}S`) || 0); if (S().on && !S().trip && i > (o.trip || 5)) { S().trip = true; lab.flag('short', 'The supply has cut out. Its two sockets are joined by almost nothing, which is a short circuit. Switch off, find the lead that does it, then switch on again.', 3); } lamp.material.emissiveIntensity = S().on && !S().trip ? 2 : 0; } });
}
/* Micrometer screw gauge, 0 to 25 mm. s[id] = {gap (mm), on: what is between the jaws, force}. o.things() gives [[key, name, true thickness in mm], …]. */
export function micrometer(lab, id, o = {}) {
  const zero = o.zero ?? [-.03, -.02, .02, .03, .04][Math.floor(lab.rnd(id + 'z') * 5)]; lab.init(id, { gap: 4 + lab.rnd(id + 'g') * 3, on: '', tight: false }); const S = () => lab.s[id], g = new T.Group(), b = new T.Group(); g.add(b); b.position.y = .021;
  const frame = new T.Mesh(new T.TorusGeometry(.021, .0042, 12, 40, Math.PI), M(0x3f5f8f, { roughness: .4, metalness: .3 })); frame.rotation.z = Math.PI; frame.rotation.y = 0; frame.position.set(-.0125, 0, 0); frame.castShadow = true; b.add(frame); b.rotation.x = -Math.PI / 2; b.position.y = .0075;
  b.add(cyl(.0033, .009, mats.steel, { axis: 'x', x: -.0295 })); b.children.at(-1).position.x = -.0295;
  const AN = -.025; const sleeveTex = paint(2048, 1024, (x, W, H) => { x.fillStyle = '#dfe3e8'; x.fillRect(0, 0, W, H); const k = W / 40; x.fillStyle = '#14161a'; const y = H * .5; x.fillRect(k * 5, y - 2, W, 4); x.font = F(46, 700); x.textAlign = 'center'; for (let i = 0; i <= 50; i++) { const X = (8 + i / 2) * k; if (i % 2 === 0) { x.fillRect(X - 2, y - (i % 10 === 0 ? 74 : 52), 4, i % 10 === 0 ? 74 : 52); if (i % 10 === 0) x.fillText(i / 2, X, y - 86); } else x.fillRect(X - 2, y, 4, 52); } });
  const sleeve = new T.Mesh(tubeAlongX(.0045, .04), new T.MeshStandardMaterial({ map: sleeveTex, roughness: .45, metalness: .25 })), SL0 = .0165; sleeve.position.set(SL0 + .012, 0, 0); b.add(sleeve);
  const thTex = paint(1024, 2048, (x, W, H) => { x.fillStyle = '#cfd4da'; x.fillRect(0, 0, W, H); x.fillStyle = '#14161a'; x.font = F(44, 700); x.textBaseline = 'middle'; for (let i = 0; i < 50; i++) { const y = H - (i / 50) * H, l = i % 5 === 0 ? W * .2 : W * .13; x.fillRect(0, y - 2.5, l, 5); if (i === 0) x.fillRect(0, 0, l, 2.5); if (i % 5 === 0) for (const yy of i === 0 ? [y, 0] : [y]) x.fillText(i, W * .23, yy + 2); } x.fillStyle = '#9aa0a9'; for (let y = 0; y < H; y += 10) x.fillRect(W * .48, y, W * .5, 4); });
  const th = new T.Group(), body = new T.Mesh(tubeAlongX(.0062, .026, .0049), new T.MeshStandardMaterial({ map: thTex, roughness: .4, metalness: .3 })); body.castShadow = true; body.position.x = .013; th.add(body, cyl(.0062, .0004, mats.steel, { axis: 'x', x: .026 }), cyl(.0038, .012, mats.steel, { axis: 'x', x: .032 })); b.add(th);
  const spindle = cyl(.0033, .04, mats.steel, { axis: 'x' }); b.add(spindle); const held = new T.Group(); b.add(held); if (o.held) held.add(o.held());
  const things = () => o.things ? o.things() : [], thick = () => things().find(t => t[0] === S().on)?.[2] ?? 0, shown = () => S().gap + zero;
  const ctl = () => [{ type: 'select', label: 'Between the jaws', options: [['', 'Nothing'], ...things().map(t => [t[0], t[1]])], get: () => S().on, set: v => { S().on = v; const t = thick(); S().tight = false; if (S().gap < t + .8) S().gap = t + 1.2; } },
    { type: 'slider', label: 'Thimble', min: 0, max: 12, step: .01, get: () => S().gap, set: v => { const t = thick(), lo = t * .93; S().tight = false; if (v < t - 1e-6 && S().on) { v = Math.max(lo, v); lab.flag('squash', 'You are screwing the thimble down onto it by hand, which squashes it and gives too small a reading. Open it a little and finish with the ratchet.', 4); S().squash = true; } else S().squash = false; S().gap = Math.max(0, v); } },
    { type: 'button', label: 'Turn the ratchet until it clicks', do: () => { S().gap = thick(); S().tight = true; S().squash = false; lab.sound('ratchet'); if (S().on) lab.good('ratchet'); else { lab.good('zerocheck'); } } }];
  const it = lab.item({ id, name: o.name || 'Micrometer', obj: g, at: o.at || [0, 0], move: true, tray: o.tray, controls: ctl, zero, shown, focus: { dir: [0, 1, .12], dist: .05, off: [.0185, .008, 0] },
    sync() { const G = S().gap * mm; spindle.position.x = AN + G + .02; th.position.x = SL0 + shown() * mm; th.rotation.x = (shown() / .5 - .5) * Math.PI * 2; held.visible = !!S().on; held.position.x = AN + thick() * mm / 2; } });
  return it;
}
/* open cylinder along x: texture u runs along +x, v runs round it and v = 0.5 faces local +z. r0 narrows the left end. */
export function tubeAlongX(r, L, r0 = 0) { const g = new T.BufferGeometry(), P = [], U = [], I = [], nx = 12, na = 64; for (let i = 0; i <= nx; i++) for (let j = 0; j <= na; j++) { const u = i / nx, v = j / na, a = (v - .5) * 2 * Math.PI, k = r0 ? Math.min(1, u / .34) : 1, R = r0 ? r0 + (r - r0) * k : r; P.push((u - .5) * L, Math.sin(a) * R, Math.cos(a) * R); U.push(u, v); } for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }

/* Hand-held digital stopwatch. Space starts and stops it, so your own reaction time is in every reading. s[id] = {t0, acc, run} in ms */
export function stopwatch(lab, id, o = {}) {
  lab.init(id, { acc: 0, run: false }); const S = () => lab.s[id]; let t0 = 0; if (S().run) S().run = false; const g = new T.Group(); g.add(cyl(.032, .014, M(0x20242c, { roughness: .4 }), { y: .008 }), cyl(.029, .0145, M(0x39414f, { roughness: .4 }), { y: .0082 })); const d = display(.044, .019, { digits: 6, res: 14 }); d.position.y = .0158; g.add(d); const st = cyl(.005, .007, mats.red, { axis: 'z', z: -.033, y: .008, x: .012 }), rs = cyl(.005, .007, mats.steel, { axis: 'z', z: -.033, y: .008, x: -.012 }); g.add(st, rs);
  const ms = () => S().acc + (S().run ? performance.now() - t0 : 0), txt = () => { const c = Math.floor(ms() / 10), m = Math.floor(c / 6000); return `${m}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };
  const go = () => { if (S().run) { S().acc = ms(); S().run = false; o.onStop?.(S().acc / 1000); } else { t0 = performance.now(); S().run = true; o.onStart?.(); } lab.sound('tick'); lab.refresh(); }, reset = () => { S().acc = 0; S().run = false; lab.refresh(); };
  lab.keys[' '] = go; lab.keys.r = reset;
  return lab.item({ id, name: o.name || 'Stopwatch', obj: g, at: o.at || [0, 0], move: true, tray: o.tray, focus: { dir: [0, 1, .2], dist: .15 }, seconds: () => Math.floor(ms() / 10) / 100, running: () => S().run, live: () => S().run, hud: () => txt(),
    controls: () => [{ type: 'button', label: S().run ? 'Stop (space)' : 'Start (space)', now: true, do: go }, { type: 'button', label: 'Reset (R)', do: reset }], sync() { d.set(txt()); }, tick() { if (S().run) { d.set(txt()); lab.dirty(); } } });
}
/* Top-pan balance reading to 0.1 g. o.load() returns the mass on the pan in kg, o.things [[key,name]] to choose from. */
export function balance(lab, id, o = {}) {
  lab.init(id, { on: false, tare: 0, pan: '' }); const S = () => lab.s[id], g = new T.Group(); g.add(rbox(.17, .04, .21, .01, M(0xe7e9ec), 0, .02, 0), cyl(.062, .008, mats.steel, { y: .048, z: -.03 }), cyl(.02, .01, mats.dark, { y: .04, z: -.03 })); const d = display(.07, .022, { digits: 6 }); d.position.set(0, .0408, .075); g.add(d); const pan = new T.Group(); pan.position.set(0, .052, -.03); g.add(pan);
  const drift = o.zero ?? 0, val = () => { const m = (o.load?.(S().pan) || 0) * 1000 + drift; return Math.round((m - S().tare) * 10) / 10; };
  return lab.item({ id, name: o.name || 'Balance', obj: g, pan, at: o.at || [0, 0], move: true, tray: o.tray, grams: () => S().on ? val() : null, focus: { dir: [0, 1, .5], dist: .3 }, live: () => false,
    controls: () => [{ type: 'toggle', label: 'Switched on', get: () => S().on, set: v => { S().on = v; if (v) S().tare = 0; } }, { type: 'button', label: 'Zero (tare)', do: () => { S().tare = (o.load?.(S().pan) || 0) * 1000 + drift; lab.good('tare'); } }, ...(o.things ? [{ type: 'select', label: 'On the pan', options: [['', 'Nothing'], ...o.things()], get: () => S().pan, set: v => { S().pan = v; } }] : [])], sync() { d.set(S().on ? val().toFixed(1) : '', S().on ? 'g' : ''); o.onSync?.(S().pan, pan); } });
}

/* what a set of multimeters is showing, for truth(): volts, amps or ohms as displayed (null if none is on that kind of range) */
export const metered = (lab, ids, kind) => { for (const i of ids) { const it = lab.items.get(i); if (it.in() && new RegExp((kind === 'A' ? 'm?A' : kind === 'V' ? 'm?V' : 'k?Ω') + '$').test(lab.s[i].r)) return it.read().val; } return null; };
/* decimal places and tolerance that go with the range in use, written in `unit` */
export const meterDp = (lab, ids, kind, unit) => { for (const i of ids) { const r = lab.s[i].r; if (FS[r] && new RegExp((kind === 'A' ? 'm?A' : kind === 'V' ? 'm?V' : 'k?Ω') + '$').test(r)) { const u = { m: 1e-3, k: 1e3 }[unit.length > 1 ? unit[0] : ''] || 1; return Math.max(0, FS[r][2] - Math.round(Math.log10(FS[r][0])) + Math.round(Math.log10(u))); } } return null; };
export const meterTol = (lab, ids, kind) => { for (const i of ids) { const r = lab.s[i].r; if (FS[r] && new RegExp((kind === 'A' ? 'm?A' : kind === 'V' ? 'm?V' : 'k?Ω') + '$').test(r)) return FS[r][0] * 10 ** -FS[r][2] * 2.5; } return kind === 'A' ? .02 : .02; };
/* crocodile clip, jaws pointing down at its origin, with a socket on its tail */
export function croc(lab, id, color = 'red', name = '') { const c = color === 'red' ? mats.red : mats.black, g = group(box(.0045, .012, .0035, mats.steel, 0, .006, .0012), box(.0045, .012, .0035, mats.steel, 0, .006, -.0012)); const b = cyl(.0052, .03, c, { y: .025, r2: .0062 }); g.add(b); const h = new T.Group(); h.position.set(0, .04, 0); g.add(h); socket(lab, id, h, 0, 0, 0, color, name); g.rotation.x = .5; return g; }
/* “4% above the accepted value” */
export const offBy = (v, t, what = 'the accepted value') => { const e = Math.abs(v / t - 1) * 100; return e < 1 ? `within 1% of ${what}` : `${e.toFixed(0)}% ${v > t ? 'above' : 'below'} ${what}`; };
