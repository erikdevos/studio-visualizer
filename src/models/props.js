// Stands, racks, speakers, lamps and extras. Sizes in millimetres, output in metres.
import * as THREE from 'three';
import { wood } from '../scene/textures.js';
import { bar } from '../scene/desk.js';
import { follow } from '../scene/clock.js';
import { Shine } from '../scene/spill.js';
import { finish as made } from '../scene/finish.js';

// What fits where. Every stand has holds(v, options): does a device fit this one? And take(v): the options a new one needs for it, or null.
// v = { t: type, w, d: footprint in mm, u: rack units, mount: has its own rack plate }
const up10 = (x) => Math.ceil(x / 10) * 10;
const mm = (v) => v / 1000;
/** in metres, so a texture needs to know that there are a thousand millimetres in one */
export const std = ({ roughness: k = 0.5, metalness: q = 0, ...o }) => made(new THREE.MeshStandardMaterial(o), { unit: 1000, coat: [k, q >= 0.6 ? 0.9 : q >= 0.35 ? q * 0.5 : q * 0.2, o.map ? 0.1 : q >= 0.6 ? 0.25 : 0.5, q >= 0.6 ? 1 : 0] });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const rbox = (w, h, d, r, m, x = 0, y = 0, z = 0) => { // rounded box standing on y
  const s = new THREE.Shape(), a = w / 2, b = h / 2; r = Math.min(r, a, b);
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const bv = Math.min(0.003, d / 4), g = new THREE.ExtrudeGeometry(s, { depth: d - bv * 2, bevelSize: bv, bevelThickness: bv, bevelOffset: -bv, bevelSegments: 2 }); g.translate(0, 0, -d / 2 + bv);
  return mesh(g, m, x, y + b, z);
};
export const lathe = (pts, m, seg = 40) => mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(mm(x), mm(y))), seg), m);
export const finish = (c) => {
  if (c === 'oak' || c === 'walnut') { const map = wood(...(c === 'oak' ? ['#d2ad79', '#8f6638', 0.9] : ['#8a5c3e', '#38211a', 1])).clone(); map.repeat.set(0.9, 1.6); map.needsUpdate = true; return std({ map, roughness: 0.6 }); }
  return std({ color: c, roughness: 0.45, metalness: 0.15 });
};
export const FIN = ['#1d1e20', '#e9e8e3', 'oak', 'walnut'];

export const PROPS = {};
const add = (id, o) => { PROPS[id] = { id, on: ['desk'], opt: {}, ...o }; };

// ---------------------------------------------------------------- stands & racks
/** tiers: list of [height at front, distance from front, depth] */
const tiered = (tiers, { sides = 0 } = {}) => (o) => {
  const g = new THREE.Group(), W = mm(o.w), tilt = (o.tilt * Math.PI) / 180, m = finish(o.color), steel = finish(o.color.startsWith('#') ? o.color : '#1d1e20'), surfaces = [], D = mm(o.D);
  for (const [y, zf, dep] of tiers) {
    const d = mm(dep), c = Math.cos(tilt), s = Math.sin(tilt), z0 = D / 2 - mm(zf), y0 = mm(y);
    const p = new THREE.Group(); p.position.set(0, y0 + (d / 2) * s, z0 - (d / 2) * c); p.rotation.x = tilt; g.add(p);
    p.add(box(W, 0.004, d, steel, 0, -0.002, 0), box(W, 0.013, 0.003, steel, 0, 0.0045, d / 2 + 0.0015));
    surfaces.push({ pos: p.position.toArray(), tilt, w: W, d });
    if (!sides) for (const x of [-W / 2 + 0.03, W / 2 - 0.03]) { const zb = z0 - d * c, yb = y0 + d * s; g.add(bar([x, 0.004, zb + 0.012], [x, yb - 0.006, zb + 0.012], 0.005, steel, 1), bar([x, 0.004, zb + 0.012], [x, 0.004, z0 - 0.004], 0.004, steel, 1), bar([x, 0.004, z0 - 0.004], [x, Math.max(0.006, y0 - 0.004), z0 - 0.004], 0.004, steel, 1)); }
  }
  if (sides) for (const x of [-W / 2 - 0.007, W / 2 + 0.007]) {
    const L = tiers[tiers.length - 1], hTop = mm(L[0]) + mm(L[2]) * Math.sin(tilt) + 0.05, s = new THREE.Shape();
    s.moveTo(-D / 2, 0); s.lineTo(D / 2, 0); s.lineTo(D / 2, hTop); s.lineTo(D / 2 - 0.11, hTop); s.lineTo(-D / 2, 0.085); s.closePath();
    const q = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false }); q.translate(0, 0, -0.007); q.rotateY(Math.PI / 2); g.add(mesh(q, m, x));
  }
  return { group: g, surfaces };
};
const tierDepth = (tiers, tilt) => Math.max(...tiers.map(([, zf, d]) => zf + d * Math.cos((tilt * Math.PI) / 180))) + 6;
const tierHeight = (tiers, tilt) => Math.max(...tiers.map(([y, , d]) => y + d * Math.sin((tilt * Math.PI) / 180)));
const tierProp = (id, name, note, w, range, tilt, mk, extra = {}) => add(id, {
  name, note, cat: 'stand', opt: { w, tilt, color: '#1d1e20' }, ranges: { w: range, tilt: [0, 45] }, colors: extra.sides ? ['walnut', 'oak', '#1d1e20', '#e9e8e3'] : ['#1d1e20', '#e9e8e3', '#8d9092'], ...extra,
  holds: (v, o) => v.w <= o.w + 4 && v.d <= mk(0)[0][2] + 14,
  take(v) { const o = { w: Math.max(extra.opt?.w || range[0], Math.ceil(v.w) + 2), ...(extra.lean && { tilt: extra.lean(v) }) }; return o.w <= range[1] && v.d > mk(0)[0][2] * 0.45 && this.holds(v, o) ? o : null; },
  size: (o) => [o.w + (extra.sides ? 28 : 0), tierDepth(mk(o.tilt), o.tilt), tierHeight(mk(o.tilt), o.tilt)],
  build: (o) => tiered(mk(o.tilt), extra)({ ...o, D: tierDepth(mk(o.tilt), o.tilt) }),
});
const steps = (n, dep, rise) => (t) => { const c = Math.cos((t * Math.PI) / 180), s = Math.sin((t * Math.PI) / 180); return Array.from({ length: n }, (_, i) => [8 + i * (dep * s + rise), i * (dep * c + 4), dep]); };
// Racks made for one series: a bay per device, in the style of the usual 3D-printed racks. Surface index = column * 8 + tier,
// so gear keeps its bay when tiers or columns are added.
// BAY.back: rear height of wedge-shaped synths; each tier then starts just above the one below, so the panels line up.
const bayDims = (BAY, o) => { const t = (o.tilt * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t), su = BAY.d * c + 3 - (BAY.back ? BAY.back * s * 0.8 : 0), sy = BAY.d * s + (BAY.back ? BAY.back * c + 2 : BAY.rise); return { t, c, s, su, sy, W: o.cols * (BAY.w + BAY.wall) + BAY.wall, D: 5 + (o.tiers - 1) * su + BAY.d * c + 5, H: BAY.lift + (o.tiers - 1) * sy + BAY.d * s + 16 }; };
/** fits(id, options): gear that goes into this rack by itself; anything small enough can be dropped in by hand */
const bayRack = (id, name, note, bay, tilt, colors, fits, gear, more = {}) => { const BASE = { wall: 5, rise: 20, lift: 10, ...bay }, bayOf = (o) => ({ ...BASE, w: BASE.widths?.[o.hp] || BASE.w }); add(id, {
  name, note, fits, gear, cat: 'stand', opt: { ...more.opt, tiers: 3, cols: 1, tilt, color: '#1d1e20', spacers: true }, ranges: { tilt: more.tilt || [10, 60] }, choices: { ...more.choices, tiers: more.tiers || [1, 2, 3, 4], cols: more.cols || [1, 2] }, colors: ['#1d1e20', '#e9e8e3', '#8d9092', ...colors],
  holds: (v, o) => { const b = bayOf(o); return v.w <= b.w + 1 && v.d <= b.d + 1; },
  take(v) { const b = bayOf(this.opt); return this.holds(v, this.opt) && (fits(v.t, this.opt) || (v.w > b.w * 0.6 && v.d > b.d * 0.6)) ? {} : null; },
  size: (o) => { const v = bayDims(bayOf(o), o); return [v.W, v.D, v.H]; },
  build: (o) => {
    const BAY = bayOf(o), v = bayDims(BAY, o), g = new THREE.Group(), m = std({ color: o.color, roughness: 0.72 }), D = mm(v.D), surfaces = [], P = (u, y) => [mm(u) - D / 2, mm(y)];
    const s = new THREE.Shape(); s.moveTo(...P(0, 0));
    for (let i = 0; i < o.tiers; i++) { const u = 5 + i * v.su, y = BAY.lift + i * v.sy; s.lineTo(...P(u - 5, y + 12)); if (!BAY.back) s.lineTo(...P(u + BAY.d * v.c, y + BAY.d * v.s + 16)); }
    s.lineTo(...P(v.D, v.H)); s.lineTo(...P(v.D, 0)); s.closePath();
    if (o.tiers > 1) { const k = new THREE.Path(); k.moveTo(...P(v.D * 0.36, 14)); k.lineTo(...P(v.D - 14, 14)); k.lineTo(...P(v.D - 14, v.H * 0.6)); k.closePath(); s.holes.push(k); }
    for (let c = 0; c <= o.cols; c++) { const q = new THREE.ExtrudeGeometry(s, { depth: mm(BAY.wall), bevelEnabled: false }); q.translate(0, 0, -mm(BAY.wall) / 2); q.rotateY(Math.PI / 2); g.add(mesh(q, m, mm(-v.W / 2 + BAY.wall / 2 + c * (BAY.w + BAY.wall)))); }
    g.add(box(mm(v.W), 0.014, 0.005, m, 0, 0.007, -D / 2 + 0.0025));
    for (let c = 0; c < o.cols; c++) for (let i = 0; i < o.tiers; i++) {
      const x = mm(-v.W / 2 + BAY.wall + BAY.w / 2 + c * (BAY.w + BAY.wall)), d = mm(BAY.d), p = new THREE.Group();
      p.position.set(x, mm(BAY.lift + i * v.sy) + (d / 2) * v.s, D / 2 - mm(5 + i * v.su) - (d / 2) * v.c); p.rotation.x = v.t; g.add(p);
      p.add(box(mm(BAY.w), 0.004, 0.03, m, 0, -0.002, d / 2 - 0.015), box(mm(BAY.w), 0.004, 0.03, m, 0, -0.002, -d / 2 + 0.015), box(mm(BAY.w), 0.014, 0.004, m, 0, 0.003, d / 2 + 0.002));
      surfaces[c * 8 + i] = { pos: p.position.toArray(), tilt: v.t, w: mm(BAY.w), d, bay: true };
      if (o.spacers) { // side blocks for a narrower synth, 1 m wide here; the studio scales them to the gap
        const f = new THREE.Group(), [hf, hr] = BAY.block, q = new THREE.Shape(); f.visible = false;
        q.moveTo(-d / 2, 0); q.lineTo(d / 2, 0); q.lineTo(d / 2, mm(hr)); q.lineTo(-d / 2, mm(hf)); q.closePath();
        const e = new THREE.ExtrudeGeometry(q, { depth: 1, bevelEnabled: false }); e.translate(0, 0, -0.5); e.rotateY(Math.PI / 2);
        for (let k = 0; k < 2; k++) { const b = mesh(e, m); b.userData.noPick = true; f.add(b); }
        p.add(f); surfaces[c * 8 + i].fill = f;
      }
    }
    return { group: g, surfaces };
  },
}); };
bayRack('volca-rack', 'Volca rack', '1 to 4 tiers, up to 3 side by side', { w: 197, d: 119, block: [20, 34] }, 30, ['#d9622b', '#b5432f'], (t) => t.startsWith('korg-volca-'), ['Volca', 'Volcas'], { cols: [1, 2, 3] });
bayRack('mini-rack', 'Behringer Mini rack', 'For Pro-VS, JT, Phara-O, CZ-1, UB-Xa, D and AKS Mini', { w: 197, d: 128, block: [10, 23] }, 30, ['#3b84c9', '#dc5b32'], (t) => /^behringer-.+-mini$/.test(t), ['Mini', 'Minis']);
const DESKTOP = ['crave', 'edge', 'grind', 'spice', 'td-3', 'td-3-mo', 'rd-6'].map((x) => 'behringer-' + x);
bayRack('behringer-rack', 'Behringer desktop rack', 'For Crave, Edge, Grind, Spice, TD-3 and RD-6', { w: 325, d: 170, block: [28, 44] }, 40, ['#e8762a', '#a03a93'], (t) => DESKTOP.includes(t), ['Behringer', 'Behringers']);
const HP70 = ['model-d', 'wasp-deluxe', 'cat'], HP = { 70: HP70, 80: [...HP70, 'k-2', 'pro-800', 'pro-1', 'neutron', 'proton', 'toro', 'jt-2'] };
bayRack('eurorack-stand', 'Eurorack-format rack', 'Mix Model D, Wasp and CAT with K-2, Pro-800, Pro-1, Neutron, Proton, Toro and JT-2', { widths: { 70: 378, 80: 428 }, block: [22, 86], d: 138, back: 97 }, 25, ['#e8762a'], (t, o) => HP[o.hp].some((x) => t === 'behringer-' + x), ['synth', 'synths'], { opt: { hp: 80 }, choices: { hp: [70, 80] }, tiers: [1, 2, 3], tilt: [5, 40] });
const pedal = (v) => /^zoom-|^behringer-[a-z]{2}\d00$/.test(v.t); // foot pedals are not mounted upright
// 19-inch open-frame racks (EIA-310): 1U = 44.45 mm, faceplates 482.6 mm wide. One upright surface, measured down from the top;
// the studio leans every synth so its panel stands vertical, and cuts the faceplates around them.
export const U = 0.04445, PLATE = 0.4826;
const openRack = (id, name, note, { on, us, u, depth, foot, slim }) => {
  const H = (o) => foot + o.u * U * 1000 + (slim ? 4 : 30), W = slim ? 486 : 520;
  add(id, {
    name, note, on, cat: 'stand', upright: true, slim, gear: ['synth', 'synths'], opt: { u, blanks: false, color: '#3b3e42' }, choices: { u: us }, colors: ['#3b3e42', '#1d1e20', '#8d9092', '#e9e8e3', '#b5432f'],
    holds: (v, o) => (v.mount || (v.w <= 451 && !pedal(v))) && v.u <= o.u,
    take: (v) => { const n = us.find((x) => x >= (slim || (v.mount && u < 20) ? v.u : Math.max(u, v.u))); return n && (v.mount || (v.w <= 451 && !pedal(v))) ? { u: n } : null; },
    size: (o) => [W, depth, H(o)],
    build: (o) => {
      const g = new THREE.Group(), m = std({ color: o.color, metalness: 0.25, roughness: 0.5 }), dark = std({ color: '#050505', roughness: 0.9 }), h = mm(H(o)), D = mm(depth), y0 = mm(foot), hr = o.u * U, zf = D / 2 - (slim ? 0.025 : 0.02), zb = -D / 2 + 0.01;
      if (slim) { // two posts of angle steel on flat feet, tied together low at the back; the gear hangs behind the posts
        for (const x of [-1, 1]) {
          g.add(box(0.02, h - 0.006, 0.003, m, x * 0.2325, h / 2 + 0.003, zf - 0.0015), box(0.003, h - 0.006, 0.03, m, x * 0.241, h / 2 + 0.003, zf - 0.015), box(0.03, 0.005, D, m, x * 0.2275, 0.0055, 0));
          for (const z of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.003, 20), dark, x * 0.2275, 0.0015, z * (D / 2 - 0.014)));
          const gusset = new THREE.Shape(); gusset.moveTo(0, 0); gusset.lineTo(-0.07, 0); gusset.lineTo(0, 0.07); gusset.closePath(); // stiffens the corner of post and foot
          const s = mesh(new THREE.ExtrudeGeometry(gusset, { depth: 0.003, bevelEnabled: false }), m, x * 0.241 + 0.0015, 0.008, zf - 0.03); s.rotation.y = -Math.PI / 2; g.add(s);
        }
        g.add(box(0.455, 0.005, 0.022, m, 0, 0.0055, zb + 0.012));
      } else for (const x of [-1, 1]) {
        for (const [z, k] of [[zf, 1], [zb, -1]]) g.add(box(0.028, h - 0.02, 0.003, m, x * 0.239, h / 2, z - k * 0.0015), box(0.003, h - 0.02, 0.042, m, x * 0.2535, h / 2, z - k * 0.021));
        for (const y of [h - 0.018, y0 - 0.012]) g.add(box(0.004, 0.034, D - 0.04, m, x * 0.2555, y, 0));
        if (o.u > 20) g.add(box(0.004, 0.034, D - 0.04, m, x * 0.2555, h / 2, 0));
        g.add(box(0.045, 0.02, D, m, x * 0.2375, foot > 60 ? 0.07 : 0.01, 0));
        if (foot > 60) for (const z of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.024, 24), dark, x * 0.2375, 0.029, z * (D / 2 - 0.035)); w.rotation.z = Math.PI / 2; g.add(w, box(0.034, 0.012, 0.034, m, x * 0.2375, 0.06, z * (D / 2 - 0.035))); }
      }
      if (!slim) for (const z of [zf - 0.002, zb + 0.002]) g.add(box(0.51, 0.028, 0.004, m, 0, h - 0.015, z), box(0.51, 0.028, 0.004, m, 0, y0 - 0.015, z));
      const holes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0085, 0.0085, 0.001), dark, o.u * 6), M = new THREE.Matrix4(); let n = 0;
      for (let i = 0; i < o.u; i++) for (const y of [0.00635, 0.02223, 0.0381]) for (const x of [-0.2325, 0.2325]) holes.setMatrixAt(n++, M.makeTranslation(x, y0 + i * U + y, zf));
      holes.userData.noPick = true; g.add(holes);
      const plates = new THREE.Group(); plates.userData.mat = std({ color: new THREE.Color(o.color).lerp(new THREE.Color('#8d9092'), 0.14), metalness: 0.3, roughness: 0.55 }); plates.userData.screw = std({ color: '#c9ccce', metalness: 0.7, roughness: 0.3 });
      return { group: g, surfaces: [{ pos: [0, y0 + hr, zf], tilt: Math.PI / 2, w: 0.45, d: hr, rack: plates }] };
    },
  });
};
openRack('rack-slim', '19″ upright rack, slim', 'Two steel posts, only 13 cm deep', { on: ['desk'], us: [4, 6, 8, 9, 12], u: 8, depth: 130, foot: 20, slim: true });
openRack('rack-desktop', '19″ upright rack', 'Open steel frame for on the desk', { on: ['desk', 'floor'], us: [6, 8, 9, 12, 16], u: 9, depth: 300, foot: 40 });
openRack('rack-floor', '19″ upright rack, floor', 'Open steel frame on wheels', { on: ['floor'], us: [16, 24, 32, 42], u: 24, depth: 500, foot: 110 });
tierProp('stand-single', 'Angled stand', 'One small synth', 200, [130, 420], 25, steps(1, 125, 0));
tierProp('stand-wide', 'Angled stand, wide', 'One desktop synth', 330, [250, 600], 25, steps(1, 172, 0));
tierProp('stand-large', 'Angled stand, large', 'One big synth, such as the 2600', 500, [400, 800], 25, steps(1, 362, 0), { ranges: { w: [400, 800], tilt: [0, 70] }, lean: (v) => (v.mount ? 50 : 20) });
tierProp('stand-2', '2-tier stand', 'Stepped shelves', 400, [200, 800], 20, steps(2, 172, 45));
tierProp('stand-3', '3-tier stand', 'Stepped shelves', 400, [200, 800], 20, steps(3, 135, 45));
tierProp('rack-3', '19″ desktop rack', 'Three shelves, wooden sides', 482, [400, 800], 22, () => [0, 1, 2].map((i) => [10 + i * 132, i * 62, 172]), { sides: 1, opt: { w: 482, tilt: 22, color: 'walnut' } });

add('riser', {
  name: 'Desk riser', note: 'Room for gear underneath', cat: 'stand', opt: { w: 900, h: 110, color: 'oak' }, ranges: { w: [300, 1600], h: [60, 250] }, colors: FIN,
  holds: (v, o) => v.w <= o.w && v.d <= 274, take(v) { const o = { w: Math.max(300, up10(v.w + 20)) }; return this.holds(v, o) ? o : null; },
  size: (o) => [o.w, 260, o.h], clear: (o) => o.h - 20,
  build: (o) => { const g = new THREE.Group(), W = mm(o.w), h = mm(o.h), m = finish(o.color), k = std({ color: '#1d1e20', metalness: 0.5 }); g.add(rbox(W, 0.018, 0.26, 0.004, m, 0, h - 0.018, 0)); for (const x of [-W / 2 + 0.03, W / 2 - 0.03]) for (const z of [-0.1, 0.1]) g.add(box(0.016, h - 0.018, 0.016, k, x, (h - 0.018) / 2, z)); return { group: g, surfaces: [{ pos: [0, h, 0], tilt: 0, w: W, d: 0.26 }] }; },
});
add('key-tier', {
  name: 'Keyboard bridge', note: 'Raised, tilted second level', cat: 'stand', opt: { w: 900, h: 190, tilt: 12, color: '#1d1e20' }, ranges: { w: [500, 1300], h: [120, 300], tilt: [0, 30] }, colors: ['#1d1e20', '#e9e8e3', '#8d9092'],
  holds: (v, o) => v.w <= o.w && v.d <= 330, take(v) { const o = { w: Math.max(500, up10(v.w + 20)) }; return v.w > 340 && o.w <= 1300 && this.holds(v, o) ? o : null; },
  size: (o) => [o.w, 300, o.h + 60], clear: (o) => o.h - 15,
  build: (o) => { const g = new THREE.Group(), W = mm(o.w), h = mm(o.h), t = (o.tilt * Math.PI) / 180, k = std({ color: o.color, metalness: 0.4 }), d = 0.3; const p = new THREE.Group(); p.position.set(0, h + (d / 2) * Math.sin(t), 0); p.rotation.x = t; g.add(p); p.add(box(W, 0.012, 0.03, k, 0, -0.006, 0.1), box(W, 0.012, 0.03, k, 0, -0.006, -0.1)); for (const x of [-W / 2 + 0.02, W / 2 - 0.02]) { p.add(box(0.03, 0.012, d, k, x, -0.006, 0), box(0.03, 0.03, 0.006, k, x, 0.009, d / 2)); g.add(bar([x, 0, 0], [x, h + (d / 2) * Math.sin(t), 0], 0.012, k, 1), bar([x, 0.006, -0.14], [x, 0.006, 0.14], 0.01, k, 1)); } return { group: g, surfaces: [{ pos: p.position.toArray(), tilt: t, w: W, d }] }; },
});
add('speaker-pad', {
  name: 'Speaker riser', note: 'Lifts a monitor to ear height', cat: 'stand', opt: { w: 220, h: 160, color: '#1d1e20' }, ranges: { w: [160, 340], h: [40, 300] }, colors: FIN,
  size: (o) => [o.w, 260, o.h],
  build: (o) => { const g = new THREE.Group(), W = mm(o.w), h = mm(o.h), m = finish(o.color), k = std({ color: '#1d1e20', metalness: 0.4 }); g.add(rbox(W, 0.012, 0.26, 0.004, m, 0, h - 0.012, 0), rbox(W * 0.8, 0.012, 0.2, 0.004, m)); g.add(bar([0, 0.012, 0], [0, h - 0.012, 0], 0.024, k)); return { group: g, surfaces: [{ pos: [0, h, 0], tilt: 0, w: W, d: 0.26 }] }; },
});
add('floor-stand', {
  name: 'Floor speaker stand', note: 'Stands beside the desk', cat: 'stand', on: ['floor'], opt: { w: 260, h: 950, color: '#1d1e20' }, ranges: { h: [600, 1300] }, colors: FIN,
  size: (o) => [o.w, 300, o.h],
  build: (o) => { const g = new THREE.Group(), W = mm(o.w), h = mm(o.h), m = finish(o.color), k = std({ color: '#1d1e20', metalness: 0.4 }); g.add(rbox(W, 0.012, 0.28, 0.004, m, 0, h - 0.012, 0), rbox(W * 1.05, 0.016, 0.3, 0.004, k)); g.add(bar([0, 0.012, 0], [0, h - 0.012, 0], 0.028, k)); return { group: g, surfaces: [{ pos: [0, h, 0], tilt: 0, w: W, d: 0.28 }] }; },
});

// ---------------------------------------------------------------- speakers
const speaker = (id, name, w, h, d, inch, on = ['desk']) => add(id, {
  name, note: `${inch}″ woofer`, cat: 'speaker', on, pair: inch < 10, opt: { color: '#1e1f21', cone: '#26282b' }, colors: ['#1e1f21', '#eceae4', '#7d8286', 'walnut', '#c8402f'], cones: ['#26282b', '#eceae4', '#e6b72e', '#b8673a'],
  size: () => [w, d, h],
  build: (o) => {
    const g = new THREE.Group(), W = mm(w), H = mm(h), D = mm(d), cab = finish(o.color), blk = std({ color: '#131415', roughness: 0.7 }), cone = std({ color: o.cone, roughness: 0.75, side: 2 }), sub = inch >= 10;
    g.add(rbox(W, H - 0.004, D, 0.012, cab, 0, 0.004, 0));
    const face = new THREE.Group(); face.position.z = D / 2 + 0.0005; g.add(face);
    const put = (m, x, y) => { m.rotation.x = Math.PI / 2; m.position.set(x, y, 0); face.add(m); return m; };
    const r = Math.min(inch * 12.7 * 0.98, w * 0.44), wy = mm(sub ? h / 2 : r + h * 0.085);
    put(lathe([[r + 5, 0], [r + 5, 3], [r + 1, 4], [r, 2]], blk), 0, wy);
    put(lathe([[r, 2.5], [r * 0.95, 6], [r * 0.86, 5], [r * 0.84, 2.6]], blk), 0, wy);
    put(lathe([[r * 0.84, 2.6], [r * 0.5, 0.9], [r * 0.3, 0.6]], cone), 0, wy);
    put(lathe([[r * 0.33, 0.6], [r * 0.27, 5], [r * 0.12, 8.4], [0, 9]], cone), 0, wy);
    if (!sub) {
      const ty = mm(h) - mm(r * 0.62 + h * 0.07), tr = r * 0.62;
      put(lathe([[tr, 0], [tr, 2.4], [tr * 0.92, 2.6], [tr * 0.35, 0.8]], blk), 0, ty);
      put(lathe([[13, 0.8], [11, 4], [5, 7], [0, 7.6]], std({ color: '#b9bcbf', metalness: 0.7, roughness: 0.3 })), 0, ty);
      const led = mesh(new THREE.CircleGeometry(0.0022, 12), follow(new THREE.MeshBasicMaterial({ color: '#7fd0ff' })), W * 0.4, mm(h * 0.045), 0.001); face.add(led);
      face.add(box(W * 0.46, mm(h * 0.028), 0.001, std({ color: '#050505' }), 0, mm(h * 0.045), 0));
    }
    return { group: g };
  },
});
speaker('monitor-3', 'Compact monitor', 141, 210, 162, 3.5);
speaker('monitor-5', 'Studio monitor', 185, 285, 230, 5);
speaker('monitor-7', 'Studio monitor L', 220, 330, 270, 7);
speaker('monitor-8', 'Studio monitor XL', 250, 390, 300, 8);
speaker('sub-10', 'Subwoofer', 330, 360, 380, 10, ['floor']);

// ---------------------------------------------------------------- lamps
export const WARM = ['#ffc58a', '#fff1dc', '#ff7a3d', '#ff3f6e', '#7a5cff', '#2fb8ff', '#3ee6a0'];
const glow = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
const bulb = (o, k = 1.6) => (o.on ? glow(o.light, 0.5 + k * o.power) : std({ color: '#d8d6cf', roughness: 0.4 }));
const lamp = (id, o) => add(id, { cat: 'lamp', lights: WARM, ...o, opt: { on: true, power: 0.6, light: '#ffc58a', ...o.opt } });
lamp('lamp-arm', {
  name: 'Desk lamp', note: 'Adjustable arm, casts shadows', opt: { color: '#1d1e20', reach: 320 }, ranges: { reach: [150, 480] }, colors: ['#1d1e20', '#eceae4', '#c8402f', '#3f6b57', '#d9a441'], shadow: 1,
  size: () => [160, 160, 480],
  build: (o) => {
    const g = new THREE.Group(), m = std({ color: o.color, roughness: 0.4, metalness: 0.2 }), br = std({ color: '#b9bcbf', metalness: 0.8, roughness: 0.3 }), R = mm(o.reach), y1 = 0.3, y2 = 0.46;
    g.add(lathe([[0, 0], [78, 0], [80, 4], [78, 14], [14, 18], [0, 18]], m));
    const A = [0, 0.016, 0], B = [0, y1, -0.13], C = [0, y2, R - 0.06];
    for (const s of [-0.012, 0.012]) g.add(bar([s, A[1], 0], [s, B[1], B[2]], 0.004, m), bar([s, B[1], B[2]], [s, C[1], C[2]], 0.004, m));
    for (const p of [A, B, C]) { const j = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.034, 16), br, ...p); j.rotation.z = Math.PI / 2; if (p !== A) g.add(j); }
    const head = new THREE.Group(); head.position.set(0, y2 - 0.005, R); head.rotation.x = 0.12; g.add(head);
    const sh = lathe([[18, 40], [26, 38], [34, 12], [74, -50], [72, -50], [32, 11]], std({ color: o.color, roughness: 0.4, side: 2 })); sh.castShadow = false; head.add(sh);
    const b = mesh(new THREE.SphereGeometry(0.026, 20, 14), bulb(o), 0, -0.018, 0); b.castShadow = false; head.add(b); head.add(bar([0, 0.03, 0], [0, 0.03, -0.06], 0.006, m));
    let light; if (o.on) { light = new THREE.SpotLight(o.light, 0.8 * o.power + 0.06, 2.6, 1.02, 0.55, 1.6); light.position.set(0, -0.03, 0); light.target.position.set(0, -0.6, 0.02); head.add(light, light.target); light.shadow.mapSize.set(1024, 1024); light.shadow.camera.near = 0.04; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.003; }
    return { group: g, light };
  },
});
lamp('lamp-globe', {
  name: 'Globe lamp', note: 'Soft all-round light', opt: { color: '#d9a441' }, colors: ['#d9a441', '#1d1e20', '#eceae4'], size: () => [170, 170, 215],
  build: (o) => { const g = new THREE.Group(), m = std({ color: o.color, metalness: 0.7, roughness: 0.3 }); g.add(lathe([[0, 0], [52, 0], [52, 10], [24, 16], [20, 44], [32, 52], [0, 52]], m)); const b = mesh(new THREE.SphereGeometry(0.083, 32, 24), bulb(o, 0.9), 0, 0.13, 0); b.castShadow = false; g.add(b); let light; if (o.on) { light = new THREE.PointLight(o.light, 0.42 * o.power, 3.2, 1.7); light.position.set(0, 0.2, 0.0); g.add(light); } return { group: g, light }; },
});
lamp('lamp-tube', {
  name: 'LED tube', note: 'Colour accent light', opt: { light: '#ff3f6e', color: '#1d1e20', h: 420 }, ranges: { h: [250, 900] }, colors: ['#1d1e20', '#eceae4'], size: (o) => [90, 90, o.h],
  build: (o) => { const g = new THREE.Group(), h = mm(o.h), m = std({ color: o.color, metalness: 0.3 }); g.add(lathe([[0, 0], [44, 0], [45, 8], [16, 14], [0, 14]], m)); const b = mesh(new THREE.CapsuleGeometry(0.011, h - 0.045, 6, 16), bulb(o, 1.2), 0, h / 2 + 0.006, 0); b.castShadow = false; g.add(b); let light; if (o.on) { light = new THREE.PointLight(o.light, 0.55 * o.power, 3.2, 1.6); light.position.set(0, h * 0.6, 0); g.add(light); } return { group: g, light }; },
});
lamp('lamp-floor', {
  name: 'Floor lamp', note: 'Lights the whole corner', on: ['floor'], opt: { color: '#1d1e20', h: 1650 }, ranges: { h: [1200, 1900] }, colors: ['#1d1e20', '#eceae4', '#d9a441'], size: (o) => [320, 320, o.h], shadow: 1,
  build: (o) => { const g = new THREE.Group(), h = mm(o.h), m = std({ color: o.color, metalness: 0.4, roughness: 0.4 }); g.add(lathe([[0, 0], [138, 0], [140, 8], [16, 20], [0, 20]], m)); g.add(bar([0, 0.02, 0], [0, h - 0.12, 0], 0.009, m)); const s = mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.24, 40, 1, true), o.on ? new THREE.MeshBasicMaterial({ color: new THREE.Color(o.light).multiplyScalar(0.55 + o.power * 0.5), side: 2 }) : std({ color: '#e8e2d2', side: 2, roughness: 0.9 }), 0, h - 0.12, 0); s.castShadow = false; g.add(s); let light; if (o.on) { light = new THREE.SpotLight(o.light, 5 * o.power, 5, 1.15, 0.8, 1.6); light.position.set(0, h - 0.1, 0); light.target.position.set(0, 0, 0); g.add(light, light.target); light.shadow.mapSize.set(1024, 1024); light.shadow.camera.near = 0.2; light.shadow.bias = -0.0008; const up = new THREE.PointLight(o.light, 0.7 * o.power, 3, 1.6); up.position.set(0, h + 0.06, 0); g.add(up); } return { group: g, light }; },
});

// ---------------------------------------------------------------- extras
const screenTex = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 768; c.height = 432; const g = c.getContext('2d'); g.fillStyle = '#1b1d20'; g.fillRect(0, 0, 768, 432); g.fillStyle = '#26292d'; g.fillRect(0, 0, 768, 26); g.fillRect(0, 26, 110, 270); const P = ['#d8412f', '#e98a2b', '#e8c53a', '#8fb35a', '#4b8fd6', '#a63f99', '#3ea58a', '#c9aa7e']; for (let r = 0; r < 8; r++) { g.fillStyle = P[r]; g.fillRect(4, 32 + r * 33, 6, 27); g.fillStyle = '#8a8f94'; g.fillRect(18, 40 + r * 33, 52, 4); let x = 114; while (x < 760) { const w = 30 + ((r * 53 + x * 7) % 5) * 26, on = (x * 3 + r * 17) % 7 > 1; if (on) { g.globalAlpha = 0.85; g.fillStyle = P[r]; g.fillRect(x, 32 + r * 33, w - 3, 27); g.globalAlpha = 0.5; g.fillStyle = '#111'; for (let i = 3; i < w - 6; i += 3) { const h = 3 + Math.abs(Math.sin(i * 0.7 + r) * 16); g.fillRect(x + i, 46 + r * 33 - h / 2, 1.5, h); } g.globalAlpha = 1; } x += w; } } for (let i = 0; i < 14; i++) { g.fillStyle = '#26292d'; g.fillRect(6 + i * 54, 304, 50, 122); g.fillStyle = '#3ea58a'; const h = 20 + ((i * 37) % 70); g.fillRect(44 + i * 54, 420 - h, 6, h); g.fillStyle = '#c9ccd0'; g.fillRect(18 + i * 54, 400 - h * 0.8, 16, 6); } g.fillStyle = '#fff'; g.fillRect(372, 26, 1.5, 270); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const display = (w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), follow(new THREE.MeshBasicMaterial({ map: screenTex(), color: '#c4c4c4' }))); m.geometry.shine = new Shine(); m.geometry.shine.add([0, 0, 0], [0, 0, 1], [0.7, 0.85, 1], w * h * 0.55, { rest: 1 }); return m; };
add('screen-27', { name: 'Monitor screen', note: 'Showing your DAW', cat: 'extra', opt: { w: 610, color: '#1d1e20' }, ranges: { w: [480, 900] }, colors: ['#1d1e20', '#b9bcbf'], size: (o) => [o.w, 200, o.w * 0.58 + 120],
  build: (o) => { const g = new THREE.Group(), W = mm(o.w), H = W * 0.58, m = std({ color: o.color, metalness: 0.4 }); g.add(rbox(0.24, 0.01, 0.19, 0.004, m), rbox(0.05, 0.25, 0.016, 0.004, m, 0, 0.01, -0.05)); g.add(rbox(W, H, 0.028, 0.006, m, 0, 0.115, -0.02)); const s = display(W - 0.014, H - 0.016); s.position.set(0, 0.115 + H / 2, -0.0052); g.add(s); return { group: g }; } });
add('laptop', { name: 'Laptop', note: '14-inch', cat: 'extra', opt: { color: '#8d9092' }, colors: ['#8d9092', '#1d1e20'], size: () => [312, 290, 215],
  build: (o) => { const g = new THREE.Group(), m = std({ color: o.color, metalness: 0.7, roughness: 0.38 }), k = std({ color: '#111214' }); const base = new THREE.Group(); base.position.z = 0.035; g.add(base); base.add(rbox(0.312, 0.014, 0.22, 0.004, m)); base.add(box(0.27, 0.001, 0.1, k, 0, 0.0145, -0.035), box(0.12, 0.0008, 0.07, std({ color: '#777a7c', metalness: 0.6 }), 0, 0.0145, 0.066)); const lid = new THREE.Group(); lid.position.set(0, 0.012, -0.108); lid.rotation.x = -0.32; base.add(lid); lid.add(rbox(0.312, 0.21, 0.006, 0.006, m)); const s = display(0.298, 0.188); s.position.set(0, 0.108, 0.0035); lid.add(s); return { group: g }; } });
add('headphones', { name: 'Headphones on stand', note: '', cat: 'extra', opt: { color: '#1d1e20' }, colors: ['#1d1e20', '#eceae4', '#c8402f'], size: () => [170, 120, 270],
  build: (o) => { const g = new THREE.Group(), m = std({ color: '#1d1e20', metalness: 0.4 }), c = std({ color: o.color, roughness: 0.6 }); g.add(lathe([[0, 0], [58, 0], [58, 8], [0, 10]], m), bar([0, 0.01, 0], [0, 0.252, 0], 0.006, m)); const arc = mesh(new THREE.TorusGeometry(0.075, 0.008, 12, 40, Math.PI), c, 0, 0.18, 0); arc.scale.set(1, 1, 1.8); g.add(arc); for (const s of [-1, 1]) { const e = mesh(new THREE.CylinderGeometry(0.041, 0.043, 0.034, 32), c, s * 0.069, 0.145, 0); e.rotation.z = Math.PI / 2; e.scale.x = 1.15; g.add(e); } return { group: g }; } });
