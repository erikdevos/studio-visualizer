// Furniture for on the floor. Sizes in millimetres, models in metres. Things can stand on what has `surfaces`;
// `max` is the free height above a shelf, `hollow` = a cable may run through it.
import * as THREE from 'three';
import { FIN, finish, std } from './props.js';
import { bar } from '../scene/desk.js';
import { add, board, cloth, dyed, pack, part, pillow, rng, tint } from './craft.js';

const mm = (v) => v / 1000, CLOTH = ['#8b8f8c', '#b0603f', '#51685a', '#2f4560', '#c9bda6', '#b98a34'], CNAMES = ['Grey', 'Rust', 'Green', 'Navy', 'Sand', 'Ochre'];
const BOOKS = ['#a5452f', '#2f4a5f', '#d8c9a8', '#51685a', '#c48a3a', '#e6e0d2', '#33312f', '#7c4257', '#6f8f95', '#b9a48a'];
const leg = (x, z, h, m, out = 0.02) => { const o = part(new THREE.CylinderGeometry(0.017, 0.011, h, 14), m, x + Math.sign(x) * out / 2, h / 2, z + Math.sign(z) * out / 2); o.rotation.set(-Math.sign(z) * out / h, 0, Math.sign(x) * out / h); return o; };
/** a row of books or record sleeves from x0 to x1, standing on y with their backs at z */
function row(L, R, x0, x1, y, z, { h: [h0, h1], t: [t0, t1], d, gap = 0, lean = true }) {
  let x = x0; while (true) { const t = t0 + R() * (t1 - t0); if (x + t > x1) break; const h = h0 + R() * (h1 - h0), q = new THREE.BoxGeometry(t - 0.0008, h, d - R() * 0.012); q.translate(x + t / 2, y + h / 2, z - d / 2); L.push(part(tint(q, BOOKS[Math.floor(R() * BOOKS.length)]), L.m));
    if (lean && t > 0.02 && R() > 0.4) { const b = new THREE.BoxGeometry(t * 0.7, h * 0.12, 0.0006); b.translate(x + t / 2, y + h * 0.78, z + 0.0006); L.push(part(tint(b, '#d9cba6'), L.m)); } x += t + gap; if (lean && R() > 0.93) x += 0.03; }
}

// ---------------------------------------------------------------- seats
/** n seats of together W metres wide */
const couch = (W, n, o, D, H) => {
  const g = new THREE.Group(), c = cloth(o.color), w = finish('oak'), arm = 0.13, in0 = W - arm * 2, s = in0 / n, y = 0.15;
  for (const x of [-W / 2 + 0.07, W / 2 - 0.07]) for (const z of [-D / 2 + 0.08, D / 2 - 0.08]) g.add(leg(x, z, y, w));
  g.add(pillow(W - 0.02, 0.15, D - 0.04, 0.03, 0, c, 0, y, 0));
  for (const k of [-1, 1]) g.add(pillow(arm, 0.43, D - 0.02, 0.05, 0.008, c, k * (W - arm) / 2, y, 0));
  g.add(pillow(in0 + 0.02, H - y - 0.06, 0.15, 0.05, 0.005, c, 0, y, -D / 2 + 0.085));
  for (let i = 0; i < n; i++) { const x = -in0 / 2 + s * (i + 0.5); g.add(pillow(s - 0.006, 0.15, D - 0.19, 0.045, 0.022, c, x, y + 0.145, 0.07)); const b = new THREE.Group(), q = pillow(s - 0.014, 0.16, 0.4, 0.06, 0.03, c); q.rotation.x = Math.PI / 2; b.position.set(x, y + 0.45, -D / 2 + 0.16); b.rotation.x = -0.2; b.add(q); g.add(b); }
  return g;
};
/** a loose cushion leaning in the corner */
const loose = (x, y, z, ry, color) => { const a = new THREE.Group(), q = pillow(0.4, 0.13, 0.4, 0.06, 0.03, cloth(color)); q.rotation.x = Math.PI / 2 - 0.35; q.position.y = 0.19; a.position.set(x, y, z); a.rotation.y = ry; a.add(q); return a; };
add('sofa', {
  name: 'Sofa', note: 'For two or three people', cat: 'furniture', on: ['floor'], opt: { w: 1700, color: '#51685a' }, ranges: { w: [1400, 2300] }, colors: CLOTH, colorNames: CNAMES, size: (o) => [o.w, 860, 860],
  build: (o) => { const W = mm(o.w), g = couch(W, W > 1.85 ? 3 : 2, o, 0.86, 0.8); g.add(loose(W / 2 - 0.36, 0.44, -0.06, -0.3, o.color === '#b98a34' ? '#c9bda6' : '#b98a34')); return { group: pack(g) }; },
});
add('armchair', {
  name: 'Armchair', note: 'To sit back and listen', cat: 'furniture', on: ['floor'], opt: { color: '#b0603f' }, colors: CLOTH, colorNames: CNAMES, size: () => [800, 820, 860],
  build: (o) => ({ group: pack(couch(0.8, 1, o, 0.82, 0.8)) }),
});

// ---------------------------------------------------------------- cabinets and shelves
add('sideboard', {
  name: 'Sideboard', note: 'Room for gear on top', cat: 'furniture', on: ['floor'], opt: { w: 1400, h: 650, color: 'walnut' }, ranges: { w: [800, 2200], h: [450, 850] }, colors: FIN, size: (o) => [o.w, 456, o.h],
  build: (o) => {
    const g = new THREE.Group(), W = mm(o.w), H = mm(o.h), D = 0.44, m = finish(o.color), dark = std({ color: '#141414', roughness: 0.9 }), br = std({ color: '#b08d4f', metalness: 0.8, roughness: 0.3 }), L = 0.16, B = H - L, T = 0.02, n = Math.max(2, Math.round(W / 0.48)), s = (W - T * 2) / n;
    for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) for (const z of [-0.15, 0.15]) g.add(leg(x, z, L, m, 0.03));
    g.add(board(W, T, D, m, 0, H - T / 2, 0), board(W - T * 2, T, D - 0.01, m, 0, L + T / 2, 0)); for (const k of [-1, 1]) g.add(board(T, B - T, D, m, k * (W - T) / 2, L + (B - T) / 2, 0));
    g.add(part(new THREE.BoxGeometry(W - 0.03, B - 0.03, D - 0.05), dark, 0, L + B / 2, -0.005));
    for (let i = 0; i < n; i++) { const x = -W / 2 + T + s * (i + 0.5), three = i === n - 1 && n > 2, k = three ? 3 : 1, fh = (B - T * 2) / k; for (let j = 0; j < k; j++) { const y = L + T + fh * (j + 0.5); g.add(board(s - 0.004, fh - 0.004, 0.018, m, x, y, D / 2 - 0.013)); const p = part(new THREE.CylinderGeometry(0.009, 0.007, 0.02, 20).rotateX(Math.PI / 2), br, three ? x : x + (i % 2 ? -1 : 1) * (s / 2 - 0.035), three ? y : y + fh * 0.18, D / 2 + 0.004); g.add(p); } }
    return { group: pack(g), surfaces: [{ pos: [0, H, 0], tilt: 0, w: W, d: D }] };
  },
});
add('record-cabinet', {
  name: 'Record cabinet', note: 'Full of records, room on top', cat: 'furniture', on: ['floor'], opt: { cols: 2, tiers: 2, color: 'oak' }, choices: { cols: [1, 2, 3, 4], tiers: [1, 2, 3] }, colors: FIN, size: (o) => [o.cols * 352 + 20, 390, o.tiers * 352 + 50],
  build: (o) => {
    const g = new THREE.Group(), W = o.cols * 0.352 + 0.02, H = o.tiers * 0.352 + 0.05, m = finish(o.color), D = 0.39, T = 0.018, C = 0.352, y0 = 0.03, R = rng(77 + o.cols * 7 + o.tiers), L = []; L.m = dyed({ roughness: 0.5 });
    g.add(board(W - 0.06, y0, D - 0.06, std({ color: '#1b1b1c' }), 0, y0 / 2, 0), board(W, T, D, m, 0, H - T / 2, 0), board(W - 0.01, H - y0 - T, 0.006, m, 0, y0 + (H - y0 - T) / 2, -D / 2 + 0.006));
    for (let i = 0; i <= o.cols; i++) g.add(board(T, H - y0 - T, D, m, -W / 2 + 0.01 + i * C, y0 + (H - y0 - T) / 2, 0)); for (let j = 0; j < o.tiers; j++) for (let i = 0; i < o.cols; i++) g.add(board(C - T, T, D - 0.004, m, -W / 2 + 0.01 + (i + 0.5) * C, y0 + T / 2 + j * C, 0));
    for (let j = 0; j < o.tiers; j++) for (let i = 0; i < o.cols; i++) { const x = -W / 2 + 0.01 + i * C + T / 2, full = 0.5 + R() * 0.5; row(L, R, x + 0.002, x + (C - T) * full, y0 + T + j * C, D / 2 - 0.045, { h: [0.313, 0.316], t: [0.003, 0.0055], d: 0.312, lean: false }); if (full < 0.85) { const b = new THREE.BoxGeometry(0.004, 0.315, 0.312); b.rotateZ(0.16); b.translate(x + (C - T) * full + 0.03, y0 + T + j * C + 0.158, D / 2 - 0.201); L.push(part(tint(b, BOOKS[(i + j * 3) % 10]), L.m)); } }
    g.add(...L); return { group: pack(g), surfaces: [{ pos: [0, H, 0], tilt: 0, w: W, d: D }] };
  },
});
add('bookcase', {
  name: 'Bookcase', note: 'With or without books', cat: 'furniture', on: ['floor'], hollow: true, opt: { w: 800, h: 1800, books: true, color: 'oak' }, ranges: { w: [500, 1200], h: [800, 2200] }, colors: FIN, size: (o) => [o.w, 310, o.h],
  build: (o) => {
    const g = new THREE.Group(), W = mm(o.w), H = mm(o.h), D = 0.31, T = 0.02, m = finish(o.color), y0 = 0.05, n = Math.max(2, Math.round((H - y0) / 0.35)), s = (H - y0 - T) / n, R = rng(19), L = [], surfaces = []; L.m = dyed();
    for (const k of [-1, 1]) g.add(board(T, H, D, m, k * (W - T) / 2, H / 2, 0)); g.add(board(W - T * 2, H - y0, 0.006, m, 0, y0 + (H - y0) / 2, -D / 2 + 0.006), board(W - T * 2, y0, T, m, 0, y0 / 2, D / 2 - 0.03));
    for (let i = 0; i <= n; i++) g.add(board(W - T * 2, T, D - 0.01, m, 0, y0 + T / 2 + i * s, 0.003));
    for (let i = 0; i < n; i++) { // every third shelf stays free for other things
      const y = y0 + T + i * s, a = -W / 2 + T + 0.006, b = W / 2 - T - 0.006, half = i % 3 === 0; if (!o.books || i % 3 === 1) { surfaces[i] = { pos: [0, y, 0.003], tilt: 0, w: W - T * 2, d: D - 0.02, max: s - T - 0.005 }; continue; }
      row(L, R, a, half ? a + (b - a) * 0.62 : b, y, D / 2 - 0.05, { h: [s * 0.55, s * 0.84], t: [0.014, 0.046], d: 0.19 }); if (half) { let q = y; for (let k = 0; k < 4; k++) { const t = 0.018 + R() * 0.02, x = new THREE.BoxGeometry(0.2 - R() * 0.03, t, 0.15); x.rotateY((R() - 0.5) * 0.2); x.translate(b - 0.115, q + t / 2, 0.02); L.push(part(tint(x, BOOKS[Math.floor(R() * 10)]), L.m)); q += t; } }
    }
    surfaces[n] = { pos: [0, H, 0], tilt: 0, w: W, d: D - 0.01 }; if (L.length) g.add(...L); return { group: pack(g), surfaces };
  },
});
add('side-table', {
  name: 'Side table', note: 'For next to the sofa', cat: 'furniture', on: ['floor'], opt: { h: 500, color: 'oak' }, ranges: { h: [350, 700] }, colors: FIN, size: (o) => [450, 450, o.h],
  build: (o) => { const g = new THREE.Group(), H = mm(o.h), m = finish(o.color), k = std({ color: '#1d1e20', metalness: 0.4 }), t = part(new THREE.CylinderGeometry(0.225, 0.22, 0.02, 64), m, 0, H - 0.01, 0), U = t.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 0.45, U.getY(i) * 0.45); g.add(t); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5, c = Math.cos(a), s = Math.sin(a); g.add(bar([c * 0.13, H - 0.02, s * 0.13], [c * 0.19, 0, s * 0.19], 0.008, k)); } return { group: pack(g), surfaces: [{ pos: [0, H, 0], tilt: 0, w: 0.36, d: 0.36 }] }; },
});

// ---------------------------------------------------------------- for the musician
/** the guitar itself, upright with the strap button in the origin and its back at z = 0; the neck ends at 79 cm */
export const GUITARS = { colors: ['#8fb8b0', '#a8322a', '#e9dfc6', '#1d1e20', '#d79a3c', '#33507a'], colorNames: ['Mint', 'Red', 'Cream', 'Black', 'Amber', 'Blue'] };
export const electric = (color) => {
  const G = new THREE.Group(), body = std({ color, roughness: 0.16 }), maple = std({ color: '#cf9f5f', roughness: 0.35 }), rose = std({ color: '#3a241a', roughness: 0.6 }), cream = std({ color: '#efe8d6', roughness: 0.4 }), blk = std({ color: '#17181a' }), st = std({ color: '#c3c6c8', metalness: 0.9, roughness: 0.25 });
  // the outline of the body, going round from the strap button; +x is the side of the high strings
  const P = [[0, 0], [110, 8], [160, 60], [158, 125], [122, 185], [118, 235], [142, 290], [138, 345], [104, 372], [70, 345], [50, 305], [30, 290], [-30, 290], [-52, 318], [-78, 375], [-112, 402], [-146, 372], [-150, 305], [-124, 245], [-126, 190], [-164, 130], [-168, 62], [-114, 8]].map(([x, y]) => new THREE.Vector2(mm(x), mm(y)));
  const S = new THREE.Shape(new THREE.SplineCurve([...P, P[0]]).getPoints(160)), q = new THREE.ExtrudeGeometry(S, { depth: 0.026, bevelSize: 0.009, bevelThickness: 0.009, bevelOffset: -0.009, bevelSegments: 4, curveSegments: 1 }); G.add(part(q, body, 0, 0, 0.009));
  const K = new THREE.Shape(new THREE.SplineCurve([[-58, 285], [-95, 250], [-84, 190], [-60, 130], [-20, 95], [60, 70], [110, 85], [100, 130], [62, 170], [58, 240], [40, 285], [-58, 285]].map(([x, y]) => new THREE.Vector2(mm(x), mm(y)))).getPoints(80)); G.add(part(new THREE.ExtrudeGeometry(K, { depth: 0.002, bevelEnabled: false }), cream, 0, 0, 0.0441));
  const y0 = 0.262, y1 = 0.79; G.add(board(0.05, y1 - y0, 0.02, maple, 0, (y0 + y1) / 2, 0.042, 0.008), board(0.049, y1 - y0, 0.005, rose, 0, (y0 + y1) / 2, 0.0535)); const scale = 0.648, bridge = y1 - scale;
  for (let i = 1; i <= 21; i++) { const y = bridge + scale / 2 ** (i / 12); if (y > y0) G.add(part(new THREE.BoxGeometry(0.048, 0.0016, 0.0016), st, 0, y, 0.0565)); } for (const i of [3, 5, 7, 9, 12, 15, 17, 19]) { const y = bridge + (scale / 2 ** (i / 12)) * (1 + 0.0297); for (const x of i === 12 ? [-0.012, 0.012] : [0]) G.add(part(new THREE.CylinderGeometry(0.003, 0.003, 0.0004, 14).rotateX(Math.PI / 2), cream, x, y, 0.0562)); }
  const Hd = new THREE.Shape(new THREE.SplineCurve([[-25, 0], [-38, 30], [-46, 130], [-30, 172], [4, 178], [22, 150], [20, 70], [25, 0]].map(([x, y]) => new THREE.Vector2(mm(x), mm(y)))).getPoints(50)); Hd.closePath(); const head = new THREE.Group(); head.position.set(0, y1, 0.04); head.rotation.x = -0.16; G.add(head); head.add(part(new THREE.ExtrudeGeometry(Hd, { depth: 0.012, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 1 }), maple)); G.add(part(new THREE.BoxGeometry(0.046, 0.005, 0.008), cream, 0, y1, 0.0545));
  for (let i = 0; i < 6; i++) { const y = 0.03 + i * 0.023; head.add(part(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 12).rotateX(Math.PI / 2), st, -0.027 - i * 0.0012, y, 0.017), part(new THREE.CapsuleGeometry(0.006, 0.006, 4, 10).rotateZ(Math.PI / 2), st, -0.053 - i * 0.0015, y, 0.006)); }
  for (const [y, t] of [[0.25, 0], [0.205, 0], [0.16, 0.15]]) { const p = board(0.082, 0.018, 0.009, blk, 0, y, 0.0495, 0.004); p.rotation.z = t; G.add(p); } G.add(board(0.08, 0.03, 0.009, st, 0, bridge, 0.049, 0.002)); for (const [x, y] of [[0.078, 0.14], [0.098, 0.105]]) G.add(part(new THREE.CylinderGeometry(0.01, 0.0115, 0.014, 24).rotateX(Math.PI / 2), cream, x, y, 0.052));
  for (let i = 0; i < 6; i++) { const t = (i - 2.5) / 2.5; G.add(bar([t * 0.026, bridge, 0.056], [t * 0.018, y1, 0.0588], 0.0004 + (5 - i) * 0.00006, st)); }
  return G;
};
add('guitar', {
  name: 'Electric guitar', note: 'On a stand', cat: 'furniture', on: ['floor'], opt: { color: '#8fb8b0' }, colors: ['#8fb8b0', '#a8322a', '#e9dfc6', '#1d1e20', '#d79a3c', '#33507a'], colorNames: ['Mint', 'Red', 'Cream', 'Black', 'Amber', 'Blue'], size: () => [360, 400, 1095],
  build: (o) => {
    const g = new THREE.Group(), G = electric(o.color), blk = std({ color: '#17181a' });
    G.position.set(0, 0.13, 0.015); G.rotation.x = -0.14; g.add(G);
    for (const k of [-1, 1]) g.add(bar([0, 0.42, -0.11], [k * 0.15, 0.012, 0.15], 0.008, blk), bar([k * 0.105, 0.135, 0.07], [k * 0.105, 0.115, 0.15], 0.007, blk), bar([k * 0.105, 0.115, 0.15], [k * 0.105, 0.15, 0.155], 0.007, blk), part(new THREE.SphereGeometry(0.012, 14, 10), blk, k * 0.15, 0.012, 0.15));
    g.add(bar([-0.11, 0.135, 0.07], [0.11, 0.135, 0.07], 0.007, blk), bar([0, 0.42, -0.11], [0, 0.012, -0.18], 0.008, blk), part(new THREE.SphereGeometry(0.012, 14, 10), blk, 0, 0.012, -0.18), bar([-0.03, 0.42, -0.075], [0.03, 0.42, -0.075], 0.008, blk), bar([0, 0.42, -0.11], [0, 0.42, -0.07], 0.007, blk)); return { group: pack(g) };
  },
});
add('guitar-amp', {
  name: 'Guitar amp', note: 'Combo with one speaker', cat: 'furniture', on: ['floor'], opt: { color: '#1d1e20' }, colors: ['#1d1e20', '#c9a66b', '#7a2f2a', '#e3dccb', '#35505a'], colorNames: ['Black', 'Tweed', 'Oxblood', 'Cream', 'Petrol'], size: () => [560, 260, 480],
  build: (o) => {
    const g = new THREE.Group(), m = std({ color: o.color, roughness: 0.85 }), blk = std({ color: '#151516', roughness: 0.7 }), net = cloth('#8d8778'), st = std({ color: '#c3c6c8', metalness: 0.85, roughness: 0.3 }), cream = std({ color: '#efe8d6', roughness: 0.4 }), Y = 0.012, W = 0.56, H = 0.45, D = 0.25;
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(part(new THREE.CylinderGeometry(0.016, 0.014, 0.012, 16), blk, x * 0.23, 0.006, z * 0.09));
    g.add(board(W, 0.022, D, m, 0, Y + 0.011, 0, 0.008), board(W, 0.022, D, m, 0, Y + H - 0.011, 0, 0.008), board(0.022, H, D, m, -W / 2 + 0.011, Y + H / 2, 0, 0.008), board(0.022, H, D, m, W / 2 - 0.011, Y + H / 2, 0, 0.008), part(new THREE.BoxGeometry(W - 0.03, H - 0.03, D - 0.05), blk, 0, Y + H / 2, -0.01));
    g.add(part(new THREE.BoxGeometry(W - 0.044, 0.31, 0.006), net, 0, Y + 0.18, D / 2 - 0.02)); for (let i = 0; i < 26; i++) g.add(part(new THREE.BoxGeometry(W - 0.046, 0.0016, 0.002), blk, 0, Y + 0.036 + i * 0.0116, D / 2 - 0.0165));
    for (const [y, h] of [[0.336, 0.004], [0.026, 0.004]]) g.add(part(new THREE.BoxGeometry(W - 0.044, h, 0.004), cream, 0, Y + y, D / 2 - 0.015)); g.add(part(new THREE.BoxGeometry(W - 0.044, 0.084, 0.004), st, 0, Y + 0.384, D / 2 - 0.018));
    for (let i = 0; i < 7; i++) { const k = part(new THREE.CylinderGeometry(0.011, 0.013, 0.018, 24).rotateX(Math.PI / 2), i ? cream : blk, -0.17 + i * 0.05 - (i ? 0 : 0.03), Y + 0.384, D / 2 - 0.007); g.add(k); } g.add(part(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 20).rotateX(Math.PI / 2), std({ color: '#c0281e', emissive: '#a01208', emissiveIntensity: 0.7, roughness: 0.2 }), 0.215, Y + 0.384, D / 2 - 0.011));
    g.add(board(0.19, 0.012, 0.026, blk, 0, Y + H + 0.012, 0, 0.005)); for (const k of [-1, 1]) g.add(board(0.02, 0.014, 0.03, st, k * 0.097, Y + H + 0.006, 0, 0.003)); return { group: pack(g) };
  },
});
add('flight-case', {
  name: 'Flight cases', note: 'Stacked, room on top', cat: 'furniture', on: ['floor'], opt: { n: 2, color: '#232427' }, choices: { n: [1, 2, 3] }, colors: ['#232427', '#8d9092', '#7a2f2a', '#2f4560'], size: (o) => [650, 440, o.n * 300 + 5],
  build: (o) => {
    const g = new THREE.Group(), al = std({ color: '#b9bcbf', metalness: 0.85, roughness: 0.35 }), st = std({ color: '#d3d5d6', metalness: 0.9, roughness: 0.25 }), m = std({ color: o.color, roughness: 0.75 }), blk = std({ color: '#131415', roughness: 0.7 }), W = 0.62, D = 0.42, H = 0.3, E = 0.022;
    for (let i = 0; i < o.n; i++) {
      const c = new THREE.Group(); c.position.set(i % 2 ? 0.008 : 0, i * H, i % 2 ? -0.004 : 0); c.rotation.y = i % 2 ? 0.02 : 0; g.add(c); c.add(part(new THREE.BoxGeometry(W - 0.008, H - 0.008, D - 0.008), m, 0, H / 2, 0));
      for (const a of [-1, 1]) { for (const b of [-1, 1]) { c.add(board(W - 0.03, E, E, al, 0, H / 2 + (a * (H - E)) / 2, (b * (D - E)) / 2, 0.003), board(E, E, D - 0.03, al, (a * (W - E)) / 2, H / 2 + (b * (H - E)) / 2, 0, 0.003), board(E, H - 0.03, E, al, (a * (W - E)) / 2, H / 2, (b * (D - E)) / 2, 0.003)); for (const y of [0.022, H - 0.022]) c.add(part(new THREE.SphereGeometry(0.026, 16, 12), st, a * (W / 2 - 0.022), y, b * (D / 2 - 0.022))); }
        c.add(board(W - 0.01, 0.014, 0.006, al, 0, H * 0.66, (a * (D - 0.004)) / 2, 0.002), board(0.14, 0.09, 0.004, st, (a * W) / 2 - a * 0.002, H * 0.42, 0).rotateY(Math.PI / 2), board(0.1, 0.018, 0.016, blk, a * (W / 2 + 0.002), H * 0.45, 0, 0.006).rotateY(Math.PI / 2), board(0.085, 0.085, 0.005, st, a * 0.18, H * 0.64, D / 2 - 0.001, 0.002), part(new THREE.CylinderGeometry(0.02, 0.02, 0.006, 24).rotateX(Math.PI / 2), al, a * 0.18, H * 0.64, D / 2 + 0.002), board(0.03, 0.007, 0.005, blk, a * 0.18, H * 0.64, D / 2 + 0.005, 0.002)); }
    }
    return { group: pack(g), surfaces: [{ pos: [0, o.n * H, 0], tilt: 0, w: W - 0.03, d: D - 0.03 }] };
  },
});
