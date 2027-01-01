// Moving the camera: turn, move and zoom with mouse, trackpad, touch, keys or the buttons on screen.
// Everything works from the point you grab: it stays under the pointer while moving and zooming, and is the centre of a turn.
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0), CLICK = 4;
const MAC = /Mac|iP/.test(navigator.platform);
const MIN = 0.14; // closest distance to what is under the pointer
const POLAR = [0.012, Math.PI * 0.62, Math.PI * 0.86]; // straight from above to a little from below, or nearly straight from below where there is no floor
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));

export class Navigator {
  /** hit(x, y) gives the point on gear or desk at a place on the screen, or null */
  constructor(camera, el) {
    this.camera = camera; this.el = el; this.target = new THREE.Vector3(0, 0.8, 0); this.enabled = true;
    this.free = false; /* no floor to stay above */ this.far = 6; /* largest distance to the point looked at */ this.tool = null; this.scroll = 'zoom'; // what a left drag does everywhere; what two fingers on a trackpad do
    this.hit = () => null; this.interrupt = () => {}; this.onChange = () => {}; this.onStart = () => {}; this.onMode = () => {}; this.onPivot = () => {}; this.middle = () => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    this.box = new THREE.Box3(new THREE.Vector3(-1.6, 0, -0.9), new THREE.Vector3(1.6, 1.8, 1.4));
    this.pivot = new THREE.Vector3(); this.turn = [0, 0]; this.slide = new THREE.Vector3(); this.zoom = { left: 0, at: new THREE.Vector3() };
    this.keys = new Map(); this.touches = new Map(); this.ray = new THREE.Raycaster(); this.g = null; this.moved = false; this.wheel = null;
    this.bind();
  }

  // ------------------------------------------------------------ geometry
  cast(x, y) { const r = this.el.getBoundingClientRect(); this.camera.updateMatrixWorld(); this.ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), this.camera); return this.ray.ray; }
  axis(i) { return new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, i); }
  /** the point to grab: gear, desk, else floor or air at the distance of what is looked at */
  grab(x, y) {
    const p = this.hit(x, y); if (p) return p.clone();
    const ray = this.cast(x, y), far = this.camera.position.distanceTo(this.target), f = ray.intersectPlane(new THREE.Plane(UP, 0), new THREE.Vector3());
    if (f && f.distanceTo(ray.origin) < far * 1.5) return f;
    return ray.at(far / Math.max(0.3, ray.direction.dot(this.axis(2).negate())), new THREE.Vector3());
  }
  /** centre of a turn: what is under the pointer, else what is in the middle of the view */
  centre(x, y) { return (x != null && this.hit(x, y)) || this.hit(...this.middle()) || this.target; }
  metres(px, at) { return (px * 2 * Math.max(0.2, at.clone().sub(this.camera.position).dot(this.axis(2).negate())) * Math.tan((this.camera.fov * Math.PI) / 360)) / this.el.clientHeight; }

  shift(v) { this.camera.position.add(v); this.target.add(v); }
  orbit(yaw, pitch) {
    const c = this.camera, v = c.position.clone().sub(this.target), polar = Math.acos(clampN(v.y / v.length(), -1, 1)), a = clampN(polar + pitch, POLAR[0], POLAR[this.free ? 2 : 1]) - polar;
    const q = new THREE.Quaternion().setFromAxisAngle(UP, yaw).multiply(new THREE.Quaternion().setFromAxisAngle(this.axis(0), a)); for (const p of [c.position, this.target]) p.sub(this.pivot).applyQuaternion(q).add(this.pivot);
  }
  scale(f, at) {
    const c = this.camera, d = c.position.distanceTo(at), D = c.position.distanceTo(this.target); if (f < 1) f = Math.min(1, Math.max(f, MIN / d)); else f = Math.max(1, Math.min(f, this.far / D));
    for (const p of [c.position, this.target]) p.sub(at).multiplyScalar(f).add(at);
    const dir = this.target.clone().sub(c.position), l = dir.length(); if (l < 0.25) this.target.copy(c.position).addScaledVector(dir, 0.25 / l);
  }
  /** never lose the desk, and stay above the floor */
  limit() {
    const t = this.target, p = this.camera.position, d = t.clone().clamp(this.box.min, this.box.max).sub(t); if (d.lengthSq()) this.shift(d);
    if (p.y < 0.06 && !this.free) this.shift(new THREE.Vector3(0, 0.06 - p.y, 0));
  }

  // ------------------------------------------------------------ gestures
  mode(m) { this.now = m; this.el.dataset.nav = m || ''; this.onMode(m); }
  halt() { this.turn = [0, 0]; this.slide.set(0, 0, 0); this.zoom.left = 0; }
  /** x and y: where the gesture is on screen; `free` when it starts on a button instead of on the scene */
  begin(kind, e, free) {
    if (this.g) return; this.onStart(); this.halt(); const [x, y] = free ? this.middle() : [e.clientX, e.clientY];
    this.g = { kind, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, dx: x - e.clientX, dy: y - e.clientY, at: kind === 'pan' ? this.grab(x, y) : null, v: new THREE.Vector3(), t: performance.now() }; this.moved = false;
    if (kind === 'turn') { this.pivot.copy(this.centre(x, y)); this.g.tap = this.tapping; } try { e.target.setPointerCapture?.(e.pointerId); } catch { /* pointer is already gone */ }
  }
  drag(e) {
    const g = this.g; if (!g || e.pointerId !== g.id) return; if (!this.moved) { if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < CLICK) return; this.moved = true; g.x = e.clientX; g.y = e.clientY; this.mode(g.kind); }
    const dx = e.clientX - g.x, dy = e.clientY - g.y, now = performance.now(); g.x = e.clientX; g.y = e.clientY;
    if (g.kind === 'turn') { const k = (Math.PI * 1.6) / this.el.clientHeight; this.turn[0] -= dx * k; this.turn[1] -= dy * k; }
    else { const d = this.stick(g.at, e.clientX + g.dx, e.clientY + g.dy); if (d) { const dt = Math.max(8, now - g.t); g.v.lerp(d.multiplyScalar(1000 / dt), 0.35); } }
    g.t = now; this.dirty = true;
  }
  /** move the camera so that a point ends up under the pointer again */
  stick(at, x, y) { const ray = this.cast(x, y), n = this.axis(2), h = ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, at), new THREE.Vector3()); if (!h) return null; const d = at.clone().sub(h), was = this.camera.position.clone(); if (d.length() > 3) return null; this.shift(d); this.limit(); this.camera.updateMatrixWorld(); return this.camera.position.clone().sub(was); }
  finish(e) {
    const g = this.g; if (!g || (e && e.pointerId !== g.id)) return; this.g = null; if (g.tap && !this.moved && e?.type === 'pointerup') this.onTap?.(e); if (g.kind === 'pan' && this.moved && !this.calm() && performance.now() - g.t < 60) this.slide.copy(g.v).multiplyScalar(0.11).clampLength(0, 0.5);
    this.mode(null); this.dirty = true;
  }
  calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  setTool(t) { this.tool = this.tool === t ? null : t; this.el.dataset.tool = this.tool || ''; this.onMode(this.now); }

  zoomBy(amount, x, y) {
    this.onStart(); const now = performance.now(), w = this.wheel; if (x == null) [x, y] = this.middle();
    if (!w || now - w.t > 260 || Math.hypot(w.x - x, w.y - y) > 6) this.wheel = { x, y, at: this.grab(x, y) }; this.wheel.t = now; this.zoom.at.copy(this.wheel.at); this.zoom.left = clampN(this.zoom.left + amount, -1.6, 1.6); this.dirty = true;
  }
  onWheel(e) {
    e.preventDefault(); if (!this.enabled || this.g || this.touches.size) return; const u = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? this.el.clientHeight : 1, dx = e.deltaX * u, dy = e.deltaY * u, x = e.clientX, y = e.clientY;
    const notch = e.deltaMode !== 0 || (!e.deltaX && Math.abs(e.wheelDeltaY || 0) >= 120 && e.wheelDeltaY % 120 === 0), sideways = e.shiftKey || Math.abs(dx) > Math.abs(dy) * 1.2;
    if (e.ctrlKey) return this.zoomBy(clampN(dy, -60, 60) * (notch ? 0.0035 : 0.011), x, y);
    if (!e.metaKey && (sideways || (this.scroll === 'move' && !notch))) { this.onStart(); const at = this.grab(x, y); this.shift(this.axis(0).multiplyScalar(this.metres(e.shiftKey && !dx ? dy : dx, at)).addScaledVector(this.axis(1), e.shiftKey ? 0 : -this.metres(dy, at))); this.dirty = true; return; }
    this.zoomBy(clampN(dy, -140, 140) * 0.0017, x, y);
  }

  /** two fingers: pinch to zoom, move together to move, twist to turn */
  pair() { const [a, b] = [...this.touches.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), a: Math.atan2(b.y - a.y, b.x - a.x) }; }
  pinch() { const p = this.pair(), q = this.two; this.scale(q.d / p.d, q.at); let da = p.a - q.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; this.pivot.copy(q.at); this.orbit(da, 0); this.aim(); this.stick(q.at, p.x, p.y); Object.assign(q, p); this.dirty = true; }

  bind() {
    const el = this.el, opt = { capture: true };
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.touches.size === 2) { e.stopImmediatePropagation(); this.g = null; this.interrupt(e); this.onStart(); this.halt(); const p = this.pair(); this.two = { ...p, at: this.grab(p.x, p.y) }; this.mode('pan'); return; }
        if (this.touches.size > 2) { e.stopImmediatePropagation(); return; }
      }
      if (!this.enabled) return; if (this.g) { e.stopImmediatePropagation(); return; }
      if (!e.button && !e.altKey && !e.shiftKey && (MAC ? e.metaKey : e.ctrlKey) | (this.tool === 'pick') && this.onBox?.(e)) { e.preventDefault(); e.stopImmediatePropagation(); document.activeElement?.blur?.(); return this.onStart(); } // a box around several items
      const kind = e.button === 2 ? 'pan' : e.button === 1 ? 'turn' : e.button ? null : e.altKey ? 'turn' : e.shiftKey || e.ctrlKey || e.metaKey ? 'pan' : this.tool === 'pick' ? null : this.tool;
      if (kind) { e.preventDefault(); e.stopImmediatePropagation(); document.activeElement?.blur?.(); this.begin(kind, e); if (this.g && e.shiftKey && !e.button && !e.altKey) this.g.tap = true; }
    }, opt);
    addEventListener('pointermove', (e) => { const t = this.touches.get(e.pointerId); if (t) { t.x = e.clientX; t.y = e.clientY; if (this.two && this.touches.size === 2) return this.pinch(); } this.drag(e); });
    const up = (e) => { if (this.touches.delete(e.pointerId) && this.two) { if (this.touches.size < 2) { this.two = null; this.mode(null); } return; } this.finish(e); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    el.addEventListener('contextmenu', (e) => e.preventDefault()); el.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });
    // Safari sends its own pinch events
    let gs = 1; el.addEventListener('gesturestart', (e) => { e.preventDefault(); gs = 1; }); el.addEventListener('gesturechange', (e) => { e.preventDefault(); if (!this.touches.size) this.zoomBy(Math.log(gs / e.scale), e.clientX, e.clientY); gs = e.scale; });
    addEventListener('blur', () => { this.keys.clear(); this.touches.clear(); this.two = null; if (this.g) { this.g = null; this.mode(null); } }); addEventListener('keyup', (e) => { if (e.key === 'Meta') this.keys.clear(); else this.keys.delete(e.key.toLowerCase()); });
  }
  /** held keys: arrows move over the desk, with shift they turn */
  press(e) { this.onStart(); if (!this.keys.size) this.pivot.copy(this.centre()); this.keys.set(e.key.toLowerCase(), e.shiftKey); this.dirty = true; }

  // ------------------------------------------------------------ every frame
  aim() { this.camera.lookAt(this.target); this.camera.updateMatrixWorld(); }
  update(now = performance.now()) {
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now; const [a, b] = this.turn, z = this.zoom.left; let go = this.dirty; this.dirty = false;
    if (this.keys.size) {
      const x = (n) => (this.keys.has(`arrow${n}`) ? 1 : 0), dx = x('right') - x('left'), dy = x('up') - x('down'), turn = [...this.keys.values()].some(Boolean);
      if (turn) this.orbit(dx * 1.3 * dt, -dy * 1 * dt); else { const r = this.axis(0), v = clampN(this.camera.position.distanceTo(this.target), 0.4, 3) * 0.75 * dt; this.shift(r.clone().multiplyScalar(dx * v).addScaledVector(new THREE.Vector3().crossVectors(UP, r), dy * v)); } go = true;
    }
    if (Math.abs(a) + Math.abs(b) > 1e-5) { const k = this.calm() ? 1 : 1 - Math.exp(-dt * 20); this.orbit(a * k, b * k); this.turn = [a * (1 - k), b * (1 - k)]; go = true; }
    if (Math.abs(z) > 1e-4) { const k = this.calm() ? 1 : 1 - Math.exp(-dt * 14); this.scale(Math.exp(z * k), this.zoom.at); this.zoom.left = z * (1 - k); go = true; }
    if (this.slide.lengthSq() > 1e-8) { const k = 1 - Math.exp(-dt * 8), d = this.slide.clone().multiplyScalar(k); this.shift(d); this.slide.sub(d); go = true; }
    if (!go) return; if (!this.flying) this.limit(); this.aim(); this.onChange(); this.onPivot(this.now === 'turn' ? this.pivot : null);
  }
}
