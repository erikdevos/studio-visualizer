// A neon sign with your own text. Every letter is a line, not a shape, because it is one bent glass tube: a list of corners
// [x, y, how round], on a grid where a capital is ten high. bend() rounds them off.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std } from './props.js';
import { add, hung, pack, part, shining } from './craft.js';

const O = (w, h = 10, y = 0) => [[w / 2, y, 3], [w, y, 3], [w, y + h, 3], [0, y + h, 3], [0, y, 3], [w / 2, y, 3]];
/** width, and the tubes */
const ABC = {
  A: [6.4, [[0, 0], [3.2, 10, 0.8], [6.4, 0]], [[1.25, 3.4], [5.15, 3.4]]], B: [5.6, [[0, 5.3], [5.1, 5.3, 2.35], [5.1, 10, 2.35], [0, 10, 0.6], [0, 0, 0.6], [5.6, 0, 2.65], [5.6, 5.3, 2.65], [2.5, 5.3]]], C: [6, [[6, 7.6], [6, 10, 3], [0, 10, 3], [0, 0, 3], [6, 0, 3], [6, 2.4]]], D: [6, [[0, 5], [0, 0, 0.6], [6, 0, 3.6], [6, 10, 3.6], [0, 10, 0.6], [0, 5]]],
  E: [5, [[5, 10], [0, 10, 0.9], [0, 0, 0.9], [5, 0]], [[0.6, 5.1], [4.3, 5.1]]], F: [5, [[5, 10], [0, 10, 0.9], [0, 0]], [[0.6, 5.1], [4.3, 5.1]]], G: [6.2, [[6, 7.8], [6, 10, 3], [0, 10, 3], [0, 0, 3], [6.2, 0, 3], [6.2, 4.6, 0.6], [3.6, 4.6]]], H: [6, [[0, 0], [0, 10]], [[6, 0], [6, 10]], [[0.5, 5.1], [5.5, 5.1]]], I: [0, [[0, 0], [0, 10]]], J: [4.6, [[4.6, 10], [4.6, 0, 2.3], [0, 0, 2.3], [0, 2.8]]],
  K: [5.6, [[0, 0], [0, 10]], [[5.4, 10], [0.9, 4.9, 0.5], [5.6, 0]]], L: [4.6, [[0, 10], [0, 0, 0.9], [4.6, 0]]], M: [7.4, [[0, 0], [0.5, 10, 0.5], [3.7, 3, 0.6], [6.9, 10, 0.5], [7.4, 0]]], N: [6, [[0, 0], [0, 10, 0.5], [6, 0, 0.5], [6, 10]]], O: [6.4, O(6.4)], P: [5.4, [[0, 0], [0, 10, 0.6], [5.4, 10, 2.7], [5.4, 4.5, 2.7], [0.6, 4.5]]], Q: [6.4, O(6.4), [[4, 2.6], [6.8, -0.8]]],
  R: [5.6, [[0, 0], [0, 10, 0.6], [5.4, 10, 2.7], [5.4, 4.7, 2.7], [0.6, 4.7]], [[2.9, 4.1], [5.6, 0]]], S: [5.4, [[5.1, 8], [5.1, 10, 2.5], [0.2, 10, 2.5], [0.2, 5.2, 2.5], [5.4, 5.2, 2.5], [5.4, 0, 2.5], [0, 0, 2.5], [0, 2.1]]], T: [6, [[0, 10], [6, 10]], [[3, 9.4], [3, 0]]], U: [6, [[0, 10], [0, 0, 3], [6, 0, 3], [6, 10]]], V: [6.2, [[0, 10], [3.1, 0, 0.7], [6.2, 10]]], W: [8.8, [[0, 10], [2.2, 0, 0.6], [4.4, 7.6, 0.6], [6.6, 0, 0.6], [8.8, 10]]],
  X: [5.8, [[0, 10], [5.8, 0]], [[5.8, 10], [3.3, 5.6]], [[2.5, 4.4], [0, 0]]], Y: [6, [[0, 10], [3, 4.8, 0.6], [6, 10]], [[3, 4.2], [3, 0]]], Z: [5.6, [[0, 10], [5.6, 10, 0.6], [0, 0, 0.6], [5.6, 0]]],
  0: [5.8, O(5.8)], 1: [2.4, [[0, 8], [2.4, 10, 0.5], [2.4, 0]]], 2: [5.4, [[0.2, 7.8], [0.2, 10, 2.6], [5.3, 10, 2.6], [5.3, 5.8, 2], [0, 0, 0.5], [5.4, 0]]], 3: [5.4, [[0, 8.2], [0, 10, 2.3], [5, 10, 2.4], [5, 5.3, 2.4], [1.9, 5.3, 0.1], [5.4, 5.3, 2.6], [5.4, 0, 2.6], [0, 0, 2.3], [0, 1.9]]], 4: [5.8, [[4.3, 0], [4.3, 10, 0.5], [0, 3, 0.5], [5.8, 3]]], 5: [5.4, [[5, 10], [0.5, 10, 0.5], [0.2, 5.9, 0.4], [5.4, 6.3, 2.9], [5.4, 0, 2.9], [0, 0, 2.3], [0, 1.9]]],
  6: [5.6, [[5, 8.6], [4.6, 10, 2], [0, 10, 3.4], [0, 0, 2.8], [5.6, 0, 2.8], [5.6, 5.8, 2.8], [0.3, 5.8, 2.4], [0.1, 3.4]]], 7: [5.2, [[0, 10], [5.2, 10, 0.5], [1.8, 0]]], 8: [5.6, O(5, 4.7, 5.3).map(([x, y, r]) => [x + 0.3, y, Math.min(r, 2.3)]), O(5.6, 5.3).map(([x, y, r]) => [x, y, Math.min(r, 2.6)])], 9: [5.6, [[0.6, 1.4], [1, 0, 2], [5.6, 0, 3.4], [5.6, 10, 2.8], [0, 10, 2.8], [0, 4.2, 2.8], [5.3, 4.2, 2.4], [5.5, 6.6]]],
  '!': [0, [[0, 10], [0, 3]], [[0, 0.7], [0, 0]]], '?': [5, [[0, 7.8], [0, 10, 2.4], [5, 10, 2.4], [5, 5.6, 2], [2.5, 4.9, 1.2], [2.5, 2.8]], [[2.5, 0.7], [2.5, 0]]], '.': [0, [[0, 0.6], [0, 0]]], ',': [1, [[1, 0.9], [0.3, -1.3]]], '-': [3.4, [[0, 4.9], [3.4, 4.9]]], '+': [4.4, [[0, 4.9], [4.4, 4.9]], [[2.2, 7.2], [2.2, 5.5]], [[2.2, 4.3], [2.2, 2.6]]], "'": [0, [[0, 10], [0, 7.6]]], ':': [0, [[0, 7], [0, 6.3]], [[0, 1.9], [0, 1.2]]], '/': [4.4, [[0, 0], [4.4, 10]]], '#': [6.4, [[1.6, 0], [2.6, 10]], [[4.2, 0], [5.2, 10]], [[0, 3.3], [5.8, 3.3]], [[0.6, 6.7], [6.4, 6.7]]],
  '&': [6.4, [[6.4, 0], [1, 7, 1], [1, 10, 1.6], [4.6, 10, 1.6], [4.6, 6.6, 1.6], [0, 4.4, 2], [0, 0, 2.3], [5, 0, 2.3], [6.2, 4]]], '♥': [9, [[4.5, 0.4], [0, 5, 1.6], [0, 9.6, 2.3], [4.5, 9.6, 2.3], [4.5, 6.4, 0.2], [4.5, 9.6, 2.3], [9, 9.6, 2.3], [9, 5, 1.6], [4.5, 0.4]]], '♪': [5.4, [[2.9, 1.5], [2.9, 3, 1.4], [0, 3, 1.4], [0, 0, 1.4], [2.9, 0, 1.4], [2.9, 10, 0.3], [5.4, 7.4, 1.6], [5.2, 5]]],
};
/** what can be written: capitals, and nothing there is no tube for. <3 is a heart. */
const spell = (s) => s.replace(/<3/g, '♥').normalize('NFD').toUpperCase().split('').filter((c) => c === ' ' || ABC[c]).join('').slice(0, 18);
/** [x, y] in metres along every tube, and how wide it all is */
function bend(text, h) {
  const k = h / 10, out = []; let x = 0; for (const c of spell(text)) { if (c === ' ') { x += 4.6; continue; } const [w, ...L] = ABC[c]; for (const P of L) out.push(P.map(([a, b, r = 0]) => [(a + x) * k, b * k, r * k])); x += w + 2.3; } const W = Math.max(h * 0.4, (x - 2.3) * k);
  return { W, tubes: out.map((P) => { // straight pieces with a rounded corner in between
    const Q = [], go = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l]; }, to = (q) => { const p = Q.at(-1); if (!p || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4) Q.push(q); };
    P.forEach((p, i) => { if (!i || i === P.length - 1) return to([p[0] - W / 2, p[1] - h / 2]); const a = P[i - 1], b = P[i + 1], half = (q) => Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.5, r = Math.min(Math.max(p[2], 0.25 * k), half(a), half(b)), A = go(p, a, r), B = go(p, b, r), a1 = go(p, a, r * 0.448), b1 = go(p, b, r * 0.448); for (let j = 0; j <= 9; j++) { const t = j / 9, s = 1 - t; to([0, 1].map((n) => s ** 3 * A[n] + 3 * s * s * t * a1[n] + 3 * s * t * t * b1[n] + t ** 3 * B[n] - (n ? h : W) / 2)); } });
    return Q;
  }) };
}
/** a tube along points, with a round end */
const tube = (Q, r, z) => { const C = new THREE.CurvePath(), v = Q.map(([x, y]) => new THREE.Vector3(x, y, z)); for (let i = 1; i < v.length; i++) C.add(new THREE.LineCurve3(v[i - 1], v[i])); const len = C.getLength(), L = [new THREE.TubeGeometry(C, Math.max(2, Math.round(len / 0.004)), r, 10)]; for (const p of [v[0], v.at(-1)]) L.push(new THREE.SphereGeometry(r, 10, 8).translate(p.x, p.y, z)); return [L, len, C]; };

export const NEON = ['#ff3f6e', '#ff3322', '#ff7a3d', '#ffc58a', '#3ee6a0', '#2fb8ff', '#7a5cff', '#f4f0ff'];
add('neon', {
  name: 'Neon sign', note: 'With your own text', cat: 'wall', on: ['wall'], level: true, at: 1.9, lights: NEON, texts: { text: 18 }, opt: { text: 'on air', h: 150, on: true, power: 0.7, light: '#ff3f6e' }, ranges: { h: [70, 400] }, size: (o) => [Math.ceil(bend(o.text, o.h).W) + 24, o.h + 24, 48],
  build: (o) => {
    const h = o.h / 1000, { tubes } = bend(o.text, h), r = Math.min(0.009, Math.max(0.004, h * 0.036)), Z = 0.036, L = [], at = [], g = new THREE.Group(), glass = std({ color: '#c9ced1', roughness: 0.2 }), k = std({ color: '#1b1c1e' });
    for (const Q of tubes) { const [G, len, C] = tube(Q, r, Z); L.push(...G); const n = Math.max(1, Math.round(len / 0.045)); for (let i = 0; i < n; i++) at.push([C.getPointAt((i + 0.5) / n).toArray(), len / n]); for (const t of len > h * 0.9 ? [0.12, 0.88] : [0.5]) { const p = C.getPointAt(t); g.add(part(new THREE.CylinderGeometry(0.0025, 0.004, Z - r, 8).rotateX(-Math.PI / 2), glass, p.x, p.y, (Z - r) / 2)); } for (const q of [Q[0], Q.at(-1)]) { L.push(new THREE.CylinderGeometry(r, r, 0.014, 10).rotateX(Math.PI / 2).translate(q[0], q[1], Z - 0.007)); g.add(part(new THREE.CylinderGeometry(r * 0.75, r * 0.75, Z - 0.014, 10).rotateX(Math.PI / 2), glass, q[0], q[1], (Z - 0.014) / 2)); } } // it goes back to the wall at both ends
    const out = new THREE.Group(); if (!L.length) { out.add(part(new THREE.BoxGeometry(0.06, 0.03, 0.03), k, 0, 0, 0.015)); return hung(out); } const q = mergeGeometries(L); for (const a of L) a.dispose();
    const each = at.reduce((s, [, l]) => s + l, 0) / at.length; out.add(pack(g), o.on ? shining(q, o.light, 1.2 + 2.6 * o.power, at.map(([p]) => p), each * r * 1.9 * (0.15 + o.power)) : part(q, std({ color: '#dfe3e4', roughness: 0.12 }))); return hung(out);
  },
});
