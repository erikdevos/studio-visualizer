// Korg microKORG XL (2008) and XL+ (2012): one case and one set of controls, in other colours and with other program names.
// Laid out from Korg's straight-on product photo of the XL+; x and y are positions in that photo.
import * as THREE from 'three';
import { beat, cached, cham, discGeo, rgb } from './kit.js';
import { plan } from './replicas.js';
import { wheel } from './polys.js';
import { hoop, korg, sockets, tools, wide } from './electribes.js';

export const MICROKORG_XLS = {};

// ---------------------------------------------------------------- case: a wide flat tray with a stepped body on top, in mm from the middle
const W = 556, D = 231, F = D / 2, I = new THREE.Matrix4(), up = (y) => new THREE.Matrix4().makeTranslation(0, y, 0);
const DECK = { x: 262, z0: -105, z1: 9.2, y0: 60, y1: 50 }, TRAY = (z) => 19.5 - (z / D) * 9, LEDGE = 26, FRONT = 107.6, KEYS = [-198.2, 256.4]; // KEYS: where the key bed starts and ends
const slope = (z0, y0, z1, y1) => (z) => y0 + ((y1 - y0) * (z - z0)) / (z1 - z0), TOP = slope(DECK.z0, DECK.y0, DECK.z1, DECK.y1), SIDE = slope(DECK.z1, 41, FRONT, 35);
/** block with rounded corners: rings from bottom to top, each [x0, x1, z0, z1, corner radius, height (z) => y] */
const loft = (levels) => {
  const n = 6, ring = ([x0, x1, z0, z1, r, y]) => [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]].flatMap(([x, z, q]) => Array.from({ length: n }, (_, i) => { const a = ((q + i / (n - 1)) * Math.PI) / 2, Z = z + Math.sin(a) * r; return [x + Math.cos(a) * r, y(Z), Z]; }));
  const rings = levels.map(ring), N = n * 4, idx = [], pos = rings.flat(2); for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = k * N + i, b = k * N + j, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
  const base = pos.length / 3; pos.push(...rings.at(-1).flat()); for (let i = 1; i < N - 1; i++) idx.push(base, base + i + 1, base + i);
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g = g.toNonIndexed(); return { pos: g.attributes.position.array, nor: g.attributes.normal.array };
};
/** rounded upper edge: [how far in, how far below the top] */
const EDGE = [[-1.6, 3.4], [-1.25, 1.6], [-0.7, 0.55], [0, 0]], block = (x0, x1, z0, z1, top, foot, r, [l, rt, b, f]) => loft([[x0 - l, x1 + rt, z0 - b, z1 + f, r, () => foot], ...EDGE.map(([i, d]) => [x0 + (l ? i : i * 0.35), x1 - (rt ? i : i * 0.35), z0 + i, z1 - i, r, (z) => top(z) - d])]);
const shell = (c) => ({ solid }) => {
  const C = rgb(c), X = DECK.x, B = X + 6.5; solid.add(loft([[-W / 2, W / 2, -F, F, 6, () => 3], ...EDGE.map(([i, d]) => [-W / 2 + 1.6 + i, W / 2 - 1.6 - i, -F + 1.6 + i, F - 1.6 - i, 6, (z) => TRAY(z) - d * 0.8])]), I, C);
  solid.add(block(-X, X, DECK.z0, DECK.z1, TOP, 12, 5, [5, 5, 3.5, 2.5]), I, C); solid.add(block(-X, X, 0, FRONT - 2.5, () => LEDGE, 8, 5, [5, 5, 0, 3]), I, C);
  solid.add(block(-X, KEYS[0], 0, FRONT - 2, SIDE, 8, 4, [5, 0, 0, 3.5]), I, C); solid.add(block(KEYS[1], X, 0, FRONT - 2, SIDE, 8, 2.4, [5, 0, 0, 3.5]), I, C);
  const flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2); for (const x of [-B + 18, B - 18]) for (const z of [-F + 17, F - 17]) solid.add(discGeo(10.5, 3.4), flat.clone().setPosition(x, 0, z), rgb('#0c0c0d'));
};

// ---------------------------------------------------------------- back, from the rear photo; the lettering is moulded in the black plastic
const wide100 = (x) => 50 + ((x - 50) * W) / 524, REAR = [['dc', 88.1], ['usbb', 77.8], ['din', 70], ['din', 66], ['kn', 37.2], ['big', 30.7], ['big', 18.6], ['big', 15.3], ['big', 12.1]].map(([k, x]) => [k, wide100(x)]);
const back = (c) => (q) => {
  const ink = '#73787a', u = (x) => 100 - wide100(x), t = (s, x, v, z = 2.3) => q.txt(s, u(x), v, z, { c: ink, w: 700, st: 'condensed' }), line = (a, b, v) => q.line([[u(a), v], [u(b), v]], ink, 0.3);
  for (const [a, b] of [[92.1, 58.5], [42.3, 8.3]]) q.box(u(a), 27, u(b), 97, { f: '#0e0f10', s: '#050506', lw: 0.5, r: 0.6 }); sockets(REAR, { v: 68, jack: '#3c3f42' })(q);
  q.box(u(85.3), 52, u(83.9), 88, { f: '#050506', r: 0.4 }).box(u(85.3), 48, u(84), 80, { f: '#2c2e30', r: 0.5 }); for (const x of [90.6, 74, 60, 41, 20.9, 9.7]) q.dot(u(x), 68, 2.1, '#3b3d40').line([[u(x + 0.2), 68], [u(x - 0.2), 68]], '#0b0b0c', 0.5).line([[u(x), 64.5], [u(x), 71.5]], '#0b0b0c', 0.5);
  q.line([[u(37.2), 68], [u(36.95), 56]], '#e6e7e8', 0.7); q.box(u(34.7), 69, u(33.3), 79, { f: '#050506', s: '#3a3c3e', lw: 0.3 }).box(u(34.7), 70, u(34), 78, { f: '#8d9092' });
  t('DC 9V', 88.1, 36); t('STANDBY', 84.2, 33, 2); t('ON', 84.6, 41, 2); t('USB', 77.8, 38); t('OUT', 71.6, 35); t('MIDI', 68, 35); t('IN', 64.4, 35); line(69.9, 69, 35); line(67, 66, 35); t('LEVEL', 37.6, 45, 2); t('AUDIO IN', 34.2, 34); line(39, 36.6, 34); line(31.9, 29.6, 34); t('XLR LINE', 34, 58, 1.8); t('LINE', 30.7, 45); t('OUTPUT', 17, 34); line(19.6, 18.6, 34); line(15.4, 14.4, 34); t('R', 18.6, 45); t('L/MONO', 15.3, 45); t('HEAD', 12.1, 34); t('PHONES', 12.1, 45);
  korg(q, 50, 52, 16.6, c);
};
const BASE = { keys: 37, kd: 103, lip: 15.4, margin: [80.6, 22], trim: 0, ppm: 7, round: 6.5, metal: 0.12, deck: [DECK.y0, DECK.z0 + F, DECK.y1, DECK.z1 + F, DECK.x * 2] };

// ---------------------------------------------------------------- controls
/** strokes of a 16 segment display in a cell of 1 x 1 */
const SEG = { a: [0, 0, 1, 0], b: [1, 0, 1, 0.5], c: [1, 0.5, 1, 1], d: [0, 1, 1, 1], e: [0, 0.5, 0, 1], f: [0, 0, 0, 0.5], g: [0, 0.5, 0.5, 0.5], G: [0.5, 0.5, 1, 0.5], h: [0, 0, 0.5, 0.5], i: [0.5, 0, 0.5, 0.5], j: [1, 0, 0.5, 0.5], k: [0, 1, 0.5, 0.5], l: [0.5, 0.5, 0.5, 1], m: [1, 1, 0.5, 0.5] };
const CHAR = { m: 'ecgGl', i: 'l', c: 'degG', r: 'egG', o: 'cdegG', K: 'efgjm', O: 'abcdef', R: 'abefgGm', G: 'acdefG', X: 'hjkm', L: 'def', '+': 'ilgG' };
/** two opposite sectors of a disc, for the shine on spun metal */
const glint = (r, a) => cached(`glint${r},${a}`, () => { const pos = []; for (const s of [0, Math.PI]) for (let i = 0; i < 6; i++) { const [p, q] = [i, i + 1].map((k) => s - a + (k * a) / 3); pos.push(0, 0, 0, Math.cos(p) * r, Math.sin(p) * r, 0, Math.cos(q) * r, Math.sin(q) * r, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; });
/** knurled cylinder */
const gear = (r, h, n) => cached(`gear${r},${h},${n}`, () => { const pos = []; for (let i = 0; i < n * 2; i++) { const R = (k) => (k % 2 ? r - 0.45 : r), [a, b] = [i, i + 1].map((k) => [Math.cos((k * Math.PI) / n) * R(k), Math.sin((k * Math.PI) / n) * R(k)]); pos.push(...a, 0, ...b, 0, ...b, h, ...a, 0, ...b, h, ...a, h); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; });

const MM = 0.511;
const panel = (q) => (p) => {
  const { ink } = q, P = plan(p, 86.8, 248.5, 1025.4, 223.5, { bg: q.body, ink }), T = tools(p, P, MM, { ink, lit: '#ffb52e', led: '#ffb52e', w: 640 }), { X, Y, at, g, t, l, r, box, light, ln } = T, z = 3, tr = (...a) => new THREE.Matrix4().makeTranslation(...a);
  // the plate lies a little lower than the case
  { const [a, b] = at(93, 314.5), [c, d] = at(1106, 466.5); box(92, 313.5, 1107, 467.5, { f: 'rgba(0,0,0,.45)', r: 3.6 }); g.save(); p.path(g, a, b, c - a, d - b, 3.2); g.clip(); g.fillStyle = q.plate; g.fillRect(a, b, c - a, d - b); for (let y = b; y < d; y += 0.17) { g.fillStyle = `rgba(${p.rnd() > 0.5 ? '255,255,255' : '0,0,0'},${p.rnd() * q.grain})`; g.fillRect(a, y, c - a, 0.17); } g.restore(); }
  const screw = (x, y, c, R) => { const m = p.at(...at(x, y), x + y); p.shade(...at(x, y), R * 1.5); p.metal.add(discGeo(R, 0.8), m, rgb(c)); for (const [w, h] of [[R * 1.1, 0.5], [0.5, R * 1.1]]) p.solid.add(cham(w, h, 0.12, 0.05), m.clone().multiply(p.lift(0.75)), rgb('#1a1b1d')); };
  for (const [x, y] of [[111, 327], [110.5, 454], [592.5, 326], [591.5, 453], [793, 325.5], [792.5, 452.5], [1088, 325], [1087.5, 452]]) screw(x, y, '#e2e4e6', 2.6);
  // XLR socket for the microphone
  { const m = p.at(...at(598.5, 284)); p.shade(...at(598.5, 284), 13); p.solid.add(hoop(10.6, 8.4, 1.6), m, rgb('#121314')); p.dot(X(598.5), Y(284), 9, '#030304'); p.dot(X(598.5), Y(284), 7.4, '#16181a'); for (const [x, y] of [[598.5, 276], [591, 283.5], [606, 283.5]]) p.dot(X(x), Y(y), 1.15, '#000'); box(607, 292, 612, 297, { f: '#000', r: 0.5 }); screw(579.5, 262.5, '#4a4d50', 2.6); screw(618, 302.5, '#4a4d50', 2.6); }
  // name: KORG, microKORG over a thin line, and XL cut out of a slanted block
  const fit = (s, a, b, y, size, o) => { const [x0, y0] = at(a, y), [x1] = at(b, y); g.save(); g.font = `${o.it || ''} ${o.w} ${o.st} ${size}px "Archivo Variable", sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = o.c || ink; g.translate(x0, y0); g.scale((x1 - x0) / g.measureText(s).width, 1); g.fillText(s, 0, 0); g.restore(); };
  fit('KORG', 115, 155.5, 342, 9.4, { w: 900, st: 'condensed' }); fit('microKORG', 158, 213, 339, 6.9, { w: 380, st: 'normal' }); ln([[158, 344.6], [213, 344.6]], 0.25); fit('SYNTHESIZER/VOCODER', 158, 213, 347, 2.3, { w: 560, st: 'normal' });
  p.poly([[218.5, 334.5], [237.5, 334.5], [233, 348], [214, 348]].map(([x, y]) => [X(x), Y(y)]), ink); fit('XL', 217, 234, 341.9, 8.2, { w: 760, st: 'expanded', it: 'italic', c: q.plate }); if (q.plus) { const plus = (k, c) => { box(236.6 - 2 - k, 332.5 - 5.4 - k, 236.6 + 2 + k, 332.5 + 5.4 + k, { f: c }); box(236.6 - 5.4 - k, 332.5 - 2 - k, 236.6 + 5.4 + k, 332.5 + 2 + k, { f: c }); }; plus(0.9, ink); plus(-0.5, q.plate); }
  for (const a of [[114, 352, 239, 445], [246, 334.3, 603, 445], [783, 334.3, 1087, 445]]) box(...a, { s: ink, lw: 0.5, r: 3 });

  const knob = (x, y, d, h, turn) => { const c = at(x, y), m = p.at(...c, (-turn * Math.PI) / 180), L = (k) => m.clone().multiply(p.lift(k)), C = rgb(q.cap); p.shade(...c, d * 0.72); p.solid.add(gear(d / 2, h - 0.8, Math.round(d * 2.2)), m, rgb('#1a1b1d')); p.solid.add(wide(d / 2 - 0.3, h), m, rgb('#1a1b1d')); p.metal.add(wide(d / 2 - 1, 0.6), L(h - 0.3), C); const top = p.at(...c, 0.9).multiply(p.lift(h + 0.32)); [0.42, 0.26, 0.12].forEach((a, i) => p.metal.add(glint(+(d / 2 - 1.2).toFixed(2), a), top.clone().multiply(tr(0, 0, i * 0.02)), rgb(q.shine[i]))); p.solid.add(cham(d > 20 ? 1.3 : 0.9, 1.5, h - 1, 0.1), m.clone().multiply(tr(0, d / 2 - 0.55, 1.2)), rgb('#f4f4f2')); };
  const lamp = (x, y, on, c, m) => { p.metal.add(hoop(1.75, 1.4, 0.4), p.at(...at(x, y)), rgb('#55585b')); light(x, y, on, { c, r: 1.35, m }); }, lever = (x, y, w, h, dy) => p.lever(X(x), Y(y), w, h, 0, dy, { len: 12.5, c: '#e9ebec', fat: 1.25, tilt: 0.3 });
  // left
  t('VOLUME', 142, 361, z); t('TEMPO', 200, 361, z); lamp(216.5, 361, true, '#ffb52e', beat(0, 4, 0.1)); knob(141.5, 384.5, 14, 16, 12); knob(201.5, 384.5, 14, 16, -14); t('OCTAVE', 172, 407, z); t('DOWN', 142, 414.5, z); t('UP', 201, 414.5, z); lamp(142, 424, true, '#c9ef45'); lamp(201, 424, false, '#ffb52e'); lever(171, 424, 14.3, 6.4, 0);
  // programs
  t('BANK|SELECT', 266, 364.5, z); lever(265, 395.5, 6.4, 19.2, -1); t('A', 277, 388.5, z); t('B', 277, 410.5, z);
  for (const [x, s, list, sel] of [[364, 'PROGRAM GENRE', q.genres, 4], [520.6, 'PROGRAM CATEGORY', 'POLY SYNTH,BASS,LEAD,ARP/MOTION,PAD/STRINGS,KEYBOARD/BELL,S.E./HIT,VOCODER/|AUDIO IN', 1]]) {
    const [a, b] = at(x, 399), ang = (n) => -108 + (n - 1) * 30.86; t(s, x, 342, 3.2); p.shade(a, b, 24); p.solid.add(hoop(22, 21.3, 1), p.at(a, b), rgb(q.dial)); p.dot(X(x), Y(399), 21.9, q.dial);
    for (let n = 1; n <= 8; n++) { const e = (ang(n) * Math.PI) / 180; p.txt(String(n), ((a + Math.sin(e) * 19) * 100) / p.w, ((b - Math.cos(e) * 19) * 100) / p.l, 4.3, { c: q.digits, w: 780, st: 'semi-condensed' }); } knob(x, 399, 32.6, 17, ang(sel));
    list.split(',').forEach((w, i) => { const [dx, dy, L] = [[-44.5, 14.5], [-46, -9], [-36, -32], [-9, -46], [8.5, -46, 1], [34, -32, 1], [45, -9, 1], [44.5, 14.5, 1]][i]; (L ? l : r)(w, x + dx, 399 + dy + (w.includes('|') ? 3.2 : 0), 2.85); });
  }
  // display
  box(632, 334.5, 755.5, 396.5, { f: '#08090a', s: '#000', lw: 0.5, r: 1.2 }); { const [x0, y0] = at(640.5, 338.8), [x1, y1] = at(745.5, 394), K = (x1 - x0) / 105;
    for (const c of [p.g, p.e]) {
      c.save(); c.translate(x0, y0); c.scale(K, K); const lit = c === p.e, H = (y1 - y0) / K, bg = c.createRadialGradient(52, 28, 8, 52, 28, 70); bg.addColorStop(0, lit ? '#7a4410' : '#d08f3c'); bg.addColorStop(1, lit ? '#4c2806' : '#a8682a'); c.fillStyle = bg; c.fillRect(0, 0, 105, H); const k = lit ? '#050200' : '#1d1206'; c.strokeStyle = c.fillStyle = k; c.lineCap = 'round';
      [[0, 2, 'micro', 14.5, 13], [1, 0, 'KORG XL' + (q.plus ? '+' : ''), 30.5, 15.5]].forEach(([, off, s, y, h]) => { for (let n = 0; n < 8; n++) for (const [key, [a, b, d, e]] of Object.entries(SEG)) { const on = CHAR[s[n - off]]?.includes(key), px = (u, v) => [6 + n * 10.3 + u * 7.2 + (1 - v) * 1.6, y + v * h]; c.globalAlpha = on ? 1 : 0.07; c.lineWidth = on ? 1.25 : 1; c.beginPath(); c.moveTo(...px(a, b)); c.lineTo(...px(d, e)); c.stroke(); } }); c.globalAlpha = 1;
      for (let n = 0; n < 8; n++) c.fillRect(5.5 + n * 10.3, 49, 8, 1.3); c.lineWidth = 0.8; c.strokeRect(20, 5.5, 9, 3.6); c.fillRect(34, 5, 13, 4.6); c.fillRect(51, 5, 19, 4.6); c.fillRect(91, 5, 9, 4.4); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(78 + s * 7, 7.3); c.lineTo(78 + s * 1.5, 4.8); c.lineTo(78 + s * 1.5, 9.8); c.fill(); }
      c.font = '700 condensed 4.2px "Archivo Variable", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = lit ? '#5a310a' : '#c07f34'; c.fillText('EDIT', 40.5, 7.5); c.fillText('GLOBAL', 60.5, 7.5); c.fillText('CLIP', 95.5, 7.4); c.fillStyle = k; for (let n = 0; n < 7; n++) { c.beginPath(); c.moveTo(91.5 + n * 0.65, 11 + n * 5.7); c.lineTo(99.5, 11 + n * 5.7); c.lineTo(99.5, 15.6 + n * 5.7); c.lineTo(92 + n * 0.65, 15.6 + n * 5.7); c.fill(); } c.restore();
    } }
  [['ARP ON', 631.5, 1], ['VOCODER', 672.5, 1], ['WRITE', 713], ['EXIT/SHIFT', 754]].forEach(([s, x, on]) => { lamp(x, 411, !!on, '#ffb52e'); if (s === 'WRITE') box(698, 418.7, 729, 425.3, { f: ink }); t(s, x, 422.2, 2.9, s === 'WRITE' ? { c: q.plate, w: 760 } : {}); T.btn(x, 436.5, 39, 13.4, { c: q.btn, edge: '#050606', h: 3.4 }); });
  // edit matrix
  t('ORIGINAL|VALUE', 811, 357.5, z); lamp(811, 369, true, '#ffb52e');
  ['ASSIGN,ASSIGN 1,ASSIGN 2,ASSIGN 3', 'FILTER,TYPE,CUTOFF,RESONANCE', 'AMP EG,ATTACK,DECAY,RELEASE', 'EFFECT,FX1 DRY/WET,FX2 DRY/WET,FX1 CONTROL1', 'ARP,TYPE,LATCH,GATE TIME', 'FULL EDIT,PAGE,PARAMETER,VALUE'].forEach((s, i) => {
    const A = s.split(','), y = 347.7 + i * 8.95, x0 = [854.5, 864, 868.5, 868.5, 864, 854.5][i], [dx, dy] = [[851.5, 351], [860.3, 356.2], [865, 364.8], [865, 374.8], [860.3, 383.8], [851.5, 389]][i]; p.dot(X(dx), Y(dy), 0.55, ink); l(A[0], x0, y, 2.75); const e = x0 + g.measureText(A[0]).width / MM + 2; ln([[e, y], [899, y]], 0.3);
    A.slice(1).forEach((w, j) => { const [a, c, b] = [[903, 927, 954], [957, 984, 1010], [1014.5, 1041, 1072]][j]; t(w, c, y, 2.75); const h = g.measureText(w).width / 2 / MM + 2; ln([[a, y], [c - h, y]], 0.3); ln([[c + h, y], [b, y]], 0.3); });
  }); knob(844.5, 370.5, 14, 16, 42);
  t('TIMBRE SELECT', 846.5, 406.8, z); t('1', 817, 412.5, 2.8); t('2', 876, 412.5, 2.8); lamp(817, 421, true, '#ffb52e'); lamp(876, 421, false, '#ffb52e'); lever(846.5, 421, 14.3, 6.4, 0); [[927, -8], [984, 14], [1041, 52]].forEach(([x, a]) => knob(x, 421.5, 14, 16, a));
};
/** pitch and mod wheel, each in a slot with a raised rim */
const wheels = (q) => (s) => { for (const u of [17, 65.5]) { const [x, y] = [s.X(u), s.Y(49)]; s.shade(x, y, 15); s.box(u - 11.6, 23, u + 11.6, 75, { f: 'rgba(0,0,0,.4)', r: 1.6 }); wheel(s, u, 49, 10.8, 44, 11, q.wheel || '#141516'); for (const d of [-1, 1]) s.solid.add(cham(1.4, 36, 4, 0.5), s.at(x + d * 7.3, y), rgb(q.body, 0.9)); } };
const version = (a, sw) => ({ body: a.body, sw, a, opt: { solid: shell(a.body), keyColors: a.keys || ['#f6f6f4', '#141517'], faces: [{ deck: [SIDE(12), 12 + F, SIDE(104), 104 + F, 60, -229.5], clear: 1, draw: wheels(a) }], backs: [{ at: [56.5, -107.9, 25, -108.4], w: 524, draw: back(a.logo || '#eceded') }] } });
const both = (colors) => ({ size: [W, D, LEDGE, DECK.y0], tall: 73, verified: true, make: panel, opt: BASE, colors });

const SHINE = ['#b9bcbf', '#d6d9db', '#f6f7f8'], SILVER = { plate: '#a9abad', grain: 0.1, ink: '#101112', dial: '#141516', digits: '#eceded', cap: '#9a9da0', shine: SHINE, btn: '#c9cbcc', genres: "VINTAGE|SYNTH,ROCK/POP,R&B/HIP HOP,JAZZ/FUSION,TECHNO/TRANCE,HOUSE/DISCO,D'N'B/BREAKS,FAVORITE" };
MICROKORG_XLS['korg-microkorg-xl'] = both({
  Original: version({ ...SILVER, body: '#1b1d1f' }, ['#1b1d1f', '#b9bbbd']),
  Red: version({ ...SILVER, body: '#a81a25' }, ['#b5202c', '#b9bbbd']),
  Beige: version({ ...SILVER, body: '#cfc0a3', logo: '#1b1c1e' }, ['#dccdaa', '#b9bbbd']),
});
const PLUS = { plus: 1, body: '#1a1e20', plate: '#16191a', grain: 0.03, ink: '#eceded', dial: '#eeeeec', digits: '#1a1b1d', cap: '#2b2f31', shine: ['#3d4244', '#54595c', '#7b8184'], btn: '#151819', genres: "70'S VINTAGE,ROCK,POP,HIPHOP,DANCE,DUBSTEP,ELECTRONICA,FAVORITE" };
const TEN = { ...PLUS, body: '#26282b', dial: '#a4a7a9', cap: '#9a9da0', shine: SHINE }; // limited editions for the tenth birthday, 2012
MICROKORG_XLS['korg-microkorg-xl-plus'] = both({
  Original: version(PLUS, ['#1a1e20', '#f6f6f4']),
  'Black & Black': version({ ...TEN, keys: ['#101011', '#1b1c1e'] }, ['#1a1b1c', '#3a3d40']),
  'Black & Red': version({ ...TEN, plate: '#b93a2e', wheel: '#b93a36', keys: ['#101011', '#bb3a38'] }, ['#26282b', '#c5402f']),
});
for (const d of Object.values(MICROKORG_XLS)) { const c = Object.values(d.colors)[0]; d.draw = d.make(c.a); d.opt = { ...d.opt, ...c.opt, body: c.body }; }
