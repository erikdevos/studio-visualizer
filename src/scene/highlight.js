// Shows what you are about to grab: a crisp line around the real shape, plus a name tag.
// Yellow = one thing on its own, blue = a rack or stand that takes everything in it along, red = does not fit here.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { REG } from '../registry.js';

export const TINT = { one: '#ffd21f', rack: '#2fb4ff', bad: '#ff3b2e' };
/** "In Volca rack", "On 2-tier stand" */
export const where = (name) => `${/rack|bookcase/i.test(name) ? 'In' : 'On'} ${name}`;
const SEL = 5, HOV = 6;

const frag = `
uniform sampler2D tDiffuse, tMask; uniform vec2 px; uniform vec3 selC, hovC; varying vec2 vUv;
vec2 grow(float r) { vec2 m = vec2(0.); for (int i = 0; i < 16; i++) { float a = float(i) * 0.392699; m = max(m, texture2D(tMask, vUv + vec2(cos(a), sin(a)) * px * r).rg); } return m; }
void main() {
  vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 m = texture2D(tMask, vUv).rg;
  vec2 a = grow(4.6), b = grow(3.2), n = grow(1.6);
  float h = 1. - m.g, s = 1. - m.r;
  c = mix(c, hovC, m.g * .07); c = mix(c, vec3(0.), b.g * h * .5); c = mix(c, hovC, n.g * h);
  c = mix(c, selC, m.r * .1); c = mix(c, vec3(0.), a.r * s * .55); c = mix(c, selC, max(b.r, n.r) * s);
  gl_FragColor = vec4(c, 1.);
}`;

class OutlinePass extends Pass {
  constructor(stage) {
    super(); this.stage = stage; this.sel = this.hov = null; /* lists of objects */ this.enabled = false;
    this.mask = new THREE.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: false });
    const flat = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    this.mats = [flat(new THREE.Color(1, 0, 0)), flat(new THREE.Color(0, 1, 0))];
    this.uniforms = { tDiffuse: { value: null }, tMask: { value: this.mask.texture }, px: { value: new THREE.Vector2() }, selC: { value: new THREE.Color() }, hovC: { value: new THREE.Color() } };
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, depthTest: false, depthWrite: false }));
  }
  setSize(w, h) { this.mask.setSize(w, h); const k = this.stage.renderer.getPixelRatio(); this.uniforms.px.value.set(k / w, k / h); }
  render(r, write, read) {
    const { scene, camera } = this.stage, bg = scene.background, env = scene.environment, auto = r.autoClear, sh = r.shadowMap.autoUpdate, a = r.getClearAlpha(), cc = r.getClearColor(new THREE.Color());
    scene.background = null; r.autoClear = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.mask); r.setClearColor(0, 0); r.clear();
    [[this.sel, SEL], [this.hov, HOV]].forEach(([g, L], i) => {
      if (!g) return; for (const x of g) x.traverse((o) => { if (o.isMesh && !o.isLights) o.layers.enable(L); });
      camera.layers.set(L); scene.overrideMaterial = this.mats[i]; r.render(scene, camera); for (const x of g) x.traverse((o) => o.layers.disable(L));
    });
    camera.layers.set(0); scene.overrideMaterial = null; scene.background = bg; scene.environment = env; r.shadowMap.autoUpdate = sh; r.setClearColor(cc, a); r.autoClear = auto;
    this.uniforms.tDiffuse.value = read.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.quad.render(r);
  }
}

export class Highlight {
  constructor(studio) {
    this.st = studio; this.pass = new OutlinePass(studio.stage); studio.stage.composer.addPass(this.pass); studio.stage.resize();
    this.tags = ['sel', 'hov'].map((c) => { const e = document.createElement('div'); e.className = `tag ${c}`; e.hidden = true; document.body.append(e); return e; });
  }
  kind(it) { return REG.get(it.t).cat === 'stand' || this.st.objs.get(it.i)?.surfaces ? 'rack' : 'one'; }
  /** what the tag says; the second line tells what comes along */
  text(it) {
    const st = this.st, name = REG.get(it.t).name;
    if (this.kind(it) === 'rack') { const n = st.children(it.i).length; return [name, n ? `Moves with ${n} ${n > 1 ? 'items' : 'item'}` : 'Empty']; }
    return [name, it.p ? where(REG.get(st.item(it.p).t).name) : ''];
  }
  set(sel, hov, bad, note) {
    const st = this.st, P = this.pass, many = Array.isArray(sel) && sel.length > 1 ? sel : null; if (Array.isArray(sel)) sel = sel[0] || 0; if (many?.includes(hov) || many?.includes(st.item(hov)?.p)) hov = 0;
    const one = [sel, hov && hov !== sel ? hov : 0].map((i) => (i && st.item(i)) || null), obj = (i) => st.objs.get(i)?.group;
    this.items = one; [P.sel, P.hov] = one.map((it, i) => { const g = (!i && many ? many : it ? [it.i] : []).map(obj).filter(Boolean); return g.length ? g : null; }); P.enabled = !!(P.sel || P.hov);
    one.forEach((it, i) => {
      const e = this.tags[i]; e.hidden = !it || !st.state.view.tags; if (!it) return; const all = i === 0 && many, c = i === 0 && bad ? 'bad' : all ? 'one' : this.kind(it), kids = all ? st.state.items.filter((k) => many.includes(k.p)).length : 0, [a, b] = all ? [`${many.length} items`, kids ? `Moves with ${kids} more` : ''] : this.text(it);
      P.uniforms[i ? 'hovC' : 'selC'].value.setStyle(TINT[c], THREE.LinearSRGBColorSpace); e.dataset.kind = c; e.replaceChildren(a); const s = document.createElement('small'); s.textContent = i === 0 && bad ? 'No room here' : (i === 0 && note) || b; if (s.textContent) e.append(s);
    });
    this.place(); st.stage.touch();
  }
  /** keep the tags just above what they name */
  place() {
    if (!this.pass.enabled) return; const { camera, renderer, inset } = this.st.stage, R = renderer.domElement.getBoundingClientRect(), v = new THREE.Vector3(), B = new THREE.Box3(), at = [];
    [this.pass.sel, this.pass.hov].forEach((g, i) => {
      if (!g) return; B.makeEmpty(); for (const x of g) B.expandByObject(x); let top = 1e9, x0 = 1e9, x1 = -1e9;
      for (let k = 0; k < 8; k++) { v.set(k & 1 ? B.max.x : B.min.x, k & 2 ? B.max.y : B.min.y, k & 4 ? B.max.z : B.min.z).project(camera); const x = R.left + ((v.x + 1) / 2) * R.width, y = R.top + ((1 - v.y) / 2) * R.height; top = Math.min(top, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      const e = this.tags[i], w = e.offsetWidth / 2 + 8, h = e.offsetHeight; let x = Math.min(R.right - w, Math.max(R.left + (inset?.l || 0) + w, (x0 + x1) / 2)), y = Math.min(R.bottom - (inset?.b || 0) - 12, Math.max(R.top + 62 + h, top - 10));
      if (at[0] && Math.abs(at[0][0] - x) < at[0][2] + w && Math.abs(at[0][1] - y) < h + 6) y = at[0][1] + (y < at[0][1] ? -h - 8 : h + 8);
      at.push([x, y, w]); e.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
  }
}
