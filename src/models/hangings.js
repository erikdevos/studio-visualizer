// More for on the walls: a shelf, a clock, record covers, a guitar hanger and string lights. Posters are in furnish.js, the neon
// sign and the window have files of their own. `level` = it can't be turned, `at` = the height it goes to by itself, in metres.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FIN, WARM, finish, lathe, std } from './props.js';
import { bar } from '../scene/desk.js';
import { add, board, hung, pack, part, rng, shining } from './craft.js';
import { GUITARS, electric } from './furniture.js';

const mm = (v) => v / 1000, hang = (id, o) => add(id, { cat: 'wall', on: ['wall'], level: true, ...o });

hang('wall-shelf', {
  name: 'Wall shelf', note: 'For plants, books and small gear', opt: { w: 900, d: 220, color: 'oak' }, ranges: { w: [300, 2000], d: [120, 360] }, colors: FIN, size: (o) => [o.w, 170, o.d],
  build: (o) => {
    const g = new THREE.Group(), W = mm(o.w), D = mm(o.d), m = finish(o.color), k = std({ color: '#1b1c1e', roughness: 0.5, metalness: 0.3 }), y = 0.085, T = 0.026, n = W > 1.35 ? 3 : 2, in0 = Math.min(0.16, W * 0.2); g.add(board(W, T, D, m, 0, y - T / 2, D / 2, 0.003));
    for (let i = 0; i < n; i++) { const x = -W / 2 + in0 + (i * (W - in0 * 2)) / (n - 1), b = y - T; g.add(part(new THREE.BoxGeometry(0.028, 0.14, 0.004), k, x, b - 0.07, 0.002), part(new THREE.BoxGeometry(0.028, 0.004, D - 0.03), k, x, b - 0.002, (D - 0.03) / 2), bar([x, b - 0.125, 0.004], [x, b - 0.004, D - 0.05], 0.005, k)); for (const q of [0.03, 0.115]) g.add(part(new THREE.SphereGeometry(0.005, 12, 8).scale(1, 1, 0.5), k, x, b - q, 0.004)); }
    return hung(pack(g), [[W, D, 0, y, 0]]);
  },
});

// ---------------------------------------------------------------- clock
const FACES = { White: { sw: ['#f6f4ee', '#1d1e20'], face: '#f6f4ee', ink: '#1d1e20', rim: '#1d1e20', hand: '#1d1e20' }, Black: { sw: ['#1f2022', '#e9e6dd'], face: '#1f2022', ink: '#e9e6dd', rim: '#1f2022', hand: '#e9e6dd' }, Oak: { sw: ['#c9a26d', '#f6f4ee'], face: '#c9a26d', wood: 1, ink: '#3a2718', rim: 'oak', hand: '#2a1c12' }, Mint: { sw: ['#a9cdbf', '#e0603c'], face: '#a9cdbf', ink: '#2d4a44', rim: '#e9e8e3', hand: '#e0603c' } };
const faces = new Map(), face = (id) => {
  if (faces.has(id)) return faces.get(id); const c = document.createElement('canvas'), g = c.getContext('2d'), F = FACES[id], S = (c.width = c.height = 640); if (!F.wood) { g.fillStyle = F.face; g.fillRect(0, 0, S, S); } else { g.fillStyle = F.face; g.fillRect(0, 0, S, S); const R = rng(5); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(90,55,25,${0.03 + R() * 0.09})`; g.fillRect(0, R() * S, S, 0.6 + R() * 2.4); } }
  g.translate(S / 2, S / 2); g.fillStyle = F.ink; for (let i = 0; i < 60; i++) { g.save(); g.rotate((i * Math.PI) / 30); i % 5 ? g.fillRect(-1.5, -292, 3, 12) : g.fillRect(-4, -292, 8, 32); g.restore(); }
  g.font = '700 58px "Archivo Variable", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6; g.fillText(String(i), Math.sin(a) * 222, -Math.cos(a) * 222 + 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faces.set(id, t); return t;
};
hang('wall-clock', {
  name: 'Wall clock', note: 'Tells the real time', opt: { variant: 'White', dia: 300 }, ranges: { dia: [180, 500] }, variants: FACES, size: (o) => [o.dia, o.dia, 38],
  build: (o) => {
    const g = new THREE.Group(), F = FACES[o.variant], R = mm(o.dia / 2), m = finish(F.rim), ring = lathe([[R * 1000 - 9, 0], [R * 1000, 2], [R * 1000, 33], [R * 1000 - 3, 37], [R * 1000 - 8, 37], [R * 1000 - 9, 20]], m, 72); ring.rotation.x = Math.PI / 2; g.add(ring);
    const disc = part(new THREE.CircleGeometry(R - 0.006, 64), new THREE.MeshStandardMaterial({ map: face(o.variant), roughness: 0.7, envMapIntensity: 0.6 }), 0, 0, 0.02); disc.castShadow = false; g.add(disc); const hand = std({ color: F.hand, roughness: 0.4 });
    const turn = (w, l, z, at) => { const h = part(new THREE.BoxGeometry(w, l, 0.0016).translate(0, l * 0.36, 0), hand, 0, 0, z); h.onBeforeRender = () => { h.rotation.z = -at(new Date()) * Math.PI * 2; h.updateMatrixWorld(true); }; g.add(h); }; // set right before it is drawn
    turn(R * 0.05, R * 0.66, 0.024, (d) => (d.getHours() + d.getMinutes() / 60) / 12); turn(R * 0.034, R * 0.98, 0.027, (d) => d.getMinutes() / 60); g.add(part(new THREE.CylinderGeometry(R * 0.045, R * 0.045, 0.01, 24).rotateX(Math.PI / 2), hand, 0, 0, 0.025)); return hung(g);
  },
});

// ---------------------------------------------------------------- record covers
/** twelve covers of our own, in one picture of four by three; u is a hundredth of a cover */
const SLEEVES = [
  (g, R) => { g('#f0d9a8', 0, 0, 100, 100); ['#c8452e', '#e2803a', '#eeb548', '#6d9a86', '#2d5d68'].forEach((c, i) => R(c, 50, 104, 74 - i * 13)); },
  (g, R) => { g('#20243d', 0, 0, 100, 100); R('#e8583a', 50, 50, 30); for (let i = 0; i < 9; i++) g('#20243d', 0, 50 + i * 3.6, 100, 0.6 + i * 0.33); },
  (g) => { g('#e9e4d8', 0, 0, 100, 100); for (let i = 0; i < 24; i++) g('#26262a', 10 + i * 3.4, 50 - 32 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.23)) - 2, 1.9, 64 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.23)) + 4); },
  (g, R) => { g('#2f7f78', 0, 0, 100, 100); for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) R((r * 3 + c * 2) % 5 ? '#f1e3c4' : '#ee6f45', 18 + c * 16, 18 + r * 16, 5.8); },
  (g, R, T) => { g('#e7a1a0', 0, 0, 100, 100); T('#7a2c49', [[0, 100], [32, 38], [58, 100]]); T('#a84861', [[30, 100], [66, 52], [100, 100]]); R('#fbe9cf', 72, 26, 11); },
  (g) => { g('#f4c534', 0, 0, 100, 100); g('#1c1c1e', 14, 14, 34, 34); g('#e4472f', 52, 14, 34, 34); g('#2f5fa8', 14, 52, 34, 34); g('#f5efe2', 52, 52, 34, 34); },
  (g, R) => { g('#131416', 0, 0, 100, 100); for (let i = 0; i < 8; i++) R(i % 2 ? '#131416' : '#d9d5cb', 50, 50, 42 - i * 5); },
  (g, R, T) => { g('#8ab6c9', 0, 0, 100, 100); g('#f2e6cf', 0, 62, 100, 38); T('#f5f3ec', [[50, 14], [50, 62], [22, 62]]); T('#d8543a', [[54, 24], [54, 62], [76, 62]]); },
  (g) => { g('#5a2f5f', 0, 0, 100, 100); for (let i = 0; i < 7; i++) g(['#f08a4b', '#f3b95f', '#f6dd9a'][i % 3], 12, 14 + i * 10.6, 76 - i * 9, 6.6); },
  (g, R) => { g('#ede6d6', 0, 0, 100, 100); R('#2c4a3e', 36, 42, 23); R('#d9a03a', 64, 62, 23); },
  (g, R, T) => { g('#1e3d5c', 0, 0, 100, 100); for (let i = 0; i < 6; i++) T(i % 2 ? '#1e3d5c' : '#7fc0bd', [[50, 10 + i * 7], [88 - i * 5, 84 - i * 4], [12 + i * 5, 84 - i * 4]]); },
  (g) => { g('#c9492f', 0, 0, 100, 100); for (let i = 0; i < 10; i++) g('#f3e7cf', 8 + i * 8.6, 12 + i * 3.4, 4.3, 76 - i * 6.8); },
];
let sleeves; const covers = () => {
  if (sleeves) return sleeves; const c = document.createElement('canvas'), x = c.getContext('2d'), S = 512, u = S / 100; c.width = S * 4; c.height = S * 3;
  SLEEVES.forEach((f, n) => { x.save(); x.beginPath(); x.rect((n % 4) * S, Math.floor(n / 4) * S, S, S); x.clip(); x.translate((n % 4) * S, Math.floor(n / 4) * S); f((k, a, b, w, h) => { x.fillStyle = k; x.fillRect(a * u, b * u, w * u, h * u); }, (k, a, b, r) => { x.fillStyle = k; x.beginPath(); x.arc(a * u, b * u, r * u, 0, 7); x.fill(); }, (k, P) => { x.fillStyle = k; x.beginPath(); P.forEach(([a, b]) => x.lineTo(a * u, b * u)); x.fill(); }); x.restore(); });
  sleeves = new THREE.CanvasTexture(c); sleeves.colorSpace = THREE.SRGBColorSpace; sleeves.anisotropy = 8; return sleeves;
};
hang('wall-records', {
  name: 'Record covers', note: 'On small ledges', opt: { cols: 3, tiers: 1, mix: 1, color: 'oak' }, choices: { cols: [1, 2, 3, 4], tiers: [1, 2, 3], mix: [1, 2, 3] }, colors: FIN, colorLabel: 'Ledges', size: (o) => [o.cols * 350 - 20, o.tiers * 375 - 35, 50],
  build: (o) => {
    const g = new THREE.Group(), W = o.cols * 0.35 - 0.02, H = o.tiers * 0.375 - 0.035, m = finish(o.color), S = 0.315, print = new THREE.MeshStandardMaterial({ map: covers(), roughness: 0.5, envMapIntensity: 0.7 }), side = std({ color: '#d8d2c4', roughness: 0.8 }), lp = std({ color: '#0d0d0f', roughness: 0.25 });
    for (let r = 0; r < o.tiers; r++) {
      const y = H / 2 - 0.34 - r * 0.375; g.add(board(W, 0.014, 0.05, m, 0, y + 0.007, 0.025), board(W, 0.02, 0.007, m, 0, y + 0.02, 0.0465));
      for (let c = 0; c < o.cols; c++) { const n = (r * 4 + c + (o.mix - 1) * 5) % 12, q = new THREE.PlaneGeometry(S, S), U = q.attributes.uv, a = new THREE.Group(); for (let i = 0; i < 4; i++) U.setXY(i, ((n % 4) + U.getX(i)) / 4, 1 - (Math.floor(n / 4) + 1 - U.getY(i)) / 3);
        a.position.set((c - (o.cols - 1) / 2) * 0.35, y + 0.014, 0.036); a.rotation.x = -0.085; a.add(part(new THREE.BoxGeometry(S, S, 0.004), side, 0, S / 2, 0), part(q, print, 0, S / 2, 0.0024)); if ((n + c) % 3 === 0) a.add(part(new THREE.CylinderGeometry(0.15, 0.15, 0.002, 64).rotateX(Math.PI / 2), lp, 0, S / 2 + 0.05, -0.001)); g.add(a); }
    } return hung(pack(g));
  },
});

// ---------------------------------------------------------------- guitar on a hanger
hang('wall-guitar', {
  name: 'Guitar on the wall', note: 'On a wooden hanger', at: 1.5, opt: { color: '#a8322a' }, ...GUITARS, size: () => [340, 990, 105],
  build: (o) => {
    const g = new THREE.Group(), G = electric(o.color), m = finish('walnut'), k = std({ color: '#1b1c1e', roughness: 0.8 }), y = 0.315; G.position.set(0, -0.49, 0.038); g.add(G, board(0.075, 0.13, 0.02, m, 0, y + 0.03, 0.01, 0.006), bar([0, y, 0.015], [0, y, 0.045], 0.008, k));
    for (const s of [-1, 1]) g.add(bar([0, y, 0.045], [s * 0.032, y, 0.055], 0.0065, k), bar([s * 0.032, y, 0.055], [s * 0.034, y, 0.112], 0.0075, k)); return hung(pack(g));
  },
});

// ---------------------------------------------------------------- string lights
hang('string-lights', {
  name: 'String lights', note: 'Small bulbs along the wall', at: 2.15, lights: WARM, opt: { w: 2000, sag: 140, on: true, power: 0.6, light: '#ffc58a' }, ranges: { w: [600, 5000], sag: [30, 400] }, size: (o) => [o.w, o.sag + 90, 50],
  build: (o) => {
    const g = new THREE.Group(), W = mm(o.w), sag = mm(o.sag), top = (sag + 0.09) / 2 - 0.008, n = Math.max(1, Math.round(W / 1)), s = W / n - 0.012 / n, x0 = -W / 2 + 0.006, k = std({ color: '#1a1b1c', roughness: 0.7 }), st = std({ color: '#b9bcbf', metalness: 0.8, roughness: 0.3 }), Z = 0.022, L = [], at = [];
    const y = (t) => top - sag * 4 * (t % 1) * (1 - (t % 1)), P = []; for (let i = 0; i <= n * 14; i++) P.push(new THREE.Vector3(x0 + (i / 14) * s, y(i / 14), Z)); g.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n * 40, 0.0022, 6), k));
    for (let i = 0; i <= n; i++) { const x = x0 + i * s; g.add(bar([x, top, 0], [x, top, Z + 0.004], 0.002, st), part(new THREE.SphereGeometry(0.004, 10, 8), st, x, top, Z + 0.005)); }
    const count = Math.round(W / 0.17); for (let i = 0; i < count; i++) { const t = ((i + 0.5) / count) * n, x = x0 + t * s, h = y(t); g.add(part(new THREE.CylinderGeometry(0.0065, 0.008, 0.022, 12), k, x, h - 0.012, Z)); L.push(new THREE.SphereGeometry(0.0155, 18, 14).scale(1, 1.2, 1).translate(x, h - 0.038, Z)); at.push([x, h - 0.038, Z]); }
    const out = new THREE.Group(), q = mergeGeometries(L); for (const a of L) a.dispose(); out.add(pack(g), o.on ? shining(q, o.light, 0.9 + 2.6 * o.power, at, 0.0011 * (0.15 + o.power)) : part(q, std({ color: '#cfcabc', roughness: 0.15 }))); return hung(out);
  },
});
