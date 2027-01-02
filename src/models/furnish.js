// Furniture and what hangs on the walls. Sizes in millimetres, models in metres.
// `cat` is the group in the Furnish tab. What else hangs on a wall is in hangings.js, neon.js and window.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FIN, rbox, lathe, std, finish } from './props.js';
import { add, cloth, hung, pack, part, rng } from './craft.js';
import { bar } from '../scene/desk.js';

// ---------------------------------------------------------------- furniture
/** a cushion that is bent around its middle, as the back and seat of a chair are; bend = metres the sides come forward */
const cushion = (w, h, d, r, bend, m) => { const g = new RoundedBoxGeometry(w, h, d, 6, r), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - bend * (P.getX(i) / (w / 2)) ** 2); g.computeVertexNormals(); return part(g, m); };
const ARM = 205; // how far the armrests are above the seat
add('chair-studio', {
  name: 'Studio chair', note: 'On castors, slides under the desk', cat: 'furniture', on: ['floor'], seat: true,
  opt: { h: 460, arms: true, color: '#2b2d30' }, ranges: { h: [420, 560] }, colors: ['#2b2d30', '#7b8086', '#a5583a', '#3f5f52', '#2f4560', '#c9bda6'], colorNames: ['Charcoal', 'Grey', 'Rust', 'Green', 'Navy', 'Sand'],
  size: (o) => [640, 640, o.h + 510],
  /** [width, depth, x, z, height] of what goes under a desk, and of what does not */
  parts: (o) => [[640, 640, 0, 0, o.h + (o.arms ? ARM + 12 : 20)], [440, 110, 0, 265, o.h + 510]],
  build: (o) => {
    const g = new THREE.Group(), H = o.h / 1000, k = std({ color: '#1b1c1e', roughness: 0.55 }), steel = std({ color: '#9a9da0', metalness: 0.8, roughness: 0.3 }), c = cloth(o.color);
    for (let i = 0; i < 5; i++) { // the star and its castors
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2, x = Math.cos(a), z = Math.sin(a), leg = bar([x * 0.03, 0.105, z * 0.03], [x * 0.275, 0.07, z * 0.275], 0.016, k); g.add(leg, bar([x * 0.275, 0.05, z * 0.275], [x * 0.275, 0.085, z * 0.275], 0.008, steel));
      for (const s of [-1, 1]) { const w = part(new THREE.CylinderGeometry(0.027, 0.027, 0.018, 20).rotateZ(Math.PI / 2), k, s * 0.013, 0, 0), t = new THREE.Group(); t.position.set(x * 0.285, 0.027, z * 0.285); t.rotation.y = i * 1.3; t.add(w); g.add(t); }
    }
    g.add(lathe([[0, 75], [38, 75], [38, 118], [27, 130], [0, 130]], k, 24), bar([0, 0.12, 0], [0, H - 0.1, 0], 0.014, steel), bar([0, 0.12, 0], [0, Math.max(0.2, H - 0.2), 0], 0.024, k), rbox(0.2, 0.03, 0.24, 0.01, k, 0, H - 0.115, 0));
    const seat = part(new RoundedBoxGeometry(0.49, 0.08, 0.47, 6, 0.036), c, 0, H - 0.045, -0.01), P = seat.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / 0.245, z = P.getZ(i) / 0.235; if (P.getY(i) > 0) P.setY(i, P.getY(i) - 0.012 * (1 - x * x) * (1 - z * z)); if (z < -0.6) P.setY(i, P.getY(i) - 0.02 * ((-z - 0.6) / 0.4) ** 2); } seat.geometry.computeVertexNormals(); g.add(seat);
    const back = new THREE.Group(); back.position.set(0, H + 0.29, 0.262); back.rotation.x = 0.1; back.add(cushion(0.42, 0.44, 0.05, 0.024, 0.045, c)); g.add(back);
    g.add(bar([0, H - 0.1, 0.08], [0, H - 0.085, 0.27], 0.016, k), bar([0, H - 0.085, 0.27], [0, H + 0.26, 0.3], 0.016, k));
    if (o.arms) for (const s of [-1, 1]) g.add(bar([s * 0.1, H - 0.1, 0.02], [s * 0.275, H - 0.09, 0.02], 0.012, k), bar([s * 0.275, H - 0.09, 0.02], [s * 0.275, H + ARM / 1000 - 0.02, 0.02], 0.013, k), part(new RoundedBoxGeometry(0.075, 0.026, 0.25, 4, 0.012), k, s * 0.27, H + ARM / 1000 - 0.008, -0.01));
    return { group: pack(g) };
  },
});

// ---------------------------------------------------------------- on the wall
/** our own designs, drawn on a sheet of w by h; u is a hundredth of the width */
const ART = {
  Circles: { sw: ['#efe6d4', '#d8492e'], draw: (g, w, h, u) => {
    g.fillStyle = '#efe6d4'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'multiply';
    for (const [x, y, r, c] of [[38, 46, 27, '#e2583a'], [62, 58, 27, '#e8b23c'], [45, 82, 27, '#3f7f86']]) { g.fillStyle = c; g.beginPath(); g.arc(x * u, y * u, r * u, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over'; label(g, u, h, '#26221e', 'THREE OSCILLATORS', 'detune until it feels right');
  } },
  Waves: { sw: ['#16324a', '#f0c36a'], draw: (g, w, h, u) => {
    g.fillStyle = '#16324a'; g.fillRect(0, 0, w, h); g.lineWidth = 1.5 * u; g.lineJoin = g.lineCap = 'round'; const X = (t) => (14 + 72 * t) * u;
    const F = [(t) => Math.sin(t * Math.PI * 6), (t) => 1 - 4 * Math.abs(((t * 3 + 0.25) % 1) - 0.5), (t) => 1 - 2 * ((t * 3) % 1), (t) => ((t * 3) % 1 < 0.5 ? 1 : -1)];
    F.forEach((f, n) => { g.strokeStyle = ['#f0c36a', '#ee8a5d', '#dfe7e2', '#6fb7ae'][n]; g.beginPath(); for (let i = 0; i <= 600; i++) { const t = i / 600; g.lineTo(X(t), (24 + n * 25 - f(t) * 7.5) * u); } g.stroke(); });
    label(g, u, h, '#dfe7e2', 'FOUR SHAPES', 'sine, triangle, saw, square');
  } },
  Steps: { sw: ['#1f1f21', '#ff6a3a'], draw: (g, w, h, u) => {
    g.fillStyle = '#1f1f21'; g.fillRect(0, 0, w, h); const on = [0x9249, 0x0808, 0xaaaa, 0x2412, 0x4091, 0x0822, 0x8888, 0x1144], C = ['#ff6a3a', '#ffc24a', '#f1eadb', '#57a7a0'];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 16; c++) { const a = (on[r] >> (15 - c)) & 1; g.fillStyle = a ? C[r % 4] : c % 4 ? '#323235' : '#45454a'; g.beginPath(); g.roundRect((12 + c * 4.8) * u, (20 + r * 11.4) * u, 3.7 * u, 8.6 * u, 0.7 * u); g.fill(); }
    label(g, u, h, '#f1eadb', 'SIXTEEN STEPS', 'and then again');
  } },
  Hills: { sw: ['#f2c9a0', '#3b4a63'], draw: (g, w, h, u) => {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#f6dcb4'); s.addColorStop(0.65, '#ee9f79'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf0d9'; g.beginPath(); g.arc(64 * u, 42 * u, 13 * u, 0, 7); g.fill(); const R = rng(41);
    ['#d98472', '#a9677a', '#6d5577', '#3b4a63', '#22304a'].forEach((c, n) => { const a = R() * 9, b = R() * 9; g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= 100; x++) g.lineTo(x * u, (62 + n * 15 - 7 * Math.sin(x * 0.055 + a) - 4 * Math.sin(x * 0.12 + b)) * u); g.lineTo(w, h); g.fill(); });
  } },
  Tape: { sw: ['#e7c9a9', '#33405c'], draw: (g, w, h, u) => {
    const R = (x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x * u, y * u, a * u, b * u, r * u); g.fill(); }, O = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x * u, y * u, r * u, 0, 7); g.fill(); };
    g.fillStyle = '#e7c9a9'; g.fillRect(0, 0, w, h); R(12, 36, 76, 49, 3.5, '#33405c'); R(17, 41, 66, 31, 2, '#f3e9d6'); ['#d8492e', '#e8953c', '#e8c452', '#6b9a86'].forEach((c, n) => R(17, 58 + n * 2.6, 66, 2.6, 0, c)); R(29, 50, 42, 14, 7, '#33405c');
    for (const x of [37, 63]) { O(x, 57, 5.2, '#f3e9d6'); g.fillStyle = '#33405c'; for (let i = 0; i < 6; i++) { g.save(); g.translate(x * u, 57 * u); g.rotate((i * Math.PI) / 3); g.fillRect(-0.7 * u, -5.3 * u, 1.4 * u, 2.2 * u); g.restore(); } } R(44, 53, 12, 8, 0.6, '#8b6a52'); g.fillStyle = '#26304a'; g.beginPath(); g.moveTo(27 * u, 85 * u); g.lineTo(30 * u, 75.5 * u); g.lineTo(70 * u, 75.5 * u); g.lineTo(73 * u, 85 * u); g.fill(); O(36, 81, 1.3, '#e7c9a9'); O(64, 81, 1.3, '#e7c9a9');
    label(g, u, h, '#33405c', 'SIDE B', 'the good songs are always there');
  } },
  Keys: { sw: ['#f4efe4', '#1f5f63'], draw: (g, w, h, u) => {
    g.fillStyle = '#1f5f63'; g.fillRect(0, 0, w, h); const C = ['#f4efe4', '#f4efe4', '#f0b43c', '#f4efe4', '#e5603c', '#f4efe4', '#f4efe4'], top = 18, L = h / u - 48; C.forEach((c, n) => { g.fillStyle = c; g.beginPath(); g.roundRect((12 + n * 10.95) * u, top * u, 10.2 * u, L * u, [0, 0, 1.4 * u, 1.4 * u]); g.fill(); });
    g.fillStyle = '#17292c'; for (const n of [1, 2, 4, 5, 6]) { g.beginPath(); g.roundRect((12 + n * 10.95 - 3.4) * u, top * u, 6.1 * u, L * 0.61 * u, [0, 0, 1 * u, 1 * u]); g.fill(); } label(g, u, h, '#f4efe4', 'ONE OCTAVE', 'is plenty to start with');
  } },
  Patch: { sw: ['#ece7dc', '#2b2b2e'], draw: (g, w, h, u) => {
    g.fillStyle = '#ece7dc'; g.fillRect(0, 0, w, h); const P = (c, r) => [(17 + c * 13.2) * u, (22 + r * 13.2) * u]; for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) { const [x, y] = P(c, r); g.fillStyle = '#2b2b2e'; g.beginPath(); g.arc(x, y, 3.1 * u, 0, 7); g.fill(); g.fillStyle = '#ece7dc'; g.beginPath(); g.arc(x, y, 1.5 * u, 0, 7); g.fill(); }
    g.lineWidth = 2.5 * u; g.lineCap = 'round'; [[0, 0, 3, 2, '#d8492e'], [5, 0, 1, 3, '#e8a93c'], [0, 4, 4, 1, '#2f7f86'], [2, 5, 5, 4, '#d8492e'], [1, 6, 3, 4, '#3b4a8a'], [4, 3, 5, 6, '#2f7f86']].forEach(([a, b, c, d, k]) => { const [x, y] = P(a, b), [X, Y] = P(c, d), q = Math.abs(X - x) * 0.3 + 11 * u; g.strokeStyle = k; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x, y + q, X, Y + q, X, Y); g.stroke(); g.fillStyle = k; for (const [m, n] of [[x, y], [X, Y]]) { g.beginPath(); g.arc(m, n, 3.1 * u, 0, 7); g.fill(); } });
    label(g, u, h, '#2b2b2e', 'NO WRONG PATCH', 'only surprising ones');
  } },
  Speaker: { sw: ['#d9452f', '#f3e6cf'], draw: (g, w, h, u) => {
    g.fillStyle = '#d9452f'; g.fillRect(0, 0, w, h); const y = 62; for (let i = 0; i < 11; i++) { g.fillStyle = i % 2 ? '#d9452f' : '#f3e6cf'; g.beginPath(); g.arc((50 + i * 0.55) * u, (y + i * 0.7) * u, (39 - i * 3.3) * u, 0, 7); g.fill(); } label(g, u, h, '#f3e6cf', 'MOVE SOME AIR', 'sorry, neighbours');
  } },
  Phases: { sw: ['#1b1d33', '#e9dfc4'], draw: (g, w, h, u) => {
    g.fillStyle = '#1b1d33'; g.fillRect(0, 0, w, h); const R = rng(77); g.fillStyle = '#8f93b8'; for (let i = 0; i < 90; i++) { g.globalAlpha = 0.3 + 0.7 * R(); g.beginPath(); g.arc(R() * w, R() * h * 0.82, (0.12 + 0.25 * R()) * u, 0, 7); g.fill(); } g.globalAlpha = 1;
    for (let n = 0; n < 9; n++) { const x = (24 + (n % 3) * 26) * u, y = (28 + Math.floor(n / 3) * 26) * u, r = 9.5 * u, k = Math.cos((n / 8) * Math.PI * 2), s = n <= 4 ? 1 : -1; g.fillStyle = '#2b2e4c'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (n % 8 === 0) continue; g.fillStyle = '#e9dfc4'; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, Math.PI / 2, s < 0); g.ellipse(x, y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, s > 0 ? k > 0 : k < 0); g.fill(); }
    label(g, u, h, '#e9dfc4', 'IN AND OUT OF PHASE', 'one lap takes a month');
  } },
  Noise: { sw: ['#f2c230', '#1c1c1c'], draw: (g, w, h, u) => {
    g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); const R = rng(19), n = 50, H = Math.round(h / u / 1.52) - 20; g.fillStyle = '#1c1c1c'; for (let r = 0; r < H; r++) for (let c = 0; c < n; c++) if (R() < ((r + 2) / H) ** 1.7) g.fillRect((12 + c * 1.52) * u, (16 + r * 1.52) * u, 1.54 * u, 1.54 * u); label(g, u, h, '#1c1c1c', 'WHITE NOISE', 'all notes at the same time');
  } },
};
function label(g, u, h, c, a, b) { g.fillStyle = c; g.textAlign = 'left'; g.font = `800 ${6.2 * u}px "Archivo Variable", sans-serif`; g.fillText(a, 12 * u, h - 14 * u); g.font = `600 ${3.1 * u}px "Archivo Variable", sans-serif`; g.fillText(b, 12 * u, h - 9 * u); }
const prints = new Map();
const print = (id, w, h) => { const key = `${id}${w}`; if (!prints.has(key)) { const c = document.createElement('canvas'); c.width = Math.round(w * 1500); c.height = Math.round(h * 1500); ART[id].draw(c.getContext('2d'), c.width, c.height, c.width / 100); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; prints.set(key, t); } return prints.get(key); };
const FORMATS = { 30: 40, 50: 70, 70: 100 }; // width and height of the sheet in cm
add('poster', {
  name: 'Framed poster', note: 'Ten designs, three sizes', cat: 'wall', on: ['wall'], variants: Object.fromEntries(Object.entries(ART).map(([k, v]) => [k, { sw: v.sw }])),
  opt: { variant: 'Circles', format: 50, color: 'oak' }, choices: { format: Object.keys(FORMATS).map(Number) }, formats: FORMATS, colors: FIN, colorLabel: 'Frame', size: (o) => [o.format * 10 + 24, FORMATS[o.format] * 10 + 24, 22],
  build: (o) => {
    const g = new THREE.Group(), w = o.format / 100, h = FORMATS[o.format] / 100, m = finish(o.color), T = 0.016, D = 0.022, W = w + 0.024, H = h + 0.024, b = (a, c, x, y) => part(new THREE.BoxGeometry(a, c, D), m, x, y, D / 2);
    g.add(b(W, T, 0, (H - T) / 2), b(W, T, 0, (T - H) / 2), b(T, H - 2 * T, (T - W) / 2, 0), b(T, H - 2 * T, (W - T) / 2, 0));
    const sheet = part(new THREE.PlaneGeometry(W - 2 * T + 0.002, H - 2 * T + 0.002), new THREE.MeshStandardMaterial({ map: print(o.variant, w, h), roughness: 0.55, envMapIntensity: 0.6 }), 0, 0, 0.013); sheet.castShadow = false; g.add(sheet); return hung(g);
  },
});
