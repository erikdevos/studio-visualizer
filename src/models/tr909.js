// Roland TR-909 Rhythm Composer, laid out from a straight-on photo; x and y are positions in that photo (0.3237 mm per px).
import * as THREE from 'three';
import { cached, cham, chase, discGeo, extrudeProfile, lathe, rgb, steady, taperGeo } from './kit.js';
import { plan } from './replicas.js';
import { roland } from './airas.js';
import { tools } from './electribes.js';

const K = 0.3237, W = 486, D = 300, IW = 470, CW = 8;
const BODY = '#d6d3cb', CHEEK = '#7a766a', INK = '#2c2d39', NAVY = '#373847', ORANGE = '#dc6210', KNOB = '#2a2a2f', KEY = '#c6bfae', CREAM = '#eee5c8', LAMP = '#ff3424', PAPER = '#eceae6', BLACK = '#0c0c0e';
const ID = new THREE.Matrix4(), up = (m, x, y, z) => m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z));
// side view as [z, y], measured in a photo from the side: the published height of 105 mm is the rear edge, feet included
const REAR = [-119.6, 105], FRONT = [150, 39.7], LIP = [150, 17.3], TOE = [141.7, 4.5], HEEL = [-134.6, 4.5], KNEE = [-150, 33.1];

const solid = ({ solid: s, metal }) => {
  parts(s, metal);
  s.add(extrudeProfile([TOE, LIP, FRONT, REAR, KNEE, HEEL], IW, -IW / 2, 0.4), ID, rgb(BODY));
  for (const k of [-1, 1]) {
    const slab = (pts, t, c = CHEEK) => s.add(extrudeProfile(pts, t, k < 0 ? -IW / 2 - t : IW / 2, 0.4), ID, rgb(c));
    slab([[90, 4.9], [33, 20], [-127, 56], [-139.5, 57], [-149.4, 33.1], [-134.2, 4.9]], CW - 5, '#67645a'); // bottom of the hollow
    slab([[-139.9, 58], REAR, FRONT, LIP, TOE, [94.8, 4.5]], CW); // upper part, a wedge of its own
    slab([[-141.2, 52.5], KNEE, HEEL, [72, 4.5], [33, 14.8], [-126, 14.6], [-137.7, 33.9], [-130.3, 50.2]], CW - 0.8); // frame around the hollow
    for (const z of [-108, 107]) s.add(cached('909foot', () => lathe([[12.2, 0], [13, 1], [13, 5], [0, 5]], 28)), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(k * 197, 0, z), rgb('#111112'));
  }
};

/** text centred on a, b (mm), stretched to a width of w with capitals h high */
const fit = (g, s, a, b, h, w, c, bold = 600) => { g.save(); g.font = `${bold} normal 100px "Archivo Variable", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.translate(a, b + h / 2); g.scale(w / g.measureText(s).width, h / 69); g.fillText(s, 0, 0); g.restore(); };
/** Phillips screw */
const screw = (s, m, r) => { s.add(cached(`909screw${r}`, () => lathe([[r, 0], [r * 0.94, r * 0.45], [r * 0.55, r * 0.72], [0, r * 0.76]], 20)), m, rgb('#19191b')); for (const q of [0.4, 0.4 + Math.PI / 2]) s.add(cham(r * 0.24, r * 1.05, 0.15, 0.03), up(m.clone().multiply(new THREE.Matrix4().makeRotationZ(q)), 0, 0, r * 0.76 - 0.03), rgb('#58585b')); };

// ---------------------------------------------------------------- the back as seen from behind: positions in a photo of it, where the face leans back and looks a little shorter
const Q = W / 1499, LEN = Math.hypot(REAR[1] - KNEE[1], REAR[0] - KNEE[0]), V = LEN / 226, X9 = (x) => (x - 900) * Q + IW / 2, Y9 = (y) => (y - 197) * V;
const JACKS = [['R(MONO)', 423, 36], ['L', 480, 4], ['RIDE', 547, 18], ['CRASH', 604, 28], ['HI HAT', 662, 25], ['CLAP', 718, 21.5], ['RIM SHOT', 777, 39], ['HI TOM', 832, 28], ['MID TOM', 891, 35], ['LOW TOM', 946, 39.5], ['SNARE', 1005, 27], ['BASS DRUM', 1060, 48]];
/** everything that sticks out; part of the case, because the kit merges the parts before it draws the back */
const parts = (s, metal) => {
  const face = ([za, ya], [zb, yb]) => { const S = Math.hypot(ya - yb, za - zb), c = (ya - yb) / S, n = (za - zb) / S; return new THREE.Matrix4().set(-1, 0, 0, IW / 2, 0, c, n, ya, 0, n, -c, za, 0, 0, 0, 1); }, main = face(REAR, KNEE), low = face(KNEE, HEEL), put = (x, y, z = 0) => up(main, X9(x), -Y9(y), z);
  const block = (a, b, c, d, t, col, z = 0) => s.add(cham((c - a) * Q, (d - b) * V, t, 0.3), put((a + c) / 2, (b + d) / 2, z), rgb(col));
  const jack = (x, y) => { s.add(cached('909jack', () => lathe([[5.8, 0], [5.8, 1.6], [5.2, 2.2], [3.5, 2.2], [3.2, 0.45]], 32)), put(x, y), rgb('#1b1b1f')); s.add(discGeo(3.4, 0.5), put(x, y), rgb('#020203')); };
  const din = (x, y, a, b) => {
    const m = put(x, y); s.add(cached('909din', () => lathe([[7.8, 0], [7.8, 1.2], [7.4, 1.6], [6.6, 1.6], [6.4, 0.7], [0, 0.7]], 36)), m, rgb('#1e1e24')); s.add(cham(2.6, 2.6, 1.1, 0.05), up(m, 0, 5.4, 0), rgb('#050506'));
    for (let i = 0; i < 5; i++) { const t = (i / 4) * Math.PI; s.add(discGeo(0.85, 0.82), up(m, -Math.cos(t) * 4, -Math.sin(t) * 4 + 0.4, 0), rgb('#020203')); } for (const c of [a, b]) s.add(cached('909rivet', () => lathe([[3, 0], [2.8, 1], [1.6, 1.6], [0, 1.7]], 20)), put(c, y), rgb('#131316'));
  };
  block(214, 217.5, 272, 396, 1.6, '#101014'); block(221, 225, 265, 390, 1.9, '#26262e'); // cartridge slot
  for (const [, x] of JACKS) jack(x, 291); for (const x of [546.5, 602.5, 683.5, 739.5]) jack(x, 377.5); din(449, 366.7, 414.6, 485); din(835.5, 367, 800, 870); din(935, 367, 899, 968); din(1033, 367, 1000, 1068);
  for (const [x, y] of [[245, 205], [237, 408], [514, 246], [747, 247], [975, 248], [577, 332], [708, 332]]) screw(s, put(x, y), 2.7); for (const x of [1224, 1445]) screw(s, put(x, 285), 4.2); for (const x of [212, 1588]) screw(s, up(low, X9(x), -17.2, 0), 2.7);
  block(1485, 256.7, 1552, 302, 1.6, '#17171b'); block(1496, 262, 1544, 294, 1.7, '#060608'); s.add(cham(14, 9.6, 3.2, 0.9), put(1522, 278), rgb('#2c2d36')); // power switch, mains socket
  s.add(cached('909inlet', () => new THREE.ExtrudeGeometry(new THREE.Shape([[78, 0], [76, 9], [37, 31], [-37, 31], [-76, 9], [-78, 0], [-76, -9], [-37, -32], [37, -32], [76, -9]].map(([x, y]) => new THREE.Vector2(x * Q, y * V))), { depth: 2.6, bevelThickness: 0.5, bevelSize: 0.5, bevelOffset: -0.5, bevelSegments: 1 })), put(1524, 368.5), rgb('#1b1b20'));
  block(1485, 340, 1568, 393, 1.2, '#26262c', 3); block(1491, 345, 1562, 388, 0.3, '#030304', 4.15); for (const x of [1509, 1540]) metal.add(cham(1.6, 4.5, 0.6, 0.1), put(x, 366, 4.3), rgb('#d9d9da')); for (const x of [1464, 1589]) screw(s, put(x, 367, 3.2), 2.5);
};
const back = (q) => {
  const g = q.g, f = (s, x, y, h, w) => fit(g, s, X9(x), Y9(y), h * Q, w * Q, INK), ln = (pts, w = 0.45) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X9(x), Y9(y))); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
  f('CARTRIDGE', 323, 249, 8, 68); f('M-64C', 323.5, 264, 6.5, 27.5); f('MASTER OUT', 452.5, 249.6, 8, 70); f('MULTI OUT', 804.6, 251, 8, 56); ln([[393, 257.5], [511, 257.5]]); ln([[518, 257.5], [1091, 257.5]]); for (const [s, x, w] of JACKS) f(s, x, 264.5, 6, w);
  f('SYNC  IN', 451, 331, 6, 38); f('START/STOP', 546.7, 351, 6, 51); f('TRIG OUT', 604, 346.5, 6, 38); f('(RIM SHOT)', 604, 355.5, 6, 45); f('SAVE/OUT', 683.5, 351, 6, 42); f('LOAD/IN', 739.5, 351, 6, 34); f('OUT', 885, 331.7, 6, 16.5); ln([[835.5, 344], [835.5, 337], [935, 337], [935, 344]], 0.3); f('IN', 1033, 331.7, 6, 8);
  ln([[390, 401.8], [639.6, 401.8]]); ln([[646, 401.8], [776.7, 401.8]]); ln([[783, 401.8], [1086, 401.8]]); f('EXT CONTROL', 514.6, 410, 8, 77.5); f('TAPE MEMORY/SYNC', 711, 410, 8, 110); f('MIDI', 935, 410, 8, 22);
  for (const x of [1118, 1133.5, 1149, 1164, 1179]) { q.path(g, X9(x) - 0.85, Y9(220), 1.7, Y9(279) - Y9(220), 0.85); g.fillStyle = '#08080a'; g.fill(); }
  fit(g, 'Roland', X9(1260.5), Y9(368), 71 * V, 341 * Q, NAVY, 560); f('POWER', 1516, 231, 8, 39); f('ON', 1499, 245.5, 6, 12); f('OFF', 1531.7, 245.5, 6, 16); f('AC', 1521, 326, 7, 14);
};
const sole = (q) => { q.g.beginPath(); q.g.arc(X9(1501), 17.2, 1.9, 0, 7); q.g.fillStyle = '#08080a'; q.g.fill(); };

// ---------------------------------------------------------------- the wide square lettering of the names: capitals 20 high
const WIDE = { T: ['M0 2.3H26M13 2.3V20', 26], R: ['M0 2.3H20.5Q24.7 2.3 24.7 6.5V7.2Q24.7 11.4 20.5 11.4H2.3V20M19.6 11.4L24.6 20', 27], P: ['M0 2.3H20.5Q24.7 2.3 24.7 6.5V7.2Q24.7 11.4 20.5 11.4H2.3V20', 27], '-': ['M0 11.4H10', 10], 9: ['M0.6 17.7H17.1Q21.3 17.7 21.3 13.5V6.5Q21.3 2.3 17.1 2.3H6.5Q2.3 2.3 2.3 6.5V7.2Q2.3 11.4 6.5 11.4H18', 23.6],
  0: ['M6.5 2.3H17.5Q21.7 2.3 21.7 6.5V13.5Q21.7 17.7 17.5 17.7H6.5Q2.3 17.7 2.3 13.5V6.5Q2.3 2.3 6.5 2.3Z', 24], H: ['M2.3 0V20M23.7 0V20M2.3 10H23.7', 26], Y: ['M2.3 0V6Q2.3 10.2 6.5 10.2H19.5Q23.7 10.2 23.7 6V0M13 10.2V20', 26], M: ['M2.3 20V2.3H7L17 16L27 2.3H31.7V20', 34], C: ['M25 2.3H6.5Q2.3 2.3 2.3 6.5V13.5Q2.3 17.7 6.5 17.7H25', 25],
  S: ['M24 2.3H5.5Q2.3 2.3 2.3 5.5V6.8Q2.3 10 5.5 10H20.5Q23.7 10 23.7 13.2V14.5Q23.7 17.7 20.5 17.7H1', 26], E: ['M25 2.3H6.5Q2.3 2.3 2.3 6.5V13.5Q2.3 17.7 6.5 17.7H25M2.3 10H24', 25], ' ': ['', 8] };
WIDE.O = WIDE[0];

const draw = (p) => {
  const P = plan(p, 171.5, 168, 1452, 862, { bg: BODY, ink: INK }), T = tools(p, P, K, { ink: INK }), { X, Y, at, box, g } = T, put = (x, y, z = 0, a = 0) => p.at(...at(x, y), (-a * Math.PI) / 180).multiply(p.lift(z)), ln = (pts, w = 0.42, c = INK) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w);
  /** text centred on x, y with capitals h high and w wide, all in photo pixels */
  const f = (s, x, y, h, w, c = INK, bold = 600) => fit(g, s, ...at(x, y), h * K, w * K, c, bold);
  const wide = (s, x0, x1, y0, y1) => { const [a, b] = at(x0, y0), [c, d] = at(x1, y1), w = [...s].reduce((n, q) => n + WIDE[q][1] + 1.7, -1.7); g.save(); g.translate(a, b); g.scale((c - a) / w, (d - b) / 20); g.strokeStyle = NAVY; g.lineWidth = 4.6; g.lineJoin = 'miter'; for (const q of s) { g.stroke(new Path2D(WIDE[q][0])); g.translate(WIDE[q][1] + 1.7, 0); } g.restore(); };
  /** scale of n ticks; every tenth part is longer */
  const ticks = (x, y, n, r, long, short) => { const [a, b] = at(x, y); for (let i = 0; i <= n; i++) { const big = (i * 10) % n === 0, q = ((-150 + (300 * i) / n) * Math.PI) / 180, e = big ? long : short; g.beginPath(); g.moveTo(a + Math.sin(q) * r, b - Math.cos(q) * r); g.lineTo(a + Math.sin(q) * e, b - Math.cos(q) * e); g.strokeStyle = INK; g.lineWidth = i % n ? 0.28 : 0.5; g.stroke(); } };
  const knob = (x, y, turn) => {
    ticks(x, y, 10, 5.4, 8, 8); const [a, b] = at(x, y), m = put(x, y, 0, turn); p.shade(a, b, 8); p.solid.add(cached('909knob', () => lathe([[6.1, 0], [5.75, 11.3], [5.3, 12], [0, 12]], 40)), m, rgb(KNOB)); p.solid.add(discGeo(5.2, 0.1), up(m, 0, 0, 11.96), rgb('#3a3a3f'));
    p.solid.add(cham(0.95, 1.8, 0.2, 0.04), up(m, 0, 4.75, 11.96), rgb(ORANGE)); p.solid.add(cham(0.95, 0.7, 11.2, 0.05), up(m, 0, 5.72, 0.3), rgb(ORANGE));
  };
  const big = (x, y, turn) => {
    ticks(x, y, 50, 11, 15.8, 14.4); const [a, b] = at(x, y), m = put(x, y, 0, turn); p.shade(a, b, 15); p.solid.add(cached('909big', () => lathe([[11.7, 0], [11.2, 15], [10.6, 15.8], [0, 15.8]], 56)), m, rgb(KNOB)); p.solid.add(discGeo(10.5, 0.1), up(m, 0, 0, 15.76), rgb('#3a3a3f'));
    p.solid.add(cham(1.1, 5.4, 0.2, 0.04), up(m, 0, 8.2, 15.76), rgb(ORANGE)); p.solid.add(cham(1.1, 0.8, 15, 0.05), up(m, 0, 11.15, 0.3), rgb(ORANGE));
  };
  /** square key in a black frame; on: what its light does */
  const key = (x, y, c, on) => {
    box(x - 29.2, y - 29.2, x + 29.2, y + 29.2, { f: BLACK, r: 0.5 }); const m = put(x, y); p.solid.add(taperGeo(17.4, 17.4, 12.2, 13, 7.6), m, rgb(c)); p.solid.add(cham(12, 12.8, 0.35, 0.3), up(m, 0, 0, 7.55), rgb(c, 1.08));
    if (on) { const w = up(m, 0, 4, 7.85); p.solid.add(cham(5.4, 2.4, 0.12, 0.02), w, rgb('#1d1a22')); p.lamps.add(cham(5, 2, 0.16, 0.02), w, rgb(LAMP), 0, on); }
  };
  /** small square button with a light in the middle */
  const btn = (x, y, lit, c = '#b7a3a6') => { box(x - 13.2, y - 12.8, x + 13.2, y + 12.8, { f: '#3e3c45', r: 0.5 }); const m = put(x, y); p.solid.add(cham(7.5, 7.3, 2, 0.7), m, rgb('#8f8b94')); p.solid.add(cham(4.7, 4.7, 2.5, 0.3), m, rgb('#cfc9c9')); p.solid.add(cham(3.1, 3.1, 2.6, 0.1), m, rgb(c)); if (lit) { p.lamps.add(cham(3.3, 3.3, 2.7, 0.1), m, rgb(LAMP), 0, steady(0, 1)); } };
  const bar = (a, y0, b, y1, c = NAVY) => box(a, y0, b, y1, { f: c });

  // names
  roland(g, ...at(253.8, 213), 11.75, ORANGE); wide('TR-909', 255, 588, 400, 447); wide('RHYTHM COMPOSER', 1091, 1511, 427, 448);

  // instruments
  for (const [s, x0, x1, t] of [['TOTAL ACCENT', 260.4, 363.5, [[311.7, 81]]], ['BASS DRUM', 367.5, 505.8, [[436, 63]]], ['SNARE DRUM', 510, 648, [[579, 70]]], ['LOW TOM', 652, 790, [[721, 51]]], ['MID TOM', 794, 932, [[863, 46]]], ['HI TOM', 936.3, 1074, [[1005.6, 37]]], ['RIM SHOT/HAND CLAP', 1078.3, 1216.6, [[1113, 51], [1176, 61]]], ['HI HAT', 1220.8, 1358.8, [[1289.6, 34]]], ['CYMBAL', 1363, 1505, [[1432.5, 44]]]]) { bar(x0, 469.7, x1, 485.8); s.split('/').forEach((q, i) => f(q, t[i][0], 477.7, 7.3, t[i][1], ORANGE)); }
  for (const x of [365.4, 507.5, 649.6, 791.7, 933.8, 1076, 1218, 1360.8]) ln([[x, 488], [x, 640]]); ln([[256.3, 469.5], [256.3, 640]]); ln([[1509, 470], [1509, 641]]);
  const WD = { TUNE: 21.7, LEVEL: 25.4, ATTACK: 31, DECAY: 26.7, TONE: 22.5, SNAPPY: 32.5, 'CH DECAY': 42.5, 'OH DECAY': 41, 'CRASH TUNE': 57, 'RIDE TUNE': 45.5 }; knob(311.3, 600, -35);
  [[404.2, 'TUNE', -60, 'ATTACK', 40], [468.8, 'LEVEL', 75, 'DECAY', 15], [546.3, 'TUNE', -20, 'TONE', -70], [611.3, 'LEVEL', 50, 'SNAPPY', 25], [688.3, 'TUNE', 0, 'DECAY', -45], [753.3, 'LEVEL', 35], [830.4, 'TUNE', 20, 'DECAY', -25], [895.4, 'LEVEL', 48], [973, 'TUNE', -10, 'DECAY', -55], [1037.5, 'LEVEL', 30], [1115, 'LEVEL', -15], [1180, 'LEVEL', 62], [1257.5, '', 0, 'CH DECAY', -80], [1322.5, 'LEVEL', 42, 'OH DECAY', 30], [1400, 'LEVEL', 12, 'CRASH TUNE', -30], [1465, 'LEVEL', -28, 'RIDE TUNE', 55]].forEach(([x, a, t, b, u]) => { if (a) { f(a, x, 506.3, 6, WD[a]); knob(x, 538.8, t); } if (b) { f(b, x, 568, 6, WD[b]); knob(x, 600.6, u); } });

  // start, tempo and volume
  f('START', 301.7, 673.7, 7.2, 30); key(302, 720, CREAM); f('STOP/CONT', 379, 673.7, 7.2, 57.5); key(379, 720, CREAM); f('MEAS/TEMPO', 503, 673.7, 7.2, 69.6);
  box(441, 690.5, 564, 752, { f: '#1c0507' }); box(443.5, 693, 562.5, 750.5, { f: '#4f0a10' }); p.seg7(X(455), Y(704), '125', 7.2, 11.4, 12.7, LAMP, '#4f0a10', '#5e1118');
  f('TEMPO', 641.7, 665, 7.2, 34.6); big(641.7, 721, -32); f('SLOW', 601.7, 765, 6.2, 24); f('FAST', 680, 765, 6.2, 19.6); f('VOLUME', 1461.7, 666, 7.2, 40); big(1462, 722, 28); f('MIN', 1425.4, 766, 6.2, 15); f('MAX', 1500, 766, 6.2, 18);
  f('CARTRIDGE', 1340.4, 670, 7.2, 57); f('/ENTER', 1340.4, 680.2, 7.2, 38); key(1339.7, 721, KEY, steady(0, 0)); f('TOTAL  ACCENT', 1341, 764.5, 6.2, 64.6);

  // tracks, patterns and modes
  for (const [a, b] of [[728, 868.7], [894.6, 998.7], [1005.4, 1036], [1061, 1128.7], [1135.8, 1203], [1216, 1246.3], [1253, 1283.8]]) bar(a, 740, b, 759.6, ORANGE);
  [743.3, 780.4, 817.5, 854].forEach((x, i) => { btn(x, 706); f(String(i + 1), x + 0.5, 731, 7, i ? 4.6 : 3.4); }); [909.6, 946.7, 983.8].forEach((x, i) => { btn(x, 706, !i); f(String(i + 1), x + 0.5, 731, 7, i ? 4.6 : 3.4); }); for (const x of [1020.8, 1076.7, 1113.3, 1150.4, 1187.5, 1231, 1268]) btn(x, 706, x === 1150.4);
  const Z = 6.2; f('TRACK PLAY', 799.6, 674.3, Z, 50); f('TRACK  WRITE', 799.6, 749.8, Z, 58); f('PATTERN PLAY', 947.5, 674.5, Z, 58); f('PATTERN WRITE', 947, 750, Z, 64); f('EXT', 1021, 746, Z, 15.5); f('INST', 1021, 754.6, Z, 18.5); f('TEMPO', 1078, 674.5, Z, 28.4); f('BACK', 1114.6, 674.5, Z, 22.5); f('FWD', 1152, 674.5, Z, 18.8); f('AVAILABLE', 1187, 671, Z, 42); f('MEAS', 1187, 679.3, Z, 23); f('CYCLE', 1233, 671, Z, 26.5); f('/GUIDE', 1231.5, 679.3, Z, 30); f('TAPE', 1270, 671, Z, 19.6); f('SYNC', 1269.3, 679.3, Z, 22);
  f('STEP', 1078, 731, Z, 21.7); f('TAP', 1115, 731, Z, 15.4); for (const [x, n] of [[1152, 1], [1189, 2]]) { const w = n * 1.6 + 0.4; for (let i = 0; i < n; i++) ln([[x + (i - (n - 1) / 2) * 4, 727.5], [x + (i - (n - 1) / 2) * 4, 734.5]], 0.4); for (const y of [727.5, 734.5]) ln([[x - w * 1.9, y], [x + w * 1.9, y]], 0.22); }
  f('PATTERN WRITE', 1095.8, 746, Z, 64.6); f('MODE', 1096, 754.6, Z, 24); f('BANK', 1169.6, 750, Z, 22); f('LAST', 1231.3, 746, Z, 20.5); f('MEAS', 1231.3, 754.6, Z, 23); f('TEMPO', 1269, 746, Z, 28.5); f('MODE', 1269, 754.6, Z, 24);

  // field on the left
  ln([[354, 773], [255.8, 773], [255.8, 996.7], [358, 996.7], [358, 865]]); for (const [x, y] of [[286, 807], [332.5, 807], [286, 863], [332.5, 863], [286, 918], [332.5, 918]]) btn(x, y, false, '#b9b3a6');
  bar(317.5, 937.5, 346.7, 951, ORANGE); for (const [s, x, y, w] of [['LAST STEP', 286.3, 828.8, 45], ['SCALE', 332.5, 828.8, 26.3], ['SHUFFLE', 286, 886.2, 36.5], ['/FLAM', 283.5, 894.2, 27], ['CLEAR', 332.7, 886.2, 27], ['INSTRUMENT', 285.4, 940, 53], ['SELECT', 285.4, 948.2, 31], ['SHIFT', 332, 944.3, 23]]) f(s, x, y, Z, w);

  // note values of the steps
  const S = (i) => 400.8 + 71.08 * i, L = (pts) => ln(pts, 0.36, PAPER);
  const note = (x, y, tail) => { const [a, b] = at(x, y); g.save(); g.translate(a, b); g.fillStyle = g.strokeStyle = PAPER; g.beginPath(); g.ellipse(-0.45, 2, 1.1, 0.8, -0.45, 0, 7); g.fill(); g.lineWidth = 0.34; g.beginPath(); g.moveTo(0.5, 1.7); g.lineTo(0.5, -2.1); if (tail) { g.lineTo(0.95, -2.1); g.quadraticCurveTo(1, -0.9, 1.7, -0.3); g.quadraticCurveTo(2.1, 0.2, 1.5, 0.9); } g.stroke(); g.restore(); };
  [[773, [[358, 790], [793.7, 1216.7], [1220.8, 1504.6]]], [796.2, [[358, 576.7], [580, 790], [793.7, 1003], [1007, 1216.7], [1220.8, 1504.6]]], [819.2, [[358, 932.2], [936, 1504.6]]], [842.2, [[358, 647.5], [651, 932.2], [936, 1216.5], [1220.3, 1504.6]]]].forEach(([y, q], i) => { for (const [a, b] of q) bar(a, y, b, y + 19.4); p.dot(X(370.4), Y(y + 9.4), 1.7, '#1a0a10'); p.led(X(370.4), Y(y + 9.4), LAMP, i === 3, 1.45, steady); });
  const arc = (i, j, y) => L([[S(i) - 20, y + 7], [S(i) - 10, y + 2], ...(j > 15 ? [[1498, y + 2]] : [[S(j) + 10, y + 2], [S(j) + 20, y + 7]])]); arc(0, 5, 773); arc(6, 11, 773); arc(12, 16, 773); for (const i of [0, 3, 6, 9, 12]) arc(i, i + 2, 796.2); arc(15, 16, 796.2); L([[1432, 799], [1432, 813.5]]);
  for (let i = 0; i < 16; i += 2) note(S(i), 784, 1); for (let i = 0; i < 16; i++) note(S(i), 807, 1); for (const i of [0, 8]) note(S(i), 829); for (const i of [0, 4, 8, 12]) note(S(i), 852);

  // steps
  ln([[395, 868.2], [832.5, 868.2]], 0.3); ln([[963, 868.2], [1473, 868.2]], 0.3); for (const x of [507.5, 649.6, 791.7, 933.8, 1076, 1218, 1360.8]) ln([[x, 872.5], [x, 955]]); ln([[1509, 775], [1509, 1000]]); bar(370.8, 959.3, 1498, 975.5);
  for (let i = 0; i < 16; i++) { f(String(i + 1), S(i), 877.7, 7.8, i > 8 ? 11.4 : i ? 6.2 : 4.4); key(S(i), 917.7, KEY, chase(16, { prog: [0, 4, 8, 12] })(i, i % 4 ? 0 : 1)); }
  '1,2,3,4,5,6,7,8,9,0,COPY,INS,DEL,SAVE,VERIFY,LOAD'.split(',').forEach((s, i) => f(s, S(i), 967.5, 7.6, [4.4, 6.2, 6.2, 6.2, 6.2, 6.2, 6.2, 6.2, 6.2, 6.2, 29, 17.5, 20.4, 27, 37.5, 29][i], PAPER, 700));
  /** outline around two steps; with a tab its left half is a little higher */
  const pair = (i, tab) => { const [a, b] = at(S(i) - 29.8, tab ? 979.7 : 980.8), [c, d] = at(S(i + 1) + 29.8, 997.6), m = at(S(i) + 31, 0)[0], h = tab ? 1 : 0, r = 1.2; g.beginPath(); g.moveTo(a + r, b); if (tab) { g.lineTo(m, b); g.lineTo(m + 2.6, b + h); } g.lineTo(c - r, b + h); g.arcTo(c, b + h, c, b + h + r, r); g.lineTo(c, d - r); g.arcTo(c, d, c - r, d, r); g.lineTo(a + r, d); g.arcTo(a, d, a, d - r, r); g.lineTo(a, b + r); g.arcTo(a, b, a + r, b, r); g.strokeStyle = INK; g.lineWidth = 0.4; g.stroke(); };
  for (let i = 0; i < 16; i += 2) pair(i, i < 10 || i === 12); [['BASS DRUM', 436, 63, 8], ['SNARE DRUM', 578, 70, 8], ['LOW TOM', 718.5, 51, 8], ['MID TOM', 862.5, 46, 8], ['HI TOM', 1004.6, 37, 8], ['RIM SHOT', 1113.8, 40, 6.6], ['HAND CLAP', 1178, 49, 6.6], ['CLOSED', 1249, 35, 6.6], ['OPEN', 1289.6, 24, 6.6], ['CLOSED', 1329.6, 35, 6.6], ['CRASH', 1396.7, 30, 6.6], ['RIDE', 1468, 19.6, 6.6]].forEach(([s, x, w, h]) => f(s, x, 990, h, w));
};

export const TR909 = { 'roland-tr-909': {
  size: [W, D, 40, 105], tall: 105, verified: true,
  opt: { body: BODY, ppm: 8, metal: 0.05, solid, deck: [REAR[1], REAR[0] + D / 2, FRONT[1], D, IW], backs: [{ at: [REAR[1], REAR[0], KNEE[1], KNEE[0]], w: IW, draw: back }, { at: [KNEE[1], KNEE[0], HEEL[1], HEEL[0]], w: IW, draw: sole }] }, draw,
} };
