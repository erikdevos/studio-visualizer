// Roland Boutique: a flat module in its dock, between two steel side plates. x and y are positions in straight-on product photos (0.1833 mm per px).
import * as THREE from 'three';
import { R, cached, cham, chase, discGeo, extrudeProfile, fluteGeo, lathe, rgb, ringGeo, steady } from './kit.js';
import { plan } from './replicas.js';
import { roland } from './airas.js';
import { tools } from './electribes.js';
import { tempoText } from '../scene/clock.js';

// the published depth of 130 mm includes the volume knob at the back; the case itself is 123.4 mm deep and flat
const K = 308 / 1680, W = 308, D = 130, F = D / 2, IW = 299, TOP = 40.4, PLATE = 41.3, ZB = -57.1, ZF = 56.7;
const ID = new THREE.Matrix4(), BLACK = '#0a0a0b', side = (s, x, y, z) => new THREE.Matrix4().makeRotationY((s * Math.PI) / 2).setPosition(s * x, y, z), rear = (x, y, z) => new THREE.Matrix4().makeRotationY(Math.PI).setPosition(x, y, z);

/** side plates with screws, the module with its rounded front edge, and the dock below it; the volume knob and socket collars stick out at the back */
const shell = (body, plate) => ({ solid: s, metal }) => {
  const arc = R(0, Math.PI / 2, 8).map((a) => [ZF + Math.sin(a) * 6.4, TOP - 6.4 + Math.cos(a) * 6.4]).reverse();
  s.add(extrudeProfile([[ZF + 4, 26.4], [ZF + 6.4, 27.2], ...arc, [ZB, TOP], [ZB, 8], [ZF + 4, 8]], IW, -IW / 2, 0.3), ID, rgb(body));
  s.add(extrudeProfile([[ZF + 5.4, 4], [ZF + 5.4, 24.6], [ZB + 0.5, 24.6], [ZB + 0.5, 4]], IW + 4.4, -IW / 2 - 2.2, 0.3), ID, rgb(plate));
  s.add(extrudeProfile([[ZF + 5.6, 24.2], [ZF + 5.6, 26.6], [ZF - 4, 26.6], [ZF - 4, 24.2]], IW + 4.4, -IW / 2 - 2.2, 0.05), ID, rgb('#020203')); // the gap between module and dock
  for (const k of [-1, 1]) {
    s.add(extrudeProfile([[ZF + 2, 20], [ZF + 2, 33], [ZF - 3, TOP - 2], [ZB, TOP - 2], [ZB, 20]], 2.6, k < 0 ? -IW / 2 - 2.5 : IW / 2 - 0.1, 0.05), ID, rgb('#050506')); // the dark gap beside the module
    s.add(extrudeProfile([[F - 1, 2.4], [F, 4], [F, PLATE], [F - 123.4, PLATE], [F - 123.4, 2.4]], 2.3, k < 0 ? -W / 2 : W / 2 - 2.3, 0.35), ID, rgb(plate));
    for (const [z, y] of [[7.3, 33.4], [17.3, 8.6], [90.8, 8.1]]) { s.add(discGeo(3.2, 0.4), side(k, W / 2 - 0.1, y, F - z), rgb(BLACK)); metal.add(discGeo(2.6, 0.6), side(k, W / 2 - 0.1, y, F - z), rgb('#3a3b3e')); for (const q of [0, Math.PI / 2]) s.add(cham(0.6, 2.6, 0.12, 0.02), side(k, W / 2 + 0.45, y, F - z).multiply(new THREE.Matrix4().makeRotationZ(q)), rgb(BLACK)); }
    for (const z of [18, 106.3]) s.add(discGeo(5, 2.6), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(k * 137, 0, F - z), rgb(BLACK));
  }
  const at = (x, y) => [-(x - 605.5) * Q, (549 - y) * Q + 2.5];
  for (const x of [365, 431, 498]) { const [a, b] = at(x, 474); metal.add(ringGeo(3.1, 1.75, 1), rear(a, b, ZB), rgb('#c9b27a')); }
  { const [a, b] = at(298, 457); s.add(fluteGeo('bqvol', [[3.6, 0], [3.5, 6.2, 1], [3.1, 6.8], [0, 6.8]], 20), rear(a, b, ZB), rgb('#2a2b2d')); }
  for (const x of [89, 567, 1107]) { const [a, b] = at(x, 461); metal.add(discGeo(2.9, 1.3), rear(a, b, ZB), rgb('#3a3b3e')); }
};
const Q = 308 / 1211; // mm per px in the photo of the back
/** the back, drawn as seen from behind: positions in that photo */
const back = (ink) => (q) => {
  const X = (x) => ((x - 605.5) * Q + IW / 2) * (100 / q.w), Y = (y) => (TOP - 2.5 - (549 - y) * Q) * (100 / q.l), T = (s, x, y, h = 1.9) => q.txt(s, X(x), Y(y), h, { c: ink, w: 600, st: 'semi-expanded' }), box = (a, b, c, d, o) => q.box(X(a), Y(b), X(c), Y(d), o), dot = (x, y, r, c) => q.dot(X(x), Y(y), r, c);
  for (const [s, x, y] of [['POWER', 164, 432], ['VOLUME', 298, 432], ['PHONES', 364, 432], ['OUTPUT', 431, 432], ['MIX IN', 498, 432], ['ON', 149, 490], ['OFF', 181, 490], ['OUT', 688, 489.5], ['MIDI', 727, 489.5], ['IN', 766, 489.5]]) T(s, x, y);
  box(701, 489, 714, 490.4, { f: ink }); box(741, 489, 758, 490.4, { f: ink }); for (const [x, y] of [[156, 480], [172, 480], [285, 480], [311, 480]]) dot(x, y, 0.4, ink);
  { const g = q.g, [a, b] = [q.X(X(234)), q.Y(Y(433))]; g.strokeStyle = g.fillStyle = ink; g.lineWidth = 0.28; g.beginPath(); g.moveTo(a - 3, b); g.lineTo(a + 2.6, b); g.moveTo(a - 1.6, b); g.lineTo(a - 0.2, b - 1.2); g.lineTo(a + 1, b - 1.2); g.moveTo(a - 0.6, b); g.lineTo(a + 0.6, b + 1.2); g.lineTo(a + 1.6, b + 1.2); g.stroke(); g.beginPath(); g.arc(a - 3, b, 0.6, 0, 7); g.arc(a + 1.2, b - 1.2, 0.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(a + 2.5, b - 0.6); g.lineTo(a + 3.6, b); g.lineTo(a + 2.5, b + 0.6); g.fill(); g.fillRect(a + 1.5, b + 0.8, 0.8, 0.8); }
  box(145, 450, 188, 474, { f: '#9fa1a2', r: 0.3 }); box(147, 452, 186, 472, { f: '#0b0b0c' }); box(149, 454, 159, 470, { f: '#dcdcd8' }); box(162, 452, 185, 472, { f: '#26272a' });
  box(217, 468, 255, 487, { f: '#a9abad', r: 1.6 }); box(220, 471, 252, 484, { f: '#060607', r: 1.1 }); for (const x of [365, 431, 498]) dot(x, 474, 1.8, '#040405');
  for (const x of [689, 767]) q.din(X(x), Y(443), 7.4);
  roland(q.g, q.X(X(813)), q.Y(Y(443)), 10.4, ink); box(1149, 419, 1163, 451, { f: '#040405', s: 'rgba(255,255,255,.18)', lw: 0.3, r: 0.8 }); box(1147.5, 487, 1160.5, 499, { f: ink, r: 0.3 }); q.ring(X(1154), Y(486), 1.1, ink, 0.45); T('K', 1154, 493.5, 2.3); q.txt('K', X(1154), Y(493.5), 2.3, { c: '#1d1d1f', w: 800 });
  box(455, 507, 570, 542, { f: '#0c0c0d', r: 1 }); box(466, 516, 551, 537, { f: '#1d1d1f', r: 0.6 }); box(18, 531, 455, 534, { f: 'rgba(0,0,0,.7)' }); box(570, 531, 1195, 534, { f: 'rgba(0,0,0,.7)' });
};
export const BOUTIQUE = (body, plate, ink) => ({ size: [W, D, PLATE, PLATE], tall: 51, verified: true, opt: { body, ppm: 9, metal: 0.12, solid: shell(body, plate), deck: [TOP, ZB + F + 0.5, TOP, ZF + F, IW], backs: [{ at: [TOP, ZB, 2.5, ZB], w: IW, draw: back(ink) }] } });
/** the top of the module in the pixels of the photo from above, where the plates run from y 27 to 700 */
export const layout = (p, o) => plan(p, 24, 700 - (F - ZB - 0.5) / K, IW / K, (ZF - ZB - 0.5) / K, o);

// ---------------------------------------------------------------- the thin, round lettering of the TR-808: capitals 20 high, small letters 15
const o = 'M15 -7.5A7.5 7.5 0 1 1 0 -7.5A7.5 7.5 0 1 1 15 -7.5';
const ROUND = { C: ['M16.6 -17.2A10 10 0 1 0 16.6 -2.8', 17], R: ['M0 0V-20H7A5.6 5.6 0 0 1 7 -8.8H0M6 -8.8L12.5 0', 13], T: ['M0 -20H15M7.5 -20V0', 15], '-': ['M0 -9.5H13', 13], 0: ['M0 -10A6.6 10 0 1 1 13.2 -10A6.6 10 0 1 1 0 -10', 13.2], 8: ['M1.2 -15.2A4.8 4.8 0 1 1 10.8 -15.2A4.8 4.8 0 1 1 1.2 -15.2M0 -5.3A6 5.3 0 1 1 12 -5.3A6 5.3 0 1 1 0 -5.3', 12],
  h: ['M0 0V-20M0 -9A5.5 6 0 0 1 11 -9V0', 11], y: ['M0 -15V-6.5A5.5 6 0 0 0 11 -6.5M11 -15V0Q11 5 4 5', 11], t: ['M4 -19V-4Q4 0 9 0M0 -14H9', 9], m: ['M0 0V-10A4.5 5 0 0 1 9 -10V0M9 -10A4.5 5 0 0 1 18 -10V0', 18], o: [o, 15], p: [`${o}M0 5.5V-7.5`, 15], u: ['M0 -15V-6A5.5 6 0 0 0 11 -6V-15M11 -6V0', 11], n: ['M0 0V-9A5.5 6 0 0 1 11 -9V0', 11], e: ['M1.4 -5.4L14.4 -9.6A7.5 7.5 0 1 0 13 -2.4', 14.6], r: ['M0 0V-9Q0 -15 6 -15', 6], l: ['M0 0V-20', 1.4], d: [`${o}M15 0V-20`, 15], s: ['M9.3 -13.4Q7.5 -15 5 -15Q0.4 -15 0.4 -11.4Q0.4 -8.2 5 -7.6Q10 -7 10 -3.7Q10 0 5 0Q2 0 0 -1.8', 10] };
/** word in that lettering from photo position x0 to x1, standing on y; h = height of the capitals in photo pixels, lw in mm, mm = size of a pixel */
export const round = ({ g, at }, s, x0, x1, y, h, lw, c, mm = K) => {
  const k = (h * mm) / 20, gap = 3.6, [a, b] = at(x0, y), [e] = at(x1, y), w = [...s].reduce((n, q) => n + ROUND[q][1] + gap, -gap) * k, sx = (e - a - lw) / w; let x = a + lw / 2;
  for (const q of s) { const path = new Path2D(); path.addPath(new Path2D(ROUND[q][0]), new DOMMatrix([k * sx, 0, 0, k, x, b])); g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'butt'; g.stroke(path); x += (ROUND[q][1] + gap) * k * sx; }
};

// ---------------------------------------------------------------- TR-08
const PANEL = '#2b2a2c', GREY = '#8f8d83', PRINT = '#a5a399', CREAM = '#bdbc82', INK = '#242324', RED = '#a03c24', ORANGE = '#c97c2c', WHITE = '#d3ccb8', LAMP = '#ff3a22';
const STEP = ['#a83024', '#c9761f', '#b3ae3c', '#d5cdb8'];
const tr08 = (p) => {
  const P = layout(p, { bg: PANEL, ink: PRINT }), T = tools(p, P, K, { ink: PRINT }), { X, Y, at, box, g } = T, ln = (pts, w = 0.3, c = PRINT) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w), put = (x, y, z = 0, a = 0) => p.at(...at(x, y), (-a * Math.PI) / 180).multiply(p.lift(z)), up = (m, y, z) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, z));
  /** text centred on x, y with capitals h high and w wide, all in photo pixels */
  const f = (s, x, y, h, w, c = PRINT, W2 = 560) => { const [a, b] = at(x, y); g.save(); g.font = `${W2} semi-condensed 100px "Archivo Variable", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.translate(a, b + (h * K) / 2); g.scale((w * K) / g.measureText(s).width, (h * K) / 69); g.fillText(s, 0, 0); g.restore(); };
  /** yellow name plate: capitals large, the other letters as small capitals */
  const plate = (s, x, y, c = CREAM) => {
    box(x - 33, y - 9.4, x + 33, y + 9.4, { f: c, r: 0.7 }); const [a, b] = at(x, y + 6), font = (q) => { g.font = `600 semi-condensed ${/[a-z]/.test(q) ? 2.15 : 3.05}px "Archivo Variable", sans-serif`; }; let w = 0; for (const q of s) { font(q); w += g.measureText(q.toUpperCase()).width + 0.06; }
    g.save(); g.translate(a, b); g.scale(Math.min(1, (61 * K) / w), 1); g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; let n = -w / 2; for (const q of s) { font(q); g.fillText(q.toUpperCase(), n, 0); n += g.measureText(q.toUpperCase()).width + 0.06; } g.restore();
  };
  const arrow = (x, y, d, c) => { box(Math.min(x, x + d * 7), y - 2.6, Math.max(x, x + d * 7), y + 2.6, { f: c }); p.poly([[X(x + d * 6), Y(y - 7)], [X(x + d * 16), Y(y)], [X(x + d * 6), Y(y + 7)]], c); };
  /** small knob with a coloured top; level knobs have a red dot in their scale */
  const knob = (x, y, c, turn, mark) => {
    const [a, b] = at(x, y), m = put(x, y, 0, turn); g.strokeStyle = PRINT; g.lineWidth = 0.34; g.beginPath(); for (let i = -150; i <= 150; i += 30) { const q = (i * Math.PI) / 180, r = Math.abs(i) > 120 ? 6.3 : i ? 5 : 4.6, e = 6.6 + (Math.abs(i) > 120 ? 0.5 : 0); g.moveTo(a + Math.sin(q) * (r - 0.2), b - Math.cos(q) * (r - 0.2)); g.lineTo(a + Math.sin(q) * e, b - Math.cos(q) * e); } g.stroke(); if (mark) p.dot(X(x + 32.5), Y(y - 10), 0.36, '#c23a2a');
    p.shade(a, b, 6.4); p.solid.add(fluteGeo('bq8', [[4.5, 0], [4.45, 1.8], [4.15, 2.2, 1], [3.75, 9, 1], [3.4, 9.6], [0, 9.6]], 26), m, rgb('#161617')); p.solid.add(discGeo(2.95, 0.25), up(m, 0, 9.55), rgb(c)); p.solid.add(cham(1, 1.5, 0.2, 0.03), up(m, 2.35, 9.72), rgb('#121213'));
  };
  /** black knob with a grained top and an orange pointer; r0 = the skirt, r = the grip */
  const big = (x, y, r0, r, h, turn, line = 1) => {
    const [a, b] = at(x, y), m = put(x, y, 0, turn), n = r > 7 ? 44 : 30; p.shade(a, b, Math.max(r0, r) * 1.25); if (r0) p.solid.add(cached(`bqs${r0}`, () => lathe([[r0, 0], [r0, 1.2], [r + 0.6, 3.4], [0, 3.4]], 44)), m, rgb('#1b1b1c'));
    p.solid.add(fluteGeo(`bqb${r}`, [[r, 0], [r * 0.98, r0 ? 3 : 0.8, 1], [r * 0.93, h - 0.7, 1], [r * 0.88, h], [0, h]], n), m, rgb('#161617')); p.solid.add(discGeo(r * 0.86, 0.1), up(m, 0, h - 0.03), rgb('#2a2a2b'));
    for (let i = 0; i < r * r * 2.2; i++) { const q = p.rnd() * 6.283, e = Math.sqrt(p.rnd()) * r * 0.82; p.solid.add(cham(0.55, 0.3, 0.1, 0.02), m.clone().multiply(new THREE.Matrix4().makeRotationZ(p.rnd() * 3.1).setPosition(Math.cos(q) * e, Math.sin(q) * e, h + 0.03)), rgb(p.rnd() > 0.5 ? '#3b3b3d' : '#202021')); } // grain
    if (!line) return; p.solid.add(cham(0.62, r * 0.42, 0.25, 0.04), up(m, r * 0.72, h + 0.06), rgb('#e0602c')); p.solid.add(cham(0.62, 0.5, h - (r0 ? 3.4 : 1), 0.05), up(m, r * 0.945, r0 ? 3.3 : 0.9), rgb('#e0602c'));
  };
  const push = (x, y, r, c = '#232325', h = 1.5, ring = r + 0.55) => { p.dot(X(x), Y(y), ring, '#0b0b0c'); p.solid.add(cached(`bqp${r},${h}`, () => lathe([[r, 0], [r, h - 0.35], [r - 0.35, h], [0, h]], 28)), put(x, y), rgb(c)); };
  const led = (x, y, on, m) => { p.dot(X(x), Y(y), 1.95, '#121213'); p.led(X(x), Y(y), LAMP, on, 1.5, m, 1.35); p.solid.add(cached('bqled', () => lathe([[1.6, 0], [1.6, 0.5], [1.15, 1], [0, 1.25]], 18)), put(x, y), rgb('#7a1712')); };
  const slot = (x, y, w, h, yc) => { box(x - w / 2, y - h / 2, x + w / 2, y + h / 2, { f: '#070708', r: 0.3 }); const c = at(x, yc); p.solid.add(cham(w * K * 0.72, 2.7, 2.6, 0.2), p.at(...c), rgb('#1a1a1b')); for (const d of [-0.9, -0.3, 0.3, 0.9]) p.solid.add(cham(w * K * 0.66, 0.22, 0.25, 0.05), p.at(c[0], c[1] + d).multiply(p.lift(2.55)), rgb('#303032')); };
  /** round metal lever, cut off flat; lean -1 is to the left */
  const toggle = (x, y, w, h, lean) => { box(x - w / 2, y - h / 2, x + w / 2, y + h / 2, { f: '#0a0a0b', r: 2 }); const m = put(x + lean * 7, y).multiply(new THREE.Matrix4().makeRotationY(lean * 0.45)); p.metal.add(cached('bqlever', () => lathe([[2.3, 0], [2.3, 10.1], [2.1, 10.3], [0, 10.3]], 28)), m, rgb('#c9cacc')); p.solid.add(discGeo(2.05, 0.1), up(m, 0, 10.27), rgb('#b9babb')); };
  const frame = (x0, y0, x1, y1, c) => box(x0, y0, x1, y1, { s: c, lw: 0.38, r: 0.45 });

  // grey fields, rules and the names
  box(67, 98.5, 1627, 103, { f: PRINT }); box(279, 333.8, 705, 336.4, { f: PRINT });
  box(67, 459, 1222, 598, { f: GREY, r: 0.5 }); box(1241, 565.5, 1629, 598, { f: GREY, r: 0.5 }); box(1481, 347, 1629, 598, { f: GREY, r: 0.7 }); box(279, 455, 1481, 566, { f: PANEL, r: 0.3 }); ln([[67, 452.5], [1476, 452.5]], 0.28, RED);
  roland(g, ...at(1197, 48), 38.5 * K, RED); round(T, 'Computer', 861, 975, 645, 20, 0.43, PRINT); round(T, 'Controlled', 987, 1107, 645, 20, 0.43, PRINT); round(T, 'Rhythm', 1143, 1275, 642, 30, 0.82, RED); round(T, 'Composer', 1297, 1463, 642, 30, 0.82, RED); round(T, 'TR-08', 1498, 1617, 642.5, 30.5, 0.82, RED);

  // tempo
  { const [a, b] = at(92, 170), [c, d] = at(257, 246), show = () => { p.path(g, a, b, c - a, d - b, 1.1); g.fillStyle = '#0c0809'; g.fill(); p.e.fillStyle = '#000'; p.e.fillRect(a - 0.5, b - 0.5, c - a + 1, d - b + 1); p.seg7(X(105), Y(185), tempoText().padStart(5), 3.7, 8.3, 7.5, LAMP, 0, '#1f1111'); }; show(); p.screens.push(show); }
  f('TEMPO', 173, 258, 9, 41); { const x = 172, y = 359, [a, b] = at(x, y); g.beginPath(); g.arc(a, b, 85 * K, 0, 7); g.lineWidth = 12 * K; g.strokeStyle = GREY; g.stroke(); for (let i = 0; i <= 40; i++) { const q = ((-150 + i * 7.5) * Math.PI) / 180, s = Math.sin(q), c = Math.cos(q); p.dot(X(x + s * 75.5), Y(y - c * 75.5), i % 4 ? 0.28 : 0.42, '#d5d3c9'); if (i % 4 === 0) f(String(i / 4), x + s * 85, y - c * 85, 8, i === 40 ? 9 : 5, INK, 500); } big(x, y, 12.2, 9.2, 10.5, 0); }
  f('BANK', 353, 259, 9, 32); push(353, 286.5, 3.45); f('TEMPO/SHUFFLE', 353, 318, 8.5, 90); f('FINE', 353, 355, 9, 26); big(353, 397, 0, 5.5, 10.3, 0, 0); f('VALUE', 353, 440, 9, 33);
  box(113, 491, 234, 562, { f: '#3a2c12', s: '#17120a', lw: 0.5, r: 1 }); p.cap(X(173.5), Y(527), 103 * K, 54 * K, '', { c: '#d6bf96', edge: '#5a4218', t: 3.6 }); box(126, 504.5, 221, 549.5, { f: '#c98a3a', r: 0.4 }); f('START', 174, 519.5, 10.5, 48, '#54362c', 480); ln([[133, 528.5], [216, 528.5]], 0.28, '#54362c'); f('STOP', 174, 538, 10.5, 41, '#54362c', 480);

  // mode and instrument select
  const Cr = (q, w = 0.4) => ln(q, w, CREAM), Rd = (q) => ln(q, 0.32, RED);
  frame(445, 107, 555, 121, CREAM); f('PATTERN WRITE', 500, 114, 9, 92, CREAM); Cr([[558, 114], [581, 114]]); f('INSTRUMENT-SELECT', 634, 114, 9, 100, CREAM); frame(445, 264, 555, 278, CREAM); f('PATTERN CLEAR', 500, 271, 9, 94, CREAM);
  Cr([[445, 114], [412, 114], [412, 311], [482, 311]]); Cr([[452, 121], [452, 154]]); Cr([[452, 147.5], [424, 147.5], [424, 180]]); Cr([[446, 211], [424, 211], [424, 271], [445, 271]]); Cr([[500, 278], [500, 292]]);
  frame(476, 133, 522, 157, PRINT); f('MANUAL', 499, 140.3, 8.5, 39); f('PLAY', 499, 150.8, 8.5, 23); f('2nd PART', 452, 162, 9, 42, CREAM); f('1st PART', 435, 187, 9, 39, CREAM); for (const [x, y] of [[457, 187.5], [475, 169.5], [499.5, 163], [524, 169.5], [542, 187], [450.5, 212]]) p.dot(X(x), Y(y), 0.3, '#d5d3c9');
  frame(585, 121, 685, 135, RED); f('RHYTHM TRACK', 635, 128, 8.5, 84, RED); Rd([[585, 128], [542, 128], [542, 153]]); Rd([[558, 128], [558, 168]]); Rd([[558, 192], [558, 253], [569, 253], [569, 310.5], [521, 310.5]]); f('PLAY', 541, 161, 8.5, 22, RED); f('COM-', 558, 175.8, 8, 19, RED); f('POSE', 558, 186, 8, 19, RED); f('TRACK', 543, 294, 8.5, 35, RED); f('CLEAR', 543, 304, 8.5, 35, RED);
  f('STEP', 451, 295, 8.5, 27, CREAM); f('NUMBER', 451, 305, 8.5, 46, CREAM); f('PRE-SCALE', 451, 319.5, 8.5, 53, CREAM); big(500, 212, 7.9, 5.7, 10.3, 0); push(500, 311, 2.55, '#b3201d', 4.6, 3.55);
  [['RS', 635, 145], ['CP', 674, 156], ['CB', 693, 182], ['CY', 699.5, 211], ['OH', 693, 239], ['CH', 675, 266], ['AC', 635, 276], ['BD', 595, 266], ['SD', 577, 239], ['LT', 571, 211], ['MT', 577, 182], ['HT', 595, 156]].forEach(([s, x, y]) => { box(x - 7.6, y - 6, x + 7.6, y + 6, { f: CREAM, r: 0.45 }); f(s, x, y, 8.4, 10.5, INK, 600); });
  [[7, 636, 158], [8, 663, 165], [9, 680, 183], [10, 686, 210], [11, 680, 236], [12, 662, 255], [1, 636, 262], [2, 609, 255], [3, 591, 236], [4, 585, 210], [5, 591, 183], [6, 609, 165]].forEach(([s, x, y]) => f(String(s), x, y, 7.5, s > 9 ? 7.5 : s === 1 ? 2.6 : 4.5, RED)); big(635, 212, 7.9, 5.7, 10.3, -150);

  // basic variation and fill in
  box(462, 341, 555, 451, { f: GREY, r: 0.5 }); f('BASIC-VARIATION', 508.5, 351.3, 8.5, 81, INK); toggle(508.5, 382, 61, 46, 0); f('A', 486, 417.5, 8.5, 7, INK); f('AB', 508, 417.5, 8.5, 15, INK); f('B', 530, 417.5, 8.5, 7, INK); box(467, 427, 549, 448, { f: PANEL }); led(482, 437, true, steady); led(536, 437, false);
  for (const [s, x, y, a, b, w] of [['16', 591, 371, 599, 377.5, 10], ['12', 610, 352, 617, 359.5, 10], ['8', 642, 344.5, 642, 353, 5.5], ['4', 671, 352, 666.5, 359.5, 5.5], ['2', 691.5, 371, 685, 377.5, 5.5], ['', 0, 0, 592, 402, 0]]) { if (s) f(s, x, y, 8.5, w); p.dot(X(a), Y(b), 0.3, '#d5d3c9'); }
  f('MANUAL', 574, 394, 8.5, 33); f('MEASURES', 580, 436, 8.5, 45); f('AUTO FILL IN', 584, 447, 8.5, 54); big(642, 402, 7.9, 5.7, 10.3, -63);

  // instruments
  for (const x of [710, 786, 863, 939, 1016, 1092, 1168, 1244, 1321, 1397, 1474]) ln([[x, 108], [x, x === 710 ? 450 : 436]], 0.3); for (const x of [1550, 1626]) ln([[x, 108], [x, 341]], 0.3);
  plate('TriggerOut', 749, 149.5); { const [a, b] = at(749, 194); p.shade(a, b, 5); p.solid.add(ringGeo(3.75, 2.1, 0.9), p.at(a, b), rgb('#121213')); p.metal.add(ringGeo(2.15, 1.7, 0.5), p.at(a, b), rgb('#55565a')); p.dot(X(749), Y(194), 2.2, '#020203'); } push(749, 287, 3.75, '#2c2c31', 1.7, 4.2); ln([[715, 322], [781, 322]], 0.3);
  const C = [824.5, 901, 977, 1054, 1130, 1207, 1283, 1359, 1435, 1511, 1588]; C.forEach((x, i) => { f('LEVEL', x, 148, 9, 35); knob(x, 194, ORANGE, [60, 20, -35, 5, 40, -60, -20, -95, -10, 30, 15][i], i !== 10); });
  [['TONE', 31, -30], ['TONE', 31, 45], ['TUNING', 44, 0], ['TUNING', 44, 15], ['TUNING', 44, -20]].forEach(([s, w, a], i) => { f(s, C[i], 240.5, 9, w); knob(C[i], 286.5, WHITE, a); }); f('TONE', C[8], 240.5, 9, 31); knob(C[8], 286.5, WHITE, 25); f('DECAY', C[9], 240.5, 9, 38); knob(C[9], 286.5, WHITE, -50);
  f('LEVEL', 748, 333, 9, 35); knob(748, 379, ORANGE, -70, true); f('DECAY', C[0], 333, 9, 38); knob(C[0], 379, WHITE, 75); f('SNAPPY', C[1], 333, 9, 47); knob(C[1], 379, WHITE, 10); f('DECAY', C[8], 333, 9, 38); knob(C[8], 379, WHITE, -15);
  'LowConga,MidConga,HiConga,CLaves,MAracas'.split(',').forEach((s, i) => { plate(s, C[i + 2], 332.5); slot(C[i + 2] + 2, 378, 25, 34, i % 3 === 1 ? 371 : 385); }); 'ACcent,BassDrum,SnareDrum,LowTom,MidTom,HiTom,RimShot,handClaP,CowBell,CYmbal'.split(',').forEach((s, i) => plate(s, i ? C[i - 1] : 749, 426.5)); plate('OpenHihat', 1512, 332.5); plate("Cls'dHihat", 1588, 240);
  push(1589.5, 286, 3.75, '#232325', 1.7, 4.2); f('MENU/', 1588, 316, 9, 40); f('SUB STEP', 1588, 327, 9, 56);

  // steps
  f('PRE-SCALE', 353, 491, 9, 61); slot(353, 527, 26, 57, 533); [[461, 391, 510], [467, 396.5, 522], [473, 402, 534], [479, 407, 546]].forEach(([y, x, y1], i) => { f(String(i + 1), 372, y1, 8.5, i ? 5.5 : 3); ln([[377, y1], [x, y1], [x, y], [521, y]], 0.32); });
  [[[520, 680], [700, 860], [880, 1041], [1061, 1222], [1241, 1402], [1422, 1463]], [[520, 860], [880, 1222], [1241, 1463]], [[520, 740], [760, 981], [1001, 1222], [1241, 1463]], [[520, 981], [1001, 1463]]].forEach((q, i) => q.forEach(([a, b]) => box(a, 459.4 + i * 6, b, 462.8 + i * 6, { f: PRINT })));
  box(443, 483, 510, 497, { f: PRINT }); f('STEP NO', 477, 490, 10, 57, INK); arrow(510, 490, 1, PRINT); f('1st PART', 444.5, 511, 8.5, 49); f('2nd PART', 442, 544, 8.5, 53); led(489, 510, true, steady); led(489, 543, false);
  for (let i = 0; i < 16; i++) {
    const x = 539 + i * 60.27, c = STEP[i >> 2], w = 37.5 * K, n = i % 12, one = (s) => (s < 10 ? (s === 1 ? 3.2 : 1) : 0); box(x - 20.5, 496, x + 20.5, 557.5, { f: '#111112', r: 0.6 });
    p.solid.add(cham(w, 15 * K, 2.5, 0.3), p.at(...at(x, 506.5)), rgb(c)); p.solid.add(cham(w, 43 * K, 3.1, 0.45), p.at(...at(x, 534)), rgb(c)); // the key has a low step at the back, with the light in it
    p.solid.add(discGeo(1.3, 3.12), p.at(...at(x, 512)), rgb('#1f1b1c')); p.led(X(x), Y(512), LAMP, i === 0 || i === 12, 1, (_, rest) => chase(16)(i, rest), 3.3);
    f(String(i + 1), x - 0.5, 489, 10.5, i > 8 ? 14 : one(i + 1) > 1 ? 4 : 7.5, CREAM, 620); f(String(i < 12 ? i + 1 : n + 1), x - 1, 583, 16.5, i > 8 && i < 12 ? 23 : n ? 11.5 : 7.5, INK, 480);
  }
  box(331, 573, 456, 594, { f: PANEL }); f('BASIC RHYTHM', 393.5, 583.5, 10.5, 102, GREY); arrow(456, 583.5, 1, PANEL); box(1501, 571, 1610, 592.5, { f: PANEL }); f('INTRO/FILL IN', 1555, 582, 10.5, 93, GREY); arrow(1501, 582, -1, PANEL);

  // intro and fill in
  f('I/F-VARIATION', 1558, 358, 8.5, 82, INK); toggle(1560, 389.5, 62, 45, -1); f('A', 1537, 424, 8.5, 7, INK); f('B', 1581, 424, 8.5, 7, INK); ln([[1487, 436.5], [1622, 436.5]], 0.4, INK); f('INTRO SET', 1555, 466, 9, 60, INK); ln([[1503, 473.5], [1607, 473.5]], 0.28, INK); f('FILL IN TRIGGER', 1555, 481, 9, 92, INK);
  box(1519, 495, 1592, 556, { f: '#3a2c12', s: '#17120a', lw: 0.5, r: 1 }); p.cap(X(1557), Y(525), 54 * K, 43 * K, '', { c: '#d6bf96', edge: '#5a4218', t: 3.6 }); box(1534, 507, 1580.5, 543, { f: '#c98a3a', r: 0.4 }); f('TAP', 1557, 526, 11, 28, '#54362c', 480);
};

export const BOUTIQUES = { 'roland-tr-08': { ...BOUTIQUE(PANEL, '#232325', '#a9aaa8'), draw: tr08 } };
