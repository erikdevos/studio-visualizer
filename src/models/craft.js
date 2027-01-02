// What furniture, plants and small things are made with: soft cushions, boards with the grain the right way, and pack(), which
// joins everything of one material into one mesh, so a full bookcase costs about as much to draw as a single box.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { PROPS, std } from './props.js';
import { Shine } from '../scene/spill.js';

export const add = (id, o) => { PROPS[id] = { id, opt: {}, ...o }; };
export const part = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
/** What hangs on a wall is built upright with its back at z = 0 and its middle in the origin, and then laid on its back: a wall is a
 *  surface like a desk, only tipped up. ledges: what things can stand on, as [width, depth, x, height, where its back is, free height above it]. */
export const hung = (g, ledges) => { const o = new THREE.Group(); g.rotation.x = -Math.PI / 2; o.add(g); return { group: o, ...(ledges && { surfaces: ledges.map(([w, d, x, y, z, max]) => ({ pos: [x, z + d / 2, -y], tilt: -Math.PI / 2, w, d, max })) }) }; };
/** a glowing shape, in metres, that shines on what is around it. at = where its light comes from, power = of each of those, in square metres of light */
export const shining = (geo, color, k, at, power) => {
  const c = new THREE.Color(color), m = new THREE.Mesh(geo.scale(1000, 1000, 1000), new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(k) })), S = (geo.shine = new Shine()); m.scale.setScalar(0.001); S.own = true; for (const p of at) S.add(p.map((v) => v * 1000), [0, 0, 0], c.toArray(), power, { rest: 1 }); return m; // no direction: it shines all around
};
/** the same numbers every time, so a plant looks the same after every change */
export const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const cloth = (color) => { const c = new THREE.Color(color); return new THREE.MeshPhysicalMaterial({ color: c, roughness: 1, envMapIntensity: 0.7, sheen: 1, sheenRoughness: 0.6, sheenColor: c.clone().lerp(new THREE.Color('#fff'), 0.15).multiplyScalar(0.4) }); };
/** a cushion standing on y; puff = how much higher its middle is than its edges */
export const pillow = (w, h, d, r, puff, m, x = 0, y = 0, z = 0) => {
  const N = 10, E = 3, S = [w / 2, h / 2, d / 2], g = new THREE.BoxGeometry(2, 2, 2, N, N, N), P = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3(); g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const at = (t, s) => { const i = Math.round(((t + 1) / 2) * N), k = Math.min(r, s * 0.98); return i <= E ? -s + (k * i) / E : i >= N - E ? s - (k * (N - i)) / E : -s + k + ((2 * (s - k)) * (i - E)) / (N - 2 * E); }; // most of the points go to the round edges
  for (let i = 0; i < P.count; i++) { v.set(at(P.getX(i), S[0]), at(P.getY(i), S[1]), at(P.getZ(i), S[2])); const k = S.map((s) => s - Math.min(r, s * 0.98)); q.set(...v.toArray().map((c, n) => Math.min(k[n], Math.max(-k[n], c)))); v.sub(q).normalize().multiplyScalar(r).add(q); const a = v.x / S[0], b = v.z / S[2]; P.setXYZ(i, v.x, v.y + Math.sign(v.y) * (v.y > 0 ? puff : 0) * (1 - a * a) * (1 - b * b), v.z); }
  const o = mergeVertices(g, 1e-5); g.dispose(); o.computeVertexNormals(); o.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(o.attributes.position.count * 2), 2)); return part(o, m, x, y + h / 2, z);
};
/** a board with its middle in x, y, z: the grain runs along its longest side, and every board is sawn from another piece */
export const board = (w, h, d, m, x = 0, y = 0, z = 0, r = 0.002) => {
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, S = [w, h, d], a = S.indexOf(Math.max(...S)), at = (A, i, k) => (k === 0 ? A.getX(i) : k === 1 ? A.getY(i) : A.getZ(i)), off = Math.abs(x * 3.1 + y * 7.3 + z * 5.7) % 4;
  for (let i = 0; i < P.count; i += 3) { const n = [0, 1, 2].map((k) => Math.abs(at(N, i, k) + at(N, i + 1, k) + at(N, i + 2, k))), f = n.indexOf(Math.max(...n)), l = f === a ? (a + 1) % 3 : a, b = 3 - f - l; for (let j = i; j < i + 3; j++) U.setXY(j, at(P, j, l) + off, at(P, j, b) + off * 0.37); }
  return part(g, m, x, y, z);
};
/** give a shape a colour of its own, to share one material with many others */
export const tint = (g, color) => { const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
/** material for tinted shapes */
export const dyed = (o = {}) => std({ color: '#fff', vertexColors: true, roughness: 0.6, ...o });
/** everything of one material becomes one mesh */
export function pack(g) {
  g.updateMatrixWorld(true); const by = new Map(), out = new THREE.Group(), inv = g.matrixWorld.clone().invert(), M = new THREE.Matrix4();
  g.traverse((o) => { if (!o.isMesh) return; const k = `${o.material.uuid}${o.castShadow}`; if (!by.has(k)) by.set(k, { m: o.material, cast: o.castShadow, L: [] }); let q = o.geometry; if (q.index) { q = q.toNonIndexed(); o.geometry.dispose(); } for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', ...(o.material.vertexColors ? ['color'] : [])].includes(n)) q.deleteAttribute(n); q.applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); by.get(k).L.push(q); });
  for (const { m, cast, L } of by.values()) { const o = part(L.length > 1 ? mergeGeometries(L) : L[0], m); o.castShadow = cast; out.add(o); if (L.length > 1) for (const q of L) q.dispose(); } return out;
}
