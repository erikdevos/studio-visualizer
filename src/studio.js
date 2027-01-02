// The virtual desk: owns the state, the placed items and everything about moving them.
import * as THREE from 'three';
import { REG } from './registry.js';
import { buildDesk } from './scene/desk.js';
import { U, PLATE } from './models/props.js';
import { Cables, canLink } from './scene/cables.js';
import { LIT } from './scene/clock.js';
import { patchFor } from './scene/patch.js';
import { Highlight, TINT } from './scene/highlight.js';
import * as plan from './scene/plan.js';
import { MAX_OUTLETS, aim, limits } from './scene/outlets.js';
import { Team } from './team.js';
import { Walk } from './scene/walk.js';
import { space } from './scene/room.js';
import { ALONG, SIDES } from './scene/walls.js';
import { line } from './scene/lines.js';
import { LAYOUTS, TOPS } from './scene/desk.js';

const { PER } = plan;
const rd = (v) => Math.round(v * 1e4) / 1e4;
const SNAP = 0.005, GAP = 0.003; // steps while dragging; room between devices that are pushed together
/** a part of a surface with little headroom, as an outline */
const lowQuad = (l) => l.q || [[l[0], l[2]], [l[1], l[2]], [l[1], l[3]], [l[0], l[3]]];
export const freeTree = (g) => g.traverse((o) => { if (o.geometry) o.geometry.dispose(); for (const m of [o.material || []].flat()) m.map?.isCanvasTexture || m.dispose(); if (o.isLight) { o.shadow?.map?.dispose(); o.dispose?.(); } });

/** the row a device is in, in an upright rack */
const rowZ = (k) => Math.round(k.z * 200) / 200;
/** carpets lie flat on the floor: everything stands on them, and they may overlap */
const isRug = (it) => REG.get(it.t).cat === 'rug';

/** things that hang on a wall. Their surface number is -2 to -5 (back, left, right, front), x is along the wall and z is minus the height. */
export const isHung = (it) => REG.get(it.t).on.includes('wall');
/** the height of the middle of a picture, in metres */
const EYE = 1.6, NEAT = 0.05;

/** is this stand a rack made for this device? */
const madeFor = (stand, t) => !!stand && !!REG.get(stand.t).fits?.(t, stand.o);

export class Studio {
  constructor(stage) {
    this.stage = stage; this.objs = new Map(); this.sel = 0; this.many = []; /* two or more selected together, see team.js */ this.team = new Team(this); this.on = {};
    this.ray = new THREE.Raycaster(); this.drag = null;
    this.desks = []; this.at = 0; /* the desk being worked on */ this.deskRoot = new THREE.Group(); stage.scene.add(this.deskRoot); this.ring = new THREE.Group(); this.deskMode = false; this.haul = null;
    this.floor = { anchor: new THREE.Group(), rects: [[-3.2, 3.2, -1, 2.4]], id: -1 }; stage.scene.add(this.floor.anchor); stage.sharpAt = () => { const o = this.objs.get(this.sel); return o ? o.group.getWorldPosition(new THREE.Vector3()) : null; }; stage.blocks = () => (this.desk ? this.blocks() : []); stage.footing = () => (this.desk ? this.footing() : []);
    this.sides = Object.keys(SIDES).map((k, n) => ({ id: -2 - n, wall: k, anchor: stage.walls.w[k].face, rects: [[-1, 1, -2.4, 0]], low: [], off: true }));
    const fm = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, toneMapped: false });
    this.okMat = fm(TINT.one); this.rackMat = fm(TINT.rack); this.badMat = fm(TINT.bad);
    this.frame = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), this.okMat); this.frame.add(m); }
    this.hover = 0; this.glow = new Highlight(this); this.wires = new Cables(this); this.wire = ''; this.sock = 0; /* the power outlet being worked on; -1 = the automatic one */ this.tug = null; this.walk = new Walk(this); this.link = null; this.trial = new Set(); // stands added from a device's own panel
    this.bindPointer();
  }
  emit(n, ...a) { this.on[n]?.(...a); }
  get desk() { return this.desks[this.at] || this.desks[0]; }
  /** the settings of every desk; the first one is stored on its own, as it always was */
  get plans() { return [this.state.desk, ...this.state.desks]; }

  // ------------------------------------------------------------ state <-> scene
  load(state) { this.trial.clear(); for (const o of this.objs.values()) this.drop(o); this.objs.clear(); this.state = state; this.sel = this.hover = 0; this.many = []; this.haul = null; this.at = Math.min(this.at, state.desks.length); this.wire = this.wires.sel = ''; this.sock = 0; this.tug = null; this.showView(); this.connect(null); this.base = null; this.rebuildDesk(true); this.mark(); this.emit('select', null); }
  /** what is drawn: cables, and the lights and screens of the gear */
  showView() { const v = this.state.view; if (!v.cables) { this.pickWire(''); this.connect(null); } this.wires.group.visible = v.cables; for (const o of this.objs.values()) if (o.patch) o.patch.visible = v.patch; this.wires.wall(v.room); this.stage.contact = v.contact; this.stage.showRoom(v.room); this.stage.controls.free = this.stage.adrift; this.stage.controls.dirty = true; LIT.value = +v.lit; this.setLook(); this.stage.touch(); }
  /** how used everything is, the air, the film and the background blur */
  setLook() { this.stage.setLook(this.state.look); }
  /** what casts the soft shadow when the room is hidden: [x, z, width, depth, turn, blur, strength] */
  footing() {
    const low = this.desks.flatMap((D) => D.surfaces[0].rects.map(([a, b, c, d]) => [...plan.toRoom(D.plan, (a + b) / 2, (c + d) / 2), b - a, d - c, D.plan.r, 0.42, 0.8]));
    for (const it of this.state.items) { const o = this.objs.get(it.i); if (o?.group.parent !== this.floor.anchor) continue; const [w, d] = this.dims(it), p = o.group.position; low.push([p.x, p.z, w, d, o.group.rotation.y, 0.09, 1]); }
    return low;
  }
  /** everything large enough to stand in the light of an LED strip, as boxes: see lines.js. Nearest to the strips first. */
  blocks() {
    const P = new THREE.Vector3(), L = this.stage.strips, out = this.desks.flatMap((D) => D.surfaces.flatMap((s, i) => s.rects.map(([a, b, c, d]) => { const [x, z] = plan.toRoom(D.plan, (a + b) / 2, (c + d) / 2), t = i ? 0.022 : 0.028; return [x, s.y - t / 2, z, D.plan.r, b - a, t, d - c]; })));
    const gear = this.state.items.flatMap((it) => { const r = REG.get(it.t), o = this.objs.get(it.i); if (!o || !['device', 'speaker', 'furniture'].includes(r.cat)) return []; const [w, d, h] = r.size(it.o).map((v) => v / 1000), e = o.group.matrixWorld.elements; o.group.updateWorldMatrix(true, false); P.setFromMatrixPosition(o.group.matrixWorld); return [[P.x + (e[4] * h) / 2, P.y + (e[5] * h) / 2, P.z + (e[6] * h) / 2, Math.atan2(-e[2], e[0]), w, h * 0.96, d]]; });
    const near = (b) => Math.min(...L.map(([x, , z, w]) => Math.hypot(Math.max(0, Math.abs(b[0] - x) - w / 2), b[2] - z))) - b[5]; return [...out, ...gear.sort((a, b) => near(a) - near(b))];
  }
  setView(k, on = !this.state.view[k]) { if (this.state.view[k] === on) return; this.state.view[k] = on; this.showView(); this.showFrame(); this.commit(); }
  item(i) { return this.state.items.find((x) => x.i === i); }
  children(i) { return this.state.items.filter((x) => x.p === i); }
  dims(it, r = REG.get(it.t)) {
    const [w, d, h] = r.size(it.o), sf = it.i && this.objs.get(it.i)?.surfaces; let top = h / 1000;
    if (sf) for (const k of this.children(it.i)) if (sf[k.s]) top = Math.max(top, this.topOn(sf[k.s], k));
    return [w / 1000, d / 1000, top];
  }
  /** how far a device's sloped panel leans back when it lies flat */
  lean(it) { const r = REG.get(it.t); return Math.atan((r.h - r.front) / r.size(it.o)[1]); }
  /** space an item takes on a surface: in an upright rack that is its panel, rounded up to whole rack units */
  foot(it, sf) { const m = this.dims(it); return sf?.rack ? [m[0], Math.ceil((this.panel(it) - 0.001) / U) * U, m[2]] : m; }
  panel(it) { return this.dims(it)[1] / Math.cos(this.lean(it)); }
  /** highest point of an item standing on a stand's shelf, measured from the stand's foot */
  topOn(sf, k) { if (sf.rack) return REG.get(sf.own.t).size(sf.own.o)[2] / 1000; const [, d, h] = REG.get(k.t).size(k.o), t = Math.abs(sf.anchor.rotation.x); return sf.anchor.position.y + (h * Math.cos(t) + (d / 2) * Math.sin(t)) / 1000; }
  surface(p, s) { return p ? this.objs.get(p)?.surfaces?.[s] : s < -1 ? this.sides[-2 - s] : s < 0 ? this.floor : this.desks[Math.floor(s / PER)]?.surf[s % PER]; }
  /** which desk an item is on, also when it sits in a stand; -1 = the floor */
  deskOf(it) { const s = (it.p ? this.item(it.p) || it : it).s; return s < 0 ? -1 : Math.floor(s / PER); }
  /** the desk closest to a place in the room */
  nearDesk(x, z) { let best = 0, bd = 1e9; this.plans.forEach((d, n) => { const [a, b] = plan.toDesk(d, x, z); for (const [x0, x1, z0, z1] of plan.rectsOf(d)) { const q = Math.hypot(Math.max(x0 - a, 0, a - x1), Math.max(z0 - b, 0, b - z1)); if (q < bd - 1e-6) { bd = q; best = n; } } }); return best; }
  /** the desk to work on: new gear lands here and the Desk panel shows its settings */
  setAt(n) { if (n < 0 || n === this.at || !this.desks[n]) return; this.at = n; this.showDesk(); this.emit('desk'); }

  /** floating in outer space: no floor, no walls and nothing to plug into */
  get adrift() { return this.state.room.size === 'space'; }
  /** the room around the desks as they stand now */
  space() { return space(this.state.room, plan.extent(this.plans), plan.wallLine(this.plans)); }

  rebuildDesk(settle = true) {
    const S = this.state, P = this.plans, old = this.desks; this.frame.removeFromParent(); for (const o of this.objs.values()) o.group.removeFromParent(); this.crowded = 0;
    if (P.length === 1) { Object.assign(P[0], { x: 0, z: 0, r: 0 }); this.at = 0; } else if (S.shape === 'free') P.forEach((_, n) => n && plan.separate(P, n)); else plan.arrange(S.shape, P);
    this.desks = P.map((p, n) => { // a desk that did not change is used again
      const key = JSON.stringify({ ...p, x: 0, z: 0, r: 0, few: P.length < 3 }), j = old.findIndex((d) => d?.key === key); let d = old[j]; if (d) old[j] = null;
      else { d = buildDesk(p); d.key = key; d.surf = d.surfaces.map((s) => { const a = new THREE.Group(); a.position.y = s.y; d.group.add(a); return { ...s, anchor: a }; }); this.addStrip(d, p, P.length > 2 ? 1 : 0); this.deskRoot.add(d.group); }
      d.surf.forEach((f, k) => { f.id = n * PER + k; }); d.n = n; d.plan = p; d.group.userData.desk = n; this.stand(d); return d;
    });
    for (const d of old) if (d) { d.group.removeFromParent(); freeTree(d.group); }
    if (this.base) for (const it of S.items) { const b = this.base.get(it.i); if (b) [it.x, it.z, it.p, it.s] = b; } // sliders always start from the last saved spots
    this.around();
    for (const [i, o] of this.objs) if (!this.item(i)) { this.drop(o); this.objs.delete(i); }
    const roots = S.items.filter((x) => !x.p), kids = S.items.filter((x) => x.p);
    for (const it of [...roots, ...kids]) { this.objs.get(it.i) || this.make(it); }
    for (const it of [...roots, ...kids]) { if (!this.surface(it.p, it.s)) { it.p = 0; it.s = 0; } if (settle && !it.p && !isHung(it)) this.seat(it); this.place(it); }
    for (const it of roots) if (settle && !isHung(it) && this.collides(it, this.surface(0, it.s), it.x, it.z, it.r)) { if (!this.seat(it)) this.crowded++; this.place(it); }
    this.setRoom(); this.shadows(); this.showFrame();
  }
  /** put a desk in its place in the room */
  stand(d) { const { x, z, r } = d.plan; d.group.position.set(x, 0, z); d.group.rotation.y = r; d.group.updateMatrixWorld(true); d.mat = d.group.matrixWorld.clone(); d.inv = d.mat.clone().invert(); }
  /** the floor around the desks, and what stands in the way there */
  around() {
    const sp = this.space(), [l, r, f] = sp.free; this.floor.rects = [[l, r, sp.zBack - 0.05, f]];
    this.floor.low = this.desks.flatMap((d) => plan.quads(d.plan).map((q) => Object.assign([], { q, 4: d.H - 0.035 })));
  }
  addStrip(d, k, lights) {
    if (!k.strip) return;
    const w = d.W - 0.1, y = d.H - 0.034, z = d.zBack + 0.02, c = new THREE.Color(k.stripColor);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.006, 0.01), new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(1 + k.stripPower) })); m.position.set(0, y, z - 0.012); d.group.add(m);
    const l = line(k.stripColor, (lights ? 0.38 : 0.33) * k.stripPower, w); l.position.set(0, y + 0.012, z - 0.035); d.group.add(l);
  }
  setRoom() {
    const P = this.plans, e = plan.extent(P), sp = this.space(), zb = sp.zBack, C = this.stage.controls, zw = this.stage.zWall; this.stage.area = null; this.stage.strips = this.desks.filter((d) => d.plan.strip).map(({ H, W, zBack, plan: p }) => { const [x, z] = plan.toRoom(p, 0, zBack + 0.02); return [x, H - 0.03, z, W - 0.1, p.r, p.stripColor, p.stripPower]; }); this.stage.tops = P.flatMap((p) => plan.rectsOf(p).map(([a, b, c, d]) => [...plan.toRoom(p, (a + b) / 2, (c + d) / 2), b - a, d - c, p.r, p.h / 100, TOPS[p.mat]?.sw || p.color])); this.stage.setRoom(this.state.room); this.stage.fit(sp, e, P.length === 1); if (this.stage.zWall !== zw) this.wires.mark(); // the socket is on the wall
    if (this.state.room.outlets.length) this.wires.mark(); C.box.min.set(e.x0 - 0.9, 0, zb - 0.1); C.box.max.set(e.x1 + 0.9, 2.1, Math.max(1.7, e.z1 + 0.9)); C.far = Math.max(6, Math.hypot(e.x1 - e.x0, e.z1 - e.z0) * 1.9);
    if (sp.size === 'own') { const { l, r, b, f } = sp.rect; C.box.min.set(l, 0, b); C.box.max.set(r, Math.max(2.1, sp.h), f); C.far = Math.max(C.far, Math.min(26, Math.hypot(sp.W, sp.D) * 1.9)); } // you can look into every corner of a room you sized yourself
    if (this.void !== this.adrift) { this.void = this.adrift; this.sock = 0; this.wires.mark(); } C.free = this.stage.adrift; C.dirty = true; if (C.free) C.box.min.y = -0.6;
    this.showDesk(); this.hang(sp);
  }
  /** the walls as they are now: how much of them you can use, and everything that hangs there */
  hang(sp) {
    this.shifted = 0; const R = sp.rect, W = this.stage.walls;
    for (const s of this.sides) {
      const k = s.wall, q = W.w[k], side = k === 'left' || k === 'right', d = ALONG[k], [a, b] = side ? [R.b, R.f] : [R.l, R.r], w = this.state.room.walls[k], at = q.face.position.x;
      s.off = !R.on[k] || w.k === 'curtain'; s.rects = [[Math.min(a * d, b * d) + 0.02, Math.max(a * d, b * d) - 0.02, 0.02 - sp.h, -0.1]]; s.low = q.panel ? [[q.panel[0] - at, q.panel[1] - at, -q.panel[3], -q.panel[2], 0]] : [];
    }
    for (const it of this.state.items) if (!it.p && isHung(it) && this.objs.has(it.i) && !this.surface(0, it.s).off) { const { x, z } = it; this.settle(it); if (it.x !== x || it.z !== z) { this.place(it); this.shifted++; } }
    this.openings();
  }
  /** tell the sun which windows there are to shine through */
  openings() {
    const L = this.state.view.room ? this.state.items.filter((it) => REG.get(it.t).glass && !this.surface(0, it.s).off).map((it) => { const [w, h, up, kind] = REG.get(it.t).glass(it.o); return { wall: this.surface(0, it.s).wall, x: it.x, y: up - it.z, w, h, kind }; }) : [], key = JSON.stringify(L);
    if (this.panes !== key) { this.panes = key; this.stage.setPanes(L); }
  }
  /** where something stands in the room, or what is below it when it hangs on a wall: [x, z] */
  footOf(it) { if (it.s >= -1) return [it.x, it.z]; const a = this.surface(0, it.s).anchor; a.updateWorldMatrix(true, false); const v = a.localToWorld(new THREE.Vector3(it.x, 0, it.z)); return [v.x, v.z]; }
  /** can you see it and grab it? Not when it hangs on a wall that is left out or behind a curtain. */
  shown(it) { if (it.p) return this.shown(this.item(it.p)); const s = this.surface(0, it.s); return !s?.wall || (!s.off && this.stage.walls.seen(s.wall)); }
  /** while dragging along a wall: in line with what hangs there, with the desk, or at eye height */
  neat(it, sf, x, z) {
    const [w, d] = this.dims(it), flat = (r) => Math.abs(Math.sin(2 * r)) < 0.01, size = (o) => { const [a, b] = this.dims(o); return Math.abs(Math.sin(o.r)) > 0.5 ? [b, a] : [a, b]; }; if (!flat(it.r)) return [x, z];
    const [W, H] = size(it), X = [], Z = [-EYE, -(REG.get(it.t).at || EYE)]; if (sf.wall === 'back') X.push(this.desk.plan.x);
    for (const o of this.state.items) { if (o === it || o.p || o.s !== sf.id || !flat(o.r)) continue; const [a, b] = size(o); X.push(o.x, o.x + (a - W) / 2, o.x - (a - W) / 2); Z.push(o.z, o.z + (b - H) / 2, o.z - (b - H) / 2); }
    const near = (v, L) => L.reduce((m, q) => (Math.abs(q - v) < Math.abs(m - v) ? q : m), v + NEAT) , pick = (v, L) => { const q = near(v, L); return q === v + NEAT ? v : q; }; return [pick(x, X), pick(z, Z)];
  }
  // ------------------------------------------------------------ several desks
  /** line around the top of the desk being worked on, while the Desk panel is open */
  showDesk(bad = !!this.haul?.bad) {
    const g = this.ring; g.removeFromParent(); for (const m of [...g.children]) { m.geometry.dispose(); m.removeFromParent(); } this.stage.touch(); const d = this.desk; if (!this.deskMode || !d || this.desks.length < 2) return;
    const R = plan.rectsOf(d.plan), t = 0.012, y = d.H + 0.0015, edge = (x0, z0, x1, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0) + t, 0.003, Math.abs(z1 - z0) + t), bad ? this.badMat : this.rackMat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); g.add(m); }, [[a, b, e, f]] = R;
    if (R.length < 2) { edge(a, e, b, e); edge(a, f, b, f); edge(a, e, a, f); edge(b, e, b, f); }
    else { const [p, q, , h] = R[1], left = p === a; edge(a, e, b, e); edge(left ? b : a, e, left ? b : a, f); edge(left ? q : a, f, left ? b : p, f); edge(left ? q : p, f, left ? q : p, h); edge(p, h, q, h); edge(left ? a : b, e, left ? a : b, h); }
    d.group.add(g);
  }
  setDeskMode(on) { if (this.deskMode === on) return; this.deskMode = on; this.showDesk(); }
  /** a new desk with the looks of the one being worked on */
  copyDesk() { const c = structuredClone(this.desk.plan); c.plug = c.sockets = 0; if (c.layout === 'corner') Object.assign(c, { layout: 'wide', w: LAYOUTS.wide.w, d: Math.max(c.d, LAYOUTS.wide.min[1]) }); return c; }
  addDesk() {
    const S = this.state, P = this.plans; if (P.length >= plan.MAX_DESKS) return false; const c = this.copyDesk(); if (P.length === 1) S.shape = 'side';
    if (S.shape !== 'side') { const e = plan.extent(P); S.shape = 'free'; Object.assign(c, { x: rd(e.x1 + 0.3 + c.w / 200), z: rd(P[0].z - P[0].d / 200 + c.d / 200), r: 0 }); }
    S.desks.push(c); this.at = S.desks.length; this.mark(); this.rebuildDesk(true); this.commit(); this.emit('desk'); return true;
  }
  /** stand the desks in one of the set shapes, adding or leaving out empty ones where needed */
  shape(kind) {
    const S = this.state, need = plan.ARRANGE[kind].n; while (this.plans.length < need) S.desks.push(this.copyDesk());
    if (kind !== 'side') for (let n = this.plans.length - 1; n > 0 && this.plans.length > need; n--) if (!S.items.some((x) => this.deskOf(x) === n)) this.cutDesk(n);
    S.shape = kind; this.at = Math.min(this.at, S.desks.length); this.mark(); this.rebuildDesk(true); this.commit(); this.emit('desk'); return this.plans.length - need;
  }
  /** take a desk out of the list; everything on later desks keeps its place */
  cutDesk(n) {
    const S = this.state, P = this.plans, to = (s) => (s >= (n + 1) * PER ? s - PER : s); P.splice(n, 1); [S.desk, ...S.desks] = P;
    for (const it of S.items) if (!it.p) it.s = to(it.s); for (const [k, v] of Object.entries(S.cables.via)) { S.cables.via[k] = v.filter((q) => Math.floor(q[2] / PER) !== n).map(([x, z, s]) => [x, z, to(s)]); if (!S.cables.via[k].length) delete S.cables.via[k]; }
  }
  /** remove a desk; its gear moves to the other desks as far as it fits. Returns how many things did not fit. */
  removeDesk(n = this.at) {
    if (this.plans.length < 2) return 0; this.select(0); const S = this.state, area = (it) => { const [w, d] = this.dims(it); return w * d; }, rest = this.desks.map((_, m) => m).filter((m) => m !== n).sort((a, b) => Math.abs(a - n) - Math.abs(b - n)); let out = 0;
    const home = (it) => { const { x, z, r } = it; for (const m of rest) { Object.assign(it, { p: 0, s: m * PER, x, z, r }); if (this.seat(it)) return true; } return false; }, gone = (it) => { S.items = S.items.filter((x) => x !== it); this.forget(it.i); this.drop(this.objs.get(it.i)); this.objs.delete(it.i); out++; };
    const list = S.items.filter((x) => !x.p && this.deskOf(x) === n).sort((a, b) => area(b) - area(a)); for (const it of list) it.p = -1; // out of the way first
    for (const it of list) { if (home(it)) continue; const kids = this.children(it.i); it.p = -1; for (const k of kids) { Object.assign(k, { x: 0, z: 0 }); if (!home(k)) gone(k); } gone(it); }
    this.cutDesk(n); if (S.shape !== 'side') S.shape = 'free'; this.at = Math.max(0, Math.min(n, S.desks.length)); this.hover = 0; this.mark(); this.rebuildDesk(true); this.commit(); this.emit('desk'); return out;
  }
  /** turn the desk being worked on, with everything on it */
  turnDesk(by) { const S = this.state, d = this.desk.plan; if (this.plans.length < 2) return; const r = d.r + by; S.shape = 'free'; d.r = rd(Math.atan2(Math.sin(r), Math.cos(r))); plan.separate(this.plans, this.at); this.mark(); this.rebuildDesk(true); this.commit(); this.emit('desk'); }
  sameLook() { const { mat, color, legs, legColor, h, strip, stripColor, stripPower } = this.desk.plan; for (const p of this.plans) Object.assign(p, { mat, color, legs, legColor, h, strip, stripColor, stripPower }); this.rebuildDesk(true); this.commit(); }
  pickDesk(cx, cy) { this.cast(cx, cy); let o = this.ray.intersectObject(this.deskRoot, true)[0]?.object; while (o && o.userData.desk === undefined) o = o.parent; return o ? o.userData.desk : -1; }
  /** dragging a whole desk over the floor */
  haulStart(n, e) {
    this.select(0); this.setAt(n); const d = this.desk, ray = this.cast(e.clientX, e.clientY), hit = this.ray.intersectObject(d.group, true)[0]?.point, y = hit ? hit.y : d.H, p = ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3()); if (!p) return;
    this.haul = { d, y, x0: e.clientX, y0: e.clientY, off: [d.plan.x - p.x, d.plan.z - p.z], from: this.plans.map(({ x, z, r }) => ({ x, z, r })), live: false }; this.stage.controls.enabled = false;
  }
  haulMove(e) {
    const H = this.haul; if (!H.live) { if (Math.hypot(e.clientX - H.x0, e.clientY - H.y0) < 5) return; H.live = true; document.body.classList.add('dragging'); }
    const p = this.cast(e.clientX, e.clientY).intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -H.y), new THREE.Vector3()); if (!p) return; const c = (v) => Math.round(Math.min(5.5, Math.max(-5.5, v)) * 100) / 100, P = this.plans;
    H.d.plan.x = c(p.x + H.off[0]); H.d.plan.z = c(p.z + H.off[1]); if (!e.altKey) plan.snap(P, this.at); H.bad = plan.blocked(P, this.at); this.stand(H.d); const sp = this.space(); if (sp.zBack < this.stage.zBack) this.stage.fit(sp, plan.extent(P), false); this.showDesk(H.bad); this.wires.mark();
  }
  haulEnd(cancel) {
    const H = this.haul; if (!H) return; this.haul = null; this.stage.controls.enabled = true; document.body.classList.remove('dragging'); if (!H.live) return; const P = this.plans;
    if (cancel) P.forEach((d, n) => Object.assign(d, H.from[n])); else { this.state.shape = 'free'; if (!plan.separate(P, this.at)) P.forEach((d, n) => Object.assign(d, H.from[n])); }
    this.rebuildDesk(true); if (!cancel) { this.commit(); this.emit('desk'); }
  }
  make(it) {
    const reg = REG.get(it.t), b = reg.build(it.o), group = new THREE.Group(); group.add(b.group); group.userData.uid = it.i;
    const o = { reg, group, light: b.light, shared: b.shared, jacks: b.jacks, picks: [] };
    o.surfaces = b.surfaces?.map((s, id) => { const a = new THREE.Group(); a.position.set(...s.pos); a.rotation.x = s.tilt; group.add(a); return { id, anchor: a, bay: s.bay, max: s.max, fill: s.fill, rack: s.rack, rects: [s.rack ? [-s.w / 2, s.w / 2, 0, s.d] : [-s.w / 2, s.w / 2, -s.d / 2, s.d / 2]], stand: 1, own: it }; });
    for (const s of o.surfaces || []) if (s?.rack) s.anchor.add(s.rack);
    if (reg.cat === 'device' || reg.cat === 'speaker') { const [w, d, h] = this.dims(it, reg), m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); m.position.y = h / 2; m.visible = false; group.add(m); o.picks = [m]; }
    else b.group.traverse((x) => x.isMesh && !x.userData.noPick && o.picks.push(x));
    for (const p of o.picks) p.userData.uid = it.i;
    this.objs.set(it.i, o); return o;
  }
  drop(o) { o.group.removeFromParent(); if (o.surfaces) for (const s of o.surfaces.filter(Boolean)) for (const c of [...s.anchor.children]) if (c.userData.uid) c.removeFromParent(); if (!o.shared) freeTree(o.group); }
  place(it) { const o = this.objs.get(it.i), s = this.surface(it.p, it.s); if (o.group.parent !== s.anchor) s.anchor.add(o.group);
    if (s.rack) { const a = this.lean(it), h = (o.reg.h + o.reg.front) / 2000; o.group.rotation.set(-a, 0, 0); o.group.position.set(it.x, 0.005 - h * Math.cos(a), it.z + h * Math.sin(a)); }
    else { o.group.position.set(it.x, isRug(it) ? this.layer(it) : 0, it.z); o.group.rotation.set(0, it.r, 0); }
    this.patch(it, o, s.rack ? this.lean(it) : 0); this.spacers(); if (o.reg.glass) this.openings(); this.wires.mark(); this.stage.touch(); }
  /** carpets on top of each other: the newest one lies highest */
  layer(it) { let n = 0; for (const o of this.state.items) { if (o === it) break; if (isRug(o)) n++; } return 0.001 + Math.min(n, 12) * 0.0016; }
  /** patch cables between the sockets of a semi-modular synth; lean = tipped up in an upright rack */
  patch(it, o, lean) {
    if (!it.o.patch || o.lean === lean) return; o.lean = lean; o.patch?.removeFromParent();
    if ((o.patch = patchFor(it.t, o.jacks, lean))) { o.patch.visible = this.state.view.patch; o.group.add(o.patch); }
  }
  /** fit a rack's side blocks to the synth in each bay */
  spacers() {
    for (const [i, o] of this.objs) for (const s of o.surfaces || []) if (s?.rack) this.plates(s);
    else if (s?.fill) {
      const k = this.state.items.find((x) => x.p === i && x.s === s.id), w = k && this.dims(k)[0], W = s.rects[0][1] * 2, gap = (W - w) / 2 - 0.001;
      s.fill.visible = !!k && this.spaced(s, w); if (s.fill.visible) s.fill.children.forEach((b, n) => { b.scale.x = gap; b.position.x = ((n ? 1 : -1) * (W - gap)) / 2; });
    }
  }
  /** steel faceplates of an upright rack, one per row of gear, with a cut-out for each synth */
  plates(s) {
    const H = s.rects[0][3], kids = this.children(s.own.i).filter((k) => this.objs.has(k.i)).map((k) => { const [w, d] = this.foot(k, s); return { x: k.x, z: k.z, w, l: this.panel(k), a: k.z - d / 2, b: k.z + d / 2, own: REG.get(k.t).mount }; }).sort((p, q) => p.a - q.a);
    const key = JSON.stringify(kids); if (s.rack.userData.key === key) return; s.rack.userData.key = key;
    for (const m of [...s.rack.children]) { m.geometry.dispose(); m.removeFromParent(); }
    const rows = []; for (const k of kids) { const r = rows.at(-1); if (r && k.a < r.b - 0.002) { r.b = Math.max(r.b, k.b); r.kids.push(k); } else rows.push({ a: k.a, b: k.b, kids: [k] }); }
    if (s.own.o.blanks) { let z = 0; for (const r of [...rows, { a: H }]) { if (r.a - z > U / 2) rows.push({ a: z, b: r.a, kids: [] }); z = r.b; } }
    for (const r of rows) {
      if (r.kids[0]?.own) continue; // brings its own faceplate
      const q = new THREE.Shape(), box = (p, x0, x1, z0, z1) => { p.moveTo(x0, -z0); p.lineTo(x1, -z0); p.lineTo(x1, -z1); p.lineTo(x0, -z1); p.closePath(); return p; }; box(q, -PLATE / 2, PLATE / 2, r.a + 0.0005, r.b - 0.0005);
      for (const k of r.kids) q.holes.push(box(new THREE.Path(), k.x - k.w / 2 + 0.002, k.x + k.w / 2 - 0.002, k.z - k.l / 2 + 0.002, k.z + k.l / 2 - 0.002));
      const g = new THREE.ExtrudeGeometry(q, { depth: 0.003, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, s.rack.userData.mat); m.castShadow = m.receiveShadow = true; s.rack.add(m);
      const sc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.0025, 14), s.rack.userData.screw, 4), M = new THREE.Matrix4(); // rack screws in the corners
      [[-1, r.a + 0.00635], [1, r.a + 0.00635], [-1, r.b - 0.00635], [1, r.b - 0.00635]].forEach(([x, z], n) => sc.setMatrixAt(n, M.makeTranslation(x * 0.2325, 0.004, z))); s.rack.add(sc);
    }
  }
  /** first row of an upright rack with room: a new row, or next to gear of the same height; the row is spread out evenly */
  slot(k, s, dry) {
    const [w, d] = this.foot(k, s), others = this.children(s.own.i).filter((o) => o.i !== k.i), H = s.rects[0][3];
    for (let z = d / 2; z + d / 2 < H + 0.001; z += U) {
      const row = others.filter((o) => Math.abs(o.z - z) < (this.foot(o, s)[1] + d) / 2 - 0.002), sum = row.reduce((n, o) => n + this.dims(o)[0], w);
      if (sum > (REG.get(k.t).mount ? PLATE : 0.45) || (row.length && sum > 0.45) || row.some((o) => Math.abs(o.z - z) > 0.002 || Math.abs(this.foot(o, s)[1] - d) > 0.002)) continue;
      if (dry) return true; Object.assign(k, { r: 0, z: rd(z) }); const gap = (0.45 - sum) / (row.length + 2); let x = -0.225 + gap;
      for (const o of [...row.sort((a, b) => a.x - b.x), k]) { const ow = this.dims(o)[0]; o.x = rd(x + ow / 2); x += ow + gap; if (o !== k && this.objs.has(o.i)) this.place(o); }
      return true;
    } return false;
  }
  /** narrower than the bay, but too wide to share it: centred, with a spacer on both sides */
  spaced(sf, w) { const gap = sf.fill ? sf.rects[0][1] * 2 - w : 0; return gap > 0.008 && gap < 0.1; }
  /** rebuild one item after its options changed */
  refresh(it) {
    if (this.base) for (const k of this.state.items) { const b = this.base.get(k.i); if (b?.[2] === it.i) [k.x, k.z, k.p, k.s] = b; }
    const kids = this.children(it.i); this.drop(this.objs.get(it.i)); this.make(it); this.place(it);
    const kept = new Set(this.objs.get(it.i).surfaces?.filter(Boolean).flatMap((s) => this.squeeze(s, kids.filter((k) => k.s === s.id))));
    for (const k of kids) { if (!kept.has(k)) this.rehome(k, it); this.place(k); }
    this.shadows(); this.showFrame(); this.stage.touch(3);
  }
  // ------------------------------------------------------------ racks that follow their gear
  /** gear on a shelf from left to right, with half its size in the shelf's own directions */
  rowOf(kids) { return kids.map((k) => { const [w, d] = this.dims(k), c = Math.abs(Math.cos(k.r)), s = Math.abs(Math.sin(k.r)); return { k, x: k.x, a: (w * c + d * s) / 2, b: (w * s + d * c) / 2 }; }).sort((p, q) => p.x - q.x); }
  /** push gear on a shelf closer together so it all stays on; returns what has its place now */
  squeeze(s, kids) {
    if (s.bay || !kids.length) return []; const H = s.rects[0][3];
    if (s.rack) { // lower rows move up just as far as they have to
      if (kids.every((k) => k.z + this.foot(k, s)[1] / 2 < H + 0.001)) return []; let lim = H; const rows = [...new Set(kids.map(rowZ))].sort((a, b) => b - a), to = new Map();
      for (const z of rows) { const d = this.foot(kids.find((k) => rowZ(k) === z), s)[1]; to.set(z, rd(Math.min(z + d / 2, lim) - d / 2)); lim = to.get(z) - d / 2; } if (lim < -0.001) return []; for (const k of kids) k.z = to.get(rowZ(k)); return kids;
    }
    const L = this.rowOf(kids), W = s.rects[0][1], near = (p, q) => Math.abs(p.k.z - q.k.z) < p.b + q.b - 0.001; if (L.every((p) => Math.abs(p.x) + p.a < W + 0.0005)) return [];
    for (let i = L.length - 1; i >= 0; i--) { L[i].hi = W - L[i].a; for (let j = i + 1; j < L.length; j++) if (near(L[i], L[j])) L[i].hi = Math.min(L[i].hi, L[j].hi - L[i].a - L[j].a - GAP); }
    for (let i = 0; i < L.length; i++) { let lo = L[i].a - W; for (let j = 0; j < i; j++) if (near(L[i], L[j])) lo = Math.max(lo, L[j].x + L[i].a + L[j].a + GAP); if (lo > L[i].hi + 0.0006) return []; L[i].x = Math.max(lo, Math.min(L[i].x, L[i].hi)); }
    for (const p of L) p.k.x = rd(p.x); return kids;
  }
  /** the narrowest a stand can be with its gear still next to each other, in mm; 0 = empty, or no width to set */
  snug(it) {
    const reg = REG.get(it.t), r = reg.ranges?.w; if (!r || !reg.holds) return 0; let need = 0;
    for (const s of this.objs.get(it.i).surfaces) { const L = this.rowOf(this.children(it.i).filter((k) => k.s === s.id)); L.forEach((p, i) => { p.l = 0; for (let j = 0; j < i; j++) if (Math.abs(p.k.z - L[j].k.z) < p.b + L[j].b - 0.001) p.l = Math.max(p.l, L[j].l + L[j].a * 2 + GAP); need = Math.max(need, p.l + p.a * 2); }); }
    return need && Math.min(r[1], Math.max(r[0], Math.ceil(need * 1000 - 0.01)));
  }
  /** can a rack have this setting with everything that is in it now? */
  allows(it, key, v) {
    const kids = this.children(it.i), o = { ...it.o, [key]: v }; if (!kids.length) return true;
    if (key === 'tiers' || key === 'cols') return new Set(kids.map((k) => k.s)).size <= o.tiers * o.cols; if (key === 'hp') return kids.every((k) => REG.get(it.t).holds(this.sizeUp(k), o)); return key !== 'u' || this.used(it) <= v;
  }
  /** rack units taken in an upright rack */
  used(it) { const s = this.objs.get(it.i).surfaces[0], rows = new Map(this.children(it.i).map((k) => [rowZ(k), this.foot(k, s)[1]])); return Math.round([...rows.values()].reduce((a, b) => a + b, 0) / U); }
  /** what is left in a rack, in words; '' for open shelves, null when it is full */
  left(it) {
    const L = this.objs.get(it.i).surfaces.filter(Boolean); if (L[0].rack) { const n = it.o.u - this.used(it); return n ? `${n}U free` : null; } if (!L[0].bay) return '';
    const n = L.filter((s) => !this.children(it.i).some((k) => k.s === s.id)).length; return n ? `${n} free ${n > 1 ? 'places' : 'place'}` : null;
  }
  /** everything that still fits in a stand: devices from the list, and gear that stands loose in the setup */
  fitting(i) {
    const S = this.item(i), reg = S && REG.get(S.t); if (!reg?.holds || !this.objs.get(i)) return null; const seen = new Map(), types = new Set();
    for (const r of REG.values()) {
      if (r.cat !== 'device') continue; const k = { i: -1, t: r.id, p: 0, s: 0, x: 0, z: 0, r: 0, o: r.opt }, v = this.sizeUp(k); if (!reg.holds(v, S.o)) continue;
      const key = [v.w, v.d, v.u, v.mount, r.h].join(); if (!seen.has(key)) seen.set(key, this.toShelf(k, S, true)); if (seen.get(key)) types.add(r.id);
    }
    return { types, loose: this.state.items.filter((k) => !k.p && REG.get(k.t).cat === 'device' && types.has(k.t)) };
  }
  /** a new device straight into a stand, which stays selected */
  addInto(type, i, o) { const S = this.item(i), k = this.newItem(type, o); this.state.items.push(k); if (!S || !this.toShelf(k, S)) { this.state.items.pop(); return false; } this.make(k); this.place(k); this.shadows(); this.showFrame(); this.commit(); return true; }
  /** keep gear on its shelf, else on another shelf of the same stand, else on the desk next to it */
  rehome(k, base) {
    if (this.surface(k.p, k.s) && this.canSit(k, this.surface(k.p, k.s)) && this.settle(k)) return;
    if (this.toShelf(k, base)) return;
    Object.assign(k, { x: base.x, z: base.z }); this.toLevel(k, base); this.seat(k);
  }
  /** where gear goes when its stand disappears: the same level, but never the floor for gear that belongs on a desk */
  toLevel(k, base) { k.p = 0; k.s = base.s; if (base.s >= 0 || base.s === -1 && REG.get(k.t).on.includes('floor')) return; if (base.s < -1) [k.x, k.z] = this.footOf({ x: k.x, z: k.z, s: base.s }); const n = this.nearDesk(k.x, k.z); k.s = n * PER; [k.x, k.z] = plan.toDesk(this.plans[n], k.x, k.z); }
  /** put gear in the first free shelf of a stand; false when all are taken */
  toShelf(k, stand, dry) {
    const old = { p: k.p, s: k.s, x: k.x, z: k.z, r: k.r };
    for (const f of this.objs.get(stand.i).surfaces.filter(Boolean)) { Object.assign(k, { p: stand.i, s: f.id, x: 0, z: 0 }); if (f.bay) k.r = 0; if (this.canSit(k, f) && (f.rack ? this.slot(k, f, dry) : this.settle(k))) { if (dry) Object.assign(k, old); return true; } }
    Object.assign(k, old); return false;
  }
  // ------------------------------------------------------------ stands and racks for one device
  /** what a stand needs to know about a device, see props.js */
  sizeUp(it) { const [w, d] = this.dims(it); return { t: it.t, w: w * 1000, d: d * 1000, u: Math.round(this.foot(it, { rack: 1 })[1] / U), mount: !!REG.get(it.t).mount }; }
  /** stands this device fits in: the ones in the setup with a free place, and new ones with the options they need */
  standsFor(it) {
    const v = this.sizeUp(it), here = this.state.items.filter((s) => s.i !== it.p && REG.get(s.t).holds?.(v, s.o) && this.objs.get(s.i)?.surfaces && this.toShelf(it, s, true));
    const rank = (r) => (r.fits?.(it.t, r.opt) ? 0 : r.upright ? (v.mount || (r.slim && v.w > 300) ? 1 : 5) : /^(riser|key)/.test(r.id) ? 4 : /^stand-[a-z]/.test(r.id) ? 2 : 3);
    const fresh = [...REG.values()].filter((r) => r.take).map((r) => ({ reg: r, o: r.take(v), made: !!r.fits?.(it.t, r.opt) })).filter((x) => x.o).sort((a, b) => rank(a.reg) - rank(b.reg));
    return { here, fresh };
  }
  /** a stand that was only added to try it with this device: it goes when the device moves on to another one */
  trialOf(it) { const P = this.item(it.p); return P && this.trial.has(P.i) && this.children(P.i).length === 1 ? P : null; }
  clear(s) { if (!s) return; this.state.items = this.state.items.filter((x) => x !== s); this.forget(s.i); this.drop(this.objs.get(s.i)); this.objs.delete(s.i); this.trial.delete(s.i); }
  /** a free spot for a new stand, as close as possible to where the device is now. A rack gets fewer tiers when that is what fits. */
  spotFor(it, type, o) {
    const reg = REG.get(type), P = this.item(it.p) || it, was = it.p, base = { ...reg.opt, ...o }, on = this.deskOf(it), first = on < 0 ? this.at : on, T = this.trialOf(it), tp = T?.p; it.p = -1; if (T) T.p = -1;
    const sizes = reg.fits ? reg.choices.tiers.filter((n) => n <= base.tiers).reverse().map((tiers) => ({ ...base, tiers })) : [base], out = () => { it.p = was; if (T) T.p = tp; };
    for (const opt of sizes) {
      const s = this.newItem(type, opt); if (!reg.on.includes('desk')) { const D = this.desks[first], [x, z] = plan.toRoom(D.plan, D.W / 2 + 0.35, D.zBack + 0.3), p = this.free(s, this.floor, x, z, D.plan.r); if (p) { Object.assign(s, { s: -1, x: rd(p[0]), z: rd(p[1]), r: D.plan.r }); out(); return s; } continue; }
      for (const n of [first, ...this.desks.map((_, m) => m).filter((m) => m !== first)]) for (const sf of [...this.desks[n].surf].sort((a, b) => (b.id === P.s) - (a.id === P.s))) {
        const near = n === on, r = near ? P.r : 0, p = this.anySpot(s, sf, near ? P.x : 0, near ? P.z : this.desks[n].zBack + 0.18, r); if (p) { Object.assign(s, { s: sf.id, x: rd(p[0]), z: rd(p[1]), r }); out(); return s; }
      }
    } out(); return null;
  }
  /** like free(), but it looks at the whole surface in steps of 1 cm, so it is quick to say no */
  anySpot(it, sf, x, z, r) {
    const dim = this.foot(it, sf), [w, d] = dim, c = Math.abs(Math.cos(r)), q = Math.abs(Math.sin(r)), ex = (w * c + d * q) / 2, ez = (w * q + d * c) / 2, L = [];
    for (const [a, b, e, f] of sf.rects) { const nx = Math.floor((b - a - ex * 2) / 0.01), nz = Math.floor((f - e - ez * 2) / 0.01); if (nx < 0 || nz < 0) continue; for (let i = 0; i <= nx + 1; i++) for (let k = 0; k <= nz + 1; k++) { const X = Math.min(b - ex, a + ex + i * 0.01), Z = Math.min(f - ez, e + ez + k * 0.01); L.push([X, Z, (X - x) ** 2 + (Z - z) ** 2]); } }
    if (sf.rects.some(([a, b, e, f]) => x - ex >= a && x + ex <= b && z - ez >= e && z + ez <= f)) L.push([x, z, 0]);
    const near = this.state.items.filter((o) => o.i !== it.i && this.surface(o.p, o.s) === sf && !REG.get(o.t).clear && !isRug(o)).map((o) => { const [ow, od] = this.foot(o, sf); return [o.x, o.z, Math.min(ow, od) / 2 - 0.002]; }), clear = REG.get(it.t).clear; // the circle inside each neighbour: a quick no for most spots
    const hit = ([X, Z]) => !clear && near.some(([a, b, m]) => { const u = a - X, v = b - Z, dx = Math.max(0, Math.abs(u * Math.cos(r) - v * Math.sin(r)) - w / 2), dz = Math.max(0, Math.abs(u * Math.sin(r) + v * Math.cos(r)) - d / 2); return dx * dx + dz * dz < m * m; });
    return L.sort((a, b) => a[2] - b[2]).find((p) => !hit(p) && !this.collides(it, sf, p[0], p[1], r, dim)) || null;
  }
  /** where furniture goes by itself: with its back to a wall, beside the desks and not under them, as close to the desk being worked on as it can be. Returns [x, z, turn]. */
  alongWall(it) {
    const R = this.stage.rect, [w, d, h] = this.dims(it), air = [w + 0.06, d, h], [[a, b, e, f]] = this.floor.rects, P = this.desk.plan, L = [], low = this.floor.low || [], g = 0.03;
    const line = (from, to, at) => { for (let q = from; q <= to + 1e-6; q += 0.05) L.push(at(q)); };
    line(a + w / 2 + g, b - w / 2 - g, (x) => [x, e + d / 2 + g, 0]); if (R.on.left) line(e + w / 2 + g, f - w / 2 - g, (z) => [a + d / 2 + g, z, Math.PI / 2]); if (R.on.right) line(e + w / 2 + g, f - w / 2 - g, (z) => [b - d / 2 - g, z, -Math.PI / 2]);
    const far = ([x, z]) => Math.hypot(x - P.x, z - P.z); return L.sort((p, q) => far(p) - far(q)).find(([x, z, r]) => !this.collides(it, this.floor, x, z, r, air) && !low.some((l) => this.overlap(this.corners(x, z, r, w, d), lowQuad(l)))) || null;
  }
  /** put a device in a stand: one from the setup (its number) or a new one (its type and options). Returns the stand, or null when there is no room. */
  putIn(i, to, o) {
    const it = this.item(i), old = { p: it.p, s: it.s, x: it.x, z: it.z, r: it.r }, T = this.trialOf(it), tp = T?.p; let s = typeof to === 'number' ? this.item(to) : this.spotFor(it, to, o); if (!s) return null;
    if (T) T.p = -1; if (s.i !== to) { this.state.items.push(s); this.make(s); it.p = -1; this.place(s); } it.r = 0;
    if (!this.toShelf(it, s)) { Object.assign(it, old); if (s.i !== to) { this.state.items.pop(); this.drop(this.objs.get(s.i)); this.objs.delete(s.i); } if (T) T.p = tp; return null; }
    if (s.i !== to) this.trial.add(s.i); this.place(it); this.clear(T); this.moved(it); return s;
  }
  /** take a device out of its stand and put it on the desk; false when there is no room */
  takeOut(i) {
    const it = this.item(i), P = this.item(it.p), old = { ...it }, n = Math.max(0, this.deskOf(it)), T = this.trialOf(it), tp = T?.p, ps = P.s; it.p = -1; if (T) T.p = -1; it.r = P.s < 0 ? 0 : P.r;
    const all = [n, ...this.desks.map((_, m) => m).filter((m) => m !== n)].flatMap((m) => this.desks[m].surf);
    for (const sf of all) { const near = sf.id === ps, p = this.anySpot(it, sf, near ? P.x : 0, near ? P.z + 0.2 : 0.1, it.r); if (p) { Object.assign(it, { p: 0, s: sf.id, x: rd(p[0]), z: rd(p[1]) }); this.place(it); this.clear(T); this.moved(it); return true; } }
    Object.assign(it, old); if (T) T.p = tp; return false;
  }
  moved(it) { this.place(it); this.shadows(); this.setAt(this.deskOf(it)); this.showFrame(); this.commit(); this.emit('select', it); }
  /** the places in the stand this device is in: rows from top to bottom, each with who sits there */
  places(it) {
    const o = this.objs.get(it.p); if (!o || o.surfaces.some((s) => s?.rack)) return null; const L = o.surfaces.filter(Boolean); if (L.length < 2) return null;
    const cell = (s) => ({ id: s.id, tier: (s.id % 8) + 1, col: Math.floor(s.id / 8) + 1, who: this.children(it.p).filter((k) => k.s === s.id) }), rows = [];
    for (const s of L) (rows[s.id % 8] = rows[s.id % 8] || []).push(cell(s)); return rows.reverse();
  }
  /** move a device to another place in its stand; what sits there comes back the other way when needed */
  toPlace(i, s) {
    const it = this.item(i), old = { s: it.s, x: it.x, z: it.z }, there = this.children(it.p).filter((k) => k.s === s), go = (k, f) => { Object.assign(k, { s: f, x: 0, z: 0 }); return this.canSit(k, this.surface(k.p, f)) && this.settle(k); };
    if (it.s === s) return false; if (go(it, s)) { this.moved(it); return true; } Object.assign(it, old); if (there.length !== 1) return false;
    const [k] = there, was = { s: k.s, x: k.x, z: k.z }; Object.assign(k, { s: -9 }); if (go(it, s) && go(k, old.s)) { this.place(k); this.moved(it); return true; } Object.assign(k, was); Object.assign(it, old); return false;
  }
  /** up or down in an upright rack, over other gear to the next free height */
  hop(i, dir) {
    const it = this.item(i), sf = this.surface(it.p, it.s), H = sf.rects[0][3], d = this.foot(it, sf)[1];
    for (let z = it.z + dir * U; z - d / 2 > -0.001 && z + d / 2 < H + 0.001; z += dir * U) for (const x of [it.x, 0]) if (!this.collides(it, sf, x, z, 0)) { it.x = x; it.z = rd(z); this.moved(it); return true; }
    return false;
  }
  /** move matching gear that is already in the setup into a rack's empty bays */
  gather(i = this.sel) {
    const rack = this.item(i), up = REG.get(rack.t).upright; let n = 0;
    const loose = (k) => { const P = this.item(k.p), r = REG.get(k.t); return up ? r.cat === 'device' && r.info.category !== 'mixer' && !(P && (REG.get(P.t).upright || REG.get(P.t).fits)) : madeFor(rack, k.t) && !madeFor(P, k.t); };
    const list = this.state.items.filter(loose); if (up) list.sort((a, b) => this.dims(b)[0] - this.dims(a)[0]);
    for (const k of list) if (this.toShelf(k, rack)) { this.place(k); n++; }
    if (n) { this.shadows(); this.showFrame(); this.commit(); } return n;
  }
  shadows() { this.wires.mark(); let n = 0; for (const it of this.state.items) { const o = this.objs.get(it.i); if (o?.light && o.reg.shadow) o.light.castShadow = n++ < 4; } this.stage.lamps = [...this.objs.values()].map((o) => o.light).filter(Boolean); this.spacers(); this.openings(); this.stage.touch(3); }

  // ------------------------------------------------------------ geometry on a surface
  clamp(sf, x, z, r, w, d) {
    if (sf.rack) { const H = sf.rects[0][3], m = Math.max(0, 0.225 - w / 2); return [Math.abs(x) < 0.02 ? 0 : Math.min(m, Math.max(-m, x)), Math.min(Math.round((H - d) / U), Math.max(0, Math.round((z - d / 2) / U))) * U + d / 2]; }
    if (this.spaced(sf, w)) x = 0; // centred between the spacers
    const c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r)), ex = (w * c + d * s) / 2, ez = (w * s + d * c) / 2; let best = null;
    const inside = (px, pz) => sf.rects.some(([a, b, e, f]) => px >= a - 1e-4 && px <= b + 1e-4 && pz >= e - 1e-4 && pz <= f + 1e-4);
    if (sf.rects.length > 1 && this.corners(x, z, r, w, d).every(([a, b]) => inside(a, b))) return [x, z];
    for (const [a, b, e, f] of sf.rects) {
      const X = b - a >= ex * 2 ? Math.min(b - ex, Math.max(a + ex, x)) : (a + b) / 2, Z = f - e >= ez * 2 ? Math.min(f - ez, Math.max(e + ez, z)) : (e + f) / 2, q = (X - x) ** 2 + (Z - z) ** 2;
      if (!best || q < best[2]) best = [X, Z, q];
    }
    return best;
  }
  corners(x, z, r, w, d) { const c = Math.cos(r), s = Math.sin(r); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = (a * w) / 2, v = (b * d) / 2; return [x + u * c + v * s, z - u * s + v * c]; }); }
  overlap(A, B) { return plan.overlap(A, B); }
  collides(it, sf, x, z, r, dim = this.foot(it, sf)) {
    if (sf.rack && (Math.abs(r) > 0.001 || (dim[0] > 0.451 && !REG.get(it.t).mount) || z - dim[1] / 2 < -0.001 || z + dim[1] / 2 > sf.rects[0][3] + 0.001)) return true;
    if (sf.bay) { const [[a, b, e, f]] = sf.rects, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r)); if (dim[0] * c + dim[1] * s > b - a + 0.001 || dim[0] * s + dim[1] * c > f - e + 0.001) return true; }
    if (isRug(it) || sf.off) return false; const [w, d, h] = dim, C = this.corners(x, z, r, w, d), my = REG.get(it.t).clear?.(it.o) / 1000 || 0;
    const parts = sf === this.floor && REG.get(it.t).parts?.(it.o).map(([a, b, px, pz, t]) => { const c = Math.cos(r), s = Math.sin(r), u = px / 1000, v = pz / 1000; return [this.corners(x + u * c + v * s, z - u * s + v * c, r, a / 1000, b / 1000), t / 1000]; }); // a chair: the seat goes under a desk, the back does not
    for (const l of sf.low || []) if ((parts || [[C, h]]).some(([q, t]) => t > l[4] && this.overlap(q, lowQuad(l)))) return true;
    if (sf.own && !sf.own.p) {
      const P = sf.own, low = this.surface(0, P.s)?.low; if (low) { const [pw, pd] = this.dims(P), Q = this.corners(P.x, P.z, P.r, pw, pd), top = this.topOn(sf, it); for (const l of low) if (top > l[4] && this.overlap(Q, lowQuad(l))) return true; }
    }
    for (const o of this.state.items) {
      if (o.i === it.i || isRug(o) || this.surface(o.p, o.s) !== sf || (this.mates?.has(o.i) && this.mates.get(o.i) === this.mates.get(it.i))) continue;
      const [ow, od, oh] = this.foot(o, sf), oc = REG.get(o.t).clear?.(o.o) / 1000 || 0; if ((oc && h < oc) || (my && oh < my)) continue;
      if (this.overlap(C, this.corners(o.x, o.z, o.r, ow, od))) return true;
    } return false;
  }
  /** closest free spot to (x, z), or null when the surface is full */
  free(it, sf, x, z, r) {
    const dim = this.foot(it, sf), [w, d] = dim, ok = (a, b) => { const p = this.clamp(sf, a, b, r, w, d); return this.collides(it, sf, p[0], p[1], r, dim) ? null : p; };
    let p = ok(x, z); if (p) return p; const max = sf.stand && !sf.rack ? 1 : 2.2;
    for (let q = SNAP; q < max; q += SNAP) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if ((p = ok(x + a * q, z + b * q))) return p;
      if (!sf.stand || sf.rack) for (let k = 1; k < 24; k++) if (k % 6) { const t = (k / 24) * Math.PI * 2; if ((p = ok(x + (Math.cos(t) * q) / 1.4, z + (Math.sin(t) * q) / 1.4))) return p; }
    } return null;
  }
  settle(it) { const s = this.surface(it.p, it.s), p = this.free(it, s, it.x, it.z, it.r) || this.clamp(s, it.x, it.z, it.r, ...this.foot(it, s)); it.x = rd(p[0]); it.z = rd(p[1]); return !this.collides(it, s, it.x, it.z, it.r); }
  /** settle on its own level, or on the other one of a 2-tier desk when it doesn't fit */
  seat(it) {
    const { x, z, s } = it, ok = this.settle(it), a = { x: it.x, z: it.z, s }; if (s < 0 || !(this.desks[Math.floor(s / PER)]?.surf.length > 1)) return ok;
    const da = ok ? Math.hypot(a.x - x, a.z - z) : 9; if (da < 0.1) return true;
    Object.assign(it, { x, z, s: s % PER ? s - 1 : s + 1 }); if (this.settle(it) && Math.hypot(it.x - x, it.z - z) < da) return true; Object.assign(it, a); return ok;
  }
  canSit(it, sf) { const reg = REG.get(it.t); if (sf.wall) return !sf.off && reg.on.includes('wall'); if (sf === this.floor) return reg.on.includes('floor'); if (!reg.on.includes('desk')) return false; if (!sf.stand) return true; if (sf.max && this.dims(it)[2] > sf.max) return false; if (sf.rack) return reg.cat === 'device' && (reg.mount || this.dims(it)[0] <= 0.451) && this.foot(it, sf)[1] <= sf.rects[0][3] + 0.001; if (sf.bay) { const [w, d] = this.dims(it); if (w > sf.rects[0][1] * 2 + 0.001 || d > sf.rects[0][3] * 2 + 0.001) return false; } const o = this.objs.get(it.i); return !(o ? o.surfaces : reg.cat === 'stand'); }

  // ------------------------------------------------------------ actions
  newItem(type, o) { const i = Math.max(0, ...this.state.items.map((x) => x.i)) + 1; const it = { i, t: type, p: 0, s: REG.get(type).on.includes('desk') ? this.at * PER : REG.get(type).on.includes('wall') ? this.sides.find((s) => !s.off)?.id ?? -2 : -1, x: 0, z: 0, r: 0, o: { ...REG.get(type).opt, ...o } }; return it; }
  /** add at the first free spot; speakers come as a pair */
  /** on the desk being worked on, else on another one with room */
  add(type, o) { const at = this.at; for (const n of [at, ...this.desks.map((_, m) => m).filter((m) => m !== at)]) { this.at = n; if (this.addTo(type, o)) { if (n !== at) { this.at = at; this.setAt(n); } return true; } } this.at = at; return false; }
  addTo(type, o) {
    const reg = REG.get(type), put = (x, z, r, on) => { const it = this.newItem(type, o); it.s = on ?? it.s; const s = this.surface(it.p, it.s); it.r = r; const p = this.free(it, s, x, z, r); if (!p) return null; it.x = rd(p[0]); it.z = rd(p[1]); this.state.items.push(it); this.make(it); this.place(it); return it; };
    const D = this.desk; let it;
    for (const rack of this.state.items.filter((x) => madeFor(x, type))) { const k = this.newItem(type, o); this.state.items.push(k); if (this.toShelf(k, rack)) { this.make(k); this.place(k); it = k; break; } this.state.items.pop(); }
    const near = this.item(this.sel), rack = near && [near, this.item(near.p)].find((x) => x && REG.get(x.t).upright);
    if (!it && rack && reg.cat === 'device') { const k = this.newItem(type, o); this.state.items.push(k); if (this.toShelf(k, rack)) { this.make(k); this.place(k); it = k; } else this.state.items.pop(); } // an upright rack that is selected gets the gear
    if (!it && near && (reg.cat === 'small' || reg.cat === 'plant') && reg.on.includes('desk') && ['furniture', 'wall'].includes(REG.get(near.t).cat) && this.objs.get(near.i).surfaces) { const k = this.newItem(type, o); this.state.items.push(k); if (this.toShelf(k, near)) { this.make(k); this.place(k); it = k; } else this.state.items.pop(); } // a cabinet or shelf that is selected gets the small things
    if (it) { /* went straight into a rack */ }
    else if (reg.pair) { const x = D.W / 2 - reg.size({})[0] / 2000 - 0.02; const a = put(-x, D.zBack + 0.15, 0.26); it = put(x, D.zBack + 0.15, -0.26); it = it || a; }
    else if (reg.cat === 'rug') it = put(...plan.toRoom(D.plan, 0, 0.35), D.plan.r);
    else if (reg.on.includes('wall')) { if (!this.state.view.room) this.setView('room', true); const t = this.newItem(type, o), dim = this.dims(t), [w, d] = dim, air = [w + 0.1, d + 0.1, dim[2]], up = -(reg.at || EYE), sides = reg.glass ? [1, 2, 3, 0].map((n) => this.sides[n]) : this.sides; // a window in a side wall gives the nicest light
      for (const s of sides) if (!it && !s.off) { const [[a, b]] = s.rects, [, , at] = D.mat.elements.slice(12), z0 = ALONG[s.wall] * (at + 0.25), X = s.wall === 'back' ? D.plan.x : s.wall === 'front' ? -D.plan.x : Math.min(b - w / 2, Math.max(a + w / 2, z0)); /* level with the desk */ let x = X; for (let q = 0, hit = false; q < b - a && !hit; q += 0.01) for (const v of [X + q, X - q]) { const p = this.clamp(s, v, up, 0, w, d); if (Math.abs(p[0] - v) < 0.001 && !this.collides(t, s, p[0], p[1], 0, air)) { x = v; hit = true; break; } } it = put(x, up, 0, s.id); } // next to what hangs there, with some air in between
    }
    else if (reg.seat) it = put(...plan.toRoom(D.plan, 0, D.D / 2 + 0.16), D.plan.r);
    else if (reg.cat === 'furniture' || reg.cat === 'plant' && !reg.on.includes('desk')) { const t = this.newItem(type, o), w = this.alongWall(t), p = w || this.anySpot(t, this.floor, ...plan.toRoom(D.plan, 0, D.D / 2 + 1.2), D.plan.r); if (p) it = put(p[0], p[1], w ? w[2] : D.plan.r); }
    else if (!reg.on.includes('desk')) it = put(...plan.toRoom(D.plan, D.W / 2 + 0.35, D.zBack + 0.3), D.plan.r);
    else {
      const z = reg.cat === 'device' ? 0.02 : D.zBack + 0.18; let x = 0;
      if (reg.cat === 'stand') { // stands line up along the back before one goes in front of another
        const t = this.newItem(type, o), sf = D.surf[0], [w, d] = this.dims(t);
        for (let q = 0, hit = false; q < D.W / 2 && !hit; q += 0.01) for (const X of [q, -q]) { const p = this.clamp(sf, X, z, 0, w, d); if (Math.abs(p[0] - X) < 0.001 && !this.collides(t, sf, p[0], p[1], 0)) { x = X; hit = true; break; } }
      }
      it = put(x, z, 0);
    }
    if (!it && reg.fits) { // no room: a rack may stand where its own gear is now, and take that gear in
      const gear = this.state.items.filter((k) => reg.fits(k.t, reg.opt) && !madeFor(this.item(k.p), k.t)).slice(0, reg.opt.tiers * reg.opt.cols), was = gear.map((k) => ({ p: k.p, s: k.s, x: k.x, z: k.z }));
      for (const k of gear) k.p = -1;
      it = gear.length ? put(0, D.zBack + 0.18, 0) : null;
      gear.forEach((k, n) => { Object.assign(k, was[n]); if (it && this.toShelf(k, it)) this.place(k); });
    }
    if (!it) return false; this.shadows(); this.select(it.i); this.commit(); return true;
  }
  remove(i = this.sel) {
    const it = this.item(i); if (!it) return; this.trial.delete(i); const kids = this.children(i), base = it;
    this.state.items = this.state.items.filter((x) => x !== it); this.forget(i);
    this.drop(this.objs.get(i)); this.objs.delete(i);
    let tight = 0; const up = REG.get(base.t).upright;
    for (const k of kids) { k.x += base.x; k.z = up ? base.z : k.z + base.z; this.toLevel(k, base); if (!this.seat(k)) tight++; this.place(k); }
    if (this.sel === i) this.select(0); this.shadows(); this.commit(); if (tight) this.emit('tight', tight);
  }
  duplicate(i = this.sel) { const it = this.item(i); if (!it) return false; const c = { ...structuredClone(it), i: this.newItem(it.t).i }, s = this.surface(c.p, c.s); if (isRug(c)) { c.x += 0.3; c.z += 0.3; } const p = this.free(c, s, c.x, c.z, c.r) || null; if (!p) return false; c.x = rd(p[0]); c.z = rd(p[1]); this.state.items.push(c); this.make(c); this.place(c); this.shadows(); this.select(c.i); this.commit(); return true; }
  rotate(rad, i = this.sel) { const it = this.item(i); if (!it || REG.get(it.t).level) return; const was = [it.r, it.x, it.z]; it.r = rd(Math.atan2(Math.sin(rad), Math.cos(rad))); if (!this.settle(it)) [it.r, it.x, it.z] = was; this.place(it); this.showFrame(); }
  /** how far one press turns it: a picture goes from upright to lying down */
  turnStep(it) { return isHung(it) ? Math.PI / 2 : Math.PI / 12; }
  nudge(dx, dz) { const it = this.item(this.sel); if (!it) return; const s = this.surface(it.p, it.s), [w, d] = this.foot(it, s); if (s.rack) { dx *= 2.5; dz = Math.sign(dz) * U; } const p = this.clamp(s, it.x + dx, it.z + dz, it.r, w, d); if (this.collides(it, s, p[0], p[1], it.r)) return; it.x = rd(p[0]); it.z = rd(p[1]); this.place(it); this.commit(); }
  setOpt(k, v, i = this.sel) { const it = this.item(i); it.o[k] = v; this.refresh(it); if (!it.p) { this.settle(it); this.place(it); } this.showFrame(); }
  mark() { this.base = new Map(this.state.items.map((x) => [x.i, [x.x, x.z, x.p, x.s]])); }
  commit() { this.mark(); this.emit('change'); }
  select(i) { const had = this.many.length; this.many = []; if (this.sock) { this.sock = 0; this.wires.mark(); if (!i && !this.sel) this.emit('select', null); } if (this.wire) this.pickWire('', !i); if (i) this.setAt(this.deskOf(this.item(i))); if (this.sel === i && !had) return this.showFrame(); this.sel = i; this.showFrame(); this.emit('select', i ? this.item(i) : null); }
  // ------------------------------------------------------------ cables
  /** drop what was changed by hand on the cables of a removed item */
  forget(i) { const c = this.state.cables, hit = (k) => k.split(':').slice(1).includes(String(i)); c.add = c.add.filter(([, a, b]) => a !== i && b !== i); c.cut = c.cut.filter((k) => !hit(k)); for (const o of [c.tint, c.via]) for (const k of Object.keys(o)) if (hit(k)) delete o[k]; }
  wireOf(key) { return this.wires.list.find((l) => l.key === key); }
  pickWire(key, tell = true) { if (this.wire === key) return; if (key) { this.sock = 0; this.sel = 0; this.many = []; this.showFrame(); } this.wire = this.wires.sel = key; this.wires.mark(); if (tell) this.emit('wire', key ? this.wireOf(key) : null); this.stage.touch(); }
  removeWire(key = this.wire) { const l = this.wireOf(key), c = this.state.cables; if (!l) return; if (l.hand) c.add = c.add.filter(([k, a, b]) => `${k}:${a}:${b}` !== key); else c.cut.push(key); delete c.tint[key]; delete c.via[key]; this.pickWire(''); this.wires.mark(); this.commit(); }
  /** dragging a cable: the place where it was grabbed gets a fixed point on the desk that follows the pointer */
  pullStart(key, e) { const l = this.wireOf(key); this.pull = { key, x0: e.clientX, y0: e.clientY, p: this.wires.hit.clone(), l, was: JSON.stringify(this.state.cables.via[key] || null), n: -1 }; this.stage.controls.enabled = false; }
  pullMove(e) {
    const P = this.pull, c = this.state.cables.via, deskAt = (s) => this.desks[Math.floor(s / PER)], Y = (s) => this.surface(0, s).y; if (P.n < 0 && Math.hypot(e.clientX - P.x0, e.clientY - P.y0) < 5) return;
    const lv = [...new Set(P.l.levels)].filter((s) => s >= 0); if (!lv.length) return; const ray = this.cast(e.clientX, e.clientY), at = new THREE.Vector3(), plane = new THREE.Plane(), local = (s) => ray.clone().applyMatrix4(deskAt(s).inv); let hit = null;
    if (P.n < 0) { // near an earlier point: move that one, otherwise put a new one in the right place in the row
      const path = P.l.path, idx = (p) => { let b = 0, bd = 1e9; path.forEach((q, i) => { const d = q.distanceToSquared(p); if (d < bd) { bd = d; b = i; } }); return b; }, me = idx(P.p), old = P.l.via.find((v) => v.distanceTo(P.p) < 0.06), list = (c[P.key] = c[P.key] || []);
      P.low = P.p.y < Math.min(...lv.map(Y)) - 0.008; const far = (s) => { const [x, z] = plan.toDesk(deskAt(s).plan, P.p.x, P.p.z); return Math.abs(Y(s) - P.p.y) + Math.min(...this.surface(0, s).rects.map(([a, b, f, g]) => Math.hypot(Math.max(a - x, 0, x - b), Math.max(f - z, 0, z - g)))); }; P.s = lv.reduce((a, b) => (far(b) < far(a) ? b : a));
      if (old) P.n = old.n; else if (list.length >= 6) P.n = P.l.via.reduce((a, b) => (b.distanceTo(P.p) < a.distanceTo(P.p) ? b : a), P.l.via[0])?.n ?? 0; else { const next = P.l.via.filter((v) => idx(v) > me).map((v) => v.n); P.n = next.length ? Math.min(...next) : list.length; list.splice(P.n, 0, [...plan.toDesk(deskAt(P.s).plan, P.p.x, P.p.z), P.s]); }
      this.pickWire(P.key); document.body.classList.add('dragging');
    }
    if (P.low) { const { zBack } = deskAt(P.s); if (local(P.s).intersectPlane(plane.set(new THREE.Vector3(0, 0, 1), -zBack), at)) hit = [at.x, zBack + 0.02, P.s]; } // the part that hangs behind the desk slides along the edge
    else for (const s of [...lv].sort((a, b) => Y(b) - Y(a))) { if (!local(s).intersectPlane(plane.set(new THREE.Vector3(0, 1, 0), -Y(s)), at)) continue; const on = this.surface(0, s).rects.some(([a, b, f, g]) => at.x > a && at.x < b && at.z > f && at.z < g); if (on || (s === P.s && !hit)) hit = [at.x, at.z, s]; if (on) break; }
    if (hit && Math.hypot(hit[0], hit[1]) < 6) { c[P.key][P.n] = hit.map((v) => Math.round(v * 1000) / 1000); this.wires.mark(); this.stage.touch(); }
  }
  pullEnd(cancel) {
    const P = this.pull, c = this.state.cables.via; this.pull = null; this.stage.controls.enabled = true; document.body.classList.remove('dragging'); if (P.n < 0) { if (!cancel) this.pickWire(P.key); return; }
    if (cancel) { const w = JSON.parse(P.was); if (w) c[P.key] = w; else delete c[P.key]; } this.wires.mark(); if (!cancel) this.commit(); this.emit('wire', this.wireOf(P.key));
  }
  // ------------------------------------------------------------ power outlets
  /** the outlet under the pointer, unless something stands in front of it */
  socketAt(cx, cy) { if (this.wires.dirty) return null; const p = this.pickPoint(cx, cy), ray = this.ray; return this.wires.pickSocket(ray, p ? p.distanceTo(ray.ray.origin) : 1e9); }
  outlet(i = this.sock) { return this.state.room.outlets.find((o) => o.i === i); }
  pickSock(i) { if (i && this.sock !== i) { this.select(0); this.pickWire('', false); } this.sock = i; this.wires.mark(); this.stage.touch(); this.emit('select', null); }
  /** give the automatic outlet a place of its own, so it can be changed */
  ownOutlets() { const L = this.state.room.outlets; if (!L.length) { const o = this.wires.sockets?.[0]; L.push({ i: 1, w: o?.w ?? 'back', a: rd(o?.a ?? 0), b: rd(o?.b ?? 0.3) }); if (this.sock === -1) this.sock = 1; } return L; }
  addOutlet() {
    const L = this.ownOutlets(); if (L.length >= MAX_OUTLETS) return; if (!this.stage.rect.on.back) { const d = this.desk.plan, n = L.filter((o) => o.w === 'floor').length, i = Math.max(...L.map((o) => o.i)) + 1; L.push({ i, w: 'floor', a: rd(d.x + (n % 2 ? 0.4 : -0.4) * Math.ceil(n / 2)), b: rd(d.z + d.d / 200 + 0.5) }); this.pickSock(i); this.commit(); return; } // no walls: in the floor, in front of the desk
    const [[lo, hi]] = limits('back', this.stage.rect), taken = (a) => L.some((o) => o.w === 'back' && Math.abs(o.a - a) < 0.25), from = L.filter((o) => o.w === 'back').at(-1)?.a ?? 0; let a = from; for (let k = 1; k < 60 && taken(a); k++) { const q = from + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5; if (q >= lo && q <= hi) a = q; }
    const i = Math.max(...L.map((o) => o.i)) + 1; L.push({ i, w: 'back', a: rd(a), b: 0.3 }); this.pickSock(i); this.commit();
  }
  removeOutlet(i = this.sock) { const r = this.state.room; r.outlets = r.outlets.filter((o) => o.i !== i); for (const d of this.plans) if (d.plug === i) d.plug = 0; this.sock = 0; this.wires.mark(); this.stage.touch(); this.commit(); this.emit('select', null); }
  tugStart(o, e) { this.tug = { i: o.i, x0: e.clientX, y0: e.clientY, live: false, was: structuredClone(this.state.room.outlets) }; this.stage.controls.enabled = false; }
  tugMove(e) {
    const T = this.tug; if (!T.live) { if (Math.hypot(e.clientX - T.x0, e.clientY - T.y0) < 5) return; T.live = true; if (!T.i) { this.ownOutlets(); T.i = 1; } this.pickSock(T.i); document.body.classList.add('dragging'); }
    const at = aim(this.cast(e.clientX, e.clientY), this.stage.rect), o = this.outlet(T.i); if (at && o) { Object.assign(o, at); this.wires.mark(); this.stage.touch(); }
  }
  tugEnd(cancel) {
    const T = this.tug; this.tug = null; this.stage.controls.enabled = true; document.body.classList.remove('dragging'); if (!T.live) { if (!cancel) this.pickSock(T.i || -1); return; }
    if (cancel) { this.state.room.outlets = T.was; this.sock = 0; } this.wires.mark(); this.stage.touch(); if (!cancel) this.commit(); this.emit('select', null);
  }
  /** let a cable find its own way again */
  freeWire(key = this.wire) { delete this.state.cables.via[key]; this.wires.mark(); this.commit(); this.emit('wire', this.wireOf(key)); }
  /** connect two devices by hand; false when that cable is already there */
  addWire(kind, a, b) {
    const c = this.state.cables, keys = [`${kind}:${a}:${b}`, `${kind}:${b}:${a}`]; if (this.wires.list.some((l) => keys.includes(l.key))) return false;
    const n = c.cut.length; c.cut = c.cut.filter((k) => !keys.includes(k)); c[kind] = true; this.wires.update();
    if (n === c.cut.length || !this.wires.list.some((l) => keys.includes(l.key))) c.add.push([kind, a, b]);
    this.wires.mark(); this.commit(); return true;
  }
  /** start or stop drawing cables: click two devices, or drag from one to the other */
  connect(kind) { if (!kind && !this.link) return; if (kind) { this.setView('cables', true); this.select(0); this.link = { kind, a: 0 }; } else { this.link = null; this.sel = 0; if (this.state && this.desk) this.showFrame(); } this.wires.preview(0); this.emit('link', this.link); }
  linkStep(e, phase) {
    const L = this.link, i = this.pickItem(e.clientX, e.clientY), it = i && this.item(i), ok = it && canLink(it) && i !== L.a;
    if (phase === 'move') { if (!L.a) return; const g = this.objs.get(ok ? i : L.a).group, y = this.item(L.a) && g.localToWorld(new THREE.Vector3(0, 0.05, 0)).y, P = new THREE.Vector3(); if (ok) P.copy(g.localToWorld(new THREE.Vector3(0, 0.05, 0))); else if (!this.cast(e.clientX, e.clientY).intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), P) || P.length() > 12) return; this.wires.preview(L.a, P, L.kind); return; }
    if (phase === 'down' && i) this.stage.controls.enabled = false;
    if (!ok) { if (it && !canLink(it) && phase === 'down') this.emit('nolink'); return; }
    if (!L.a) { if (phase === 'down') { L.a = this.sel = i; this.showFrame(); this.emit('link', L); } return; }
    const made = this.addWire(L.kind, L.a, i); L.a = this.sel = 0; this.showFrame(); this.wires.preview(0); this.emit('link', L); this.emit('linked', made);
  }

  focus(i = this.sel) { const it = this.item(i); if (!it) return; const g = this.objs.get(i).group, [w, d, h] = this.dims(it), c = g.localToWorld(new THREE.Vector3(0, h / 2, 0)), q = g.getWorldQuaternion(new THREE.Quaternion()), up = REG.get(it.t).upright, k = Math.max(w, d * 1.6, h) * (up ? 1.8 : 1.45) + 0.1, rack = this.surface(it.p, it.s).rack, v = new THREE.Vector3(...(isHung(it) ? [0, 1, 0.02] : up ? [0, 0.25, 1] : [0, 0.95, 0.8])).normalize().multiplyScalar(k).applyQuaternion(q); if (rack) v.set(0, 1, -0.2).normalize().multiplyScalar(k).applyQuaternion(rack.getWorldQuaternion(q)); this.stage.fly(c.clone().add(v).toArray(), c.toArray()); }

  showFrame(bad = false, note = '') {
    const it = this.item(this.sel), f = this.frame; if (!this.state || !this.desk) return; this.glow.set(this.many.length ? this.many : this.sel, this.drag || this.team.tow?.live ? 0 : this.hover, bad, note);
    if (!it || !this.drag?.live) { f.removeFromParent(); this.stage.touch(); return; } // the footprint only matters while moving
    const sf = this.surface(it.p, it.s), [w, d] = this.foot(it, sf), t = 0.0035, W = w + 0.014, D = d + 0.014, m = bad ? this.badMat : this.glow.kind(it) === 'rack' ? this.rackMat : this.okMat;
    sf.anchor.add(f); f.position.set(it.x, sf.rack ? 0.006 : 0.0012, it.z); f.rotation.y = it.r;
    [[0, -D / 2, W, t], [0, D / 2, W, t], [-W / 2, 0, t, D], [W / 2, 0, t, D]].forEach(([x, z, a, b], i) => { const o = f.children[i]; o.position.set(x, 0, z); o.scale.set(a, 0.002, b); o.material = m; }); this.stage.touch();
  }

  // ------------------------------------------------------------ pointer
  cast(cx, cy) { const r = this.stage.renderer.domElement.getBoundingClientRect(); this.stage.camera.updateMatrixWorld(); this.ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), this.stage.camera); return this.ray.ray; }
  /** everything you can point at */
  picks() { return this.state.items.flatMap((it) => (this.shown(it) ? this.objs.get(it.i)?.picks || [] : [])); }
  /** the point on gear or desk at a place on the screen: what the camera turns around and zooms to */
  pickPoint(cx, cy) { this.cast(cx, cy); const list = this.picks(); this.stage.scene.updateMatrixWorld(); const a = this.ray.intersectObjects(list, false)[0], b = this.ray.intersectObject(this.deskRoot, true)[0], h = !a || (b && b.distance < a.distance) ? b : a; return h ? h.point : null; }
  /** the desks with everything on them */
  bounds() { const b = new THREE.Box3().setFromObject(this.deskRoot); for (const it of this.state.items) { let q = it; while (q.p) q = this.item(q.p); if (q.s >= 0) { const o = this.objs.get(it.i); for (const m of o.picks) b.expandByObject(m); } } b.min.y = Math.max(b.min.y, Math.min(...this.plans.map((d) => d.h)) / 100 - (this.desks.length > 1 ? 0.4 : 0.25)); return b; }
  pickItem(cx, cy) { this.cast(cx, cy); const list = this.picks(); this.stage.scene.updateMatrixWorld(); const h = this.ray.intersectObjects(list, false)[0], i = h ? h.object.userData.uid : 0; return i && isRug(this.item(i)) && this.ray.intersectObject(this.deskRoot, true)[0]?.distance < h.distance ? 0 : i; }
  /** a cable under the pointer that is not hidden behind the desk */
  pickCable(cx, cy) { if (!this.state.view.cables || this.wires.dirty || !this.wires.list.length) return ''; const ray = this.cast(cx, cy), h = this.ray.intersectObject(this.deskRoot, true)[0]; return this.wires.pick(ray, h ? h.distance : 1e9); }
  /** the surface under the pointer, nearest to the camera */
  pickSurface(it, cx, cy) {
    const ray = this.cast(cx, cy), inv = new THREE.Matrix4(), L = new THREE.Ray(), P = new THREE.Vector3(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0)); let best = null;
    const all = [this.floor, ...this.sides, ...this.desks.flatMap((d) => d.surf)]; for (const [i, o] of this.objs) if (i !== it.i && o.surfaces && this.shown(this.item(i))) for (const s of o.surfaces.filter(Boolean)) all.push(Object.assign(s, { owner: i }));
    for (const s of all) {
      if (!this.canSit(it, s)) continue; s.anchor.updateWorldMatrix(true, false); L.copy(ray).applyMatrix4(inv.copy(s.anchor.matrixWorld).invert()); if (!L.intersectPlane(plane, P) || L.direction.y >= 0) continue;
      const pad = s.stand ? 0.02 : 0, hit = s.rects.some(([a, b, e, f]) => P.x > a - pad && P.x < b + pad && P.z > e - pad && P.z < f + pad), off = hit ? 0 : Math.min(...s.rects.map(([a, b, e, f]) => Math.hypot(Math.max(a - P.x, 0, P.x - b), Math.max(e - P.z, 0, P.z - f)))), dist = L.origin.distanceTo(P) + (hit ? 0 : 100 + off + (s.stand ? 1e4 : 0));
      if (!best || dist < best.dist) best = { s, x: P.x, z: P.z, dist };
    } return best;
  }
  toScreen(it) { const v = this.surface(it.p, it.s).anchor.localToWorld(new THREE.Vector3(it.x, 0, it.z)).project(this.stage.camera), r = this.stage.renderer.domElement.getBoundingClientRect(); return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height]; }

  /** start dragging a brand-new item that comes from the catalogue */
  dragNew(type, e) { this.connect(null); const it = this.newItem(type); this.state.items.push(it); this.make(it); this.surface(it.p, it.s).anchor.add(this.objs.get(it.i).group); this.shadows(); this.select(it.i); this.drag = { it, off: [0, 0], isNew: true, live: true, x0: e.clientX, y0: e.clientY }; this.stage.controls.enabled = false; this.move(e); }
  /** gear in a stand that lies mostly under the device being dragged */
  under(it, sf) {
    if (!sf?.stand) return null; const [w, d] = this.foot(it, sf); let best = null, m = 0.4;
    for (const k of this.state.items) {
      if (k === it || this.surface(k.p, k.s) !== sf) continue; const [a, b] = this.foot(k, sf), ox = Math.min(it.x + w / 2, k.x + a / 2) - Math.max(it.x - w / 2, k.x - a / 2), oz = Math.min(it.z + d / 2, k.z + b / 2) - Math.max(it.z - d / 2, k.z - b / 2);
      const f = ox > 0 && oz > 0 ? (ox * oz) / Math.min(w * d, a * b) : 0; if (f > m) { m = f; best = k; }
    } return best;
  }
  /** it takes the place of k, and k goes to where it came from. Side by side or above each other they keep the space they had together. */
  swap(it, k, from, dry) {
    const sf = this.surface(it.p, it.s), sg = this.surface(from.p, from.s), was = [{ ...it }, { ...k }]; if (!sg || !this.canSit(it, sf) || !this.canSit(k, sg)) return false;
    const a = this.foot(it, sf), b = this.foot(k, sg), A = [k.x, k.z], B = [from.x, from.z], set = (o, p, sur, c, r) => { Object.assign(o, p, { x: rd(c[0]), z: rd(c[1]), r: sur.bay || sur.rack ? 0 : r }); return sur.rack ? !this.collides(o, sur, o.x, o.z, 0) : this.settle(o) && (!sur.stand || Math.hypot(o.x - c[0], o.z - c[1]) < 0.06); };
    if (sf === sg) { const n = Math.abs(A[0] - B[0]) > Math.abs(A[1] - B[1]) ? 0 : 1, q = (B[n] < A[n] ? 1 : -1) * (b[n] - a[n]) / 2; A[n] += q; B[n] += q; } else if (sf.rack) A[1] += (a[1] - this.foot(k, sf)[1]) / 2; // the tops line up
    const to = { p: k.p, s: k.s }; k.p = -9; const ok = set(it, to, sf, A, it.r) && set(k, { p: from.p, s: from.s }, sg, B, from.r);
    if (!ok || dry) { Object.assign(it, was[0]); Object.assign(k, was[1]); } return ok;
  }
  move(e) {
    const g = this.drag; if (!g) return;
    if (!g.live) { if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 5) return; g.live = true; const [sx, sy] = this.toScreen(g.it); g.off = [sx - g.x0, sy - g.y0]; this.emit('drag', true); }
    const it = g.it, h = this.pickSurface(it, e.clientX + g.off[0], e.clientY + g.off[1]); if (!h) return;
    if (h.s.bay || h.s.rack) it.r = 0;
    const [w, d] = this.foot(it, h.s), sn = (v) => (e.altKey ? v : Math.round(v / SNAP) * SNAP), at = h.s.wall && !e.altKey ? this.neat(it, h.s, sn(h.x), sn(h.z)) : [sn(h.x), sn(h.z)], [x, z] = this.clamp(h.s, ...at, it.r, w, d);
    it.p = h.s.stand ? h.s.owner : 0; it.s = h.s.id; it.x = rd(x); it.z = rd(z); this.place(it);
    const k = g.from && this.under(it, h.s); if (k && g.over !== k.i) { g.over = k.i; g.swaps = this.swap(it, k, g.from, true); } else if (!k) g.over = 0; // worked out once for each device it passes over
    const bad = !(k && g.swaps) && this.collides(it, h.s, x, z, it.r), next = bad && g.isNew && it.p && this.toShelf(it, this.item(it.p), true);
    this.showFrame(bad && !next, next ? 'Goes in the next free place' : k && g.swaps ? `Swaps with ${REG.get(k.t).name}` : '');
  }
  end(e, cancel) {
    const g = this.drag; if (!g) return; this.drag = null; cancel ||= g.isNew && this.isOut?.(e.clientX, e.clientY); this.stage.controls.enabled = true; const it = g.it; if (!g.live) return;
    const s = this.surface(it.p, it.s), p = !cancel && this.free(it, s, it.x, it.z, it.r);
    const k = !cancel && g.from && this.under(it, s), base = it.p && this.item(it.p);
    if (k && this.swap(it, k, g.from)) { this.place(k); this.place(it); }
    else if (p) { it.x = rd(p[0]); it.z = rd(p[1]); this.place(it); this.showFrame(); }
    else if (!cancel && g.isNew && base && this.toShelf(it, base)) this.place(it); // that place is taken: the next free one in the same rack
    else if (g.isNew) { this.state.items = this.state.items.filter((x) => x !== it); this.forget(it.i); this.drop(this.objs.get(it.i)); this.objs.delete(it.i); this.select(0); this.shadows(); if (!cancel) this.emit('full'); }
    else { Object.assign(it, g.from); this.place(it); this.showFrame(); if (!cancel) this.emit('full'); }
    this.emit('drag', false); this.showFrame(); if (this.item(it.i)) this.setAt(this.deskOf(it)); this.commit();
  }
  bindPointer() {
    const el = this.stage.renderer.domElement, nav = this.stage.controls; let down = null;
    nav.hit = (x, y) => (this.desk ? this.pickPoint(x, y) : null);
    nav.interrupt = (e) => { down = null; if (this.team.busy) this.team.end(true); else if (this.haul) this.haulEnd(true); else if (this.pull) this.pullEnd(true); else if (this.tug) this.tugEnd(true); else if (this.drag) this.end(e, true); nav.enabled = true; }; // a second finger takes over from dragging
    nav.onTap = (e) => { const i = !this.link && this.pickItem(e.clientX, e.clientY); if (i) this.team.toggle(i); }; nav.onBox = (e) => this.team.boxStart(e);
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || this.team.busy || this.drag || this.pull || this.haul || this.tug) return; if (this.link) { this.linkStep(e, 'down'); if (nav.enabled) nav.begin('turn', e); return; } const plug = this.socketAt(e.clientX, e.clientY); if (plug) return this.tugStart(plug, e); const i = this.pickItem(e.clientX, e.clientY); down = { x: e.clientX, y: e.clientY, i };
      if (i && this.team.on && this.team.root(i)) this.team.start(e, i);
      else if (i && i !== this.sel && isRug(this.item(i))) { down.rug = i; nav.begin('turn', e); } // a carpet covers a lot of floor: dragging over it turns the view, a click selects it, and then it can be dragged
      else if (i) { this.select(i); const it = this.item(i); this.drag = { it, x0: e.clientX, y0: e.clientY, from: { p: it.p, s: it.s, x: it.x, z: it.z, r: it.r } }; this.stage.controls.enabled = false; }
      else { const n = this.desks.length > 1 ? this.pickDesk(e.clientX, e.clientY) : -1; if (n >= 0 && this.deskMode) return this.haulStart(n, e); const c = this.pickCable(e.clientX, e.clientY); down.n = c ? -1 : n; if (c) this.pullStart(c, e); else nav.begin('turn', e); }
    }, true);
    addEventListener('pointermove', (e) => { if (this.link) { if (e.target === el) { this.linkStep(e, 'move'); el.style.cursor = 'crosshair'; } } else if (this.team.busy) this.team.move(e); else if (this.drag) this.move(e); else if (this.haul) this.haulMove(e); else if (this.pull) this.pullMove(e); else if (this.tug) this.tugMove(e); else if (nav.tool && nav.tool !== 'pick') { if (this.hover) { this.hover = 0; this.showFrame(); } } else if (e.target === el && !e.buttons && e.pointerType === 'mouse') { const t = performance.now(); if (t - (this.ht || 0) > 60) { this.ht = t; const plug = this.socketAt(e.clientX, e.clientY), i = plug ? 0 : this.pickItem(e.clientX, e.clientY); if (i !== this.hover) { this.hover = i; this.showFrame(); } el.style.cursor = plug || i || (this.deskMode && this.desks.length > 1 && this.pickDesk(e.clientX, e.clientY) >= 0) || this.pickCable(e.clientX, e.clientY) ? 'grab' : ''; } } });
    addEventListener('pointerup', (e) => { if (this.link) { if (e.target === el && this.link.a) this.linkStep(e, 'up'); this.stage.controls.enabled = true; down = null; } else if (this.team.busy) this.team.end(); else if (this.drag) this.end(e); else if (this.haul) this.haulEnd(); else if (this.pull) this.pullEnd(); else if (this.tug) this.tugEnd(); else if (down && (!down.i || down.rug) && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5 && e.target === el) { this.select(down.rug || 0); if (down.n >= 0) this.setAt(down.n); } down = null; });
    el.addEventListener('pointerleave', () => { if (this.hover) { this.hover = 0; this.showFrame(); } });
    addEventListener('pointercancel', (e) => (this.team.busy ? this.team.end(true) : this.haul ? this.haulEnd(true) : this.pull ? this.pullEnd(true) : this.tug ? this.tugEnd(true) : this.end(e, true)));
    el.addEventListener('dblclick', (e) => { if (this.photo?.on) return; const i = this.pickItem(e.clientX, e.clientY); if (i) this.focus(i); else if (!this.link) this.stage.overview(this.bounds()); });
  }
}
