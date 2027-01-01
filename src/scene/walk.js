// Walking through the studio at eye height: keys to walk, mouse to look, or two thumbs on a touchscreen.
import * as THREE from 'three';
import { REG } from '../registry.js';
import { rectsOf, toDesk, toRoom } from './plan.js';

const EYE = 1.65, LOW = 1.08, BODY = 0.24, FOV = 62, PACE = 1.5, FAST = 3.2;
const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyC: 'low', ShiftLeft: 'fast', ShiftRight: 'fast' };

export class Walk {
  /** studio gives the desks and gear to walk around; `onToggle` is told when walking starts or stops */
  constructor(studio) {
    this.st = studio; this.on = false; this.onToggle = this.onLock = () => {}; this.held = new Set(); this.fingers = new Map(); this.v = new THREE.Vector2();
    const p = (this.pad = document.createElement('div')); p.className = 'walkpad'; p.tabIndex = -1;
    p.addEventListener('pointerdown', (e) => { e.preventDefault(); if (e.pointerType !== 'touch') this.grab(); this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, walk: e.pointerType === 'touch' && e.clientX < innerWidth * 0.42 }); try { p.setPointerCapture(e.pointerId); } catch { /* pointer is already gone */ } });
    p.addEventListener('pointermove', (e) => { const f = this.fingers.get(e.pointerId); if (this.locked) return this.look(e.movementX, e.movementY, 0.0021); if (!f) return; if (!f.walk) this.look(e.clientX - f.x, e.clientY - f.y, 0.0045); f.x = e.clientX; f.y = e.clientY; });
    for (const t of ['pointerup', 'pointercancel']) p.addEventListener(t, (e) => this.fingers.delete(e.pointerId)); p.addEventListener('contextmenu', (e) => e.preventDefault()); p.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
    addEventListener('keydown', (e) => { if (!this.on) return; if (e.key === 'Escape') { e.preventDefault(); return this.stop(); } const k = KEYS[e.code]; if (k && !e.metaKey && !e.altKey) { e.preventDefault(); this.held.add(k); } });
    addEventListener('keyup', (e) => { if (e.key === 'Meta') this.held.clear(); else this.held.delete(KEYS[e.code]); }); addEventListener('blur', () => { this.held.clear(); this.fingers.clear(); });
    document.addEventListener('pointerlockchange', () => { const was = this.locked; this.locked = document.pointerLockElement === p; this.onLock(this.locked); if (was && !this.locked && this.on && document.hasFocus()) this.stop(); }); // Escape gives the mouse back, and stops
  }
  /** hide the mouse, so you can keep turning; where that is not allowed you look around by dragging */
  grab() { if (!this.locked && this.pad.requestPointerLock) try { this.pad.requestPointerLock()?.catch?.(() => {}); } catch { /* dragging works too */ } }
  look(dx, dy, k) { this.yaw -= dx * k; this.pitch = Math.min(1.45, Math.max(-1.45, this.pitch - dy * k)); }

  /** everything you can bump into, as [x, z, turn, x0, x1, z0, z1] */
  solids() {
    const st = this.st, out = st.plans.flatMap((d) => rectsOf(d).map((r) => [d, r]));
    for (const it of st.state.items) { const g = st.objs.get(it.i)?.group; if (!g || g.parent !== st.floor.anchor || REG.get(it.t).cat === 'rug') continue; const [w, d] = st.dims(it); out.push([{ x: g.position.x, z: g.position.z, r: g.rotation.y }, [-w / 2, w / 2, -d / 2, d / 2]]); }
    return out;
  }
  /** the closest place to (x, z) where you can stand, sliding along whatever is in the way; null when there is none */
  clear(x, z) {
    const R = this.st.stage.rect, c = (v, a, b) => Math.min(b, Math.max(a, v));
    for (let n = 0; n < 6; n++) {
      let hit = false; x = c(x, R.l + BODY, R.r - BODY); z = c(z, R.b + BODY, R.f - BODY);
      for (const [d, [a, b, e, f]] of this.walls) {
        let [u, v] = toDesk(d, x, z); const pu = c(u, a, b), pv = c(v, e, f), du = u - pu, dv = v - pv, l = Math.hypot(du, dv); if (l >= BODY - 1e-4) continue; hit = true;
        if (l > 1e-5) { u = pu + (du / l) * BODY; v = pv + (dv / l) * BODY; } else { const q = [u - a, b - u, v - e, f - v], m = Math.min(...q); if (m === q[0]) u = a - BODY; else if (m === q[1]) u = b + BODY; else if (m === q[2]) v = e - BODY; else v = f + BODY; }
        [x, z] = toRoom(d, u, v);
      } if (!hit) return [x, z];
    } return null;
  }

  start() {
    if (this.on) return; const st = this.st, s = st.stage, cam = s.camera, C = s.controls, d = st.desk.plan, mid = [0, 0]; st.select(0); st.connect(null);
    this.was = { p: cam.position.clone(), t: C.target.clone(), fov: cam.fov }; s.flight = null; C.halt(); C.keys.clear(); this.walls = this.solids(); this.held.clear(); this.fingers.clear(); this.v.set(0, 0);
    let at = null; for (const k of [1.1, 0.65, 1.7, 2.3]) { const p = toRoom(d, 0, d.d / 200 + k), q = this.clear(...p); if (q && Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.02) { at = q; break; } } at = at || this.clear(...toRoom(d, 0, d.d / 200 + 1)) || toRoom(d, 0, d.d / 200 + 1);
    const to = toRoom(d, ...mid); this.at = at; this.y = EYE; this.yaw = Math.atan2(at[0] - to[0], at[1] - to[1]); this.pitch = -0.42; this.last = 0;
    this.fly = s.adrift; this.on = true; s.walker = this; cam.fov = FOV; document.body.append(this.pad); this.pad.focus({ preventScroll: true }); this.onToggle(true); this.grab(); s.touch();
  }
  stop() {
    if (!this.on) return; const s = this.st.stage, C = s.controls; this.on = false; s.walker = null; if (this.locked) document.exitPointerLock(); this.pad.remove(); s.camera.fov = this.was.fov; s.camera.position.copy(this.was.p); C.target.copy(this.was.t); this.onToggle(false); C.dirty = true; C.update(); s.touch();
  }
  /** in outer space you go where you look, also up and down, and over the desks */
  drift(dt) {
    if (!this.v.x && !this.v.y) return; const c = Math.cos(this.yaw), q = Math.sin(this.yaw), a = Math.cos(this.pitch), R = this.st.stage.rect, lim = (v, a, b) => Math.min(b, Math.max(a, v)), f = this.v.y * a, x = lim(this.at[0] + (this.v.x * c - f * q) * dt, R.l, R.r), z = lim(this.at[1] - (this.v.x * q + f * c) * dt, R.b, R.f);
    const y = lim(this.y + this.v.y * Math.sin(this.pitch) * dt, -2.2, 4.5), OVER = 1.95, UNDER = -0.3, to = this.clear(x, z), open = to && Math.hypot(to[0] - x, to[1] - z) < 1e-3;
    if (open || y >= OVER || y <= UNDER) { this.at = [x, z]; this.y = y; } else if (this.y >= OVER || this.y <= UNDER) { this.at = [x, z]; } else { if (to) this.at = to; this.y = y; }
  }
  /** one frame */
  step(now) {
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000), h = (k) => (this.held.has(k) ? 1 : 0), s = this.st.stage, cam = s.camera; this.last = now; let x = h('right') - h('left'), z = h('up') - h('down');
    for (const f of this.fingers.values()) if (f.walk) { x += (f.x - f.x0) / 60; z -= (f.y - f.y0) / 60; } const l = Math.hypot(x, z), v = h('fast') ? FAST : PACE; if (l > 1) { x /= l; z /= l; }
    this.v.lerp(new THREE.Vector2(x * v, z * v), 1 - Math.exp(-dt * 11)); if (this.v.length() < 0.004) this.v.set(0, 0);
    if (this.fly) { this.drift(dt); } else if (this.v.x || this.v.y) { const c = Math.cos(this.yaw), q = Math.sin(this.yaw), to = this.clear(this.at[0] + (this.v.x * c - this.v.y * q) * dt, this.at[1] - (this.v.x * q + this.v.y * c) * dt); if (to) this.at = to; }
    if (!this.fly) { const eye = h('low') ? LOW : EYE; this.y += (eye - this.y) * (1 - Math.exp(-dt * 10)); if (Math.abs(eye - this.y) < 0.001) this.y = eye; }
    const sig = [...this.at, this.y, this.yaw, this.pitch].map((n) => n.toFixed(4)).join(); if (sig === this.sig && cam.position.y === this.y) return; this.sig = sig;
    cam.position.set(this.at[0], this.y, this.at[1]); cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); cam.updateMatrixWorld(); s.controls.target.copy(cam.position).add(new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion)); s.controls.onChange();
  }
}
