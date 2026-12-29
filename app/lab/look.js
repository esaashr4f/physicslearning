/* How the bench is lit and drawn. While something moves each frame is drawn once. When the bench is still, frames with slightly
   different light, eye and sub-pixel positions are averaged, which gives soft window shadows, contact shadows, smooth edges and a
   shallow depth of field at almost no cost. */
import * as T from './three.module.min.js';
let room = null;
const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(u, import.meta.url); });
export async function loadRoom() {
  if (room) return room; const [bg, li, w, n, r] = await Promise.all(['room.jpg', 'room-light.png', 'teak-diff.jpg', 'teak-nor.jpg', 'teak-roug.jpg'].map(img));
  const tx = (i, srgb) => { const t = new T.Texture(i); if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; return t; };
  /* light map: top half colour, bottom half a shared exponent */
  const W = li.width, H = li.height / 2, c = document.createElement('canvas'); c.width = W; c.height = H * 2; const x = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); x.drawImage(li, 0, 0); const d = x.getImageData(0, 0, W, H * 2).data, f = new Float32Array(W * H * 4); for (let y = 0; y < H; y++) for (let k = 0; k < W; k++) { const i = (y * W + k) * 4, e = 2 ** (d[((y + H) * W + k) * 4] - 128) / 255, o = ((H - 1 - y) * W + k) * 4; for (let q = 0; q < 3; q++) f[o + q] = Math.min(14, d[i + q] * e); f[o + 3] = 1; }
  const env = new T.DataTexture(f, W, H, T.RGBAFormat, T.FloatType); env.mapping = T.EquirectangularReflectionMapping; env.magFilter = env.minFilter = T.LinearFilter; env.needsUpdate = true; const B = new T.Texture(bg); B.mapping = T.EquirectangularReflectionMapping; B.colorSpace = T.SRGBColorSpace; B.needsUpdate = true;
  return room = { bg: B, env, wood: tx(w, true), woodN: tx(n), woodR: tx(r) };
}
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export class Look {
  constructor(r, scene, cam) {
    this.r = r; this.s = scene; this.cam = cam; this.max = 72; this.n = 0; const o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }; this.rt = new T.WebGLRenderTarget(4, 4, { ...o, samples: 4 }); this.a = new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false }); this.b = new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false });
    /* the window, and the sky and ceiling. The second light only throws shadows once the picture is settling */
    const sun = this.sun = new T.DirectionalLight(0xfff1de, 2.5), dome = this.dome = new T.DirectionalLight(0xf2f6ff, 1.25); for (const l of [sun, dome]) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -1.15, right: 1.15, top: .95, bottom: -.95, near: .3, far: 6 }); l.shadow.bias = -.0003; l.shadow.normalBias = .0012; scene.add(l, l.target); } sun.shadow.radius = 5; dome.shadow.radius = 9; this.tight = null;
    const vs = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }'; this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.qs = new T.Scene(); this.qs.add(this.q);
    this.mix = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u; uniform sampler2D p, c; uniform float w; void main(){ vec4 k = min(texture2D(c, u), vec4(24.)); gl_FragColor = mix(texture2D(p, u), k, w); }', uniforms: { p: { value: null }, c: { value: null }, w: { value: 1 } }, depthTest: false, depthWrite: false });
    this.out = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u; uniform sampler2D c; void main(){ gl_FragColor = vec4(texture2D(c, u).rgb, 1.); vec2 d = u - .5; gl_FragColor.rgb *= 1. - dot(d, d) * .22;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n vec3 g = gl_FragColor.rgb; g = mix(g, g * g * (3. - 2. * g), .42); float l = dot(g, vec3(.2126, .7152, .0722)); gl_FragColor.rgb = clamp(mix(vec3(l), g, 1.06), 0., 1.);\n}', uniforms: { c: { value: null } }, depthTest: false, depthWrite: false }); this.v = new T.Vector3();
  }
  get done() { return this.n >= this.max; }
  size(w, h) { this.W = w; this.H = h; for (const t of [this.rt, this.a, this.b]) t.setSize(w, h); this.n = 0; }
  /* soft: undefined = something moved, start again; 1 = keep refining; 2 = a display changed, blend it in quickly */
  frame(soft) {
    if (!soft) this.n = 0; const n = this.n, c = this.cam, r = this.r; const D = c.userData.d || 1; let w = 1 / (n + 1); if (soft === 2) { this.hold = 14; } if (this.hold > 0 && n > 4) { this.hold--; w = Math.max(w, .22); }
    const j = n % this.max, h1 = halton(j + 1, 2), h2 = halton(j + 1, 3), h3 = halton(j + 1, 5), h4 = halton(j + 1, 7);
    /* shadows follow what you are looking at, so they stay crisp when you lean in */
    const t = this.v.copy(c.userData.t || this.v.set(0, 0, 0)), ext = Math.min(1.15, Math.max(.12, D * .95)); for (const l of [this.sun, this.dome]) if (Math.abs(l.shadow.camera.right - ext) > ext * .02) { Object.assign(l.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext }); l.shadow.camera.updateProjectionMatrix(); l.shadow.normalBias = .0012 * ext; } const tx = Math.max(-1.1 + ext, Math.min(1.1 - ext, t.x)) || 0;
    this.sun.target.position.set(tx, 0, t.z * (ext < 1 ? 1 : 0)); this.dome.target.position.copy(this.sun.target.position); const sj = n ? .75 : 0; this.sun.position.set(-1.9, 1.75 + (h1 - .5) * sj, .75 + (h2 - .5) * sj * 1.7).add(this.sun.target.position);
    if (n === 0) this.dome.position.set(.35, 2.4, .5).add(this.dome.target.position); else { const u = h3, a = 2 * Math.PI * h4, R = Math.sqrt(u) * .97; this.dome.position.set(R * Math.cos(a), Math.sqrt(1 - R * R), R * Math.sin(a)).multiplyScalar(2.6).add(this.dome.target.position); } this.dome.intensity = n === 0 ? 1.15 : 1.15 / Math.max(.3, this.dome.position.clone().sub(this.dome.target.position).normalize().y);
    this.sun.shadow.radius = n ? 2 : 5; this.dome.shadow.radius = n ? 2 : 9;
    const px = c.position.clone(), qx = c.quaternion.clone(), ux = c.up.clone(); if (n) { c.up.set(0, 1, 0).applyQuaternion(qx); /* keeps the picture from twisting when looking straight down */ c.setViewOffset(this.W, this.H, h1 - .5, h2 - .5, this.W, this.H); const ap = Math.min(.0018, D * .0022), a = 2 * Math.PI * h2, R = Math.sqrt(h1) * ap; c.translateX(R * Math.cos(a)); c.translateY(R * Math.sin(a)); c.lookAt(t); } else c.clearViewOffset(); c.updateMatrixWorld();
    r.setRenderTarget(this.rt); r.render(this.s, c); if (n) { c.position.copy(px); c.quaternion.copy(qx); c.up.copy(ux); c.clearViewOffset(); c.updateMatrixWorld(); }
    this.mix.uniforms.p.value = this.a.texture; this.mix.uniforms.c.value = this.rt.texture; this.mix.uniforms.w.value = w; this.q.material = this.mix; r.setRenderTarget(this.b); r.render(this.qs, this.qc); [this.a, this.b] = [this.b, this.a];
    this.out.uniforms.c.value = this.a.texture; this.q.material = this.out; r.setRenderTarget(null); r.toneMapping = T.AgXToneMapping; r.toneMappingExposure = 1.28; r.render(this.qs, this.qc); r.toneMapping = T.NoToneMapping; this.n = Math.min(this.max, n + 1); if (this.hold > 0) this.n = Math.min(this.n, this.max - 1);
  }
  dispose() { for (const t of [this.rt, this.a, this.b]) t.dispose(); }
}
