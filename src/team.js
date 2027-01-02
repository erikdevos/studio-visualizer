// Several items selected at once: choosing them, and moving, turning, copying and removing them together.
// studio.many holds their numbers: empty, or two or more. A stand counts as one item and takes along what is in it.
import * as THREE from 'three';
import { REG } from './registry.js';
import { isHung } from './studio.js';
import * as plan from './scene/plan.js';

const { PER } = plan, rd = (v) => Math.round(v * 1e4) / 1e4, turned = (r) => rd(Math.atan2(Math.sin(r), Math.cos(r)));
const SNAP = 0.005, AIR = 0.006, DIRS = [0, 8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15].map((k) => [Math.cos((k / 8) * Math.PI), Math.sin((k / 8) * Math.PI)]); // straight ahead first, that looks tidiest
const spot = (it) => ({ p: it.p, s: it.s, x: it.x, z: it.z, r: it.r }), isRug = (it) => REG.get(it.t).cat === 'rug';

export class Team {
  constructor(studio) { this.st = studio; this.band = this.tow = null; }
  get on() { return this.st.many.length > 1; }
  get busy() { return !!(this.band || this.tow); }
  /** the selected item this one is, or is in; 0 = not selected */
  root(i) { const m = this.st.many, p = this.st.item(i)?.p; return m.includes(i) ? i : p && m.includes(p) ? p : 0; }
  /** everything that comes along inside selected stands */
  inside() { return this.st.many.flatMap((i) => this.st.children(i)); }
  /** items that stand on a desk or the floor, so they can turn and move in place */
  loose() { return this.st.many.filter((i) => !this.st.item(i).p); }

  // ------------------------------------------------------------ choosing
  set(ids) {
    const st = this.st, all = [...new Set(ids)].filter((i, n, L) => st.item(i) && (L.length < 2 || !isHung(st.item(i)))), /* what hangs on a wall is moved on its own */ top = all.filter((i) => !all.includes(st.item(i).p));
    if (top.length < 2) return st.select(top[0] || 0);
    st.pickWire('', false); if (st.sock) { st.sock = 0; st.wires.mark(); }
    st.many = top; st.sel = 0; st.setAt(st.deskOf(st.item(top[top.length - 1]))); st.showFrame(); st.emit('select', null);
  }
  now() { return this.on ? this.st.many : this.st.sel ? [this.st.sel] : []; }
  toggle(i) { const L = this.now(), p = this.st.item(i).p, k = p && L.includes(p) ? p : i; this.set(L.includes(k) ? L.filter((x) => x !== k) : [...L, k]); }
  /** everything on the desk being worked on */
  all() { const st = this.st; this.set(st.state.items.filter((it) => !it.p && st.deskOf(it) === st.at).map((it) => it.i)); }

  /** the outline of every item on the screen */
  outlines() {
    const st = this.st, v = new THREE.Vector3(), R = st.stage.renderer.domElement.getBoundingClientRect(); st.stage.scene.updateMatrixWorld(); st.stage.camera.updateMatrixWorld();
    return st.state.items.filter((it) => !isRug(it) && !isHung(it)).map((it) => {
      const b = new THREE.Box3(), o = [1e9, 1e9, -1e9, -1e9]; for (const m of st.objs.get(it.i).picks) b.expandByObject(m);
      for (let k = 0; k < 8; k++) { v.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).project(st.stage.camera); if (v.z > 1) return null; const x = R.left + ((v.x + 1) / 2) * R.width, y = R.top + ((1 - v.y) / 2) * R.height; o[0] = Math.min(o[0], x); o[1] = Math.min(o[1], y); o[2] = Math.max(o[2], x); o[3] = Math.max(o[3], y); }
      return [it.i, ...o];
    }).filter(Boolean);
  }
  /** a click adds or removes one item, dragging draws a box. Returns false when something else is going on. */
  boxStart(e) {
    const st = this.st; if (st.link || st.drag || st.pull || st.haul || st.tug || this.busy || !st.desk) return false; const i = st.pickItem(e.clientX, e.clientY);
    if (i && this.on && this.root(i)) { this.start(e, i); this.tow.tap = true; } else this.band = { i, x0: e.clientX, y0: e.clientY, base: this.now() };
    st.stage.controls.enabled = false; return true;
  }
  boxMove(e) {
    const b = this.band; if (!b.el) { if (Math.hypot(e.clientX - b.x0, e.clientY - b.y0) < 5) return; b.el = document.createElement('div'); b.el.className = 'band'; document.body.append(b.el); document.body.classList.add('boxing'); b.all = this.outlines(); this.st.hover = 0; }
    const x = Math.min(b.x0, e.clientX), y = Math.min(b.y0, e.clientY), X = Math.max(b.x0, e.clientX), Y = Math.max(b.y0, e.clientY); Object.assign(b.el.style, { left: `${x}px`, top: `${y}px`, width: `${X - x}px`, height: `${Y - y}px` });
    const hit = b.all.filter(([, a, c, A, C]) => Math.max(0, Math.min(X, A) - Math.max(x, a)) * Math.max(0, Math.min(Y, C) - Math.max(y, c)) > (A - a) * (C - c) * 0.5).map(([i]) => i), all = [...new Set([...b.base, ...hit])];
    b.ids = all; const key = all.join(); if (key !== b.key) { b.key = key; this.st.glow.set(all.filter((i) => !all.includes(this.st.item(i).p)), 0); }
  }
  boxEnd(cancel) {
    const b = this.band, st = this.st; this.band = null; st.stage.controls.enabled = true; b.el?.remove(); document.body.classList.remove('boxing');
    if (cancel) return st.showFrame(); if (!b.el) return b.i ? this.toggle(b.i) : this.set([]);
    this.set(b.ids || b.base); if (b.ids?.length > b.base.length && st.stage.controls.tool === 'pick') st.stage.controls.setTool('pick'); // after a box the next drag moves the selection
  }

  // ------------------------------------------------------------ where everything is in the room
  /** gear that comes out of a stand is laid out next to each other, as it can't keep its place above other gear */
  layout(ids = this.st.many) {
    const st = this.st, v = new THREE.Vector3(), turn = (it) => (it.p ? turn(st.item(it.p)) : it.s < -1 ? st.surface(0, it.s).anchor.parent.rotation.y : it.s < 0 ? 0 : st.plans[Math.floor(it.s / PER)].r) + (st.surface(it.p, it.s).rack ? 0 : it.r);
    const L = ids.map((i) => { const it = st.item(i), sf = st.surface(it.p, it.s), [w, d] = st.dims(it); sf.anchor.updateWorldMatrix(true, false); sf.anchor.localToWorld(v.set(it.x, 0, it.z)); return { it, x: v.x, z: v.z, y: v.y, r: turn(it), w, d, shelf: !!it.p, floor: !it.p && it.s < 0, desk: st.deskOf(it), lvl: it.p || it.s < 0 ? 0 : it.s % PER, sid: it.s }; });
    const quad = (m, x = m.x, z = m.z) => st.corners(x, z, m.r, m.w + AIR, m.d + AIR), put = L.filter((m) => !m.shelf && !m.floor);
    for (const m of L.filter((k) => k.shelf)) {
      const ok = (x, z) => !put.some((o) => plan.overlap(quad(m, x, z), quad(o))); let p = ok(m.x, m.z) && [m.x, m.z];
      for (let q = 0.01; !p && q < 4; q += 0.01) for (const [a, b] of DIRS) if (ok(m.x + a * q, m.z + b * q)) { p = [m.x + a * q, m.z + b * q]; break; }
      if (p) [m.x, m.z] = p; put.push(m);
    }
    const desks = new Set(L.filter((m) => !m.floor).map((m) => m.desk)); L.one = desks.size === 1 && !desks.has(-1) ? [...desks][0] : -1; return L;
  }
  /** everything shifted by (dx, dz) and turned around ref. n: the desk it all goes to, or -1 for the nearest one. False when something does not fit. */
  pose(L, ref, dx, dz, phi = 0, n = -1, flip = 0) {
    const st = this.st, c = Math.cos(phi), s = Math.sin(phi), at = L.map((m) => { const a = m.x - ref[0], b = m.z - ref[1]; return [m, ref[0] + dx + a * c + b * s, ref[1] + dz - a * s + b * c]; });
    const to = at.map(([m, x, z]) => { if (m.floor) return { sf: st.floor, d: { x: 0, z: 0, r: 0 } }; const k = n < 0 ? st.nearDesk(x, z) : n, S = st.desks[k].surf; return { sf: S[S.length > 1 ? m.lvl ^ flip : 0], d: st.plans[k] }; });
    let X = 0, Z = 0, out = false;
    for (let t = 0; t < 4; t++) { // at an edge the whole selection stops, so it keeps its shape
      let mx = 0, mz = 0; at.forEach(([m, x, z], k) => { const { sf, d } = to[k], [a, b] = plan.toDesk(d, x + X, z + Z), p = st.clamp(sf, a, b, m.r + phi - d.r, m.w, m.d), [u, v] = plan.toRoom(d, p[0], p[1]), ex = u - x - X, ez = v - z - Z; if (Math.abs(ex) > Math.abs(mx)) mx = ex; if (Math.abs(ez) > Math.abs(mz)) mz = ez; });
      out = Math.hypot(mx, mz) > 0.001; if (!out) break; if (t < 3) { X += mx; Z += mz; }
    }
    at.forEach(([m, x, z], k) => { const { sf, d } = to[k], [a, b] = plan.toDesk(d, x + X, z + Z); Object.assign(m.it, { p: 0, s: sf.id, x: rd(a), z: rd(b), r: turned(m.r + phi - d.r) }); });
    if (out) return false; st.mates = new Map(L.filter((m) => !m.shelf).map((m) => [m.it.i, m.sid])); // they already stood next to each other
    const ok = at.every(([m], k) => !st.collides(m.it, to[k].sf, m.it.x, m.it.z, m.it.r)); st.mates = null; return ok;
  }
  /** the same, or else the closest place where it does fit */
  near(L, ref, dx, dz, phi, n, max, step = 0.01, flip = 0) {
    if (this.pose(L, ref, dx, dz, phi, n, flip)) return true;
    for (let q = step; q < max; q += step) for (const [a, b] of DIRS) if (this.pose(L, ref, dx + a * q, dz + b * q, phi, n, flip)) return true;
    return false;
  }
  show(L) { for (const m of L) this.st.place(m.it); }
  back(from) { for (const [it, o] of from) { Object.assign(it, o); this.st.place(it); } }

  // ------------------------------------------------------------ dragging
  ground(e, y) { const ray = this.st.cast(e.clientX, e.clientY), p = ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3()); return p && p.distanceTo(ray.origin) < 14 ? p : null; }
  start(e, i) {
    const st = this.st, L = this.layout(), g = L.find((m) => m.it.i === this.root(i)), y = g.shelf ? (st.desks[g.desk]?.plan.h || 75) / 100 : g.y;
    this.tow = { i, L, g, y, p0: this.ground(e, y), x0: e.clientX, y0: e.clientY, from: L.map((m) => [m.it, spot(m.it)]), gear: L.every((m) => REG.get(m.it.t).cat === 'device'), over: 0 }; st.stage.controls.enabled = false;
  }
  move(e) {
    if (this.band) return this.boxMove(e); const t = this.tow, st = this.st; if (!t) return;
    if (!t.live) { if (Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 5) return; t.live = true; st.hover = 0; st.emit('drag', true); }
    const flat = !t.g.floor && t.L.every((m) => !m.floor && m.lvl === t.g.lvl), h = (t.gear || flat) && st.pickSurface(t.g.it, e.clientX, e.clientY), on = h && h.dist < 100 ? h.s : null;
    if (t.gear) { // over a stand: they go in its free places, if there are enough
      const S = on?.stand ? on.owner : 0;
      if (S !== t.over) { t.over = S; t.fits = false; if (S) { const now = t.L.map((m) => [m.it, spot(m.it)]), come = t.from.filter(([, o]) => o.p !== S); for (const [it, o] of t.from) Object.assign(it, o); for (const [it] of come) it.p = -9; t.fits = come.every(([it]) => st.toShelf(it, st.item(S))); if (!t.fits) for (const [it, o] of now) Object.assign(it, o); else this.show(t.L); } }
      if (S && t.fits) { const nm = REG.get(st.item(S).t).name; t.bad = false; return st.showFrame(false, `${/rack/i.test(nm) ? 'In' : 'On'} ${nm}`); }
    }
    const level = flat && on && !on.stand && on !== st.floor && st.desks[Math.floor(on.id / PER)].surf.length > 1 ? on.id % PER : -1, flip = level < 0 ? 0 : level ^ t.g.lvl; // all on one level: they follow the pointer to the other level of a 2-tier desk
    const p = this.ground(e, flip ? on.anchor.getWorldPosition(new THREE.Vector3()).y : t.y); if (!p || !t.p0) return; const sn = (v) => (e.altKey ? v : Math.round(v / SNAP) * SNAP), ref = [t.g.x, t.g.z], dx = sn(p.x - t.p0.x), dz = sn(p.z - t.p0.z), one = t.L.one, n = one < 0 ? -1 : st.nearDesk(ref[0] + dx, ref[1] + dz), phi = n < 0 ? 0 : st.plans[n].r - st.plans[one].r;
    t.at = [t.L, ref, dx, dz, phi, n]; t.flip = flip; t.bad = !this.pose(...t.at, flip);
    this.show(t.L); st.showFrame(t.bad);
  }
  end(cancel) {
    if (this.band) return this.boxEnd(cancel); const t = this.tow, st = this.st; this.tow = null; st.stage.controls.enabled = true; if (!t) return;
    if (!t.live) { if (!cancel) t.tap ? this.toggle(t.i) : st.select(t.i); return; }
    let full = false; if (cancel) this.back(t.from); else if (t.bad) { if (this.near(...t.at, 0.3, 0.01, t.flip)) this.show(t.L); else { this.back(t.from); full = true; } }
    st.emit('drag', false); if (full) st.emit('full'); this.done();
  }
  done() { const st = this.st; st.setAt(st.deskOf(st.item(st.many[0]))); st.shadows(); st.showFrame(); st.commit(); }

  // ------------------------------------------------------------ actions
  centre(L) { const X = L.map((m) => m.x), Z = L.map((m) => m.z); return [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2]; }
  shift(dx, dz, phi, max) {
    const L = this.layout(this.loose()); if (!L.length) return false; const from = L.map((m) => [m.it, spot(m.it)]), ref = this.centre(L), ok = max ? this.near(L, ref, dx, dz, phi, L.one, max) : this.pose(L, ref, dx, dz, phi, L.one);
    if (!ok) { this.back(from); return false; } this.show(L); this.done(); return true;
  }
  /** turn around their middle */
  turn(by) { return this.shift(0, 0, by, 0.25); }
  nudge(dx, dz) { const r = this.st.desk.plan.r, c = Math.cos(r), s = Math.sin(r); return this.shift(dx * c + dz * s, -dx * s + dz * c, 0, 0); }
  focus() { const b = new THREE.Box3(); for (const i of this.st.many) b.expandByObject(this.st.objs.get(i).group); this.st.stage.overview(b); }
  /** remove them, with what is in the selected stands. Returns how many. */
  remove() {
    const st = this.st, out = [...this.inside().map((k) => k.i), ...st.many]; st.state.items = st.state.items.filter((x) => !out.includes(x.i));
    for (const i of out) { st.trial.delete(i); st.forget(i); st.drop(st.objs.get(i)); st.objs.delete(i); }
    st.select(0); st.shadows(); st.commit(); return out.length;
  }
  /** copies in the same arrangement, stands with everything in them. False when there is no room for all. */
  copy() {
    const st = this.st, src = [...st.many], made = [], L = this.layout();
    const clone = (it, o) => { const c = { ...structuredClone(it), i: Math.max(...st.state.items.map((x) => x.i)) + 1, ...o }; st.state.items.push(c); st.make(c); made.push(c); return c; };
    for (const m of L) { const it = m.it; m.it = clone(it, { p: -9 }); for (const k of st.children(it.i)) clone(k, { p: m.it.i }); }
    const fits = (c, was) => [st.item(was), ...st.state.items.filter((x) => x.i !== was && REG.get(x.t).fits?.(c.t, x.o))].some((S) => S && st.toShelf(c, S));
    const rest = L.filter((m, n) => !(m.shelf && fits(m.it, st.item(src[n]).p))); let ok = true;
    if (rest.length) {
      const ref = this.centre(rest), one = L.one, tries = one < 0 ? [[0, 0, 0, -1]] : [one, ...st.plans.keys()].filter((n, k) => !k || n !== one).map((n) => { const [x, z] = plan.toRoom(st.plans[n], ...plan.toDesk(st.plans[one], ...ref)); return [x - ref[0], z - ref[1], st.plans[n].r - st.plans[one].r, n]; });
      ok = tries.some((t) => this.near(rest, ref, ...t, 1.6, 0.03)) || this.apart(rest);
    }
    if (!ok) { const ids = new Set(made.map((c) => c.i)); st.state.items = st.state.items.filter((x) => !ids.has(x.i)); for (const i of ids) { st.drop(st.objs.get(i)); st.objs.delete(i); } st.shadows(); st.showFrame(); return false; }
    for (const c of made) st.place(c); this.set(L.map((m) => m.it.i)); this.done(); return true;
  }
  /** no room for the whole arrangement: each one gets a place of its own */
  apart(L) {
    const st = this.st; for (const m of L) m.it.p = -9;
    return L.every((m) => {
      if (m.floor) { Object.assign(m.it, { p: 0, s: -1 }); const p = st.free(m.it, st.floor, m.x + 0.3, m.z, m.it.r); if (p) [m.it.x, m.it.z] = p.map(rd); return !!p; }
      for (const n of [Math.max(0, m.desk), ...st.plans.keys()]) for (const sf of st.desks[n].surf) { if (!st.canSit(m.it, sf)) continue; const r = m.desk < 0 ? 0 : turned(m.r - st.plans[m.desk].r), p = st.anySpot(m.it, sf, ...plan.toDesk(st.plans[n], m.x, m.z), r); if (p) { Object.assign(m.it, { p: 0, s: sf.id, x: rd(p[0]), z: rd(p[1]), r }); return true; } }
      return false;
    });
  }
}
