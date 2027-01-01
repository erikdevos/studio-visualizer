// Roland JUNO-106, laid out from a straight-on photo of 3584 px wide; x and y are positions in that photo.
// The panel slopes between two black side arms with a hollow outer side; the keys and the controls beside them lie level.
import * as THREE from 'three';
import { R, cham, discGeo, extrudeProfile, lfo, rgb } from './kit.js';
import { plan } from './replicas.js';
import { roland } from './airas.js';
import { sockets, tools, wide } from './electribes.js';

const K = 0.3335, W = 992, D = 320, F = D / 2, ARM = 36, IN = W / 2 - ARM, LEFT = 82.5, BED = 39, TOP = 108, ARMF = 53, KINK = 57, LIP = 170;
const GREY = '#454446', BLACK = '#1e1f21', WHITE = '#eceae0', RED = '#ab2f2b', BLUE = '#2f76c0', KEYB = '#4b8fcb', ORANGE = '#ea8a22', CREAM = '#ded6c1', REAR = '#525153', LED = '#ff2f26';
const ID = new THREE.Matrix4(), WB = IN * 2, UP = Math.hypot(TOP - KINK, 10);
/** height of the sloping top, q mm from the rear */
const slope = (q) => TOP - ((q - 10) * (TOP - ARMF)) / (D - 10);

/** side profile with a hole in it, as an arm of w mm wide. Points are [mm from the rear, height] */
const frame = (pts, hole, w, x, b = 1.6) => {
  const V = (l) => l.map(([q, y]) => new THREE.Vector2(F - q, y)), s = new THREE.Shape(V(pts)); s.holes.push(new THREE.Path(V(hole)));
  let g = new THREE.ExtrudeGeometry(s, { depth: w - b * 2, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2 }); g.rotateY(Math.PI / 2); g.translate(x + b, 0, 0); if (g.index) g = g.toNonIndexed();
  return { pos: g.attributes.position.array, nor: g.attributes.normal.array };
};
const solid = ({ solid: s }) => {
  const add = (pts, w, x, c, b = 1.2) => s.add(extrudeProfile(pts.map(([q, y]) => [q - F, y]), w, x, b), ID, rgb(c));
  for (const k of [-1, 1]) {
    const arm = [[D, 22], [D, ARMF], [10, TOP], [0, KINK]], x = (a, w) => (k > 0 ? a : -a - w);
    s.add(frame(arm, [[D - 10, 28.5], [D - 10.5, slope(D - 10) - 6.5], [17, slope(17) - 7], [10, 61.5]], ARM, x(IN, ARM)), ID, rgb(BLACK));
    add([[D - 4, 24], [D - 4, 50], [12, 104], [4, KINK + 2]], 13, x(IN + 0.5, 13), '#17181a', 0.2);
    add([[D - 22, 4], [D - 16, 26], [2, KINK + 4], [0, KINK], [0, 4]], 12, x(IN, 12), BLACK);
  }
  add([[LIP + 4, 4], [LIP + 4, 62], [LIP + 8.5, 62.5], [LIP, slope(LIP)], [10, TOP], [0, KINK], [0, 4]], IN * 2, -IN, GREY);
  add([[D - 22, 4], [D - 16, 22], [D - 3, 23], [D - 3, BED], [LIP, BED], [LIP, 4]], IN * 2 - 1, -IN + 0.5, '#151618');
  add([[D - 1, 30], [D - 1, ARMF], [LIP, ARMF], [LIP, 30]], LEFT, -IN, GREY);
  // what stands out at the back: x mm from the left as seen from behind, y mm down the leaning half
  const c = (TOP - KINK) / UP, n = 10 / UP, on = (x, y) => new THREE.Matrix4().set(-1, 0, 0, IN - x, 0, c, n, TOP - y * c, 0, n, -c, 10 - F - y * n, 0, 0, 0, 1);
  s.add(discGeo(3.6, 7), on(WB - 188.5, 24), rgb('#131415')); s.add(cham(0.6, 3, 0.3, 0.05), on(WB - 188.5, 22.4).multiply(new THREE.Matrix4().makeTranslation(0, 0, 6.9)), rgb(WHITE)); for (const [x, y] of [[WB - 25.6, 21.6], [87 - 3.6, 21.6], [194, 21.8]]) s.add(cham(4.8, 5, 2.8, 0.4), on(x, y), rgb('#1d1e20'));
  s.add(cham(9.6, 17, 2.2, 0.7), on(35.8, 25.2), rgb('#17181a')); s.add(cham(9, 4, 1.4, 0.5), on(35.8, 19.2).multiply(new THREE.Matrix4().makeTranslation(0, 0, 1.9)), rgb('#3b3d40'));
  for (const x of [-1, 1]) for (const z of [-1, 1]) s.add(discGeo(8, 4.5), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(x * (IN - 40), 0, z > 0 ? F - 50 : -F + 30), rgb('#0e0e0f'));
};

const SQ = [[-8, 6], [-8, -6], [0, -6], [0, 6], [8, 6], [8, -6]], SAW = [[-7, 6], [7, -6], [7, 6]], ENV = [[-10, 6], [-7, 6], [-3, -5], [4, -3], [7, 6], [10, 6]], GATE = [[-9, 5], [-5, 5], [-5, -5], [5, -5], [5, 5], [9, 5]];

/** controls on both surfaces */
const parts = (p, P) => {
  const T = tools(p, P, K, { ink: WHITE, st: 'normal', w: 550, led: LED }), { X, Y, at, t, box } = T, g = p.g;
  const line = (pts, w = 0.5, c = WHITE) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w), put = (x, y, z = 0, dx = 0, dy = 0) => { const [u, v] = at(x, y); return p.at(u + dx, v + dy).multiply(p.lift(z)); };
  const wave = (pts, x, y, w = 0.5) => line(pts.map(([a, b]) => [x + a, y + b]), w);
  /** sliders over one ladder, whose lines run from y10 to y0; pos 0 = all the way down. l, r: the numbers beside it */
  const slides = (xs, pos, { y10 = 380.3, y0 = 470.3, l = ['10', '5', '0'], r = l, n = 10, from = -18, size = 3.1 } = {}) => {
    const a = xs[0] + from, b = xs.at(-1) + 18, h = y0 - y10, e = h * 0.13;
    for (let i = 0; i <= n; i++) line([[a, y10 + (h * i) / n], [b, y10 + (h * i) / n]], n < 10 || i % 5 === 0 ? 0.48 : 0.36);
    for (const [q, x, al] of [[l, a - 3, 'right'], [r, b + 3, 'left']]) q?.forEach((s, i) => s && t(s, x, y10 + (h * i) / (q.length - 1), size, { a: al }));
    xs.forEach((x, i) => {
      box(x - 5, y10 - e, x + 5, y0 + e, { f: '#050506', r: 1.5 }); const y = y0 - h * pos[i], [u, v] = at(x, y); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(u - 6.6, v - 1.5, 15, 6.5);
      p.solid.add(cham(3, 3, 3, 0.2), p.at(u, v), rgb('#08080a')); p.solid.add(cham(13.8, 5.6, 8.6, 0.7), put(x, y, 1.6), rgb('#2b2c2e'));
      for (const k of [-1, 1]) { p.solid.add(cham(3.6, 0.95, 0.25, 0.05), put(x, y, 10.05, k * 4.9), rgb(WHITE)); p.solid.add(cham(0.3, 0.95, 7.6, 0.05), put(x, y, 1.9, k * 6.85), rgb(WHITE)); }
    });
  };
  /** slide switch; pos 0 = towards the rear, 1 = towards the player */
  const sw = (x, y, pos, { w = 7, h = 14, c = '#3a3b3e' } = {}) => { const q = w / 2 / K, r = h / 2 / K; box(x - q, y - r, x + q, y + r, { f: '#09090a', s: 'rgba(0,0,0,.6)', lw: 0.3, r: 0.4 }); p.solid.add(cham(w * 0.8, h * 0.42, 5.5, 0.5), put(x, y, 0, 0, (pos - 0.5) * h * 0.5), rgb(c)); return put(x, y, 5.45, 0, (pos - 0.5) * h * 0.5); };
  const key = (xs, y, c) => T.each(xs, (x) => p.cap(X(x), Y(y), 14.3, 9.6, '', { c, edge: '#0a0a0b', t: 3.4 }));
  const lamp = (x, y, on, m, c = LED) => { p.dot(X(x), Y(y), 1.9, '#151213'); p.solid.add(discGeo(1.45, 0.7), put(x, y), rgb(c === LED ? '#5a1416' : '#14532f')); if (on) p.led(X(x), Y(y), c, true, 1.45, m, 0.8); };
  return { ...T, line, put, wave, slides, sw, key, lamp };
};
/** text stretched to a box in photo px */
const fit = (T, g, s, x0, y0, x1, y1, font, c) => { const [a, b] = T.at(x0, y0), [d, e] = T.at(x1, y1); g.save(); g.font = `${font} 100px "Archivo Variable", sans-serif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const q = g.measureText(s), H = g.measureText('H').actualBoundingBoxAscent; g.translate(a, e); g.scale((d - a) / q.width, (e - b) / H); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); };
/** the name in its wide, squared letters; drawn in a box of 870 x 90 */
const name = (T, g) => {
  const [a, b] = T.at(2627.5, 444), [c, d] = T.at(3117.5, 495), q = new Path2D(), o = (x, y, w, h, r) => q.roundRect(x, y, w, h, r), poly = (l) => { l.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.closePath(); }, B = [0, 0, 24, 24], S = [0, 0, 10, 10];
  poly([[67, 0], [94, 0], [94, 66], [88, 82], [70, 90], [24, 90], [6, 82], [0, 66], [0, 50], [27, 50], [27, 60], [33, 68], [61, 68], [67, 60]]); // J
  o(104, 0, 116, 90, B); o(131, 0, 62, 68, S); poly([[228, 0], [266, 0], [329, 58], [329, 0], [356, 0], [356, 90], [318, 90], [255, 32], [255, 90], [228, 90]]); o(363, 0, 123, 90, 24); o(391, 21, 67, 48, 10);
  q.rect(496, 31, 52, 26); poly([[556, 32], [594, 0], [632, 0], [632, 90], [604, 90], [604, 25], [574, 46]]); o(642, 0, 112, 90, 24); o(670, 21, 56, 48, 10);
  poly([[785, 0], [845, 0], [863, 7], [869, 24], [843, 24], [838, 20], [796, 20], [789, 27], [789, 34], [845, 34], [863, 41], [869, 56], [869, 68], [863, 83], [845, 90], [785, 90], [767, 83], [761, 66], [761, 24], [767, 7]]); o(789, 53, 52, 18, 6);
  g.save(); g.translate(a, b); g.scale((c - a) / 870, (d - b) / 90); g.fillStyle = WHITE; g.fill(q, 'evenodd'); g.restore();
};

const draw = (p) => {
  const P = plan(p, 408.5, 236, 2753, 487, { bg: GREY, ink: WHITE }), T = parts(p, P), { X, Y, at, g, t, box, line, wave, slides, sw, key, lamp } = T;
  // names of the sockets, along the rear edge
  const S = 3, B = 4.1; for (const [s, x] of [['LEVEL', 479], ['MONO', 546.5], ['PHONES', 667], ['SAVE', 848], ['LOAD', 908], ['TUNE', 968], ['FUNCTION', 2605], ['IN', 2696], ['OUT', 2763], ['THRU', 2830], ['POWER', 3072]]) t(s, x, 258.5, S); for (const [s, x] of [['PEDAL|HOLD', 727], ['PATCH|SHIFT', 788], ['MEMORY|PROTECT', 2921]]) t(s, x, 263, S);
  t('STEREO', 577, 267.5, S); t('OUTPUT', 546, 279, B); t('TAPE', 878, 279, B); t('MIDI', 2720, 279, B); line([[546.5, 264], [546.5, 267.5], [556, 267.5]], 0.4); line([[598, 267.5], [607, 267.5], [607, 249]], 0.4); for (const x of [637, 697.5, 758, 820, 939, 998, 2555, 2884.5, 2958.5]) line([[x, 249], [x, 289]], 0.5);
  // strips and sections
  for (const [s, a, b, c] of [['', 412, 1035, WHITE], ['LFO', 1040, 1155, RED], ['DCO', 1161, 1686, RED], ['HPF', 1691, 1755, RED], ['VCF', 1760, 2056, RED], ['VCA', 2061, 2161, RED], ['ENV', 2166, 2366, RED], ['CHORUS', 2371, 2535, RED], ['', 2540, 3158, BLUE]]) { box(a, 294, b, 325, { f: c }); box(a, 501.5, b, 511.5, { f: c }); if (s) t(s, (a + b) / 2, 311, 8.3, { w: 620 }); }
  for (const x of [1037.5, 1158, 1688.5, 1757.5, 2058.5, 2163.5, 2368.5, 2537.5]) line([[x, 329], [x, 499]], 0.6); for (const x of [1039, 2536]) line([[x, 514], [x, 715]], 0.6);
  roland(g, ...at(465, 335), 12.1, WHITE); name(T, g); fit(T, g, 'PROGRAMMABLE POLYPHONIC SYNTHESIZER', 2626, 520.5, 3116, 537, '620 normal', WHITE);
  // upper row
  const L = 351.5, z = 4.2, M = 3.9, ON = 425; for (const [s, x] of [['RATE', 1078], ['RANGE', 1240], ['LFO', 1350], ['PWM', 1396], ['NOISE', 1654], ['FREQ', 1723], ['FREQ', 1791], ['RES', 1837], ['ENV', 1933], ['LFO', 1979], ['KYBD', 2024.5], ['LEVEL', 2129], ['A', 2199], ['D', 2244], ['S', 2289], ['R', 2335], ['OFF', 2407], ['I', 2452], ['II', 2497]]) t(s, x, L, z); t('DELAY|TIME', 1122.5, 345, z); t('SUB', 1609, 356, M);
  slides([1079, 1124], [0.42, 0.1]); [["16'", 1196], ["8'", 1241], ["4'", 1286]].forEach(([s, x], i) => { t(s, x + 1, 373, M); lamp(x, 390, i === 1); }); key([1196, 1241, 1286], ON, CREAM);
  slides([1352, 1397], [0.08, 0.6]); line([[1397, 343], [1397, 335.5], [1498.5, 335.5], [1498.5, 343]]); line([[1444.5, 335.5], [1444.5, 385]]); t('LFO', 1444.5, 394.5, M); t('MAN', 1444.5, 456, M);
  const tip = (m) => p.solid.add(cham(5.4, 0.9, 0.25, 0.05), m, rgb(WHITE)); tip(sw(1444.5, 424.5, 0)); wave(SQ, 1498.5, 352); wave(SAW, 1543, 352); for (const x of [1498.5, 1543.5]) { lamp(x, 390, true); key(x, ON, CREAM); } wave(SQ, 1609, 341.5); slides([1609.5, 1655], [0.35, 0.03]);
  slides([1723.5], [0.34], { l: ['3', '2', '1', '0'], n: 3 }); slides([1792.5, 1837.5], [0.55, 0.3]); line([[1934, 343], [1934, 335.5], [1885.5, 335.5], [1885.5, 384]]); wave(ENV, 1885.5, 393.5); tip(sw(1885.5, 424.5, 0)); wave(ENV.map(([a, b]) => [a, -b]), 1885.5, 457); slides([1934, 1979, 2024.5], [0.45, 0.04, 0.5]);
  wave(ENV, 2081, 380.5); t('ENV', 2081, 394.5, M); tip(sw(2081, 424.5, 0)); t('GATE', 2081, 456, M); wave(GATE, 2081, 470); slides([2129.5], [0.55], { l: ['+5', '0', '−5'], r: null }); slides([2199, 2244, 2289.5, 2335], [0.06, 0.45, 0.65, 0.35]);
  line([[2407, 361], [2407, 407]]); lamp(2452, 390, true, lfo(16)); lamp(2497, 390, false); key(2405.5, ON, CREAM); key([2451, 2496.5], ON, ORANGE);
  // lower row
  const N = 572, O = 627, V = 593.5, blue = { c: BLUE }; t('KEY', 1080, 560, z); t('TRANSPOSE', 1078, N, z, { st: 'semi-condensed' }); t('POLY', 1147, 560, z); t('1', 1125.5, N, z); t('2', 1169.5, N, z); line([[1131, N], [1164, N]]); line([[1147, 568], [1147, N]]); for (const [x, on] of [[1081.5, 0], [1126, 1], [1170.5, 0]]) lamp(x, V, on); key(1081, O, ORANGE); key([1125.5, 1170.5], O, CREAM);
  t('MIDI CH', 1236.5, N, z, blue); line([[1236.5, 581], [1236.5, 611]], 0.5, BLUE); key(1236.5, O, KEYB); line([[1237, 643], [1237, 668.5], [1359, 668.5]], 0.5, BLUE); t('SELECT', 1301, 552.5, z); t('GROUP A', 1322, N, z, { a: 'right' }); t('GROUP B', 1322, 589.5, z, { a: 'right' }); lamp(1335, N, true); lamp(1335, 589.5, false, null, '#35d070'); line([[1342, N], [1347, N], [1357, 589.5]]); line([[1342, 589.5], [1360, 589.5]]); key(1301.5, O, CREAM);
  box(1345, 539.5, 1704.5, 557, { f: BLUE }); t('BANK', 1523.5, 549, z); box(1869, 539.5, 2230, 557, { f: BLUE }); t('PATCH NUMBER', 2049, 549, z); R(1368, 1683, 8).forEach((x, i) => { t(String(i + 1), x, 590.5, 4); key(x, O, KEYB); t(String(i + 1), x, 668.5, 4, blue); }); R(1891.5, 2206.5, 8).forEach((x, i) => { t(String(i + 1), x, 590.5, 4); key(x, O, KEYB); t(String(i + 9), x, 668.5, 4, blue); });
  line([[1704.5, 548], [1765.5, 548], [1765.5, 565]], 0.5, BLUE); line([[1869, 548], [1809, 548], [1809, 556]], 0.5, BLUE); line([[1692, 668.5], [1881, 668.5]], 0.5, BLUE); t('PATCH', 1809, 562.5, M); t('BANK NUMBER', 1791, 573.5, M);
  box(1741.5, 584.5, 1832.5, 644.5, { f: '#1c0a0d', s: '#09090a', lw: 0.6, r: 0.3 }); p.seg7(X(1753), Y(595), '11', 7.4, 12.6, 13.6, '#ff2430', 0, '#35131a');
  t('MANUAL', 2272, N, z); t('WRITE', 2338.5, N, z); for (const x of [2272.5, 2338.5]) line([[x, 581], [x, 610]]); key(2272.5, O, CREAM); key(2338.5, O, ORANGE); [['SAVE', 2405], ['VERIFY', 2450], ['LOAD', 2495.5]].forEach(([s, x]) => { t(s, x, N, z, s === 'VERIFY' ? { st: 'semi-condensed' } : {}); lamp(x, V, false); key(x, O, ORANGE); });
};

/** the level part left of the keys */
const left = (p) => {
  const P = plan(p, 414, 721, LEFT / K, 147 / K, { bg: GREY, ink: WHITE }), T = parts(p, P), { X, Y, at, g, t, box, line, slides, sw, put } = T, z = 3.9;
  for (const [s, x, turn] of [['VOLUME', 500.7, 35], ['PORTAMENTO', 598.7, -148]]) { const [a, b] = at(x, 819.5); t(s, x, 768, z); g.strokeStyle = WHITE; g.lineWidth = 0.55; g.beginPath(); for (const q of R(-150, 150, 11)) { const r = (q * Math.PI) / 180; g.moveTo(a + Math.sin(r) * 10.4, b - Math.cos(r) * 10.4); g.lineTo(a + Math.sin(r) * 13.2, b - Math.cos(r) * 13.2); } g.stroke(); t('0', x - 29, 861, z); t('10', x + 25, 861, z); p.k(X(x), Y(819.5), { shape: 'tap', d: 17, h: 15, c: '#37383a', ticks: 0, ink: WHITE, turn }); }
  [['DCO', 478], ['VCF', 522.5], ['LFO', 567]].forEach(([s, x]) => t(s, x, 889.5, z)); slides([477.5, 522, 566.5], [0.5, 0.04, 0.3], { y10: 914, y0: 973.5, from: -16, size: 3 });
  t('OFF', 614.5, 910, z); t('ON', 614, 978, z); sw(614, 944, 0, { w: 8.4, h: 14.6 }); line([[641, 819.5], [645, 819.5], [645, 943.7], [629, 943.7]]);
  line([[477.5, 988], [477.5, 1021.5], [533, 1021.5], [533, 1045]]); line([[522, 988], [522, 1012], [541.8, 1012], [541.8, 1045]]); line([[566.5, 988], [566.5, 1021.5], [550.6, 1021.5], [550.6, 1045]]); p.poly([[X(547), Y(1037)], [X(554), Y(1037)], [X(550.6), Y(1029)]], WHITE); t('LFO TRIG', 557, 1035, z, { a: 'left' }); t('BENDER', 540, 1058.5, z);
  // bender: a wheel that stands upright in a slot, with a lever on it
  box(478, 1074.5, 602.5, 1106, { f: '#050506', r: 0.5 }); p.solid.add(wide(22, 6), put(540, 1090.5, -13.5, 0, -3).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), rgb('#131416')); p.solid.add(discGeo(4, 21), put(540, 1090.5, 3), rgb('#131416')); p.solid.add(discGeo(3.2, 1), put(540, 1090.5, 24), rgb('#1d1e20'));
  line([[488, 1114], [592, 1114]]); for (const [a, b] of [[486, 494], [594, 586]]) p.poly([[X(a), Y(1114)], [X(b), Y(1111)], [X(b), Y(1117)]], WHITE);
};

// back: a leaning upper half with the sockets and an upright lower half. a: mm from the left edge, seen from the front; y: mm from the top
const SOCKS = [['big', 48.3], ['big', 68.5], ['big', 88.8], ['big', 108.8], ['big', 128.5], ['big', 148.5], ['big', 168]];
const back = (q) => {
  q.bg(REAR); const u = (a) => 100 - (a * 100) / WB, r = (a) => (a * 100) / WB, v = (y) => (y * 100) / UP, t = (s, x, y, size = 2.9) => q.txt(s, x, v(y), size, { c: WHITE, w: 600, st: 'normal' }), ln = (pts, w = 0.5) => q.line(pts.map(([x, y]) => [x, v(y)]), WHITE, w), screw = (x, y) => q.dot(x, v(y), 2.6, '#1a1b1c').ring(x, v(y), 1.5, '#55575a', 0.4);
  const slide = (x, y) => q.box(x - 0.71, v(y - 2.9), x + 0.71, v(y + 2.9), { f: '#060607', r: 0.3 });
  sockets(SOCKS.map(([s, a]) => [s, r(a)]), { v: v(21), jack: '#c3c4bf' })(q);
  for (const a of [78.4, 139, 178, 198.4]) ln([[u(a), 3], [u(a), 48]]); t('LEVEL', u(25.6), 11); 'HML'.split('').forEach((s, i) => t(s, u(25.6 + (1 - i) * 5.6), 15.4)); slide(u(25.6), 21.6); t('OUTPUT', u(47), 4.8, 3.9); t('STEREO', u(58.4), 8.2); t('MONO', u(48.3), 11.5); ln([[u(68.5), 14.5], [u(68.5), 8.2], [u(64.6), 8.2]], 0.4); ln([[u(52.2), 8.2], [u(48.3), 8.2], [u(48.3), 9.6]], 0.4);
  t('PHONES', u(88.8), 11.5); t('PEDAL', u(108.8), 8.2); t('HOLD', u(108.8), 11.5); t('PATCH', u(128.5), 8.2); t('SHIFT', u(128.5), 11.5); t('TAPE', u(158), 4.8, 3.9); t('SAVE', u(148.5), 11.5); t('LOAD', u(168), 11.5); t('TUNE', u(188.5), 11.5); q.ring(u(188.5), v(24), 5.6, WHITE, 0.3); t('♯', u(195), 19.5, 3.4); t('♭', u(182), 19.5, 3.4); screw(u(168), 39); screw(u(48.3), 39);
  // other end: w(a) counts from the right edge, seen from the front
  const w = (a) => r(a); t('POWER', w(35.8), 11.5); t('ON', w(24), 18); t('OFF', w(23), 32.5); q.box(w(28.8), v(14), w(42.8), v(36.5), { f: '#08080a', s: '#2e2f31', lw: 0.5, r: 0.8 });
  for (const a of [74, 98.8, 211]) ln([[w(a), 3], [w(a), 48]]); t('MEMORY', w(87), 8.6); t('PROTECT', w(87), 11.9); t('ON OFF ON', w(87), 15.8, 2.8); slide(w(87), 21.6); t('MIDI', w(156), 4.6, 3.9); for (const [s, a] of [['THRU', 117.4], ['OUT', 140], ['IN', 162.8]]) { t(s, w(a), 12); q.din(w(a), v(25), 7.6); } screw(w(104), 25); screw(w(178), 24.6); t('FUNCTION', w(194), 11.5); t('I  II  III', w(194), 15.6, 2.8); slide(w(194), 21.8);
  q.box(w(180.4), v(27.4), w(207.6), v(41.6), { s: WHITE, lw: 0.35 }); [['I KYBD', 29.6], ['II KYBD+BENDER', 33], ['+PGM CHANGE', 36.4], ['III ALL', 39.8]].forEach(([s, y], i) => q.txt(s, w(i === 2 ? 185 : 181.6), v(y), 2.7, { c: WHITE, a: 'left', w: 600, st: 'semi-condensed' }));
  q.box(w(214.5), v(9), w(289.8), v(26), { s: WHITE, lw: 0.7, r: 1.4 }); q.txt('WARNING : SHOCK HAZARD – DO NOT OPEN', w(217.5), v(14.2), 3.2, { c: WHITE, a: 'left', w: 560, st: 'condensed' }); q.txt('AVIS : RISQUE DE CHOC ELECTRIQUE – NE PAS OUVRIR', w(217.5), v(20.6), 3.2, { c: WHITE, a: 'left', w: 560, st: 'extra-condensed' }); for (const y of [31.7, 39, 46.2]) for (const a of R(220, 286, 10)) q.dot(w(a), v(y), 1.5, '#070708');
  { const g = q.g, s = 'Roland'; g.save(); g.font = '600 100px "Archivo Variable", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const m = g.measureText(s); g.translate(401, 49); g.scale(209 / m.width, 43 / g.measureText('R').actualBoundingBoxAscent); g.fillStyle = WHITE; g.fillText(s, 0, 0); g.restore(); }
};
const low = (q) => {
  q.bg(REAR); const w = (a) => (a * 100) / WB, v = (y) => (y * 100) / (KINK - 5); q.box(w(10), v(12.5), w(62), v(36), { f: '#333335', s: 'rgba(0,0,0,.5)', lw: 0.4, r: 1.6 }); q.box(w(22.3), v(14.5), w(49.3), v(34), { f: '#08080a', s: '#1c1d1f', lw: 0.8, r: 2 }); q.box(w(25), v(17.5), w(46.6), v(31), { f: '#020203', r: 1.5 }); for (const [a, y] of [[30.5, 25.5], [35.8, 22.5], [41.1, 25.5]]) q.box(w(a - 0.7), v(y - 2), w(a + 0.7), v(y + 2), { f: '#a9acae' });
  for (const a of [15.5, 56.5, 75]) q.dot(w(a), v(24), 2.5, '#151617').ring(w(a), v(24), 1.4, '#55575a', 0.4); q.box(w(88), v(9.5), w(149.7), v(40), { f: '#0c0d0e', r: 1.8 }); q.txt('Roland', w(119), v(14.5), 5.4, { c: WHITE, w: 650, st: 'normal' }); q.txt('MODEL', w(97), v(23), 2.7, { c: WHITE, a: 'left' }); q.txt('SERIAL NO.', w(97), v(32), 2.7, { c: WHITE, a: 'left' }); q.box(w(113), v(20), w(146), v(26), { f: '#c9c7be' }); q.txt('JUNO-106', w(129.5), v(23.3), 3.4, { c: '#3a3a38', st: 'normal' }); q.box(w(113), v(29), w(146), v(35), { f: '#c9c7be' });
  for (const a of [157, 202.6, WB - 25.6]) q.dot(w(a), v(24), 1.4, '#09090a');
};

export const JUNO106 = { 'roland-juno-106': {
  size: [W, D, BED, TOP], tall: 120, verified: true, draw,
  opt: {
    body: GREY, solid, keys: 61, kd: D - LIP - 1, lip: 0, margin: [ARM + LEFT + 0.5, ARM + 2], keyColors: ['#f6f5f0', '#141415'], trim: 0, ppm: 5, deck: [TOP, 10, slope(LIP), LIP, WB, 0],
    faces: [{ deck: [ARMF, LIP + 2, ARMF, D - 1, LEFT, -IN + LEFT / 2], draw: left }],
    backs: [{ at: [TOP, -F + 10, KINK, -F], w: WB, draw: back }, { at: [KINK, -F, 5, -F], w: WB, draw: low }],
  },
} };
