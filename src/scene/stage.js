// Renderer, room, daylight and camera.
import * as THREE from 'three';
import { Navigator } from './navigate.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FLOORS, floorMaps, useCard, floorMaterial, lay, shade } from './floors.js';
import { Gloss } from './gloss.js';
import { Still } from './still.js';
import { closeBounce, openBounce, setBounce } from './bounce.js';
import { LAMP_LAYER } from './clock.js';
import { setBlocks } from './lines.js';
import { Softboxes, spread } from './softbox.js';
import { Walls } from './walls.js';
import { Contact } from './contact.js';
import { Spill } from './spill.js';
import { Cosmos } from './cosmos.js';
import { Daylight, FACING, SKY, sunFor } from './daylight.js';
import { Mirror } from './mirror.js';
import { Air, Motes } from './air.js';
import { Blur, Film } from './lens.js';
import { WEAR } from './finish.js';

/** how much is asked of the graphics card: [fewest and most pixels per point, size of the sun's shadows, samples for contact shadows, sharpness while a heavy setup moves, how many pictures make up the one you see when it stands still] */
export const QUALITY = { fast: ['Fast', 1, 1.25, 0.5, 10, 0.7, 0], normal: ['Normal', 1, 2, 1, 18, 0.5, 24], high: ['High', 2, 2.5, 2, 30, 1, 40] };
export { FLOORS };
const lerp = (a, b, t) => a + (b - a) * t;

const SPOTS = 24;
/** soft shadows on the ground under boxes: n of them, box = middle and half the size, fx = turn, blur and strength */
export const softMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { n: { value: 0 }, k: { value: 0.5 }, box: { value: Array.from({ length: SPOTS }, () => new THREE.Vector4()) }, fx: { value: Array.from({ length: SPOTS }, () => new THREE.Vector3()) } },
  vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform int n; uniform float k; uniform vec4 box[${SPOTS}]; uniform vec3 fx[${SPOTS}]; varying vec2 p;
void main() { float a = 0.;
  for (int i = 0; i < ${SPOTS}; i++) { if (i >= n) break; vec2 q = p - box[i].xy; float c = cos(fx[i].x), s = sin(fx[i].x); q = abs(vec2(c * q.x - s * q.y, s * q.x + c * q.y)) - box[i].zw;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.); a = max(a, fx[i].z * (1. - smoothstep(-fx[i].y, fx[i].y, d))); }
  gl_FragColor = vec4(0., 0., 0., a * k); }` });

/** lets the floor and ceiling run out into the backdrop, for a room without walls. fade: x, z, and where it starts and ends (0 = not at all) */
const fading = (m, u) => {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vRoom;').replace('#include <project_vertex>', '#include <project_vertex>\nvRoom = (modelMatrix * vec4(transformed, 1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRoom; uniform vec4 fade; uniform vec3 beyond;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\nif (fade.w > 0.) gl_FragColor.rgb = mix(gl_FragColor.rgb, beyond, smoothstep(fade.z, fade.w, distance(vRoom, fade.xy)));');
  }; m.customProgramCacheKey = () => 'fading'; return m;
};

/** darker where things meet, but in the colour of what is next to it. b: the picture with the lightness of its surfaces, see spill.js */
export const AROUND = `
vec3 hueOf(vec3 c) { return min(vec3(3.), c / max(1e-5, dot(c, vec3(.2126, .7152, .0722)))); }
vec3 around(vec4 b, sampler2D ao, vec2 v, float k) { if (k <= 0.) return b.rgb; vec4 n = texture2D(ao, v); return b.rgb * (1. - k * (1. - n.a)) + max(0., b.a - 1.) * 4. * mix(vec3(1.), hueOf(b.rgb), .8) * n.rgb * .8; }`;

/** Draws the scene without its device lights and keeps that picture (with depth). The lights go on top,
 *  so while only they change, the heavy part does not have to be drawn again. */
export class ScenePass extends Pass {
  constructor(stage, samples = 4) {
    super(); this.stage = stage; this.needsSwap = false;
    const depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType), o = { type: THREE.HalfFloatType };
    this.base = new THREE.WebGLRenderTarget(4, 4, { ...o, samples, depthTexture }); this.mix = new THREE.WebGLRenderTarget(4, 4, { ...o, depthTexture }); this.valid = false; this.spill = new Spill(); this.contact = new Contact(); this.air = new Air(); this.still = null; // both pictures share one depth, so the contact shadows go in on the way from the first to the second
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null }, ao: { value: null }, k: { value: 0 }, sky: { value: null }, s: { value: 0 }, led: { value: null }, g: { value: 0 }, fine: { value: null }, f: { value: 0 }, beam: { value: null }, haze: { value: null }, air: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D t, ao, sky, led, fine, beam, haze; uniform vec2 air; uniform float k, s, g, f; varying vec2 v; ${AROUND}
void main() { vec4 b = texture2D(t, v); vec3 c = around(b, ao, v, k), own = max(0., b.a - 1.) * 4. * mix(vec3(1.), hueOf(b.rgb), .8); // the colour of the surface itself
  if (air.x > 0.) c += texture2D(beam, v).rgb;
  if (f > 0.) { vec4 q = texture2D(fine, v); c = mix(c, q.rgb, f); b.a = mix(b.a, q.a, f); own = mix(own, max(0., q.a - 1.) * 4. * mix(vec3(1.), hueOf(q.rgb), .8), f); } // see still.js
  if (g > 0.) { vec4 l = texture2D(led, v); c += g * (own * l.rgb + l.a * step(1.0001, b.a) * l.rgb / max(1e-5, dot(l.rgb, vec3(.3, .5, .2)))); }
  if (s > 0.) c += texture2D(sky, v).rgb * s * (1. - min(1., b.a));
  if (air.y > 0.) c += texture2D(haze, v).rgb;
  gl_FragColor = vec4(c, 1.); }`, depthTest: false, depthWrite: false, blending: THREE.NoBlending }));
  }
  setSize(w, h) { this.base.setSize(w, h); this.mix.setSize(w, h); this.contact.setSize(w, h); this.spill.setSize(w, h); this.air.setSize(w, h); this.valid = false; }
  /** ao: this is the step where everything comes together */
  copy(r, from, to, k = 0, sky = 0, g = 0, f = 0, ao = false) { const u = this.quad.material.uniforms; u.f.value = f; u.fine.value = f ? this.still.mean.texture : null; u.g.value = g; u.led.value = this.spill.out.texture; u.k.value = k; u.s.value = sky; u.sky.value = sky ? this.stage.cosmos.rt.texture : null; u.ao.value = this.contact.out.texture; u.beam.value = this.air.beam.texture; u.haze.value = this.air.haze.texture; u.air.value.set(+(ao && this.air.lit), +(ao && this.air.hazy)); u.t.value = from.texture; r.setRenderTarget(to); this.quad.render(r); }
  render(r, write, read) { const s = this.stage; this.draw(r, s.camera, !s.still); this.copy(r, this.mix, read); }
  /** the room without the lights of the gear, into `to`; on a shiny floor you also see it mirrored */
  room(r, camera, to) {
    const S = this.stage, out = S.adrift; openBounce(); S.floor.visible && (S.quality === 'high' || S.photo) ? S.gloss.render(r, S.scene, camera, S.floor, to.width, to.height) : S.gloss.off();
    r.autoClear = true; r.setRenderTarget(to); if (out) r.setClearColor('#000', 0); r.render(S.scene, camera); if (out) r.setClearColor('#000', 1); closeBounce();
  }
  /** the whole scene as one camera sees it, into `mix` */
  draw(r, camera, moving) {
    const { scene } = this.stage, bg = scene.background, sh = r.shadowMap.autoUpdate, auto = r.autoClear, out = this.stage.adrift;
    if (!this.stage.lightsOnly || !this.valid) { const was = this.still?.used; this.still?.reset(); if (this.stage.shade > 0 || was) { if (this.stage.shade > 0) this.stage.shade--; r.shadowMap.needsUpdate = true; if (this.stage.strips.length) setBlocks(this.stage.blocks()); } this.room(r, camera, this.base); this.valid = true; this.spill.gather(scene); if (this.stage.contact) this.contact.render(r, this.base.depthTexture, camera, this.base.texture); this.air.beams(r, this.base.depthTexture, camera, this.stage, this.stage.haze); }
    if (out) this.stage.cosmos.render(camera, moving);
    const S = this.stage; this.spill.tone.copy(S.tone); const glow = [this.spill.sum(camera), this.spill.sunny(S.sun, camera, S.gear)].some(Boolean); if (glow) { S.daylight.open(); this.spill.render(r, this.base.depthTexture, camera, this.base.texture); S.daylight.close(); }
    this.air.mist(r, this.base.depthTexture, camera, this.spill, S.lamps, S.gear, S.haze); S.motes.aim(S, camera, this.base.height);
    r.autoClear = false; r.shadowMap.autoUpdate = false; this.copy(r, this.base, this.mix, this.stage.contact ? 0.9 : 0, out ? this.stage.cosmos.glow : 0, glow ? this.stage.gear : 0, this.still?.k || 0, true);
    scene.background = null; camera.layers.set(LAMP_LAYER); r.render(scene, camera); camera.layers.set(0); scene.background = bg;
    r.shadowMap.autoUpdate = sh; r.autoClear = auto;
  }
}

export class Stage {
  constructor(host) {
    this.quality = 'normal'; this.fixed = 0; this.photo = null; const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false }));
    useCard(r); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; this.shade = 3; // shadows are only worked out again when something else than the camera moves
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NeutralToneMapping; r.setPixelRatio(Math.min(2, devicePixelRatio));
    host.append(r.domElement); this.host = host;
    const s = (this.scene = new THREE.Scene());
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.05, 40);
    const c = (this.controls = new Navigator(this.camera, r.domElement));
    c.onStart = () => { this.flight = null; }; c.middle = () => { const b = r.domElement.getBoundingClientRect(), i = this.inset; return [b.left + (b.width + i.l) / 2, b.top + (b.height - i.b) / 2]; };
    this.mirror = new Mirror(r); this.gear = 13; /* how strongly the lights of the gear shine on their surroundings */ this.strips = []; /* the LED strips: [x, y, z, width, turn, colour, power] */ this.tops = []; /* and the desk tops: [x, z, width, depth, turn, height, colour] */

    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 9 }); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.004;
    this.tone = new THREE.Color('#fff'); /* the colour the walls give to the light of the gear */ this.gloss = new Gloss(); this.hemi = new THREE.HemisphereLight('#dfe8f5', '#8a6f55', 0.4);
    this.rim = new THREE.DirectionalLight('#fff', 1); this.rim.visible = false; /* only in outer space: light from behind */ s.add(this.sun, this.sun.target, this.hemi, this.rim, this.rim.target); this.daylight = new Daylight(s, this.sun);

    this.edge = { fade: { value: new THREE.Vector4() }, beyond: { value: new THREE.Color() } }; this.floorMat = floorMaterial(fading(new THREE.MeshStandardMaterial(), this.edge), this.gloss);
    this.walls = new Walls(s); this.contact = true; this.roomOn = true;
    this.ceiling = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(Math.PI / 2), fading(new THREE.MeshStandardMaterial({ color: '#d5d3cc', emissive: '#d5d3cc', roughness: 1 }), this.edge)); s.add(this.ceiling); // you only see it from below
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 16), this.floorMat); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true;
    // without the room only a soft shadow is left on the ground, under the desk and whatever stands next to it
    this.footing = () => []; this.ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), softMat()); this.ground.visible = false;
    this.ground.onBeforeRender = () => { const u = this.ground.material.uniforms, f = this.footing().slice(0, SPOTS); u.n.value = f.length; f.forEach(([x, z, w, d, r, blur, k], q) => { u.box.value[q].set(x, z, w / 2, d / 2); u.fx.value[q].set(r, blur, k); }); };
    s.add(this.floor, this.ground); this.top = new Softboxes(s);

    this.motes = new Motes(s); this.lamps = []; /* the desk lamps that are on */ this.airy = 0; // how thick the air is
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.composer = new EffectComposer(r, rt);
    const main = new ScenePass(this); this.contacts = main.contact; this.calm = main.still = new Still(this, main); this.composer.addPass(main); this.blur = new Blur(() => main.base.depthTexture, this.camera); this.composer.addPass(this.blur);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.22, 0.5, 1.25); this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass()); this.film = new Film(); this.composer.addPass(this.film);
    new ResizeObserver(() => this.resize()).observe(host); this.resize();
    this.inset = { l: 0, r: 0, b: 0 }; this.dirty = 3; c.onChange = () => { this.roam = performance.now(); this.look(); };
  }
  /** there is no air in outer space */
  get haze() { return this.adrift ? 0 : this.airy; }
  /** how used everything is, how thick the air is, the film and the background blur */
  setLook({ wear, air, film, blur }) { const again = WEAR.value !== wear || this.airy !== air; WEAR.value = wear; this.airy = air; if (this.film.id !== film) this.film.set(film); if (this.blur.much !== blur) this.blur.set(blur); again ? this.touch() : this.look(); }
  /** draw again: something in the room changed */
  touch(n = 2) { this.shade = Math.max(this.shade, n); this.look(n); }
  /** draw again: only the camera moved */
  look(n = 2) { this.dirty = Math.max(this.dirty || 0, n); }
  /** pixels per point on screen */
  density() { const [, a, b, , , move] = QUALITY[this.quality]; return this.fixed || Math.min(b, Math.max(a, this.quality === 'high' ? devicePixelRatio * 1.25 : devicePixelRatio)) * (this.coarse ? move : 1); }
  setQuality(id) { if (!QUALITY[id]) return; this.quality = id; this.coarse = false; this.contacts.samples(QUALITY[id][4]); if (this.area) this.fit(...this.area); this.resize(); }
  resize() { const w = this.host.clientWidth || 1, h = this.host.clientHeight || 1, px = this.density(); this.renderer.setPixelRatio(px); this.renderer.setSize(w, h); this.composer.setPixelRatio(px); this.composer.setSize(w, h); this.cosmos?.setSize(w * px, h * px, px); this.camera.aspect = w / h; this.applyInset(); this.photo?.layout(); this.touch(); }
  /** a heavy setup is drawn less sharply while things move, and sharply again once they stand still */
  pace(now) {
    const gap = now - (this.drawn || 0); this.drawn = now; if (gap > 250) { this.gap = 16; return; } this.gap = this.gap * 0.7 + Math.min(70, gap) * 0.3;
    if (!this.coarse && QUALITY[this.quality][5] < 1 && this.gap > 36 && (now - (this.roam || 0) < 200 || document.body.classList.contains('dragging'))) { this.coarse = true; this.resize(); }
  }
  sharpen() { if (this.coarse) { this.coarse = false; this.drawn = this.roam = 0; this.resize(); } }
  /** keep the desk centred in the part of the screen that is not covered by panels */
  applyInset() { const w = this.host.clientWidth, h = this.host.clientHeight, i = this.inset || { l: 0, b: 0 }; this.camera.setViewOffset(w, h, -i.l / 2, i.b / 2, w, h); this.camera.updateProjectionMatrix(); }
  /** light: 0 = night, 1 = bright day */
  setRoom(room) {
    const { light = 0.6, walls, floor, box, size, sky, win = 'none' } = (this.room = room); this.adrift = size === 'space' && this.roomOn;
    const t = light, lit = Math.max(t, box?.on ? Math.min(1, 0.45 + box.power) : 0), warm = new THREE.Color('#ff9d5c').lerp(new THREE.Color('#fff6ea'), Math.min(1, t * 1.5));
    this.win = this.roomOn && !this.adrift ? (this.panes?.length ? 'panes' : win) : 'none'; SKY.value = t; const through = this.win !== 'none'; // less of it comes in, so what does is brighter
    this.sun.color.copy(warm); this.sun.intensity = lerp(0, through ? 5.8 : 2.6, Math.pow(t, through ? 1 : 1.2)); this.sun.castShadow = t > 0.04;
    this.sunAt = [lerp(-3.4, -1.7, t), lerp(1.5, 3.6, t) - 0.7, lerp(1.6, 2.4, t)];
    this.hemi.intensity = lerp(0.06, 0.3, t ** 0.8); this.hemi.color.set(t < 0.3 ? '#7186b8' : '#dfe8f5');
    this.scene.environmentIntensity = 1; this.renderer.toneMappingExposure = lerp(1.25, 1.0, lit);
    this.ceiling.material.emissiveIntensity = 0.3 * t ** 1.5 + (box?.on ? 0.05 * box.power : 0); // daylight that bounces off the floor
    this.bloom.strength = lerp(0.42, 0.06, lit); this.gear = lerp(13, 2.5, lit ** 0.6); // in a bright room you hardly see what an LED does
    const maps = floorMaps(this.renderer, FLOORS[floor] ? floor : 'oak'); if (this.floorMat.map !== maps.map) { Object.assign(this.floorMat, maps); this.floorMat.needsUpdate = true; }
    if (this.adrift) this.launch(sky, t, box); else { this.rim.visible = false; this.hemi.groundColor.copy(shade(floor)); }
    this.look4 = walls; this.back = { wall: walls.back.c, t }; this.box = box; this.backdrop(); if (this.area) this.fit(...this.area);
  }
  /** windows of your own that hang on a wall: { wall, x, y, w, h, kind }. The sun comes through the first one, and through others in the same wall. */
  setPanes(list) { this.panes = list; if (this.room) this.setRoom(this.room); }
  /** outer space: another sky and other light on the gear. The light slider is how strong the star shines. */
  launch(sky, t, box) {
    const r = this.renderer, px = r.getPixelRatio(); if (!this.cosmos) { this.cosmos = new Cosmos(r); this.cosmos.setSize(this.host.clientWidth * px, this.host.clientHeight * px, px); this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; }
    const s = this.cosmos.set(sky, t), lit = box?.on ? 0.1 * box.power : 0, f = s.front ?? 1; this.scene.environment = this.cosmos.env; this.scene.environmentIntensity = lerp(0.14, 0.95, t) + lit; this.rim.visible = true; this.rim.color.set(s.rim); this.rim.intensity = lerp(0.6, 1.5, t) * (s.back ?? 1); this.sun.color.set(s.key); this.sun.intensity = lerp(0.2, 4.4, t ** 1.1) * f; this.sun.castShadow = true;
    this.hemi.color.set(s.air); this.hemi.groundColor.set(s.low); this.hemi.intensity = lerp(0.15, 0.9, t) * f; this.sunAt = [-2.3, 2.5, 2.3]; this.bloom.strength = lerp(0.42, 0.24, t);
  }
  /** wall, floor and sunlight around the desks: `sp` is the room from space() in room.js, `box` the space the desks take, `one` when there is only a single desk */
  fit(sp, box, one) {
    this.area = [sp, box, one]; const x = one ? 0 : (box.x0 + box.x1) / 2, z = one ? 0 : (box.z0 + box.z1) / 2, k = one ? 1 : Math.max(1, (Math.hypot(box.x1 - box.x0, box.z1 - box.z0) / 2 + 0.8) / 2.4), sun = this.sun, c = sun.shadow.camera, px = Math.min(4096, (k > 1.25 ? 4096 : 2048) * QUALITY[this.quality][3]);
    this.zBack = sp.zBack; this.house(sp, box, x, z); this.daylight.set(this.win, x, z, k);
    if (this.win !== 'none' && this.panes?.length) { const w = this.panes[0], [n, u, at] = FACING[w.wall]; this.sunAt = sunFor(w, sp, x, z); this.daylight.through({ n, u, far: at(sp), kind: w.kind, holes: this.panes.filter((p) => p.wall === w.wall).map((p) => [p.x, p.y, p.w / 2, p.h / 2]) }); }
    if (this.sunAt) sun.position.set(x + this.sunAt[0] * k, 0.7 + this.sunAt[1] * k, z + this.sunAt[2] * k); sun.target.position.set(x, 0.7, z); this.rim.position.set(x + 3 * k, 1.35, z - 2.6 * k); this.rim.target.position.set(x, 0.7, z);
    if (c.right !== 2.4 * k) { Object.assign(c, { left: -2.4 * k, right: 2.4 * k, top: 2.4 * k, bottom: -2.4 * k, far: 9 * k }); c.updateProjectionMatrix(); }
    this.motes.fit(sp.rect, x, z, sp.ceil ? sp.h : 2.8); this.top.set(this.box, box, this.zWall, sp.ceil ? sp.h : 0);
    if (!this.adrift) this.reflect(sp, box, x, z); this.reply(sp);
    if (sun.shadow.mapSize.x !== px) { sun.shadow.mapSize.set(px, px); sun.shadow.map?.dispose(); sun.shadow.map = null; } this.touch();
  }
  /** what the gear reflects: the room as it is now, seen from the middle of the desks */
  reflect(sp, e, x, z) {
    const { light: t = 0.6, floor } = this.room, W = this.look4, L = Math.hypot(this.sunAt[0], this.sunAt[2]), none = `#${(this.scene.background || new THREE.Color('#777')).getHexString()}`, near = (v, a, b) => Math.min(b, Math.max(a, v));
    const side = (k) => (sp.on[k] && this.roomOn ? (W[k].k === 'none' ? W[k].c : W[k].kc) : t > 0.5 ? '#a9a9a6' : none), on = this.box?.on;
    this.scene.environment = this.mirror.draw({ t, win: this.win !== 'none', r: { l: near(sp.l - x, -5, -2), r: near(sp.r - x, 2, 5), b: near(sp.zw - z, -5, -0.5), f: near(sp.f - z, 2, 5), h: sp.ceil ? sp.h : 3.4 }, sides: [side('right'), side('left'), '#d5d3cc', `#${shade(floor).getHexString()}`, side('front'), side('back')],
      sun: [this.sunAt[0] / L, this.sunAt[2] / L, `#${this.sun.color.getHexString()}`], box: on ? { o: this.box, y: this.top.y, at: spread(this.box, e, this.zWall).map(([a, b]) => [a - x, b - z]) } : null, desks: this.tops.map(([a, b, ...o]) => [a - x, b - z, ...o]), strips: this.strips.map(([a, y, b, ...o]) => [a - x, y, b - z, ...o]) });
  }
  /** the daylight that comes back from the walls, floor and ceiling, in their own colours */
  reply(sp) {
    const { light: t = 0.6, floor } = this.room, W = this.look4, on = this.roomOn && !this.adrift, lamp = this.box?.on ? 0.5 * this.box.power : 0, white = new THREE.Color('#fff'), wall = (k) => [on && sp.on[k] ? new THREE.Color(W[k].k === 'none' ? W[k].c : W[k].kc) : null, 0], put = (k, at) => { const q = wall(k); q[1] = at; return q; };
    const L = [put('left', sp.l), put('right', sp.r), [on ? shade(floor) : null, 0], [on && sp.ceil ? new THREE.Color('#d5d3cc') : null, sp.h], put('back', sp.zw), put('front', sp.f)]; setBounce(L, white.clone().lerp(this.sun.color, 0.6), 2.9 * t ** 0.9 + lamp);
    const sum = new THREE.Color(0, 0, 0), n = L.filter(([c]) => c).length; for (const [c] of L) if (c) sum.add(c); this.tone.copy(white); if (n) { const top = Math.max(sum.r, sum.g, sum.b, 1e-3); this.tone.lerp(sum.multiplyScalar(1 / top), 0.7); }
  }
  /** put the walls, floor and ceiling in place; on a side without a wall you look into the room */
  house(sp, e, x, z) {
    this.zWall = sp.zw; this.rect = sp.rect; const W = this.look4; if (!W) return; const { l, r, f, zw, h, on, fade } = sp, cx = (l + r) / 2, z0 = fade ? 2 * sp.z - f : zw, cz = (z0 + f) / 2, w = r - l, d = f - z0, wide = e.x1 - e.x0 + 0.5, deep = Math.max(1.6, e.z1 - e.z0 + 0.4);
    this.walls.set('back', W.back, on.back, cx, zw, w, h, x - cx, wide); this.walls.set('front', W.front, on.front, cx, f, w, h, cx - x, wide); this.walls.set('left', W.left, on.left, l, cz, d, h, cz - z, deep); this.walls.set('right', W.right, on.right, r, cz, d, h, z - cz, deep);
    this.edge.fade.value.set(sp.x, sp.z, ...(fade || [0, 0])); this.floor.visible = this.roomOn && !this.adrift; this.endless = !!fade; this.roofed = sp.ceil; this.ceiling.position.set(cx, h, cz); this.ceiling.scale.set(w, 1, d); this.ceiling.visible = this.roomOn && sp.ceil;
    this.floor.position.set(cx, 0, cz); this.floor.scale.set(w / 22, d / 16, 1); lay(this.floorMat, l, f, w, d); this.backdrop();
  }
  /** the wall and floor, or a plain backdrop without them */
  showRoom(on) { const was = this.roomOn; this.roomOn = this.walls.group.visible = this.floor.visible = on; this.ceiling.visible = on && !!this.roofed; this.ground.visible = !on; if (this.room && on !== was) this.setRoom(this.room); this.floor.visible = on && !this.adrift; this.backdrop(); }
  backdrop() {
    if (!this.back) return; const { wall, t } = this.back, bare = this.ground.visible; this.ground.material.uniforms.k.value = lerp(0.85, 0.5, t);
    this.scene.background = bare || this.endless ? new THREE.Color('#25282a').lerp(new THREE.Color('#dfe2e1'), Math.pow(t, 1.4)) : new THREE.Color(wall).multiplyScalar(lerp(0.02, 0.5, t)); this.edge.beyond.value.copy(this.scene.background); if (this.adrift) this.scene.background = null; this.touch();
  }
  /** box: everything together, when there is more than one desk */
  view(name, desk, box) {
    const all = box && { front: [0, this.adrift ? 0.3 : 0.62, 1], angle: [-0.55, this.adrift ? (this.cosmos.dark ? 0.24 : 0.32) : 0.68, 1], top: [0, 1, 0.004] }[name]; if (all) return this.overview(box, all);
    const w = desk.W, y = desk.H + 0.05, asp = Math.min(1.9, Math.max(0.45, (this.host.clientWidth - this.inset.l) / (this.host.clientHeight - this.inset.b))), k = Math.max(1, 1.55 / asp) * (0.38 + w * 0.65);
    const low = this.adrift ? (this.cosmos.dark ? 0.3 : 0.5) : 1, V = { front: [0, y + 0.55 * k * low, 1.35 * k], angle: [-0.8 * k, y + 0.68 * k * low, 1.12 * k], top: [0, y + 1.5 * k, 0.02], seat: [0, 1.22, desk.D / 2 + 0.5], under: [-0.55 * k, desk.H * 0.55, desk.zBack + 0.35 + 0.95 * k] }[name];
    const at = (p) => new THREE.Vector3(...p).applyMatrix4(desk.mat).toArray(); this.fly(at(V), at(name === 'under' ? [0, desk.H - 0.13, desk.zBack + 0.12] : [0, name === 'top' ? y - 0.05 : y, 0.02]));
  }
  /** everything in view, seen from the side you are already on */
  overview(box, from) {
    const c = this.camera, t = this.controls.target, dir = c.position.clone().sub(t).normalize(), el = Math.min(1.25, Math.max(0.3, Math.asin(dir.y))), az = Math.abs(dir.y) > 0.97 ? 0 : Math.max(-1.2, Math.min(1.2, Math.atan2(dir.x, dir.z))); from ? dir.set(...from).normalize() : dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const m = box.getCenter(new THREE.Vector3()), M = new THREE.Matrix4().lookAt(m.clone().add(dir), m, new THREE.Vector3(0, 1, 0)).invert(), v = new THREE.Vector3(), w = this.host.clientWidth, h = this.host.clientHeight, tv = Math.tan((c.fov * Math.PI) / 360), ay = (tv * (h - this.inset.b - 130)) / h, ax = (tv * (w - this.inset.l - 60)) / h; let d = 0;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(m).applyMatrix4(M); d = Math.max(d, Math.abs(v.y) / ay + v.z, Math.abs(v.x) / ax + v.z); }
    this.fly(m.clone().addScaledVector(dir, Math.min(this.controls.far, d)).toArray(), m.toArray());
  }
  /** the picture gets better while nothing moves; true when there is something new to show */
  refine(now) {
    const c = this.calm, most = QUALITY[this.quality][6]; if (!most || this.coarse || this.flight || this.walker || c.n >= most || now - (this.drawn || 0) < 250) return false;
    c.sample(most); return c.n >= 6 && (c.n % 2 === 0 || c.n === most);
  }
  /** something small changed: draw it again without losing the sharp picture */
  renew() { this.calm.k === 1 ? this.calm.renew() : this.look(1); }
  /** what is sharp with background blur: what is selected, or else what you look at. It glides there. */
  focus() { const c = this.camera, p = this.sharpAt?.() || this.controls.target, d = Math.max(0.1, p.clone().sub(c.position).dot(new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion))), b = this.blur, now = performance.now(), to = b.sharp + (d - b.sharp) * (1 - Math.exp(-Math.min(now - (this.eyed || 0), 1000) / 90)); this.eyed = now; if (Math.abs(d - b.sharp) < 0.004 * d) return; b.sharp = to; this.recast = true; }
  fly(pos, tgt) { this.controls.halt(); const a = this.camera.position.clone(), b = this.controls.target.clone(), A = new THREE.Vector3(...pos), B = new THREE.Vector3(...tgt); if (!this.started || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.camera.position.copy(A); this.controls.target.copy(B); this.started = 1; this.controls.dirty = true; this.controls.update(); this.touch(); return; } this.flight = { a, b, A, B, t: performance.now() }; }
  start(onFrame) {
    this.renderer.setAnimationLoop((now) => {
      if (this.asleep) return; // the device viewer is in front of it
      if (this.flight) { const f = this.flight, k = Math.min(1, (now - f.t) / 700), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; this.camera.position.lerpVectors(f.a, f.A, e); this.controls.target.lerpVectors(f.b, f.B, e); this.controls.dirty = true; if (k === 1) this.flight = null; }
      this.controls.flying = !!this.flight; this.walker ? this.walker.step(now) : this.controls.update(now); const running = [onFrame?.(now), this.motes.tick(now, this, this.haze)].some(Boolean); if (this.blur.enabled) this.focus();
      this.top.see(this.camera, this.roomOn); if (this.walls.see(this.camera)) this.touch(); /* what hangs on a wall throws a shadow */ if (this.photo?.step(now)) return; if (this.coarse && this.dirty <= 0 && now - this.drawn > 160) this.sharpen(); if (this.dirty > 0) { this.pace(now); this.dirty--; this.last = now; this.composer.render(); }
      else if ((running || this.recast || (this.adrift && !this.still)) && now - (this.last || 0) > 30) { const slow = now - this.last > 34; this.last = now; this.recast = false; if (slow) this.refine(now); /* no frames in between to do it in */ this.lightsOnly = true; this.composer.render(); this.lightsOnly = false; } // about 30 times a second
      else if (this.refine(now) && !running) { this.lightsOnly = true; this.composer.render(); this.lightsOnly = false; }
    });
  }
}
