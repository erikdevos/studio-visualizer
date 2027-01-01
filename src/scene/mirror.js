// What the gear reflects: a simple copy of the room you built, with its own wall and floor colours, the window, the
// softboxes and the glow of the LED strips. It is only drawn when something in the room changes, and very small.
import * as THREE from 'three';
import { kelvin } from './softbox.js';

const hex = (c) => new THREE.Color(c), lerp = (a, b, t) => a + (b - a) * t;
const plane = new THREE.PlaneGeometry(1, 1), cube = new THREE.BoxGeometry(1, 1, 1);

export class Mirror {
  constructor(renderer) { this.pm = new THREE.PMREMGenerator(renderer); this.scene = new THREE.Scene(); this.key = ''; this.out = null; this.mats = []; }
  /** one evenly lit face: size, middle, colour, brightness, and the way it looks; `add` lays light over what is behind it */
  face(w, h, at, color, k, to, add) {
    const m = new THREE.MeshBasicMaterial({ color: hex(color).multiplyScalar(k), side: THREE.DoubleSide, ...(add && { blending: THREE.AdditiveBlending, depthWrite: false }) }), q = new THREE.Mesh(plane, m);
    q.scale.set(w, h, 1); q.position.set(...at); q.lookAt(...to); this.mats.push(m); this.scene.add(q);
  }
  /** r: the room, measured from the middle of the desks { l, r, b, f, h }; `sides` the colours of left, right, ceiling, floor, front and back;
   *  t: daylight 0 to 1; sun: [x, z] towards it and its colour; win: does it come in through a window; box: the softboxes { o, at, y }; desk: the tops { x, z, w, d, turn, y, color }; strips: [x, y, z, width, turn, colour, power] */
  draw({ r, sides, t, sun, win, box, strips, desks = [] }) {
    const key = `${t.toFixed(2)} ${JSON.stringify([r, sides, sun, win, box, strips, desks], (_, v) => (typeof v === 'number' ? Math.round(v * 20) / 20 : v))}`; /* not for every millimetre a desk is moved */ if (key === this.key) return this.out.texture; this.key = key;
    for (const m of this.mats) m.dispose(); this.mats = []; this.scene.clear(); const W = r.r - r.l, D = r.f - r.b, cx = (r.l + r.r) / 2, cz = (r.b + r.f) / 2, E = 1; // the eye: a little above the desks
    const lamp = box ? box.o.power : 0, air = lerp(0.05, 0.46, t ** 0.8) + lamp * 0.1, warm = hex(sun[2]), tint = hex('#8fa3d8').lerp(hex('#ffffff'), Math.min(1, t * 3 + lamp));
    for (const [, , , , , c, p] of strips) tint.lerp(hex(c), 0.1 * p * (1 - Math.min(1, t * 2 + lamp)));
    const mats = sides.map((c, i) => new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: hex(c).lerp(hex('#808080'), 0.12).multiply(tint).multiplyScalar(air * [1, 1, 1.5, 1.1, 0.8, 1][i]) })), shell = new THREE.Mesh(cube, mats);
    this.mats.push(...mats); shell.scale.set(W, r.h, D); shell.position.set(cx, r.h / 2 - E, cz); this.scene.add(shell);
    // daylight: a bright window, or a wide soft piece of sky
    const [sx, sz] = sun, far = 2.3, at = [sx * far, 0.55, sz * far], sky = hex('#dfeaff').lerp(warm, 0.55); if (t > 0.01) this.face(win ? 1.9 : 3.2, win ? 1.6 : 2.2, at, sky, (win ? 5.5 : 2.3) * t ** 1.15, [0, 0, 0]);
    // light that comes back from the ceiling and the far side, so black gear keeps its shape
    const top = Math.min(r.h - E - 0.05, 1.9); this.face(2.6, 0.6, [0, top, r.b + 0.45], tint, 0.35 + 2.5 * t + 1.2 * lamp, [0, 0, 0]);
    const lit = hex(sides[5]).lerp(hex('#ffffff'), 0.35).multiply(warm), on = `#${lit.getHexString()}`; for (const [w, h, y, k] of [[3.2, 1.5, 0.75, 0.55], [1.9, 0.9, 0.95, 0.75], [1, 0.45, 1.05, 0.8]]) this.face(w, h, [sx * 0.5, y, r.b + 0.04], on, k * (0.07 + 2 * t + 0.3 * lamp), [sx * 0.5, y, 9], true); // the sunlit patch on the wall behind the desk: what a panel reflects when you sit in front of it
    this.face(0.35, 1.5, [-sx * 2.2, 0.5, -0.5], tint, 0.25 + 1.6 * t, [0, 0, 0]);
    for (const [x, z, w, d, turn, y, c] of desks) { const q = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: hex(c).multiply(hex('#ffffff').lerp(warm, Math.min(1, t * 2))).multiply(tint).multiplyScalar(air + 0.3 * t + 0.3 * lamp) })); q.scale.set(w, d, 1); q.rotation.set(-Math.PI / 2, 0, turn); q.position.set(x, y - E, z); this.mats.push(q.material); this.scene.add(q); } // the tops of the desks: what the sides of the gear reflect
    if (box) for (const [x, z] of box.at) { const s = box.o.size / 100, y = Math.max(0.5, box.y - E); this.face(s, s, [x, y, z], `#${kelvin(box.o.temp).getHexString()}`, (5.5 * lamp) / box.at.length ** 0.5, [x, 0, z + 0.001]); }
    for (const [x, y, z, w, turn, c, p] of strips) { // the strip itself, and the wall behind it that lights up
      const s = Math.sin(turn), k = Math.cos(turn), go = (q) => [x - s * q, y - E, z - k * q]; this.face(w, 0.035, go(0), c, 7 * p, [x + s * 9, y - E, z + k * 9]);
      for (const [high, a] of [[0.3, 1.2], [0.8, 0.4], [1.5, 0.14]]) this.face(w + high * 0.6, high, go(0.06), c, a * p, [x + s * 9, y - E, z + k * 9], true);
    }
    const old = this.out; this.out = this.pm.fromScene(this.scene, 0.012, 0.02, 60, { size: 128 }); old?.dispose(); return this.out.texture;
  }
}
