// A sharper picture once the view stands still. The room is drawn a number of times more, each time with the camera and the sun
// moved a hair, and the average gives smooth edges and soft shadows. Only the room: the lights of the gear go on top as always,
// so it also works while they run. Photo mode does the same in photo.js, for the picture as a whole.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { Contact } from './contact.js';
import { AROUND } from './stage.js';
import { Air } from './air.js';

/** evenly spread numbers that stay evenly spread however many you take */
export const spread = (i, a, b) => [(0.5 + i * a) % 1, (0.5 + i * b) % 1], disc = ([u, v]) => { const r = Math.sqrt(u), a = v * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)]; };
/** draw with the sun in another place on its small disc in the sky; the shadows of other lights stay as they are */
export function softly(stage, i, draw, size = 0.022) {
  const sun = stage.sun, at = sun.position.clone(), others = [];
  if (sun.castShadow && sun.intensity > 0.05) {
    const d = at.clone().sub(sun.target.position), a = new THREE.Vector3(0, 1, 0).cross(d).normalize(), b = d.clone().cross(a).normalize(), [sx, sy] = disc(spread(i, 0.5545497, 0.308517)), k = d.length() * size;
    sun.position.addScaledVector(a, sx * k).addScaledVector(b, sy * k); stage.scene.traverse((o) => { if (o.isLight && o !== sun && o.castShadow && o.shadow.autoUpdate) { o.shadow.autoUpdate = false; others.push(o); } }); stage.renderer.shadowMap.needsUpdate = true;
  }
  draw(); sun.position.copy(at); for (const o of others) o.shadow.autoUpdate = true;
}

export class Still {
  /** pass: the ScenePass this is for */
  constructor(stage, pass) { this.stage = stage; this.pass = pass; this.n = 0; this.k = 0; /* how much of it you see, 0 to 1 */ this.used = false; }
  init() {
    const r = this.stage.renderer, exact = r.extensions.has('EXT_color_buffer_float') && r.extensions.has('EXT_float_blend'), t = (type) => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false });
    this.shot = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); this.contact = new Contact(); this.air = new Air(); this.sum = t(exact ? THREE.FloatType : THREE.HalfFloatType); this.mean = t(THREE.HalfFloatType); this.cam = new THREE.PerspectiveCamera();
    const quad = (main, o) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null }, beam: { value: null }, b_: { value: 0 }, ao: { value: null }, k: { value: 0 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D t, ao, beam; uniform float k, b_; varying vec2 v; ${AROUND} void main() { ${main} }`, depthTest: false, depthWrite: false, ...o }));
    this.add = quad('vec4 b = texture2D(t, v); gl_FragColor = vec4(min(around(b, ao, v, k) + (b_ > 0. ? texture2D(beam, v).rgb : vec3(0.)), 24.), b.a);', { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }); this.part = quad('gl_FragColor = texture2D(t, v) * k;', { blending: THREE.NoBlending });
  }
  /** start again, because something changed */
  reset() { this.n = this.k = 0; this.used = false; }
  /** start again, but keep what there is until the new one is good enough: for small changes, such as the hands of a clock */
  renew() { this.n = 0; this.used = true; }
  sample(most) {
    if (!this.shot) this.init(); const s = this.stage, r = s.renderer, { width: w, height: h } = this.pass.base, c = this.cam, f = s.camera, i = this.n, px = w / s.host.clientWidth; if (this.sum.width !== w || this.sum.height !== h) { for (const t of [this.shot, this.contact, this.air, this.sum, this.mean]) t.setSize(w, h); this.contact.px.set(1 / w, 1 / h); } if (this.contact.find.material.defines.N !== s.contacts.find.material.defines.N) this.contact.samples(s.contacts.find.material.defines.N);
    const [jx, jy] = spread(i, 0.7548776662, 0.569840291), W = s.host.clientWidth * px, H = s.host.clientHeight * px; Object.assign(c, { fov: f.fov, near: f.near, far: f.far, aspect: f.aspect }); c.position.copy(f.position); c.quaternion.copy(f.quaternion); c.setViewOffset(W, H, (-s.inset.l / 2) * px + jx - 0.5, (s.inset.b / 2) * px + jy - 0.5, W, H); c.updateMatrixWorld();
    const auto = r.autoClear; this.contact.spin(i * 0.618034); s.gloss.spin(i * 0.381966); softly(s, i, () => this.pass.room(r, c, this.shot), 0.01); /* smaller than in a photo: the picture should not change too much once you let go */ s.gloss.spin(0); if (s.contact) this.contact.render(r, this.shot.depthTexture, c, this.shot.texture); this.air.spin(i * 0.754878); this.air.beams(r, this.shot.depthTexture, c, s, s.haze);
    r.autoClear = false; r.setRenderTarget(this.sum); if (!i) { r.setClearColor('#000', 0); r.clear(); r.setClearColor('#000', 1); } const u = this.add.material.uniforms; u.t.value = this.shot.texture; u.ao.value = this.contact.out.texture; u.beam.value = this.air.beam.texture; u.b_.value = +this.air.lit; u.k.value = s.contact ? 0.9 : 0; this.add.render(r); this.n++; this.used = true;
    if (this.n >= 6) { const p = this.part.material.uniforms; p.t.value = this.sum.texture; p.k.value = 1 / this.n; r.setRenderTarget(this.mean); this.part.render(r); this.k = Math.max(this.k, Math.min(1, (this.n - 5) / (Math.min(18, most) - 5))); } r.autoClear = auto; r.setRenderTarget(null);
  }
}
