// Photo mode: a frame around what will be in the picture, a lens, background blur and a far sharper picture than the screen shows.
// A picture is the average of many: each one with the camera, the sun and the place in the lens moved a little. That gives smooth
// edges, soft shadows and real background blur without extra effects. Standing still, the screen sharpens in the same way.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ScenePass } from './stage.js';

/** name, width and height in pixels; `screen` has the shape of the window */
export const SIZES = { wide: ['16:9', 3840, 2160], square: ['Square', 2160, 2160], tall: ['Portrait', 2160, 2700], screen: ['Screen', 0, 0] };
/** focal length in mm, as on a full-frame camera along the longest side */
export const LENSES = { 24: 'Wide', 50: 'Normal', 85: 'Close-up' };
const SENSOR = 36, BLUR = 0.02 /* blur at infinity with the slider at its end, as a part of the longest side */, TURN = 12000, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const vertexShader = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
/** evenly spread numbers that stay evenly spread however many you take */
const spread = (i, a, b) => [(0.5 + i * a) % 1, (0.5 + i * b) % 1], disc = ([u, v]) => { const r = Math.sqrt(u), a = v * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)]; };

/** adds pictures up in a target of its own, at any size */
class Develop {
  constructor(stage) {
    this.stage = stage; const r = (this.r = stage.renderer), exact = r.extensions.has('EXT_color_buffer_float') && r.extensions.has('EXT_float_blend'), t = (type) => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false });
    this.pass = new ScenePass(stage, 0); this.sum = t(exact ? THREE.FloatType : THREE.HalfFloatType); this.mean = t(THREE.HalfFloatType); this.out = t(THREE.UnsignedByteType); this.cam = new THREE.PerspectiveCamera();
    const quad = (fragmentShader, o) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 } }, vertexShader, fragmentShader, depthTest: false, depthWrite: false, ...o }));
    this.add = quad('uniform sampler2D t; varying vec2 v; void main() { gl_FragColor = vec4(min(texture2D(t, v).rgb, 24.), 1.); }', { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    this.part = quad('uniform sampler2D t; uniform float k; varying vec2 v; void main() { gl_FragColor = vec4(texture2D(t, v).rgb * k, 1.); }', { blending: THREE.NoBlending });
    const b = stage.bloom; this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), b.strength, b.radius, b.threshold); this.finish = new OutputPass();
  }
  /** w, h: the picture; gw, gh: the same part of the screen, so lights glow as wide as they do there */
  size(w, h, gw, gh) { this.w = w; this.h = h; this.pass.setSize(w, h); for (const t of [this.sum, this.mean, this.out]) t.setSize(w, h); this.bloom.setSize(gw, gh); this.n = 0; }
  /** view: [width and height of the whole view, place of the picture in it], in pixels of the picture; blur: [radius of the lens in metres, distance that is sharp] */
  sample([W, H, X, Y], [lens, far], soft) {
    const r = this.r, st = this.stage, from = st.camera, c = this.cam, i = this.n++, auto = r.autoClear; c.fov = from.fov; c.near = from.near; c.far = from.far; c.aspect = W / H;
    const [jx, jy] = spread(i, 0.7548776662, 0.569840291), [lx, ly] = disc(spread(i, 0.8191725134, 0.6710436067)).map((v) => v * lens), px = H / 2 / Math.tan((c.fov * Math.PI) / 360) / far;
    c.quaternion.copy(from.quaternion); c.position.copy(from.position).add(new THREE.Vector3(lx, ly, 0).applyQuaternion(c.quaternion)); c.setViewOffset(W, H, X + jx - 0.5 - lx * px, Y + jy - 0.5 + ly * px, this.w, this.h); c.updateMatrixWorld();
    const sun = st.sun, at = sun.position.clone(), others = []; if (soft && sun.castShadow && sun.intensity > 0.05) { // the sun is a small disc in the sky
      const d = at.clone().sub(sun.target.position), a = new THREE.Vector3(0, 1, 0).cross(d).normalize(), b = d.clone().cross(a).normalize(), [sx, sy] = disc(spread(i, 0.5545497, 0.308517)), k = d.length() * 0.022;
      sun.position.addScaledVector(a, sx * k).addScaledVector(b, sy * k); st.scene.traverse((o) => { if (o.isLight && o !== sun && o.castShadow && o.shadow.autoUpdate) { o.shadow.autoUpdate = false; others.push(o); } }); r.shadowMap.needsUpdate = true;
    }
    this.pass.contact.spin(i * 0.618034); this.pass.valid = false; this.pass.draw(r, c, false); sun.position.copy(at); for (const o of others) o.shadow.autoUpdate = true;
    r.autoClear = false; r.setRenderTarget(this.sum); if (!i) { r.setClearColor('#000', 0); r.clear(); r.setClearColor('#000', 1); } this.add.material.uniforms.t.value = this.pass.mix.texture; this.add.render(r); r.autoClear = auto; r.setRenderTarget(null);
  }
  /** the average so far, with glow and colours, on the screen or kept in `out` */
  show(screen) {
    const r = this.r, u = this.part.material.uniforms; u.t.value = this.sum.texture; u.k.value = 1 / this.n; r.setRenderTarget(this.mean); this.part.render(r);
    this.bloom.strength = this.stage.bloom.strength; this.bloom.render(r, null, this.mean, 0, false); this.finish.renderToScreen = screen; this.finish.render(r, this.out, this.mean); r.setRenderTarget(null);
  }
  /** wait until the graphics card has caught up */
  ready() { const t = this.sum, B = t.texture.type === THREE.FloatType ? Float32Array : Uint16Array; return this.r.readRenderTargetPixelsAsync(t, 0, 0, 1, 1, new B(4)); }
  fits() { const r = this.r, gl = r.getContext(); for (const t of [this.pass.base, this.sum, this.mean, this.out]) { r.setRenderTarget(t); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false; } r.setRenderTarget(null); return gl.getError() !== gl.OUT_OF_MEMORY && !gl.isContextLost(); }
  async pixels() {
    const { w, h } = this, raw = new Uint8Array(w * h * 4); await this.r.readRenderTargetPixelsAsync(this.out, 0, 0, w, h, raw);
    const img = new ImageData(w, h); for (let y = 0; y < h; y++) img.data.set(raw.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(img, 0, 0); return c;
  }
  dispose() { for (const t of [this.pass.base, this.pass.mix, this.sum, this.mean, this.out]) t.dispose(); this.pass.contact.dispose(); this.pass.spill.dispose(); this.pass.quad.material.dispose(); for (const q of [this.add, this.part]) q.material.dispose(); this.bloom.dispose(); this.finish.dispose(); }
}

const store = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };
/** the kind of video this browser can make, or '' */
export const videoType = () => (window.MediaRecorder && HTMLCanvasElement.prototype.captureStream ? ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || '' : '');

export class Photo {
  /** onToggle: photo mode starts or stops; onFrame: the frame moved; onWork: busy saving, with how far (0 to 1) or null when done; onFocus: another point is sharp */
  constructor(studio, clock) { this.st = studio; this.clock = clock; this.on = false; this.size = 'wide'; this.lens = 50; this.blur = 0; this.light = 0; this.busy = this.film = null; this.onToggle = this.onFrame = this.onWork = this.onFocus = () => {}; addEventListener('visibilitychange', () => { if (document.hidden && this.film) this.cancel(); }); }
  get stage() { return this.st.stage; }

  // ------------------------------------------------------------ framing
  /** width and height of the picture in pixels; on a phone at most 2560 */
  get pixels() {
    const s = this.stage, [, a, b] = SIZES[this.size], W = s.host.clientWidth, H = s.host.clientHeight, px = Math.max(1, Math.min(3, devicePixelRatio)), w = a || W * px, h = b || H * px;
    const k = Math.min(1, s.renderer.capabilities.maxTextureSize / Math.max(w, h), matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700 ? 2560 / Math.max(w, h) : 1) * (this.less || 1); return [Math.round(w * k), Math.round(h * k)];
  }
  ahead() { return new THREE.Vector3(0, 0, -1).applyQuaternion(this.stage.camera.quaternion); }
  /** how far the sharp point is, straight ahead */
  get far() { const c = this.stage.camera; return Math.max(0.1, this.at.clone().sub(c.position).dot(this.ahead())); }
  /** the frame, as large as fits above the bar, and the lens that goes with it; the camera moves along so that what you look at keeps its size */
  layout(grow = 1) {
    if (!this.on) return; const s = this.stage, c = s.camera, W = s.host.clientWidth, H = s.host.clientHeight, b = s.inset.b, m = W > 700 ? 16 : 8, [pw, ph] = this.pixels, k = Math.min((W - 2 * m) / pw, (H - b - 2 * m) / ph), w = pw * k, h = ph * k; this.box = { x: (W - w) / 2, y: (H - b - h) / 2, w, h };
    const was = H / 2 / Math.tan((c.fov * Math.PI) / 360), now = (Math.max(w, h) * this.lens) / SENSOR, f = (now / w / (this.q || was / w)) / grow; this.q = now / w; c.fov = (Math.atan(H / 2 / now) * 360) / Math.PI;
    if (Math.abs(f - 1) > 1e-4) { const d = this.far * f, t = s.controls.target; c.position.sub(this.at).multiplyScalar(f).add(this.at); t.copy(c.position).addScaledVector(this.ahead(), d); s.controls.dirty = true; }
    s.applyInset(); s.look(); this.onFrame(this.box);
  }
  set(k, v) { this[k] = v; if (k === 'light') this.stage.renderer.toneMappingExposure = this.was.light * 2 ** v; if (k === 'size' || k === 'lens') this.layout(); else this.stage.look(1); }
  focus(x, y) { const C = this.stage.controls, p = C.grab(x, y); if (p) { this.at = p.clone(); this.stage.look(1); this.onFocus(x, y); } }

  start() {
    if (this.on) return; const st = this.st, s = this.stage, C = s.controls, c = s.camera; st.select(0); st.connect(null); st.hover = 0; st.showFrame(); st.ring.visible = false; s.sharpen();
    if (s.flight) { c.position.copy(s.flight.A); C.target.copy(s.flight.B); s.flight = null; } C.halt(); C.keys.clear(); C.aim(); const H = s.host.clientHeight, free = [s.host.clientWidth - s.inset.l, H - s.inset.b];
    this.was = { p: c.position.clone(), t: C.target.clone(), fov: c.fov, light: s.renderer.toneMappingExposure, far: C.far, box: C.box.clone(), tool: C.tool, tap: C.onTap }; this.at = (C.hit(...C.middle()) || C.target).clone(); this.q = 0;
    C.tool = 'turn'; C.el.dataset.tool = 'turn'; C.tapping = true; C.onTap = (e) => this.focus(e.clientX, e.clientY); C.far = 30; C.box = C.box.clone().expandByScalar(1.5); this.clock.hold = true; this.on = true; s.photo = this; this.n = 0; s.renderer.toneMappingExposure = this.was.light * 2 ** this.light;
    this.onToggle(true); const fit = () => { const { w, h } = this.box; return clamp(Math.min(w / free[0], h / free[1]), 0.4, 1.25); }; this.layout(); this.layout(fit()); s.touch();
  }
  stop() {
    if (!this.on) return; if (this.busy || this.film) return this.cancel(); const st = this.st, s = this.stage, C = s.controls, w = this.was; this.on = false; s.photo = null; this.clock.hold = false; this.dev?.dispose(); this.dev = null; st.ring.visible = true;
    C.halt(); C.g = null; C.tool = w.tool; C.el.dataset.tool = w.tool || ''; C.tapping = false; C.onTap = w.tap; C.far = w.far; C.box = w.box; s.renderer.toneMappingExposure = w.light; s.camera.fov = w.fov; s.camera.position.copy(w.p); C.target.copy(w.t); C.mode(null); this.onToggle(false); C.dirty = true; C.update(); s.touch();
  }
  cancel() { if (this.busy) this.busy.stop = true; if (this.film) { this.film.stop = true; this.film.rec.stop(); } }

  // ------------------------------------------------------------ on screen
  /** radius of the lens, so that the blur looks the same with every lens */
  get lensing() { return [(BLUR * this.blur ** 1.5 * this.far * SENSOR) / this.lens, this.far]; }
  /** one frame of the screen; true when the picture is taken care of here */
  step(now) {
    const s = this.stage, r = s.renderer; if (this.busy) return true; if (this.film) { this.roll(now); return true; }
    if (s.dirty > 0 || s.coarse) { if (this.n) s.shade = Math.max(s.shade, 1); this.n = 0; return false; } if (now - s.drawn < 160) return true; const most = this.blur ? 64 : 24; if (this.n >= most) return true;
    const d = (this.dev ||= new Develop(s)), v = r.getDrawingBufferSize(new THREE.Vector2()), W = s.host.clientWidth, H = s.host.clientHeight, px = v.x / W; if (d.w !== v.x || d.h !== v.y) d.size(v.x, v.y, v.x, v.y); if (!this.n) d.n = 0;
    d.sample([W * px, H * px, (-s.inset.l / 2) * px, (s.inset.b / 2) * px], this.lensing, true); this.n++; if ((this.n >= 8 && this.n % 4 === 0) || this.n === most) d.show(true); return true;
  }

  // ------------------------------------------------------------ saving
  /** take the picture and hand it over as a download; resolves to [width, height], or null when stopped */
  async shoot() {
    if (this.busy || this.film || !this.on) return null; const s = this.stage, job = (this.busy = { stop: false }), C = s.controls; C.enabled = false; this.onWork(0); let done = null;
    try { for (this.less = 1; !done && !job.stop; this.less *= 0.7) { if (this.less < 0.3) throw new Error('This picture is too large for the graphics card'); done = await this.expose(job); } }
    finally { this.less = 1; this.busy = null; C.enabled = true; this.n = 0; if (this.dev) this.dev.w = 0; s.resize(); this.onWork(null); }
    return done;
  }
  /** one try at the current size; null when it does not fit in memory or was stopped */
  async expose(job) {
    const s = this.stage, d = (this.dev ||= new Develop(s)), [w, h] = this.pixels, b = this.box, k = w / b.w, px = s.renderer.getPixelRatio(), W = s.host.clientWidth, H = s.host.clientHeight, lens = this.lensing, n = this.blur ? clamp(Math.round((BLUR * this.blur ** 1.5 * Math.max(w, h)) ** 2 / 12), 64, 160) : 40;
    d.size(w, h, b.w * px, b.h * px); s.cosmos?.exact(w, h, k); if (!d.fits()) return null;
    for (let i = 0; i < n; i++) { d.sample([W * k, H * k, (b.x - s.inset.l / 2) * k, (b.y + s.inset.b / 2) * k], lens, true); await d.ready(); if (!i && !d.fits()) return null; if (job.stop) return null; this.onWork((i + 1) / (n + 1)); }
    d.show(false); const c = await d.pixels(), blob = await new Promise((ok) => c.toBlob(ok)); if (!blob) return null; if (job.stop) return null; this.blob = blob; store(blob, `my-studio-${w}x${h}.png`); return [w, h];
  }

  // ------------------------------------------------------------ turntable
  /** one turn around the desk as a video, with the lights running; resolves to the file type, or null when stopped */
  turntable() {
    const type = videoType(), s = this.stage, c = s.camera; if (!type || this.busy || this.film || !this.on) return Promise.resolve(null);
    const { w, h } = this.box, long = Math.min(1920, Math.max(w, h) * s.density()), k = long / Math.max(w, h), cv = document.createElement('canvas'); cv.width = 2 * Math.round((w * k) / 2); cv.height = 2 * Math.round((h * k) / 2);
    const near = this.far < 1.2, mid = near ? this.at.clone() : this.st.bounds().getCenter(new THREE.Vector3()), rec = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 16e6 }), parts = [], C = s.controls;
    return new Promise((ok) => {
      const f = (this.film = { rec, cv, x: cv.getContext('2d', { alpha: false }), mid, p: c.position.clone(), q: c.quaternion.clone(), t: C.target.clone(), t0: 0, stop: false }); s.fixed = k; s.resize(); C.enabled = false; this.clock.hold = false; this.onWork(0);
      rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      rec.onstop = () => { this.film = null; s.fixed = 0; this.clock.hold = true; c.position.copy(f.p); c.quaternion.copy(f.q); C.target.copy(f.t); c.updateMatrixWorld(); C.enabled = true; C.dirty = true; s.resize(); this.onWork(null); if (f.stop) return ok(null); const ext = type.includes('mp4') ? 'mp4' : 'webm'; this.blob = new Blob(parts, { type: type.split(';')[0] }); store(this.blob, `my-studio.${ext}`); ok(ext); };
    });
  }
  roll(now) {
    const f = this.film, s = this.stage, c = s.camera, r = s.renderer, b = this.box; if (f.rec.state === 'inactive' && f.t0) return; if (!f.t0) f.t0 = now;
    const k = Math.min(1, (now - f.t0) / TURN), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), k * Math.PI * 2); c.position.copy(f.p).sub(f.mid).applyQuaternion(q).add(f.mid); c.quaternion.copy(f.q).premultiply(q); c.updateMatrixWorld(); s.walls.see(c); s.top.see(c, s.roomOn);
    s.dirty = 0; s.composer.render(); const px = r.domElement.width / s.host.clientWidth; f.x.drawImage(r.domElement, b.x * px, b.y * px, b.w * px, b.h * px, 0, 0, f.cv.width, f.cv.height); if (f.rec.state === 'inactive') f.rec.start(); this.onWork(k); if (k === 1) f.rec.stop();
  }
}
