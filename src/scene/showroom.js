// The showroom: a bright hall with the gear on display tables, by series or along a timeline. It has a scene of its own,
// so the studio is left as it is. Only what is close by is really built; further away stands a plain box of the right size.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { REG, devices } from '../registry.js';
import { ERAS, TABLES } from '../data/showroom.js';
import { LAMP_LAYER, LIT, TIME, liveMat } from './clock.js';
import { WEAR } from './finish.js';
import { toRoom } from './plan.js';
import { planks, wood } from './textures.js';
import { Walk } from './walk.js';

const TOP = 0.86, SLAB = 0.05, ROOF = 3.7, EYE = 1.65, CARD = 0.13 /* depth kept free for the name cards */, GAP = 0.13, AISLE = 1.25, AIR = '#eceae5', INK = '#1d1f21';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, small = () => matchMedia('(pointer: coarse)').matches || innerWidth < 700;
const sum = (l, f) => l.reduce((a, x) => a + f(x), 0), ease = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

// ---------------------------------------------------------------- what stands where
const one = (id, variant) => { const reg = REG.get(id), o = { ...reg.opt, ...(variant && { variant }) }, [w, d, h] = reg.size(o).map((v) => v / 1000); return { id, o, reg, w, d, h: (reg.tall || reg.h) / 1000 || h, name: reg.name, note: variant && variant !== Object.keys(reg.variants)[0] ? variant : [reg.brand, reg.info.year].filter(Boolean).join(' · ') /* the year is that of the first version */ }; };
const parse = (list) => list.split(' ').flatMap((t) => { const [id, v] = t.split(':'); return v === '*' ? Object.keys(REG.get(id).variants).map((k) => one(id, k)) : [one(id, v)]; });
/** spread a row over a length, as [middle, item] */
const row = (items, len) => { const gap = (len - sum(items, (i) => i.w)) / items.length; let x = -len / 2; return items.map((i) => { const m = x + gap / 2 + i.w / 2; x += gap + i.w; return [m, i]; }); };
const need = (items) => sum(items, (i) => i.w + GAP);

/** tables left and right of an aisle, one for each series */
function bySeries() {
  const tables = [], stops = []; let z = 0, rim = 0;
  const made = TABLES.map(([title, sub, list]) => {
    const sides = list.split(' | ').map(parse), all = sides[0], total = need(all); if (sides.length < 2 && total > 2.7) { let n = 0, t = 0; while (n < all.length && t + all[n].w / 2 < total / 2) t += all[n++].w + GAP; sides.splice(0, 1, all.slice(0, n), all.slice(n)); }
    const w = Math.max(1.5, ...sides.map(need)) + 0.12, deep = sides.map((s) => Math.max(...s.map((i) => i.d)) + CARD + 0.05), d = Math.max(0.8, sum(deep, (v) => v) + (sides.length > 1 ? 0.06 : 0.12));
    const items = sides.flatMap((s, n) => row(s, w - 0.1).map(([m, i]) => { const e = d / 2 - CARD - i.d / 2; return { ...i, lx: n ? -m : m, lz: n ? -e : e, lr: n ? Math.PI : 0 }; })); return { title, sub, w, d, r: 0, items };
  });
  for (let n = 0; n < made.length; n += 2) {
    const pair = made.slice(n, n + 2), deep = Math.max(...pair.map((t) => t.d)); z -= deep / 2;
    pair.forEach((t, k) => { t.x = (k ? 1 : -1) * (AISLE + t.w / 2); t.z = z; rim = Math.max(rim, AISLE + t.w); tables.push(t); stops.push({ name: t.title, at: [t.x, z + t.d / 2 + 0.72], yaw: 0, pitch: -0.5 }); }); z -= deep / 2 + 1.75;
  }
  return { tables, stops, marks: [], signs: tables.map((t) => ({ title: t.title, sub: t.sub, x: t.x, z: t.z, y: 2.32 })), rect: { l: -rim - 1.5, r: rim + 1.5, f: 4.6, b: z - 0.4 }, start: [0, 3.5], title: 'Showroom' };
}

/** along both sides of one long aisle, in order of year */
function byYear() {
  const all = devices.filter((r) => r.info.year).map((r) => one(r.id)).sort((a, b) => a.reg.info.year - b.reg.info.year || a.name.localeCompare(b.name)), tables = [], stops = [], marks = [], signs = []; let z = 0;
  for (const [from, to, name] of ERAS) {
    const own = all.filter((i) => i.reg.info.year >= from && i.reg.info.year <= to); if (!own.length) continue; const z0 = z, years = [...new Set(own.map((i) => i.reg.info.year))], put = [[], []], full = (l) => sum(l, ([, i]) => i.w);
    for (const y of years) {
      const at = [z, z]; for (const i of own.filter((x) => x.reg.info.year === y)) { const k = Math.abs(at[0] - at[1]) > 1e-6 ? +(at[1] > at[0]) : +(full(put[1]) < full(put[0])), len = i.w + GAP; put[k].push([at[k] - len / 2, i]); at[k] -= len; }
      marks.push({ text: String(y), z: z - 0.42 }); stops.push({ name: String(y), at: [0, z + 0.75], yaw: 0, pitch: -0.3 }); z = Math.min(...at, z - 0.85);
    }
    const len = z0 - z + 0.1, mid = (z0 + z) / 2;
    put.forEach((list, k) => { if (!list.length) return; const s = k ? 1 : -1, d = Math.max(0.6, Math.max(...list.map(([, i]) => i.d)) + CARD + 0.07), r = (-s * Math.PI) / 2; tables.push({ w: len, d, r, x: s * (AISLE + d / 2), z: mid, items: list.map(([m, i]) => ({ ...i, lx: (m - mid) * s, lz: d / 2 - CARD - i.d / 2, lr: 0 })) }); });
    signs.push({ title: name, sub: years.length > 1 ? `${years[0]} to ${years.at(-1)}` : String(years[0]), x: 0, z: z0 + 0.1, y: 2.75 }); z -= 1.3;
  }
  return { tables, stops, marks, signs, rect: { l: -3.9, r: 3.9, f: 4.4, b: z - 1 }, start: [0, 3.5], title: 'Today' };
}
export const LAYOUTS = { series: ['By series', bySeries], years: ['Timeline', byYear] };

// ---------------------------------------------------------------- drawn surfaces
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const type = (g, size, weight = 700) => { g.font = `${weight} ${size}px "Archivo Variable", Arial, sans-serif`; g.textBaseline = 'middle'; };
const fitted = (g, text, x, y, size, max, weight) => { type(g, size, weight); const w = g.measureText(text).width; if (w > max) type(g, (size * max) / w, weight); g.fillText(text, x, y); };
/** lettering without a background: [mesh, width] for a given height in metres */
function lettering(text, tall, color, flat) {
  const px = 128, probe = document.createElement('canvas').getContext('2d'); type(probe, px * 0.9, 760); const w = Math.ceil(probe.measureText(text).width) + 16, map = canvas(w, px, (g) => { type(g, px * 0.9, 760); g.fillStyle = color; g.fillText(text, 8, px * 0.54); });
  return new THREE.Mesh(new THREE.PlaneGeometry((w / px) * tall, tall), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: !!flat, polygonOffsetFactor: -2 }));
}
const tiles = () => canvas(1024, 1024, (g, s) => { // pale stone slabs of 90 cm
  g.fillStyle = '#cbc8c1'; g.fillRect(0, 0, s, s); for (let i = 0; i < 9000; i++) { const v = Math.random(); g.fillStyle = `rgba(${v < 0.5 ? '120,114,104' : '255,255,255'},${0.05 + v * 0.07})`; g.beginPath(); g.arc(Math.random() * s, Math.random() * s, 0.5 + Math.random() * 2.2, 0, 7); g.fill(); }
  for (const x of [0, 1]) for (const y of [0, 1]) { g.fillStyle = `rgba(90,84,74,${[0, 0.035, 0.05, 0.015][x * 2 + y]})`; g.fillRect((x * s) / 2, (y * s) / 2, s / 2, s / 2); } g.strokeStyle = 'rgba(110,104,95,.55)'; g.lineWidth = 2.5; for (const p of [1, s / 2, s - 1]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, s); g.moveTo(0, p); g.lineTo(s, p); g.stroke(); }
});
/** a soft dark spot, for under tables and gear */
const blob = () => canvas(128, 128, (g, s) => { const im = g.createImageData(s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const f = (v) => { const t = Math.min(1, Math.min(v, s - 1 - v) / (s * 0.2)); return t * t * (3 - 2 * t); }; im.data[(y * s + x) * 4 + 3] = 255 * f(x) * f(y); } g.putImageData(im, 0, 0); });

/** walking here: nothing grabs the mouse, a click or tap goes to what you point at */
class Stroll extends Walk {
  constructor(room) { super({ stage: room.stage }); this.room = room; let d = null; this.pad.style.cursor = 'grab'; const P = this.pad;
    P.addEventListener('pointerdown', (e) => { d = e.button ? null : { x: e.clientX, y: e.clientY, t: performance.now(), far: false }; room.flight = null; });
    P.addEventListener('pointermove', (e) => { if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) d.far = true; if (!d && e.pointerType === 'mouse') room.point(e.clientX, e.clientY); });
    P.addEventListener('pointerup', (e) => { const q = d; d = null; if (q && !q.far && performance.now() - q.t < 500) room.tap(e.clientX, e.clientY); }); P.addEventListener('pointercancel', () => { d = null; });
    P.addEventListener('wheel', (e) => { room.flight = null; this.v.y = Math.min(5, Math.max(-5, this.v.y - e.deltaY * 0.02)); room.touch(); }, { passive: true });
  }
  grab() {} start() {} stop() { this.room.leave(); }
}

export class Showroom {
  /** open(id, options): someone clicks a device; leave(): Escape; hover(item): what the mouse points at */
  constructor(host, on) { Object.assign(this, { host, on: false, paused: false, play: true, bpm: 120, pos: 0, dirty: 0, kind: '', items: [], open: on.open, leave: on.leave, hover: on.hover, near: on.near }); }
  init() {
    const r = (this.renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' })), s = (this.scene = new THREE.Scene()); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; this.host.append(r.domElement);
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.5; pm.dispose(); s.background = new THREE.Color(AIR); s.fog = new THREE.Fog(AIR, 13, 32);
    this.sun = new THREE.DirectionalLight('#fff8ee', 1.35); this.sun.castShadow = true; const px = small() ? 2048 : 4096; this.sun.shadow.mapSize.set(px, px); Object.assign(this.sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 16 }); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.004; this.sun.shadow.radius = 5;
    s.add(this.sun, this.sun.target, new THREE.HemisphereLight('#ffffff', '#b9ac98', 1.15)); this.camera = new THREE.PerspectiveCamera(58, 1, 0.04, 60); this.camera.layers.enable(LAMP_LAYER);
    this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); this.composer.addPass(new RenderPass(s, this.camera)); this.composer.addPass(new OutputPass());
    this.stage = { camera: this.camera, rect: null, controls: { target: new THREE.Vector3(), onChange: () => this.touch() } }; this.walk = new Stroll(this); this.host.append(this.walk.pad); this.ray = new THREE.Raycaster();
    const oak = wood('#d9bd92', '#b08c5c', 0.7, 3); this.mat = {
      top: new THREE.MeshStandardMaterial({ map: oak, roughness: 0.55 }), leg: new THREE.MeshStandardMaterial({ color: '#c8a878', roughness: 0.6 }), wall: new THREE.MeshStandardMaterial({ color: '#f1efea', emissive: '#f1efea', emissiveIntensity: 0.12, roughness: 0.95 }), floor: new THREE.MeshStandardMaterial({ map: tiles(), roughness: 0.42 }), roof: new THREE.MeshStandardMaterial({ color: '#f4f3f0', emissive: '#f4f3f0', emissiveIntensity: 0.55, roughness: 1 }), lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.35, 2.25), fog: false }),
      back: new THREE.MeshStandardMaterial({ map: planks('#cfae80', '#a5804f').clone(), roughness: 0.7 }), paper: new THREE.MeshStandardMaterial({ color: '#fdfcfa', roughness: 0.8, side: THREE.BackSide }), box: new THREE.MeshStandardMaterial({ color: '#a9acab', roughness: 0.8 }), hang: new THREE.MeshStandardMaterial({ color: '#fbfaf8', emissive: '#fbfaf8', emissiveIntensity: 0.25, roughness: 0.7 }), wire: new THREE.MeshBasicMaterial({ color: '#8d8f8e' }), dim: new THREE.MeshBasicMaterial({ map: blob(), color: '#000', transparent: true, opacity: 0.26, depthWrite: false }), dark: new THREE.MeshBasicMaterial({ map: blob(), color: '#000', transparent: true, opacity: 0.5, depthWrite: false }) };
    this.mat.floor.map.wrapS = this.mat.floor.map.wrapT = this.mat.back.map.wrapS = this.mat.back.map.wrapT = THREE.RepeatWrapping; this.cube = new THREE.BoxGeometry(1, 1, 1); this.flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    new ResizeObserver(() => this.resize()).observe(this.host);
  }
  touch(n = 2) { this.dirty = Math.max(this.dirty, n); }
  resize() { const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; const px = Math.min(small() ? 1.5 : 2, devicePixelRatio), c = this.camera; this.renderer.setPixelRatio(px); this.renderer.setSize(w, h); this.composer.setPixelRatio(px); this.composer.setSize(w, h); c.aspect = w / h; c.fov = w < h ? 70 : 58; c.updateProjectionMatrix(); this.touch(); }

  // ---- the hall
  part(geo, mat, [w, h, d], [x, y, z], r = 0, to = this.hall) { const m = new THREE.Mesh(geo, mat); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = r; to.add(m); return m; }
  /** arrange everything anew */
  arrange(kind) {
    this.clear(); this.kind = kind; const L = (this.plan = LAYOUTS[kind][1]()), { l, r, f, b } = L.rect, w = r - l, d = f - b, cx = (l + r) / 2, cz = (f + b) / 2, M = this.mat, hall = (this.hall = new THREE.Group()), P = Math.PI; this.scene.add(hall); this.stage.rect = L.rect;
    M.floor.map.repeat.set(w / 1.8, d / 1.8); M.back.map.repeat.set(w / 1.5, ROOF / 1.5); this.part(this.flat, M.floor, [w, 1, d], [cx, 0, cz]).receiveShadow = true; this.part(this.cube, M.roof, [w, 0.1, d], [cx, ROOF + 0.05, cz]);
    this.part(this.cube, M.back, [w, ROOF, 0.1], [cx, ROOF / 2, b - 0.05]); this.part(this.cube, M.wall, [w, ROOF, 0.1], [cx, ROOF / 2, f + 0.05]); for (const x of [l - 0.05, r + 0.05]) this.part(this.cube, M.wall, [0.1, ROOF, d], [x, ROOF / 2, cz]);
    const n = Math.max(2, Math.round(d / 2.6)), lamps = new THREE.InstancedMesh(this.cube, M.lamp, n * 2), m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) for (const s of [0, 1]) lamps.setMatrixAt(i * 2 + s, m4.makeScale(w * 0.34, 0.02, 0.5).setPosition(cx + (s - 0.5) * w * 0.46, ROOF - 0.005, f - ((i + 0.5) * d) / n)); hall.add(lamps);
    const name = lettering(L.title, 0.62, '#fffdf8'); name.position.set(cx, 2.05, b + 0.02); hall.add(name);
    for (const t of L.tables) this.table(t); for (const s of L.signs) this.sign(s);
    for (const k of L.marks) { const t = lettering(k.text, 0.5, '#6d6a64', true); t.rotation.x = -P / 2; t.position.set(0, 0.004, k.z); hall.add(t); }
    Object.assign(this.walk, { walls: L.tables.map((t) => [t, [-t.w / 2, t.w / 2, -t.d / 2, t.d / 2]]), at: [...L.start], y: EYE, yaw: 0, pitch: -0.2, last: 0, fly: false, sig: '' }); this.walk.v.set(0, 0); this.flight = null; this.shadeAt = null; this.touch();
  }
  table(t) {
    const g = new THREE.Group(), M = this.mat, { w, d } = t; g.position.set(t.x, 0, t.z); g.rotation.y = t.r; this.hall.add(g); const geo = new THREE.BoxGeometry(w, SLAB, d), uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.2, (p.getZ(i) + p.getY(i)) / 0.6); this.own.push(geo);
    const top = new THREE.Mesh(geo, M.top); top.position.y = TOP - SLAB / 2; top.castShadow = top.receiveShadow = true; g.add(top); this.part(this.flat, M.dim, [w + 0.5, 1, d + 0.5], [0, 0.003, 0], 0, g);
    const legs = Math.max(2, Math.ceil(w / 2.6) + 1); for (let i = 0; i < legs; i++) { const x = (w / 2 - 0.05) * ((2 * i) / (legs - 1) - 1); for (const z of [-d / 2 + 0.05, d / 2 - 0.05]) this.part(this.cube, M.leg, [0.07, TOP - SLAB, 0.07], [x, (TOP - SLAB) / 2, z], 0, g).castShadow = true; }
    for (const i of t.items) {
      const a = new THREE.Group(); a.position.set(i.lx, TOP, i.lz); a.rotation.y = i.lr; g.add(a); i.spot = a; const [x, z] = toRoom(t, i.lx, i.lz); i.x = x; i.z = z; this.part(this.flat, M.dark, [i.w + 0.05, 1, i.d + 0.05], [0, 0.0012, 0], 0, a);
      i.box = this.part(this.cube, M.box, [i.w, Math.min(0.14, i.h), i.d], [0, Math.min(0.14, i.h) / 2, 0], 0, a); i.box.item = i; this.items.push(i); this.card(i, a);
    }
  }
  /** a small card on the table in front of it */
  card(i, a) {
    const w = Math.min(0.17, Math.max(0.085, i.w - 0.01)), h = 0.036, map = canvas(Math.round(w * 2600), Math.round(h * 2600), (g, W, H) => { g.fillStyle = '#fdfcfa'; g.fillRect(0, 0, W, H); g.fillStyle = INK; fitted(g, i.name, 14, H * 0.36, 36, W - 28); g.fillStyle = '#62666a'; fitted(g, i.note, 14, H * 0.74, 25, W - 28, 600); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.8 })), b = new THREE.Mesh(m.geometry, this.mat.paper); m.rotation.x = -0.75; m.position.set(0, (h / 2) * Math.cos(0.75) + 0.001, i.d / 2 + 0.065); b.castShadow = true; m.add(b); a.add(m);
  }
  sign({ title, sub, x, z, y }) {
    const px = 300, H = 0.42, probe = document.createElement('canvas').getContext('2d'); type(probe, 64, 760); let w = probe.measureText(title).width; type(probe, 30, 600); w = Math.max(w, probe.measureText(sub).width) + 72; const map = canvas(Math.ceil(w), H * px, (g, W, h) => { g.fillStyle = '#fbfaf8'; g.fillRect(0, 0, W, h); g.textAlign = 'center'; g.fillStyle = INK; type(g, 64, 760); g.fillText(title, W / 2, h * 0.4); g.fillStyle = '#62666a'; type(g, 30, 600); g.fillText(sub, W / 2, h * 0.76); });
    const W = w / px, mat = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.15, 1.15, 1.15) }), G = new THREE.PlaneGeometry(W, H); const g = new THREE.Group(); this.hall.add(g); this.signs.push({ g, x, z }); this.part(this.cube, this.mat.hang, [W, H, 0.018], [x, y, z], 0, g); for (const r of [0, Math.PI]) { const m = new THREE.Mesh(G, mat); m.position.set(x, y, z + (r ? -0.011 : 0.011)); m.rotation.y = r; g.add(m); }
    for (const s of [-1, 1]) this.part(this.cube, this.mat.wire, [0.004, ROOF - y - H / 2, 0.004], [x + s * (W / 2 - 0.08), (ROOF + y + H / 2) / 2, z], 0, g);
  }
  clear() {
    for (const i of this.items) this.drop(i); this.items = []; const keep = new Set([this.cube, this.flat, ...Object.values(this.mat)]);
    this.hall?.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !keep.has(o.geometry)) o.geometry.dispose(); if (o.material && !keep.has(o.material)) { o.material.map?.dispose(); o.material.dispose(); } }); this.hall?.removeFromParent(); this.hall = null; this.own = []; this.signs = [];
  }

  // ---- gear comes and goes while you walk
  drop(i) { if (!i.model) return; i.model.group.removeFromParent(); i.model.dispose(); i.model = null; i.box.visible = true; }
  build(i) {
    const m = (i.model = i.reg.preview(i.o, false, small() ? 1.7 : 4)), once = (t) => { if (t) t.onUpdate = () => { t.onUpdate = null; const c = t.image; if (c?.getContext) c.width = c.height = 1; }; }; // the picture is on the graphics card now; phones have little room for canvases
    m.group.traverse((o) => { if (o.isLights) o.material = liveMat; else if (o.material) { once(o.material.map); once(o.material.emissiveMap); } }); i.spot.add(m.group); i.box.visible = false; this.fresh = true; this.touch();
  }
  stock(now) {
    const [x, z] = this.walk.at, R = small() ? 9 : 14, todo = [], go = this.moving(); if (now - (this.built || 0) < this.rest) return;
    for (const i of this.items) { const q = Math.hypot(i.x - x, i.z - z); if (i.model) { if (q > R + 2.5) { this.drop(i); this.fresh = true; } } else { const e = q + (i.z > z + 0.5 ? 4 : 0); if (e < R) todo.push([e, i]); } } // what is behind you can wait
    if (!todo.length) return; todo.sort((a, b) => a[0] - b[0]); const t = performance.now(); // standing still there is time for several at once
    for (const [, i] of todo) { this.build(i); if (go || performance.now() - t > 16) break; } this.built = performance.now(); this.rest = go ? (this.built - t) * 1.5 : 0;
  }
  moving() { return !!this.flight || this.walk.v.length() > 0.05; }

  // ---- moving around
  hit(x, y, list) { const b = this.host.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2), this.camera); return this.ray.intersectObjects(list, false)[0]; }
  point(x, y) { const i = this.hit(x, y, this.items.map((k) => k.box))?.object.item || null; if (i === this.over) return; this.over = i; this.walk.pad.style.cursor = i ? 'pointer' : 'grab'; this.hover(i); }
  /** a device opens; on the floor you walk there */
  tap(x, y) {
    const i = this.hit(x, y, this.items.map((k) => k.box))?.object.item; if (i) return this.open(i.id, i.o); const r = this.ray.ray; if (r.direction.y > -0.05) return; const k = -r.origin.y / r.direction.y, p = r.at(k, new THREE.Vector3()); if (k > 14) return;
    const to = this.walk.clear(p.x, p.z); if (to) this.go(to, this.walk.yaw, this.walk.pitch);
  }
  /** walk somewhere by itself; over the tables when they are in the way */
  go(to, yaw, pitch) {
    const W = this.walk, a = [...W.at], n = Math.hypot(to[0] - a[0], to[1] - a[1]), turn = Math.atan2(Math.sin(yaw - W.yaw), Math.cos(yaw - W.yaw)); W.v.set(0, 0); let high = 0; for (let k = 0; k <= 20; k++) { const x = a[0] + ((to[0] - a[0]) * k) / 20, z = a[1] + ((to[1] - a[1]) * k) / 20, c = W.clear(x, z); if (!c || Math.hypot(c[0] - x, c[1] - z) > 0.02) high = 0.75; }
    if (calm() || n + Math.abs(turn) < 0.01) { W.at = [...to]; W.yaw = yaw; W.pitch = pitch; return this.touch(); } this.flight = { a, to, yaw: W.yaw, turn, p: W.pitch, pitch, high, t: performance.now(), T: Math.min(2600, 450 + n * 230) };
  }
  visit(n) { const s = this.plan.stops[n]; if (s) this.go(s.at, s.yaw, s.pitch); }
  /** the stop you are at now */
  spot() { const [x, z] = this.walk.at, f = this.kind === 'years' ? (s) => (s.at[1] >= z - 0.4 ? s.at[1] - z : 99) : (s) => Math.hypot(s.at[0] - x, s.at[1] - z); let b = 0, d = 1e9; this.plan.stops.forEach((s, n) => { const q = f(s); if (q < d) { d = q; b = n; } }); return this.kind === 'years' || d < 1.6 ? b : -1; }

  start(kind) { if (!this.renderer) this.init(); this.on = this.walk.on = true; this.paused = false; this.rest = 0; this.resize(); this.play = !calm(); if (this.kind !== kind || !this.hall) this.arrange(kind); this.last = 0; this.walk.pad.focus({ preventScroll: true }); this.renderer.setAnimationLoop((now) => this.step(now)); }
  /** the device viewer is in front of it */
  pause(on) { this.paused = on; this.walk.on = !on; this.walk.held.clear(); this.walk.fingers.clear(); this.walk.last = this.last = 0; this.over = null; if (!on) { this.touch(); this.walk.pad.focus({ preventScroll: true }); } }
  stop() { this.on = this.walk.on = false; this.walk.held.clear(); this.walk.fingers.clear(); this.flight = null; this.renderer.setAnimationLoop(null); this.clear(); }
  step(now) {
    if (this.paused) return; const dt = Math.min(250, now - (this.last || now)), W = this.walk, F = this.flight; this.last = now; if (F && W.held.size) this.flight = null;
    if (this.flight) { const k = Math.min(1, Math.max(0, (now - F.t) / F.T)), e = ease(k); W.at = [F.a[0] + (F.to[0] - F.a[0]) * e, F.a[1] + (F.to[1] - F.a[1]) * e]; W.yaw = F.yaw + F.turn * e; W.pitch = F.p + (F.pitch - F.p) * e; W.y = EYE + F.high * Math.sin(Math.PI * e); if (k === 1) this.flight = null; }
    W.step(now); this.stock(now); for (const s of this.signs) s.g.visible = Math.hypot(s.x - W.at[0], s.z - W.at[1]) < (this.kind === 'years' ? 14 : 7.5); // further on they would hang in front of each other
    const n = this.spot(); if (n !== this.stop_) { this.stop_ = n; this.near(n); }
    const [x, z] = W.at; if (this.fresh || !this.shadeAt || Math.hypot(x - this.shadeAt[0], z - this.shadeAt[1]) > 1.5) { const ax = Math.round(x * 2) / 2, az = Math.round((z - Math.cos(W.yaw) * 2.5) * 2) / 2; this.shadeAt = [x, z]; this.fresh = false; this.sun.target.position.set(ax, 0.8, az); this.sun.position.set(ax - 2.2, 8.5, az + 2.6); this.renderer.shadowMap.needsUpdate = true; this.touch(); }
    if (this.play) this.pos = (this.pos + (dt * this.bpm) / 15000) % 1536; if (this.dirty > 0) this.dirty--; else if (!this.play || now - this.drawn < 45) return; this.drawn = now;
    const was = [TIME.uT.value, TIME.uPlay.value, LIT.value]; TIME.uT.value = this.pos; TIME.uPlay.value = +this.play; LIT.value = 1; const worn = WEAR.value; WEAR.value = 0; /* everything in the shop is new */ this.composer.render(dt / 1000); WEAR.value = worn; [TIME.uT.value, TIME.uPlay.value, LIT.value] = was;
  }
}
