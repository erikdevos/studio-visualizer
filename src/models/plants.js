// Plants, grown leaf by leaf with the same random numbers every time. All leaves of a plant are one mesh, so a palm is as
// quick to draw as a box. Sizes in millimetres, models in metres; `color` is the colour of the pot.
import * as THREE from 'three';
import { lathe, std } from './props.js';
import { add, dyed, pack, part, rng, tint } from './craft.js';

const mm = (v) => v / 1000, POTS = ['#b5653f', '#e6e1d6', '#2b2d30', '#8a9a86', '#c49a45', '#5d7787'], NAMES = ['Terracotta', 'White', 'Charcoal', 'Sage', 'Ochre', 'Blue'], V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const green = (R, a, b) => `#${new THREE.Color(a).lerp(new THREE.Color(b), R()).getHexString()}`;
/** leaves let some light through: with the sun behind them they glow a fresh yellow-green */
const thin = () => { const L = THREE.ShaderChunk.lights_fragment_begin, k = L.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'); return L.slice(0, k) + L.slice(k).replace(/RE_Direct\( directLight,[^;]*;/, (s) => `${s}\n\t\treflectedLight.directDiffuse += directLight.color * max( 0., - dot( geometryNormal, directLight.direction ) ) * pow( diffuseColor.rgb, vec3( .75 ) ) * vec3( .85, 1.05, .35 ) * RECIPROCAL_PI * .75;`); };
const leafy = (k = 0.45) => { const m = dyed({ roughness: k, side: 2 }), was = m.onBeforeCompile, key = m.customProgramCacheKey.call(m); m.onBeforeCompile = function (s, r) { was.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', thin()); }; m.customProgramCacheKey = () => `${key}|leaf`; return m; };
/** pot with soil; r = radius at the top, h = height, both in mm. Returns the height of the soil in metres. */
const pot = (g, r, h, color, round = 0) => { const m = std({ color, roughness: 0.72 }), k = r * (round ? 0.72 : 0.74); g.add(lathe(round ? [[0, 0], [k, 0], [r * 1.02, h * 0.3], [r * 1.06, h * 0.55], [r, h * 0.9], [r * 0.97, h], [r * 0.9, h], [r * 0.9, h * 0.8]] : [[0, 0], [k, 0], [r * 0.94, h * 0.8], [r, h * 0.81], [r * 1.02, h], [r * 0.92, h], [r * 0.9, h * 0.84]], m, 48), lathe([[r * 0.93, h * 0.86], [r * 0.5, h * 0.9], [0, h * 0.89]], std({ color: '#33261d', roughness: 1 }), 32)); return mm(h * 0.88); };
/** a leaf from its stalk at 0,0,0 along +z, its top side up. edge(t) = half the width at t from 0 to 1, holes cut it to ribbons;
 *  droop = how far it bends down at the tip, fold = how much its halves are folded up along the middle */
const leaf = (len, edge, { n = 10, droop = 0.2, fold = 0.15, wave = 0, seed = 0 } = {}) => {
  const P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, w = edge(t) * len, z = len * (t - droop * 0.25 * t * t), y = -len * droop * t * t; for (const s of [-1, -0.5, 0, 0.5, 1]) P.push(s * w, y + Math.abs(s) * w * fold + wave * len * Math.sin(t * 14 + s * 2 + seed) * Math.abs(s), z); }
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 5; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); return g;
};
/** put a leaf at p, pointing along d, with the light side up */
const put = (g, p, d, roll = 0) => { const z = d.clone().normalize(), x = V().crossVectors(UP, z); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize(); const M = new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z).multiply(new THREE.Matrix4().makeRotationZ(roll)).setPosition(p); return g.applyMatrix4(M); };
const stalk = (pts, r, color, n = 10) => tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 6), color);
const dir = (a, e) => V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
/** keep the leaves within r of the middle, so a plant stays inside the space it says it takes */
const trim = (g, m, r) => { const b = new THREE.Box3().setFromObject(g), f = Math.min(1, r / Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z)); if (f < 1) for (const c of g.children) if (c.material === m) { c.scale.set(f, 1, f); } };
const plant = (id, o) => add(id, { cat: 'plant', colors: POTS, colorNames: NAMES, colorLabel: 'Pot', ...o, opt: { color: '#e6e1d6', ...o.opt } });

// ---------------------------------------------------------------- on the floor
/** the cut leaf of a monstera: a heart with slits between the veins */
const split = (L, R) => {
  const s = new THREE.Shape(), W = L * 0.47, side = (k) => { const out = []; for (let i = 0; i <= 5; i++) { const t = 0.04 + i * 0.15, w = W * Math.sin(Math.PI * (0.2 + 0.74 * t) ** 0.85) * (1 + 0.06 * (R() - 0.5)); out.push([k * w * 0.98, L * (t - 0.07)], [k * w, L * (t + 0.035)]); if (i < 5) out.push([k * w * 0.42, L * (t + 0.035)], [k * w * 0.4, L * (t + 0.05)]); } return out; };
  const a = side(1), b = side(-1).reverse(); s.moveTo(0, 0.05 * L); s.quadraticCurveTo(W * 0.5, -0.17 * L, ...a[0]); for (const p of a.slice(1)) s.lineTo(...p); s.quadraticCurveTo(W * 0.3, L * 0.93, 0, L); s.quadraticCurveTo(-W * 0.3, L * 0.93, ...b[0]); for (const p of b.slice(1)) s.lineTo(...p); s.quadraticCurveTo(-W * 0.5, -0.17 * L, 0, 0.05 * L);
  const g = new THREE.ShapeGeometry(s, 5), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), t = y / L; P.setXYZ(i, x, Math.abs(x) * 0.22 - L * 0.26 * t * t - (x * x) / L * 0.55, y); } g.computeVertexNormals(); const N = g.attributes.normal; if (N.getY(0) < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.computeVertexNormals(); } return g;
};
plant('plant-monstera', {
  name: 'Monstera', note: 'Big leaves with slits', on: ['floor'], opt: { h: 1000 }, ranges: { h: [600, 1600] }, size: (o) => [o.h * 0.55 + 190, o.h * 0.55 + 190, o.h],
  build: (o) => {
    const g = new THREE.Group(), H = mm(o.h), R = rng(5), m = leafy(0.36), y = pot(g, 155, 270, o.color), n = 16 + Math.round(H * 8), rr = (H * 0.55 + 0.19) / 2;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = i * 2.4 + R() * 0.5, L = (0.2 + 0.1 * R()) * (0.75 + H * 0.28), top = y + (H - y - 0.05) * (0.28 + 0.72 * t), out = (rr - L * 0.45) * (1 - 0.55 * t * t) * (0.75 + R() * 0.3), d = dir(a, 0), p = V(0, top, 0).addScaledVector(d, out), b = V(Math.cos(a) * 0.03, y, Math.sin(a) * 0.03);
      g.add(part(stalk([b, V().lerpVectors(b, p, 0.45).add(V(0, (top - y) * 0.16, 0)), p], 0.0042, '#5f7f3e'), m), part(put(tint(split(L, R), green(R, '#2c5a2b', '#4c7f38')), p, dir(a + (R() - 0.5) * 0.6, -0.25 + 0.5 * t * R()), (R() - 0.5) * 0.5), m)); }
    trim(g, m, rr); return { group: pack(g) };
  },
});
plant('plant-snake', {
  name: 'Snake plant', note: 'Upright, fits in a corner', on: ['floor'], opt: { h: 800, color: '#2b2d30' }, ranges: { h: [400, 1200] }, size: (o) => [300, 300, o.h],
  build: (o) => {
    const g = new THREE.Group(), H = mm(o.h), R = rng(11), m = leafy(0.4), y = pot(g, 130, 210, o.color, 1), A = new THREE.Color(), dark = new THREE.Color('#27482f'), light = new THREE.Color('#6d8f5c'), rim = new THREE.Color('#c8bd6a');
    for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.018 + 0.066 * Math.sqrt(i / 17), L = (H - y) * (i ? 0.5 + 0.45 * R() : 1), w = 0.027 + 0.008 * R(), q = leaf(L, (t) => (w / L) * (0.62 + 1.1 * t - 1.72 * t ** 4.2) + 0.0004, { n: 26, droop: (R() - 0.5) * 0.06, fold: 0.34 }), P = q.attributes.position, c = new Float32Array(P.count * 3);
      for (let k = 0; k < P.count; k++) { const z = P.getZ(k) * 55 + i * 9, e = k % 5 === 0 || k % 5 === 4, s = Math.max(0, Math.sin(z + Math.sin(z * 0.37) * 2)); A.copy(dark).lerp(light, s * 0.75); if (e) A.lerp(rim, 0.85); c.set([A.r, A.g, A.b], k * 3); } q.setAttribute('color', new THREE.BufferAttribute(c, 3));
      const d = V(Math.cos(a) * (0.05 + r), 1, Math.sin(a) * (0.05 + r)).normalize(), side = V(Math.cos(a + 1.57 + R()), 0, Math.sin(a + 1.57 + R())), x = side.addScaledVector(d, -side.dot(d)).normalize(); g.add(part(q.applyMatrix4(new THREE.Matrix4().makeBasis(x, V().crossVectors(d, x), d).setPosition(Math.cos(a) * r, y - 0.005, Math.sin(a) * r)), m)); }
    return { group: pack(g) };
  },
});
plant('plant-rubber', {
  name: 'Rubber plant', note: 'Dark, glossy leaves', on: ['floor'], opt: { h: 1200, color: '#b5653f' }, ranges: { h: [700, 1900] }, size: (o) => [o.h * 0.2 + 280, o.h * 0.2 + 280, o.h],
  build: (o) => {
    const g = new THREE.Group(), H = mm(o.h), R = rng(23), m = leafy(0.22), y = pot(g, 150, 260, o.color), rr = (H * 0.2 + 0.28) / 2;
    for (let s = 0; s < 3; s++) { const a = s * 2.1 + 0.4, T = (H - y - 0.06) * [1, 0.78, 0.6][s], b = V(Math.cos(a) * 0.025, y, Math.sin(a) * 0.025), e = V(Math.cos(a) * 0.075 * (s + 0.4), y + T, Math.sin(a) * 0.075 * (s + 0.4)), C = new THREE.CatmullRomCurve3([b, V().lerpVectors(b, e, 0.5).add(V(0.012, 0, -0.01)), e]); g.add(part(stalk(C.getPoints(6), 0.0075, '#5b4a38', 12), m)); const n = Math.round(T / 0.034);
      for (let i = 1; i <= n; i++) { const t = i / n; if (t < 0.18) continue; const p = C.getPoint(t), L = (0.18 + 0.07 * R()) * (1 - 0.25 * t) * (0.85 + H * 0.12), q = a + i * 2.4, el = -0.1 + 0.75 * t + 0.35 * R(), d = dir(q, el); const fit = Math.min(1, (rr - 0.03) / (Math.hypot(p.x + d.x * L, p.z + d.z * L) + 0.001)); g.add(part(put(tint(leaf(L * fit, (u) => 0.25 * Math.sin(Math.PI * Math.min(1, u * 0.97 + 0.03)) ** 0.75 * (1 - 0.15 * u), { droop: 0.22, fold: 0.16 }), R() > 0.88 ? '#6a3b2f' : green(R, '#1d3a28', '#34573a')), p, d, (R() - 0.5) * 0.3), m)); }
      g.add(part(put(tint(new THREE.ConeGeometry(0.006, 0.07, 8).rotateX(Math.PI / 2).translate(0, 0, 0.03), '#9c4a36'), e, V(0.05, 1, 0)), m)); }
    return { group: pack(g) };
  },
});
plant('plant-palm', {
  name: 'Areca palm', note: 'Fills an empty corner', on: ['floor'], opt: { h: 1600 }, ranges: { h: [1000, 2200] }, size: (o) => [o.h * 0.5 + 80, o.h * 0.5 + 80, o.h],
  build: (o) => {
    const g = new THREE.Group(), H = mm(o.h), R = rng(31), m = leafy(0.5), y = pot(g, 165, 290, o.color, 1), n = 15, rr = (H * 0.5 + 0.08) / 2;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = i * 2.4 + R() * 0.3, top = y + (H - y) * (1 - 0.5 * t * t) * (0.93 + 0.07 * R()), far = rr * (0.3 + 0.52 * t ** 0.6), d = V(Math.cos(a), 0, Math.sin(a)), b = V(d.x * 0.04, y - 0.01, d.z * 0.04), C = new THREE.CatmullRomCurve3([b, V(d.x * far * 0.25, y + (top - y) * 0.5, d.z * far * 0.25), V(d.x * far * 0.65, y + (top - y) * 0.9, d.z * far * 0.65), V(d.x * far * 1.15, top - 0.04 - 0.12 * t, d.z * far * 1.15)]); g.add(part(stalk(C.getPoints(10), 0.0038, '#8a9a4a', 14), m));
      const K = 19; for (let k = 0; k < K; k++) { const u = 0.36 + (0.64 * k) / (K - 1), p = C.getPoint(u), tan = C.getTangent(u), side = V().crossVectors(tan, UP).normalize(), L = (0.1 + 0.16 * Math.sin(Math.PI * (0.18 + 0.8 * (k / K)))) * (0.6 + H * 0.28), c = green(R, '#4d7a35', '#7fa04c'); for (const s of [-1, 1]) { const q = side.clone().multiplyScalar(s).addScaledVector(tan, 0.75).add(V(0, 0.18 + 0.1 * R(), 0)); g.add(part(put(tint(leaf(L, (v) => 0.055 * Math.sin(Math.PI * Math.min(1, v * 0.93 + 0.07)) ** 0.6, { n: 5, droop: 0.42, fold: 0.3 }), c), p, q), m)); } } }
    trim(g, m, rr); return { group: pack(g) };
  },
});

// ---------------------------------------------------------------- on a desk or shelf
plant('plant-succulent', {
  name: 'Succulent', note: 'Small, for between the gear', on: ['desk'], opt: { color: '#8a9a86' }, size: () => [110, 110, 105],
  build: (o) => { const g = new THREE.Group(), R = rng(3), m = leafy(0.55), y = pot(g, 48, 62, o.color), n = 46;
    for (let i = 0; i < n; i++) { const t = i / n, a = i * 2.39996, L = 0.014 + 0.036 * t, q = new THREE.SphereGeometry(0.5, 10, 7), P = q.attributes.position; for (let k = 0; k < P.count; k++) { const z = P.getZ(k) + 0.5, w = Math.sin(Math.PI * Math.min(1, 0.12 + z * 0.86)) ** 0.7 * (0.5 + 0.5 * z); P.setXYZ(k, P.getX(k) * L * 0.62 * w, P.getY(k) * L * 0.3 + L * 0.28 * z * z, z * L); } q.computeVertexNormals(); g.add(part(put(tint(q, green(R, '#7fa08a', t > 0.6 ? '#b98a8f' : '#a9c2a2')), V(0, y + 0.014 + 0.018 * (1 - t), 0), dir(a, 1.35 - 1.2 * t ** 0.7)), m)); }
    return { group: pack(g) }; },
});
plant('plant-cactus', {
  name: 'Cactus', note: 'Needs next to nothing', on: ['desk'], opt: { h: 220, color: '#b5653f' }, ranges: { h: [140, 420] }, size: (o) => [120, 110, o.h],
  build: (o) => {
    const g = new THREE.Group(), H = mm(o.h), m = dyed({ roughness: 0.7 }), sp = dyed({ roughness: 0.5 }), y = pot(g, 52, 70, o.color), T = H - y - 0.012, R = rng(8);
    const limb = (pts, r, ribs) => { const C = new THREE.CatmullRomCurve3(pts), n = 26, K = ribs * 6, F = C.computeFrenetFrames(n), P = [], I = [], col = [], a = new THREE.Color('#3f6b3f'), b = new THREE.Color('#6f9a5c'), c = new THREE.Color(), L = C.getLength();
      for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPointAt(t), end = (1 - t) * L, k = end < r ? Math.sqrt(Math.max(0, 1 - (1 - end / r) ** 2)) : 1, low = 0.86 + 0.14 * Math.min(1, (t * L) / 0.03); for (let j = 0; j <= K; j++) { const q = (j / K) * Math.PI * 2, rib = Math.abs(Math.cos((q * ribs) / 2)), w = r * k * low * (0.8 + 0.2 * rib), v = F.normals[i].clone().multiplyScalar(Math.cos(q)).addScaledVector(F.binormals[i], Math.sin(q)); P.push(p.x + v.x * w, p.y + v.y * w, p.z + v.z * w); c.copy(a).lerp(b, rib ** 3); col.push(c.r, c.g, c.b);
        if (i > 1 && i < n && i % 2 === 0 && j < K && j % 6 === 0) for (let s = 0; s < 4; s++) { const d = v.clone().add(V(R() - 0.5, R() - 0.3, R() - 0.5).multiplyScalar(1.3)).normalize(), e = new THREE.ConeGeometry(0.00035, 0.008, 3).translate(0, 0.004, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d)).translate(p.x + v.x * w, p.y + v.y * w, p.z + v.z * w); g.add(part(tint(e, '#e8dcb8'), sp)); } } }
      for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) { const u = i * (K + 1) + j, d = u + K + 1; I.push(u, u + 1, d, u + 1, d + 1, d); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); q.setIndex(I); q.computeVertexNormals(); g.add(part(q, m)); };
    limb([V(0, y - 0.004, 0), V(0.001, y + T * 0.5, 0), V(0, y + T, 0)], 0.027, 11); limb([V(0.018, y + T * 0.34, 0), V(0.036, y + T * 0.36, 0), V(0.044, y + T * 0.5, 0), V(0.044, y + T * 0.72, 0)], 0.0135, 8); if (T > 0.16) limb([V(-0.018, y + T * 0.5, 0.004), V(-0.034, y + T * 0.52, 0.006), V(-0.041, y + T * 0.62, 0.006), V(-0.041, y + T * 0.8, 0.006)], 0.012, 8);
    return { group: pack(g) };
  },
});
plant('plant-pothos', {
  name: 'Pothos', note: 'Can hang over the edge of a shelf', on: ['desk'], opt: { trail: 0, color: '#e6e1d6' }, ranges: { trail: [0, 800] }, size: () => [230, 220, 230],
  build: (o) => {
    const g = new THREE.Group(), R = rng(13), m = leafy(0.4), y = pot(g, 62, 105, o.color, 1), heart = (L) => tint(leaf(L, (t) => 0.42 * Math.sin(Math.PI * Math.min(1, t ** 0.62 * 0.98 + 0.01)) ** 0.8, { n: 8, droop: 0.3, fold: 0.18 }), R() > 0.8 ? '#a9bd5c' : green(R, '#3f7434', '#6a9a43'));
    for (let i = 0; i < 26; i++) { const t = i / 26, a = i * 2.4, L = 0.05 + 0.02 * R(), r = 0.012 + 0.05 * t, e = V(Math.cos(a) * r, y + 0.1 - 0.075 * t + 0.02 * R(), Math.sin(a) * r), b = V(Math.cos(a) * 0.02, y, Math.sin(a) * 0.02); g.add(part(stalk([b, V().lerpVectors(b, e, 0.6).add(V(0, 0.015, 0)), e], 0.0013, '#7d9a4c', 5), m), part(put(heart(L), e, dir(a + R() - 0.5, 0.35 - 0.6 * t), (R() - 0.5) * 0.6), m)); }
    if (o.trail) for (let s = 0; s < 5; s++) { // over the rim, across the front edge and down
      const x = (s - 2) * 0.03, L = mm(o.trail) * (0.55 + 0.45 * R()), P = [V(x * 0.5, y + 0.005, 0.03), V(x * 0.8, y + 0.022, 0.062), V(x, 0.05, 0.09), V(x * 1.1, 0.012, 0.106)]; for (let k = 1; k <= 5; k++) P.push(V(x * (1.1 + k * 0.08) + (R() - 0.5) * 0.02, 0.012 - (L * k) / 5, 0.113 + R() * 0.012)); const C = new THREE.CatmullRomCurve3(P); g.add(part(stalk(C.getPoints(24), 0.0014, '#7d9a4c', 30), m)); const n = Math.round(C.getLength() / 0.034); for (let k = 2; k <= n; k++) { const u = k / n, p = C.getPointAt(u), q = k % 2 ? 0.9 : -0.9; g.add(part(put(heart((0.038 + 0.018 * R()) * (1 - 0.35 * u)), p, V(Math.sin(q), p.y > 0.02 ? 0.3 : -0.75, 0.55 + 0.3 * R())), m)); } }
    return { group: pack(g) };
  },
});
