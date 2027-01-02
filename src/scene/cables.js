// Power, audio and MIDI cables. Purely visual: they wire themselves and find a way around the gear.
import * as THREE from 'three';
import { REG } from '../registry.js';
import { PEDAL_PORTS } from '../models/pedals.js';
import { MIX_PORTS } from '../models/mixers.js';
import { PER, rectsOf, toDesk } from './plan.js';
import { badge, floorWays, locate, plugDown, plugIn } from './outlets.js';

export const KINDS = { power: 'Power', audio: 'Audio', midi: 'MIDI' };
export const MIDI_COLORS = ['#e5483a', '#f2b632', '#2f9e63', '#2f7fd1', '#e8702a', '#8a4fc4', '#22b3b0', '#e65a9c'];
export const AUDIO_COLORS = ['#7b8287', '#1b1c1e', '#e9e8e3', '#c8402f', '#d9a441'];
export const defaultCables = () => ({ power: true, audio: true, midi: true, auto: true, audioColor: AUDIO_COLORS[0], add: [], cut: [], tint: {}, via: {} });

const V = (x, y, z) => new THREE.Vector3(x, y, z), mm = (v) => v / 1000;
const RAD = { power: 0.0019, audio: 0.0023, midi: 0.0025, iec: 0.0033 };
const NEAR = 1.15; // desks this close share their cables under the edge, otherwise those go over the floor
const CELL = 0.0125, GAP = 0.05, PITCH = 0.052;
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.55, ...o });
const keyOf = (k, a, b) => `${k}:${a}:${b}`;

// ------------------------------------------------------------ who connects to what
const info = (it) => REG.get(it.t).info || {};
/** sockets on the back, as a part of the width from the middle, seen from the front */
const TD3 = { power: -0.452, audio: -0.153, midi: -0.296, y: 0.0194, midiY: 0.0156, powerY: 0.0203 }, BACK = { 'behringer-td-3': TD3, 'behringer-td-3-mo': TD3, 'behringer-rd-6': { ...TD3, audio: -0.08 }, 'korg-sq-64': { power: -0.377, audio: 0, midi: -0.227 }, 'behringer-rd-9': { power: 0.413, audio: 0.318, midi: 0.173 }, 'behringer-rd-8': { power: 0.415, audio: 0.36, midi: 0.2 }, 'behringer-rd-8-mkii': { power: 0.415, audio: 0.36, midi: 0.2 },
  'behringer-poly-d': { power: 0.443, audio: -0.216, midi: 0.334 }, 'behringer-deepmind-12': { power: 0.386, audio: -0.232, midi: -0.3625 }, 'behringer-deepmind-12d': { power: 0.305, audio: -0.03, midi: -0.263 },
  'behringer-swing': { power: 0.434, audio: 0, midi: 0.119 }, 'behringer-ms-1-mkii': { power: 0.402, audio: 0.3625, midi: -0.017 }, 'behringer-bcr32': { power: 0.307, audio: 0, midi: 0.12 } };
for (const [ids, v] of [[['microkorg', 'microkorg-s'], { power: 0.411, midi: 0.04, audio: -0.362 }], [['microkorg-xl', 'microkorg-xl-plus'], { power: 0.381, midi: 0.16, audio: -0.347, y: 0.0352, step: 0.0073 }], [['microkorg2'], { power: -0.413, midi: 0.075, audio: -0.276 }], [['electribe-ea-1', 'electribe-er-1', 'electribe-es-1', 'electribe-em-1'], { power: 0.32, midi: 0.02, audio: -0.32 }],
  [['electribe-emx-1', 'electribe-esx-1'], { power: 0.408, midi: 0.24, audio: -0.365 }], [['electribe-2', 'electribe-sampler'], { power: -0.444, midi: -0.35, audio: -0.167 }]]) for (const x of ids) BACK[`korg-${x}`] = v;
Object.assign(BACK, { 'behringer-proton': { power: -0.43, audio: -0.121, midi: -0.313 }, 'behringer-cat': { power: -0.423, audio: -0.269, midi: -0.291 }, 'behringer-jt-2': { power: -0.43, audio: -0.222, midi: -0.315 }, 'behringer-lm-drum': { y: 0.031, power: -0.381, audio: 0.43, midi: -0.207 }, 'roland-tb-303': { power: 0.44, audio: 0.386, midi: 0, y: 0.0155 }, 'roland-tr-606': { power: 0.435, audio: 0.382, midi: 0, y: 0.0155 }, 'roland-tr-808': { power: -0.346, audio: 0.3917, midi: 0, y: 0.038, powerY: 0.011 }, 'roland-tr-909': { power: -0.416, audio: 0.318, midi: -0.0887, y: 0.051, audioY: 0.075, step: 0.0075, audioStep: 0.0178 }, 'roland-tr-08': { power: 0.305, audio: 0.144, midi: -0.101, y: 0.0216, midiY: 0.0295, step: 0.008 }, 'roland-juno-60': { power: 0.44, audio: -0.25, midi: 0 }, 'roland-juno-106': { power: 0.4276, audio: -0.415, midi: 0.311, y: 0.0874, midiY: 0.0835, powerY: 0.0325, step: 0.006, midiStep: 0.0049, powerStep: 0 }, 'roland-jupiter-8': { power: 0.3, audio: -0.3, midi: 0 }, 'moog-mother-32': { power: -0.381, audio: -0.325, midi: -0.42, y: 0.0185, step: 0.0123 }, 'moog-subharmonicon': { power: -0.381, audio: -0.325, midi: -0.42, y: 0.0185, step: 0.0123 }, 'moog-matriarch': { power: -0.403, audio: 0.417, midi: -0.139, y: 0.083, powerY: 0.0185, step: 0.003 }, 'moog-dfam': { power: -0.381, audio: -0.325, midi: 0, y: 0.0185, step: 0.0123 }, 'moog-etherwave-theremin': { power: 0.385, audio: 0.012, midi: 0, y: 0.045 }, 'moog-theremini': { power: 0.219, audio: -0.074, midi: 0.085, y: 0.059 } }); // y: height of the sockets, step: how far they lie in front of the rearmost edge, in metres (powerY, midiY, audioStep and so on: of those sockets, if that differs)
/** synths with their MIDI input on the panel, in % of the width and depth */
const PANEL_MIDI = { 'behringer-pro-800': [87.9, 16.3], 'behringer-pro-1': [94.6, 30.4], 'behringer-neutron': [71.2, 15.8], 'behringer-proton': [66.7, 15], 'behringer-cat': [11.3, 17.6], 'behringer-jt-2': [94.7, 15.5], 'behringer-toro': [6.4, 15.1], 'behringer-wasp-deluxe': [10.5, 14.4], 'korg-sq-1': [45.9, 14.7], 'moog-mother-32': [7.9, 82.3], 'moog-subharmonicon': [82.1, 87.9] };
/** a row of sockets on the back, used one after the other: position of the first and the distance between them, in metres */
const AIRA = { power: -0.265, audio: -0.3, midi: -0.339 }; for (const x of ['s-1', 'j-6', 't-8']) BACK[`roland-aira-${x}`] = AIRA; // Roland AIRA Compact: USB and MIDI at the back, MIX OUT on top
const ROW = { 'korg-sq-64': [-0.0773, 0.01105], 'roland-tr-08': [-0.0411, 0.0199], 'roland-tr-909': [-0.0431, 0.032], 'roland-juno-106': [0.2972, 0.0227] };
/** Korg MS series: SIGNAL OUT sits on the upright panel. [% of the width, % down the panel, flat depth on top, depth of the keyboard] */
const SIGNAL_OUT = { 'korg-ms20-mini': [94.5, 9.9, 64, 108], 'korg-ms20-fs': [94.5, 9.9, 76, 142], 'korg-ms10': [93, 15.8, 76, 138] };
/** Behringer Minis: every socket on the flat top; the headphone socket sits further right on the ones with a single sync socket */
// MIDI in and line/phones out on top of the panel, in % of the case
const DESK = { 'behringer-crave': [[9.4, 16.9], [87.5, 12.5]], 'behringer-grind': [[9.7, 16.4], [87.3, 12.5]], 'behringer-edge': [[9.3, 16.2], [91.8, 11.8]], 'behringer-spice': [[8.8, 16.9], [92.6, 21.2]] };
/** sockets on a ledge behind the panel, pointing up: height in mm, then [% of the width, % of the depth]; step: to the next audio socket */
const LEDGE = { 'roland-sh-101': { y: 44, power: [65.7, 3.5], audio: [95, 3.5], step: -3.6 } };
const MICRO = /^behringer-(jt-4000m?|ub-1)-micro$/; // every socket on top, along the back
const MINI = /^behringer-(pro-vs|jt|phara-o|cz-1|ub-xa|d|aks)-mini$/, MINI_OUT = { 'behringer-pro-vs-mini': 75.4, 'behringer-cz-1-mini': 75.4, 'behringer-aks-mini': 75.4 };
/** which plug a thing has at the power strip; null when it runs on batteries only */
export function powerType(it) {
  const r = REG.get(it.t), p = info(it).power || '';
  if (r.cat === 'device') return /^2x ?AAA$|^Internal battery$/.test(p) ? null : /Internal PSU/.test(p) ? 'iec' : /^USB|USB-C$/.test(p) && !/PSU/.test(p) ? 'usb' : 'wall';
  if (r.cat === 'speaker') return 'iec'; if (r.cat === 'lamp') return 'lamp';
  return it.t === 'laptop' || it.t === 'screen-27' ? 'wall' : null;
}
export const isMixer = (it) => info(it).category === 'mixer';
const isPedal = (it) => info(it).category === 'pedal';
/** does a hand-drawn audio cable feed something into a pedal? Returns [from, pedal]; between two pedals the order of drawing counts */
const feeds = (a, b) => (isPedal(b) ? [a, b] : isPedal(a) && REG.get(b.t).cat === 'device' && !isMixer(b) ? [b, a] : null);
export const audioOut = (it) => (REG.get(it.t).cat === 'device' ? !isMixer(it) && info(it).audio !== 'None' : false);
export const midiIn = (it) => REG.get(it.t).cat === 'device' && /\bIn\b/.test(info(it).midi || '');
export const isHub = (it) => info(it).category === 'sequencer' && /\bOut/.test(info(it).midi || '');
/** things a cable can be drawn to by hand */
export const canLink = (it) => { const r = REG.get(it.t); return r.cat === 'device' || r.cat === 'speaker' || it.t === 'laptop' || it.t === 'headphones'; };

/** every cable in the setup: the automatic ones that were not removed, plus the ones drawn by hand */
export function linksOf(state) {
  const C = state.cables, items = state.items, out = [], cut = new Set(C.cut), seen = new Set(), ids = new Set(items.map((x) => x.i));
  const put = (kind, a, b, hand) => { const key = keyOf(kind, a, b); if (!C[kind] || seen.has(key) || seen.has(keyOf(kind, b, a)) || (!hand && cut.has(key))) return; seen.add(key); out.push({ kind, a, b, key, hand }); };
  // with several desks, gear prefers the mixer and sequencer on its own desk; those connect to the first ones
  const home = (it) => { const s = ((it.p && items.find((x) => x.i === it.p)) || it).s; return s < 0 ? -1 : Math.floor(s / PER); }, near = (list, it) => list.find((m) => home(m) === home(it)) || list[0];
  const mixers = items.filter(isMixer), hubs = items.filter(isHub), mixer = mixers[0], hub = hubs[0] || items.find((x) => x.t === 'laptop'), speaks = (it) => REG.get(it.t).cat === 'speaker' || it.t === 'headphones'; if (!hubs.length && hub) hubs.push(hub);
  for (const it of items) if (powerType(it)) put('power', it.i, 0);
  if (C.auto) {
    const by = new Map(items.map((x) => [x.i, x])), fed = new Set(C.add.flatMap(([k, a, b]) => { const f = k === 'audio' && by.has(a) && by.has(b) && feeds(by.get(a), by.get(b)); return f ? [f[0].i] : []; })); // played through a pedal: no cable of its own to the mixer
    if (mixer) for (const it of items) { if (audioOut(it) && fed.has(it.i)) continue; if (audioOut(it)) put('audio', it.i, near(mixers, it).i); else if (speaks(it)) put('audio', near(mixers, it).i, it.i); else if (it !== mixer && isMixer(it) && near(mixers, it) === it && !items.some((x) => speaks(x) && near(mixers, x) === it)) put('audio', it.i, mixer.i); }
    if (hub) for (const it of items) if (it !== hub && midiIn(it)) { const h = near(hubs, it); put('midi', (h === it ? hub : h).i, it.i); }
  }
  for (const [k, a, b] of C.add) if (ids.has(a) && ids.has(b)) put(k, a, b, true);
  const used = new Set();
  for (const l of out) {
    l.color = C.tint[l.key]; if (l.color) continue;
    if (l.kind === 'midi') { let n = (l.b * 5) % 8; for (let q = 0; q < 8 && used.has(n); q++) n = (n + 1) % 8; used.add(n); if (used.size === 8) used.clear(); l.color = MIDI_COLORS[n]; } else l.color = l.kind === 'audio' ? C.audioColor : '#141516';
  }
  return { links: out, mixer, hub, shared: new Set([...mixers, ...hubs].map((x) => x.i)) };
}

// ------------------------------------------------------------ finding a way over a desk level
class Heap { // binary heap on flat arrays
  constructor(n) { this.k = new Float32Array(n * 4); this.v = new Int32Array(n * 4); this.n = 0; }
  push(k, v) { const K = this.k, W = this.v; if (this.n >= K.length) return; let i = this.n++; while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; W[i] = W[p]; i = p; } K[i] = k; W[i] = v; }
  pop() { const K = this.k, W = this.v, top = W[0]; this.key = K[0]; const n = --this.n; if (n) { const k = K[n], v = W[n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; W[i] = W[c]; i = c; } K[i] = k; W[i] = v; } return top; }
}
/** footprint and height of the solid part of an item */
const solid = (st, it) => { const r = REG.get(it.t); if (it.t === 'screen-27') return [0.24, 0.19, 0.012]; if (it.t === 'headphones') return [0.116, 0.116, 0.01]; if (r.cat === 'lamp') { const b = { 'lamp-arm': 0.16, 'lamp-floor': 0.28 }[it.t] || 0.1; return [b, b, 0.018]; } const [w, d, h] = r.size(it.o).map(mm); return [w, d, r.cat === 'device' ? mm(Math.max(r.h, r.front)) : h]; };
class Level {
  /** cost map: gear is solid, a little distance from it is preferred, and stands are avoided as well */
  constructor(st, sf, zBack) {
    const R = sf.rects, x0 = (this.x0 = Math.min(...R.map((r) => r[0]))), z0 = (this.z0 = zBack - 0.045), x1 = Math.max(...R.map((r) => r[1])), z1 = Math.max(...R.map((r) => r[3]));
    const nx = (this.nx = Math.ceil((x1 - x0) / CELL) + 1), nz = (this.nz = Math.ceil((z1 - z0) / CELL) + 1), c = (this.cost = new Float32Array(nx * nz)); this.top = new Float32Array(nx * nz); this.fields = new Map();
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * CELL, z = z0 + j * CELL; c[j * nx + i] = z < zBack || R.some(([a, b, e, f]) => x > a + 0.012 && x < b - 0.012 && z >= e && z < f - 0.018) ? 1 + (0.7 * j) / nz : 900; }
    for (const it of st.state.items) {
      if (st.surface(it.p, it.s) !== sf || REG.get(it.t).cat === 'rug') continue; const stand = REG.get(it.t).cat === 'stand', [w, d, h] = solid(st, it), m = 0.004, far = 0.024, C = Math.cos(it.r), S = Math.sin(it.r), q = Math.hypot(w, d) / 2 + far;
      for (let j = Math.max(0, Math.floor((it.z - q - z0) / CELL)); j < nz && z0 + j * CELL <= it.z + q; j++) for (let i = Math.max(0, Math.floor((it.x - q - x0) / CELL)); i < nx && x0 + i * CELL <= it.x + q; i++) {
        const dx = x0 + i * CELL - it.x, dz = z0 + j * CELL - it.z, u = Math.abs(dx * C - dz * S) - w / 2, v = Math.abs(dx * S + dz * C) - d / 2, n = j * nx + i; if (u > far || v > far) continue;
        if (u > m || v > m) c[n] = Math.max(c[n], 2.6); else if (stand) c[n] = Math.max(c[n], 30); else { c[n] = Math.max(c[n], 500); this.top[n] = Math.max(this.top[n], h); }
      }
    }
  }
  cell(x, z) { const i = Math.min(this.nx - 1, Math.max(0, Math.round((x - this.x0) / CELL))), j = Math.min(this.nz - 1, Math.max(0, Math.round((z - this.z0) / CELL))); return j * this.nx + i; }
  /** shortest way from anywhere on this level to the sources; computed once per destination */
  field(id, sources) {
    if (this.fields.has(id)) return this.fields.get(id);
    const { nx, nz, cost } = this, n = nx * nz, dist = new Float32Array(n).fill(1e9), next = new Int32Array(n).fill(-1), h = new Heap(n);
    for (const [c, d] of sources) if (d < dist[c]) { dist[c] = d; h.push(d, c); }
    while (h.n) {
      const c = h.pop(), d = h.key; if (d > dist[c]) continue; const i = c % nx, j = (c / nx) | 0;
      for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
        if ((!di && !dj) || i + di < 0 || i + di >= nx || j + dj < 0 || j + dj >= nz) continue;
        const e = c + dj * nx + di, q = d + ((cost[c] + cost[e]) / 2) * (di && dj ? 1.4142 : 1); if (q < dist[e] - 1e-4) { dist[e] = q; next[e] = c; h.push(q, e); }
      }
    }
    const f = { dist, next }; this.fields.set(id, f); return f;
  }
  /** closest spot on this level where a cable can lie */
  spot(x, z, zMin) {
    const { nx, nz, cost } = this; let best = null, bd = 1e9;
    if (z >= zMin && cost[this.cell(x, z)] < 30 && x > this.x0 && x < this.x0 + (nx - 1) * CELL && z < this.z0 + (nz - 1) * CELL) return V(x, 0, z);
    for (let j = 0; j < nz; j++) { const Z = this.z0 + j * CELL; if (Z < zMin) continue; for (let i = 0; i < nx; i++) { if (cost[j * nx + i] >= 30) continue; const X = this.x0 + i * CELL, d = (X - x) ** 2 + (Z - z) ** 2; if (d < bd) { bd = d; best = V(X, 0, Z); } } }
    return best;
  }
  /** corner points of the way from (x, z) to the field's source */
  trace(f, x, z) {
    const { nx, cost, top } = this, P = []; let c = this.cell(x, z); for (let n = 0; c >= 0 && n < 4000; n++) { P.push(c); c = f.next[c]; }
    const pick = P.filter((e, i) => i % 3 === 0 || i === P.length - 1 || top[e] !== top[P[i + 1]]), out = [], at = (e) => [this.x0 + (e % nx) * CELL, this.z0 + ((e / nx) | 0) * CELL, top[e]];
    const clear = (a, b) => { if (top[a] || top[b]) return false; const ax = a % nx, az = (a / nx) | 0, bx = b % nx, bz = (b / nx) | 0, L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L * 1.5); let s = 0; for (let i = 0; i <= n; i++) s += cost[Math.round(az + ((bz - az) * i) / n) * nx + Math.round(ax + ((bx - ax) * i) / n)]; return (s / (n + 1)) * L <= (f.dist[a] - f.dist[b]) * 1.03 + 0.6; };
    let i = 0; out.push(at(pick[0])); while (i < pick.length - 1) { let j = i + 1; while (j + 1 < pick.length && clear(pick[i], pick[j + 1])) j++; out.push(at(pick[j])); i = j; }
    return out;
  }
}

// ------------------------------------------------------------ stiffness: bend a rough route into a cable
const BEND = { power: 0.024, audio: 0.026, midi: 0.03 }; // smallest bend radius, in metres
/** evenly spaced points; skips the arc length tables three.js would otherwise build */
class Wire extends THREE.Curve {
  constructor(q) { super(); this.q = q; this.n = q.length / 3 - 1; }
  getPoint(t, out = V()) { const q = this.q, n = this.n, f = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(f), u = f - i, I = [Math.max(0, i - 1), i, i + 1, Math.min(n, i + 2)], g = (a) => { const [A, B, C, D] = I.map((k) => q[k * 3 + a]); return B + 0.5 * u * (C - A + u * (2 * A - 5 * B + 4 * C - D + u * (3 * (B - C) + D - A))); }; return out.set(g(0), g(1), g(2)); }
  getPointAt(t, out) { return this.getPoint(t, out); }
  getTangentAt(t, out = V()) { const e = 0.4 / this.n, a = this.getPoint(Math.max(0, t - e)), b = this.getPoint(Math.min(1, t + e)); return out.copy(b).sub(a).normalize(); }
}
/** push point k out of every solid it touches; gear on a desk is never passed underneath */
function pushOut(q, k, boxes, r) {
  for (const b of boxes) {
    const m = b.inv, x = q[k], y = q[k + 1], z = q[k + 2], X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Z = m[2] * x + m[6] * y + m[10] * z + m[14], e = r + b.pad;
    const px = b.w + e - Math.abs(X), pz = b.d + e - Math.abs(Z); if (px <= 0 || pz <= 0) continue;
    const top = b.hr + (b.hf - b.hr) * Math.min(1, Math.max(0, (Z + b.d) / (2 * b.d))), up = top + e - Y, dn = Y - (b.y0 - e); if (up <= 0 || dn <= 0) continue;
    const cu = up < 0.013 ? up : up * b.over, cd = b.under ? dn : 1e9; let dx = 0, dy = 0, dz = 0;
    if (cu <= px && cu <= pz && cu <= cd) dy = up; else if (cd <= px && cd <= pz) dy = -dn; else if (pz <= px) dz = Z < 0 ? -pz : pz; else dx = X < 0 ? -px : px;
    const w = b.mat; q[k] += w[0] * dx + w[4] * dy + w[8] * dz; q[k + 1] += w[1] * dx + w[5] * dy + w[9] * dz; q[k + 2] += w[2] * dx + w[6] * dy + w[10] * dz;
  }
}
function relax(P, r, R, boxes, zMin, hold = []) {
  let L = 0; for (let i = 1; i < P.length; i++) L += P[i].distanceTo(P[i - 1]);
  const n = Math.max(8, Math.min(520, L < 2.7 ? 260 : 520, Math.round(L / 0.0105))), s = L / n, q = new Float64Array((n + 1) * 3), o = new Float64Array(q.length);
  for (let i = 0, k = 0, a = 0; i <= n; i++) { const t = i * s; while (k < P.length - 2 && a + P[k].distanceTo(P[k + 1]) < t) { a += P[k].distanceTo(P[k + 1]); k++; } const d = P[k].distanceTo(P[k + 1]), u = d ? Math.min(1, (t - a) / d) : 0; for (let c = 0; c < 3; c++) q[i * 3 + c] = P[k].getComponent(c) + (P[k + 1].getComponent(c) - P[k].getComponent(c)) * u; }
  const pin = (i, a, b) => { const d = b.clone().sub(a).normalize(); for (let j = 0; j < 2; j++) { const e = (i ? n - j : j) * 3; q[e] = a.x + d.x * s * j; q[e + 1] = a.y + d.y * s * j; q[e + 2] = a.z + d.z * s * j; } }; pin(0, P[0], P[1]); pin(1, P.at(-1), P.at(-2)); // leaves the plug in a straight line
  const held = hold.map((p) => { let b = 2, bd = 1e9; for (let i = 2; i < n - 1; i++) { const d = (q[i * 3] - p.x) ** 2 + (q[i * 3 + 1] - p.y) ** 2 + (q[i * 3 + 2] - p.z) ** 2; if (d < bd) { bd = d; b = i; } } return [b * 3, p]; }); // where the cable was put by hand
  const near = boxes.filter((b) => { const e = b.rad + 0.05; for (let i = 0; i <= n; i += 3) { const k = i * 3; if ((q[k] - b.cx) ** 2 + (q[k + 1] - b.cy) ** 2 + (q[k + 2] - b.cz) ** 2 < e * e) return true; } return false; });
  const N = hold.length ? 110 : 60, free = N - 45, F = new Float32Array(n + 1); for (let i = 0; i <= n; i++) F[i] = Math.min(1, Math.max(0, (Math.min(i, n - i) - 4) / 8)); // no tension close to the plugs, so the loops there stay wide
  for (let it = 0; it < N; it++) {
    o.set(q); const last = it > N - 8, bend = (last ? 0.4 : 0.9) / 16, pull = last ? 0.02 : it > free && hold.length ? 0.035 : 0.09;
    for (let i = 2; i < n - 1; i++) {
      const k = i * 3, e = pull * F[i]; let mx = 0, my = 0, mz = 0;
      mx = e * ((o[k - 3] + o[k + 3]) / 2 - o[k]) - bend * (o[k - 6] - 4 * o[k - 3] + 6 * o[k] - 4 * o[k + 3] + o[k + 6]); my = e * ((o[k - 2] + o[k + 4]) / 2 - o[k + 1]) - bend * (o[k - 5] - 4 * o[k - 2] + 6 * o[k + 1] - 4 * o[k + 4] + o[k + 7]) - (last ? 0 : 0.0003 * F[i]); mz = e * ((o[k - 1] + o[k + 5]) / 2 - o[k + 2]) - bend * (o[k - 4] - 4 * o[k - 1] + 6 * o[k + 2] - 4 * o[k + 5] + o[k + 8]);
      const tx = o[k + 3] - o[k - 3], ty = o[k + 4] - o[k - 2], tz = o[k + 5] - o[k - 1], tt = tx * tx + ty * ty + tz * tz || 1, f = (0.6 * (((o[k + 3] + o[k - 3]) / 2 - o[k]) * tx + ((o[k + 4] + o[k - 2]) / 2 - o[k + 1]) * ty + ((o[k + 5] + o[k - 1]) / 2 - o[k + 2]) * tz)) / tt; // keeps the points evenly spaced
      q[k] = o[k] + mx + tx * f; q[k + 1] = o[k + 1] + my + ty * f; q[k + 2] = o[k + 2] + mz + tz * f;
    }
    if (it < free) for (const [k, p] of held) { q[k] = p.x; q[k + 2] = p.z; }
    for (let pass = 0; pass < (hold.length ? 5 : 2); pass++) for (let h = 1; h < n; h++) { // too sharp here: open the bend up; plugs themselves stay put
      const i = (it + pass) % 2 ? n - h : h, k = i * 3, ax = q[k] - q[k - 3], ay = q[k + 1] - q[k - 2], az = q[k + 2] - q[k - 1], cx = q[k + 3] - q[k], cy = q[k + 4] - q[k + 1], cz = q[k + 5] - q[k + 2], dx = (cx - ax) / 2, dy = (cy - ay) / 2, dz = (cz - az) / 2, bb = dx * dx + dy * dy + dz * dz, lim = ((ax * ax + ay * ay + az * az) * (cx * cx + cy * cy + cz * cz)) / (4 * R * R); if (bb <= lim) continue;
      const A = i > 2 ? 1 : 0, B = i > 1 && i < n - 1 ? 1 : 0, C = i < n - 2 ? 1 : 0, f = (1 - Math.sqrt(lim / bb)) / (B + (A + C) / 4 || 1); // a lone free neighbour takes the whole correction
      if (B) { q[k] += dx * f; q[k + 1] += dy * f; q[k + 2] += dz * f; } if (A) { q[k - 3] -= dx * f * 0.5; q[k - 2] -= dy * f * 0.5; q[k - 1] -= dz * f * 0.5; } if (C) { q[k + 3] -= dx * f * 0.5; q[k + 4] -= dy * f * 0.5; q[k + 5] -= dz * f * 0.5; }
    }
    for (let i = 2; i < n - 1; i++) { const k = i * 3; if (near.length) pushOut(q, k, near, r); if (q[k + 1] < r) q[k + 1] = r; if (q[k + 2] < zMin + r) q[k + 2] = zMin + r; }
  }
  const gear = near.filter((b) => b.uid); // squeezed between two devices: there is only one way left, over the top
  for (let i = 2; i < n - 1; i++) for (let t = 0; t < 5; t++) { const k = i * 3, x = q[k], y = q[k + 1], z = q[k + 2]; pushOut(q, k, gear, r * 0.6); if (Math.abs(x - q[k]) + Math.abs(y - q[k + 1]) + Math.abs(z - q[k + 2]) < 1e-5) break; if (t === 3) { [q[k], q[k + 2]] = [x, z]; q[k + 1] = Math.max(...gear.filter((b) => Math.hypot(b.cx - x, b.cz - z) < b.rad && !b.under).map((b) => b.mat[13] + b.hr), y) + r; break; } }
  return new Wire(q);
}

/** smallest bend radius of a cable, leaving out the plugs */
function tightest({ q, n }) {
  let R = 1; for (let i = 3; i < n - 2; i++) { const k = i * 3, ax = q[k] - q[k - 3], ay = q[k + 1] - q[k - 2], az = q[k + 2] - q[k - 1], bx = q[k + 3] - q[k], by = q[k + 4] - q[k + 1], bz = q[k + 5] - q[k + 2], a = Math.hypot(ax, ay, az), b = Math.hypot(bx, by, bz); R = Math.min(R, (a + b) / 2 / Math.max(1e-6, Math.hypot(bx / b - ax / a, by / b - ay / a, bz / b - az / a))); }
  return R;
}
// ------------------------------------------------------------ the cables themselves
const GEO = {
  midi: new THREE.CylinderGeometry(0.0062, 0.0062, 0.024, 16), audio: new THREE.CylinderGeometry(0.0043, 0.0043, 0.022, 14), power: new THREE.CylinderGeometry(0.0042, 0.0042, 0.016, 12),
  wall: new THREE.BoxGeometry(0.043, 0.068, 0.036), usb: new THREE.BoxGeometry(0.031, 0.046, 0.03), iec: new THREE.BoxGeometry(0.026, 0.036, 0.026), lamp: new THREE.BoxGeometry(0.024, 0.032, 0.02), grip: new THREE.SphereGeometry(0.0062, 16, 12), outlet: new THREE.CylinderGeometry(0.0195, 0.0195, 0.002, 24), box: new THREE.BoxGeometry(1, 1, 1),
};
const PLUG = { midi: 0.024, audio: 0.022, power: 0.016 }, DROP = { wall: 0.068, usb: 0.046, iec: 0.036, lamp: 0.032 };
const MAT = { black: std({ color: '#17181a' }), adapter: std({ color: '#1d1f21', roughness: 0.7 }), strip: std({ color: '#dcdcd7' }), hole: std({ color: '#b9bab6' }), red: std({ color: '#d8412f', emissive: '#d8412f', emissiveIntensity: 0.5 }), grip: new THREE.MeshBasicMaterial({ color: '#ffb347', toneMapped: false }), hi: new THREE.MeshBasicMaterial({ color: '#ffb347', side: THREE.BackSide, toneMapped: false }) };
const UP = V(0, 1, 0);

export class Cables {
  constructor(studio) { this.st = studio; this.group = new THREE.Group(); this.box = new THREE.Group(); this.group.add(this.box); studio.stage.scene.add(this.group); this.live = new Map(); this.mats = new Map(); this.list = []; this.leads = new Map(); this.sel = ''; this.marked = false; this.dirty = true; this.last = 0; this.took = 0; }
  mark() { this.dirty = true; }
  /** called every frame; while something moves, rebuilding is rationed to what the machine can keep up with */
  tick(now) { if (!this.dirty || !this.st.desk || !this.group.visible) return; if ((this.st.drag || this.st.pull || this.st.haul || this.st.tug) && now - this.last < Math.max(40, this.took * 3)) return; this.last = now; this.update(); }
  mat(c) { if (!this.mats.has(c)) this.mats.set(c, std({ color: c })); return this.mats.get(c); }

  update() {
    this.dirty = false; const t0 = performance.now(), st = this.st, S = st.state; Object.assign(this, linksOf(S)); this.levels = new Map(); this.list = this.links;
    for (const o of st.objs.values()) { o.group.updateWorldMatrix(true, false); for (const f of o.surfaces || []) f?.anchor.updateWorldMatrix(true, false); }
    this.solids(); for (const l of this.links) { l.F = this.frame(l.a, l.b); l.G = l.b ? this.frame(l.b, l.a) : l.F; }
    const X = (i, F) => { const it = st.item(i); return it ? st.objs.get(i).group.getWorldPosition(V()).applyMatrix4(F.inv).x : 0; }; // how far to the right, seen from desk F
    this.outlets(this.links.filter((l) => l.kind === 'power'), X);
    // sockets: cables on the same side of a device sit next to each other, in the order of where they go
    const ends = new Map(); for (const l of this.links) for (const [me, to, F] of [[l.a, l.b, l.F], [l.b, l.a, l.G]]) if (me && l.kind !== 'power') { const k = `${l.kind}:${me}`; ends.has(k) || ends.set(k, []); ends.get(k).push([X(to, F), l.key, to]); }
    for (const e of ends.values()) e.sort((p, q) => p[0] - q[0] || (p[1] < q[1] ? -1 : 1));
    this.ends = ends; const keep = new Set(), lane = { power: 0, audio: 0, midi: 0 };
    for (const l of this.links) {
      const n = lane[l.kind]++, how = [((n % 5) - 2) * 0.0046 + { power: -0.002, audio: 0, midi: 0.002 }[l.kind], n % 3], pts = this.route(l, ...how), shape = pts.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}`).join(';') + this.around(pts), sig = l.color + (this.sel === l.key) + shape;
      keep.add(l.key); const old = this.live.get(l.key); if (old?.sig === sig) { l.path = old.path; continue; } let curve = old?.shape === shape ? old.curve : relax(pts, l.r, BEND[l.kind], this.boxes, st.stage.zWall, l.via);
      // a hand-placed cable may turn the other way round when that gives a softer bend
      if (l.via.length && old?.shape !== shape) for (let best = tightest(curve), k = 1; k < 5 && best < 0.012; k++) { l.alt = k; const c = relax(this.route(l, ...how), l.r, BEND[l.kind], this.boxes, st.stage.zWall, l.via), b = tightest(c); if (b > best) { best = b; curve = c; } }
      if (old) this.free(old); this.live.set(l.key, { ...this.make(l, curve, sig), shape });
    }
    for (const [k, v] of this.live) if (!keep.has(k)) { this.free(v); this.live.delete(k); }
    if (this.sel && !keep.has(this.sel)) st.pickWire('');
    this.took = performance.now() - t0; st.stage.touch(2);
  }
  /** the desk whose back edge a cable of item i uses; things on the floor use the desk of the other end, or the nearest one */
  frame(i, other) { const st = this.st, it = st.item(i), n = st.deskOf(it); if (n >= 0) return st.desks[n]; const m = other ? st.deskOf(st.item(other)) : -1; if (m >= 0) return st.desks[m]; return st.desks[st.nearDesk(...st.footOf(it.p ? st.item(it.p) : it))]; }
  /** a desk with its back right up to the wall */
  walled(F) { return Math.abs(Math.sin(F.plan.r)) < 0.02 && Math.cos(F.plan.r) > 0 && F.plan.z + F.zBack - this.st.stage.zWall < 0.3; }
  /** from a desk's own coordinates to the room, each point once */
  world(F, P) { for (const p of P) if (!p.done) { p.applyMatrix4(F.mat); p.done = true; } return P; }
  /** everything a cable has to stay out of: gear, shelves and the desks themselves */
  solids() {
    const st = this.st, out = (this.boxes = []), c = V();
    const add = (M, w, d, y0, hr, hf, o = {}) => { c.set(0, (y0 + hr) / 2, 0).applyMatrix4(M); out.push({ mat: M.elements, inv: M.clone().invert().elements, w: w / 2, d: d / 2, y0, hr, hf, pad: 0.0015, over: 1, under: true, cx: c.x, cy: c.y, cz: c.z, rad: Math.hypot(w / 2, d / 2, (hr - y0) / 2), ...o }); };
    for (const it of st.state.items) {
      const o = st.objs.get(it.i), r = o.reg, M = o.group.matrixWorld;
      if (r.cat === 'rug' || r.cat === 'wall') continue; if (r.cat === 'stand' || r.hollow) { if (!r.upright) for (const f of o.surfaces || []) if (f) { const [[a, b, e, g]] = f.rects; add(f.anchor.matrixWorld, b - a, g - e, -0.012, 0, 0, { pad: 0.0005 }); } continue; }
      const [w, d, h] = solid(st, it), dev = r.cat === 'device'; add(M, w, d, it.p ? 0 : -0.03, dev ? mm(r.h) : h, dev ? mm(r.front) : h, it.p ? { uid: it.i } : { uid: it.i, under: false, over: 5 });
    }
    for (const D of st.desks) {
    const slab = (x0, x1, y0, y1, z0, z1, o) => add(new THREE.Matrix4().makeTranslation((x0 + x1) / 2, y0, (z0 + z1) / 2).premultiply(D.mat), x1 - x0, z1 - z0, 0, y1 - y0, y1 - y0, { pad: 0.0004, ...o });
    for (const f of D.surf) for (const [a, b, e, g] of f.rects) slab(a, b, f.y - 0.028, f.y, e, g);
    if (D.plan.legs === 'panel') slab(-D.W / 2 + 0.04, D.W / 2 - 0.04, D.y0 - 0.31, D.y0, D.zBack + 0.041, D.zBack + 0.059); if (D.plan.legs === 'square') slab(-D.W / 2 + 0.09, D.W / 2 - 0.09, D.y0 - 0.04, D.y0, D.zBack + 0.05, D.zBack + 0.09);
    }
    for (const b of out) b.sig = [b.cx, b.cy, b.cz, b.w, b.d, b.hr, b.mat[0]].map((v) => v.toFixed(3)).join();
  }
  /** the solids close to a route: as long as those stay the same, so does the cable */
  around(P) { const a = P[0].clone(), b = P[0].clone(); for (const p of P) { a.min(p); b.max(p); } let s = ''; for (const x of this.boxes) { const e = x.rad + 0.08; if (x.cx > a.x - e && x.cx < b.x + e && x.cy > a.y - e && x.cy < b.y + e && x.cz > a.z - e && x.cz < b.z + e) s += x.sig + ';'; } return s; }
  /** free space behind a socket, so plugs don't poke into the gear behind them */
  room(p, d, uid) { const a = V(); for (let t = 0.006; t < 0.07; t += 0.004) { a.copy(p).addScaledVector(d, t); for (const b of this.boxes) { if (b.uid === uid) continue; const m = b.inv, X = m[0] * a.x + m[4] * a.y + m[8] * a.z + m[12], Y = m[1] * a.x + m[5] * a.y + m[9] * a.z + m[13], Z = m[2] * a.x + m[6] * a.y + m[10] * a.z + m[14]; if (Math.abs(X) < b.w && Math.abs(Z) < b.d && Y > b.y0 && Y < Math.max(b.hr, b.hf)) return t; } } return 0.07; }
  free(v) { v.group.removeFromParent(); for (const g of v.own) g.dispose(); }

  /** a power strip under the back of every desk, each plugged into an outlet or into the strip of a desk closer to it */
  outlets(links, X) {
    const b = this.box, D = this.st.desks, st = this.st, zw = st.stage.zWall, r = RAD.iec; for (const c of [...b.children]) c.removeFromParent(); this.onWall = []; const used = new Set();
    const mesh = (to, g, m, x, y, z, s) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); if (s) q.scale.set(...s); q.castShadow = q.receiveShadow = true; to.add(q); return q; };
    /** a black lead; drawn again only when its way changes */
    const lead = (key, P) => { const sig = P.map((p) => p.toArray().map((v) => v.toFixed(3)).join()).join(';') + this.around(P); let o = this.leads.get(key); used.add(key); if (o?.sig !== sig) { o?.geo.dispose(); const c = relax(P, r, BEND.power, this.boxes, zw); o = { sig, len: c.getLength(), geo: new THREE.TubeGeometry(c, Math.min(500, Math.round(c.n * 1.2)), r, 7) }; this.leads.set(key, o); } const m = new THREE.Mesh(o.geo, MAT.black); m.castShadow = true; b.add(m); return m; };
    const R = st.stage.rect, own = st.state.room.outlets, per = D.map((F) => links.filter((l) => l.F === F)), r2 = r * 2; this.sockets = []; this.plugged = new Map(); this.badges = [];
    const gap = (F) => (this.walled(F) ? F.plan.z + F.zBack - zw : 1), rank = (F) => F.plan.z + (this.walled(F) ? 0 : 9), front = D.reduce((a, F) => (rank(F) < rank(a) - 1e-3 ? F : a));
    /** where the lead of desk F leaves the back edge: a place along it, and the spot on the floor below */
    const leave = (F, s) => { const x = s * (F.W / 2 - 0.1), off = Math.min(0.12, gap(F) * 0.5), p = V(x, 0, F.zBack - off).applyMatrix4(F.mat); return { x, off, p: [p.x, p.z] }; };
    const under = (F, o) => o.w === 'floor' && rectsOf(F.plan).some(([a, c, e, f]) => { const [x, z] = toDesk(F.plan, o.p.x, o.p.z); return x > a && x < c && z > e && z < f; });
    let ways; const way = (a, b) => (ways ||= floorWays(st.plans, R))(a, b), foot = (o) => (o.w === 'floor' ? [o.p.x, o.p.z] : [o.p.x + o.n.x * 0.16, o.p.z + o.n.z * 0.16]);
    /** the best way from the strip under desk F to outlet o */
    const plan = (F, o) => {
      const lx = V().copy(o.p).applyMatrix4(F.inv).x; if (o.w === 'back' && this.walled(F) && Math.abs(lx) < F.W / 2 - 0.05) return { how: 'hang', x: lx, len: 0.5 + Math.abs(lx) * 0.6 };
      if (under(F, o)) return { how: 'down', len: 0.6 + Math.abs(lx) }; let best = null; for (const s of [1, -1]) { const q = leave(F, s), w = way(q.p, foot(o)), len = w.len + F.W / 2 + 0.7 + (s < 0 ? 0.15 : 0); if (!best || len < best.len - 1e-6) best = { how: 'floor', ...q, pts: w.pts, len }; } return best;
    };
    /** the outlet that places itself: on the back wall, or under the desk when there is no wall */
    const home = (x) => locate(R.on.back ? { i: 0, w: 'back', a: x, b: 0.3 } : (({ x, z }) => ({ i: 0, w: 'floor', a: x, b: z }))(V(0.15, 0, front.zBack + 0.3).applyMatrix4(front.mat)), R);
    const loose = st.adrift; if (loose) this.sockets = []; else if (own.length && st.state.cables.power) this.sockets = own.map((o) => locate(o, R)).filter(Boolean);
    else if (links.length) { const near = this.walled(front), c = V(near ? Math.min(0.5, front.W * 0.28) : front.W / 2 - 0.1, 0, front.zBack).applyMatrix4(front.mat); this.sockets = [home(c.x)]; }
    const all = this.sockets.length ? this.sockets : links.length ? [{ ...home(0), lost: true }] : [];
    // every desk goes to the outlet you chose, or to the nearest one; desks on the same outlet share it through the strip of the closest desk
    const groups = loose ? D.map((F) => ({ o: { lost: true }, list: per[F.n].length ? [F] : [] })) : all.map((o) => ({ o, list: [] })); if (groups.length && !loose) for (const F of D) if (per[F.n].length) { const g = groups.find((q) => q.o.i && q.o.i === F.plan.plug) || (groups.length < 2 ? groups[0] : groups.map((q) => [plan(F, q.o).len, q]).sort((a, c) => a[0] - c[0])[0][1]); g.list.push(F); }
    for (const { o, list: desks } of groups) {
      const key = `wall:${o.i}`; let socket = null; if (!o.lost) { // the outlet itself
        socket = new THREE.Group(); socket.position.copy(o.p); socket.quaternion.setFromUnitVectors(V(0, 0, 1), o.n); b.add(socket); this.onWall.push(socket); mesh(socket, GEO.box, MAT.strip, 0, 0, 0, [0.082, 0.082, 0.008]); mesh(socket, GEO.outlet, MAT.hole, 0, 0, 0.0045).rotation.x = Math.PI / 2;
        const grab = mesh(socket, GEO.box, MAT.hole, 0, 0, 0.03, [0.15, 0.15, 0.09]); grab.visible = false; o.grab = grab; if (st.sock === (o.i || -1)) mesh(socket, GEO.box, MAT.hi, 0, 0, 0, [0.1, 0.1, 0.02]).castShadow = false;
        const t = badge(String(o.i || 1), st.sock === (o.i || -1)); t.position.set(0, o.w === 'floor' ? 0 : 0.11, o.w === 'floor' ? 0.17 : 0.03); t.visible = this.marked; socket.add(t); o.badge = t; this.badges.push(t);
      }
      if (!desks.length) continue; const routes = new Map(loose ? [] : desks.map((F) => [F, plan(F, o)])), root = loose ? desks[0] : !o.i ? front : desks.reduce((a, F) => (routes.get(F).len < routes.get(a).len - 1e-3 ? F : a)), subs = desks.filter((F) => F !== root);
      if (socket) mesh(socket, GEO.iec, MAT.black, 0, 0, 0.02); let feeds = [];
      for (const F of [...subs, root]) {
        const g = new THREE.Group(); g.applyMatrix4(F.mat); b.add(g); const add = (...a) => mesh(g, ...a), wx = (l) => (l.from ? V().setFromMatrixPosition(l.from.mat).applyMatrix4(F.inv).x : X(l.a, F));
        const list = [...per[F.n], ...(F === root ? subs.map((from) => ({ from })) : [])].sort((p, q) => wx(p) - wx(q)); if (!list.length) continue;
        const max = Math.max(4, Math.floor((F.W - 0.45) / PITCH)), rows = Math.ceil(list.length / max), per1 = Math.ceil(list.length / rows), y = F.y0 - 0.032, L = per1 * PITCH + 0.05; F.tail = [L / 2 + 0.012, y];
        for (let k = 0; k < rows; k++) {
          const part = list.filter((_, i) => i % rows === k), z = F.zBack + 0.17 + k * 0.09; add(GEO.box, MAT.strip, 0.012, y + 0.016, z, [L, 0.03, 0.054]); add(GEO.box, MAT.red, -L / 2 + 0.026, y, z, [0.014, 0.004, 0.022]);
          part.forEach((l, i) => { const x = (i - (part.length - 1) / 2) * PITCH + 0.022, t = l.from ? 'iec' : powerType(st.item(l.a)); l.type = t; l.out = V(x, y - DROP[t], z); add(GEO.outlet, MAT.hole, x, y, z); add(GEO[t], MAT.adapter, x, y - DROP[t] / 2, z); });
        }
        if (F === root) feeds = list.filter((l) => l.from);
      }
      const start = (F, x) => { const [e, y] = F.tail, low = F.y0 - F.under; return this.world(F, [V(e - 0.01, y + 0.014, F.zBack + 0.17), V(e + 0.03, y - 0.01, F.zBack + 0.165), V((e + x) / 2 + 0.03, low - 0.07, F.zBack + 0.08), V(x, low - 0.01, F.zBack - 0.02)]); };
      for (const l of feeds) { // from the strip under another desk to this one
        const F = l.from, o = l.out, xa = Math.min(F.tail[0] + 0.1, F.W / 2 - 0.12), c = this.cross(F, xa, root, null, r, 0), xb = Math.min(root.W / 2 - 0.12, Math.max(0.12 - root.W / 2, o.x + (c.side || 0) * 0.2)), low = root.y0 - root.under;
        lead(`strip:${F.n}`, [...start(F, xa), ...this.cross(F, xa, root, xb, r, 0), ...this.world(root, [V(xb, low - 0.01, root.zBack - 0.014), V((xb + o.x) / 2, Math.min(low, o.y) - 0.07, root.zBack + 0.1), V(o.x, o.y - 0.05, o.z - 0.012), V(o.x, o.y - 0.012, o.z), o.clone()])]);
      }
      if (loose) { this.dangle(root, r, used, mesh, b); continue; }
      if (o.lost) continue; const F = root, go = routes.get(root) || plan(root, o), info = { desks: desks.map((d) => d.n).sort((a, c) => a - c), root: root.n, plugs: desks.reduce((n, d) => n + per[d.n].length, 0), len: 0 }; this.plugged.set(o.i, info);
      if (go.how === 'hang') { // hangs straight down between desk and wall
        const [e, y] = F.tail, P = [...this.world(F, [V(e - 0.01, y + 0.014, F.zBack + 0.17), V(e + 0.03, y - 0.01, F.zBack + 0.165), V((e + go.x) / 2 + 0.03, F.y0 - F.under - 0.13, F.zBack + 0.08)]), ...plugIn(o, r, F.y0 - F.under - 0.1)], sig = P.map((p) => p.toArray().map((v) => v.toFixed(3)).join()).join(';'); let q = this.leads.get(key); used.add(key);
        if (q?.sig !== sig) { q?.geo.dispose(); const c = new THREE.CatmullRomCurve3(P, false, 'centripetal'); q = { sig, len: c.getLength(), geo: new THREE.TubeGeometry(c, 70, r, 7) }; this.leads.set(key, q); } const m = new THREE.Mesh(q.geo, MAT.black); m.castShadow = true; b.add(m); this.onWall.push(m);
      } else {
        let P; if (go.how === 'down') { const [e, y] = F.tail; P = this.world(F, [V(e - 0.01, y + 0.014, F.zBack + 0.17), V(e + 0.035, y - 0.01, F.zBack + 0.17), V(e + 0.07, y * 0.6, F.zBack + 0.18), V(e + 0.07, 0.12, F.zBack + 0.2)]); const q = P.at(-1); P.push(V(q.x + (o.p.x - q.x) * 0.25, r2, q.z + (o.p.z - q.z) * 0.25)); if (Math.hypot(o.p.x - q.x, o.p.z - q.z) > 0.3) P.push(...plugDown(o, r, q.x, q.z)); else { P.splice(-2); P.push(...plugDown(o, r, q.x, q.z).slice(2)); } }
        else { P = [...start(F, go.x), ...this.world(F, [V(go.x, 0.1, F.zBack - go.off * 0.34), V(go.x, r2, F.zBack - go.off)]), ...go.pts.slice(1, -1).map(([x, z]) => V(x, r2, z))]; const q = go.pts.at(-2); P.push(...(o.w === 'floor' ? plugDown(o, r, ...q) : plugIn(o, r))); }
        this.onWall.push(lead(key, P));
      } info.len = this.leads.get(key).len; info.link = subs.reduce((n, d) => n + (this.leads.get(`strip:${d.n}`)?.len || 0), 0);
    }
    for (const [k, o] of this.leads) if (!used.has(k)) { o.geo.dispose(); this.leads.delete(k); } this.wall(st.state.view.room);
  }
  /** outer space has no outlets: the lead of desk F drifts off and ends in a loose plug */
  dangle(F, r, used, mesh, b) {
    const key = `loose:${F.n}`, [e, y] = F.tail, z = F.zBack, x = F.W / 2, q = F.n % 2 ? 0.1 : 0; used.add(key);
    const P = this.world(F, [V(e - 0.01, y + 0.014, z + 0.17), V(e + 0.03, y - 0.01, z + 0.165), V(e + 0.14, y - 0.16, z + 0.02), V(x * 0.55 + e * 0.45, y - 0.4, z - 0.16), V(x - 0.02, y - 0.3 - q, z - 0.3), V(x + 0.1, y - 0.06, z - 0.16), V(x + 0.02, y - 0.02, z + 0.04), V(x + 0.05, y - 0.24, z + 0.12), V(x + 0.28, y - 0.34 + q, z + 0.06), V(x + 0.46, y - 0.16, z + 0.14), V(x + 0.52, y + 0.03, z + 0.24)]);
    const sig = P.map((p) => p.toArray().map((v) => v.toFixed(3)).join()).join(';'), c = new THREE.CatmullRomCurve3(P, false, 'centripetal'); let o = this.leads.get(key); if (o?.sig !== sig) { o?.geo.dispose(); o = { sig, len: c.getLength(), geo: new THREE.TubeGeometry(c, 240, r, 9) }; this.leads.set(key, o); }
    const m = new THREE.Mesh(o.geo, MAT.black), plug = new THREE.Group(); m.castShadow = true; plug.position.copy(P.at(-1)); plug.quaternion.setFromUnitVectors(UP, c.getTangent(1)); b.add(m, plug);
    mesh(plug, GEO.power, MAT.black, 0, 0.004, 0, [1.3, 1.6, 1.3]); mesh(plug, GEO.outlet, MAT.black, 0, 0.03, 0, [0.95, 19, 0.95]); for (const s of [-1, 1]) mesh(plug, GEO.power, MAT.hole, s * 0.0095, 0.058, 0, [0.58, 1.2, 0.58]); this.onWall.push(m, plug);
  }
  /** the two back corners of a pair of desks that are closest together: which end of each, and how far apart */
  corners(A, B) { let best = null; for (const p of [-1, 1]) for (const q of [-1, 1]) { const a = V(p * A.W / 2, 0, A.zBack).applyMatrix4(A.mat), b = V(q * B.W / 2, 0, B.zBack).applyMatrix4(B.mat), gap = a.distanceTo(b), d = gap + 1e-3 * (a.x + b.x); if (!best || d < best.d - 1e-6) best = { p, q, d, gap }; } return best; }
  /** the next desk on the way from A to B: along the backs of desks that stand together, or straight to B when there is no such way */
  hop(A, B) {
    const D = this.st.desks, from = new Map([[B, null]]), todo = [B]; while (todo.length) { const F = todo.shift(); if (F === A) return from.get(A); for (const G of D) if (!from.has(G) && this.corners(F, G).gap < NEAR) { from.set(G, F); todo.push(G); } } return B;
  }
  /** from the back edge of desk A (at xa) to that of desk B: under the edge to the corner, then around the outside, never across the middle */
  cross(A, xa, B, xb, r, off) {
    const hop = this.hop(A, B); if (hop !== B) { const s = this.corners(A, hop).q * (hop.W / 2 - 0.02); return xb === null ? this.cross(hop, s, B, null, r, off) : [...this.cross(A, xa, hop, s, r, off), ...this.cross(hop, s, B, xb, r, off)]; }
    const at = (F, x, y, z) => V(x, y, z).applyMatrix4(F.mat), cx = (F, s) => s * (F.W / 2 - 0.02);
    const { p, q, gap } = this.corners(A, B); if (xb === null) return { side: q };
    const za = A.zBack - 0.028 + off, zb = B.zBack - 0.028 + off, ca = cx(A, p), cb = cx(B, q), ha = A.y0 - 0.05, hb = B.y0 - 0.05, sag = (d) => 0.02 + 0.035 * d, P = [];
    const along = (F, x, c, h, z) => (Math.abs(x - c) > 0.16 ? [at(F, x + (c - x) * 0.5, h - sag(Math.abs(x - c)), z)] : []); P.push(...along(A, xa, ca, ha, za), at(A, ca, ha, za)); const e = P.at(-1), g = at(B, cb, hb, zb);
    if (gap < NEAR) { if (gap > 0.16) { const m = e.clone().lerp(g, 0.5); m.y = Math.min(ha, hb) - 0.03 - 0.07 * gap; P.push(m); } }
    else if (this.st.adrift) { const m = (k, up) => { const v = e.clone().lerp(g, k); v.y += up; return v; }; P.push(m(0.22, -0.13), m(0.5, -0.02), m(0.78, -0.15)); } // no floor to lie on
    else { const fa = at(A, ca + p * 0.24, r * 2, za + 0.12), fb = at(B, cb + q * 0.24, r * 2, zb + 0.12); P.push(at(A, ca, 0.13, za), at(A, ca + p * 0.1, r * 2, za + 0.01), fa, fb, at(B, cb + q * 0.1, r * 2, zb + 0.01), at(B, cb, 0.13, zb)); }
    P.push(g, ...along(B, xb, cb, hb, zb)); for (const v of P) v.done = true; return P;
  }
  /** outlets and the leads to them only make sense with a room around them */
  wall(on) { for (const m of this.onWall || []) m.visible = on; }
  /** numbers at the outlets */
  number(on) { if (this.marked === on) return; this.marked = on; for (const t of this.badges || []) t.visible = on; this.st.stage.look(); }
  /** the outlet under the pointer; its number can be grabbed through whatever stands in front of it */
  pickSocket(ray, limit) {
    if (!this.group.visible || !this.st.state.view.room) return null; let best = null, bd = limit;
    for (const o of this.sockets || []) { if (this.marked) { const h = ray.intersectObject(o.badge, false)[0]; if (h) return o; } o.grab.updateWorldMatrix(true, false); const h = ray.intersectObject(o.grab, false)[0]; if (h && h.distance < bd + 0.06) { bd = h.distance; best = o; } } return best;
  }

  /** from the socket down to the surface the thing stands on */
  exit(it, l, plug, F) {
    const st = this.st, o = st.objs.get(it.i), reg = o.reg, sf = st.surface(it.p, it.s), kind = l.kind, r = RAD[kind], [w, d] = reg.size(it.o).map(mm), P = []; let at, dir = V(0, 0, -1), len = PLUG[kind], bend = 0;
    const e = this.ends.get(`${kind}:${it.i}`) || [], n = Math.max(1, e.length), i = Math.max(0, e.findIndex((x) => x[1] === l.key));
    const top = (u, v) => { const k = v / 100, a = Math.atan((mm(reg.h) - mm(reg.front)) / d); at = V((u / 100 - 0.5) * w, mm(reg.h + (reg.front - reg.h) * k), (k - 0.5) * d); dir = V(0, Math.cos(a), Math.sin(a) * 0.4).normalize(); };
    if (reg.cat === 'device') {
      const c = (BACK[it.t] || PANEL_MIDI[it.t] ? BACK[it.t] || { power: -0.44, audio: -0.16, midi: -0.3 } : { power: 0.32, audio: -0.06, midi: -0.3 })[kind] * w, step = Math.min(0.02, (0.62 * w) / n), hub = kind === 'midi' && n > 2, x = kind === 'midi' && ROW[it.t] ? ROW[it.t][0] + Math.min(i, 20) * ROW[it.t][1] : kind === 'power' ? c : (hub ? -0.06 * w : c) + (i - (n - 1) / 2) * step;
      if (isPedal(it)) { // sockets on the sides: outputs left, inputs right
        const S = PEDAL_PORTS(it.t), o2 = kind === 'audio' && st.item(l.a === it.i ? l.b : l.a), into = (q) => { const [a, b] = q[1].split(':').slice(1).map((n) => st.item(+n)), f = a && b && feeds(a, b); return f ? f[1] === it : isMixer(st.item(q[1].split(':')[1] | 0) || it) && q[1].split(':')[2] === String(it.i); };
        const here = e.find((q) => q[1] === l.key) || [0, l.key], inn = o2 && into(here), same = kind === 'audio' ? e.filter((q) => into(q) === inn) : e, k = Math.max(0, same.findIndex((q) => q[1] === l.key)), list = kind === 'audio' ? (inn ? S.in : S.out) : [S[kind] || S.power], [sd, s, h] = list[k % list.length];
        at = V(sd * mm(S.half), mm(h), sd ? mm(s) - d / 2 : -d / 2); if (sd) { dir = V(sd, 0, 0); bend = sd; } else if (kind === 'midi') at.x = 0.0145;
      } else if (sf.rack) { at = V(x, 0.002, -d / 2 + 0.03); dir = V(0, -1, 0); }
      else if (it.t.startsWith('korg-volca-') && !isMixer(it) && n < 3) top(...{ power: [15.1, 11.5], midi: it.t === 'korg-volca-fm2' ? [65.1 + i * 6.4, 10.8] : [68.2 + i * 7, 14.7], audio: [89.8 - i * 6.2, 11] }[kind]);
      else if (isMixer(it) && kind === 'audio') { const out = l.a === it.i, same = e.filter((x) => (x[1].startsWith(`audio:${it.i}:`)) === out), q = same.findIndex((x) => x[1] === l.key); const S = MIX_PORTS[it.t], to = (x) => { const o = st.item(x), c = REG.get(o.t).cat; return c === 'speaker' || isMixer(o) ? 'main' : o.t === 'headphones' ? 'phones' : isPedal(o) ? 'send' : 'main'; };
        const row = out ? to(l.b) : 'ins', k = out ? same.filter((x) => to(x[1].split(':')[2] | 0) === row).findIndex((x) => x[1] === l.key) : q, [px, py, pz, rear] = S[row][Math.max(0, k) % S[row].length]; at = V(mm(px), mm(py), mm(pz)); dir = rear ? V(0, 0, -1) : V(0, 0.98, 0.2); }
      else if (isMixer(it) && kind === 'power' && Array.isArray(MIX_PORTS[it.t].power)) { at = V(...MIX_PORTS[it.t].power.slice(0, 3).map(mm)); dir = V(0, 1, 0); }
      else if (isMixer(it) && kind === 'power') at = V(MIX_PORTS[it.t].power * w, 0.022, -d / 2);
      else if (DESK[it.t] && (kind !== 'power') && n < 3) { const [m, a] = DESK[it.t]; top(...(kind === 'midi' ? [m[0] + i * 6.6, m[1]] : [a[0] - i * 4.4, a[1]])); }
      else if (DESK[it.t] && kind === 'power') at = V(-0.42 * w, 0.017, -d / 2);
      else if (it.t === 'behringer-model-d' && kind === 'midi' && n < 3) top(9.6 + i * 5.8, 13.4); // its MIDI sockets sit on the panel
      else if (MINI.test(it.t) && n < 2) { const [u, v] = { power: [10.4, 11], midi: [91.3, 11.9], audio: [MINI_OUT[it.t] || 67.5, 11] }[kind]; at = V((u / 100 - 0.5) * w, mm(reg.h), (v / 100 - 0.5) * d); dir = V(0, 1, 0); }
      else if (LEDGE[it.t]?.[kind] && i < 2) { const q = LEDGE[it.t], [u, v] = q[kind]; at = V(((u + i * q.step) / 100 - 0.5) * w, mm(q.y), (v / 100 - 0.5) * d); dir = V(0, 1, 0); }
      else if (MICRO.test(it.t) && n < 2) { const [u, v] = { power: [12, 10.7], midi: [36.7, 10.7], audio: [87.9, 10.7] }[kind]; at = V((u / 100 - 0.5) * w, mm(reg.h), (v / 100 - 0.5) * d); dir = V(0, 1, 0); }
      else if (SIGNAL_OUT[it.t] && kind === 'audio' && n < 2) { const [u, v, t, k] = SIGNAL_OUT[it.t], y0 = reg.h, y1 = reg.front + 14, z0 = mm(t) - d / 2, z1 = d / 2 - mm(k); at = V((u / 100 - 0.5) * w, mm(y0 + ((y1 - y0) * v) / 100), z0 + ((z1 - z0) * v) / 100); dir = V(0, z1 - z0, mm(y0 - y1)).normalize(); if (dir.y < 0.51) dir.set(0, 0.52, 0.854); }
      else if (BACK[it.t] === AIRA && kind === 'audio' && n < 2) top(80.4, 8.2);
      else if (PANEL_MIDI[it.t] && kind === 'midi' && n < 2) top(...PANEL_MIDI[it.t]);
      else at = V(x, BACK[it.t]?.[`${kind}Y`] || BACK[it.t]?.y || Math.min(0.026, mm(reg.h) * 0.5), (BACK[it.t]?.[`${kind}Step`] ?? BACK[it.t]?.step ?? 0) - d / 2);
    } else if (reg.cat === 'speaker') { const h = mm(reg.size(it.o)[2]); at = V((kind === 'power' ? 0.16 : -0.16) * w + (i - (n - 1) / 2) * 0.016, h * (kind === 'power' ? 0.14 : 0.27), -d / 2); }
    else { len = 0; at = it.t === 'screen-27' ? V(0.02, 0.2, -0.05) : it.t === 'laptop' ? V((kind === 'power' ? 1 : -1) * (w / 2 + 0.002), 0.008, 0) : it.t === 'headphones' ? V(-0.069, 0.105, 0) : V(0, 0.007, -solid(st, it)[1] / 2 - 0.001); if (it.t === 'laptop') dir = V(Math.sign(at.x), 0, 0); if (it.t === 'headphones') dir = V(0, -1, -0.1).normalize(); }
    const toF = (m) => F.inv.clone().multiply(m), M = toF(o.group.matrixWorld), W = (p) => p.clone().applyMatrix4(M), zMin = st.deskOf(it) >= 0 || this.walled(F) ? F.zBack - GAP : -99, out = (p) => p.clone().applyMatrix4(F.mat), fix = (p) => { p.z = Math.max(zMin, p.z); return p; }, wd = dir.clone().transformDirection(M), port = W(at);
    const gap = dir.y > 0.5 || !len ? 0.07 : this.room(out(port), wd.clone().transformDirection(F.mat), it.i), full = len; if (len) { len = Math.min(len, Math.max(0.008, gap * 0.36)); plug.push([kind, out(port.clone().addScaledVector(wd, len / 2)), wd.clone().transformDirection(F.mat), len / full]); }
    P.push(port.clone().addScaledVector(wd, len * 0.9), port.clone().addScaledVector(wd, len + 0.012));
    if (it.t === 'laptop') P.push(W(V(at.x * 1.22, r, -0.03)), W(V(at.x * 1.22, r, -d / 2)));
    if (bend) { const q = at.x + bend * (len + Math.min(0.016, Math.max(0.004, gap * 0.3))); P.push(W(V(q, at.y * 0.6, at.z - 0.012)), W(V(q, r, at.z - 0.034)), W(V(q, r, Math.min(at.z - 0.05, -d / 2)))); at.x = q; }
    const over = dir.y > 0.5, back = -d / 2 - 0.022;
    if (over) P.push(W(V(at.x, at.y + 0.066, at.z - 0.004)), W(V(at.x, at.y + 0.076, (at.z + back) / 2 - 0.006)), W(V(at.x, at.y * 0.8, back - 0.012)));
    const y = (s) => s.anchor.getWorldPosition(V()).y;
    if (it.p && st.item(it.p).s < -1) { // on a wall shelf: down along the wall to the floor
      const fm = toF(st.surface(0, st.item(it.p).s).anchor.matrixWorld), q = P.at(-1).clone().applyMatrix4(fm.clone().invert()), PW = (a, b, c) => V(a, b, c).applyMatrix4(fm), g = PW(q.x, 0.03, -r); P.push(PW(q.x, 0.012, q.z + 0.07), PW(q.x, 0.01, q.z * 0.5), PW(q.x, 0.012, -0.12), g); return { P, g, s: -1, y: 0, root: it.p };
    }
    if (it.p) { // down behind the stand, along a post when it is an upright rack
      const po = st.objs.get(it.p), pm = toF(po.group.matrixWorld), pi = pm.clone().invert(), [, pd] = st.dims(st.item(it.p)), q = P.at(-1).clone().applyMatrix4(pi), rear = Math.min(q.z, -pd / 2 - 0.014), x = sf.rack ? (kind === 'power' ? 0.2 : -0.2) + (it.i % 4) * 0.005 : q.x, PW = (a, b, c) => fix(V(a, b, c).applyMatrix4(pm));
      if (sf.rack) P.push(PW((q.x + x) / 2, q.y - 0.02, Math.min(q.z - 0.05, (q.z + rear) / 2)), PW(x, q.y - 0.07, rear + 0.02), PW(x, q.y * 0.5, rear + 0.012), PW(x, 0.05, rear + 0.012)); else P.push(PW(x, q.y * 0.86, rear), PW(x, q.y * 0.3, rear - 0.004));
      const g = PW(x, 0, rear - 0.012), ps = st.surface(0, st.item(it.p).s); g.y = y(ps) + r; P.push(g); return { P: P.map(fix), g, s: st.item(it.p).s, y: y(ps), root: it.p };
    }
    const g = fix(W(V(it.t === 'laptop' ? at.x * 1.15 : at.x, 0, Math.min(at.z, -d / 2) - Math.min(0.052, Math.max(0.012, gap * 0.6))))); g.y = y(sf) + r; P.push(g);
    return { P: P.map(fix), g, s: it.s, y: y(sf), root: it.i };
  }
  level(s) { if (!this.levels.has(s)) this.levels.set(s, new Level(this.st, this.st.surface(0, s), this.st.desks[Math.floor(s / PER)].zBack)); return this.levels.get(s); }
  /** over the surface to the back edge of the desk; returns where it leaves the edge */
  toBack(E, y, off, via, F) {
    const zb = F.zBack; if (E.s === -1) return { P: [V(E.g.x, E.g.y, zb - 0.032 + off)], x: E.g.x, floor: true };
    const L = this.level(E.s), row = Math.floor((zb - L.z0) / CELL) - 1, f = L.field('back', Array.from({ length: L.nx }, (_, i) => [row * L.nx + i, Math.abs(L.x0 + i * CELL) * 14])), T = this.legs(L, E, y, off, via, f);
    const x = Math.min(F.W / 2 - 0.02, Math.max(-F.W / 2 + 0.02, (T.at(-1)?.x ?? E.g.x + off))); if (T.length && !T.at(-1).put) T.pop();
    return { P: [...T, V(x, y, zb + 0.004), V(x, E.y - 0.022, zb - 0.017)], x };
  }

  /** the hand-placed points of a cable on desk level s, in order from a to b */
  via(l, s) {
    if (s === -1) return []; const L = this.level(s), y = this.st.surface(0, s).y + l.r, F = this.st.desks[Math.floor(s / PER)];
    return (this.st.state.cables.via[l.key] || []).flatMap((v, n) => { const p = v[2] === s && L.spot(v[0], v[1], F.zBack + 0.014); if (!p) return []; p.y = y; p.put = true; p.n = n; l.via.push(p); return [p]; });
  }
  /** from the surface behind E, past every hand-placed point, to the source of field f */
  legs(L, E, y, off, via, f) {
    const out = []; let x = E.g.x, z = E.g.z;
    const go = (field, o, end) => { const T = L.trace(field, x, z).slice(1); if (!end) T.pop(); for (const [a, b, h] of T) out.push(V(a + o, h ? E.y + h + 0.014 : y, b + o)); };
    via.forEach((p, i) => { go(L.field(`via:${p.x.toFixed(3)}:${p.z.toFixed(3)}`, [[L.cell(p.x, p.z), 0]]), off + (i % 2 ? 0.007 : 0)); out.push(p); x = p.x; z = p.z; });
    go(f, off + (via.length % 2 ? 0.007 : 0), true); return out;
  }
  /** a point that turns the cable (almost) back on itself becomes a loose loop instead of a kink */
  turns(P, R, alt = 0) {
    if (alt === 2) return P; const out = []; let skip = null; P.forEach((p, i) => {
      if (skip) { if (!p.put && i < P.length - 3 && Math.hypot(p.x - skip.x, p.z - skip.z) < R * 1.8) return; skip = null; }
      const flat = (q) => { const d = V(q.x - p.x, 0, q.z - p.z); return d.lengthSq() > 1e-6 ? d.normalize() : null; }, pick = (s) => { for (let k = i + s; k >= 0 && k < P.length; k += s) if (Math.hypot(P[k].x - p.x, P[k].z - p.z) > R * 1.6) return flat(P[k]); return null; };
      const a = p.put && pick(-1), b = p.put && pick(1); if (!a || !b || a.dot(b) < 0.1) { out.push(p); return; }
      const m = a.clone().add(b).normalize(), t = b.clone().sub(a); if (t.lengthSq() < 0.01) t.set(-m.z, 0, m.x); t.addScaledVector(m, -t.dot(m)).normalize(); if (alt % 2) t.negate(); if (alt > 2) R *= 1.5; const at = (u, v) => p.clone().addScaledVector(m, u * R).addScaledVector(t, v * R);
      while (out.length > 1 && Math.hypot(out.at(-1).x - p.x, out.at(-1).z - p.z) < R * 1.6 && !out.at(-1).put) out.pop();
      out.push(at(1.1, -1), at(0.35, -0.8), p, at(0.35, 0.8), at(1.1, 1)); skip = p;
    }); return out;
  }

  route(l, off, stack) {
    const st = this.st, D = l.F, zb = D.zBack, done = (P) => this.smooth(this.world(D, P), l), plug = (l.plugs = []), r = RAD[l.type === 'iec' && l.kind === 'power' ? 'iec' : l.kind], A = this.exit(st.item(l.a), l, plug, D), ya = A.y + r * (1 + stack * 1.5);
    l.r = r; l.via = []; l.levels = [A.s];
    if (l.kind === 'power') {
      const o = l.out, up = [V(o.x, o.y - 0.05, o.z - 0.012), V(o.x, o.y - 0.012, o.z), o.clone()], b = this.toBack(A, ya, off, this.via(l, A.s), D), lim = D.W / 2 - 0.13, x = Math.min(lim, Math.max(-lim, b.x)), low = D.y0 - D.under;
      if (b.floor) { const e = D.W / 2 - 0.3, q = Math.min(e, Math.max(-e, b.x)) + off * 2; return done([...A.P, ...b.P, V(q, r, zb - 0.03 + off), V(q, 0.06, zb + 0.03 + off), V(q, low * 0.8, zb + 0.07 + off), V(q + (o.x - q) * 0.5, Math.min(low, o.y) - 0.05 - 0.05 * Math.abs(o.x - q), zb + 0.12), ...up]); } // up from the floor as one bundle
      const dist = Math.abs(o.x - x), sag = 0.02 + 0.05 * dist + Math.abs(off) * 3;
      return done([...A.P, ...b.P, V((b.x + x) / 2, (A.y + low) / 2, zb - 0.026 + off), V(x, low, zb - 0.014), V(x + (o.x - x) * 0.12, low - 0.022, zb + 0.045), V(x + (o.x - x) * 0.55, Math.min(low - 0.03, o.y - 0.03) - sag, zb + 0.1 + off), ...up]);
    }
    const G = l.G, B = this.exit(st.item(l.b), l, plug, G), yb = B.y + r * (1 + stack * 1.5), back = [...B.P].reverse(), va = this.via(l, A.s); l.levels.push(B.s);
    if (!va.length && st.item(l.a).p && st.item(l.a).p === st.item(l.b).p) { // both in the same stand: straight across behind it
      const e = st.surface(st.item(l.a).p, st.item(l.a).s).rack ? -3 : -2, a = A.P.slice(0, e), b = B.P.slice(0, e).reverse(), p = a.at(-1), q = b[0]; return done([...a, V((p.x + q.x) / 2, Math.min(p.y, q.y) - 0.025 - 0.1 * Math.abs(p.x - q.x), Math.max(zb - GAP, Math.min(p.z, q.z) - 0.012)), ...b]);
    }
    if (A.s === B.s && A.s !== -1) { // everything is routed from the shared end (mixer or sequencer), so one search serves all its cables
      const flip = this.shared.has(l.a), [F, H] = flip ? [B, A] : [A, B], L = this.level(A.s), t = st.item(H.root), o = st.objs.get(H.root).group, [w, d] = st.dims(t), src = [-0.35, -0.18, 0, 0.18, 0.35].map((k) => { const p = o.localToWorld(V(k * w, 0, -d / 2 - 0.035)).applyMatrix4(D.inv); return [L.cell(p.x, p.z), 0]; });
      const T = this.legs(L, { ...F, y: A.y }, ya, off, flip ? [...va].reverse() : va, L.field(H.root, src)); if (T.length && !T.at(-1).put) T.pop(); if (flip) T.reverse();
      return done([...A.P, ...T, ...back]);
    }
    const a = this.toBack(A, ya, off, va, D), b = this.toBack(B, yb, off, this.via(l, B.s).reverse(), G);
    if (D !== G) return this.smooth([...this.world(D, [...A.P, ...a.P]), ...this.cross(D, a.x, G, b.x, r, off), ...this.world(G, [...b.P.reverse(), ...back])], l);
    const far = Math.abs(a.x - b.x);
    const mid = a.floor && b.floor ? [] : a.floor || b.floor ? [V((a.floor ? b : a).x, Math.max(0.12, (a.floor ? yb : ya) * 0.5), zb - 0.03 + off), V((a.floor ? b : a).x, r * 2, zb - 0.03 + off)] : [V((a.x + b.x) / 2, Math.min(A.y, B.y) - 0.05 - 0.05 * far, zb - 0.028 + off)];
    if (a.floor) mid.reverse(); return done([...A.P, ...a.P, ...mid, ...b.P.reverse(), ...back]);
  }
  /** drop doubles, and give long straight stretches a little slack so they don't look ruled */
  smooth(P, l) {
    if (l.via.length) P = this.turns(P, BEND[l.kind] * 1.15, l.alt);
    const out = [P[0]]; let h = [...l.key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32 - 0.5);
    P.slice(1).forEach((p) => { const q = out.at(-1), d = q.distanceTo(p); if (d < 0.006) return; if (d > 0.14 && Math.abs(p.y - q.y) < 0.02) { const n = Math.min(4, Math.floor(d / 0.12)), s = V(p.z - q.z, 0, q.x - p.x).normalize(); for (let i = 1; i <= n; i++) out.push(q.clone().lerp(p, i / (n + 1)).addScaledVector(s, rnd() * 0.013)); } out.push(p); });
    return out;
  }
  make(l, curve, sig) {
    const g = new THREE.Group(), own = [], n = Math.min(400, Math.round(curve.n * 1.25)), geo = new THREE.TubeGeometry(curve, n, l.r, 7), m = new THREE.Mesh(geo, this.mat(l.color)); m.castShadow = m.receiveShadow = true; g.add(m); own.push(geo);
    if (this.sel === l.key) { const h = new THREE.TubeGeometry(curve, n, l.r + 0.0022, 7); g.add(new THREE.Mesh(h, MAT.hi)); own.push(h); }
    for (const [k, p, d, z] of l.plugs) { const q = new THREE.Mesh(GEO[k], k === 'midi' ? this.mat(l.color) : MAT.black); q.position.copy(p); q.scale.y = z; q.quaternion.setFromUnitVectors(UP, d); q.castShadow = true; g.add(q); }
    if (this.sel === l.key) for (const p of l.via) { const q = new THREE.Mesh(GEO.grip, MAT.grip); q.position.set(p.x, p.y + 0.001, p.z); g.add(q); }
    this.group.add(g); l.path = curve.getPoints(n >> 1); return { group: g, own, sig, curve, path: l.path };
  }
  /** the cable under the pointer, if nothing sits in front of it */
  pick(ray, limit) {
    let best = '', bd = 1e9; this.hit = null; const near = (p) => { const t = p.clone().sub(ray.origin).dot(ray.direction); return [t, ray.distanceToPoint(p)]; };
    for (const l of this.list) for (const p of l.path || []) { const [t, d] = near(p); if (t < limit + 0.012 && d < 0.0045 + t * 0.0035 && d + t * 0.02 < bd) { bd = d + t * 0.02; best = l.key; this.hit = p; } }
    return best;
  }
  /** loose end that follows the pointer while a cable is being drawn */
  preview(from, to, kind) {
    if (this.loose) { this.loose.removeFromParent(); this.loose.geometry.dispose(); this.loose = null; } this.st.stage.touch(); if (!from) return;
    const p = this.st.objs.get(from).group.localToWorld(V(0, mm(REG.get(this.st.item(from).t).size(this.st.item(from).o)[2]) * 0.7, 0)), m = p.clone().lerp(to, 0.5); m.y = Math.max(p.y, to.y) + 0.05 + p.distanceTo(to) * 0.15;
    this.loose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p, m, to), 40, 0.003, 7), this.mat(kind === 'midi' ? '#e5483a' : this.st.state.cables.audioColor)); this.group.add(this.loose);
  }
}
