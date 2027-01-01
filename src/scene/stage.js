// Renderer, room, daylight and camera.
import * as THREE from 'three';
import { Navigator } from './navigate.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { planks } from './textures.js';
import { LAMP_LAYER } from './clock.js';
import { Softboxes } from './softbox.js';

export const FLOORS = { oak: ['#b08a5e', '#7b5735'], grey: ['#a19c94', '#6d6862'], dark: ['#4a3a30', '#221a16'] };
const lerp = (a, b, t) => a + (b - a) * t;

const SPOTS = 24, softMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { n: { value: 0 }, k: { value: 0.5 }, box: { value: Array.from({ length: SPOTS }, () => new THREE.Vector4()) }, fx: { value: Array.from({ length: SPOTS }, () => new THREE.Vector3()) } },
  vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform int n; uniform float k; uniform vec4 box[${SPOTS}]; uniform vec3 fx[${SPOTS}]; varying vec2 p;
void main() { float a = 0.;
  for (int i = 0; i < ${SPOTS}; i++) { if (i >= n) break; vec2 q = p - box[i].xy; float c = cos(fx[i].x), s = sin(fx[i].x); q = abs(vec2(c * q.x - s * q.y, s * q.x + c * q.y)) - box[i].zw;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.); a = max(a, fx[i].z * (1. - smoothstep(-fx[i].y, fx[i].y, d))); }
  gl_FragColor = vec4(0., 0., 0., a * k); }` });

/** Draws the scene without its device lights and keeps that picture (with depth). The lights go on top,
 *  so while only they change, the heavy part does not have to be drawn again. */
class ScenePass extends Pass {
  constructor(stage) {
    super(); this.stage = stage; this.needsSwap = false;
    const depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType), o = { type: THREE.HalfFloatType };
    this.base = new THREE.WebGLRenderTarget(4, 4, { ...o, samples: 4, depthTexture }); this.mix = new THREE.WebGLRenderTarget(4, 4, { ...o, depthTexture }); this.valid = false;
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main() { gl_FragColor = texture2D(t, v); }', depthTest: false, depthWrite: false, blending: THREE.NoBlending }));
  }
  setSize(w, h) { this.base.setSize(w, h); this.mix.setSize(w, h); this.valid = false; }
  copy(r, from, to) { this.quad.material.uniforms.t.value = from.texture; r.setRenderTarget(to); this.quad.render(r); }
  render(r, write, read) {
    const { scene, camera } = this.stage, bg = scene.background, sh = r.shadowMap.autoUpdate, auto = r.autoClear;
    if (!this.stage.lightsOnly || !this.valid) { if (this.stage.shade > 0) { this.stage.shade--; r.shadowMap.needsUpdate = true; } r.autoClear = true; r.setRenderTarget(this.base); r.render(scene, camera); this.valid = true; }
    r.autoClear = false; r.shadowMap.autoUpdate = false; this.copy(r, this.base, this.mix);
    scene.background = null; camera.layers.set(LAMP_LAYER); r.render(scene, camera); camera.layers.set(0); scene.background = bg;
    this.copy(r, this.mix, read); r.shadowMap.autoUpdate = sh; r.autoClear = auto;
  }
}

export class Stage {
  constructor(host) {
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false }));
    r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; this.shade = 3; // shadows are only worked out again when something else than the camera moves
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NeutralToneMapping; r.setPixelRatio(Math.min(2, devicePixelRatio));
    host.append(r.domElement); this.host = host;
    const s = (this.scene = new THREE.Scene());
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.05, 40);
    const c = (this.controls = new Navigator(this.camera, r.domElement));
    c.onStart = () => { this.flight = null; }; c.middle = () => { const b = r.domElement.getBoundingClientRect(), i = this.inset; return [b.left + (b.width + i.l) / 2, b.top + (b.height - i.b) / 2]; };
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();

    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 9 }); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.004;
    this.hemi = new THREE.HemisphereLight('#dfe8f5', '#8a6f55', 0.4);
    s.add(this.sun, this.sun.target, this.hemi);

    this.wallMat = new THREE.MeshStandardMaterial({ color: '#8f9a92', roughness: 0.95 });
    this.floorMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(22, 4.5), this.wallMat); this.wall.position.y = 2.25; this.wall.receiveShadow = true;
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 16), this.floorMat); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true;
    this.skirt = new THREE.Mesh(new THREE.BoxGeometry(22, 0.09, 0.016), new THREE.MeshStandardMaterial({ color: '#e8e6df', roughness: 0.6 })); this.skirt.receiveShadow = true;
    // without the room only a soft shadow is left on the ground, under the desk and whatever stands next to it
    this.footing = () => []; this.ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), softMat()); this.ground.visible = false;
    this.ground.onBeforeRender = () => { const u = this.ground.material.uniforms, f = this.footing().slice(0, SPOTS); u.n.value = f.length; f.forEach(([x, z, w, d, r, blur, k], q) => { u.box.value[q].set(x, z, w / 2, d / 2); u.fx.value[q].set(r, blur, k); }); };
    s.add(this.wall, this.floor, this.skirt, this.ground); this.top = new Softboxes(s);

    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new ScenePass(this));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.22, 0.5, 1.25); this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass());
    new ResizeObserver(() => this.resize()).observe(host); this.resize();
    this.inset = { l: 0, r: 0, b: 0 }; this.dirty = 3; c.onChange = () => { this.roam = performance.now(); this.look(); };
  }
  /** draw again: something in the room changed */
  touch(n = 2) { this.shade = Math.max(this.shade, n); this.look(n); }
  /** draw again: only the camera moved */
  look(n = 2) { this.dirty = Math.max(this.dirty || 0, n); }
  resize() { const w = this.host.clientWidth || 1, h = this.host.clientHeight || 1, px = Math.min(2, devicePixelRatio) * (this.coarse ? 0.5 : 1); this.renderer.setPixelRatio(px); this.renderer.setSize(w, h); this.composer.setPixelRatio(px); this.composer.setSize(w, h); this.camera.aspect = w / h; this.applyInset(); this.touch(); }
  /** a heavy setup is drawn less sharply while things move, and sharply again once they stand still */
  pace(now) {
    const gap = now - (this.drawn || 0); this.drawn = now; if (gap > 250) { this.gap = 16; return; } this.gap = this.gap * 0.7 + Math.min(70, gap) * 0.3;
    if (!this.coarse && this.gap > 36 && (now - (this.roam || 0) < 200 || document.body.classList.contains('dragging'))) { this.coarse = true; this.resize(); }
  }
  sharpen() { if (this.coarse) { this.coarse = false; this.drawn = this.roam = 0; this.resize(); } }
  /** keep the desk centred in the part of the screen that is not covered by panels */
  applyInset() { const w = this.host.clientWidth, h = this.host.clientHeight, i = this.inset || { l: 0, b: 0 }; this.camera.setViewOffset(w, h, -i.l / 2, i.b / 2, w, h); this.camera.updateProjectionMatrix(); }
  /** light: 0 = night, 1 = bright day */
  setRoom({ light = 0.6, wall, floor, box }) {
    const t = light, lit = Math.max(t, box?.on ? Math.min(1, 0.45 + box.power) : 0), warm = new THREE.Color('#ff9d5c').lerp(new THREE.Color('#fff6ea'), Math.min(1, t * 1.5));
    this.sun.color.copy(warm); this.sun.intensity = lerp(0, 2.6, Math.pow(t, 1.2)); this.sun.castShadow = t > 0.04;
    this.sunAt = [lerp(-3.4, -1.7, t), lerp(1.5, 3.6, t) - 0.7, lerp(1.6, 2.4, t)];
    this.hemi.intensity = lerp(0.05, 0.55, t); this.hemi.color.set(t < 0.3 ? '#7186b8' : '#dfe8f5');
    this.scene.environmentIntensity = lerp(0.035, 0.42, t) + (box?.on ? 0.14 * box.power : 0); this.renderer.toneMappingExposure = lerp(1.25, 1.0, lit);
    this.bloom.strength = lerp(0.42, 0.06, lit);
    this.wallMat.color.set(wall); const f = FLOORS[floor] || FLOORS.oak; this.floorMat.map = planks(...f); this.floorMat.map.repeat.set(12.57, 9.6); this.floorMat.needsUpdate = true;
    this.back = { wall, t }; this.box = box; this.backdrop(); if (this.area) this.fit(...this.area);
  }
  /** wall, floor and sunlight around the desks: `box` is the space they take, `one` when there is only a single desk */
  fit(zBack, box, one) {
    this.area = [zBack, box, one]; const x = one ? 0 : (box.x0 + box.x1) / 2, z = one ? 0 : (box.z0 + box.z1) / 2, k = one ? 1 : Math.max(1, (Math.hypot(box.x1 - box.x0, box.z1 - box.z0) / 2 + 0.8) / 2.4), sun = this.sun, c = sun.shadow.camera, px = k > 1.25 ? 4096 : 2048;
    this.zWall = zBack - 0.07; this.wall.position.set(x, 2.25, this.zWall); this.skirt.position.set(x, 0.045, this.zWall + 0.008); this.floor.position.set(x, 0, this.zWall + 8); this.ground.position.set(0, 0, 0);
    if (this.sunAt) sun.position.set(x + this.sunAt[0] * k, 0.7 + this.sunAt[1] * k, z + this.sunAt[2] * k); sun.target.position.set(x, 0.7, z);
    if (c.right !== 2.4 * k) { Object.assign(c, { left: -2.4 * k, right: 2.4 * k, top: 2.4 * k, bottom: -2.4 * k, far: 9 * k }); c.updateProjectionMatrix(); }
    this.top.set(this.box, box, this.zWall);
    if (sun.shadow.mapSize.x !== px) { sun.shadow.mapSize.set(px, px); sun.shadow.map?.dispose(); sun.shadow.map = null; } this.touch();
  }
  /** the wall and floor, or a plain backdrop without them */
  showRoom(on) { this.wall.visible = this.floor.visible = this.skirt.visible = on; this.ground.visible = !on; this.backdrop(); }
  backdrop() {
    if (!this.back) return; const { wall, t } = this.back, bare = this.ground.visible; this.ground.material.uniforms.k.value = lerp(0.85, 0.5, t);
    this.scene.background = bare ? new THREE.Color('#25282a').lerp(new THREE.Color('#dfe2e1'), Math.pow(t, 1.4)) : new THREE.Color(wall).multiplyScalar(lerp(0.02, 0.5, t)); this.touch();
  }
  /** box: everything together, when there is more than one desk */
  view(name, desk, box) {
    const all = box && { front: [0, 0.62, 1], angle: [-0.55, 0.68, 1], top: [0, 1, 0.004] }[name]; if (all) return this.overview(box, all);
    const w = desk.W, y = desk.H + 0.05, asp = Math.min(1.9, Math.max(0.45, (this.host.clientWidth - this.inset.l) / (this.host.clientHeight - this.inset.b))), k = Math.max(1, 1.55 / asp) * (0.38 + w * 0.65);
    const V = { front: [0, y + 0.55 * k, 1.35 * k], angle: [-0.8 * k, y + 0.68 * k, 1.12 * k], top: [0, y + 1.5 * k, 0.02], seat: [0, 1.22, desk.D / 2 + 0.5], under: [-0.55 * k, desk.H * 0.55, desk.zBack + 0.35 + 0.95 * k] }[name];
    const at = (p) => new THREE.Vector3(...p).applyMatrix4(desk.mat).toArray(); this.fly(at(V), at(name === 'under' ? [0, desk.H - 0.13, desk.zBack + 0.12] : [0, name === 'top' ? y - 0.05 : y, 0.02]));
  }
  /** everything in view, seen from the side you are already on */
  overview(box, from) {
    const c = this.camera, t = this.controls.target, dir = c.position.clone().sub(t).normalize(), el = Math.min(1.25, Math.max(0.3, Math.asin(dir.y))), az = Math.abs(dir.y) > 0.97 ? 0 : Math.max(-1.2, Math.min(1.2, Math.atan2(dir.x, dir.z))); from ? dir.set(...from).normalize() : dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const m = box.getCenter(new THREE.Vector3()), M = new THREE.Matrix4().lookAt(m.clone().add(dir), m, new THREE.Vector3(0, 1, 0)).invert(), v = new THREE.Vector3(), w = this.host.clientWidth, h = this.host.clientHeight, tv = Math.tan((c.fov * Math.PI) / 360), ay = (tv * (h - this.inset.b - 130)) / h, ax = (tv * (w - this.inset.l - 60)) / h; let d = 0;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(m).applyMatrix4(M); d = Math.max(d, Math.abs(v.y) / ay + v.z, Math.abs(v.x) / ax + v.z); }
    this.fly(m.clone().addScaledVector(dir, Math.min(this.controls.far, d)).toArray(), m.toArray());
  }
  fly(pos, tgt) { this.controls.halt(); const a = this.camera.position.clone(), b = this.controls.target.clone(), A = new THREE.Vector3(...pos), B = new THREE.Vector3(...tgt); if (!this.started || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.camera.position.copy(A); this.controls.target.copy(B); this.started = 1; this.controls.dirty = true; this.controls.update(); this.touch(); return; } this.flight = { a, b, A, B, t: performance.now() }; }
  start(onFrame) {
    this.renderer.setAnimationLoop((now) => {
      if (this.flight) { const f = this.flight, k = Math.min(1, (now - f.t) / 700), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; this.camera.position.lerpVectors(f.a, f.A, e); this.controls.target.lerpVectors(f.b, f.B, e); this.controls.dirty = true; if (k === 1) this.flight = null; }
      this.controls.flying = !!this.flight; this.controls.update(now); const running = onFrame?.(now);
      this.top.see(this.camera, this.wall.visible); if (this.coarse && this.dirty <= 0 && now - this.drawn > 160) this.sharpen(); if (this.dirty > 0) { this.pace(now); this.dirty--; this.last = now; this.composer.render(); }
      else if (running && now - (this.last || 0) > 30) { this.last = now; this.lightsOnly = true; this.composer.render(); this.lightsOnly = false; } // about 30 times a second
    });
  }
}
