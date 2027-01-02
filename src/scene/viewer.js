// One device on its own, to look at from all sides. It has a small scene of its own, so the studio is left as it is.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { REG } from '../registry.js';
import { softMat } from './stage.js';
import { freeTree } from '../studio.js';
import { LAMP_LAYER, LIT, TIME } from './clock.js';
import { Navigator } from './navigate.js';
import { patchFor } from './patch.js';

/** where you look from: [name, angle around, angle up] in radians; the first one is for flat gear and for things that stand up */
export const VIEWS = { angle: ['Angle', -0.45, [0.8, 0.38]], front: ['Front', 0, [0.3, 0.12]], top: ['Top', 0, [1.55, 1.55]], back: ['Back', Math.PI, [0.35, 0.3]] };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const from = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));

export class Viewer {
  constructor(host) { this.host = host; this.on = false; this.play = false; this.bpm = 120; this.pos = 0; this.dirty = 0; this.model = null; this.view = 'angle'; }
  /** only made when it is opened for the first time */
  init() {
    const r = (this.renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' })), s = (this.scene = new THREE.Scene()); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; this.host.append(r.domElement);
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.55; pm.dispose();
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 2; c.height = 256; const f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, '#d9dddc'); f.addColorStop(1, '#b3b9b8'); g.fillStyle = f; g.fillRect(0, 0, 2, 256); s.background = new THREE.CanvasTexture(c); s.background.colorSpace = THREE.SRGBColorSpace;
    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.34 })); this.floor.receiveShadow = true;
    this.soft = new THREE.Mesh(new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2), softMat()); this.soft.material.uniforms.n.value = 1; const rear = new THREE.DirectionalLight('#fff', 1.3); rear.position.set(0.5, 0.7, -2); /* or the sockets at the back stay dark */ s.add(this.sun, this.sun.target, rear, this.floor, this.soft);
    this.camera = new THREE.PerspectiveCamera(26, 1, 0.02, 60); this.camera.layers.enable(LAMP_LAYER);
    this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); this.composer.addPass(new RenderPass(s, this.camera)); this.composer.addPass(new OutputPass());
    const n = (this.nav = new Navigator(this.camera, r.domElement)); n.setTool('turn'); n.onChange = () => this.touch(); n.onStart = () => { this.flight = null; };
    n.hit = (x, y) => { if (!this.model) return null; n.cast(x, y); return n.ray.intersectObject(this.model.group, true)[0]?.point || null; };
    new ResizeObserver(() => this.resize()).observe(this.host);
  }
  touch() { this.dirty = 2; }
  resize() { const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; const px = Math.min(2, devicePixelRatio); this.renderer.setPixelRatio(px); this.renderer.setSize(w, h); this.composer.setPixelRatio(px); this.composer.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.touch(); if (this.model && !this.moved()) this.go(this.view, true); }
  /** has the view been changed by hand since the last ready-made one? */
  moved() { return !this.flight && !!this.seen && this.seen.distanceTo(this.camera.position) > 1e-4; }

  start() { if (!this.renderer) this.init(); this.on = true; this.last = 0; this.resize(); this.renderer.setAnimationLoop((now) => this.step(now)); }
  stop() { this.on = false; this.flight = null; this.nav.halt(); this.nav.keys.clear(); this.renderer.setAnimationLoop(null); this.clear(); }
  clear() { const m = this.model; if (!m) return; this.model = null; m.patch?.removeFromParent(); m.group.removeFromParent(); m.dispose ? m.dispose() : freeTree(m.group); }
  /** keep: another version of the same thing, seen from where you are */
  show(id, o, keep) {
    this.clear(); const reg = REG.get(id), b = reg.preview ? reg.preview(o, true) : reg.build(o), m = (this.model = { group: new THREE.Group(), dispose: b.dispose }); m.group.add(b.group); if (reg.cat === 'wall') b.group.rotation.x = Math.PI / 2; /* upright, as it hangs */ this.scene.add(m.group);
    this.box = new THREE.Box3().setFromObject(b.group); if ((m.patch = patchFor(id, b.jacks))) { m.group.add(m.patch); this.patch(o.patch); }
    const c = this.box.getCenter(new THREE.Vector3()), R = this.box.getSize(new THREE.Vector3()).length() / 2, S = this.sun, k = S.shadow.camera; this.flat = reg.cat === 'device' || reg.cat === 'rug';
    S.target.position.copy(c); S.position.set(-1.3, 2.1, 0.7).normalize().multiplyScalar(R * 4).add(c); Object.assign(k, { left: -R * 1.5, right: R * 1.5, top: R * 1.5, bottom: -R * 1.5, near: R, far: R * 8 }); k.updateProjectionMatrix(); S.shadow.bias = -0.0004; S.shadow.normalBias = R * 0.004; S.shadow.radius = 4;
    const u = this.soft.material.uniforms, q = this.box.getSize(new THREE.Vector3()), blur = Math.min(0.09, R * 0.22); u.k.value = 0.6; u.box.value[0].set(c.x, c.z, q.x / 2 - blur * 0.2, q.z / 2 - blur * 0.2); u.fx.value[0].set(0, blur, 1); this.soft.position.y = this.box.min.y - 0.0008;
    this.floor.position.set(c.x, this.box.min.y - 0.0005, c.z); this.floor.scale.setScalar(R * 12); this.nav.box.copy(this.box).expandByScalar(R * 0.3); this.renderer.shadowMap.needsUpdate = true; if (!keep) this.go('angle', true); this.touch();
  }
  patch(on) { if (this.model?.patch) { this.model.patch.visible = !!on; this.renderer.shadowMap.needsUpdate = true; this.touch(); } }

  /** how far away everything is just in view */
  reach(dir) {
    const c = this.box.getCenter(new THREE.Vector3()), M = new THREE.Matrix4().lookAt(dir, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)).invert(), v = new THREE.Vector3(), B = this.box, ty = Math.tan((this.camera.fov * Math.PI) / 360) * 0.8, tx = ty * this.camera.aspect; let d = 0;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? B.max.x : B.min.x, i & 2 ? B.max.y : B.min.y, i & 4 ? B.max.z : B.min.z).sub(c).applyMatrix4(M); d = Math.max(d, Math.abs(v.y) / ty + v.z, Math.abs(v.x) / tx + v.z); } return d;
  }
  /** to a ready-made view; it goes around the device, never through it */
  go(name, now) {
    const [, az, els] = VIEWS[name], el = els[this.flat ? 0 : 1], r = this.reach(from(az, el)), t = this.box.getCenter(new THREE.Vector3()); this.view = name; this.nav.halt(); this.nav.far = r * 2.5; if (now || calm()) { this.flight = null; return this.look(az, el, r, t); }
    const v = this.camera.position.clone().sub(this.nav.target), R = v.length(), a = Math.atan2(v.x, v.z), turn = Math.atan2(Math.sin(az - a), Math.cos(az - a)); this.flight = { a, e: Math.asin(v.y / R), R, t: this.nav.target.clone(), turn, el, r, to: t, at: performance.now() };
  }
  look(az, el, r, t) { this.nav.target.copy(t); this.camera.position.copy(t).addScaledVector(from(az, el), r); this.nav.aim(); this.seen = this.camera.position.clone(); this.touch(); }

  step(now) {
    const dt = Math.min(250, now - (this.last || now)), F = this.flight; this.last = now;
    if (F) { const k = Math.min(1, Math.max(0, (now - F.at) / 600)), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, mix = (a, b) => a + (b - a) * e; this.look(F.a + F.turn * e, mix(F.e, F.el), mix(F.R, F.r), F.t.clone().lerp(F.to, e)); if (k === 1) this.flight = null; }
    else this.nav.update(now);
    if (this.play) this.pos = (this.pos + (dt * this.bpm) / 15000) % 1536;
    if (this.dirty > 0) this.dirty--; else if (!this.play || now - this.drawn < 30) return; this.drawn = now;
    // the lights of all gear read the same clock; for this picture it shows the time in here
    const was = [TIME.uT.value, TIME.uPlay.value, LIT.value]; TIME.uT.value = this.pos; TIME.uPlay.value = +this.play; LIT.value = 1; this.composer.render(dt / 1000); [TIME.uT.value, TIME.uPlay.value, LIT.value] = was;
  }
}
