// Korg SQ-64, drawn from straight-on product photos (Thomann). x and y are positions in the photo of the top.
import * as THREE from 'three';
import { R, beat, chase, cham, discGeo, lfo, quadGeo, rgb, steady } from './kit.js';
import { plan } from './replicas.js';

const W = 341, D = 119, H = 21.5, INK = '#b7c0c2', KEY = '#37383b', RED = '#ff4a5c', COL = R(157.7, 1198.7, 16), ROW = [240.8, 291.9, 342.9, 394];
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const PROG = [[0, 4, 8, 12, 14], [2, 3, 7, 10, 13], [0, 3, 6, 10, 13], [0, 2, 4, 6, 8, 10, 12, 14]]; // steps that are set, per track

const draw = (p) => {
  const { X, Y, at, g, t } = plan(p, 20, 20, 1240, 423, { bg: '#2c2c2f', ink: INK }), B = { w: 700, st: 'semi-condensed' };
  p.box(0, 0, 0.35, 100, { f: '#1a1a1c' }).box(99.65, 0, 100, 100, { f: '#1a1a1c' });
  p.box(0.35, Y(71), 99.65, Y(160), { f: '#0b0a0b' }).line([[0.35, Y(70.6)], [99.65, Y(70.6)]], '#47474b', 0.25).line([[0.35, Y(160.4)], [99.65, Y(160.4)]], '#47474b', 0.25);
  // text stretched to an exact size: width and capital height in mm, x at the left
  const fit = (s, x, y, w, cap, font) => { const [a, b] = at(x, y); g.save(); g.font = `${font} 10px "Archivo Variable", sans-serif`; const k = cap / 6.86; g.translate(a, b); g.scale(w / g.measureText(s).width, k); g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(s, 0, 0); g.restore(); };
  fit('KORG', 121.3, 59.8, 20, 7.2, '900 condensed'); fit('SQ-64', 216, 48.5, 18, 3.95, '650'); fit('POLY SEQUENCER', 216.3, 58.6, 21.9, 1.85, '400');
  const dots = (x0, y0, x1, y1) => { const [a, b] = at(x0, y0), [c, d] = at(x1, y1), n = Math.round((c - a) / 0.74), m = Math.max(1, Math.round((d - b) / 0.74)); g.fillStyle = '#a9b1b3'; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) g.fillRect(a + ((c - a) * i) / n - 0.2, b + ((d - b) * j) / m - 0.2, 0.4, 0.4); };

  // rear edge: names of the sockets and a light pipe for each output
  [[317, 'IN'], [357, 'OUT1'], [397, 'OUT2'], [437, 'IN'], [477, 'OUT']].forEach(([x, s]) => t(s, x, 27.6, 2, B)); t('MIDI', 357, 54.6, 2.7, B); t('SYNC', 457.5, 54.6, 2.7, B); dots(309.5, 34.5, 405.5, 45.5); dots(430, 34.5, 485.5, 45.5);
  const pipe = (x, c, m, on) => p.bar(X(x), Y(34.5), 2.1, 7.8, c, m, on, on > 0.4 ? '#8d8d95' : '#85868f'), S = 40.1, x0 = 517.7;
  pipe(82, '#ffffff', steady, 0.9);
  'MOD PITCH GATE MOD PITCH GATE MOD PITCH GATE 1 2 3 4 5 6 7 8'.split(' ').forEach((s, i) => {
    const x = x0 + S * i, k = i % 3, D1 = [[0, 4], [4, 8], [2, 4], [10, 16], [6, 8], [3, 16], [12, 16], [14, 16]][i - 9];
    if (i < 9 && k < 2) pipe(x, '#f4f2ff', k ? steady : lfo(16, (i / 3) * 5), 0.85); else pipe(x, RED, i < 9 ? beat([0, 2, 0][(i - 2) / 3], [4, 8, 8][(i - 2) / 3], 0.12) : beat(...D1, 0.02), i < 10 ? 0.9 : 0.06);
    t(s, x + 5.6, 27, 1.95, { ...B, a: 'left' }); if (i !== 16 && (i > 8 || k < 2)) dots(x + 6, 34.5, x + 34.5, 45.5);
  });
  'ABC'.split('').forEach((s, i) => t(s, x0 + S * (1 + i * 3), 54.4, 2.7, B)); t('D', 1019.8, 54.4, 2.7, B);

  // rubber keys in a dark gap; print: lit from behind
  const key = (x, y, w, h, s, { c = '#d9dbdb', on = 0, size = 2.7, z = 1.7 } = {}) => {
    const [a, b] = at(x, y); p.path(g, a - w / 2 - 0.85, b - h / 2 - 0.85, w + 1.7, h + 1.7, 1.5); g.fillStyle = '#08080a'; g.fill();
    p.cap(X(x), Y(y), w, h, '', { c: KEY, edge: '#08080a', t: z }); if (!s) return;
    p.txt(s, X(x), Y(y + 0.8), size, { ...B, c }); if (on) { p.e.globalAlpha = on; p.txt(s, X(x), Y(y + 0.8), size, { ...B, c }, p.e); p.e.globalAlpha = 1; }
  };
  const sign = (x, y, c, on, m, f) => { const [a, b] = at(x, y); for (const q of [g, p.e]) { q.save(); q.translate(a, b); q.fillStyle = c; q.globalAlpha = q === g ? 1 : on; if (q === g || on) { q.beginPath(); f(q); q.fill(); } q.restore(); } if (m) p.lamps.add(quadGeo(1), p.at(a, b).multiply(T(0, 0, 1.85)).multiply(new THREE.Matrix4().makeScale(3.4, 3.4, 1)), rgb(c, 0.45), 1, m(0, 0.12)); };
  key(81.5, 117.2, 15.2, 10.1, 'TAP', { c: RED, on: 0.7, size: 3 });
  key(357.4, 116.4, 11.1, 9.8); sign(357.4, 116.4, '#ff6673', 0.75, 0, (q) => q.arc(0, 0, 1.75, 0, 7)); key(413, 116.4, 11.1, 9.8); sign(413, 116.4, '#6d7489', 0, 0, (q) => q.rect(-1.25, -1.25, 2.5, 2.5)); key(475.6, 116.4, 15, 9.8); sign(475.6, 116, '#ffffff', 0.8, beat(0, 4), (q) => { q.moveTo(-1.8, -2); q.lineTo(1.9, 0); q.lineTo(-1.8, 2); });
  p.k([157.7, 261.3, 851.7, 990.5, 1094.6, 1198.7].map(X), Y(117.5), { d: 13.2, h: 16.6, c: '#333437', ticks: 0, shape: 'tap', line: 0 }); t('TEMPO', 157.7, 151.6, 2.5, B); t('SWING', 261.3, 151.6, 2.5, B);

  { // display with one field for each of the four knobs
    const [a, b] = at(584, 93), [c, d] = at(769.5, 139), w = c - a, h = d - b, mid = b + h * 0.36, F = [584, 631, 677.3, 723.8, 769.5].map((x) => at(x, 0)[0]);
    for (const q of [g, p.e]) {
      const e = q === p.e, ink = e ? '#0b1216' : '#1c2a31'; q.globalAlpha = e ? 0.62 : 1; q.fillStyle = '#9fcfe8'; q.fillRect(a, b, w, h); q.fillStyle = '#bfe3f4'; q.fillRect(a, b, w, h * 0.36); q.globalAlpha = 1; q.strokeStyle = '#5b8296'; q.lineWidth = 0.22; q.beginPath(); for (const x of F.slice(1, 4)) { q.moveTo(x, b); q.lineTo(x, d); } q.moveTo(a, mid); q.lineTo(c, mid); q.stroke();
      const s = (r, x, y, z, k, wt = 700) => { q.font = `${wt} condensed ${z}px "Archivo Variable", sans-serif`; q.fillStyle = k; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(r, x, y); }, m = (i) => (F[i] + F[i + 1]) / 2;
      ['STEPS', 'ROTATE', 'FILL', 'SLIDE'].forEach((r, i) => s(r, m(i), b + h * 0.2, 3.1, ink)); s('42', m(0), b + h * 0.67, 3.5, '#f7fdff'); s('02', m(2), b + h * 0.67, 3.5, '#f7fdff'); s('LINEAR', m(3), b + h * 0.89, 1.7, '#f7fdff');
      q.fillStyle = q.strokeStyle = '#f7fdff'; for (const o of [-2, 2]) { q.beginPath(); q.arc(m(1) + o, b + h * 0.67, 0.65, 0, 7); q.fill(); } q.lineWidth = 0.35; q.beginPath(); q.moveTo(m(3) - 2.6, b + h * 0.76); q.lineTo(m(3) + 2.6, b + h * 0.46); q.stroke();
    }
  }

  // function keys
  const fn = (x, s, o) => key(x, 188, 15.3, 5.3, s, { c: '#8d4048', size: 2.35, ...o }), v3 = (x, a, b) => dots(x - 2.7, a, x + 2.7, b), lit = { c: RED, on: 0.7 };
  fn(81.5, 'CONTROL'); fn(COL[0], 'GATE', lit); fn(COL[1], 'PITCH'); fn(COL[2], 'MOD'); fn(COL[3], 'LOOP'); [1, 2, 3, 4].forEach((n, i) => fn(COL[6 + i], String(n), { c: i ? '#8f8a8a' : '#ffffff', on: i ? 0 : 0.7, size: 2.7 })); fn(COL[11], 'GLOBAL'); fn(COL[12], 'PROJECTS', { size: 2.2 }); fn(COL[13], 'PATTERNS', { size: 2.2 }); fn(COL[15], 'SHIFT', lit);
  for (const i of [0, 1, 2, 6, 7, 8, 11, 12]) v3((COL[i] + COL[i + 1]) / 2, 180, 196);
  dots(54.8, 202.8, 107.2, 218); for (let j = 0; j < 3; j++) { const y = (ROW[j] + ROW[j + 1]) / 2; for (const [a, b] of [[54.8, 107.2], [409, 668.5], [964, 1225]]) dots(a, y - 2.7, b, y + 2.7); } for (const i of [4, 5, 6, 12, 13, 14]) v3((COL[i] + COL[i + 1]) / 2, 223, 412);

  // tracks and the 64 pads, each with a slim light along its upper edge
  ROW.forEach((y, j) => {
    key(81.5, y, 15.3, 10.4, 'ABCD'[j], { c: '#e8eaea', on: 0.25, size: 3.7 });
    COL.forEach((x, i) => {
      key(x, y, 15.3, 10.4); p.box(X(x - 23.8), Y(y - 11), X(x + 23.8), Y(y - 9.2), { f: '#5b5153', r: 0.3 });
      const [a, b] = at(x, y - 10.1), on = PROG[j].includes(i), k = chase(16, { base: on ? 0.62 : 0.16 })(i, on ? 1 : 0.55), m = p.at(a, b).multiply(T(0, 0, 1.84));
      for (const [w, h, c, z] of [[7.4, 0.8, '#ff3a52', 0], [7, 0.55, '#ff5468', 0.02], [5.4, 0.4, '#ffc4ca', 0.04], [13, 4.6, '#4a0b14', 0.06]]) p.lamps.add(quadGeo(1), m.clone().multiply(T(0, 0, z)).multiply(new THREE.Matrix4().makeScale(w, h, 1)), rgb(c), 1, k);
    });
  });
  const L = 424.6, rule = (a, b) => p.line([[X(a), Y(L - 0.4)], [X(b), Y(L - 0.4)]], INK, 0.28); t('MUTE', 81.5, L, 2.7, B); t('D SUB-TRACKS 1-16', 261.3, L, 2.7, B); rule(128.8, 210.7); rule(312, 393.5);
  g.font = `700 semi-condensed 2.7px "Archivo Variable", sans-serif`; let end = 0; 'REVERSE BOUNCE STOCH. RAND. 1/32 1/16 1/8 1/4 TRIPLETS RESYNC. POLYRHYTHM CLEAR'.split(' ').forEach((s, i) => { const x = COL[i + 4], w = g.measureText(s).width / 0.275 / 2; if (![0, 9, 11].includes(i)) rule(end + 7, x - w - 7); t(s, x, L, 2.7, B); g.font = `700 semi-condensed 2.7px "Archivo Variable", sans-serif`; end = x + w; });
  p.line([[X(1230.5), Y(184.8)], [X(1237.3), Y(184.8)], [X(1237.3), Y(422.5)], [X(1230.5), Y(422.5)]], INK, 0.28);

  // hex screws in the front edge
  for (const s of [-1, 1]) { const m = T(s * (W / 2 - 11.4), 11.6, D / 2 - 0.1); p.metal.add(discGeo(1.9, 0.5), m, rgb('#8b8e90')); p.solid.add(discGeo(0.95, 0.12), m.clone().multiply(T(0, 0, 0.5)), rgb('#08080a')); }
};

// back, printed only: the solid parts are already merged when it is drawn. Positions along the edge as seen from behind, in px of the photo
const rear = (p) => {
  const U = (x) => (((x - 23) * 0.1449 - 2) * 100) / p.w, V = (mm) => ((mm - 0.8) * 100) / p.l; p.ink = INK;
  for (let i = 0; i < 22; i++) { const u = U(208 + i * 76.24), v = V(9.7); p.dot(u, v, 3.05, '#0c0c0d').dot(u, v, 2.75, '#4c4e54').ring(u, v, 2.7, '#6d7076', 0.2).dot(u, v, 1.75, '#020203').ring(u, v, 1.75, '#1c1d20', 0.3); }
  for (const x of [...R(208, 208 + 16 * 76.24, 17), 2257]) p.box(U(x - 6), 0, U(x + 6), V(3.5), { f: '#a3a7ad', r: 0.4 });
  p.box(U(1969), V(9.7), U(2028), V(12.6), { f: '#050506', s: '#c3c6c8', lw: 0.45, r: 0.9 }); p.box(U(2052), V(6), U(2119), V(12.7), { f: '#101012', s: '#050506', lw: 0.5, r: 0.5 }).dot(U(2086), V(9.4), 2.5, '#020203').dot(U(2086), V(9.4), 0.8, '#d8d2b8'); p.txt('DC 9V', U(2086), V(4.2), 1.9, { w: 700 });
 p.dot(U(2176), V(8.4), 2.3, '#050506').dot(U(2176), V(8.4), 1.95, '#26272a'); { const g = p.g, x = p.X(U(2176)), y = p.Y(V(4.2)); g.strokeStyle = INK; g.lineWidth = 0.28; g.beginPath(); g.arc(x, y, 1.1, -1.05, 4.2); g.moveTo(x, y - 1.6); g.lineTo(x, y - 0.1); g.stroke(); }
  { const g = p.g, x = p.X(U(1998)), y = p.Y(V(4.2)); g.strokeStyle = g.fillStyle = INK; g.lineWidth = 0.28; g.beginPath(); g.moveTo(x - 2.4, y); g.lineTo(x + 2.4, y); g.moveTo(x - 1, y); g.lineTo(x + 0.2, y - 1); g.lineTo(x + 1, y - 1); g.moveTo(x - 0.4, y); g.lineTo(x + 0.6, y + 1); g.lineTo(x + 1.2, y + 1); g.stroke(); g.beginPath(); g.arc(x - 2.4, y, 0.55, 0, 7); g.fill(); }
  for (const x of [98, 2300]) p.dot(U(x), V(8.4), 1.95, '#85888a').ring(U(x), V(8.4), 1.9, '#c2c5c6', 0.2).dot(U(x), V(8.4), 0.95, '#101012');
};

export const SQ64 = { 'korg-sq-64': { size: [W, D, H, H], tall: 39, verified: true, opt: { body: '#2a2a2d', ppm: 8, rear }, draw } };
