// Patch cables on semi-modular synths. Only for show: every synth has one fixed patch between its own sockets.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PATCHES } from '../models/patches.js';

const COLORS = ['#e5483a', '#f2b632', '#2f7fd1', '#2f9e63', '#e8702a', '#8a4fc4', '#ecebe6', '#22b3b0'];
const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), UP = new THREE.Vector3(0, 1, 0), cache = new Map();
export const hasPatch = (id) => Object.hasOwn(PATCHES, id);

/** the socket whose label is s ("name" or "name#2" for the second one with that name) */
const find = (jacks, s) => { if (typeof s === 'number') return jacks[s]; const [lab, n] = s.split('#'); return jacks.filter((j) => j.lab === lab)[(n || 1) - 1]; };

/** lean: how far the synth is tipped up (an upright rack), so the cables hang the right way */
function build(id, jacks, lean) {
  const parts = [], g = new THREE.Vector3(0, -Math.cos(lean), Math.sin(lean)), paint = (geo, c, k = 1) => { const q = geo.index ? geo.toNonIndexed() : geo, n = q.attributes.position.count, col = new Float32Array(n * 3), t = new THREE.Color(c); q.deleteAttribute('uv'); for (let i = 0; i < n; i++) col.set([t.r * k, t.g * k, t.b * k], i * 3); q.setAttribute('color', new THREE.BufferAttribute(col, 3)); parts.push(q); };
  PATCHES[id].forEach(([from, to], i) => {
    const A = find(jacks, from), B = find(jacks, to); if (!A || !B) { if (import.meta.env.DEV) console.warn(`Patch on ${id}: no socket "${A ? to : from}"`); return; }
    const pin = A.r < 1.5, s = pin ? 0.45 : Math.min(1.25, A.r / 4), r = pin ? 0.62 : 1.5 * s, len = pin ? 5 : 15 * s, c = COLORS[(i * 3 + id.length) % COLORS.length], ends = [A, B].map((j) => {
      const p = new THREE.Vector3().setFromMatrixPosition(j.m), n = new THREE.Vector3().setFromMatrixColumn(j.m, 2).normalize(), q = new THREE.Quaternion().setFromUnitVectors(UP, n), put = (geo, h) => geo.applyQuaternion(q).translate(...p.clone().addScaledVector(n, h).toArray());
      if (pin) p.addScaledVector(n, j.z || 0);
      if (pin) paint(put(new THREE.CylinderGeometry(0.85, 0.85, len, 8), len / 2), '#17181a');
      else { paint(put(new THREE.CylinderGeometry(2.75 * s, 2.95 * s, len * 0.72, 14), len * 0.36 + 1), c, 0.82); paint(put(new THREE.CylinderGeometry(1.75 * s, 2.5 * s, len * 0.3, 12), len * 0.86 + 1), c, 0.62); }
      return { p, n, a: p.clone().addScaledVector(n, len * 0.95), b: p.clone().addScaledVector(n, len + 7 * s) };
    });
    // it leaves the plug straight, then bows out; on a sloping panel it hangs down, on a flat one it leans to one side
    const [P, Q] = ends, n = P.n.clone().add(Q.n).normalize(), D = P.p.distanceTo(Q.p), fall = g.clone().addScaledVector(n, -g.dot(n)), t = Math.min(1, fall.length()), side = new THREE.Vector3().crossVectors(n, Q.p.clone().sub(P.p)).normalize().multiplyScalar(i % 2 ? 1 : -1);
    const mid = P.b.clone().add(Q.b).multiplyScalar(0.5).addScaledVector(n, (9 + D * 0.1) * s * (1 - t * 0.55)).addScaledVector(fall, 10 * s + D * 0.34).addScaledVector(side, D * 0.1 * (1 - t));
    const curve = new THREE.CatmullRomCurve3([P.a, P.b, P.b.clone().lerp(mid, 0.5).addScaledVector(n, 5 * s).addScaledVector(fall, (10 * s + D * 0.34) * 0.32), mid, Q.b.clone().lerp(mid, 0.5).addScaledVector(n, 5 * s).addScaledVector(fall, (10 * s + D * 0.34) * 0.32), Q.b, Q.a], false, 'centripetal');
    paint(new THREE.TubeGeometry(curve, 44, r, 8), c);
  });
  if (!parts.length) return null; const o = mergeGeometries(parts); parts.forEach((q) => q.dispose()); return o;
}

/** patch cables for a synth, or null; geometry is shared by all synths of that type */
export function patchFor(id, jacks, lean = 0) {
  if (!hasPatch(id) || !jacks) return null; const key = `${id}|${lean.toFixed(2)}`; if (!cache.has(key)) cache.set(key, build(id, jacks, lean)); const g = cache.get(key); if (!g) return null;
  const m = new THREE.Mesh(g, mat); m.scale.setScalar(0.001); m.castShadow = m.receiveShadow = true; m.userData.noPick = true; m.raycast = () => {}; return m;
}
