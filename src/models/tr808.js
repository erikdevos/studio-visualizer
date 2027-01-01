// Roland TR-808 Rhythm Composer, laid out from a straight-on photo; x and y are positions in that photo (0.2163 mm per px).
import * as THREE from 'three';
import { R, cached, cham, chase, discGeo, extrudeProfile, fluteGeo, lathe, rgb, ringGeo, steady, taperGeo } from './kit.js';
import { plan } from './replicas.js';
import { roland } from './airas.js';
import { round } from './boutiques.js';
import { tools } from './electribes.js';

const K = 0.2163, W = 508, D = 305, F = D / 2, IW = 456, FRONT = 64.5, REAR = 80.5, ZF = F - 17, ZB = -F + 12;
const CASE = '#242321', CHEEK = '#141415', GREY = '#85898a', PRINT = '#a3a7a8', CREAM = '#dfdc9c', INK = '#232321', RED = '#cb3a14', ORANGE = '#d54a14', WHITE = '#dcdfd8', LAMP = '#ff3424', STEP = ['#bb2411', '#d66312', '#cbc628', '#dedabb'];
const ID = new THREE.Matrix4(), rear = (x, y, z) => new THREE.Matrix4().makeRotationY(Math.PI).setPosition(x, y, z), face = (x, y, z) => new THREE.Matrix4().setPosition(x, y, z);

/** side piece: the same six corners [z, y] at four distances from the middle, so that the top and the bottom edge are bevelled */
const cheek = (s) => cached(`808cheek${s}`, () => {
  const full = [[F - 1, 9], [F, 52], [F - 12, 66], [-F + 12, 82], [-F, 68], [-F + 1, 9]], S = [[IW / 2, full], [W / 2 - 8, full], [W / 2 - 2, [[F - 1.5, 9], [F - 0.8, 49], [F - 10, 59.6], [-F + 10, 75.6], [-F + 0.8, 65], [-F + 1.5, 9]]], [W / 2, [[F - 3, 21], [F - 2.5, 46], [F - 8, 53], [-F + 8, 69], [-F + 2.5, 62], [-F + 3, 35]]]];
  const pos = [], P = (i, k) => [s * S[i][0], S[i][1][k][1], S[i][1][k][0]], tri = (a, b, c) => pos.push(...a, ...(s > 0 ? [...b, ...c] : [...c, ...b]));
  for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) { const n = (k + 1) % 6; tri(P(i, k), P(i + 1, k), P(i + 1, n)); tri(P(i, k), P(i + 1, n), P(i, n)); }
  for (let k = 1; k < 5; k++) { tri(P(3, 0), P(3, k + 1), P(3, k)); tri(P(0, 0), P(0, k), P(0, k + 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
const Q = 508 / 1130, JACKS = [165, 205, 249, 291, 332, 375, 417, 459, 502, 545, 588, 631, 674, 720, 763, 806, 852, 894]; // the back: mm per px and the sockets, in a photo from behind
const solid = ({ solid: s, metal }) => {
  s.add(extrudeProfile([[F - 6, 9], [F - 6, 50], [ZF, FRONT], [ZB, REAR], [-F + 1, 66], [-F + 1, 9]], IW, -IW / 2, 0.5), ID, rgb(CASE));
  for (const k of [-1, 1]) { s.add(cheek(k), ID, rgb(CHEEK)); for (const z of [-F + 34, F - 34]) s.add(discGeo(9, 9.2), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(k * 190, 0, z), rgb('#0c0c0d')); }
  const screw = (m) => { s.add(discGeo(3.4, 1.4), m, rgb('#111112')); for (const q of [0, Math.PI / 2]) s.add(cham(0.8, 3.4, 0.15, 0.03), m.clone().multiply(new THREE.Matrix4().makeRotationZ(q)).multiply(new THREE.Matrix4().makeTranslation(0, 0, 1.35)), rgb('#4b4b4d')); };
  for (const x of [-171, 0, 171]) screw(face(x, 22, F - 6)); for (const x of [-178, 0, 178]) screw(rear(x, 14, -F + 1)); screw(rear(-203, 38, -F + 1));
  for (const x of JACKS) { const m = rear(-(x - 607.5) * Q, 38, -F + 1); metal.add(cached('808nut', () => lathe([[7.4, 0], [7.4, 2.2], [3.9, 2.4], [3.9, 0.05]], 6)), m, rgb('#b9b7ae')); metal.add(ringGeo(5.4, 3.5, 4), m, rgb('#cfcdc6')); s.add(discGeo(3.5, 0.5), m, rgb('#030303')); }
  s.add(discGeo(4, 9), rear(-176, 9, -F + 7), rgb('#0b0b0c')); // the mains lead is fixed to the bottom
};
/** the back as seen from behind */
const back = (q) => {
  const X = (x) => ((x - 607.5) * Q + IW / 2) * (100 / q.w), Y = (y) => (q.l - (9 + (308 - y) * 0.528 - 9)) * (100 / q.l), T = (s, x, y, h = 2.6) => q.txt(s, X(x), Y(y), h, { c: PRINT, w: 600, st: 'normal' }), ln = (a, b, c, d, w = 0.4) => q.line([[X(a), Y(b)], [X(c), Y(d)]], PRINT, w);
  ln(147, 219, 1042, 219); ln(147, 286, 1042, 286); for (const x of [147, 230, 697, 831, 917, 1042]) ln(x, x === 147 || x === 1042 ? 206 : 206, x, 286, 0.5);
  [['MASTER OUT', 187], ['MULTI OUT', 460], ['TRIGGER OUT', 763], ['PEDAL SW', 875], ['SYNC', 979]].forEach(([s, x]) => T(s, x, 212, 3.6)); T('LEVEL', 185, 227); ln(165, 227, 173, 227); ln(197, 227, 206, 227); ln(165, 227, 165, 232); ln(206, 227, 206, 232); T('(DP-2)', 875, 227);
  ['HI', 'LO', 'CH', 'OH', 'CY', 'CB', 'CP', 'RS', 'HT', 'MT', 'LT', 'SD', 'BD', 'CB', 'CP', 'AC'].forEach((s, i) => T(s, JACKS[i] + 3, 279.5)); T('START/STOP', 856, 279.5, 2.5); T('FILL-IN', 900, 279.5, 2.5); ['MA', 'CL', 'HC', 'MC', 'LC'].forEach((s, i) => T(s, JACKS[6 + i], 228.5));
  q.dot(X(956), Y(252), 9, '#6d6e6a'); q.din(X(956), Y(252), 8); for (const x of [932, 983]) q.dot(X(x), Y(252), 2, '#55564f'); q.box(X(1000), Y(238), X(1012), Y(264), { f: '#050505', s: '#3c3c3b', lw: 0.3 }); q.box(X(1001.5), Y(251), X(1010.5), Y(262), { f: '#1d1d1e' }); for (const y of [230, 272]) q.dot(X(1006), Y(y), 1.4, '#55564f'); T('INPUT', 1027, 241); T('OUT-', 1026, 253); T('PUT', 1024, 260.5);
};

const draw = (p) => {
  const P = plan(p, 129, 17, 2107, 1273, { bg: CASE, ink: PRINT }), T = tools(p, P, K, { ink: PRINT }), { X, Y, at, box, g } = T, ln = (pts, w = 0.4, c = PRINT) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w), put = (x, y, z = 0, a = 0) => p.at(...at(x, y), (-a * Math.PI) / 180).multiply(p.lift(z)), up = (m, y, z) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, z));
  /** text centred on x, y with capitals h high and w wide, all in photo pixels */
  const f = (s, x, y, h, w, c = PRINT, bold = 560) => { const [a, b] = at(x, y); g.save(); g.font = `${bold} normal 100px "Archivo Variable", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.translate(a, b + (h * K) / 2); g.scale((w * K) / g.measureText(s).width, (h * K) / 69); g.fillText(s, 0, 0); g.restore(); };
  /** yellow name plate: capitals large, the other letters as small capitals */
  const plate = (s, x, y) => {
    box(x - 59.5, y - 21, x + 59.5, y + 21, { f: CREAM, r: 1 }); const [a, b] = at(x, y + 11), font = (q) => { const big = !/[a-z']/.test(q); g.font = `${big ? 480 : 420} normal ${big ? 6.3 : 3.7}px "Archivo Variable", sans-serif`; }, wide = (q) => { font(q); return g.measureText(q.toUpperCase()).width + 0.16; }, w = [...s].reduce((n, q) => n + wide(q), 0);
    g.save(); g.translate(a, b); g.scale(Math.min(1, (106 * K) / w), 1); g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; let n = -w / 2; for (const q of s) { const e = wide(q); g.fillText(q.toUpperCase(), n, 0); n += e; } g.restore();
  };
  const arrow = (x, y, d, c, k = 1) => { box(Math.min(x, x + d * 12 * k), y - 5 * k, Math.max(x, x + d * 12 * k), y + 5 * k, { f: c }); p.poly([[X(x + d * 10 * k), Y(y - 12 * k)], [X(x + d * 26 * k), Y(y)], [X(x + d * 10 * k), Y(y + 12 * k)]], c); };
  /** small knob with a coloured top and a dark notch */
  const knob = (x, y, c, turn, mark) => {
    const [a, b] = at(x, y), m = put(x, y, 0, turn); g.strokeStyle = PRINT; g.lineWidth = 0.5; g.beginPath(); for (let i = -150; i <= 150; i += 30) { const q = (i * Math.PI) / 180; g.moveTo(a + Math.sin(q) * 5.6, b - Math.cos(q) * 5.6); g.lineTo(a + Math.sin(q) * 7.8, b - Math.cos(q) * 7.8); } g.stroke(); if (mark) p.dot(X(x + 32), Y(y - 11), 0.8, RED);
    p.shade(a, b, 7.6); p.solid.add(fluteGeo('808s', [[5.1, 0], [5.05, 2], [4.6, 2.6, 1], [4.1, 11.2, 1], [3.6, 12], [0, 12]], 24), m, rgb('#121213')); p.solid.add(discGeo(3.2, 0.3), up(m, 0, 11.95), rgb(c)); p.solid.add(cham(1.1, 1.7, 0.2, 0.03), up(m, 2.5, 12.15), rgb('#121213'));
  };
  /** black knob with an orange pointer over the edge; r0 = the skirt, r = the grip */
  const big = (x, y, r0, r, h, turn) => {
    const [a, b] = at(x, y), m = put(x, y, 0, turn), z = r0 ? 4.2 : 1; p.shade(a, b, Math.max(r0, r) * 1.25); if (r0) p.solid.add(cached(`808k${r0}`, () => lathe([[r0, 0], [r0, 1.4], [r + 1, 4], [0, 4.2]], 48)), m, rgb('#19191b'));
    p.solid.add(fluteGeo(`808g${r}`, [[r, 0], [r, z, 1], [r * 0.93, h - 0.9, 1], [r * 0.88, h], [0, h]], r > 10 ? 48 : 28), m, rgb('#121213')); p.solid.add(discGeo(r * 0.86, 0.12), up(m, 0, h - 0.03), rgb('#252525'));
    if (r > 10) for (let i = 0; i < 420; i++) { const q = p.rnd() * 6.283, e = Math.sqrt(p.rnd()) * r * 0.82; p.solid.add(cham(0.6, 0.35, 0.1, 0.02), m.clone().multiply(new THREE.Matrix4().makeRotationZ(p.rnd() * 3.1).setPosition(Math.cos(q) * e, Math.sin(q) * e, h + 0.04)), rgb(p.rnd() > 0.5 ? '#373737' : '#1b1b1c')); } // grain
    const w = r > 10 ? 1.1 : 0.9; p.solid.add(cham(w, Math.min(4.6, r * 0.5), 0.25, 0.04), up(m, r * 0.88 - Math.min(4.6, r * 0.5) / 2, h + 0.08), rgb('#ee4a24')); p.solid.add(cham(w, 0.8, h - z - 0.6, 0.05), up(m, r * 0.945, z), rgb('#ee4a24'));
  };
  const led = (x, y, on) => { p.dot(X(x), Y(y), 2.3, '#101010'); p.led(X(x), Y(y), LAMP, on, 1.7, on ? steady : undefined, 2.5); p.solid.add(cached('808led', () => lathe([[1.75, 0], [1.75, 1.2], [1.3, 2.1], [0, 2.5]], 18)), put(x, y), rgb('#7a120f')); };
  /** slide switch with a ribbed cap */
  const slot = (x, y, w, h, yc) => { box(x - w / 2, y - h / 2, x + w / 2, y + h / 2, { f: '#050505', r: 0.3 }); p.solid.add(cham(w * K * 0.8, 5, 5, 0.3), put(x, yc), rgb('#17171a')); for (const d of [-1.5, -0.5, 0.5, 1.5]) p.solid.add(cham(w * K * 0.74, 0.35, 0.35, 0.06), up(put(x, yc), d, 4.95), rgb('#303033')); };
  /** round metal lever in a slot with round ends */
  const toggle = (x, y, w, lx, lean) => { box(x - w / 2, y - 16, x + w / 2, y + 16, { f: '#0a0a0a', r: 3.4 }); const m = put(lx, y).multiply(new THREE.Matrix4().makeRotationY(lean * 0.42)); p.metal.add(cached('808lever', () => lathe([[2.5, 0], [2.5, 14], [2.2, 14.3], [0, 14.3]], 28)), m, rgb('#c9cacc')); };
  /** yellow cap in a clear one */
  const pad = (x, y, w, h, s) => {
    box(x - w / 2 - 4, y - 46, x + w / 2 + 4, y + 46, { f: '#0b0a08', r: 0.5 }); const a = w * K, b = h * K, m = put(x, y); p.solid.add(taperGeo(a, b, a - 1, b - 1, 4), m, rgb('#8f7f4e')); p.solid.add(taperGeo(a - 1, b - 1, a - 4.5, b - 4.5, 4.5), up(m, 0, 4), rgb('#b9a352'));
    box(x - w / 2 + 8, y - h / 2 + 8, x + w / 2 - 8, y + h / 2 - 8, { f: '#d9b93a', r: 0.5 }); s(); const [u, v] = at(x, y); p.tops.push([u, v, a - 4.6, b - 4.6, 8.56]);
  };
  const frame = (x0, y0, x1, y1, c) => box(x0, y0, x1, y1, { s: c, lw: 0.5 }), note = (x, y, tail) => { const [a, b] = at(x, y); g.save(); g.translate(a, b); g.fillStyle = g.strokeStyle = INK; g.beginPath(); g.ellipse(-0.6, 2, 1.1, 0.85, -0.4, 0, 7); g.fill(); g.lineWidth = 0.38; g.beginPath(); g.moveTo(0.35, 1.7); g.lineTo(0.35, -2.9); if (tail) { g.quadraticCurveTo(0.6, -1.5, 1.9, -0.9); g.quadraticCurveTo(2.3, -0.3, 1.7, 0.5); } g.stroke(); g.restore(); }, arc = (x0, x1, y) => { const [a, b] = at(x0, y), [c] = at(x1, y); g.strokeStyle = INK; g.lineWidth = 0.28; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, b - 1.7, c, b); g.stroke(); };
  for (const [x, y] of [[167, 50], [490, 60], [1190, 60], [2007, 60], [2206, 54], [167, 430], [2204, 432], [2204, 698], [1190, 696], [1858, 698], [529, 644], [374, 1258], [1187, 1262], [2002, 1258], [287, 72], [285, 161]]) { const m = put(x, y); p.shade(...at(x, y), 4); p.solid.add(cached('808screw', () => lathe([[3, 0], [2.9, 1.1], [1.8, 1.9], [0, 2]], 20)), m, rgb('#1a1a1b')); for (const q of [0.3, 0.3 + Math.PI / 2]) p.solid.add(cham(0.6, 2.8, 0.15, 0.03), m.clone().multiply(new THREE.Matrix4().makeRotationZ(q)).multiply(p.lift(1.9)), rgb('#606062')); }

  // power, rules and the names
  f('POWER', 285, 37, 12, 59); box(250, 84, 322, 146, { f: '#050505', r: 0.4 }); p.solid.add(cham(62 * K, 52 * K, 4.2, 1), put(286, 115), rgb('#101011')); f('ON', 364, 95, 12, 20); f('OFF', 366, 134, 12, 25); box(336, 97, 348, 100, { f: PRINT }); box(338, 92, 346, 97, { f: PRINT }); box(336, 137, 348, 140, { f: PRINT }); box(338, 127, 346, 137, { f: PRINT });
  box(203, 181.5, 2169, 190.5, { f: PRINT }); box(206, 852.5, 2169, 861.5, { f: PRINT }); roland(g, ...at(1543, 117), 56 * K * 0.985, RED);
  round(T, 'Rhythm', 1226, 1422, 774, 45, 1.25, RED, K); round(T, 'Composer', 1454, 1707, 774, 45, 1.25, RED, K); round(T, 'TR-808', 1771, 1910, 774, 33, 1.05, RED, K); round(T, 'Computer', 1630, 1757, 818, 23, 0.55, PRINT, K); round(T, 'Controlled', 1769, 1907, 818, 23, 0.55, PRINT, K); for (const [a, b] of [[627, 1293], [1313, 1568], [1588, 1990]]) ln([[a, 785], [b, 785]], 0.75, RED);

  // mode and instrument select
  const Cr = (q) => ln(q, 0.5, CREAM), Rd = (q) => ln(q, 0.5, RED);
  frame(236, 194, 358, 216, CREAM); f('PATTERN WRITE', 297, 205, 12, 104, CREAM, 620); Cr([[358, 204], [435, 204]]); Cr([[236, 205], [205, 205], [205, 452], [286, 452]]); Cr([[255, 216], [255, 223]]); Cr([[238, 260], [238, 223], [276, 223], [276, 231]]); f('2nd', 274, 237, 11, 25, CREAM); f('PART', 276, 249, 11, 31, CREAM); f('1st', 233, 272, 11, 21, CREAM); f('PART', 238, 285, 11, 32, CREAM);
  for (const [x, y] of [[262, 278], [246, 305], [346, 278], [361, 305]]) p.dot(X(x), Y(y), 0.55, PRINT); Cr([[246, 305], [220, 305], [220, 405], [249, 405]]); frame(249, 394, 375, 416, CREAM); f('PATTERN CLEAR', 312, 405, 12, 105, CREAM, 620); Cr([[305, 416], [305, 436]]);
  frame(329, 226, 395, 258, PRINT); ln([[318, 243], [329, 243]]); f('MANUAL', 362, 237, 11, 53); f('PLAY', 362, 250, 11, 32); f('PLAY', 368, 274, 11, 32, RED); Rd([[385, 274], [410, 274]]); Rd([[437, 223], [410, 223], [410, 303], [402, 303]]); frame(437, 212, 583, 234, RED); f('RHYTHM TRACK', 510, 223, 12, 109, RED); f('COM-', 385, 298, 11, 32, RED); f('POSE', 384, 311, 11, 33, RED); Rd([[383, 320], [383, 452], [322, 452]]);
  f('TRACK', 348, 431, 11, 43, RED); f('CLEAR', 347, 444, 11, 43, RED); f('STEP', 259, 431, 11, 33, CREAM); f('NUMBER', 256, 444, 11, 54, CREAM); f('PRE-', 258, 463, 11, 33, CREAM); f('SCALE', 257, 476, 11, 43, CREAM); f('INSTRUMENT-SELECT', 510, 205, 12, 143, CREAM, 620); big(303, 306, 11.3, 7.3, 15.5, -40); big(506, 306, 11.3, 7.3, 15.5, -102);
  [['HT', 482, 248], ['RS', 540, 248], ['CP', 583, 276], ['CB', 595, 305], ['CY', 595, 339], ['OH', 583, 369], ['CH', 540, 399], ['AC', 482, 399], ['BD', 443, 369], ['SD', 429, 339], ['LT', 429, 305], ['MT', 443, 276]].forEach(([s, x, y]) => { box(x - 18, y - 10, x + 18, y + 10, { f: CREAM, r: 0.8 }); f(s, x, y, 12.5, 20, INK); });
  [[492, 380], [467, 365], [453, 339], [453, 306], [468, 278], [490, 262], [524, 262], [549, 278], [567, 306], [566, 339], [552, 365], [527, 380]].forEach(([x, y], i) => f(String(i + 1), x, y, 10, i > 8 ? 12 : i ? 7 : 4, RED)); p.dot(X(301), Y(450), 3.8, '#090909'); p.solid.add(cached('808red', () => lathe([[3.1, 0], [3.1, 8], [2.4, 9], [0, 9.3]], 24)), put(301, 450), rgb('#a81d1b'));
  ln([[204, 510], [391, 510], [391, 421], [608, 421]], 0.9);

  // auto fill in, tempo and fine
  big(508, 493, 11.3, 7.3, 15.5, -60); for (const [s, x, y, a, b, w] of [['MANUAL', 424, 493, 453, 493, 52], ['16', 459, 457, 469, 466, 12], ['12', 490, 433, 492, 443, 12], ['8', 530, 433, 527, 443, 6], ['4', 559, 457, 550, 466, 7], ['2', 579, 493, 566, 493, 7]]) { f(s, x, y, 11, w); p.dot(X(a), Y(b), 0.55, PRINT); } f('MEASURES', 513, 580, 10, 72); f('AUTO FILL IN', 513, 595, 12, 101);
  f('TEMPO', 328, 555, 12, 57); { const x = 328, y = 703, [a, b] = at(x, y); g.beginPath(); g.arc(a, b, 121 * K, 0, 7); g.lineWidth = 23 * K; g.strokeStyle = GREY; g.stroke(); for (let i = 0; i <= 40; i++) { const q = ((-150 + i * 7.5) * Math.PI) / 180, s = Math.sin(q), c = Math.cos(q); p.dot(X(x + s * 105), Y(y - c * 105), 0.52, '#c9ccc8'); if (i % 4 === 0) f(String(i / 4), x + s * 121, y - c * 121, 14, i === 40 ? 18 : i === 4 ? 5 : 9, INK, 480); } big(x, y, 21, 15.6, 25, 41); }
  for (let i = 0; i < 11; i++) { const q = ((-150 + i * 30) * Math.PI) / 180; p.dot(X(530 + Math.sin(q) * 40), Y(755 - Math.cos(q) * 40), 0.55, PRINT); } f('FINE', 530, 699, 11, 30); f('SLOW', 488, 800, 11, 37); f('FAST', 570, 800, 11, 32); big(530, 755, 0, 6.4, 17, -85);

  // instruments
  const C = (i) => 682 + i * 129.25, L = (i) => 616 + i * 129.3; for (let i = 0; i < 13; i++) ln([[L(i), 196], [L(i), i % 12 ? 676 : 846]], 0.6);
  for (let i = 0; i < 12; i++) { f('LEVEL', C(i), 207, 13, 48); knob(C(i), 260, ORANGE, [170, 152, 200, 205, 200, 215, 180, 210, 205, 210, 205, 0][i] - 360 * (i % 2), true); }
  [[1, 'TONE', 42, 165], [2, 'TONE', 42, 68], [3, 'TUNING', 58, 150], [4, 'TUNING', 58, 155], [5, 'TUNING', 58, 160], [9, 'TONE', 42, 0]].forEach(([i, s, w, a]) => { f(s, C(i), 350, 13, w); knob(C(i), 403, WHITE, a); }); [[1, 'DECAY', 51, 60], [2, 'SNAPPY', 63, 170], [9, 'DECAY', 51, 160], [10, 'DECAY', 51, -75]].forEach(([i, s, w, a]) => { f(s, C(i), 495, 13, w); knob(C(i), 547, WHITE, a); });
  'ACcent,BassDrum,SnareDrum,LowTom,MidTom,HiTom,RimShot,handClaP,CowBell,CYmbal,OpenHihat,Cls\'dHihat'.split(',').forEach((s, i) => plate(s, C(i), 655)); 'LowConga,MidConga,HiConga,CLaves,MAracas'.split(',').forEach((s, i) => { plate(s, C(i + 3), 539); slot(C(i + 3) + 1, 597, 24, 54, i % 2 ? 584 : 610); });
  { const x = 2081.5, y = 766; for (let i = 0; i <= 10; i++) { const q = ((-150 + i * 30) * Math.PI) / 180, s = Math.sin(q), c = Math.cos(q); p.dot(X(x + s * 57), Y(y - c * 57), 0.6, PRINT); if (i % 10) f(String(i), x + s * 67, y - c * 67, 11, i === 1 ? 4 : 7); } f('MIN', 2037, 825, 11, 24); f('MAX', 2126, 825, 11, 28); f('MASTER VOLUME', 2081, 842, 12, 133); big(x, y, 11.3, 7.3, 15.5, 25); }

  // grey fields
  const G = (a, b, c, d, r = 1.3) => box(a, b, c, d, { f: GREY, r }); G(206, 880, 473, 1239); G(206, 1189, 1628, 1239); box(440, 1150, 500, 1239, { f: GREY }); box(1960, 1150, 2010, 1239, { f: GREY }); G(1647, 1189, 2167, 1239); G(1995, 880, 2167, 1239); box(474, 1100, 1994, 1189, { f: CASE, r: 1.3 }); // the dark field of the steps, with round corners at the bottom
  f('BASIC-VARIATION', 344, 898, 12, 140, INK); toggle(343, 936, 97, 343, 0); f('A', 309, 973, 12, 10, INK); f('AB', 344, 973, 12, 21, INK); f('B', 377, 973, 12, 9, INK); box(295, 993, 392, 1020, { f: CASE, r: 0.3 }); led(307, 1006, true); led(376, 1006, false); ln([[217, 1038], [464, 1038]], 0.5, INK);
  const T1 = '#54431a'; pad(342, 1118, 168, 86, () => { f('START', 342, 1106, 13, 49, T1); f('STOP', 342, 1130, 13, 42, T1); ln([[282, 1118], [402, 1118]], 0.35, T1); });
  f('I/F-VARIATION', 2081, 898, 12, 122, INK); toggle(2081, 936, 62, 2071, -0.6); f('A', 2063, 968, 12, 10, INK); f('B', 2096, 968, 12, 9, INK); ln([[2004, 994], [2158, 994]], 0.5, INK); f('INTRO SET', 2083, 1032, 12, 84, INK); ln([[2008, 1043], [2155, 1043]], 0.3, INK); f('FILL IN TRIGGER', 2081, 1054, 12, 125, INK); pad(2080, 1118, 82, 86, () => f('TAP', 2080, 1118, 13, 30, T1));

  // pre-scale and the lengths of the steps
  const S = (i) => 645 + i * 86.13; f('PRE-SCALE', 533, 898, 12, 95); slot(533, 960, 24, 90, 930); [[924, 898], [946, 937], [969, 976], [995, 1016]].forEach(([y, e], i) => { f(String(i + 1), 554, y, 11, i ? 7 : 4); ln([[561, y], [577, y], [599, e], [612, e]], 0.45); });
  [[[612, 851], [870, 1110], [1129, 1368], [1387, 1628], [1647, 1886], [1905, 1972]], [[612, 1110], [1129, 1628], [1647, 1972]], [[612, 939], [957, 1283], [1302, 1628], [1647, 1972]], [[612, 1283], [1302, 1972]]].forEach((q, i) => q.forEach(([a, b]) => { G(a, 881 + i * 39, b, 915 + i * 39); if (i < 2 && b === 1972) box(1955, 881 + i * 39, b, 915 + i * 39, { f: GREY }); }));
  for (let i = 0; i < 16; i++) note(S(i) + 1, 898, 1); for (const i of [0, 3, 6, 9, 12]) arc(S(i) + 14, S(i + 2) - 4, 888); ln([[1951, 889], [1966, 888]], 0.28, INK); for (let i = 0; i < 16; i += 2) note(S(i) + 1, 937, 1); for (const i of [0, 6]) arc(S(i) + 14, S(i + 4) - 4, 927); arc(S(12) + 14, 1970, 927); for (const i of [0, 4, 8, 12]) note(S(i) + 1, 976); for (const i of [0, 8]) note(S(i) + 1, 1015);

  // steps
  box(483, 1031, 584, 1059, { f: PRINT }); f('STEP NO', 533, 1045, 15, 80, INK, 600); arrow(584, 1045, 1, PRINT, 0.95); led(532, 1082, true); f('1st PART', 534, 1106, 12, 67); led(532, 1151, false); f('2nd PART', 534, 1174, 12, 75);
  for (let i = 0; i < 16; i++) {
    const x = S(i), c = STEP[i >> 2], w = 60 * K, n = i < 12 ? i + 1 : i - 11; box(x - 34, 1060, x + 34, 1181, { f: '#080808', r: 0.5 });
    p.solid.add(cham(w, 30 * K, 4, 0.5), put(x, 1077), rgb(c)); p.solid.add(cham(w, 88 * K, 6.4, 1.1), put(x, 1134), rgb(c)); // the key has a low step at the back, with the light in it
    p.solid.add(discGeo(2.1, 0.1), up(put(x, 1078), 0, 3.97), rgb('#2c0f0d')); p.solid.add(discGeo(1.4, 0.3), up(put(x, 1078), 0, 3.97), rgb('#6d1411')); p.led(X(x), Y(1078), LAMP, i === 0, 1.5, (_, rest) => chase(16)(i, rest), 4.5);
    f(String(i + 1), x, 1046, 15, i > 8 ? 20 : i ? 11 : 6, CREAM, 700); f(String(n), x, 1214, 26, n > 9 ? 36 : n > 1 ? 21 : 12, INK, 500);
  }
  box(347, 1202, 529, 1226, { f: INK }); f('BASIC RHYTHM', 442, 1214, 15, 146, PRINT, 600); arrow(529, 1214, 1, INK); box(2011, 1202, 2154, 1224, { f: INK }); f('INTRO/FILL IN', 2083, 1213, 14, 130, PRINT, 600); arrow(2011, 1213, -1, INK);
};

export const TR808 = { 'roland-tr-808': {
  size: [W, D, 66, 82], tall: 110, verified: true,
  opt: { body: CASE, ppm: 8, metal: 0.1, solid, deck: [REAR, 12, FRONT, D - 17, IW - 2], backs: [{ at: [66, -F + 1, 9, -F + 1], w: IW, draw: back }] }, draw,
} };
