// Modelling kit: turns a compact panel description into one merged 3D model.
// All device measurements are in millimetres. A finished model is scaled to metres.
import * as THREE from 'three';
import { KIND, Lights, follow, liveMat, restMat, onTempo, tempoText } from '../scene/clock.js';
import { Shine } from '../scene/spill.js';
import { bytes, Hull, filter, finish, seeThrough, woody } from '../scene/finish.js';

const FONT = '"Archivo Variable", "Helvetica Neue", Arial, sans-serif';
const lin = new Map();
export const rgb = (c, k = 1) => {
  const key = c + k;
  if (!lin.has(key)) { const t = new THREE.Color(c); lin.set(key, [t.r * k, t.g * k, t.b * k]); }
  return lin.get(key);
};
/** n evenly spaced values from a to b */
export const R = (a, b, n) => Array.from({ length: n }, (_, i) => (n === 1 ? a : a + ((b - a) * i) / (n - 1)));

// ---------------------------------------------------------------- geometry
const geoCache = new Map();
export const cached = (key, make) => {
  if (!geoCache.has(key)) {
    let g = make();
    if (g.index) g = g.toNonIndexed();
    geoCache.set(key, { pos: g.attributes.position.array, nor: g.attributes.normal.array });
  }
  return geoCache.get(key);
};

/** Box with chamfered top edge, standing on z=0 */
export const cham = (w, h, t, c = 0.6) => cached(`c${w.toFixed(2)},${h.toFixed(2)},${t},${c}`, () => {
  const a = w / 2, b = h / 2, z = t - c, pos = [];
  const A = [[-a, -b], [a, -b], [a, b], [-a, b]];
  const B = [[-a + c, -b + c], [a - c, -b + c], [a - c, b - c], [-a + c, b - c]];
  const q = (p, r, s, u) => pos.push(...p, ...r, ...s, ...p, ...s, ...u);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    q([...A[i], 0], [...A[j], 0], [...A[j], z], [...A[i], z]);
    q([...A[i], z], [...A[j], z], [...B[j], t], [...B[i], t]);
  }
  q([...B[0], t], [...B[1], t], [...B[2], t], [...B[3], t]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
});

export const lathe = (pts, seg = 20) => {
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  g.rotateX(Math.PI / 2);
  return g;
};
const knobGeo = (d, h, skirt) => cached(`k${d},${h},${skirt}`, () => {
  const r = d / 2;
  return lathe(skirt
    ? [[r, 0], [r, h * 0.18], [r * 0.8, h * 0.3], [r * 0.72, h - 0.8], [r * 0.64, h], [0, h]]
    : [[r, 0], [r * 0.93, h - 0.8], [r * 0.85, h], [0, h]]);
});
/** round body with grip flutes: rings of [radius, height, fluted?] */
export const fluteGeo = (id, rings, n = 14) => cached(`f${id}`, () => {
  const S = n * 3, pos = [], at = (k, i) => { const [r, z, f] = rings[k], a = (i / S) * Math.PI * 2, q = f && i % 3 === 0 ? r * 0.9 : r; return [Math.cos(a) * q, Math.sin(a) * q, z]; };
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < S; i++) pos.push(...at(k, i), ...at(k, i + 1), ...at(k + 1, i + 1), ...at(k, i), ...at(k + 1, i + 1), ...at(k + 1, i));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
/** rocker cap whose top slopes from t0 to t1 */
const wedgeGeo = (w, h, t0, t1) => cached(`w${w},${h},${t0},${t1}`, () => {
  const a = w / 2, b = h / 2, i = 0.5, A = [[-a, -b, 0], [a, -b, 0], [a, b, 0], [-a, b, 0]], B = [[-a + i, -b + i, t0], [a - i, -b + i, t1], [a - i, b - i, t1], [-a + i, b - i, t0]], pos = [], q = (p, r, s, u) => pos.push(...p, ...r, ...s, ...p, ...s, ...u);
  for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; q(A[k], A[j], B[j], B[k]); } q(...B);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
/** knob with eight flat sides */
const gemGeo = (r, h) => cached(`g${r},${h}`, () => {
  const Z = [[r, 0], [r * 0.98, h * 0.5], [r * 0.68, h], [0, h]], pos = [], at = (k, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return [Math.cos(a) * Z[k][0], Math.sin(a) * Z[k][0], Z[k][1]]; };
  for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) { pos.push(...at(k, i), ...at(k, i + 1), ...at(k + 1, i + 1)); if (k < 2) pos.push(...at(k, i), ...at(k + 1, i + 1), ...at(k + 1, i)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
/** pointed end of a play button */
const tipGeo = (d, h, t) => cached(`t${d},${h},${t}`, () => { const s = new THREE.Shape([[0, -h / 2], [d, 0], [0, h / 2]].map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.ExtrudeGeometry(s, { depth: t - 0.2, bevelEnabled: false }); });
const halfGeo = (r) => cached(`v${r}`, () => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0.12, Math.PI - 0.12, false); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }); });
/** button with half-round ends */
const pillGeo = (w, h, t) => cached(`i${w},${h},${t}`, () => { const s = new THREE.Shape(), a = w / 2 - h / 2, q = h / 2; s.absarc(a, 0, q, -Math.PI / 2, Math.PI / 2, false); s.absarc(-a, 0, q, Math.PI / 2, Math.PI * 1.5, false); return new THREE.ExtrudeGeometry(s, { depth: t - 0.5, bevelThickness: 0.5, bevelSize: 0.5, bevelOffset: -0.5, bevelSegments: 2, curveSegments: 10 }); });
/** flat slab with round corners (radius r) and a soft top edge */
export const slabGeo = (w, h, t, r, b = 0.5) => cached(`o${w.toFixed(2)},${h.toFixed(2)},${t},${r},${b}`, () => {
  const s = new THREE.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y) - 0.001; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return new THREE.ExtrudeGeometry(s, { depth: t - b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 5 });
});
/** block that narrows from w x h at the bottom to w1 x h1 at the top */
export const taperGeo = (w, h, w1, h1, t) => cached(`u${w},${h},${w1},${h1},${t}`, () => {
  const Q = (a, b, z) => [[-a / 2, -b / 2, z], [a / 2, -b / 2, z], [a / 2, b / 2, z], [-a / 2, b / 2, z]], A = Q(w, h, 0), B = Q(w1, h1, t), pos = [], q = (p, r, s, u) => pos.push(...p, ...r, ...s, ...p, ...s, ...u);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q(A[i], A[j], B[j], B[i]); } q(...B);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
export const discGeo = (r, h) => cached(`d${r},${h}`, () => lathe([[r, 0], [r, h], [0, h]], 18));
export const ringGeo = (r, ri, h) => cached(`r${r},${ri},${h}`, () => lathe([[r, 0], [r, h], [ri, h], [ri, 0.05]], 14));

/** Collects many small parts into a single vertex-coloured mesh */
class Bucket {
  /** coat: what its parts are made of, see finish.js */
  constructor(coat = 'case') { this.coat = coat; this.p = []; this.n = []; this.c = []; this.f = []; this.len = 0; }
  add(geo, m, color, coat = this.coat) {
    const e = m.elements, { pos, nor } = geo, L = pos.length;
    const p = new Float32Array(L), n = new Float32Array(L), c = new Float32Array(L);
    for (let i = 0; i < L; i += 3) {
      const x = pos[i], y = pos[i + 1], z = pos[i + 2], a = nor[i], b = nor[i + 1], d = nor[i + 2];
      p[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
      p[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      p[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      n[i] = e[0] * a + e[4] * b + e[8] * d;
      n[i + 1] = e[1] * a + e[5] * b + e[9] * d;
      n[i + 2] = e[2] * a + e[6] * b + e[10] * d;
      c[i] = color[0]; c[i + 1] = color[1]; c[i + 2] = color[2];
    }
    this.p.push(p); this.n.push(n); this.c.push(c); this.f.push([coat, L / 3]); this.len += L;
  }
  geometry() {
    const join = (list) => { const out = new Float32Array(this.len); let o = 0; for (const a of list) { out.set(a, o); o += a.length; } return out; };
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(join(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(join(this.n), 3));
    g.setAttribute('color', new THREE.BufferAttribute(join(this.c), 3));
    const fin = new Uint8Array((this.len / 3) * 4); let o = 0; for (const [coat, n] of this.f) { const b = bytes(coat); for (let i = 0; i < n; i++, o += 4) fin.set(b, o); } g.setAttribute('fin', new THREE.BufferAttribute(fin, 4, true));
    return g;
  }
}

// ---------------------------------------------------------------- shared materials
const partMat = finish(new THREE.MeshStandardMaterial({ vertexColors: true }), { parts: true }), clearMat = seeThrough({ vertexColors: true }, { parts: true }), tintMat = filter();
const glowMat = follow(new THREE.MeshBasicMaterial({ vertexColors: true }), 0.1);

// ---------------------------------------------------------------- knob styles
const KNOBS = {
  blk: { d: 13, h: 15, c: '#1a1b1d', line: '#f2f2f2', skirt: 1, ticks: 1 },
  sm: { d: 8, h: 11, c: '#1a1b1d', line: '#f2f2f2', ticks: 1 },
  slv: { d: 13, h: 14, c: '#17181a', cap: '#c8cbce', line: '#17181a', skirt: 1, ticks: 1 },
  wht: { d: 11, h: 13, c: '#e9e8e3', line: '#222', ticks: 0 },
  gry: { d: 11, h: 13, c: '#8b9094', line: '#fff', ticks: 0 },
  dk: { d: 13, h: 15, c: '#35383b', line: '#cfd2d4', ticks: 0 },
  wtop: { d: 13, h: 14, c: '#17181a', cap: '#ecebe6', line: '#17181a', skirt: 1, ticks: 1 },
  pot: { d: 7, h: 11, c: '#1c1d1f', line: '#e8e8e8', ticks: 0 },
  potg: { d: 7, h: 12, c: '#8b8783', ticks: 0, shape: 'clear' }, // smoky see-through Volca knobs
  lit: { d: 7, h: 12, c: '#94827b', ticks: 0, shape: 'clear' },
  semi: { d: 14, h: 17, c: '#1a1b1d', ticks: 1, shape: 'flute' }, // Crave, Edge, Grind
};
Object.assign(KNOBS, { // replicas: fluted with a brushed cap, selector with a bar grip, and the black MS style pair
  moog: { d: 12, h: 14, c: '#1b1c1f', ticks: 0, shape: 'moog' }, sel: { d: 14, h: 13, c: '#191a1d', ticks: 0, shape: 'sel' },
  ms: { d: 12, h: 13, c: '#1c1d1f', ticks: 0, shape: 'bar' }, msb: { d: 15, h: 14, c: '#1c1d1f', ticks: 0, shape: 'flute' }, pro: { d: 13.4, h: 15, c: '#26282b', ticks: 0, shape: 'flute' },
  enc: { d: 15, h: 14, c: '#1d2126', ticks: 0, shape: 'enc' }, encl: { d: 15, h: 15, c: '#191a1c', ticks: 0, shape: 'enc', mark: 1 },
  pin: { d: 6.6, h: 8, c: '#1d1f22', ticks: 0, shape: 'pin' }, pinb: { d: 14.5, h: 10, c: '#1b1c1f', ticks: 0, shape: 'pin' }, // Behringer Minis: fine ribs, line near the edge
  skirt: { d: 17.5, h: 10.5, c: '#1f2124', ticks: 0, shape: 'skirt' },
  vol: { d: 7.3, h: 11, c: '#8d8b80', top: '#a5a397', ticks: 0, shape: 'clear' }, volb: { d: 7.3, h: 11, c: '#17181a', ticks: 0, shape: 'pin' }, cut: { d: 12.4, h: 16, c: '#1b1c1f', ticks: 0, shape: 'cut' }, tall: { d: 17.5, h: 16.5, c: '#17181a', ticks: 0, shape: 'pin', line: 0, mark: 1 }, // Korg volca
  gem: { d: 12.6, h: 14, c: '#141517', ticks: 0, shape: 'gem' }, // Arturia Freaks: eight facets
  tap: { d: 13.6, h: 15, c: '#1b1b1d', ticks: 0, shape: 'tap' }, // Behringer desktops: smooth, slightly tapered
  xen: { d: 10.5, h: 13.5, c: '#7f8a93', top: '#eceeee', ticks: 0, shape: 'xen' }, // mixers: grey, nine flutes and a coloured top
  lobe: { d: 14, h: 15, c: '#121315', ticks: 0, shape: 'lobe' }, disc: { d: 16.5, h: 15, c: '#1d1e20', cap: '#efc94c', ticks: 0, shape: 'disc' },
});
/** how the knobs feel */
const SKIN = { enc: 'rubber', flare: 'rubber', lobe: 'gloss', gem: 'gloss', xen: 'soft', tap: 'rubber' };
const knobStyle = (s) => {
  if (typeof s === 'object') return { ...KNOBS.blk, ...s };
  const [name, d, c] = s.split(':');
  const k = { ...KNOBS[name] };
  if (d) { k.h *= Math.min(1.25, Math.max(0.8, +d / k.d)); k.d = +d; }
  if (c) k.c = c;
  return k;
};

// ---------------------------------------------------------------- lights
export const quadGeo = (r) => cached(`q${r.toFixed(2)}`, () => new THREE.PlaneGeometry(r * 2, r * 2));
const lum = (c) => { const [r, g, b] = rgb(c); return 0.21 * r + 0.72 * g + 0.07 * b; };
/** Collects the lights of a device: shape + colour + what it does on the clock (see clock.js) */
class Lamps {
  constructor() { this.list = []; }
  /** m: { k: kind, a, b, c: glow while running, rest: glow while stopped } */
  add(geo, mat, color, type, m, r = 1) { this.list.push({ geo, mat, color, type, m, r }); }
  /** what they do to their surroundings. An LED is far brighter than a screen can show, so it counts for more than its size. */
  shine(screens) {
    const S = new Shine(), mm2 = 1e-6, size = (g) => { let a = 0, b = 0; for (let i = 0; i < g.pos.length; i += 3) { a = Math.max(a, Math.abs(g.pos[i])); b = Math.max(b, Math.abs(g.pos[i + 1])); } return a * b * 4; };
    for (const { geo, mat: { elements: e }, color, type, m, r } of this.list) S.add([e[12], e[13], e[14]], [e[8], e[9], e[10]], color, (type === 2 ? Math.min(3, r) ** 1.2 * 260 : Math.min(500, size(geo)) * (type ? 0.9 : 9)) * mm2, m);
    for (const { m: { elements: e }, c, k } of screens) S.add([e[12], e[13], e[14]], [e[8], e[9], e[10]], c, k * mm2, { rest: 1 });
    return S;
  }
  geometry() {
    // a device with lights but no pattern of its own: let the first one tick along
    if (!this.list.some((l) => l.m.k)) { const f = this.list.find((l) => l.m.auto && l.m.rest >= 0.3); if (f) Object.assign(f.m, { k: KIND.beat, a: 0, b: 4, c: 0.12 }); }
    const n = this.list.reduce((s, l) => s + l.geo.pos.length / 3, 0), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), aL = new Float32Array(n * 4), aU = new Float32Array(n * 4); let i = 0;
    for (const { geo: { pos: q }, mat, color, type, m, r } of this.list) { const e = mat.elements; for (let k = 0; k < q.length; k += 3, i++) { const x = q[k], y = q[k + 1], z = q[k + 2]; for (let j = 0; j < 3; j++) { pos[i * 3 + j] = e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j]; col[i * 3 + j] = color[j]; } aL.set([m.k || 0, m.a || 0, m.b || 1, m.rest ?? 0], i * 4); aU.set([x / r, y / r, type, m.c || 0], i * 4); } }
    const g = new THREE.BufferGeometry(); for (const [name, a, s] of [['position', pos, 3], ['color', col, 3], ['aL', aL, 4], ['aU', aU, 4]]) g.setAttribute(name, new THREE.BufferAttribute(a, s)); return g;
  }
}
/** patterns for the panel descriptions; all of them are locked to the one clock */
export const chase = (n, { div = 1, prog = [], base = 0 } = {}) => (i, rest) => ({ k: KIND.chase, a: (i % n) + 256 * div, b: n, c: prog === 1 || prog.includes(i % n) ? 0.4 : base, rest });
export const beat = (a = 0, b = 4, c = 0) => (i, rest) => ({ k: KIND.beat, a, b, c, rest: rest || 0 });
export const lfo = (b = 16, a = 0) => (i, rest) => ({ k: KIND.lfo, a, b, rest });
export const meter = (level, ch = 0) => (i, rest) => ({ k: KIND.meter, a: level, c: ch + i * 7, rest });
export const steady = (i, rest) => ({ k: 0, rest });
const auto = (i, rest) => ({ k: 0, rest, auto: 1 });

// ---------------------------------------------------------------- panel
const arr = (v) => (Array.isArray(v) ? v : [v]);
const names = (s) => (Array.isArray(s) ? s : s ? s.split(s.includes('|') ? '|' : ' ') : []);

/** Drawing surface of a device. Positions are percentages of the panel, sizes are millimetres. */
export class Panel {
  constructor(w, l, ppm, m, buckets) {
    Object.assign(this, { w, l, ppm, m, ...buckets, ink: '#e9e9e6', seed: 7, tops: [], parts: [] }); // parts: what sits under the panel, [kind, x, y, size]
    const mk = (s) => { const c = document.createElement('canvas'); c.width = Math.max(4, Math.round(w * ppm * s)); c.height = Math.max(4, Math.round(l * ppm * s)); const g = c.getContext('2d'); g.scale((ppm * s), (ppm * s)); return [c, g]; };
    [this.canvas, this.g] = mk(1);
    [this.ecanvas, this.e] = mk(0.5);
    this.e.fillStyle = '#000'; this.e.fillRect(0, 0, w, l);
  }
  X(u) { return (u * this.w) / 100; }
  Y(v) { return (v * this.l) / 100; }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  at(x, y, rot = 0) { const t = new THREE.Matrix4().makeRotationZ(rot); t.setPosition(x, -y, 0); return new THREE.Matrix4().multiplyMatrices(this.m, t); }

  lift(z) { return new THREE.Matrix4().makeTranslation(0, 0, z); }
  bg(c) { this.paint = c; if (this.bare) return this; this.g.fillStyle = c; this.g.fillRect(0, 0, this.w, this.l); return this; }
  path(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }
  box(u0, v0, u1, v1, { f, s, lw = 0.35, r = 0 } = {}) {
    const g = this.g; this.path(g, this.X(u0), this.Y(v0), this.X(u1 - u0), this.Y(v1 - v0), r);
    if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } return this;
  }
  poly(pts, f) { const g = this.g; g.beginPath(); pts.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](this.X(u), this.Y(v))); g.closePath(); g.fillStyle = f; g.fill(); return this; }
  line(pts, c = this.ink, lw = 0.35) { const g = this.g; g.beginPath(); pts.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](this.X(u), this.Y(v))); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); return this; }
  ring(u, v, r, c = this.ink, lw = 0.4) { const g = this.g; g.beginPath(); g.arc(this.X(u), this.Y(v), r, 0, 7); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); return this; }
  dot(u, v, r, c) { const g = this.g; g.beginPath(); g.arc(this.X(u), this.Y(v), r, 0, 7); g.fillStyle = c; g.fill(); return this; }
  txt(s, u, v, size = 2.2, { c = this.ink, a = 'center', w = 600, st = 'semi-condensed', it = '', o = 0 } = {}, g = this.g) {
    size *= this.ts || 1; g.font = `${it} ${w} ${st} ${size}px ${FONT}`;
    g.textAlign = a; g.textBaseline = 'middle'; if (o) { g.strokeStyle = c; g.lineWidth = o; g.strokeText(s, this.X(u), this.Y(v)); return this; } g.fillStyle = c; g.fillText(s, this.X(u), this.Y(v)); return this;
  }
  labels(us, v, l, size = 1.9, o) { const n = names(l); arr(us).forEach((u, i) => n[i] && this.txt(n[i], u, v, size, o)); return this; }
  shade(x, y, r) { const g = this.g, k = g.createRadialGradient(x, y + 0.6, r * 0.5, x, y + 0.6, r); k.addColorStop(0, 'rgba(0,0,0,.55)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2 + 1); }
  halo(x, y, r, c) { const g = this.e, k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, c); k.addColorStop(0.35, c); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); }

  /** LEDs; a row of four or more runs along with the clock unless m says otherwise */
  led(us, v, c = '#ff3b2e', on = true, r = 1.1, m, z = 0.2) {
    const L = arr(us), f = m || (L.length > 3 && !on ? chase(L.length, { div: L.length < 8 ? 4 : 1 }) : steady);
    L.forEach((u, i) => { const x = this.X(u), y = this.Y(v), k = f(i, on ? 1 : 0); this.g.globalAlpha = 1; this.dot(u, v, r, lum(c) > 0.35 ? '#4d4433' : '#4a1a17'); this.parts.push(['led', x, y, r]); if (on || k.k) this.lamp(x, y, z, r, c, k); }); return this;
  }
  lamp(x, y, z, r, c, m) { this.lamps.add(quadGeo(r * 4.2), this.at(x, y).multiply(new THREE.Matrix4().makeTranslation(0, 0, z)), rgb(c), 2, m, r); }
  /** knobs */
  k(us, v, style = 'blk', lab, { below = 0, size = 1.9, c, ring, nums, numSize = 1.3, m, mc = '#ff5040' } = {}) {
    const s = knobStyle(style), n = names(lab), g = this.g;
    arr(us).forEach((u, i) => {
      const x = this.X(u), y = this.Y(v), r = s.d / 2, ang = s.turn !== undefined ? (s.turn * Math.PI) / 180 : (this.rnd() * 230 - 115) * (Math.PI / 180), scale = nums && names(nums);
      if (scale) this.scale(x, y, r, scale, numSize);
      if (s.ticks) { g.strokeStyle = this.ink; g.lineWidth = 0.28; g.beginPath(); for (let t = 0; t < 11; t++) { const a = (-225 + t * 27) * (Math.PI / 180); g.moveTo(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1)); g.lineTo(x + Math.cos(a) * (r + 2.3), y + Math.sin(a) * (r + 2.3)); } g.stroke(); }
      this.parts.push(['pot', x, y, r]); this.shade(x, y, r * 1.35);
      if (ring) { g.beginPath(); g.arc(x, y, r + 0.9, 0, 7); g.strokeStyle = arr(ring)[i % arr(ring).length]; g.lineWidth = 1.1; g.stroke(); }
      const col = arr(s.c)[i % arr(s.c).length];
      const top = this.at(x, y, -ang);
      if (!s.shape) (s.glow ? this.glow : this.solid).add(knobGeo(s.d, s.h, s.skirt), top, rgb(col, s.glow || 1), 'satin');
      if (m) { const k = m(i, 0); this.lamps.add(discGeo(r * 0.74, 0.3), this.at(x, y).multiply(new THREE.Matrix4().makeTranslation(0, 0, s.h)), rgb(mc), 0, k); this.lamps.add(quadGeo(r * 2.4), this.at(x, y).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.2)), rgb(mc), 1, k, r * 2.4); }
      if (s.shape) { this.body(s, top, col); if (n[i]) this.txt(n[i], u, v + ((below ? 1 : -1) * (r + (scale ? 3.4 + numSize : s.ticks ? 4.1 : 2.4)) * 100) / this.l, size, { c }); return; }
      if (s.glow) this.halo(x, y, r * 2.6, col);
      if (s.cap) { const m = this.at(x, y, -ang); m.multiply(new THREE.Matrix4().makeTranslation(0, 0, s.h)); this.metal.add(discGeo(r * 0.6, 0.5), m, rgb(s.cap), 'brushed'); }
      if (s.line) { const m = top.clone().multiply(new THREE.Matrix4().makeTranslation(0, r * 0.38, s.h + (s.cap ? 0.45 : -0.05))); this.solid.add(cham(Math.max(0.7, s.d * 0.08), r * 0.62, 0.25, 0.05), m, rgb(s.line)); }
      if (n[i]) this.txt(n[i], u, v + ((below ? 1 : -1) * (r + (s.ticks ? 4.1 : 2.6)) * 100) / this.l, size, { c });
    });
    return this;
  }
  /** printed scale around a knob; an empty entry becomes a tick */
  scale(x, y, r, list, size) {
    const g = this.g, n = list.length; size *= this.ts || 1; g.strokeStyle = this.ink; g.lineWidth = 0.28; g.fillStyle = this.ink; g.font = `700 semi-condensed ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    list.forEach((t, i) => { const a = ((-150 + (300 * i) / Math.max(1, n - 1)) * Math.PI) / 180, s = Math.sin(a), c = -Math.cos(a); g.beginPath(); g.moveTo(x + s * (r + 0.6), y + c * (r + 0.6)); g.lineTo(x + s * (r + 1.5), y + c * (r + 1.5)); g.stroke(); if (t) g.fillText(t, x + s * (r + 1.5 + size * 1.1), y + c * (r + 1.5 + size * 1.1)); });
  }
  /** knob bodies of the replicas, pointing along m's +y */
  body(s, m, col) {
    const r = s.d / 2, h = s.h, C = rgb(col), W = rgb(s.ink || '#f4f4f1'), F = SKIN[s.shape] || 'satin', put = (g, q, c, f = F) => this.solid.add(g, q, c, f), cap = (g, q, c) => this.metal.add(g, q, c, 'brushed'), up = (x, y, z) => m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)), side = (y, z0, len, w = 0.75) => put(cham(w, 0.7, len, 0.1), up(0, y, z0), W);
    if (s.shape === 'moog') {
      put(fluteGeo(`m${s.d}`, [[r, 0], [r, h * 0.22], [r * 0.84, h * 0.3, 1], [r * 0.76, h * 0.94, 1], [r * 0.66, h]]), m, C);
      cap(discGeo(r * 0.67, 0.5), up(0, 0, h - 0.1), rgb('#d9dcde')); put(cham(0.6, r * 0.3, 0.2, 0.05), up(0, r * 0.5, h + 0.4), rgb('#17181a')); side(r * 0.8, h * 0.3, h * 0.62); put(cham(0.75, r * 0.18, h * 0.24, 0.1), up(0, r * 0.94, 0), W);
    } else if (s.shape === 'mother') { // Moog semi-modulars: wide skirt, eight flutes, brushed cap and two white dots
      put(fluteGeo(`o${s.d}`, [[r, 0], [r * 0.99, h * 0.1], [r * 0.84, h * 0.2, 1], [r * 0.77, h * 0.93, 1], [r * 0.64, h], [0, h]], 8), m, C); cap(discGeo(r * 0.62, 0.5), up(0, 0, h - 0.1), rgb('#d9dcde'));
      put(discGeo(0.55, 0.3), up(0, r * 0.92, h * 0.13), W); put(discGeo(0.55, 0.3), up(0, r * 0.7, h * 0.955), W);
    } else if (s.shape === 'clear') {
      put(discGeo(r * 1.15, 1), m, rgb('#0c0c0d')); put(discGeo(r * 0.36, h * 0.72), m, rgb('#8f8c84')); // the shaft inside
      this.clear.add(fluteGeo(`c${s.d}`, [[r * 0.94, 0.6], [r * 0.94, h * 0.3, 1], [r * 0.86, h * 0.92, 1], [r * 0.7, h]], 9), m, C, 'smoke');
      this.clear.add(discGeo(r * 0.72, 0.4), up(0, 0, h - 0.3), rgb(s.top || '#cfc9c2'), 'smoke'); put(cham(0.7, r * 0.7, 0.25, 0.05), up(0, r * 0.32, h + 0.05), rgb('#3a3836')); side(r * 0.88, h * 0.35, h * 0.55, 0.6);
    } else if (s.shape === 'flute') {
      put(fluteGeo(`b${s.d}`, [[r, 0], [r, h * 0.16], [r * 0.9, h * 0.2, 1], [r * 0.82, h * 0.93, 1], [r * 0.74, h], [0, h]], 16), m, C);
      put(cham(0.85, r * 0.72, 0.25, 0.05), up(0, r * 0.4, h - 0.02), W); side(r * 0.83, h * 0.2, h * 0.76);
    } else if (s.shape === 'enc') { // rubber encoder: wide skirt, seven soft sides
      put(fluteGeo(`e${s.d}`, [[r, 0], [r, h * 0.1], [r * 0.84, h * 0.2, 1], [r * 0.74, h * 0.92, 1], [r * 0.66, h], [0, h]], 7), m, C);
      if (s.mark) { put(cham(0.9, r * 0.6, 0.25, 0.05), up(0, r * 0.36, h - 0.02), W); side(r * 0.76, h * 0.2, h * 0.76, 0.8); }
    } else if (s.shape === 'pin') { // fine ribs all round, short line at the edge; lit ones glow by themselves
      const B = s.glow ? this.glow : this.solid, small = r < 5; B.add(fluteGeo(`p${s.d}`, [[r, 0], [r, h * 0.12, 1], [r * 0.94, h * 0.9, 1], [r * 0.86, h], [0, h]], small ? 16 : 26), m, C);
      if (s.top) B.add(discGeo(r * 0.72, 0.15), up(0, 0, h - 0.02), rgb(s.top)); if (s.cap) cap(discGeo(r * 0.84, 0.4), up(0, 0, h - 0.05), rgb(s.cap));
      if (s.mark) side(r * 0.95, h * 0.06, h * 0.86, 1.1);
      if (s.line !== 0) { put(cham(small ? 0.9 : 1.1, r * (small ? 0.5 : 0.62), 0.25, 0.05), up(0, r * (small ? 0.56 : 0.5), h + 0.02), W); if (small) side(r * 0.93, h * 0.35, h * 0.62, 0.9); }
    } else if (s.shape === 'cut') { // skirt, ribbed barrel and a top that is cut away on the side of the pointer
      put(fluteGeo(`q${s.d},${h}`, [[r, 0], [r, h * 0.16], [r * 0.95, h * 0.2], [r * 0.88, h * 0.24, 1], [r * 0.84, h * 0.93, 1], [r * 0.8, h], [0, h]], 18), m, C);
      put(halfGeo(r * 0.79), up(0, 0, h), rgb(s.face || '#4a4c50')); side(r * 0.87, h * 0.22, h * 0.7, 0.55);
    } else if (s.shape === 'skirt') { // wide flat skirt with a pointer, slim fluted grip
      put(discGeo(r, 1.6), m, C); put(fluteGeo(`j${s.d}`, [[r * 0.66, 1.6], [r * 0.62, h * 0.35, 1], [r * 0.56, h * 0.92, 1], [r * 0.48, h], [0, h]], 12), m, rgb('#17181a'));
      if (s.line !== 0) put(tipGeo(1.9, 2.2, 0.35), up(0, r * 0.72, 1.55).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)), W);
    } else if (s.shape === 'crown') { // metal ring of wide teeth around a smoked cap (Kaoss Pads)
      this.metal.add(fluteGeo(`w${s.d}`, [[r, 0], [r, h * 0.5, 1], [r * 0.95, h * 0.78, 1], [r * 0.62, h, 1], [0, h]], 14), m, C); put(discGeo(r * 0.6, 0.35), up(0, 0, h - 0.1), rgb(s.cap)); put(cham(0.8, r * 0.52, 0.25, 0.05), up(0, r * 0.3, h + 0.2), W);
    } else if (s.shape === 'flare') { // rubber knob that widens into a round foot (Circuit)
      put(cached(`z${s.d},${h}`, () => lathe([[r, 0], [r * 0.97, h * 0.13], [r * 0.8, h * 0.27], [r * 0.7, h * 0.44], [r * 0.64, h - 0.7], [r * 0.58, h], [0, h]], 28)), m, C); if (s.cap) cap(discGeo(r * 0.56, 0.35), up(0, 0, h - 0.05), rgb(s.cap)); if (s.mark) put(cham(0.95, r * 0.34, 0.25, 0.05), up(0, r * 0.38, h - 0.05), W);
    } else if (s.shape === 'lobe') { // glossy, eight soft lobes, broad brushed top
      put(fluteGeo(`l${s.d}`, [[r, 0], [r, h * 0.2, 1], [r * 0.93, h * 0.34, 1], [r * 0.86, h * 0.9, 1], [r * 0.74, h], [0, h]], 8), m, C);
      cap(discGeo(r * 0.68, 0.5), up(0, 0, h - 0.1), rgb(s.cap || '#d9dcde')); put(discGeo(0.55, 0.3), up(0, r * 0.92, h * 0.3), W);
    } else if (s.shape === 'disc') { // black skirt with a flat coloured top
      put(fluteGeo(`y${s.d}`, [[r, 0], [r, h * 0.16], [r * 0.88, h * 0.26, 1], [r * 0.8, h * 0.95, 1], [r * 0.76, h], [0, h]], 12), m, C);
      put(discGeo(r * 0.73, 0.35), up(0, 0, h - 0.05), rgb(s.cap)); put(cham(0.8, r * 0.5, 0.2, 0.05), up(0, r * 0.52, h + 0.25), rgb('#151515'));
    } else if (s.shape === 'gem') { // eight sides that lean in towards a flat top
      put(gemGeo(r, h), m, C); if (s.line) { const L = rgb(s.line); put(cham(0.85, r * 0.42, 0.3, 0.05), up(0, r * 0.52, h - 0.1), L); put(cham(0.85, 0.9, h * 0.45, 0.1), up(0, r * 0.9, h * 0.12), L); const e = up(0, r * 0.8, h * 0.76).multiply(new THREE.Matrix4().makeRotationX(-0.98)); put(cham(0.85, r * 0.62, 0.3, 0.05), e, L); }
    } else if (s.shape === 'tap') { // smooth cylinder, one white line over the edge and all the way down
      const w = r < 5 ? 0.8 : 1.15, k = r * 0.1; put(cached(`a${r},${h}`, () => lathe([[r, 0], [r - k * 0.94, h - 0.8], [r - k - 0.55, h], [0, h]], 32)), m, C);
      if (s.line === 0) return; put(cham(w, r * 0.46, 0.3, 0.05), up(0, r * 0.66, h - 0.08), W); put(cham(w, 0.7, h - 0.5, 0.08), up(0, r - 0.17, 0.3).multiply(new THREE.Matrix4().makeRotationX(Math.atan(k / h))), W);
    } else if (s.shape === 'xen') {
      put(fluteGeo(`x${s.d},${h}`, [[r, 0], [r * 0.97, h * 0.1, 1], [r * 0.84, h * 0.92, 1], [r * 0.76, h]], 9), m, C); put(discGeo(r * 0.77, 0.35), up(0, 0, h - 0.1), rgb(s.top));
      const L = rgb(s.line || '#dfe3e5'); put(cham(r < 6 ? 0.9 : 1.2, r * 0.74, 0.3, 0.05), up(0, r * 0.4, h + 0.2), L); put(cham(r < 6 ? 0.9 : 1.2, 0.8, h * 0.8, 0.1), up(0, r * 0.86, h * 0.1), L);
    } else if (s.shape === 'bar') { // round skirt, slim grip, line over the top and down the front
      put(fluteGeo(`k${s.d}`, [[r * 0.86, 0], [r * 0.84, h * 0.3], [r * 0.6, h * 0.36], [r * 0.54, h * 0.94], [r * 0.48, h], [0, h]], 10), m, C);
      put(cham(r * 0.62, r * 1.62, h, 0.7), m, C); put(cham(0.85, r * 0.8, 0.25, 0.05), up(0, r * 0.4, h - 0.02), W); side(r * 0.8, h * 0.05, h * 0.92, 0.85);
    } else { // selector
      put(fluteGeo(`s${s.d}`, [[r, 0], [r, h * 0.34], [r * 0.8, h * 0.44], [r * 0.5, h * 0.5]], 12), m, C);
      put(cham(r * 0.78, r * 1.86, h * 0.92, 0.9), m, C); cap(discGeo(r * 0.36, 0.5), up(0, 0, h * 0.92), rgb('#d9dcde')); side(r * 0.93, h * 0.1, h * 0.8); put(cham(0.75, r * 0.5, 0.25, 0.05), up(0, r * 0.65, h * 0.92 - 0.02), W);
    }
  }
  /** slanted rocker switches */
  rk(us, v, w, h, c, { vert = 0 } = {}) {
    for (const u of arr(us)) { const x = this.X(u), y = this.Y(v); this.path(this.g, x - w / 2 - 0.7, y - h / 2 - 0.7, w + 1.4, h + 1.4, 0.7); this.g.fillStyle = '#060607'; this.g.fill(); const on = this.rnd() > 0.45; this.solid.add(vert ? wedgeGeo(h, w, on ? 2 : 4.4, on ? 4.4 : 2) : wedgeGeo(w, h, on ? 4.4 : 2, on ? 2 : 4.4), this.at(x, y, vert ? Math.PI / 2 : 0), rgb(c)); }
    return this;
  }
  /** the square "D" emblem */
  emblem(u, v, c = '#d3d6db') { const x = this.X(u), y = this.Y(v), g = this.g; g.strokeStyle = c; g.lineJoin = 'miter'; for (const [w, h, r, lw] of [[16.5, 14.5, 4.4, 2.5], [7, 5, 1.2, 1.9]]) { g.lineWidth = lw; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, [0, r, r, 0]); g.stroke(); } return this; }
  /** small two-way slide switches */
  slide(us, v, { w = 3.4, h = 8, c = '#2b2d30', rnd } = {}) { for (const u of arr(us)) { const x = this.X(u), y = this.Y(v), up = rnd && this.rnd() > 0.5 ? -1 : 1, H = h * 0.43; this.path(this.g, x - w / 2, y - h / 2, w, h, 0.5); this.g.fillStyle = '#050506'; this.g.fill(); this.solid.add(cham(w * 0.78, H, 4.5, 0.4), this.at(x, y - h * 0.21 * up), rgb(c)); if (rnd) for (const d of [-0.28, 0, 0.28]) this.solid.add(cham(w * 0.78, 0.5, 0.5, 0.05), this.at(x, y - h * 0.21 * up + H * d).multiply(new THREE.Matrix4().makeTranslation(0, 0, 4.4)), rgb('#6a6d71')); } return this; }
  /** red seven-segment digits that light up, each about w x h mm */
  seg7(u, v, text, w, h, gap, c = '#ff2f35', tempo, ghost) {
    if (tempo) { // shows the tempo of the desk on a background of that colour
      const box = [this.X(u) - 2, this.Y(v) - 2, gap * 2 + w + 4, h + 4], put = () => { this.g.fillStyle = tempo; this.g.fillRect(...box); this.e.fillStyle = '#000'; this.e.fillRect(...box); this.seg7(u, v, String(parseInt(tempoText(), 10)).padStart(3), w, h, gap, c, 0, ghost); };
      this.screens.push(put); put(); return this;
    }
    const S = { h: 'cefg', K: 'bcefg', O: 'abcdef', G: 'acdef', i: 'c', A: 'abcefg', '-': 'g', 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', E: 'adefg', t: 'defg', P: 'abefg', S: 'afgcd', n: 'ceg', o: 'cdeg', C: 'adef', L: 'def', I: 'bc', U: 'bcdef', d: 'bcdeg', r: 'eg', F: 'aefg', H: 'bcefg', c: 'deg', M: 'abcef', V: 'bcdef' }, L = { a: [0, 0, 1, 0], b: [1, 0, 1, 1], c: [1, 1, 1, 2], d: [0, 2, 1, 2], e: [0, 1, 0, 2], f: [0, 0, 0, 1], g: [0, 1, 1, 1] };
    if (ghost) { const e = this.e; this.e = this.g; this.seg7(u, v, '8'.repeat([...text].filter((q) => q !== '.').length), w, h, gap, ghost); this.e = e; }
    let n = -1; [...text].forEach((ch) => { if (ch === '.') { for (const g of [this.g, this.e]) { g.beginPath(); g.arc(this.X(u) + n * gap + w * 1.25, this.Y(v) + h, Math.min(0.7, w * 0.14), 0, 7); g.fillStyle = c; g.fill(); } return; } const i = ++n; for (const k of S[ch] || '') { const [a, b, d, e] = L[k], p = (x, y) => [this.X(u) + i * gap + x * w - y * h * 0.05, this.Y(v) + (y * h) / 2], [x0, y0] = p(a, b), [x1, y1] = p(d, e), D = Math.hypot(x1 - x0, y1 - y0), q = Math.min(0.95, D * 0.17) / D; for (const g of [this.g, this.e]) { g.beginPath(); g.moveTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); g.lineTo(x1 - (x1 - x0) * q, y1 - (y1 - y0) * q); g.strokeStyle = c; g.lineWidth = Math.min(1.25, w * 0.223); g.stroke(); } } }); return this;
  }
  /** push buttons; lit buttons glow in the dark */
  b(us, v, w = 9, h = 6, { c = '#26282b', lit = 0, lab, t = 2.6, size = 1.8, lc, below = 0, frame, m, hz = 0.2 } = {}) {
    const n = names(lab), N = arr(us).length, any = arr(lit).some((q) => q > 0), f = m || (N === 16 || (N === 8 && any) ? chase(N, { prog: any ? 1 : [] }) : auto);
    arr(us).forEach((u, i) => {
      const x = this.X(u), y = this.Y(v), col = arr(c)[i % arr(c).length], on = arr(lit)[i % arr(lit).length];
      this.path(this.g, x - w / 2 - 0.6, y - h / 2 - 0.6, w + 1.2, h + 1.2, 0.8); this.g.fillStyle = frame || 'rgba(0,0,0,.6)'; this.g.fill();
      const q = f(i, on); if (q.k === KIND.chase && !m && !on) q.c = 0;
      this.solid.add(cham(w, h, t, 0.5), this.at(x, y), rgb(col, on && lum(col) < 0.6 ? 0.45 : 1), 'soft');
      if (on || q.k) { const lc2 = lum(col) < 0.06 ? '#ff4a35' : col, R2 = Math.max(w, h) * 1.05; this.lamps.add(cham(w + 0.06, h + 0.06, t + 0.04, 0.5), this.at(x, y), rgb(lc2), 0, q); if (q.k || on > 0.4) this.lamps.add(quadGeo(R2), this.at(x, y).multiply(new THREE.Matrix4().makeTranslation(0, 0, hz)), rgb(lc2), 1, q, R2); }
      if (n[i]) this.txt(n[i], u, v + ((below ? 1 : -1) * (h / 2 + 2) * 100) / this.l, size, { c: lc });
    });
    return this;
  }
  /** raised push button with its label printed on top; lines of text split by |, icon draws in mm around the middle */
  cap(u, v, w, h, s = '', { c = '#c5ccd6', ink = '#15171a', size = 2.3, t = 2, edge = '#4b525b', icon, arrow, round, pill, lc = '#ffffff', m, rest = 0, o } = {}) {
    this.parts.push(['key', this.X(u), this.Y(v), Math.min(w, h)]);
    if (round) {
      const X = this.X(u), Y = this.Y(v), put = (z) => this.at(X, Y).multiply(new THREE.Matrix4().makeTranslation(0, 0, z)); this.dot(u, v, w / 2 + 0.45, edge); this.solid.add(discGeo(w / 2, t), this.at(X, Y), rgb(c), 'satin');
      if (s) { this.dot(u, v, w / 2, c); s.split('|').forEach((q, i, L) => this.txt(q, u, v + ((i - (L.length - 1) / 2) * size * 115 + 12) / this.l, size, { c: ink, w: 650, ...o })); this.tops.push([X, Y, w * 0.68, w * 0.68, t + 0.04]); }
      if (m) { const k = m(0, rest); this.lamps.add(discGeo(w / 2 - 0.2, 0.1), put(t), rgb(lc, 0.4), 1, k, w * 1.2); this.lamps.add(quadGeo(w * 0.95), put(0.2), rgb(lc), 1, k, w * 0.95); }
      return this;
    }
    const x = this.X(u), y = this.Y(v), g = this.g, L = s ? s.split('|') : [], tip = arrow ? h * 0.24 : 0;
    this.path(g, x - w / 2 - 0.45, y - h / 2 - 0.45, w + 0.9, h + 0.9, pill ? h : 1.1); g.fillStyle = edge; g.fill(); this.path(g, x - w / 2, y - h / 2, w, h, pill ? h / 2 : 0.8); g.fillStyle = c; g.fill();
    L.forEach((q, i) => this.txt(q, u, v + ((i - (L.length - 1) / 2) * size * 115 + 12) / this.l, size, { c: ink, w: 650, ...o }));
    if (icon) { g.save(); g.translate(x, y); g.fillStyle = g.strokeStyle = ink; icon(g); g.restore(); }
    this.solid.add(pill ? pillGeo(w, h, t) : cham(w, h, t, 0.45), this.at(x, y), rgb(c), 'satin'); if (arrow) this.solid.add(tipGeo(tip, h, t), this.at(x + w / 2 - 0.5, y), rgb(c));
    this.tops.push([x, y, pill ? w - h * 0.7 : w - 0.9, pill ? h * 0.66 : h - 0.9, t + 0.04]);
    if (m || rest) { const k = (m || steady)(0, rest), R = Math.max(w, h); this.lamps.add(cached(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)), this.at(x, y).multiply(new THREE.Matrix4().makeTranslation(0, 0, t + 0.1)), rgb(lc, 0.4), 1, k, R * 1.7); this.lamps.add(quadGeo(R * 0.95), this.at(x, y).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.2)), rgb(lc, 0.7), 1, k, R * 0.95); }
    return this;
  }
  /** small rectangular indicator light */
  bar(u, v, w, h, c, m, rest = 1, off = '#57545a') {
    const x = this.X(u), y = this.Y(v), g = this.g, k = m && m(0, rest), P = (a, b) => cached(`p${a},${b}`, () => new THREE.PlaneGeometry(a, b)); this.path(g, x - w / 2 - 0.2, y - h / 2 - 0.2, w + 0.4, h + 0.4, 0.5); g.fillStyle = 'rgba(20,22,26,.55)'; g.fill(); this.path(g, x - w / 2, y - h / 2, w, h, 0.4); g.fillStyle = off; g.fill();
    if (k) { this.lamps.add(P(w, h), this.at(x, y).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.12)), rgb(c), 0, k); this.lamps.add(quadGeo(w * 1.3), this.at(x, y).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.16)), rgb(c, 0.7), 1, k, w * 1.3); } return this;
  }
  /** the printed tops of the caps, cut from the panel drawing itself */
  topGeo() {
    const pos = [], uv = [], V = new THREE.Vector3(); for (const [x, y, w, h, z] of this.tops) for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, 1], [1, -1], [-1, -1]]) { const X = x + (a * w) / 2, Y = y + (b * h) / 2; V.set(X, -Y, z).applyMatrix4(this.m); pos.push(V.x, V.y, V.z); uv.push(X / this.w, 1 - Y / this.l); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
  }
  /** name the socket that was drawn last, for the patch cables */
  nm(s) { const j = this.jacks?.at(-1); if (j) j.lab = s; return this; }
  /** 3.5 mm patch jacks */
  j(us, v, lab, { r = 3, c = '#b9bcbf', size = 1.5, lc, hex } = {}) {
    const n = names(lab);
    arr(us).forEach((u, i) => { const x = this.X(u), y = this.Y(v); this.jacks?.push({ m: this.at(x, y), r, lab: n[i] || '' }); this.parts.push(['jack', x, y, r]); this.shade(x, y, r * 1.5); if (hex === 3) { this.solid.add(ringGeo(r, r * 0.58, 2.6), this.at(x, y), rgb('#1b1b1d')); this.metal.add(ringGeo(r * 0.62, r * 0.4, 2.9), this.at(x, y), rgb('#d8dadc')); } else if (hex === 2) { this.solid.add(ringGeo(r, r * 0.74, 1.3), this.at(x, y), rgb('#26282b')); this.metal.add(ringGeo(r * 0.76, r * 0.52, 1.7), this.at(x, y), rgb('#d5d8da')); } else if (hex) { this.solid.add(discGeo(r * 1.15, 0.5), this.at(x, y), rgb('#0b0b0c')); this.metal.add(ringGeo(r * 0.86, r * 0.52, 2), this.at(x, y), rgb('#d5d8da')); } else this.metal.add(ringGeo(r, r * 0.58, 1.6), this.at(x, y), rgb(c)); this.dot(u, v, r * 0.6, '#050505'); if (n[i]) this.txt(n[i], u, v - ((r + 1.7) * 100) / this.l, size, { c: lc }); });
    return this;
  }
  /** 5-pin DIN */
  din(us, v, r = 7.2) {
    for (const u of arr(us)) { const x = this.X(u), y = this.Y(v), g = this.g; this.dot(u, v, r, '#0c0c0d'); this.metal.add(ringGeo(r, r * 0.86, 1), this.at(x, y), rgb('#8d9092')); g.fillStyle = '#55585a'; for (let i = 0; i < 5; i++) { const a = (i / 4) * Math.PI; g.beginPath(); g.arc(x - Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5 - r * 0.1, 0.6, 0, 7); g.fill(); } }
    return this;
  }
  usb(u, v) { return this.box(u - 1.6, v - 1.4, u + 1.6, v + 1.4, { f: '#0a0a0a', s: '#8d9092', r: 0.8 }); }
  scr(u0, v0, u1, v1, { t = '', c = '#ff3b36', bg = '#160607', size, wave, frame = '#0b0b0c', a = 'center', back = 0.16 } = {}) {
    const T = /\d{2,3}\.0+/, tempo = arr(t).some((r) => T.test(r)); // shows the tempo of the desk
    if (tempo) { if (!this.repaint) this.screens.push(() => { this.repaint = 1; this.e.fillStyle = '#000'; this.e.fillRect(this.X(u0 - 1), this.Y(v0 - 1), this.X(u1 - u0 + 2), this.Y(v1 - v0 + 2)); this.scr(u0, v0, u1, v1, { t, c, bg, size, wave, frame, a, back }); this.repaint = 0; }); t = arr(t).map((r) => r.replace(T, tempoText())); }
    this.box(u0 - 0.6, v0 - 1, u1 + 0.6, v1 + 1, { f: frame, r: 1 }).box(u0, v0, u1, v1, { f: bg, r: 0.5 });
    const rows = arr(t), H = this.Y(v1 - v0), W = this.X(u1 - u0); if (!this.repaint) { this.pane((u0 + u1) / 2, (v0 + v1) / 2, W, H); const own = lum(bg) > 0.12; this.panes?.push({ m: this.at(this.X((u0 + u1) / 2), this.Y((v0 + v1) / 2)), c: rgb(own ? bg : c), k: W * H * (own ? 1.6 : 0.9) }); }
    const e = this.e, lcd = lum(bg) > 0.12; e.globalAlpha = lcd ? Math.max(back, 0.31) : back; e.fillStyle = lcd || back > 0.3 ? bg : c; e.fillRect(this.X(u0), this.Y(v0), W, H); e.globalAlpha = 1;
    const sz = size || Math.min((H * 0.78) / rows.length, (W * 1.5) / Math.max(3, ...rows.map((r) => r.length)));
    rows.forEach((r, i) => { const v = v0 + ((v1 - v0) * (i + 0.53)) / rows.length, u = a === 'left' ? u0 + 1 : (u0 + u1) / 2; for (const g of [this.g, this.e]) this.txt(r, u, v, sz, { c, w: 700, st: 'normal', a }, g); });
    if (wave) for (const g of [this.g, this.e]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const x = this.X(u0) + (W * i) / 60, y = this.Y(v0) + H * (0.5 + 0.3 * Math.sin(i * 0.32) * Math.cos(i * 0.11)); g[i ? 'lineTo' : 'moveTo'](x, y); } g.strokeStyle = c; g.lineWidth = 0.6; g.stroke(); }
    return this;
  }
  /** a sheet of glass over a screen of w x h mm */
  pane(u, v, w, h) { this.clear?.add(cached(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)), this.at(this.X(u), this.Y(v)).multiply(this.lift(0.35)), rgb('#0b0d0f'), 'glass'); return this; }
  /** vertical sliders of len mm */
  s(us, v, len = 22, { c = '#d8d8d6', w = 5, lab, lit, size = 1.7 } = {}) {
    const n = names(lab), g = this.g;
    arr(us).forEach((u, i) => { const x = this.X(u), y = this.Y(v), col = arr(c)[i % arr(c).length]; this.path(g, x - 0.8, y - len / 2, 1.6, len, 0.8); g.fillStyle = '#060607'; g.fill(); if (lit) { const lc = arr(lit)[i % arr(lit).length]; for (const q of [g, this.e]) { q.fillStyle = lc; q.fillRect(x - 0.5, y - len / 2 + 1, 1, len - 2); } } this.solid.add(cham(w, 3.4, 7, 0.7), this.at(x, y + (this.rnd() - 0.5) * len * 0.7), rgb(col)); if (n[i]) this.txt(n[i], u, v - ((len / 2 + 2) * 100) / this.l, size); });
    return this;
  }
  /** mini toggle switches */
  t(us, v, lab, { size = 1.7 } = {}) {
    const n = names(lab);
    arr(us).forEach((u, i) => { const x = this.X(u), y = this.Y(v); this.metal.add(ringGeo(2.6, 1, 1.4), this.at(x, y), rgb('#b9bcbf')); const up = this.rnd() > 0.5 ? 1 : -1; const m = this.at(x, y).multiply(new THREE.Matrix4().makeRotationX(-0.4 * up)); this.metal.add(knobGeo(1.9, 7, 0), m, rgb('#d5d8da')); if (n[i]) this.txt(n[i], u, v - 560 / this.l, size); });
    return this;
  }
  /** toggle switch with a long lever that leans to (dx, dy) */
  tog(u, v, dx, dy) {
    const x = this.X(u), y = this.Y(v), T = 0.42, m = this.at(x, y).multiply(new THREE.Matrix4().makeRotationX(T * dy)).multiply(new THREE.Matrix4().makeRotationY(T * dx));
    this.dot(u, v, 3.7, '#050506'); this.metal.add(ringGeo(2.9, 1.7, 2.2), this.at(x, y), rgb('#cfc9bd')); this.solid.add(discGeo(1.8, 0.9), this.at(x, y), rgb('#141414'));
    this.metal.add(cached('lever', () => lathe([[0.75, 0], [0.85, 4], [1.25, 7.6], [1.05, 8.7], [0.5, 9.1], [0, 9.1]], 14)), m, rgb('#d8dadc')); return this;
  }
  /** metal lever in a long slot of w x h mm; the lever leans to (dx, dy), -1 to 1 */
  lever(u, v, w, h, dx, dy, { c = '#dfe1e3', len = 11, fat = 1, tilt = 0.5 } = {}) {
    const x = this.X(u), y = this.Y(v), T = tilt, m = this.at(x + dx * (w > h ? w * 0.2 : 0), y + dy * (h > w ? h * 0.18 : 0)).multiply(new THREE.Matrix4().makeRotationX(T * dy)).multiply(new THREE.Matrix4().makeRotationY(T * dx));
    this.path(this.g, x - w / 2, y - h / 2, w, h, 9); this.g.fillStyle = '#050506'; this.g.fill();
    this.metal.add(cached(`lv${len}-${fat}`, () => lathe([[1.2, 0], [1.35, len * 0.5], [1.75, len * 0.86], [1.6, len], [0, len]].map(([r, z]) => [r * fat, z]), 14)), m, rgb(c)); return this;
  }
  /** slim fader of len mm with a cap that can light up; pos 0-1 from the top or the left */
  fader(u, v, len, pos, { hor, w = 3.2, c = '#f4f4f2', m, lit = 0 } = {}) {
    const x = this.X(u), y = this.Y(v), g = this.g, d = (pos - 0.5) * (len - 7), X = hor ? x + d : x, Y = hor ? y : y + d, W = hor ? len : w, H = hor ? w : len; this.path(g, x - W / 2, y - H / 2, W, H, w); g.fillStyle = '#030304'; g.fill();
    this.solid.add(hor ? cham(6, 2.3, 8, 0.5) : cham(2.3, 6, 8, 0.5), this.at(X, Y), rgb('#121214')); const t = this.at(X, Y).multiply(new THREE.Matrix4().makeTranslation(0, 0, 7.7)), q = hor ? cham(3.6, 1.7, 0.7, 0.2) : cham(1.7, 3.6, 0.7, 0.2); this.solid.add(q, t, rgb(c));
    if (lit) { const k = (m || steady)(0, 1); this.lamps.add(q, t.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.04)), rgb(lit), 0, k); this.lamps.add(quadGeo(8), t.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.8)), rgb(lit, 0.7), 1, k, 8); } return this;
  }
  /** the Behringer lettering drawn in thin round strokes, W mm wide around x, y (mm) */
  word(x, y, W, c = this.ink, lw = 0.085) {
    const g = this.g, L = { b: [[[0, -0.6], [0, 1], [1.1, 1], [1.1, 0], [0.12, 0]]], e: [[[0.02, 0.52], [1.1, 0.52], [1.1, 0], [0, 0], [0, 1], [1.02, 1]]], h: [[[0, -0.6], [0, 1]], [[0.12, 0], [1.1, 0], [1.1, 1]]], r: [[[0, 1], [0, 0], [0.62, 0]]], i: [[[0, 0], [0, 1]], [[0, -0.42], [0, -0.4]]], n: [[[0, 1], [0, 0], [1.1, 0], [1.1, 1]]], g: [[[0.98, 1], [0, 1], [0, 0], [1.1, 0], [1.1, 1.55], [0.12, 1.55]]] }, A = { r: 0.62, i: 0 }, gap = 0.4, word = [...'behringer'];
    const total = word.reduce((s, q) => s + (A[q] ?? 1.1) + gap, -gap), k = W / total; g.save(); g.translate(x - W / 2, y - k * 0.5); g.scale(k, k); g.strokeStyle = c; g.lineWidth = lw * 2.6; g.lineCap = g.lineJoin = 'round'; let o = 0;
    for (const q of word) { for (const s of L[q]) this.round(s.map(([a, b]) => [a + o, b]), 0.42); o += (A[q] ?? 1.1) + gap; } g.restore(); return this;
  }
  /** stroke a line with rounded corners in the units of the canvas */
  round(pts, r) { const g = this.g; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), half = Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (lu * lv)))) / 2, q = Math.min(r, Math.tan(half) * Math.min(lu, lv) * 0.45); g.arcTo(...b, ...c, q); } g.lineTo(...pts[pts.length - 1]); g.stroke(); return this; }
  /** rocker switches */
  rock(us, v, c, vert = 0) { return this.b(us, v, vert ? 5 : 9, vert ? 9 : 5, { c, t: 3.4 }); }
  /** flat touch keyboard drawn on the panel, w white keys starting on note st (0=C, 5=F) */
  touch(u0, v0, u1, v1, w, { st = 0, c = '#e8e2cd', bc = '#2a2b2d', line = '#111', led } = {}) {
    const ww = (u1 - u0) / w, blk = [1, 1, 0, 1, 1, 1, 0], s0 = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][st];
    for (let i = 0; i < w; i++) { this.box(u0 + ww * i + ww * 0.05, v0, u0 + ww * (i + 1) - ww * 0.05, v1, { f: c, s: line, lw: 0.4, r: 0.8 }); if (led) this.led(u0 + ww * (i + 0.5), v1 - 3, led, i % 4 === 0, 0.7, (_, rest) => chase(w)(i, rest)); }
    for (let i = 0; i < w - 1; i++) if (blk[(s0 + i) % 7]) this.box(u0 + ww * (i + 0.7), v0, u0 + ww * (i + 1.3), v0 + (v1 - v0) * 0.52, { f: bc, s: line, lw: 0.4, r: 0.6 });
    return this;
  }
  screws(c = '#9a9c9e', pts = [[2.4, 5], [97.6, 5], [2.4, 95], [97.6, 95]]) { for (const [u, v] of pts) { this.metal.add(discGeo(1.9, 0.5), this.at(this.X(u), this.Y(v)), rgb(c)); } return this; }
  tri(u, v, c = this.ink, k = 1) { const g = this.g; g.save(); g.translate(this.X(u), this.Y(v)); g.scale(k, k); g.strokeStyle = c; g.lineWidth = 0.6 / Math.sqrt(k); g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -4); g.lineTo(5, 3); g.lineTo(-5, 3); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-1.6, 0.8); g.quadraticCurveTo(0, -2.8, 1.6, 0.8); g.stroke(); g.restore(); return this.txt('behringer', u, v + (640 * k) / this.l, 2.6 * k, { c, st: 'expanded' }); }
}

// ---------------------------------------------------------------- body
const keyCount = (n, st) => { let w = 0; for (let i = 0; i < n; i++) if (![1, 3, 6, 8, 10].includes((st + i) % 12)) w++; return w; };
const UP = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
export const upright = (x, y, z) => { const m = UP.clone(); m.setPosition(x, y, z); return m; };

export function extrudeProfile(pts, width, x, bevel = 1.2) {
  const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
  let g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2 });
  g.rotateY(Math.PI / 2); g.translate(x + bevel, 0, 0);
  if (g.index) g = g.toNonIndexed();
  return { pos: g.attributes.position.array, nor: g.attributes.normal.array };
}

/** Side profile of a stepped housing, front to rear: low deck, curved step, flat top. Points are [z, y] */
const stepProfile = (F, hf, hr, deck, slope) => {
  const pts = [[F, hf], [F - deck, hf]], N = 14; for (let i = 1; i < N; i++) { const t = i / N; pts.push([F - deck - slope * t, hf + (hr - hf) * t ** 1.5 * (2.5 - 1.5 * t)]); }
  pts.push([F - deck - slope, hr], [-F, hr]); return pts;
};
/** Housing with corners rounded in plan view (radius r) that follows a side profile */
function housing(w, prof, foot, r) {
  const F = prof[0][0], pos = [], nor = [], H = (z) => { for (let i = 1; i < prof.length; i++) if (z >= prof[i][0] - 1e-6) { const [a, b] = prof[i - 1], [c, d] = prof[i]; return a === c ? d : b + ((d - b) * (a - z)) / (a - c); } return prof[prof.length - 1][1]; };
  const zs = [...new Set([...prof.map((q) => q[0]), ...R(0, Math.PI / 2, 9).flatMap((a) => { const k = r * (1 - Math.cos(a)); return [F - k, -F + k]; })].map((z) => +z.toFixed(3)))].sort((a, b) => b - a), c = 0.9;
  const half = (z, i = 0) => { const k = Math.min(F - Math.abs(z), r), q = r - i; const e = Math.max(0, r - k); return w / 2 - r + Math.sqrt(Math.max(0, q * q - e * e)); };
  const tri = (P, N) => { for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...P[i]); nor.push(...N[i]); } };
  const row = zs.map((z) => { const z1 = Math.max(-F + c, Math.min(F - c, z)), x0 = half(z), y = H(z); const e = Math.max(0, r - Math.min(F - Math.abs(z), r)) / r, nx = Math.sqrt(1 - e * e), nz = e * Math.sign(z); const d = 0.4, dy = (H(Math.max(-F, z - d)) - H(Math.min(F, z + d))) / (2 * d), l = Math.hypot(1, dy); return { z, z1, x0, x1: half(z1, c), y, t: [0, 1 / l, dy / l], n: [nx, 0, nz] }; });
  for (let i = 0; i < row.length - 1; i++) {
    const a = row[i], b = row[i + 1]; tri([[-a.x1, a.y, a.z1], [a.x1, a.y, a.z1], [b.x1, b.y, b.z1], [-b.x1, b.y, b.z1]], [a.t, a.t, b.t, b.t]);
    for (const s of [1, -1]) { const N = (q) => [q.n[0] * s, 0, q.n[2]], M = (q) => [q.n[0] * s * 0.7, 0.7, q.n[2] * 0.7], W = [[a.x0 * s, foot, a.z], [b.x0 * s, foot, b.z], [b.x0 * s, b.y - c, b.z], [a.x0 * s, a.y - c, a.z]], E = [[a.x0 * s, a.y - c, a.z], [b.x0 * s, b.y - c, b.z], [b.x1 * s, b.y, b.z1], [a.x1 * s, a.y, a.z1]], NW = [N(a), N(b), N(b), N(a)], NE = [M(a), M(b), M(b), M(a)]; if (s < 0) for (const q of [W, E, NW, NE]) q.reverse(); tri(W, NW); tri(E, NE); }
  }
  for (const [q, s] of [[row[0], 1], [row[row.length - 1], -1]]) { const X = q.x0, P = [[-X * s, foot, q.z], [X * s, foot, q.z], [X * s, q.y - c, q.z], [-X * s, q.y - c, q.z]], E = [[-X * s, q.y - c, q.z], [X * s, q.y - c, q.z], [q.x1 * s, q.y, q.z1], [-q.x1 * s, q.y, q.z1]]; tri(P, P.map(() => [0, 0, s])); tri(E, E.map(() => [0, 0.7, 0.7 * s])); }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor) };
}
/** flat plate of w x l with its origin top left; corner radii at the rear and the front, texture over the full size */
function plateGeo(w, l, rt, rb) {
  const s = new THREE.Shape(), q = 0.5; s.moveTo(q, -rt); s.absarc(rt + q, -rt - q, rt, Math.PI, Math.PI / 2, true); s.lineTo(w - rt - q, -q); s.absarc(w - rt - q, -rt - q, rt, Math.PI / 2, 0, true); if (rb) { s.lineTo(w - q, -l + rb); s.absarc(w - rb - q, -l + rb + q, rb, 0, -Math.PI / 2, true); s.lineTo(rb + q, -l + q); s.absarc(rb + q, -l + rb + q, rb, -Math.PI / 2, -Math.PI, true); } else { s.lineTo(w - q, -l); s.lineTo(q, -l); } s.closePath();
  const g = new THREE.ShapeGeometry(s, 8), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w, 1 + p.getY(i) / l); return g;
}

/** plastic is never quite clear: the deeper something lies under the panel, the more it fades into a haze, which then takes the colour of the case. from: what was there before */
function haze({ solid, metal }, m, from) {
  const e = m.elements, MILK = [0.6, 0.63, 0.66];
  [solid, metal].forEach((b, j) => { for (let i = from[j]; i < b.p.length; i++) { const p = b.p[i], c = b.c[i]; if (j) b.f[i][0] = 'satin'; for (let k = 0; k < p.length; k += 3) { const deep = (e[12] - p[k]) * e[8] + (e[13] - p[k + 1]) * e[9] + (e[14] - p[k + 2]) * e[10], a = Math.min(0.84, 1 - Math.exp(-Math.max(0, deep + 2) / 18)); for (let q = 0; q < 3; q++) c[k + q] += (MILK[q] - c[k + q]) * a; } } });
}
/** what lights do to the clear plastic around them: a wide soft glow in the panel, and a streak along the front edge, in time with the light itself. front: the sloping strip, rim: [lowest, highest] of the straight part under it, in mm */
function plasticGlow(lamps, body, front, rim, F) {
  const own = rgb(body), T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), S = (x, y) => new THREE.Matrix4().makeScale(x, y, 1), put = (m, c, k, q) => lamps.add(quadGeo(1), m, c.map((v) => v * k), 1, q);
  for (const { mat, color, type, m } of [...lamps.list]) {
    if (type !== 2) continue; const e = mat.elements, light = Math.max(...color), c = color.map((v, i) => v * 0.6 + own[i] * light * 0.5); put(mat.clone().multiply(S(19, 19)), c, 0.42, m);
    const near = Math.exp(-(F - e[14]) / 42); if (near < 0.2 || !front) continue;
    put(front.at(front.w / 2 + e[12], front.l / 2).multiply(T(0, 0, 0.2)).multiply(S(34, front.l / 2)), c, near * 1.2, m);
    if (rim) { const [a, b] = rim; put(T(e[12], (a + b) / 2, F + 0.15).multiply(S(38, (b - a) / 2)), c, near * 0.85, m); put(T(e[12], a + 0.9, F + 0.2).multiply(S(40, 0.9)), c, near * 3, m); }
  }
}

/** the inside of a see-through case: a circuit board under the panel with everything that belongs to its controls, and the main board on the bottom */
function innards(P, { solid, metal }, w, d, foot) {
  const at = (x, y, z) => P.at(x, y).multiply(P.lift(z)), Z = -12.5, green = rgb('#0f4a34'), black = rgb('#131416'), tin = rgb('#c9ccce'), rnd = () => P.rnd();
  solid.add(cham(P.w - 12, P.l - 12, 1.6, 0.1), at(P.w / 2, P.l / 2, Z), rgb('#9ab0a6'), 'soft');
  for (const [k, x, y, r] of P.parts) {
    if (k === 'pot') { metal.add(cham(Math.min(16, r * 1.5 + 2), Math.min(16, r * 1.5 + 2), 7, 0.4), at(x, y, Z + 1.6), tin); solid.add(discGeo(3, 4), at(x, y, Z + 8.6), rgb('#b9b6ab'), 'satin'); }
    else if (k === 'jack') solid.add(cham(r * 2.6, r * 3.4, 9.5, 0.3), at(x, y, Z + 1.6), black, 'satin');
    else if (k === 'key') { solid.add(cham(6, 6, 3.6, 0.3), at(x, y, Z + 1.6), black, 'satin'); solid.add(discGeo(1.7, 6), at(x, y, Z + 5), rgb('#d8d6cf'), 'satin'); }
    else metal.add(cham(0.5, 0.5, 10, 0.05), at(x, y, Z + 1.6), tin);
  }
  const busy = P.parts.map(([, x, y, r]) => [x, y, r + 4]), free = (x, y, r) => busy.every(([a, b, q]) => Math.hypot(a - x, b - y) > q + r), M = (x, y, z) => upright(x - P.w / 2, y, z - P.l / 2);
  for (let i = 0, n = 0; i < 400 && n < 46; i++) { // small parts in the open places
    const x = 12 + rnd() * (P.w - 24), y = 12 + rnd() * (P.l - 24), k = rnd(), r = k > 0.8 ? 6 : 3.4; if (!free(x, y, r)) continue; busy.push([x, y, r]); n++;
    if (k > 0.8) { solid.add(cham(9.8, 6, 1.7, 0.2), at(x, y, Z + 1.6), black, 'satin'); metal.add(cham(9, 8, 0.5, 0.05), at(x, y, Z + 1.6), tin); } else if (k > 0.45) { metal.add(discGeo(2.5, 6), at(x, y, Z + 1.6), tin); solid.add(discGeo(2.56, 1.4), at(x, y, Z + 1.6), black, 'satin'); } else solid.add(cham(3.4, 1.8, 1.2, 0.1), at(x, y, Z + 1.6), rgb(k > 0.25 ? '#c98f4c' : '#26282b'), 'satin');
  }
  solid.add(cham(w - 26, d * 0.44, 1.6, 0.1), M(P.w / 2, foot + 1.5, d * 0.3), green, 'satin'); // the main board
  for (let i = 0; i < 9; i++) { const x = 30 + rnd() * (w - 60), z = d * (0.14 + rnd() * 0.3); if (i < 4) solid.add(cham(14 - i * 1.5, 14 - i * 1.5, 1.8, 0.2), M(x, foot + 3.1, z), black, 'satin'); else metal.add(discGeo(3.1, 7.5), M(x, foot + 3.1, z), tin); }
  for (let i = 0; i < 10; i++) solid.add(cham(1.1, 30, 0.6, 0.1), at(P.w * 0.47 + i * 1.27, P.l * 0.2, Z - 6), rgb(i ? '#b9bcbf' : '#c23b2e'), 'soft'); // flat cable between the two
}

/**
 * Build a device. size = [width, depth, front height, rear height]
 * opt: backs ([{ at: [y top, z top, y bottom, z bottom], w, draw }]: faces at the back, for a case with a step; drawn as seen from behind), plate ({ inset, c, t }: flat front plate t mm thick over a box in colour c that is smaller all round), back ([colour, thickness]: wooden board along the back), block ([bottom, top, corner radius] of rectangular wooden ends), rear (drawing on the back), foot (height under the case), round (corner radius of a flat, rounded slab), tray ({ v0, v1, dep, side, wall, draw }: sunken part between two heights (0-1) with sloping walls), shell ({ deck, slope, r, c, draw, edge }: rounded housing in colour c with a low key deck and a curved step), name (word on the front edge: [text, colour, size]), apron ({ d, slope, side, draw }: low front part with its own drawing), body, cheeks:[colour,width], keys, start, kd (keybed depth), lip (strip in front of the keys), trim (colour beside the keys), side (drawing of the controls left of the keys), top (flat depth at the rear), base:[colour,height]
 */
export function buildDevice({ size: [w, d, hf, hr], opt = {}, draw }, ppmMax = 6) {
  const solid = new Bucket(), metal = new Bucket('metal'), glow = new Bucket(), clear = new Bucket('clear'), frost = new Bucket('frost'), lamps = new Lamps(), screens = [], panes = [], jacks = [], live = ppmMax >= 6, I = new THREE.Matrix4();
  const ap = opt.apron, sh = opt.shell, tr = opt.tray, kd = opt.keys ? opt.kd || 100 : ap ? ap.d + ap.slope : sh ? sh.deck + sh.slope : 0, lift = ap ? ap.lift : sh ? hr - hf : kd ? 14 : 0, top = opt.top || 0, F = d / 2;
  const cw = opt.cheeks ? opt.cheeks[1] : 0, iw = w - cw * 2, foot = opt.foot || 3;
  const prof = (o = 0) => [[F, foot], [F, hf + o], ...(kd ? [[F - kd, hf + o], [F - kd, hf + lift + o]] : []), [-F + top, hr + o], ...(top ? [[-F, hr + o]] : []), [-F, foot]];
  const body = opt.body || '#1b1c1e';
  if (opt.solid) opt.solid({ solid, metal, clear, frost });
  else if (sh) solid.add(housing(w, stepProfile(F, hf, hr, sh.deck, sh.slope), foot, sh.r), I, rgb(sh.c));
  else if (opt.round && opt.base) { const [bc, bh] = opt.base, i = 0.4; solid.add(housing(w - i * 2, [[F - i, bh], [-F + i, bh]], foot, opt.round), I, rgb(bc)); solid.add(housing(w, [[F, hf], [-F, hr]], bh + 0.25, opt.round), I, rgb(body)); }
  else if (opt.round) solid.add(housing(w, [[F, hf], [-F, hr]], foot, opt.round), I, rgb(body));
  else if (ap) { solid.add(extrudeProfile([[F, foot], [F, hf], [-F, hf], [-F, foot]], iw, -iw / 2, 2), I, rgb(ap.c)); solid.add(extrudeProfile([[F - ap.d, hf - 2], [F - kd, hf + lift], [-F + 2, hr], [-F + 2, hf - 2]], iw - 3, -iw / 2 + 1.5), I, rgb(body)); }
  else if (tr) {
    const Y = (z) => hr + ((hf - hr) * (z + F)) / d, z0 = -F + tr.v0 * d, z1 = -F + tr.v1 * d, z2 = F - 2.2, D = tr.dep, xo = iw / 2 - 2.4, xi = iw / 2 - tr.side, W = rgb(tr.wall || body);
    solid.add(extrudeProfile([[F, foot], [F, hf], [z2, Y(z2)], [z1, Y(z1) - D], [z0, Y(z0) - D], [z0, Y(z0)], [-F, hr], [-F, foot]], iw, -iw / 2, 0.6), I, rgb(body));
    for (const x of [-iw / 2, xo]) solid.add(extrudeProfile([[F, foot], [F, hf], [z0 - 1, Y(z0 - 1)], [z0 - 1, foot]], 2.4, x, 0.6), I, rgb(body));
    const quad = (a, b, c, e) => { const V = (q) => new THREE.Vector3(...q), n = V(b).sub(V(a)).cross(V(c).sub(V(a))).normalize(), P = n.y < 0 ? [a, c, b, a, e, c] : [a, b, c, a, c, e]; if (n.y < 0) n.negate(); solid.add({ pos: new Float32Array(P.flat()), nor: new Float32Array(P.flatMap(() => [n.x, n.y, n.z])) }, I, W); };
    for (const k of [-1, 1]) quad([k * xo, Y(z0) + 0.05, z0], [k * xo, Y(z2) + 0.05, z2], [k * xi, Y(z1) - D + 0.12, z1], [k * xi, Y(z0) - D + 0.12, z0]);
    quad([-xo, Y(z2) + 0.05, z2], [xo, Y(z2) + 0.05, z2], [xi, Y(z1) - D + 0.12, z1], [-xi, Y(z1) - D + 0.12, z1]);
  }
  else if (opt.base) { const [bc, bh] = opt.base, hull = opt.clear ? clear : solid; hull.add(extrudeProfile([[F, foot], [F, bh], [-F, bh], [-F, foot]], iw, -iw / 2), I, rgb(bc)); const p = prof(); p[0][1] = bh; p[p.length - 1][1] = bh; hull.add(extrudeProfile(p, iw, -iw / 2), I, rgb(body)); }
  else if (opt.plate) { const { inset: q, c, t } = opt.plate; solid.add(extrudeProfile([[F - q, foot], [F - q, hf - t], [-F + q, hr - t], [-F + q, foot]], iw - q * 2, -iw / 2 + q), I, rgb(c)); solid.add(extrudeProfile([[F, hf - t], [F, hf], [-F, hr], [-F, hr - t]], iw, -iw / 2, 0.6), I, rgb(body)); }
  else solid.add(extrudeProfile(prof(), iw, -iw / 2), I, rgb(body));
  if (opt.back) { const [c, t, up = 0.6] = opt.back; solid.add(extrudeProfile([[-F + t, foot], [-F + t, hr + up], [-F - 0.1, hr + up], [-F - 0.1, foot]], w, -w / 2, 0.9), I, rgb(c), woody(c) ? 'wood' : 'case'); }
  if (cw && opt.block) { // flat wooden ends with rounded corners and two screws
    const [y0, y1, r] = opt.block, z = F + 0.8, cp = [[z, y0, -90], [z, y1, 0], [-z, y1, 90], [-z, y0, 180]].flatMap(([a, b, s]) => [0, 30, 60, 90].map((q) => { const t = ((s + q) * Math.PI) / 180; return [a - Math.sign(a) * r + Math.cos(t) * r, b + (b === y0 ? r : -r) + Math.sin(t) * r]; }));
    for (const x of [-w / 2, w / 2 - cw]) solid.add(extrudeProfile(cp, cw, x, 0.7), I, rgb(opt.cheeks[0]), 'wood'); for (const s of [-1, 1]) for (const q of [-0.29, 0.29]) { const t = new THREE.Matrix4().makeRotationY((s * Math.PI) / 2); t.setPosition((s * w) / 2, (y0 + y1) / 2, q * d); solid.add(discGeo(3.2, 0.7), t, rgb('#101011')); }
  } else if (cw) { const cp = kd ? [[F, foot], [F, hf + lift + 3], [F - kd, hf + lift + 6], [-F + top, hr + 3], ...(top ? [[-F, hr + 3]] : []), [-F, foot]] : prof(2.5); for (const x of [-w / 2, w / 2 - cw]) solid.add(extrudeProfile(cp, cw, x), I, rgb(opt.cheeks[0]), woody(opt.cheeks[0]) ? 'wood' : 'case'); }
  const fi = opt.plate?.inset || 0; if (!opt.solid) for (const x of [-w / 2 + 14 + fi, w / 2 - 14 - fi]) for (const z of [-F + 12 + fi, F - 12 - fi]) solid.add(cham(12, 12, fi ? foot + 1 : 4, 0.5), upright(x, 0, z), rgb('#0c0c0d'), 'rubber');
  // keyboard
  if (opt.keys) {
    const st = opt.start || 0, [ml, mr] = opt.margin || [8, 8], x0 = -iw / 2 + ml, x1 = iw / 2 - mr, nw = keyCount(opt.keys, st), ww = (x1 - x0) / nw, kl = kd - 5 - (opt.lip || 0);
    const [kc, bc] = opt.keyColors || ['#efede6', '#141415'];
    for (const [a, b] of [[-iw / 2, x0], [x1, iw / 2]]) if (b - a > 1 && opt.trim !== 0) solid.add(opt.side ? cham(b - a, kd + 1, lift, 0.7) : cham(b - a - 0.4, kd - 1, lift, 1), upright((a + b) / 2, hf, F - kd / 2 + (opt.side ? -0.5 : 0.5)), rgb(opt.trim || body));
    let i = 0;
    for (let k = 0; k < opt.keys; k++) {
      if ([1, 3, 6, 8, 10].includes((st + k) % 12)) solid.add(cham(ww * 0.55, kl * 0.6, 19, 1.4), upright(x0 + ww * i, hf, F - kd + 2 + kl * 0.3), rgb(bc), 'satin');
      else { solid.add(cham(ww - 0.7, kl, 11.5, 0.6), upright(x0 + ww * (i + 0.5), hf, F - kd + 2 + kl / 2), rgb(kc), 'gloss'); i++; }
    }
  }
  // control panel
  // a sloping face from (ya, za) at the rear to (yb, zb) at the front, pw wide
  const plane = (ya, za, yb, zb, pw, xo = 0) => { const L = Math.hypot(ya - yb, zb - za), up = [(ya - yb) / L, (za - zb) / L]; return [L, new THREE.Matrix4().set(1, 0, 0, xo - pw / 2, 0, up[0], -up[1], ya - up[1] * 0.25, 0, up[1], up[0], za + up[0] * 0.25, 0, 0, 0, 1)]; }, dk = (q) => plane(q[0], q[1] - F, q[2], q[3] - F, q[4], q[5]);
  const pw = opt.deck ? opt.deck[4] : iw - 2, [L, m] = opt.deck ? dk(opt.deck) : plane(hr, -F + top + (sh ? 1 : 0), hf + lift, F - kd, pw), ppm = opt.ppm && ppmMax >= 6 ? opt.ppm : Math.min(ppmMax, 2048 / pw);
  const P = new Panel(pw, L, ppm, m, { solid, metal, glow, clear, lamps, panes, screens, jacks });
  P.bare = !!opt.clear; P.bg(body); draw?.(P); if (opt.clear) { const from = [solid.p.length, metal.p.length]; innards(P, { solid, metal }, iw, d, foot); haze({ solid, metal }, m, from); }
  // controls left of the keys: [width], drawn before the parts are merged
  const sw = opt.side && opt.margin[0], SP = opt.side && new Panel(sw - 1.4, kd - 0.8, ppm, new THREE.Matrix4().set(1, 0, 0, -iw / 2 + 0.7, 0, 0, 1, hf + lift + 0.15, 0, -1, 0, F - kd, 0, 0, 0, 1), { solid, metal, glow, clear, lamps, panes, screens: [] });
  if (SP) { SP.bg(body); opt.side(SP); }
  // more sloping faces with controls of their own: { deck, draw, clear: only the drawing itself shows }
  const faces = (opt.faces || []).map((f) => { const [l, fm] = dk(f.deck), Q = new Panel(f.deck[4], l, ppm, fm, { solid, metal, glow, clear, lamps, panes, screens: [] }); f.draw(Q); return [Q, f.clear]; });
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const pg = sh ? plateGeo(pw, L, sh.r - 1.5, 0) : opt.round ? plateGeo(pw, L, opt.round - 1.5, opt.round - 1.5) : new THREE.PlaneGeometry(pw - 1, L - 1.6); if (tr) { const u = pg.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - (1 - u.getY(i)) * tr.v0); pg.scale(1, (tr.v0 * L - 0.8) / (L - 1.6), 1); pg.translate(pw / 2, (-tr.v0 * L) / 2, 0); } else if (!sh && !opt.round) pg.translate(pw / 2, -L / 2, 0); pg.applyMatrix4(m);
  const sheet = opt.metal >= 0.1 ? [0.38, Math.min(0.7, opt.metal * 2.6), 0.5, 1] : 'case', pm = finish(follow(new THREE.MeshStandardMaterial({ map: tex(P.canvas), emissiveMap: tex(P.ecanvas), emissive: '#fff', emissiveIntensity: 1.1, transparent: P.bare, depthWrite: !P.bare })), P.bare ? { coat: 'satin' } : { coat: sheet, paint: P.paint });

  const inner = new THREE.Group(); inner.scale.setScalar(0.001);
  const mesh = (g, mat, cast = true) => { const o = new THREE.Mesh(g, mat); o.castShadow = cast; o.receiveShadow = true; inner.add(o); };
  mesh(solid.geometry(), partMat);
  if (metal.len) mesh(metal.geometry(), partMat, false);
  if (frost.len) { mesh(frost.geometry(), clearMat, false); inner.children.at(-1).renderOrder = 0.02; } // milky parts behind coloured plastic: first, so they take its colour
  if (clear.len) { const q = clear.geometry(), top = (k) => { inner.children.at(-1).renderOrder = k; }; if (opt.clear) { const o = new Hull(q, tintMat); o.castShadow = true; inner.add(o); top(0.05); } mesh(q, clearMat, false); top(0.1); }
  if (glow.len) mesh(glow.geometry(), glowMat, false);
  for (const q of [pg, P.tops.length && P.topGeo()]) if (q) { mesh(q, pm, false); if (P.bare) inner.children.at(-1).renderOrder = 0.2; } // the print lies on top of the clear plastic
  // extra drawing surfaces: matrix with the origin at the top left corner
  const extra = [], face = (mat, fw, fh, bg, paint) => {
    const Q = new Panel(fw, fh, ppm, mat, { solid, metal, glow, clear, lamps, panes, screens: [] }); if (bg) Q.bg(bg); paint(Q);
    const q = new THREE.PlaneGeometry(fw, fh); q.translate(fw / 2, -fh / 2, 0); q.applyMatrix4(mat);
    const qm = finish(new THREE.MeshStandardMaterial({ map: tex(Q.canvas), transparent: !bg, depthWrite: !!bg, polygonOffset: true, polygonOffsetFactor: -1 }), { coat: bg ? 'case' : 'satin' }); extra.push(qm); mesh(q, qm, false); if (P.bare && !bg) inner.children.at(-1).renderOrder = 0.2;
  };
  if (SP) { const q = new THREE.PlaneGeometry(SP.w, SP.l), qm = finish(new THREE.MeshStandardMaterial({ map: tex(SP.canvas) }), { paint: SP.paint }); q.translate(SP.w / 2, -SP.l / 2, 0); q.applyMatrix4(SP.m); extra.push(qm); mesh(q, qm, false); if (SP.tops.length) mesh(SP.topGeo(), qm, false); }
  for (const [Q, bare] of faces) { const q = new THREE.PlaneGeometry(Q.w, Q.l), qm = finish(new THREE.MeshStandardMaterial({ map: tex(Q.canvas), transparent: !!bare, depthWrite: !bare, polygonOffset: !!bare, polygonOffsetFactor: -1 }), { paint: bare ? null : Q.paint || body }); q.translate(Q.w / 2, -Q.l / 2, 0); q.applyMatrix4(Q.m); extra.push(qm); mesh(q, qm, false); if (P.bare && bare) inner.children.at(-1).renderOrder = 0.2; if (Q.tops.length) mesh(Q.topGeo(), qm, false); }
  if (tr) face(m.clone().multiply(new THREE.Matrix4().makeTranslation(tr.side - 1, -tr.v0 * L, 0.1 - tr.dep)), iw - tr.side * 2, (tr.v1 - tr.v0) * L, body, tr.draw);
  if (ap) {
    face(new THREE.Matrix4().set(1, 0, 0, -iw / 2 + 2, 0, 0, 1, hf + 0.3, 0, -1, 0, F - ap.d + 0.5, 0, 0, 0, 1), iw - 4, ap.d - 2.5, ap.c, ap.draw);
    const S = Math.hypot(lift, ap.slope), c = lift / S, s = ap.slope / S;
    face(new THREE.Matrix4().set(1, 0, 0, -iw / 2 + 3, 0, c, s, hf + lift + s * 0.3, 0, -s, c, F - kd + c * 0.3, 0, 0, 0, 1), iw - 6, S, null, ap.edge);
  }
  if (sh) {
    const dm = new THREE.Matrix4().set(1, 0, 0, -iw / 2 + 2, 0, 0, 1, hf + 0.25, 0, -1, 0, F - sh.deck, 0, 0, 0, 1), dw = iw - 4, dl = sh.deck - 1.5;
    const D = new Panel(dw, dl, ppm, dm, { solid, metal, glow, clear, lamps, panes, screens: [] }); D.bg(sh.c); sh.draw(D);
    const q = plateGeo(dw, dl, 0.6, sh.r - 2), qm = finish(new THREE.MeshStandardMaterial({ map: tex(D.canvas) }), { coat: [0.3, 0, 0.1, 0] }); q.applyMatrix4(dm); extra.push(qm); mesh(q, qm, false);
    // the plate runs on over the step
    const pts = stepProfile(F, hf, hr, sh.deck, sh.slope).slice(1, -1), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const T = len[len.length - 1], E = new Panel(pw, T, ppm, I, { solid, metal, glow, clear, lamps, panes, screens: [] }); E.bg(sh.plate || body); sh.edge(E);
    const pos = [], uv = [], put = (i, s) => { const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; pos.push(s * (pw / 2 - 0.5), pts[i][1] + n[1] * 0.25, pts[i][0] + n[0] * 0.25); uv.push(s < 0 ? 0 : 1, len[i] / T); };
    for (let i = 0; i < pts.length - 1; i++) for (const [k, s] of [[i, -1], [i, 1], [i + 1, 1], [i, -1], [i + 1, 1], [i + 1, -1]]) put(k, s);
    let e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); e.computeVertexNormals();
    const em = finish(new THREE.MeshStandardMaterial({ map: tex(E.canvas) }), { coat: sheet, paint: sh.plate || body }); extra.push(em); mesh(e, em, false);
  }
  for (const { at: [ya, za, yb, zb], w: fw, draw: paint } of opt.backs || []) { const S = Math.hypot(ya - yb, za - zb), c = (ya - yb) / S, s = (za - zb) / S; face(new THREE.Matrix4().set(-1, 0, 0, fw / 2, 0, c, s, ya + s * 0.3, 0, s, -c, za - c * 0.3, 0, 0, 0, 1), fw, S, null, paint); }
  const bw = opt.rearWidth || iw; if (opt.rear) face(new THREE.Matrix4().set(-1, 0, 0, bw / 2 - 2, 0, 1, 0, hr - 0.8, 0, 0, -1, -F - 0.3 + (opt.plate?.inset || 0), 0, 0, 0, 1), bw - 4, hr - foot - 1.6, null, opt.rear);
  if (typeof opt.name === 'function') face(new THREE.Matrix4().makeTranslation(-60, (hf + foot) / 2 + 8, F + 0.3), 120, 16, null, opt.name);
  else if (opt.name) { const [t, c, sz] = opt.name; face(new THREE.Matrix4().makeTranslation(-60, (hf + foot) / 2 + 8, F + 0.3), 120, 16, null, (q) => q.txt(t, 50, 50, sz, { c, st: 'expanded', w: 600 })); }
  const skin = inner.children[0].geometry; if (live) { const S = lamps.shine(panes); if (S.n) skin.shine = S; }
  if (opt.clear) plasticGlow(lamps, body, faces[0]?.[0], opt.rim, F);
  if (lamps.list.length) { const o = new Lights(lamps.geometry(), live ? liveMat : restMat); o.userData.noPick = true; inner.add(o); }
  const off = live && screens.length && onTempo(() => { for (const f of screens) f(); pm.map.needsUpdate = pm.emissiveMap.needsUpdate = true; });
  const g = new THREE.Group(); g.add(inner); g.userData.jacks = jacks;
  g.userData.dispose = () => { off && off(); inner.children.forEach((c) => c.geometry.dispose()); pm.map.dispose(); pm.emissiveMap.dispose(); pm.dispose(); extra.forEach((x) => { x.map.dispose(); x.dispose(); }); };
  return g;
}
