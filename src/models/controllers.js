// Behringer Swing, MS-1 MKII and BCR32, laid out from Behringer's own straight-on product photos; x and y are positions in those photos.
import { R, beat, cham, chase, extrudeProfile, lfo, quadGeo, rgb, steady } from './kit.js';
import { kit } from './arturia.js';
import { plan } from './replicas.js';
import { logo } from './drums.js';

export const CONTROLLERS = {};
/** DIN socket on a back panel, with its metal ring drawn */
const din = (q, u, v, r) => q.din(u, v, r).ring(u, v, r * 0.93, '#a4a8aa', r * 0.14);
const WK = ['#f4f4f2', '#17181a'];

// ---------------------------------------------------------------- Swing; 0.2445 mm per px
const SW = { bg: '#2c2d2e', ink: '#b9bdbf', o: '#f0a63c', w: '#ffffff' }, B7 = { st: 'condensed', w: 650 };
/** dark button with a light frame just inside its edge */
const framed = (k, s, x, y, w, h, on, extra = {}) => { const c = on ? SW.w : SW.ink; k.cap(s, x, y, w, h, { c: '#37393a', ink: c, edge: '#161718', size: 2.9, t: 2.2, lc: '#ffffff', o: { w: 620 }, ...extra, icon: (g) => { extra.icon?.(g); g.lineWidth = on ? 0.75 : 0.5; g.beginPath(); g.roundRect(-w / 2 + 0.75, -h / 2 + 0.75, w - 1.5, h - 1.5, 0.9); g.stroke(); } }); };
const swingName = (p, x, y, W, c) => { // x left, y top in mm
  const k = W / 576, lw = 16 * k, g = p.g, L = [[[91, 8], [8, 8], [8, 46], [83, 46], [83, 86], [0, 86]], [[110, 0], [146, 86], [170, 86], [212, 0]], [[172, 0], [208, 86], [232, 86], [272, 0]], [[308, 0], [308, 94]], [[357, 94], [357, 8], [374, 8], [421, 86], [437, 86], [437, 0]], [[576, 8], [485, 8], [485, 86], [567, 86], [567, 42]]];
  g.save(); g.translate(x, y); g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; for (const l of L) p.round(l.map(([a, b]) => [a * k, b * k]), 17 * k); g.restore();
};
CONTROLLERS['behringer-swing'] = {
  size: [489, 149, 18, 37], tall: 52, verified: true,
  opt: { body: SW.bg, keys: 32, start: 5, kd: 102.2, lip: 5.6, margin: [73.7, 15.6], keyColors: WK, ppm: 8,
    rear: (q) => { // seen from behind
      const u = (x) => (x * 100) / 1280, c = '#d4d7d8', t = (s, x, v, z = 2.1) => q.txt(s, u(x), v, z, { ...B7, c }), jk = (x, v, r) => q.dot(u(x), v, r, '#050506').ring(u(x), v, r * 0.8, '#a9adb0', r * 0.2);
      q.box(u(75), 68, u(93), 76, { s: c, lw: 0.35, r: 1.4, f: '#050506' }); q.box(u(119), 44, u(145), 76, { f: '#050506', s: '#3d3f41', lw: 0.5, r: 0.6 }); q.ring(u(132), 60, 1.7, '#77797b', 0.5); t('DC IN', 132, 18); t('⌁', 84, 55, 3.4);
      q.g.strokeStyle = '#141516'; q.g.lineWidth = 2.6; q.g.beginPath(); q.g.arc(q.X(u(192)), q.Y(58), 6.5, Math.PI, 0); q.g.stroke();
      t('OUTPUTS', 266, 18); [[238, 'MOD CV'], [266, 'GATE'], [294, 'KB CV']].forEach(([x, s]) => { jk(x, 56, 3); t(s, x, 86, 1.9); }); t('FOOTSW', 348, 18); jk(348, 56, 5); t('SYNC', 416, 18); jk(402, 56, 3); jk(430, 56, 3); t('OUT', 402, 86, 1.9); t('IN', 430, 86, 1.9);
      t('MIDI', 518, 18); din(q, u(488), 46, 7.6); din(q, u(548), 46, 7.6); t('OUT', 488, 86, 1.9); t('IN', 548, 86, 1.9); for (const x of [318, 378, 454]) q.line([[u(x), 12], [u(x), 88]], c, 0.35);
      swingName(q, q.X(u(752)), q.Y(27), 71, '#c6c9cb'); q.txt('MIDI CONTROLLER/SEQUENCER', u(845), 76, 2.6, { ...B7, c, st: 'expanded', w: 500 }); logo(q, q.X(u(1150)), q.Y(42), 18, c); q.word(q.X(u(1150)), q.Y(77), 25, c);
    },
    side: (q) => {
      const k = kit(q, 3, 190, 295.7, 414.7, SW.bg, SW.ink, SW.o), { t, bl, X, Y, at, g } = k, F = [17.2, 10.2];
      framed(k, 'HOLD', 90, 213, ...F, 0); framed(k, 'SHIFT', 200, 213, ...F, 1); t('RESET', 145, 213.5, 2.2); bl('CHORD MEM', 90, 246, 2.3); q.box(X(164), Y(243), X(235), Y(249), { f: SW.o });
      framed(k, 'OCT  –', 90, 281, ...F, 1); framed(k, 'OCT  +', 200, 281, ...F, 0); bl('PLAY', 90, 314, 2.3); bl('TRANSPOSE', 200, 314, 2.3);
      for (const x of [90, 200]) { q.box(X(x - 36), Y(331), X(x + 36), Y(563), { f: '#131414', r: 0.8 }); const [a, b] = at(x - 33, 335), [c, d] = at(x + 33, 560), G = g.createLinearGradient(a, 0, c, 0); G.addColorStop(0, '#1c1d1e'); G.addColorStop(0.5, '#242526'); G.addColorStop(1, '#1a1b1c'); g.fillStyle = G; g.fillRect(a, b, c - a, d - b); }
      t('PITCH BEND', 90, 577, 2.2); t('MODULATION', 200, 577, 2.2);
    } },
  draw: (p) => {
    const k = kit(p, 4, 4, 1992, 186, SW.bg, SW.ink, SW.o), { X, Y, t, bl, ln, at, g, duo } = k, sq = 18.2, L = { a: 'left' }, RT = { a: 'right' };
    [['SYNC', 90], ['INT', 199], ['MIDI', 293], ['USB', 387], ['TRIG', 502]].forEach(([s, x]) => t(s, x, 35, 2.9)); ln([[118, 35], [178, 35]], 0.4);
    framed(k, 'ARP', 90, 70, 17.2, 10.2, 0); framed(k, 'SEQ', 90, 138, 17.2, 10.2, 1, { m: beat(0, 4, 0.5), rest: 0.2 });
    framed(k, '', 199.5, 85, sq, sq, 0, { icon: (q) => { q.beginPath(); q.arc(0, 0, 1.9, 0, 7); q.fill(); } }); framed(k, '', 293.5, 85, sq, sq, 0, { icon: (q) => { q.beginPath(); q.roundRect(-1.8, -1.8, 3.6, 3.6, 0.5); q.fill(); } });
    framed(k, '', 387.5, 85, sq, sq, 1, { m: beat(0, 4, 0.25), rest: 0.15, icon: (q) => { q.fillRect(-5.1, -1.8, 1.4, 3.6); q.fillRect(-3.2, -1.8, 1.4, 3.6); q.lineWidth = 0.4; q.beginPath(); q.moveTo(-0.5, 2); q.lineTo(0.6, -2); q.stroke(); q.beginPath(); q.moveTo(1.8, -1.9); q.lineTo(5.1, 0); q.lineTo(1.8, 1.9); q.fill(); } }); framed(k, 'TAP', 502, 85, sq, sq, 0);
    [['REST / TIE', 199.5], ['APPEND', 293.5], ['REWIND', 387.5], ['ERASE LAST / ALL', 502]].forEach(([s, x], i) => { bl(s, x, 137, 2.9); t(String(i + 1), x, 151, 2.9); }); t('RATCHET', 90, 173, 2.8); ln([[131, 173], [197, 173], [199.5, 170.5], [199.5, 162]], 0.35);
    for (const [a, b] of [[551, 587], [666, 728]]) ln([[a, 85.5], [b, 85.5]], 0.6);
    // selectors: dots all round, labels outside
    const dots = (x, list, a0, st = 30) => { const [cx, cy] = at(x, 85); list.forEach((s, i) => { const a = ((a0 + i * st) * Math.PI) / 180, sx = Math.sin(a), sy = -Math.cos(a), r = 9.15, u = ((cx + sx * r) * 100) / p.w, v = ((cy + sy * r) * 100) / p.l; p.dot(u, v, 0.66, SW.ink); if (!s) return; const d = Math.abs(sx) < 0.2 ? 0 : Math.sign(sx), e = ((cx + sx * (r + 1.1) + d * 1) * 100) / p.w, f = ((cy + sy * (r + 2.2)) * 100) / p.l, [m, n] = s.split('/#'); if (!n) { p.txt(s, e, f, 2.35, { ...B7, c: SW.ink, a: d < 0 ? 'right' : d ? 'left' : 'center' }); return; } g.font = '650 condensed 2.35px "Archivo Variable", sans-serif'; const wm = (g.measureText(`${m}/`).width * 100) / p.w, wn = (g.measureText(n).width * 100) / p.w, o = d < 0 ? e - wm - wn : d ? e : e - (wm + wn) / 2; p.txt(`${m}/`, o, f, 2.35, { ...B7, c: SW.ink, ...L }); p.txt(n, o + wm, f, 2.35, { ...B7, c: SW.o, ...L }); }); };
    [[626, 0], [767.5, -30], [908, 38]].forEach(([x, turn]) => p.k(X(x), Y(85), { d: 13.8, h: 14.5, c: '#2b2c2d', shape: 'tap', ticks: 0, turn, ink: SW.o })); dots(626, ['', ''], -150, 300); t('SLOW', 603, 127.5, 2.35, RT); t('FAST', 649, 127.5, 2.35, L);
    dots(767.5, ['1/4', '1/4T', '1/8', '1/8T', '1/16', '1/16T', '1/32', '1/32T'], -60); dots(908, ['U/#A', 'D/#B', 'U+D/#C', 'U2/#D', 'D2/#E', 'U+D2/#F', 'ORD/#G', 'RND/#H'], -60); { const [a, b] = at(908, 85); g.strokeStyle = SW.ink; g.lineWidth = 0.3; for (const i of [0, 1, 3, 4]) { const s = ((-150 + i * 30 + 9) * Math.PI) / 180; g.beginPath(); g.arc(a, b, 9.15, s, s + 0.21); g.stroke(); } }
    t('TEMPO', 627, 151, 2.9); t('SCALE', 767.5, 151, 2.9); duo('STYLE / ', 'PATTERN', 908, 151, 2.9, SW.ink, SW.o);
    { const [a, b] = at(1269.5, 62); swingName(p, a, b, 70.4, SW.o); } { const [a, b] = at(1413.5, 129); g.save(); g.font = '500 normal 3.1px "Archivo Variable", sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '0.95px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = SW.ink; g.fillText('MIDI CONTROLLER/SEQUENCER', a + 0.4, b, 70.4); g.restore(); }
    logo(p, ...at(1890, 76), 17.5, '#c9ccce'); p.word(...at(1890, 117), 23.5, '#c9ccce');
    // second functions of the keys
    const yl = 183.5, K = [[324, '10%'], [372, '20%'], [422, '40%'], [471.5, '60%'], [522, '80%'], [570, 'OFF'], [617, '54%'], [672, '56%'], [720, '58%'], [772, '60%'], [824, '62%'], [874, '65%'], [929, '68%'], [976, '72%'], [1025, '76%'], [1075, '80%'], [1124, '1'], [1173.5, '2'], [1220.5, '3'], [1275.5, '4'], [1325, '5'], [1377, '6'], [1429, '7'], [1477, '8'], [1532, '9'], [1579, '10'], [1629, '11'], [1679.5, '12'], [1727, '13'], [1777, '14'], [1825, '15'], [1882, '16']]; K.forEach(([x, s]) => bl(s, x, yl, 2.35, { w: 750 }));
    [['RAND', 348.5], ['GATE', 422], ['SWING', 825], ['MIDI CHANNEL', 1504.5]].forEach(([s, x]) => bl(s, x, 169.5, 2.35, { w: 750 })); ln([[324, 177], [324, 170], [331, 170]], 0.3, SW.o); ln([[366, 170], [373, 170], [373, 177]], 0.3, SW.o); for (const x of [551, 1095.5]) ln([[x, 165], [x, 188]], 0.5);
  },
};

// ---------------------------------------------------------------- MS-1 MKII; 0.2845 mm per px
const M = 0.2845, H = (z) => 54 - 0.045 * z, U = (z) => 71 - 0.045 * z; // height of the lower case and of the raised panel, z mm from the back
/** everything both panels share */
const ms = (p, P, c) => {
  const { X, Y, at, g, ln } = P, W = { w: 640, st: 'condensed' }, T = (s, x, y, z = 3.9, o) => s.split('|').forEach((q, i, l) => p.txt(q, X(x), Y(y - (l.length - 1 - i) * 14), z, { ...W, c: c.ink, ...o }));
  const knob = (x, y, px, turn) => p.k(X(x), Y(y), { d: px * M, h: px > 60 ? 14.3 : 13, c: '#3a3b3a', shape: 'tap', ticks: 0, turn, ink: '#eda23a' });
  const rays = (x, y, r, l, n = 11) => { const [a, b] = at(x, y); g.strokeStyle = c.ink; g.lineWidth = 0.42; g.beginPath(); for (let i = 0; i < n; i++) { const w = ((-150 + (300 * i) / (n - 1)) * Math.PI) / 180; g.moveTo(a + Math.sin(w) * r * M, b - Math.cos(w) * r * M); g.lineTo(a + Math.sin(w) * (r + l) * M, b - Math.cos(w) * (r + l) * M); } g.stroke(); };
  /** slider: recess from a to b, slot from s to e, cap with its line at y */
  const slider = (x, y, col, [a, b, s, e] = [106, 296, 134, 268]) => { p.box(X(x - 15.5), Y(a), X(x + 15.5), Y(b), { f: 'rgba(0,0,0,.07)', s: 'rgba(0,0,0,.3)', lw: 0.35, r: 1.8 }); if (s) p.box(X(x - 5.5), Y(s), X(x + 5.5), Y(e), { f: '#141414' }); const [u, v] = at(x, y), put = (dy, z) => p.at(u, v + dy).multiply(p.lift(z)), C = rgb('#353635'); p.shade(u, v + 1, 9); p.solid.add(cham(6.5, 20, 6.4, 0.9), put(0.3, 0), C); p.solid.add(cham(6.3, 7.4, 8.2, 0.9), put(0.3, 0), rgb('#3d3e3d')); p.solid.add(cham(6.1, 0.85, 0.25, 0.05), put(0, 8.15), rgb(col)); };
  /** scale of ten beside and between sliders; l and r: numbers on that side */
  const scale = (xs, l, r, y10 = 148, y0 = 254, z = 3) => { for (let i = 0; i <= 10; i++) { const y = y10 + ((y0 - y10) * i) / 10, big = i % 5 === 0, w = big ? 0.5 : 0.32; for (let k = 0; k < xs.length - 1; k++) ln([[xs[k] + 16.5, y], [xs[k + 1] - 16.5, y]], w, c.ink); const a = xs[0], b = xs.at(-1); if (l) ln([[a - (big ? 29 : 24), y], [a - 16.5, y]], w, c.ink); if (r) ln([[b + 16.5, y], [b + (big ? 29 : 24), y]], w, c.ink); if (big) { const s = String(10 - i); if (l) p.txt(s, X(a - 31), Y(y + 1), z, { ...W, c: c.ink, a: 'right' }); if (r) p.txt(s, X(b + 31), Y(y + 1), z, { ...W, c: c.ink, a: 'left' }); } } };
  const sl = (x, y, w, h, c2 = '#dddddb') => { p.box(X(x - w / 2), Y(y - h / 2), X(x + w / 2), Y(y + h / 2), { f: '#151515', r: 3 }); p.k(X(x), Y(y), { d: 5, h: 8, c: c2, shape: 'tap', line: 0, ticks: 0 }); };
  const pul = (x, y, k = 1) => { const q = (l) => ln(l.map(([a, b]) => [x + a * k, y + b * k]), 0.45, c.ink); q([[-10, 6], [-10, -6], [-3, -6], [-3, 6], [9, 6], [9, -6]]); q([[3, -6], [3, -2]]); q([[3, 1], [3, 5]]); }, wv = (pts, x, y) => ln(pts.map(([a, b]) => [x + a, y + b]), 0.45, c.ink);
  return { ...P, T, knob, rays, slider, scale, sl, pul, wv, O: '#eda23a', G: '#7ecb3c', Yl: '#f0ee3a' };
};
const WV = { sq: [[-10, 6], [-10, -6], [0, -6], [0, 6], [10, 6], [10, -6]], saw: [[-10, 5], [9, -5], [9, 5]], tri: [[-9, 5], [0, -6], [9, 5]], zig: [[-9, 2], [-3, -4], [3, 5], [9, -1]], env: [[-11, 6], [-7, 6], [-4, -6], [2, -1], [6, -1], [10, 6]], gate: [[-11, 6], [-6, 6], [-6, -6], [5, -6], [5, 6], [10, 6]] };
const msTop = (c) => (p) => {
  const k = ms(p, plan(p, 56, 17.3, 1887.5, 402.5, { bg: c.bg, ink: c.ink }), c), { X, Y, at, g, ln, T, knob, rays, slider, scale, sl, pul, wv, O, G, Yl } = k, dk = 'rgba(0,0,0,.3)', lt = 'rgba(255,255,255,.1)';
  const groove = (l) => { ln(l.map(([a, b]) => [a + 2, b + 2]), 0.4, lt); ln(l, 0.55, dk); };
  groove([[56, 65], [1944, 65]]); for (const x of [156, 363, 723, 1192, 1520, 1606]) groove([[x, 68], [x, 310]]); groove([[56, 310], [156, 310]]); groove([[363, 310], [1606, 310]]); groove([[1606, 310], [1944, 310]]);
  [['MODULATOR', 258], ['VCO', 543], ['SOURCE MIXER', 957], ['VCF', 1356], ['VCA', 1563], ['ENVELOPE', 1774]].forEach(([s, x]) => T(s, x, 43.5, 7, { w: 700, st: 'semi-condensed' }));
  [['TUNE', 105.5], ['LFO/CLK|RATE', 202], ['WAVE FORM', 302], ['MOD', 410], ['RANGE', 505], ['PULSE|WIDTH', 601], ['SUB OSC', 966], ['NOISE', 1090], ['EXT|AUDIO', 1144], ['FREQ', 1239], ['RES', 1293], ['ENV', 1369.5], ['MOD', 1423.5], ['KYBD', 1477.5], ['A', 1732], ['D', 1786], ['S', 1840], ['R', 1894]].forEach(([s, x]) => T(s, x, 94));
  pul(662, 92); pul(770, 92); wv(WV.saw, 824, 92); wv(WV.tri, 878, 92); p.led(X(238.5), Y(95), '#ff4a35', true, 1.4, lfo(8));
  // knobs with their marks
  knob(105.5, 200, 65, -30); { const [a, b] = at(105.5, 200), r = 43 * M; g.strokeStyle = g.fillStyle = c.ink; g.lineWidth = 0.42; g.beginPath(); g.arc(a, b, r, Math.PI * 0.69, Math.PI * 2.31); g.stroke(); ln([[105.5, 151], [105.5, 166]], 0.42); ln([[88, 230], [80, 243.5]], 0.42); ln([[123, 230], [131, 243.5]], 0.42); T('♭', 75, 251, 4.4); T('♯', 134, 251, 4.4); }
  knob(301.5, 200, 65, -14); knob(505.5, 200, 65, -14); const fan = (x, r, l, list) => { const [a, b] = at(x, 200); g.strokeStyle = c.ink; g.lineWidth = 0.42; for (const w of list) { const q = (w * Math.PI) / 180; g.beginPath(); g.moveTo(a + Math.sin(q) * r * M, b - Math.cos(q) * r * M); g.lineTo(a + Math.sin(q) * (r + l) * M, b - Math.cos(q) * (r + l) * M); g.stroke(); } }; fan(301.5, 35, 14, [-45, -15, 15, 45]); fan(505.5, 35, 14, [-45, -15, 15, 45]);
  wv(WV.zig, 258, 157); wv(WV.sq, 288, 143); T('RANDOM', 326, 145, 3, { st: 'extra-condensed' }); T('NOISE', 340, 159, 3, { st: 'extra-condensed' }); [["16'", 465, 160], ["8'", 491, 145], ["4'", 520, 145], ["2'", 547, 160]].forEach(([s, x, y]) => T(s, x, y, 3)); p.box(X(478), Y(246), X(533), Y(264), { s: c.ink, lw: 0.45, r: 0.9 }); T('3340 VCO', 505.5, 255.5, 3);
  // sliders
  scale([202], 1, 1); scale([410], 1, 1); scale([601], 1, 1); scale([770, 824, 878, 932], 1, 1); scale([1090, 1144], 1, 1); scale([1239, 1293], 1, 0); scale([1369.5, 1423.5, 1477.5], 1, 1); ln([[1309.5, 148], [1322, 148]], 0.5); ln([[1309.5, 201], [1322, 201]], 0.5); ln([[1309.5, 254], [1322, 254]], 0.5); scale([1732, 1786, 1840, 1894], 1, 1);
  const a = 168.5, b = 200.5, d = 232.5; [[202, a, G], [410, b, O], [601, d, O], [770, a, G], [824, b, G], [878, d, G], [932, b, G], [1090, a, G], [1144, d, G], [1239, b, O], [1293, a, O], [1369.5, a, O], [1423.5, b, O], [1477.5, d, O], [1732, d, O], [1786, a, O], [1840, a, O], [1894, d, O]].forEach((q) => slider(...q)); for (const [x, y] of [[662, b], [993.5, b], [1576.5, 209.5], [1671.5, b]]) slider(x, y, Yl, [106, 296, 0, 0]);
  const brk = (x, s, ys) => { ln([[x, ys[0] + 18], [x + 3 * s, ys[0] + 18], [x + 3 * s, ys[0]], [x + 11 * s, ys[0]]], 0.4); ln([[x, ys[1]], [x + 11 * s, ys[1]]], 0.4); ln([[x, ys[2] - 18], [x + 3 * s, ys[2] - 18], [x + 3 * s, ys[2]], [x + 11 * s, ys[2]]], 0.4); };
  const lab = (s, x, y, al = 'left', z = 3) => p.txt(s, X(x), Y(y + 1), z, { w: 640, st: 'condensed', c: c.ink, a: al }); brk(679, 1, [172, 201, 230]); lab('LFO', 695, 172); wv(WV.zig, 704, 185); lab('MAN', 695, 201); lab('ENV', 695, 229); wv(WV.env, 705, 243);
  brk(1009, 1, [162, 201, 238]); ['1 OCT|DOWN', '2 OCT|DOWN', '2 OCT|DOWN'].forEach((s, i) => { s.split('|').forEach((q, j) => lab(q, 1021, 149 + i * 37.5 + j * 11.5, 'left', 2.6)); (i < 2 ? wv : wv)(i < 2 ? WV.sq : [[-10, 6], [-10, -6], [-4, -6], [-4, 6], [10, 6], [10, -6]], 1030, 174 + i * 37.5); });
  lab('ENV', 1544, 180, 'center'); wv(WV.env, 1544, 193); lab('GATE', 1544, 211, 'center'); wv(WV.gate, 1544, 224); brk(1654, -1, [172, 201, 229]); lab('GATE', 1638, 163, 'right'); lab('+', 1626, 172, 'center'); lab('TRIG', 1637, 181.5, 'right'); lab('GATE', 1638, 200.5, 'right'); lab('LFO', 1638, 229, 'right');
  ln([[601, 297], [601, 304], [662, 304], [662, 297]], 0.45); ln([[932, 297], [932, 304], [993.5, 304], [993.5, 297]], 0.45); ln([[202, 297], [202, 334]], 0.45);
  // lower row
  p.led(X(105.5), Y(338), '#ff4a35', true, 1.5, steady); p.cap(X(105.5), Y(370), 15.4, 7.6, '', { c: '#3a3b3a', edge: '#151515', t: 3 }); T('POWER', 105.5, 406.5); sl(202, 365, 20, 62); ['H', 'M', 'L'].forEach((s, i) => T(s, 183, 352 + i * 13.5, 3)); T('LFO RATE', 202, 406.5);
  T('TEMPO/GATE|LENGTH', 301.5, 306.5); knob(301.5, 365, 52, 30); rays(301.5, 365, 28, 7); T('5', 301.5, 325, 3); T('0', 281, 402, 3); T('10', 322, 402, 3); const tag = (s, x, y, w) => { p.box(X(x - w / 2), Y(y - 5.5), X(x + w / 2), Y(y + 5), { f: c.ink, r: 0.8 }); T(s, x, y + 0.5, 2.5, { c: c.bg, w: 750 }); }; tag('SWING', 301.5, 410, 30);
  const small = (x, y, lit, m) => p.cap(X(x), Y(y), 12.9, 5.3, '', { c: '#2d2e2e', edge: '#101010', t: 2.6, lc: '#ff3a2c', m, rest: lit ? 0.9 : 0 }); for (const y of [338, 392]) { p.box(X(366), Y(y - 12), X(566), Y(y + 12), { f: '#101010', r: 0.6 }); [392, 441.5, 490.5, 540].forEach((x) => small(x, y, y > 350 && x === 490.5, y > 350 && x === 490.5 ? beat(0, 4, 0.5) : undefined)); }
  [['HOLD/|REST', 392], ['RESET/|ACCENT', 441.5]].forEach(([s, x]) => s.split('|').forEach((q, i) => T(q, x, 355.5 + i * 9.5, 2.5))); T('ARP', 490.5, 355.5, 2.5); tag('SET END', 490.5, 365, 38); T('PATTERN', 540, 355.5, 2.5); tag('BANK', 540, 365, 27); tag('SHIFT', 392, 410, 30); T('PAGE', 441.5, 410, 2.5); T('PLAY/STOP', 490.5, 410, 2.5); T('REC', 540, 410, 2.5);
  T('LOCATION', 668, 321, 3.2); const xs = R(605, 731.5, 8); xs.forEach((x, i) => { p.led(X(x), Y(338), '#ffe23a', false, 1.45, (_, r) => chase(8, { div: 16 })(i, i ? 0 : 1)); T(String(i + 1), x, 354.5, 2.6); });
  p.box(X(619), Y(380), X(719), Y(403), { f: '#101010', r: 0.6 }); small(643.6, 391.5); small(693.6, 391.5); tag('KYBD', 643.6, 410, 27); tag('STEP', 693.6, 410, 27); p.poly([[X(598), Y(391.5)], [X(613), Y(383)], [X(613), Y(400)]], c.ink); p.poly([[X(739), Y(391.5)], [X(724), Y(383)], [X(724), Y(400)]], c.ink);
  p.box(X(773), Y(343), X(1168), Y(387), { f: '#101010', r: 0.6 }); R(797, 1144, 8).forEach((x, i) => { const on = ![4, 7].includes(i), [u, v] = at(x, 365); p.cap(X(x), Y(365), 12.9, 11.2, '', { c: '#2a2b2b', edge: '#101010', t: 3 }); p.lamps.add(quadGeo(7.4), p.at(u, v).multiply(p.lift(3.25)), rgb('#ff3526'), 2, chase(8, { prog: [0, 1, 2, 3, 5, 6] })(i, on ? 1 : 0), 1.9); T(String(i + 1), x, 396, 3); });
  T('FM SOURCE', 1293, 306.5); T('FM AMOUNT', 1423.5, 306.5); knob(1293, 365, 52, -48); knob(1423.5, 365, 52, 58); rays(1423.5, 365, 28, 7); T('5', 1423.5, 325, 3); T('0', 1403, 402, 3); T('10', 1444, 402, 3); { const [u, v] = at(1293, 365); for (const w of [-75, -45, -15, 15, 45, 75]) { const q = (w * Math.PI) / 180; ln([[1293 + Math.sin(q) * 28, 365 - Math.cos(q) * 28], [1293 + Math.sin(q) * 35, 365 - Math.cos(q) * 35]], 0.42); } void u; void v; }
  pul(1246, 353, 0.62); wv(WV.saw.map(([m, n]) => [m * 0.62, n * 0.7]), 1259, 332); lab('1 OCT ▾', 1274, 320.5, 'right', 2.4); wv(WV.sq.map(([m, n]) => [m * 0.6, n * 0.7]), 1281, 320.5); wv(WV.sq.map(([m, n]) => [m * 0.6, n * 0.7]), 1304, 320.5); lab('2 OCT ▾', 1314, 320.5, 'left', 2.4); pul(1326, 331, 0.55); lab('2 OCT ▾', 1336, 331, 'left', 2.4); lab('NOISE', 1333, 353, 'left', 2.5);
  // striped name
  { const [x, y] = at(1625, 339), [x1, y1] = at(1777, 391), S = y1 - y, W = x1 - x; g.save(); g.fillStyle = c.ink; const q = (l) => { g.beginPath(); l.forEach(([m, n], i) => g[i ? 'lineTo' : 'moveTo'](x + (m * W) / 300, y + (n * S) / 102)); g.closePath(); g.fill(); }; q([[0, 0], [34, 0], [51, 40], [68, 0], [103, 0], [103, 102], [76, 102], [76, 50], [52, 76], [27, 50], [27, 102], [0, 102]]); q([[128, 0], [180, 0], [192, 12], [192, 32], [164, 32], [164, 22], [143, 22], [143, 40], [182, 40], [193, 51], [193, 90], [181, 102], [127, 102], [116, 90], [116, 70], [143, 70], [143, 82], [165, 82], [165, 62], [127, 62], [116, 51], [116, 12]]); q([[210, 38], [250, 38], [250, 62], [210, 62]]); q([[254, 0], [300, 0], [300, 102], [273, 102], [273, 27], [254, 27]]); g.fillStyle = c.bg; for (let i = 1; i < 9; i++) { const h = S * (0.075 - i * 0.004); g.fillRect(x - 0.3, y + (i * S) / 9 - h / 2, W + 0.6, h); } g.restore(); } T('MK II', 1798, 386, 3.3);
};
const msSide = (c) => (p) => {
  const k = ms(p, plan(p, 8, 435, 297, 500, { bg: c.bg, ink: c.ink }), c), { X, Y, at, g, ln, T, knob, rays, slider, scale, sl, wv, O } = k, z = [618, 773, 646, 745];
  for (const [x, turn, s] of [[83, 62, 'VOLUME'], [249.5, -30, 'GLIDE']]) { T(s, x, 467.5); T('5', x, 479.5, 3); knob(x, 534, 66, turn); rays(x, 534, 35, 14); T('0', x - 29, 586, 3); T('10', x + 28, 586, 3); }
  logo(p, ...at(166, 481), 13.6, c.ink); p.word(...at(165.5, 505.5), 18.5, c.ink); T('LFO', 155, 592.5, 3.6); wv(WV.zig.map(([a, b]) => [a, b * 0.9]), 179, 592.5); [['VCO', 58], ['VCF', 112], ['MOD', 165.5]].forEach(([s, x]) => T(s, x, 608, 3.3)); scale([58, 112, 165.5], 1, 1, 661, 731.5, 2.8); slider(58, 675, O, z); slider(112, 717.5, O, z); slider(165.5, 675, O, z);
  ln([[249.5, 570], [249.5, 627]], 0.45); ln([[222, 627], [222, 614], [277, 614], [277, 627]], 0.45); [['OFF', 222], ['AUTO', 249.5], ['ON', 276.5]].forEach(([s, x]) => T(s, x, 636.5, 3)); sl(249.5, 655.5, 62, 20); T('GLIDE', 249.5, 677, 3.5); ['L', 'M', 'H'].forEach((s, i) => T(s, 236 + i * 13.5, 717.5, 3)); sl(249.5, 736, 62, 20); T('TRANSPOSE', 249.5, 758, 3.5);
  ln([[58, 774], [58, 787], [112, 787], [112, 774]], 0.45); ln([[84.5, 787], [84.5, 796]], 0.45); T('BENDER', 84.5, 806, 3.5); ln([[166, 852], [166, 795]], 0.45); p.poly([[X(162.5), Y(796)], [X(169.5), Y(796)], [X(166), Y(786)]], c.ink);
  const [x, y] = at(166.5, 871), B = rgb(c.bend), E = rgb(c.bend === '#222323' ? '#343535' : '#f4f4f2'); p.box(X(90.5), Y(853), X(242.5), Y(888.5), { f: '#0a0a0a', r: 0.8 }); R(-16, 16, 9).forEach((q) => p.solid.add(cham(4.3, 6.4, 3.6 - Math.abs(q) * 0.17, 0.3), p.at(x + q, y), B)); p.solid.add(cham(4.8, 6.6, 9.5, 1), p.at(x, y), E);
  ln([[98, 898.5], [235, 898.5]], 0.45); for (const s of [-1, 1]) p.poly([[X(166.5 + s * 67), Y(895)], [X(166.5 + s * 67), Y(902)], [X(166.5 + s * 76), Y(898.5)]], c.ink); T('BENDER', 166, 910.5, 3.6); void g;
};
const msRear = (ink) => (q) => { // seen from behind; the raised panel is 543 mm wide
  const u = (x) => ((x * 0.4445 - 15) * 100) / 539, c = ink, t = (s, x, v, z = 2.1) => q.txt(s, u(x), v, z, { ...B7, c }), jk = (x, r) => q.dot(u(x), 38, r, '#050506').ring(u(x), 38, r * 0.8, '#b4b8ba', r * 0.24), V = 54.5;
  q.box(u(114), 27, u(137), 45, { f: '#0a0a0b', r: 0.5 }); q.ring(u(125), 37, 1.7, '#77797b', 0.5); t('DC IN', 125, 49); [['OUTPUT', 176], ['PHONES', 222], ['EXT AUDIO|IN', 268], ['HOLD', 314]].forEach(([s, x]) => { jk(x, 5.4); s.split('|').forEach((a, i) => t(a, x, V + i * 7)); }); [['VCF CV|IN', 365.5], ['SYNC|IN', 405.5], ['CV', 445.5], ['GATE', 485.5], ['CV', 525.5], ['GATE', 565.5], ['VELOCITY|OUT', 605.5]].forEach(([s, x]) => { jk(x, 3.3); s.split('|').forEach((a, i) => t(a, x, V + i * 7)); }); t('IN', 465.5, V + 7); t('OUT', 545.5, V + 7);
  t('MIDI', 720, 25, 2.6); [['IN', 662], ['OUT', 720], ['THRU', 777]].forEach(([s, x]) => { din(q, u(x), 41, 8.2); t(s, x, V + 7); }); q.box(u(821), 27, u(847), 45, { f: '#0a0a0b', s: '#c9ccce', lw: 0.9, r: 0.6 }); t('USB', 834, V + 7); q.word(q.X(u(1010)), q.Y(40), 98, c, 0.15); [['GRIP', 1183], ['MOD', 1211]].forEach(([s, x]) => { jk(x, 3.3); t(s, x, V); }); for (const x of [151, 345, 425, 585.5, 625.5, 814, 854, 1167, 1227]) q.line([[u(x), 23], [u(x), 65]], c, 0.45);
};
/** housing: black foot, lower case around the keys and the raised panel, all with bevelled edges */
const msBody = (bg) => ({ solid }) => {
  const C = rgb(bg), F = 133.5, W = 569, I = ID, add = (pts, w, x, b = 2.4) => solid.add(extrudeProfile(pts.map(([z, y]) => [z - F, y]), w, x, b), I, C), Z = 267;
  solid.add(extrudeProfile([[F - 14, 0], [F - 5, 12.5], [-F + 5, 12.5], [-F + 14, 0]], W - 32, -(W - 32) / 2, 1), I, rgb('#161718'));
  add([[Z, 12], [Z, 25.5], [0, 25.5], [0, 12]], W - 8, -(W - 8) / 2); add([[Z, 12], [Z, H(Z)], [0, 54], [0, 12]], 91, -W / 2); add([[Z, 12], [Z, H(Z)], [0, 54], [0, 12]], 26.5, W / 2 - 26.5); add([[119, 12], [119, 46.5], [0, 53], [0, 12]], W - 60, -(W - 60) / 2);
  for (const x of [-W / 2 + 91.5, W / 2 - 26.9]) solid.add(extrudeProfile([[F - 7, 20], [F - 7, H(Z) - 3], [-F + 119, 46], [-F + 119, 20]], 0.9, x - 0.45, 0.1), I, rgb('#121212'));
  add([[121.5, 45.5], [121.5, U(121.5)], [0, 71], [0, 50]], 543.4, -271.7, 3.2);
};
const ID = { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] };
const mc = (bg, bend = '#222323', ink = '#f4f4f2') => { const c = { bg, bend, ink }; return { body: bg, sw: [bg, ink], a: c, opt: { solid: msBody(bg), rear: msRear(ink), faces: [{ deck: [H(122.5), 122.5, H(264.5), 264.5, 84.5, -239.95], draw: msSide(c) }] } }; };
CONTROLLERS['behringer-ms-1-mkii'] = {
  size: [569, 267, 26, 71], tall: 85, verified: true, make: msTop,
  opt: { keys: 32, start: 5, kd: 150, lip: 6, margin: [92, 27], keyColors: WK, trim: 0, ppm: 7, deck: [U(3.5), 3.5, U(118), 118, 537], rearWidth: 543 },
  colors: { Red: mc('#c23a3b'), Black: mc('#3b3d3e', '#cfd0cd'), Blue: mc('#456fd0', '#d5d6d3'), Grey: mc('#6d6e6c') },
};
{ const d = CONTROLLERS['behringer-ms-1-mkii'], c = d.colors.Red; d.draw = d.make(c.a); d.opt = { ...d.opt, ...c.opt, body: c.body }; }

// ---------------------------------------------------------------- BCR32; 0.321 mm per px
const BC = { bg: '#2d2e2f', ink: '#f1f2f2', dim: '#a9abac', red: '#ff4a3a' };
CONTROLLERS['behringer-bcr32'] = {
  size: [306, 239, 33, 38], tall: 56, verified: true,
  opt: { body: BC.bg, round: 5, foot: 4, ppm: 7, name: (q) => q.word(60, 8, 43, '#eceded', 0.11),
    rear: (q) => { // seen from behind
      const u = (x) => ((x * 0.239 - 2) * 100) / 302, c = '#e9eaea', t = (s, x, v, z = 2.2, o) => q.txt(s, u(x), v, z, { ...B7, c, ...o }), jk = (x, v, r) => q.dot(u(x), v, r, '#050506').ring(u(x), v, r * 0.8, '#b4b8ba', r * 0.22);
      q.word(q.X(u(127)), q.Y(54), 39, c); for (const x of [247, 311]) q.box(u(x - 18), 66, u(x + 18), 75, { f: '#050506', s: '#77797b', lw: 0.4, r: 1.5 }); t('ϟ', 247, 50, 3.6); t('⊖', 311, 50, 3.6); t('MIDI', 486, 10); [['IN', 398], ['A', 486], ['B', 574]].forEach(([s, x]) => { din(q, u(x), 44, 8); t(s, x, 80); });
      t('FOOTSW', 691, 10); jk(658, 56, 5); jk(738, 56, 5); t('1', 658, 80); t('2', 738, 80); t('SYNC', 815, 10); jk(802, 55, 3.2); jk(845, 55, 3.2); t('IN', 802, 75); q.box(u(830), 70, u(859), 80, { f: c, r: 0.8 }); t('OUT', 845, 75.5, 2.1, { c: '#1d1e1f', w: 750 }); q.box(u(1032), 5, u(1062), 15, { f: c, r: 0.8 }); t('OUT', 1047, 10.5, 2.1, { c: '#1d1e1f', w: 750 });
      R(897, 1194, 8).forEach((x, i) => { jk(x, 55, 3.2); t(i % 2 ? 'GATE' : 'CV', x, 75); if (!(i % 2)) t(String(i / 2 + 1), x + 21, 35); }); for (const x of [350.5, 621, 775, 871]) q.line([[u(x), 6], [u(x), 94]], c, 0.4);
    } },
  draw: (p) => {
    const P = plan(p, 166.6, 2.5, 947, 745, { bg: BC.bg, ink: BC.ink }), { X, Y, at, g, ln } = P, W = { w: 620, st: 'condensed' }, t = (s, x, y, z = 3.5, c = BC.ink, o) => p.txt(s, X(x), Y(y + 0.8), z, { ...W, c, ...o }), C = R(222.5, 850, 8);
    p.word(...at(254, 41.5), 40.5, BC.ink, 0.1); { const [a, b] = at(587, 30), h = 6.6, s = 7.9; g.strokeStyle = BC.ink; const L = [[[0, 0], [1, 0], [1, 0.47], [0.86, 0.5], [1, 0.53], [1, 1], [0, 1], [0, 0]], [[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 1], [0, 0], [1, 0], [1, 0.58], [0.45, 0.58], [1, 1]]]; L.forEach((l, i) => { const o = a + i * (s + 1.3) * 0.78; for (const [lw, c] of [[1.9, BC.ink], [1.35, BC.bg], [0.35, BC.ink]]) { g.strokeStyle = c; g.lineWidth = lw; p.round(l.map(([m, n]) => [o + 0.9 + m * s * 0.66, b + 0.5 + n * (h - 1)]), 1.2); } });
      g.strokeStyle = BC.ink; g.lineWidth = 1.75; const o = a + 21.5, D = [[[0, 0], [1, 0], [1, 1], [0, 1]], [[0.25, 0.5], [1, 0.5]]], E = [[[0, 0], [1, 0], [1, 0.5], [0, 0.5], [0, 1], [1, 1]]]; for (const [q, l] of [[0, D], [1, E]]) for (const r of l) p.round(r.map(([m, n]) => [o + 0.9 + q * 7.1 + m * 4.7, b + 0.85 + n * (h - 1.7)]), 1.1); }
    t('ZAQUENCER/CONTROLLER', 1024, 41, 3.5, BC.ink, { st: 'semi-condensed' });
    // buttons with lit lettering
    const soft = (c) => `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.62).toString(16).padStart(2, '0')).join('')}`; // only a faint glow around the lettering
    const btn = (s, x, y, w, c, m, rest = 0) => p.cap(X(x), Y(y), w, 7.9, s, { c: '#3d3e3f', ink: c, edge: '#101111', size: 3.6, t: 2.2, lc: soft(c), m, rest, o: W }), mark = (x, y, w) => { for (const s of [-1, 1]) p.box(X(x + s * w - 2), Y(y - 16), X(x + s * w + 2), Y(y + 16), { f: '#b3b5b6', r: 0.5 }); }, run = chase(16, { prog: [] });
    const c1 = ['#ff5347', '#ffbf6a', '#f4ff6e', '#ecff6e', '#7dff74', '#9dffa0', '#8effc4', '#8ff3ff']; [['PITCH VEL MUTE DELAY LEN CTRL_α CTRL_β WAVE', 152], ['CHORD SKIP START SEQ_LEN OFFSET DIV SHUFFLE DIR', 219]].forEach(([l, y], r) => l.split(' ').forEach((s, i) => { t(String(r * 8 + i + 1), C[i], y - 28, 3.4, BC.dim); btn(s.replace('_', ' '), C[i], y, 23.2, c1[i], (_, q) => run(r * 8 + i, 0)); })); mark(850, 152, 44.5); btn('ZQR / CTRL', 850, 84, 23.2, '#8ff3ff');
    [['IN', 959.5], ['A', 985.5], ['B', 1011.5], ['1', 1037], ['2', 1063], ['MODE', 1089]].forEach(([s, x], i) => { p.led(X(x), Y(84.5), BC.red, i < 3, 1.5, i < 3 ? beat(0, [4, 2, 1][i], 0.15) : undefined); if (i > 2) p.dot(X(x), Y(84.5), 1.5, '#4b4c4d'); t(s, x, 98, 2.7); }); t('m', 985.5, 68.5, 5, BC.dim, { w: 900 }); p.box(X(1082), Y(65), X(1096), Y(73), { s: BC.dim, lw: 0.45, r: 2 }); ln([[1086, 69], [1092, 69]], 0.5, BC.dim); ln([[1046, 65], [1053, 72]], 0.9, BC.dim); ln([[1046, 73.5], [1054, 73.5]], 0.45, BC.dim);
    const V = 980, Z = 1069; btn('T 1', V, 152, 15.9, '#b66bff'); btn('T 2', Z, 152, 15.9, '#e46bff'); btn('T 3', V, 219, 15.9, '#b66bff'); btn('T 4', Z, 219, 15.9, '#e46bff'); p.box(X(994), Y(179.5), X(1054), Y(192), { f: BC.dim, r: 0.6 }); t('DRUM NOTES', 1024, 185.5, 2.9, '#2d2e2f', { w: 700 });
    // display and its encoder
    { const [a, b] = at(926, 288), [c, d] = at(1033, 341); p.path(g, a, b, c - a, d - b, 0.8); g.fillStyle = '#0c0d0e'; g.fill(); p.scr(X(939), Y(300), X(1020), Y(328), { t: [''], bg: '#050607', frame: '#0c0d0e', back: 0 }); for (const e of [g, p.e]) { e.fillStyle = '#f2f6f8'; e.textBaseline = 'middle'; e.textAlign = 'left'; e.font = '700 2.6px "Menlo", "Consolas", monospace'; e.fillText('drums', ...at(943, 308)); e.fillText('006', ...at(998, 309)); e.font = '700 3.9px "Menlo", "Consolas", monospace'; e.fillText('RD-8', ...at(943, 321)); } }
    const knob = (x, y) => { p.ring(X(x), Y(y), 9.7, '#222324', 1.2); p.k(X(x), Y(y), { d: 18.6, h: 17.4, c: '#1f2021', shape: 'flare', ticks: 0, cap: '#4d4f51' }); }; knob(1069, 314); p.ring(X(1069), Y(274), 1.9, BC.dim, 0.35); p.dot(X(1069), Y(274), 0.95, BC.dim); ln([[1060, 274], [1078, 274]], 0.35, BC.dim); t('SELECT', 1069, 354, 3.3);
    ln([[1046, 354], [1030, 354], [1024, 360], [1024, 387]], 0.35, BC.dim); ln([[1011, 387], [1037, 387]], 0.35, BC.dim); const Rd = '#ff5347'; btn('EDIT', V, 387, 15.9, Rd); btn('EXIT', Z, 387, 15.9, Rd); t('GLOBAL', V, 414, 3.4); btn('STORE', V, 455, 15.9, Rd); btn('LD/LRN', Z, 455, 15.9, Rd); t('◂ PAGES/PRESETS ▸', 1024, 503.5, 3.5); btn('TAP DEL', V, 536, 15.9, Rd); btn('TAP WRT', Z, 536, 15.9, Rd); mark(V, 536, 33); mark(Z, 536, 33); t('NOTE RPT', Z, 561.5, 2.8); ln([[Z, 570], [Z, 596]], 0.35, BC.ink); btn('INST', V, 618, 15.9, Rd); mark(V, 618, 33); btn('MIX', Z, 618, 15.9, Rd);
    const icon = (x, f, m) => p.cap(X(x), Y(686), 15.9, 7.9, '', { c: '#3d3e3f', ink: Rd, edge: '#101111', t: 2.2, icon: f, lc: soft(Rd), m }); icon(V, (q) => { q.lineWidth = 0.6; q.beginPath(); q.arc(0, 0.1, 2, -0.5, 4.7); q.stroke(); q.beginPath(); q.moveTo(0, -3.1); q.lineTo(2.3, -2); q.lineTo(0, -0.7); q.fill(); }); icon(Z, (q) => { q.beginPath(); q.moveTo(-4.4, -1.8); q.lineTo(-1, 0); q.lineTo(-4.4, 1.8); q.fill(); q.lineWidth = 0.4; q.beginPath(); q.moveTo(-0.5, 2); q.lineTo(0.7, -2); q.stroke(); q.fillRect(1.4, -1.6, 3.2, 3.2); }, beat(0, 4, 0.2));
    // 32 encoders, each in a ring of fifteen lights
    const LB = 'BPM|CLOCK|CLOCK OUT|MIDI THRU|NOTES|SCALE|ROOT|TRANSPOSE|WAVE / TRIG|GAIN / TRIG CC|RATE / QUANT|OFFSET / Q–MIX|MODE T1|MODE T2|MODE T3|MODE T4|UAB T1|CH T1|UAB T2|CH T2|UAB T3|CH T3|UAB T4|CH T4|CTRL α T1|CTRL β T1|CTRL α T2|CTRL β T2|CTRL α T3|CTRL β T3|CTRL α T4|CTRL β T4'.split('|'), ON = [8, 5, 6, 8, 11, 4, 8, 10, 10, 8, 13, 5, 11, 4, 11, 9, 4, 4, 4, 7, 8, 4, 12, 4, 11, 4, 10, 4, 9, 3, 3, 10];
    LB.forEach((s, i) => { const x = C[i % 8], y = 314 + 119.8 * (i >> 3), [a, b] = at(x, y); if (i % 4 === 0) p.box(X(x - 7), Y(y - 57.5), X(x + 7), Y(y - 45), { f: BC.dim, r: 0.5 }); t(String(i + 1), x, y - 51.5, 3.4, i % 4 ? BC.dim : '#fafafa'); t(s, x, y + 46, 3.4); knob(x, y);
      for (let n = 0; n < 15; n++) { const w = ((-140 + n * 20) * Math.PI) / 180, px = a + Math.sin(w) * 11.2, py = b - Math.cos(w) * 11.2, on = n < ON[i]; g.save(); g.translate(px, py); g.rotate(w); g.fillStyle = on ? '#6d2620' : '#4a4b4c'; g.strokeStyle = '#171818'; g.lineWidth = 0.25; g.beginPath(); g.rect(-0.65, -1.15, 1.3, 2.3); g.fill(); g.stroke(); g.restore(); if (on) p.lamps.add(cham(1.2, 2.2, 0.25, 0.05), p.at(px, py, -w), rgb(BC.red), 0, steady(0, 1)); } });
  },
};
