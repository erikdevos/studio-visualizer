// Roland TB-303 Bass Line, laid out from a straight-on photo; x and y are positions in that photo (0.1845 mm per px).
import * as THREE from 'three';
import { R, beat, cham, discGeo, extrudeProfile, fluteGeo, rgb, steady, taperGeo } from './kit.js';
import { plan } from './replicas.js';
import { roland } from './airas.js';
import { sockets, tools } from './electribes.js';

const K = 0.1845, W = 300, D = 146, F = D / 2, CASE = '#979897', FACE = '#9fa09f', PLATE = '#adadaa', BLK = '#1c1b1c', INK = '#1d1c1d', ON = '#efeeea', ORANGE = '#e0592a', TOP = '#b4b5b6', CHROME = '#d6d7d8', RED = '#ff2a24';
const ID = new THREE.Matrix4(), RINGS = (r, h) => [[r, 0, 1], [r * 0.97, h * 0.3, 1], [r * 0.9, h - 0.5, 1], [r * 0.84, h], [0, h]];

/** two-part case, also of the TR-606: a wide base and a top that stands 2 mm inwards, with a shelf along the front */
export const solid = ({ solid: s }) => {
  s.add(extrudeProfile([[F - 4, 1.2], [F - 4, 5], [-F + 4, 5], [-F + 4, 1.2]], W - 8, -W / 2 + 4, 0.3), ID, rgb(CASE, 0.8));
  s.add(extrudeProfile([[F, 4], [F, 20.5], [-F, 34], [-F, 4]], W, -W / 2, 0.9), ID, rgb(CASE));
  s.add(extrudeProfile([[F - 8.6, 18], [F - 9.6, 30], [-F + 2.2, 43], [-F + 1, 30]], W - 4, -W / 2 + 2, 1), ID, rgb(CASE, 1.04));
  for (const x of [-1, 1]) for (const z of [-1, 1]) s.add(discGeo(5, 1.6), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(x * (W / 2 - 18), 0, z * (F - 16)), rgb('#151516'));
};

/** lettering of thin lines with round corners, in photo positions */
export const strokes = (p, at, list, lw, r, c = INK) => { const g = p.g; g.save(); g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'butt'; g.lineJoin = 'round'; for (const l of list) { const q = l.map(([x, y]) => at(x, y)); if (q.length === 2) { g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.stroke(); } else p.round(q, r); } g.restore(); };
/** "Bass Line": top 97, x-height 110, foot 135 */
const BASS = (() => {
  const a = 99.5, m = 111, n = 122, b = 133, S = (x) => [[x + 32, m], [x + 2, m], [x + 2, n], [x + 31, n], [x + 31, b], [x, b]];
  return [[[1244.5, 136], [1244.5, a], [1278, a], [1278, 113.5], [1252, 113.5]], [[1268, 113.5], [1281, 113.5], [1281, b], [1250, b]], [[1291, m], [1322, m], [1322, 136]], [[1322, n], [1291.5, n], [1291.5, b], [1322, b]], S(1330), S(1369), [[1428.5, 97], [1428.5, b], [1461, b]], [[1471, 108], [1471, 136]], [[1471, 97], [1471, 102]], [[1483.5, 136], [1483.5, m], [1511, m], [1511, 136]], [[1522, n], [1549.5, n], [1549.5, m], [1521, m], [1521, b], [1551, b]]];
})();

/** knobs, buttons, lights and print that the TB-303 and the TR-606 share; T: tools(), K: mm per photo pixel */
export const parts = (p, T, K) => {
  const { X, Y, at, t, box, g } = T;
  const H = (y) => at(0, y)[1], line = (pts, w = 0.25, c = INK) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w), put = (x, y, z = 0, a = 0) => p.at(...at(x, y), a).multiply(p.lift(z)), L = (s, x, y, h = 2.1, o) => t(s, x, y, h, { w: 560, ...o });
  const groove = (y) => { g.fillStyle = 'rgba(40,38,34,.6)'; g.fillRect(0, H(y) - 0.25, p.w, 0.5); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, H(y) + 0.25, p.w, 0.5); };
  const inv = (s, x, y, w, h = 19, size = 2.9, c = ON, f = BLK) => { box(x - w / 2, y - h / 2, x + w / 2, y + h / 2, { f }); t(s, x, y + 0.6, size, { c, w: 650 }); };
  /** round hole with a lit floor, and the scale around it */
  const hole = (x, y, q) => { const [a, b] = at(x, y); g.beginPath(); g.arc(a, b, q + 0.5, 0, 7); g.fillStyle = '#c9c9c6'; g.fill(); g.beginPath(); g.arc(a, b, q, 0, 7); g.fillStyle = '#19191a'; g.fill(); g.beginPath(); g.arc(a, b + 0.3, q - 0.9, 0, 7); g.fillStyle = '#9b9891'; g.fill(); };
  const scale = (x, y, step, r0, r1, skip) => { const [a, b] = at(x, y); g.strokeStyle = INK; for (let i = -150; i <= 150; i += step) { if (skip && !i) continue; const long = i % 30 === 0, q = (i * Math.PI) / 180, e = long ? r1 : r0 + (r1 - r0) * 0.55; g.lineWidth = long ? 0.42 : 0.32; g.beginPath(); g.moveTo(a + Math.sin(q) * r0, b - Math.cos(q) * r0); g.lineTo(a + Math.sin(q) * e, b - Math.cos(q) * e); g.stroke(); } };
  /** ribbed metal knob; the pointer is a notch in the edge of the top */
  const knob = (x, y, q, h, turn) => { const [a, b] = at(x, y), m = put(x, y, 0, (-turn * Math.PI) / 180), up = (dy, z) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, dy, z)); p.shade(a, b, q * 1.3); p.metal.add(fluteGeo(`tb${q}`, RINGS(q, h), 26), m, rgb(CHROME)); p.solid.add(discGeo(q * 0.8, 0.2), up(0, h - 0.05), rgb(TOP)); p.solid.add(cham(0.55, q * 0.42, 0.2, 0.04), up(q * 0.6, h + 0.1), rgb('#3a3a3c')); p.solid.add(cham(0.6, 0.5, h * 0.5, 0.05), up(q * 0.93, h * 0.45), rgb('#4a4a4c')); };
  /** selector: broad grip with flat slopes */
  const selector = (x, y, turn) => { const [a, b] = at(x, y), m = put(x, y, 0, (-turn * Math.PI) / 180), up = (dy, z) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, dy, z)); p.shade(a, b, 12.5); p.metal.add(discGeo(10, 2.5), m, rgb('#aeb0b2')); p.metal.add(taperGeo(15, 17, 9.6, 18.6, 15), m, rgb('#aeb0b2')); p.solid.add(cham(9.2, 18.2, 0.3, 0.1), up(0, 14.9), rgb('#c2c3c4')); p.solid.add(cham(0.6, 3.2, 0.2, 0.04), up(7.4, 15.15), rgb('#3a3a3c')); };
  const press = (x, y, w, h) => { const [a, b] = at(x, y), w1 = w * K, h1 = h * K; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(a - w1 / 2 + 0.2, b - h1 / 2 + 0.4, w1 + 0.5, h1 + 0.7); g.fillStyle = '#0e0e0f'; g.fillRect(a - w1 / 2 - 0.25, b - h1 / 2 - 0.25, w1 + 0.5, h1 + 0.5); p.solid.add(taperGeo(w1, h1, w1 - 1.3, h1 - 1.3, 4), p.at(a, b), rgb('#a9a9a7')); };
  /** red light with a small lens */
  const led = (x, y, on, m) => { p.led(X(x), Y(y), RED, on, 1.3, m, 1); p.solid.add(discGeo(1.25, 0.9), put(x, y), rgb('#7d1512')); };
  return { H, line, put, L, groove, inv, hole, scale, knob, selector, press, led };
};

/** back of the case; list: the sockets, dc and sw: middle of the power socket and of the sync switch, in % seen from the front */
export const back = (list, dc, sw) => (q) => {
  q.line([[0, 70.5], [100, 70.5]], 'rgba(30,30,32,.55)', 0.35); // the seam runs through the middle of the sockets
  sockets(list, { v: 70.5, jack: '#c3c6c8' })(q);
  const box = (x, w, h, o) => { const u = 100 - x, a = (w / 2 / q.w) * 100, b = (h / 2 / q.l) * 100; q.box(u - a, 70.5 - b, u + a, 70.5 + b, o); };
  box(dc, 10, 10, { f: '#0c0c0d', r: 0.4 }); q.ring(100 - dc, 70.5, 2.9, '#2f3032', 0.5).dot(100 - dc, 70.5, 1.1, '#b9bcbe');
  box(sw, 15, 8, { f: '#a2a29f', r: 0.3 }); box(sw, 12.5, 6, { f: '#09090a', r: 0.3 }); q.box(100.5 - sw, 64, 102 - sw, 77, { f: '#2c2d2f', r: 0.3 });
};

export const TB303 = { 'roland-tb-303': {
  size: [W, D, 30, 43], tall: 55, verified: true,
  opt: {
    body: FACE, ppm: 10, metal: 0.18, solid, deck: [43, 2.4, 30, D - 9.8, W - 5], rearWidth: W,
    rear: back([['din', 19.8], ['big', 4.9], ['j', 73.3], ['j', 77.7], ['big', 82.8], ['big', 88.6]], 94, 11.7),
  },
  draw: (p) => {
    const P = plan(p, 20, 27, 1615, 725, { bg: FACE, ink: INK }), T = tools(p, P, K, { ink: INK, st: 'normal', w: 560, led: RED }), { X, Y, at, t, box, g } = T, { H, line, L, groove, inv, hole, scale, knob, selector, press, led } = parts(p, T, K);

    // top strip
    for (const x of [422, 1175.6]) line([[x, 32], [x, 150]], 0.6); groove(165);
    for (const [s, x, y] of [['MIX IN', 90.5, 53], ['WAVEFORM', 202, 53], ['SYNC IN', 335, 53], ['CV', 1204, 54], ['GATE', 1276, 54], ['HEADPHONE', 1359, 54], ['OUTPUT', 1453, 54], ['DC 9V', 1547, 54]]) { L(s, x, y, 2.2, { w: 600 }); p.poly([[X(x - 7), Y(y - 11)], [X(x + 7), Y(y - 11)], [X(x), Y(y - 23)]], INK); }
    line([[162, 43], [162, 33], [174, 43], [174, 33], [187, 43]], 0.42); line([[213, 42], [219, 42], [219, 32], [226, 32], [226, 42], [233, 42], [233, 32], [240, 32], [240, 42], [245, 42]], 0.42);
    roland(g, ...at(83, 96), 7.3, INK); strokes(p, at, BASS, 1.05, 1.1);
    [['TUNING', 495, 8], ['CUT OFF FREQ', 618, 35], ['RESONANCE', 739, 140], ['ENV MOD', 861, 20], ['DECAY', 983, 70], ['ACCENT', 1105, 120]].forEach(([s, x, a]) => { L(s, x, 37.5, 2.3, { w: 600 }); box(x - 3, 47.5, x + 3, 53.5, { f: INK }); scale(x, 102, 30, 8.7, 10.3, true); hole(x, 102, 7.7); knob(x, 102, 5.4, 12, a); });

    // middle strip
    groove(401); for (const [s, x, a] of [['TEMPO', 250, 5], ['VOLUME', 1435, -140]]) { L(s, x, 192, 3, { w: 600 }); scale(x, 299, 15, 13, 14.9); hole(x, 299, 11.6); knob(x, 299, 8.7, 16.5, a); }
    L('SLOW', 185, 365, 2.1); L('FAST', 313, 365, 2.1); L('POWER SW', 1318, 365, 2.3); L('OFF', 1376, 365, 1.9); L('MAX', 1496, 365, 2);
    inv('TRACK', 430, 191, 65, 18, 2.9); L('PATT. GROUP', 533, 192, 2.9, { w: 600 }); L('MODE', 737, 191, 3, { w: 600 }); for (const [x, a] of [[494, 45], [737, 105]]) { hole(x, 299, 11.6); selector(x, 299, a); }
    [[406, 316], [406, 281], [424, 247], [459, 220], [532, 220], [563, 247], [581, 280]].forEach(([x, y], i) => inv(String(i + 1), x, y, 15, 12, 2)); for (const [x, y] of [[423, 317], [423, 279], [442, 247], [477, 227], [513, 227], [546, 247], [565, 279], [789, 247], [810, 279], [810, 319], [791, 351]]) p.dot(X(x), Y(y), 0.45, INK);
    for (const [s, x, y] of [['I', 386, 299], ['II', 428, 220], ['III', 563, 220], ['IV', 602, 300]]) { L(s, x, y, 2.3, { w: 700, st: 'condensed' }); const w = s.length * 2.6 + 1.2; for (const q of [-5.6, 6]) line([[x - w, y + q], [x + w, y + q]], 0.22); }
    for (const q of [[[398, 281], [386, 281], [386, 290]], [[386, 309], [386, 316], [398, 316]], [[416, 247], [406, 247], [406, 219], [418, 219]], [[438, 219], [451, 219]], [[540, 219], [552, 219]], [[574, 219], [583, 219], [583, 247], [571, 247]], [[589, 279], [602, 279], [602, 290]], [[850, 247], [873, 247], [873, 279], [860, 279]], [[873, 264], [881, 264]], [[861, 319], [871, 319], [871, 351], [851, 351]], [[871, 336], [879, 336]]]) line(q, 0.25);
    inv('WRITE', 824, 247, 53, 15, 2.4); inv('PLAY', 839, 280, 42, 15, 2.4); inv('TRACK', 908, 264, 53, 15, 2.4); L('PLAY', 839, 319, 2.5); L('WRITE', 824, 351, 2.5); L('PATTERN', 913, 337, 2.5);
    { const A = (x0, y0, x1, y1, s, font) => { const [a, b] = at(x0, y0), [c, d] = at(x1, y1); g.save(); g.font = `${font} 100px "Archivo Variable", sans-serif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = INK; const q = g.measureText(s); g.translate(a, d); g.scale((c - a) / q.width, (d - b) / 69); g.fillText(s, 0, 0); g.restore(); }; A(1137, 262, 1296, 294, 'TB-303', '480 normal'); A(986, 306, 1296, 331, 'Computer Controlled', '460 normal'); line([[986, 300.5], [1296, 300.5]], 0.25); }

    // lower plate in its raised frame
    box(20, 404, 1635, 752, { f: '#9b9c9b' }); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, H(405), p.w, 0.7); { const [a, b] = at(37, 418), [c, d] = at(1615, 742); g.fillStyle = '#2a2826'; g.fillRect(a, b, c - a, d - b); g.fillStyle = PLATE; g.fillRect(a + 0.5, b + 0.7, c - a - 1, d - b - 1); } for (let i = 0; i < 2600; i++) { const [a, b] = at(40 + p.rnd() * 1572, 424 + p.rnd() * 314); g.fillStyle = p.rnd() > 0.5 ? 'rgba(255,255,255,.28)' : 'rgba(90,88,84,.16)'; g.fillRect(a, b, 0.35, 0.35); }
    const fr = (a, b, c, d) => box(a, b, c, d, { s: INK, lw: 0.28 });
    for (const [a, b] of [[46, 201], [1448, 1604]]) { fr(a, 427, b, 546); fr(a, 551, b, 736); } fr(206, 551, 363, 736); g.fillStyle = PLATE; { const [a, b] = at(207, 612), [c, d] = at(1441, 735); g.fillRect(a, b, c - a, d - b); } fr(206, 427, 1442.5, 736); line([[206, 549], [363, 549]], 0.28);
    fr(51, 435, 93, 458); fr(96, 435, 197, 458); t('D.C.', 73, 447, 3, { it: 'italic ', w: 600 }); L('BAR RESET', 146.5, 447, 2.55); L('PATTERN CLEAR', 123, 477.5, 2.45); press(125, 512, 67, 34); L('RUN', 97, 567.5, 2.1); L('BATTERY', 166, 567.5, 2.1); led(125, 567, true, steady); press(125, 622, 101, 67); L('RUN/STOP', 122.5, 683.5, 2.55);
    box(207, 427.5, 363.5, 546, { f: BLK }); L('PITCH MODE', 285.5, 441.5, 3.15, { c: ON, w: 680 }); led(287, 467.5, false); press(286, 512, 64, 32); L('FUNCTION', 266, 567.5, 2.95); led(337, 567, true, steady); L('NORMAL|MODE', 326, 602, 2.4); press(253, 622, 33, 66); inv('BAR', 252, 683.5, 46, 22, 2.9);

    // one octave of white and black keys on a black field
    box(363, 427.5, 1102, 449, { f: BLK }); box(299, 622, 367, 700, { f: BLK }); box(299, 664, 1085, 700, { f: BLK, r: 1.6 }); box(299, 664, 330, 690, { f: BLK }); box(1083, 427.5, 1102, 512, { f: BLK }); line([[296.5, 622], [296.5, 697], [303, 704], [1080, 704], [1087.5, 697], [1087.5, 547]], 0.25);
    R(412.5, 1036.7, 8).forEach((x, i) => { const a = [367, 458.6, 547.6, 636.4, 725.8, 814.8, 903.8, 993][i], b = [457.4, 546.4, 635, 724.5, 813.5, 902.5, 991.8, 1081][i]; box(a, 449, b, 667, { f: PLATE, r: 1 }); box(a, 449, b, 470, { f: PLATE }); if (i) line([[a - 0.6, 449], [a - 0.6, 660]], 0.2); });
    'C/D/E/F/G/A/B/C'.split('/').forEach((s, i) => { const x = 414 + i * 89; L(s, x - 1.5, 441, 2.9, { c: ON, w: 650 }); led(x, 567, i === 0, i ? undefined : beat(0, 2, 0)); press(x, 622, 33, 66); L(String(i + 1), x - 1, 683.5, 3.5, { c: ORANGE, w: 620 }); inv(String(i + 1), x - 1, 720.5, 33, 19, 3.5); });
    [[458, 'C♯', 'DEL'], [547, 'D♯', 'INS'], [725, 'F♯'], [814, 'G♯'], [903, 'A♯']].forEach(([x, s, q]) => { box(x - 25.5, 452, x + 25.5, 578, { f: BLK, r: 1 }); L(s, x + 1, 440, 2.9, { c: ON, w: 650 }); led(x, 462.7, false); press(x, 517, 30, 64); if (q) { L(q, x - 1, 567, 2.75, { c: ON, w: 650 }); box(x - 21, 706, x + 20, 725, { f: BLK, r: 1.1 }); box(x - 21, 706, x + 20, 712, { f: BLK }); L(q, x - 0.5, 715.5, 2.6, { c: ON, w: 650 }); } });
    L('PATTERN', 343, 683.5, 3, { c: ORANGE, w: 620 }); L('SELECTOR', 338, 720.5, 3.1);

    // time mode
    const note = (x, y) => { const [a, b] = at(x, y); g.save(); g.translate(a, b); g.fillStyle = g.strokeStyle = INK; g.beginPath(); g.ellipse(-1, 1.2, 0.8, 0.55, -0.35, 0, 7); g.fill(); g.lineWidth = 0.3; g.beginPath(); g.moveTo(-0.3, 1.1); g.lineTo(0.3, -1.7); g.quadraticCurveTo(0.8, -0.9, 1.6, -0.5); g.moveTo(0.15, -0.9); g.quadraticCurveTo(0.7, -0.1, 1.4, 0.3); g.stroke(); g.restore(); };
    L('TIME MODE', 1264.5, 443, 3); led(1265, 462.5, false); p.dot(X(1118.6), Y(491), 1.05, INK); note(1143, 491.5); p.ring(X(1201), Y(491), 1, INK, 0.25); note(1227, 491.5); { const [a, b] = at(1206, 507); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 1.2, b + 0.9, a + 2.4, b - 0.2); g.lineWidth = 0.3; g.strokeStyle = INK; g.stroke(); } line([[1284, 491.5], [1300, 491.5]], 0.5); t('7', 1320, 491, 3.4, { it: 'italic ', w: 520 }); p.dot(X(1315), Y(485), 0.45, INK);
    for (const x of [1175.6, 1264, 1353]) { line([[x, 474], [x, 512]], 0.25); line([[x, 547], [x, x < 1200 ? 704 : 667]], 0.22); } press(1393, 490.6, 68, 33);
    box(1084, 512.5, 1442, 546.5, { f: BLK }); for (const x of [1264, 1353]) line([[x, 514], [x, 545]], 0.5, ON); line([[1101, 529], [1253, 529]], 0.35, ON); line([[1175.6, 530], [1175.6, 545]], 0.5, ON); const wh = { c: ON, w: 660 }; L('TRANSPOSE', 1175, 521.3, 2.6, wh); L('DOWN', 1131, 538.3, 2.6, wh); L('UP', 1220, 538.3, 2.6, wh); L('ACCENT', 1309, 530, 2.75, wh); L('SLIDE', 1393, 530, 2.75, wh);
    box(1264, 667, 1442, 700, { f: BLK, r: 1 }); box(1300, 667, 1442, 700, { f: BLK }); line([[1261, 667], [1261, 698], [1268, 704], [1442, 704]], 0.25); line([[1269, 683], [1437, 683]], 0.25, ON); line([[1353, 669], [1353, 681]], 0.4, ON); L('A', 1308.5, 675.5, 2.5, { c: ORANGE, w: 620 }); L('B', 1398, 675.5, 2.5, { c: ORANGE, w: 620 }); L('PATT. SECTION', 1351, 691.5, 2.75, { c: ORANGE, w: 620 });
    [[1131, '9', 33], [1220, '0', 33], [1309, '100', 39], [1398.5, '200', 38]].forEach(([x, s, w], i) => { led(x, 567, i === 2, i === 2 ? steady : undefined); press(x, 622, 33, 66); inv(s, x, 720.5, w, 19, 3.3); }); L('STEP', 1131, 684, 2.55); for (const x of [1210, 1221, 1232]) { const [a, b] = at(x, 677); g.fillStyle = g.strokeStyle = INK; g.beginPath(); g.ellipse(a - 0.5, b + 0.9, 0.65, 0.45, -0.35, 0, 7); g.fill(); g.lineWidth = 0.28; g.beginPath(); g.moveTo(a + 0.1, b + 0.8); g.lineTo(a + 0.1, b - 1.5); g.quadraticCurveTo(a + 0.4, b - 0.7, a + 1, b - 0.3); g.stroke(); } L('3', 1220, 697.5, 1.9); line([[1204, 692], [1204, 697], [1214, 697]], 0.25); line([[1226, 697], [1235, 697], [1235, 692]], 0.25);
    fr(1506, 435, 1545, 457); t('S', 1525.5, 446.5, 2.9, { it: 'italic ', w: 560 }); line([[1519, 452], [1532, 441]], 0.25); for (const [x, y] of [[1518.5, 445], [1532.5, 448]]) p.dot(X(x), Y(y), 0.3, INK); L('BACK', 1526, 477.5, 2.45); press(1525.5, 513, 68, 34); fr(1506, 556.5, 1545, 578.5); t('D.S.', 1526.5, 568, 3, { it: 'italic ', w: 600 }); press(1527, 622, 101, 67); fr(1470, 672, 1582, 694); L('WRITE/NEXT', 1526, 683.7, 2.55); L('TAP', 1527, 719.5, 2.5);
  },
} };
