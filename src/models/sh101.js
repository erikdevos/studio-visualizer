// Roland SH-101, laid out from a straight-on photo; x and y are positions in that photo (0.2665 mm per px).
// A flat case with a raised panel on top. The sockets lie on the ledge behind that panel and point up.
import * as THREE from 'three';
import { beat, cham, discGeo, extrudeProfile, rgb, ringGeo, steady } from './kit.js';
import { plan } from './replicas.js';
import { roland } from './airas.js';
import { tools, wide } from './electribes.js';

const W = 570, D = 311, F = D / 2, K = 0.2665, LOW = 44, TOP = 59, KEYBED = 33, KD = 143, LEFT = 92, RIGHT = 32;
const WHITE = '#f2f2ee', ORANGE = '#f0933c', GREEN = '#63d84a', YELLOW = '#f0e272', RED = '#ff2f26', BLACK = '#1b1c1d';
const ID = new THREE.Matrix4();

const solid = (c) => ({ solid: s }) => {
  const C = rgb(c), add = (pts, w, x, b = 2.6) => s.add(extrudeProfile(pts.map(([z, y]) => [z - F, y]), w, x, b), ID, C), block = (z0, z1, y0, y1, w, x, b) => add([[z1, y0], [z1, y1], [z0, y1], [z0, y0]], w, x, b);
  s.add(extrudeProfile([[F - 8, 2.5], [F - 8, 8], [-F + 8, 8], [-F + 8, 2.5]], W - 16, -W / 2 + 8, 0.3), ID, rgb('#121213'));
  for (const x of [-1, 1]) for (const z of [-1, 1]) s.add(discGeo(8, 3), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(x * (W / 2 - 30), 0, z * (F - 30)), rgb('#0e0e0f'));
  block(1, D - 1, 6, KEYBED - 0.5, W - 1, -W / 2 + 0.5); block(0, D, 6, LOW, LEFT, -W / 2); block(0, D, 6, LOW, RIGHT, W / 2 - RIGHT); block(0, D - KD, 6, LOW, W, -W / 2); block(17.5, D - KD, LOW - 6, TOP, 551, -275.5, 3);
  for (const x of [-W / 2 + LEFT, W / 2 - RIGHT - 1]) s.add(extrudeProfile([[F - 4, 26], [F - 4, LOW - 2.5], [-F + D - KD, LOW - 2.5], [-F + D - KD, 26]], 1, x, 0.1), ID, rgb('#0d0d0e'));
};

const SINE = Array.from({ length: 17 }, (_, i) => [-11 + i * 1.375, -9 * Math.sin((i / 16) * Math.PI * 2)]), ZIG = [[-8, 1], [-3, -6], [4, 7], [9, 0]], SQ = [[-9, 6], [-9, -6], [0, -6], [0, 6], [9, 6], [9, -6]], SAW = [[-9, 6], [8, -6], [8, 6]], ENV = [[-12, 6], [-9, 6], [-5, -5], [5, -4], [9, 6], [12, 6]], GATE = [[-12, 6], [-6, 6], [-6, -6], [6, -6], [6, 6], [12, 6]];

/** knobs, sliders, switches and print, the same on both surfaces; k: mm per photo px */
const parts = (p, P, k) => {
  const T = tools(p, P, k, { ink: WHITE, st: 'normal', w: 620, led: RED }), { X, Y, at, g, box } = T;
  const line = (pts, w = 0.45, c = WHITE) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w), put = (x, y, z = 0) => p.at(...at(x, y)).multiply(p.lift(z));
  /** word around x, y, as wide (w) and with capitals as high (h) as in the photo */
  const word = (s, x, y, w, h = 11.5, weight = 680) => { const [a, b] = at(x, y); g.save(); g.font = `${weight} normal 100px "Archivo Variable", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = WHITE; const q = g.measureText(s), H = g.measureText('H').actualBoundingBoxAscent; g.translate(a, b + (h * k) / 2); g.scale(w ? (w * k) / q.width : ((h * k) / H) * 0.94, (h * k) / H); g.fillText(s, 0, 0); g.restore(); };
  const wave = (pts, x, y, s = 1, w = 0.45) => line(pts.map(([a, b]) => [x + a * s, y + b * s]), w);
  const groove = (pts) => { line(pts.map(([a, b]) => [a + 2, b + 2]), 0.4, 'rgba(255,255,255,.13)'); line(pts, 0.7, 'rgba(0,0,0,.42)'); };
  const knob = (x, y, turn, d = 20.6) => { p.shade(...at(x, y), d * 0.66); p.k(X(x), Y(y), { shape: 'tap', d, h: 15.5, c: BLACK, ticks: 0, ink: ORANGE, turn }); };
  /** marks around a knob, at these angles */
  const rays = (x, y, list, r0, r1) => { const [a, b] = at(x, y); g.strokeStyle = WHITE; g.lineWidth = 0.42; g.beginPath(); for (const i of list) { const q = (i * Math.PI) / 180; g.moveTo(a + Math.sin(q) * r0, b - Math.cos(q) * r0); g.lineTo(a + Math.sin(q) * r1, b - Math.cos(q) * r1); } g.stroke(); };
  /** long flat cap with an upright grip; its coloured line is at y. slot: [top, bottom], none for a switch */
  const slider = (x, y, c, [a, b] = [327, 531], slot) => {
    box(x - 17, a, x + 17, b, { f: 'rgba(0,0,0,.09)', s: 'rgba(0,0,0,.45)', lw: 0.4 }); if (slot) box(x - 6.5, slot[0], x + 6.5, slot[1], { f: '#060607' });
    const [u, v] = at(x, y), up = (dy, z) => p.at(u, v + dy).multiply(p.lift(z)); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(u - 4.6, v - 10.6, 10, 22); p.solid.add(cham(7.8, 21, 4.4, 1), up(0.3, 0), rgb('#1a1b1c')); p.solid.add(cham(7.6, 8.4, 11, 1.3), up(0, 0), rgb('#202122')); p.solid.add(cham(7.5, 0.95, 0.25, 0.05), up(0, 10.95), rgb(c)); p.solid.add(cham(0.4, 0.95, 7, 0.05), up(0, 3.9).multiply(new THREE.Matrix4().makeTranslation(-3.75, 0, 0)), rgb(c, 0.9)); p.solid.add(cham(0.4, 0.95, 7, 0.05), up(0, 3.9).multiply(new THREE.Matrix4().makeTranslation(3.75, 0, 0)), rgb(c, 0.9));
  };
  /** eleven lines beside and between sliders; l, r: numbers at that end */
  const ladder = (xs, y10, y0, { l = 1, r = 1, h = 8.5, side } = {}) => { for (let i = 0; i <= 10; i++) { const y = y10 + ((y0 - y10) * i) / 10, o = side ? 33 : 40; line([[xs[0] - o, y], [xs[0] - 19, y]], 0.42); for (let n = 1; n < xs.length; n++) line([[xs[n - 1] + 19, y], [xs[n] - 19, y]], 0.42); line([[xs.at(-1) + 19, y], [xs.at(-1) + o, y]], 0.42); if (i % 5 === 0) { const s = String(10 - i), d = side ? 41 : 32; if (l) word(s, xs[0] - d, side ? y : y - 6, 0, h); if (r) word(s, xs.at(-1) + d, side ? y : y - 6, 0, h); } } };
  /** slide switch: a metal lever in a long slot */
  const sw = (x, y, dx) => p.lever(X(x), Y(y), 21, 7, dx, 0, { len: 9, fat: 1.3, tilt: 0.3 });
  const lamp = (x, y, m) => { box(x - 10, y - 4.5, x + 10, y + 4.5, { f: '#45161a', s: 'rgba(0,0,0,.4)', lw: 0.25 }); if (m) T.lamps(x, y, 5.2, 2.3, 0.15, RED, m(0, 1)); };
  return { ...T, line, put, word, wave, groove, knob, rays, slider, ladder, sw, lamp };
};

/** SH-101 in dots: 16 rows; the numbers say which dots of a row are there */
const LETTERS = (() => {
  const row = (n, ...q) => Array.from({ length: n }, (_, i) => q.some(([a, b]) => i >= a && i <= b)), fill = (n, f) => Array.from({ length: 16 }, (_, y) => row(n, ...f(y))), L = [0, 3], M = [8, 11];
  const cut = (y, a = 0, b = 11) => { const e = Math.min(y, 15 - y), q = e === 0 ? 2 : e === 1 ? 1 : 0; return [[a + q, b - q]]; };
  return [
    [1863, fill(12, (y) => (y < 4 ? cut(y) : y === 4 ? [L, M] : y === 5 ? [L] : y < 10 ? [[y === 9 ? 1 : 0, y === 6 ? 10 : 11]] : y === 10 ? [M] : y === 11 ? [L, M] : cut(y)))], [1933, fill(12, (y) => (y > 5 && y < 10 ? [[0, 11]] : [L, M]))], [2003, fill(6, (y) => (y > 5 && y < 10 ? [[0, 5]] : []))],
    [2037, fill(7, (y) => (y < 4 ? [[0, 6]] : [[3, 6]]))], [2082, fill(12, (y) => (y < 4 || y > 11 ? cut(y) : [L, M]))], [2147, fill(7, (y) => (y < 4 ? [[0, 6]] : [[3, 6]]))],
  ];
})();

const panel = (c) => (p) => {
  const P = plan(p, 192, 173, 2046, 538, { bg: c, ink: WHITE }), T = parts(p, P, K), { X, Y, at, g, line, word, wave, groove, knob, rays, slider, ladder, lamp } = T;
  // names of the sockets and the lid of the battery compartment
  for (const x of [885, 1508]) line([[x, 173], [x, 226]], 0.4, 'rgba(0,0,0,.45)');
  word('MODULATION GRIP', 295, 199, 124, 9.5); word('DC IN', 1558, 189, 39, 9.5); word('9V~12V', 1557, 215, 51, 9.5); line([[1538, 202], [1547, 202]], 0.4); line([[1558, 202], [1578, 202]], 0.4); line([[1526, 202], [1532, 202]], 0.4); line([[1586, 202], [1594, 202]], 0.4); line([[1590, 198], [1590, 206]], 0.4); p.ring(X(1558), Y(202), 1.5, WHITE, 0.45).dot(X(1558), Y(202), 0.6, WHITE);
  for (const [s, x, y, w] of [['EXT CLK', 1645, 198, 56], ['IN', 1645, 211, 12], ['HOLD', 1722, 198, 35], ['CV', 1809, 199, 18], ['GATE', 1879, 199, 34], ['IN', 1845, 212, 12], ['CV', 1956, 199, 18], ['GATE', 2026, 199, 34], ['OUT', 1990, 212, 27], ['PHONES', 2114, 199, 55], ['OUTPUT', 2190, 199, 53]]) word(s, x, y, w, 9.5);
  for (const [a, b, m] of [[1810, 1880, 12], [1956, 2026, 18]]) { const q = (a + b) / 2; line([[a, 205], [a, 211], [q - m, 211]], 0.4); line([[q + m, 211], [b, 211], [b, 205]], 0.4); }
  // sections
  groove([[195, 229], [2236, 229]]); groove([[195, 278], [2236, 278]]); groove([[195, 562], [2236, 562]]); for (const x of [375, 598, 990, 1376, 1728, 1830]) groove([[x, 229], [x, 560]]); line([[195, 708], [2236, 708]], 0.5, 'rgba(255,255,255,.3)');
  for (const [s, x, w] of [['MODULATOR', 490, 161], ['VCO', 797, 53], ['SOURCE MIXER', 1184, 197], ['VCF', 1552, 49], ['VCA', 1780, 50], ['ENV', 2012, 53]]) word(s, x, 251, w, 20, 660);
  for (const [s, x, w, y = 314] of [['TUNE', 304, 42, 316], ['LFO/CLK', 422, 73, 300], ['RATE', 422, 39, 316], ['WAVE FORM', 529, 92, 316], ['MOD', 646, 35, 316], ['RANGE', 753, 53], ['PULSE WIDTH', 868, 102], ['SUB OSC', 1187, 70], ['NOISE', 1323, 47], ['FREQ', 1422, 42], ['RES', 1478, 31], ['ENV', 1560, 32], ['MOD', 1618, 36], ['KYBD', 1676, 43], ['A', 1962, 11], ['D', 2019, 10], ['S', 2077, 10], ['R', 2134, 10]]) word(s, x, y, w);
  for (const x of [937, 1037]) { line([[x - 10, 321], [x - 10, 307], [x, 307], [x, 321], [x + 10, 321], [x + 10, 307]], 0.5); line([[x - 4, 308], [x - 4, 321]], 0.3); } wave(SAW, 1096, 314);

  // sliders; the lines go from 10 at 373 to 0 at 487
  const LAD = [373, 487], slot = [357, 502], all = [327, 531], at10 = (v) => 487 - 11.4 * v;
  ladder([422], ...LAD); ladder([647], ...LAD); ladder([857], ...LAD); ladder([1035, 1092, 1149], ...LAD); ladder([1323], ...LAD); ladder([1421, 1478], ...LAD); ladder([1560, 1618, 1675], ...LAD); ladder([1961, 2018, 2076, 2133], ...LAD);
  [[422, 6.5, GREEN], [647, 1.5, ORANGE], [857, 5, ORANGE], [1035, 8, GREEN], [1092, 6, GREEN], [1149, 7, GREEN], [1323, 0.5, GREEN], [1421, 4, ORANGE], [1478, 6.5, ORANGE], [1560, 5.5, ORANGE], [1618, 1, ORANGE], [1675, 5, ORANGE], [1961, 0.5, ORANGE], [2018, 5, ORANGE], [2076, 3, ORANGE], [2133, 2.5, ORANGE]].forEach(([x, v, c2]) => slider(x, at10(v), c2, all, slot));
  for (const [x, y] of [[929, 428], [1222, 394], [1791, 418], [1892, 428]]) slider(x, y, YELLOW, all);
  for (const [a, b] of [[857, 929], [1149, 1222]]) line([[a, 533], [a, 544], [b, 544], [b, 533]], 0.5);
  /** three positions of a switch: brackets for the outer ones, a line for the middle; s: 1 to the right, -1 to the left */
  const three = (x, s, [a, b, c2], n = 12, m = 5) => { line([[x, a + 20], [x + m * s, a + 20], [x + m * s, a], [x + n * s, a]], 0.42); line([[x, b], [x + n * s, b]], 0.42); line([[x, c2 - 20], [x + m * s, c2 - 20], [x + m * s, c2], [x + n * s, c2]], 0.42); };
  three(949, 1, [394, 428, 463]); word('LFO', 974, 394, 21, 8.5); wave(ZIG, 972, 408); word('MAN', 976, 428, 24, 8.5); word('ENV', 974, 459, 21, 8.5); wave(ENV, 972, 472, 0.9);
  three(1240, 1, [396, 428, 461], 8, 3); for (const [s, y] of [['1 OCT', 375], ['2 OCT', 411], ['2 OCT', 449]]) { word(s, 1265, y, 27, 7.5); word('DOWN', 1266, y + 10, 30, 7.5); } wave(SQ, 1263, 397, 0.95); wave(SQ, 1263, 433, 0.95); wave([[-9, 6], [-9, -6], [-4, -6], [-4, 6], [9, 6], [9, -6]], 1263, 471, 0.95);
  word('ENV', 1755, 409, 21, 8.5); wave(ENV, 1757, 421, 0.95); word('GATE', 1758, 437, 27, 8.5); wave(GATE, 1757, 452, 0.95);
  three(1873, -1, [394, 428, 464]); word('GATE', 1846, 383, 27, 8.5); line([[1842.5, 393.5], [1849.5, 393.5]], 0.4); line([[1846, 390], [1846, 397]], 0.4); word('TRIG', 1846, 404, 24, 8.5); word('GATE', 1846, 428, 27, 8.5); word('LFO', 1850, 464, 21, 8.5);

  // knobs
  knob(302, 428, -18); { const [a, b] = at(302, 428), r = 47 * K; g.strokeStyle = WHITE; g.lineWidth = 0.42; g.beginPath(); g.arc(a, b, r, Math.PI * 0.71, Math.PI * 2.29); g.stroke(); rays(302, 428, [0], r - 1.6, r + 1.6); rays(302, 428, [-150, 150], 11.4, 14.4); T.t('♭', 269, 481, 5); T.t('♯', 334, 481, 5); }
  knob(525, 428, -14); rays(525, 428, [-45, -15, 15, 45], 11, 13.6); wave(ZIG, 480, 386, 0.95); wave(SQ, 515, 372, 0.95); word('RANDOM', 562, 375, 48, 8.5); word('NOISE', 577, 388, 33, 8.5);
  knob(752, 428, -15); rays(752, 428, [-45, -15, 15, 45], 11, 13.6); for (const [s, x, y, w] of [["16'", 715, 387, 13], ["8'", 739, 374, 9], ["4'", 768, 374, 9], ["2'", 791, 387, 9]]) word(s, x, y, w, 8.5);
  lamp(460, 316, (i, q) => beat(0, 2, 0.1)(i, q));

  // lower row
  lamp(299, 582, steady); word('POWER', 299, 667, 55); p.cap(X(299), Y(616), 15.4, 7.6, '', { c: '#1c1d1f', edge: '#060607', t: 4.5 });
  [['LOAD', 543, 28], ['PLAY', 604, 25, steady], ['DOWN', 688, 33], ['U & D', 749, 29], ['UP', 810, 14], ['HOLD', 894, 29], ['KEY', 979, 22]].forEach(([s, x, w, m]) => { lamp(x, 582, m); T.btn(x, 616, 42, 21, { c: '#b4b4af', edge: '#08080a', h: 3 }); word(s, x + 2, 639, w, 8.5); });
  word('TRANSPOSE', 980, 649, 65, 8.5); word('SEQUENCER', 574, 667, 78, 10); word('ARPEGGIO', 749, 667, 66, 10); word('LEGATO', 896, 667, 42, 8.5); word('REST', 981, 667, 27, 8.5);
  line([[529, 639], [521, 639], [521, 681], [981, 681], [981, 674]], 0.45); line([[897, 681], [897, 674]], 0.45);
  roland(g, ...at(1612, 645), 35 * K, WHITE); { g.fillStyle = '#f6f6f3'; const q = 4.94, s = 4; for (const [x0, rows] of LETTERS) rows.forEach((r, j) => r.forEach((on, i) => { if (on) { const [a, b] = at(x0 + i * q, 602 + j * q); p.path(g, a, b, s * K, s * K, 0.4); g.fill(); } })); }
};

/** left of the keys */
const left = (c) => (p) => {
  const k = 0.2642, P = plan(p, 147, 729, p.w / k, p.l / 0.2695, { bg: c, ink: WHITE }), T = parts(p, P, k), { X, Y, at, put, line, word, wave, knob, rays, slider, ladder, sw, box } = T;
  for (const [s, x, a] of [['VOLUME', 233, -20], ['PORTAMENTO', 411, -18]]) { const m = x - 2; word(s, x, 759, s.length > 6 ? 105 : 64); knob(m, 826, a); rays(m, 826, [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150], 11.6, 13.8); word('5', m, 774, 7, 8.5); word('0', m - 27, 873, 7, 8.5); word('10', m + 24, 873, 11, 8.5); }
  line([[409, 866], [409, 907]], 0.45); line([[382, 924], [382, 907], [436, 907], [436, 924]], 0.45); word('AUTO', 380, 933, 28, 8.5); word('OFF', 408, 933, 20, 8.5); word('ON', 435, 933, 15, 8.5); sw(408, 954, 0); word('PORTAMENTO', 408, 980, 87, 10);
  [['L', 381, 6], ['M', 407, 8], ['H', 433, 7]].forEach(([s, x, w]) => word(s, x, 1025, w, 8.5)); sw(407, 1046, 0); word('TRANSPOSE', 407, 1071, 79, 10);
  word('VCO', 202, 907, 28, 9.5); word('VCF', 259, 907, 26, 9.5); word('MOD', 315, 907, 30, 9.5); word('LFO', 304, 890, 31, 10.5); wave(SINE, 335, 890, 1, 0.5);
  const q = [918, 1083]; ladder([203, 260, 317], 964, 1041, { side: true }); slider(203, 1034, ORANGE, q, [947, 1076]); slider(260, 1041, ORANGE, q, [947, 1076]); slider(317, 1018, ORANGE, q, [947, 1076]);
  line([[200, 1087], [200, 1097], [257, 1097], [257, 1087]], 0.45); line([[228, 1097], [228, 1103]], 0.45); word('BENDER', 228, 1112, 64); line([[312, 1172], [312, 1094]], 0.5); p.poly([[X(308), Y(1096)], [X(316), Y(1096)], [X(312), Y(1087)]], WHITE);
  // bender: a curved black rocker with a lever that also moves forwards
  box(231, 1172, 388, 1210, { f: '#060607', r: 0.8 }); for (let i = -4; i <= 4; i++) p.solid.add(cham(4.5, 8.2, 4.6 - i * i * 0.2, 0.4), put(310 + (i * 4.3) / k, 1191), rgb('#131314'));
  { const m = put(310, 1191, 3).multiply(new THREE.Matrix4().makeRotationX(-0.06)); p.solid.add(cham(9, 6.4, 5, 1.4), m, rgb('#161718')); p.solid.add(wide(2.9, 27), m, rgb('#161718')); p.solid.add(wide(3.5, 7), m.clone().multiply(p.lift(21)), rgb('#1b1c1d')); }
  line([[240, 1222], [379, 1222]], 0.45); for (const s of [-1, 1]) p.poly([[X(309.5 + s * 68), Y(1218)], [X(309.5 + s * 68), Y(1226)], [X(309.5 + s * 78), Y(1222)]], WHITE); word('BENDER', 311, 1233, 64, 11);
};

/** ledge with the sockets */
const ledge = (c) => (p) => {
  const P = plan(p, 164, 113, 2110, 57, { bg: c, ink: WHITE }), { X, Y, at } = P, M = (x, y) => p.at(...at(x, y)), dark = 'rgba(0,0,0,.4)';
  for (const x of [896, 1500]) p.line([[X(x), 0], [X(x), 100]], dark, 0.4);
  for (const [a, b] of [[258, 348], [1783, 2035]]) p.box(X(a), Y(128), X(b), Y(166), { s: 'rgba(0,0,0,.3)', lw: 0.3 });
  p.box(X(1534), Y(124), X(1572), Y(164), { f: '#09090a', s: '#000', lw: 0.3 }); p.metal.add(discGeo(1, 1), M(1553, 144), rgb('#b9bcbe')); p.ring(X(1553), Y(144), 2.8, '#2f3032', 0.5);
  const jack = (x, y, r) => { p.solid.add(ringGeo(r, r * 0.8, 0.9), M(x, y), rgb('#0d0d0e')); p.metal.add(ringGeo(r * 0.82, r * 0.56, 1.5), M(x, y), rgb('#d3d5d6')); p.dot(X(x), Y(y), r * 0.6, '#040405'); };
  for (const x of [1640, 1715, 2100, 2176]) jack(x, 143, 5.6); for (const x of [1801, 1869, 1945, 2013, 276]) jack(x, 147, 3.3); jack(330, 147, 2.4);
};

/** the lid of the battery compartment goes on over the back, with a ribbed grip in the middle */
const rear = (q) => {
  const u = (x) => 100 - ((x - 155) * 100) / 2126, y = (mm) => 100 - (mm * 100) / TOP; for (const x of [896, 1500]) q.line([[u(x), y(LOW - 2)], [u(x), y(9)]], 'rgba(0,0,0,.4)', 0.45); q.line([[u(896), y(9)], [u(1500), y(9)]], 'rgba(0,0,0,.4)', 0.45);
  for (let i = 0; i < 6; i++) q.line([[u(1230), y(36 - i * 2.2)], [u(1166), y(36 - i * 2.2)]], 'rgba(0,0,0,.35)', 0.6);
};

const version = (c, dot = c) => ({ body: c, sw: [dot, WHITE], a: c, opt: { solid: solid(c), faces: [{ deck: [LOW, D - KD + 1.5, LOW, D - 2.5, LEFT - 4, -W / 2 + LEFT / 2], draw: left(c) }, { deck: [LOW, 2.6, LOW, 17.4, W - 6, 0], draw: ledge(c) }] } });
const colors = { Grey: version('#62625d', '#74746f'), Red: version('#a8232c'), Blue: version('#2b548f') };

export const SH101 = { 'roland-sh-101': {
  size: [W, D, KEYBED, TOP], tall: 80, verified: true, make: panel, colors, draw: panel(colors.Grey.a),
  opt: { keys: 32, start: 5, kd: KD, lip: 0, margin: [LEFT, RIGHT], keyColors: ['#f4f3ee', '#141415'], trim: 0, ppm: 7, deck: [TOP, 18.5, TOP, 163.5, 545.3], rear, ...colors.Grey.opt, body: colors.Grey.body },
} };
