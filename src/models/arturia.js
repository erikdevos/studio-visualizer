// Arturia's Step family, laid out from straight-on product photos. x and y are positions in those photos.
import { R, beat, chase, steady } from './kit.js';
import { plan } from './replicas.js';

export const ARTURIA = {};
const def = (id, size, opt, draw) => { ARTURIA[id] = { size, opt, draw, verified: true }; };
const WK = ['#f3f3f1', '#17181a'], L = { a: 'left' }, B = { w: 600, st: 'condensed' };

// ---- symbols for the buttons, in mm
const rec = (g) => { g.beginPath(); g.arc(0, 0, 1.7, 0, 7); g.fill(); };
const stop = (g) => g.fillRect(-1.5, -1.5, 3, 3);
const tri = (g, x) => { g.beginPath(); g.moveTo(x, -1.6); g.lineTo(x + 2.8, 0); g.lineTo(x, 1.6); g.fill(); };
const pause = (g) => { g.fillRect(-3.8, -1.6, 0.8, 3.2); g.fillRect(-2.3, -1.6, 0.8, 3.2); g.lineWidth = 0.45; g.beginPath(); g.moveTo(-0.9, 1.9); g.lineTo(0.5, -1.9); g.stroke(); tri(g, 1); };
const step = (g) => { g.fillRect(-2.2, -1.7, 1, 3.4); tri(g, -0.4); };

/** the parts all four share, on top of the photo coordinates */
export function kit(p, x0, y0, w, h, bg, ink, blue) {
  const P = plan(p, x0, y0, w, h, { bg, ink }), { X, Y, at, g } = P;
  const t = (s, x, y, size = 2.3, o = {}) => p.txt(s, X(x), Y(y), size * 1.12, { ...B, c: ink, ...o }), bl = (s, x, y, size = 2.1, o = {}) => t(s, x, y, size, { c: blue, ...o });
  const cap = (s, x, y, a, b, o) => p.cap(X(x), Y(y), a, b, s, { ...o, size: (o.size || 2.3) * 1.1, o: { st: 'condensed', ...o.o } });
  /** text in two colours around a middle */
  const duo = (a, b, x, y, size, c1, c2) => { size *= 1.12; g.font = `600 condensed ${size}px "Archivo Variable", sans-serif`; const wa = g.measureText(a).width, wb = g.measureText(b).width, [cx] = at(x, y), u = (m) => (m * 100) / p.w; p.txt(a, u(cx - (wa + wb) / 2), Y(y), size, { ...B, ...L, c: c1 }); p.txt(b, u(cx + (wa - wb) / 2), Y(y), size, { ...B, ...L, c: c2 }); };
  const space = (s, x, y, size, gap, font, c = ink) => { g.save(); g.font = `${font} ${size}px "Archivo Variable", sans-serif`; if ('letterSpacing' in g) g.letterSpacing = `${gap}px`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, ...at(x, y)); g.restore(); };
  /** product name in thick and thin parts, from the left, w mm wide */
  const name = (parts, x, y, size, w, c = ink) => { const f = (q) => `${q} semi-expanded ${size}px "Archivo Variable", sans-serif`, [cx, cy] = at(x, y); g.save(); const ws = parts.map(([a, q]) => { g.font = f(q); return g.measureText(a).width; }), k = w / ws.reduce((a, b) => a + b, 0); g.translate(cx, cy); g.scale(k, 1); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = c; let u = 0; parts.forEach(([a, q], i) => { g.font = f(q); g.fillText(a, u, 0); u += ws[i]; }); g.restore(); };
  const logo = (x, y, size, line, dy, c = ink) => { space('ARTURIA', x, y, size, size * 0.09, '650 expanded', c); space(line, x, y + dy, line[0] === '_' ? 2.7 : 1.95, line[0] === '_' ? 0.5 : 0.33, '500 semi-expanded', c); };
  /** labels around a selector: first angle, degrees per step */
  const dial = (x, y, list, a0, st, r, size, c = ink) => { const [cx, cy] = at(x, y); list.forEach((s, i) => { const a = ((a0 + i * st) * Math.PI) / 180, sx = Math.sin(a), sy = -Math.cos(a), e = r + 2.4; g.strokeStyle = c; g.lineWidth = 0.28; g.beginPath(); g.moveTo(cx + sx * r, cy + sy * r); g.lineTo(cx + sx * e, cy + sy * e); const d = Math.abs(sx) < 0.3 ? 0 : Math.sign(sx), ex = cx + sx * e + d * 0.9; if (d) g.lineTo(ex, cy + sy * e); g.stroke(); p.txt(s, ((ex + d * 0.6) * 100) / p.w, ((cy + sy * e + (d ? 0.15 : -1.5)) * 100) / p.l, size, { ...B, c, a: d < 0 ? 'right' : d ? 'left' : 'center' }); }); };
  const rays = (x, y, n, r, len, c = ink, lw = 0.3) => { const [cx, cy] = at(x, y); g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < n; i++) { const a = ((-140 + (280 * i) / (n - 1)) * Math.PI) / 180; g.moveTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r); g.lineTo(cx + Math.sin(a) * (r + len), cy - Math.cos(a) * (r + len)); } g.stroke(); };
  const shape = (pts, c) => p.poly(pts.map(([x, y]) => [X(x), Y(y)]), c);
  const strip = (x, a, b, wd, mod) => { p.box(X(x - wd / 2), Y(a), X(x + wd / 2), Y(b), { f: 'rgba(255,255,255,.35)', s: 'rgba(60,66,76,.22)', lw: 0.35, r: 1.6 }); const m = (a + b) / 2; if (mod) { t('↑', x, b - 14, 3.4); P.ln([[x - 6, b - 6], [x + 6, b - 6]], 0.35, ink); } else { t('↑', x, a + 11, 3.4); t('↓', x, b - 9, 3.4); P.ln([[x - 8, m], [x + 8, m]], 0.35, ink); } };
  return { ...P, t, bl, cap, duo, space, name, logo, dial, rays, shape, strip };
}
const keyLeds = (p, X, Y, xs, y, on, off) => xs.forEach((x, i) => (on(i) ? p.led(X(x), Y(y), on(i), false, 0.55, off(i)) : p.dot(X(x), Y(y), 0.6, '#3b3e43')));

// ---------------------------------------------------------------- KeyStep (2016)
const K1 = { ink: '#23272d', blue: '#3f7dc4', bg: '#e6e6e6' }, W1 = { c: '#fafafa', edge: '#33363b', size: 2.5 };
def('arturia-keystep', [485, 145, 12, 27], { body: K1.bg, keys: 32, start: 5, kd: 96, lip: 5, margin: [69.5, 14], keyColors: WK, ppm: 8, side: (q) => {
  const { t, bl, cap, ln, strip, X, Y } = kit(q, 21, 137, 118, 163, K1.bg, K1.ink, K1.blue);
  cap('Hold', 57.6, 150, 15, 8.4, W1); q.box(X(86), Y(139.5), X(116), Y(160.5), { f: '#4a7fb8' }); cap('Shift', 101, 150, 15, 8.4, { ...W1, c: '#17191c', ink: '#f2f2f2', edge: '#f4f4f4' }); bl('Chord', 57.6, 162.5);
  cap('Oct –', 57.6, 174, 15, 8.4, W1); cap('Oct +', 102, 174, 15, 8.4, W1); t('Reset', 80, 174, 2.1); ln([[71, 174], [74, 174]], 0.3); ln([[86, 174], [89, 174]], 0.3); bl('Transpose', 57.6, 186.5); bl('Kbd Play', 102, 186.5);
  strip(58, 194, 283, 28); strip(101.5, 194, 283, 28, 1); t('Pitch', 58, 290.5, 2.2); t('Mod', 101.5, 290.5, 2.2);
} }, (p) => {
  const { X, Y, t, bl, cap, ln, logo, dial, rays, shape, name } = kit(p, 21, 54, 823, 83, K1.bg, K1.ink, K1.blue);
  shape([[28.5, 61], [256, 61], [256, 115.5], [130, 115.5], [118, 128.5], [28.5, 128.5]], '#b9b4af');
  for (const [s, y] of [['Seq', 76.6], ['Arp', 96.2]]) { p.box(X(41.6), Y(y - 3.4), X(55.4), Y(y + 3.4), { f: '#2f3743' }); t(s, 48.5, y + 0.3, 2.3, { c: '#f2f2f2' }); ln([[55.4, y], [60, y]], 0.3); }
  p.slide(X(65), Y(86.9), { w: 5.6, h: 12, c: '#6d7177' });
  p.k([99.2, 161.4, 224.5].map(X), Y(87), 'encl:15.5'); dial(99.2, 87, ['1 / Up', '2 / Dwn', '3 / Inc', '4 / Exc', '5 / Rand', '6 / Order', '7 / Up x2', '8 / Dwn x2'], -66, 29, 8.4, 1.75); dial(161.4, 87, ['1/4', '1/8', '1/16', '1/32', '1/4T', '1/8T', '1/16T', '1/32T'], -62, 28.8, 8.4, 1.75); rays(224.5, 87, 35, 8.6, 2.2);
  t('Seq / Arp Mode', 99.2, 110, 2.3); t('Time Div', 161.4, 110, 2.3); t('Rate', 224.5, 110, 2.3);
  name([['KEY', 800], ['STEP', 450]], 31.7, 122.6, 5.2, 25.6); t('CONTROLLER & SEQUENCER', 75.5, 123.6, 1.25, { ...L, st: 'normal' });
  cap('Tap', 279.3, 86.4, 14.6, 14.6, { ...W1, m: beat(0, 4), lc: '#ffffff' }); cap('', 322.8, 86.4, 14.6, 14.6, { ...W1, c: '#f29a9a', icon: rec, rest: 0.45, lc: '#ff4a4a' }); cap('', 354.8, 86.4, 14.6, 14.6, { ...W1, icon: stop }); cap('', 387, 86.4, 14.6, 14.6, { ...W1, icon: pause, arrow: 1, m: beat(0, 4, 0.25), lc: '#6dff9a' });
  t('Rest / Tie', 279.3, 107.5, 2.3); bl('Append', 322.8, 107.5, 2.3); bl('Clear Last', 354.8, 107.5, 2.3); bl('Restart', 388.5, 107.5, 2.3);
  for (const [x, s] of [[143.5, 'Keyboard MIDI CH'], [472, 'Gate'], [578, 'Swing']]) { p.box(X(x - 0.8), Y(120.5), X(x + 0.8), Y(132.5), { f: K1.blue }); bl(s, x + 3.6, 122.8, 2.3, L); }
  [149, 168, 188, 209, 229, 250, 270, 291, 313, 334, 356, 376, 398, 418, 439, 459].forEach((x, i) => bl(String(i + 1), x, 130.3, 1.9)); '480 10%|500 25%|520 50%|542 75%|562 90%|585 Off|606 53%|626 55%|649 57%|668 60%|689 61%|710 64%|730 67%|751 70%|770 73%|799 75%'.split('|').forEach((s) => { const [x, l] = s.split(' '); bl(l, +x, 130.3, 1.9); });
  logo(762, 80, 8.6, 'YOUR EXPERIENCE • YOUR SOUND', 11.5);
});

// ---------------------------------------------------------------- KeyStep 37
const K2 = { ink: '#1d1f22', blue: '#6d8fe0', bg: '#eeeeee' }, W2 = { c: '#c2c9e8', edge: '#4c4f58', size: 2.5 };
def('arturia-keystep-37', [550, 147, 12, 28], { body: K2.bg, keys: 37, kd: 98, lip: 6, margin: [73, 17.8], keyColors: WK, ppm: 7.4, side: (q) => {
  const { t, bl, cap, strip, X, Y } = kit(q, 22, 214, 164, 221, K2.bg, K2.ink, K2.blue);
  cap('Hold', 73, 230, 15, 8.2, W2); q.box(X(110.5), Y(216.5), X(151.5), Y(243.5), { f: '#5e9be6' }); cap('Shift', 131, 230, 15, 8.2, { ...W2, c: '#111214', ink: '#aab4d8', edge: '#9ea6ba' }); bl('Chord On/Off', 73, 246.5);
  cap('Oct –', 74, 263, 15, 8.2, W2); cap('Oct +', 132.3, 263, 15, 8.2, W2); t('Reset', 103.5, 263, 2.2); bl('Transpose', 74, 279.5); bl('Kbd Play', 132.3, 279.5);
  strip(77.5, 288, 411, 40); strip(138, 288, 411, 40, 1); t('Pitch', 79, 421, 2.4); t('Mod', 138, 421, 2.4);
} }, (p) => {
  const { X, Y, t, bl, cap, duo, ln, logo, dial, rays, space, name, g, at } = kit(p, 22, 104, 1236, 110, K2.bg, K2.ink, K2.blue), y0 = 148.6;
  ln([[40, 116.6], [326, 115]], 0.35); g.beginPath(); g.moveTo(...at(42.7, 202.7)); g.lineTo(...at(138, 202.7)); g.bezierCurveTo(...at(152, 202.7), ...at(158, 183.4), ...at(176, 183.4)); g.lineTo(...at(326, 183.4)); g.strokeStyle = K2.ink; g.lineWidth = 0.35; g.stroke();
  for (const [s, y] of [['Seq', 138.3], ['Arp', 164.6]]) { p.box(X(50), Y(y - 4), X(68), Y(y + 4), { f: '#141518' }); t(s, 59, y + 0.4, 2.4, { c: '#f4f4f4' }); ln([[68, y], [75, y]], 0.3); }
  ln([[82, 166], [82, 177], [115, 177]], 0.3); p.box(X(77.5), Y(136), X(87), Y(162), { f: '#141518', r: 2 }).t(X(82), Y(151));
  p.k([121.6, 206.2, 291.9].map(X), Y(y0), 'encl:15.5'); dial(121.6, y0, ['1 / Up', '2 / Dwn', '3 / Inc', '4 / Exc', '5 / Rand', '6 / Walk', '7 / Pattern', '8 / Order'], -66, 29.5, 8.4, 1.95); dial(206.2, y0, ['1/4', '1/8', '1/16', '1/32', '1/4T', '1/8T', '1/16T', '1/32T'], -66, 29.5, 8.4, 1.95); rays(291.9, y0, 35, 8.6, 2.4); t('Mode', 127, 177, 2.4); t('Div', 209, 177, 2.4); t('Rate', 294, 177, 2.4);
  name([['KEY', 800], ['STEP', 450]], 42.7, 190.4, 5, 22); p.box(X(94), Y(185), X(110.5), Y(195.8), { f: '#141518' }); space('37', 102.3, 190.8, 4.8, 0, '750 normal', '#f4f4f4'); t('CONTROLLER & SEQUENCER', 43, 198.9, 1.75, { ...L, w: 650, st: 'normal' });
  cap('Tap', 365.9, y0, 15, 15, { ...W2, m: beat(0, 4) }); cap('', 423.8, y0, 15, 15, { ...W2, icon: rec }); cap('', 466.9, y0, 15, 15, { ...W2, icon: stop }); cap('', 510.5, y0, 15, 15, { ...W2, icon: pause, arrow: 1, m: beat(0, 4, 0.3), lc: '#6dff9a' }); t('Rest / Tie', 365.9, 175, 2.4); bl('Append', 423.8, 175, 2.4); bl('Clear Last', 466.9, 175, 2.4); bl('Restart', 512, 175, 2.4);
  // chord section
  const O = '#ef6a35', wt = '#ececec'; p.box(X(545), Y(115), X(971), Y(181.5), { f: '#0b0b0d', r: 1 }).box(X(630), Y(134.4), X(672.4), Y(163), { f: '#e0632c' }); cap('Chord', 651.2, y0, 14.6, 8, { c: '#15161b', ink: '#8d97bd', edge: '#aeb6d2', size: 2.5 }); t('CC Bank', 651.2, 175, 2.4, { c: wt });
  [['1 / ', 'Type'], ['2 / ', 'Notes'], ['3 / ', 'Vel › Notes'], ['4 / ', 'Strum']].forEach(([a, b], i) => { const x = 716.8 + i * 73; rays(x, y0, 33, 8.2, 2.4, '#a9acb0', 0.35); p.k(X(x), Y(y0), 'encl:13.5'); duo(a, b, x, 175, 2.4, wt, O); });
  // lights above the keys
  for (const [x, s] of [[181, 'Keyboard MIDI CH'], [629, 'Gate'], [768, 'Swing'], [1018.6, 'Sequence'], [1072, 'Scale']]) { ln([[x, 188], [x, 209.5]], 0.35, K2.blue); bl(s, x + 2.6, 192.5, 2.4, L); }
  const K = '195.9 1|222.6 2|251.7 3|280.5 4|307.6 5|337.4 6|363.7 7|391.1 8|418.9 9|446.2 10|473.6 11|499.6 12|530.2 13|557.2 14|586.3 15|615.5 16|642.2 10%|672.7 25%|698.7 50%|726.4 75%|753.4 90%|781.2 Off|808.9 52%|834.9 54%|865.1 57%|892.1 60%|920.5 63%|949 67%|975.6 71%|1005.5 75%|1031.1 Mono|1058.1 Overdub|1084.8 Chrom|1111.8 Major|1138.5 Minor|1163.7 Blues|1201 User'.split('|').map((s) => s.split(' ')), run = [0, 12, 7, 12, 3, 15, 7, 19]; // the notes of a sequence light up in turn
  K.forEach(([x, l]) => bl(l, +x, 208, 1.85)); keyLeds(p, X, Y, K.map(([x]) => +x), 200.9, (i) => (run.includes(i) ? '#ff7a4a' : ''), (i) => (_, r) => chase(8, { div: 2 })(run.indexOf(i), r)); t('◂', 174, 200.5, 3); t('▸', 1230, 200.5, 3);
  logo(1157.7, 139.7, 9.8, '_The sound explorers', 19.6);
});

// ---------------------------------------------------------------- KeyStep Pro
const K3 = { ink: '#1b1e22', blue: '#4d86c8', bg: '#e4e4e8' }, W3 = { c: '#b7c1cf', edge: '#2c3036', size: 2.4 }, WH = '#ffffff', GR = '#4dffb0';
def('arturia-keystep-pro', [589, 208, 12, 30], { body: K3.bg, keys: 37, kd: 99, lip: 8, margin: [109.6, 17], keyColors: WK, ppm: 7, side: (q) => {
  const { t, bl, cap, ln, strip, X, Y } = kit(q, 47, 273, 220, 199, K3.bg, K3.ink, K3.blue);
  cap('←', 112, 282, 14, 5.6, { ...W3, size: 3 }); cap('→', 156.3, 282, 14, 5.6, { ...W3, size: 3 }); t('Reset', 135, 293, 2.2); ln([[113, 288.5], [113, 293], [125, 293]], 0.3); ln([[145, 293], [157, 293], [157, 288.5]], 0.3);
  strip(112.5, 299, 413, 35); strip(156.5, 299, 413, 35, 1); R(304, 408, 9).forEach((y, i) => { q.led(X(86), Y(y), '#ff8a2a', i === 4, 0.8, steady); if (i !== 4) q.dot(X(86), Y(y), 0.8, '#17181a'); q.led(X(183), Y(y), '#ff9a2a', true, 0.8, steady); });
  [['Hold', 'Clear'], ['Trans', 'Clear'], ['Tie/ Rest', 'Chord'], ['Overdub', '']].forEach(([a, b], i) => { cap(a, 217, 302 + i * 35, 13.6, 5.8, W3); bl(b, 217, 314 + i * 35); });
} }, (p) => {
  const { X, Y, t, bl, cap, duo, ln, logo, shape, name, at } = kit(p, 47, 54, 1182, 219, K3.bg, K3.ink, K3.blue), wt = '#d5d8dc';
  // connector names along the rear edge
  const row = (list, a, b, name) => { list.forEach(([s, x]) => t(s, x, 60.8, 2.05)); if (name) { ln([[a, 64.6], [b, 64.6]], 0.3); t(name, (a + b) / 2, 69, 2.05); } };
  row([['Sustain', 237.3]]); row([['Output', 285.7], ['Level', 328]], 273.3, 337.7, 'METRONOME'); row([['Out 2', 375], ['Out 1', 421], ['In', 467.7]], 357, 486, 'MIDI'); row([['Reset Out', 521], ['Out', 554.4], ['In', 587.7]], 508.4, 600.7, 'CLOCK'); row(R(625.4, 809, 8).map((x, i) => [String(8 - i), x]), 617.7, 815.7, 'DRUM GATES'); [4, 3, 2, 1].forEach((n, i) => { const x = 846 + i * 89.4; row([['Gate', x], ['Velo / Mod', x + 26.2], ['Pitch', x + 52.3]], x - 7, x + 59.6, `VOICE ${n}`); });
  p.ring(X(121), Y(63), 1.3, K3.ink, 0.35); ln([[121, 58.5], [121, 63]], 0.35); ln([[190, 62.5], [200.5, 62.5]], 0.35); p.dot(X(190.5), Y(62.5), 0.7, K3.ink); ln([[193, 62.5], [195, 59.8], [198, 59.8]], 0.3); ln([[194.5, 62.5], [196.5, 65.2], [198.5, 65.2]], 0.3); p.dot(X(198), Y(59.8), 0.45, K3.ink).box(X(197.8), Y(64.4), X(199.4), Y(66), { f: K3.ink }); shape([[200, 61], [200, 64], [202.6, 62.5]], K3.ink);
  // black display section with the four tracks
  p.box(X(69.3), Y(150), X(359.5), Y(235), { f: '#e9e9ec', s: '#b9bcc2', lw: 0.3, r: 1.2 }); shape([[69.3, 76.5], [71, 75], [183, 75], [190, 77], [211, 88.5], [218, 90], [650, 90], [651.7, 91.5], [651.7, 152.3], [69.3, 152.3]], '#0a0b0e');
  const TC = ['#3f9d67', '#e6572f', '#dcb031', '#d32c30'], TX = [360, 433, 506, 579]; TX.forEach((x, i) => { for (const [a, b] of [[90, 99.6], [152.3, 235]]) p.box(X(x), Y(a), X(x + 72.6), Y(b), { f: TC[i] }); ln([[x, 90], [x, 235]], 0.5, '#0d0e10'); }); ln([[262.3, 152], [262.3, 235]], 0.5, '#0d0e10');
  name([['KEY', 800], ['STEP ', 380], ['PRO', 800]], 77.7, 86.4, 6, 47.6, '#c3c7cb'); t('Controller & Sequencer', 77.7, 94.6, 2.5, { ...L, c: '#c3c7cb', st: 'normal' });
  p.k([115.7, 213, 341].map(X), Y(121.7), 'enc:16'); cap('Tap|Tempo', 165.3, 122, 15, 15, { ...W3, size: 2.5, m: beat(0, 4) }); duo('Tempo / ', 'Fine', 116.7, 146.6, 2.6, wt, K3.blue); bl('Metronome', 164.7, 146.6, 2.6); duo('Swing / ', 'Offset', 213, 146.6, 2.6, wt, K3.blue);
  p.scr(X(269), Y(109.6), X(313.5), Y(133.6), { t: ['Project 1', '120.00 BPM'], c: '#8fc4ff', bg: '#05070d', size: 3.1, frame: '#05060a' });
  TX.forEach((x) => p.seg7(X(x + 25), Y(115), '01', 3.4, 6.8, 6.6, '#d9d2ff'));
  // transport
  cap('Shift', 102.4, 191, 14.4, 14.4, { c: '#0e0f12', ink: '#79aef0', edge: '#8d949f', size: 2.6 }); cap('', 144.4, 191, 14.4, 14.4, { ...W3, c: '#f0a3a9', icon: rec, rest: 0.3, lc: '#ff5a5a' }); cap('', 186.4, 191, 14.4, 14.4, { ...W3, icon: stop }); cap('', 228, 191, 14.4, 14.4, { ...W3, c: '#a5e8cb', icon: step, arrow: 1, lc: GR, m: beat(0, 4, 0.35), rest: 0.4 }); bl('Quantize', 144, 213, 2.3); bl('Restart', 229, 213, 2.3);
  [['Project', 295.3, 163], ['Exit', 327.7, 163], ['Copy', 295.3, 184.7], ['Paste', 327.7, 184.7], ['Save', 295.3, 200.3], ['Erase', 327.7, 200.3]].forEach(([s, x, y]) => cap(s, x, y, 13, 5.6, W3)); cap('Control', 311.6, 223.7, 29.4, 5.6, W3); bl('Utility', 295.3, 173.8, 2.1); bl('Undo', 327.7, 173.8, 2.1); bl('Reload', 295.3, 211, 2.1);
  TX.forEach((x, i) => { const a = x + 20.3, b = x + 52.7, lit = { c: '#eef2ff', rest: 0.5, lc: WH }; cap('←', a, 163, 13, 5.6, { ...W3, size: 3 }); cap('→', b, 163, 13, 5.6, { ...W3, size: 3 }); cap('Seq', a, 178.3, 13, 5.6, { ...W3, ...(i > 1 ? lit : {}) }); cap(i ? 'Arp' : 'Drum', b, 178.3, 13, 5.6, { ...W3, ...(i < 2 ? lit : {}) }); p.bar(X(a), Y(197.3), 3.7, 2, '#fff1dc', beat([0, 2, 3, 1][i], [4, 4, 8, 2][i]), 0, '#3a2c2a'); t('Note', a, 205.5, 2.1); cap('Mute', b, 200.3, 13, 5.6, W3); cap(`Track ${i + 1}`, x + 36.7, 223.7, 29.4, 5.6, { ...W3, ...(i ? {} : { c: '#a5ecc6', rest: 0.5, lc: GR }) }); });
  // pattern section
  [['Scene', 100.7], ['Chain', 122], ['Pattern', 143.3]].forEach(([s, y], i) => cap(s, 682, y, 14.4, 5.6, { ...W3, ...(i > 1 ? { c: '#eef2ff', rest: 0.5 } : {}) })); cap('Step Edit', 673.4, 191.3, 13, 5.6, W3);
  ['Pitch', 'Gate', 'Velocity', 'Time Shift', 'Randomness'].forEach((s, i) => { const x = 738.7 + i * 64.6, [cx, cy] = at(x, 121.7); p.k(X(x), Y(121.7), 'enc:16.6'); for (let k = 0; k < 15; k++) { const a = ((-135 + k * 19.3) * Math.PI) / 180, u = ((cx + Math.sin(a) * 12) * 100) / p.w, v = ((cy - Math.cos(a) * 12) * 100) / p.l; if (i && (k === 9 || k === 10)) p.led(u, v, '#ff6a2a', true, 0.85, steady); else p.dot(u, v, 0.85, '#17181b'); } t(s, x, 151, 2.7); });
  logo(1141, 91, 8.4, 'YOUR EXPERIENCE • YOUR SOUND', 10.8); cap('Lst Step', 1061.7, 122.7, 13, 5.8, W3); [16, 32, 48, 64].forEach((n, i) => cap(String(n), 1095.3 + i * 30.6, 122.7, 13, 5.8, { ...W3, ...(i ? {} : { c: '#eef2ff', rest: 0.5 }) })); bl('Follow', 1061.7, 135.2, 2.1); bl('Extend', 1141.3, 135.2, 2.1); ln([[1082, 135], [1130, 135]], 0.3, K3.blue); ln([[1152.5, 135], [1200.6, 135]], 0.3, K3.blue);
  const run = chase(16, { prog: [0, 3, 4, 6, 8, 10, 11, 14], base: 0.06 }), SN = 'Clr Ptn|Clr Steps|‹ Nudge|Nudge ›|Invert|Semi Down|Semi Up|Oct Down|Oct Up|Qnt 50%|Qnt 100%|Rand Order|Rand Notes|Rand Oct|Global BPM|Wait Load'.split('|');
  SN.forEach((s, i) => { const x = 706.4 + i * 32.22; cap(String(i + 1), x, 191.7, 11, 13.6, { c: '#a9dcc6', edge: '#4f9d80', size: 2.9, lc: GR, m: () => run(i, 0.3), icon: i % 4 ? 0 : (q) => q.fillRect(-3.4, 3.6, 6.8, 0.45) }); bl(s, x, 213, 1.95); }); for (const x of [822.5, 951.4, 1080.3]) ln([[x, 178], [x, 206]], 0.35);
  // octave lights, metronome speaker and the light strip above the keys
  ['-2', '-1', '0', '+1', '+2'].forEach((s, i) => { const x = 100.5 + i * 17; t(s, x, 246.3, 2.1); p.bar(X(x), Y(253), 3.7, 2, WH, i === 2 && steady, 1, '#3b3c40'); }); t('Octave', 135.4, 263, 2.3); for (const x of [206, 213.4, 220.9, 228.3]) for (const y of R(250, 264.5, 7)) p.dot(X(x), Y(y), 0.5, '#17181a');
  for (const [x, s] of [[268, 'Seq Pattern'], [345, 'Seq / Drum Mode'], [394, 'Arp Pattern'], [563.5, 'Arp Octave'], [690.5, 'Time Division'], [814, 'Scale'], [1061, 'CV Routing']]) { ln([[x, 248], [x, 270]], 0.35, K3.blue); bl(s, x + 2.4, 251.4, 2.55, L); }
  const K = '280 Fwd|304.5 Rand|330 Walk|355 Mono|379 Poly|406 Up|430 Down|454 Exclu|478 Inclu|503 Rand|527 Order|550 Poly|577 -1|601 0|627 +1|652.5 +2|677 +3|703.5 1/4|727 1/8|751 1/16|775.5 1/32|800 Triplet|824 Chrom|847 Major|874 Minor|898 Dorian|924 Mixo|949.5 H_Min|973.5 Blues|1000 Root|1023 User_1|1047 User_2|1071.5 1|1096 2|1120 3|1143 4|1177 '.split('|').map((s) => s.split(' ')), seq = [0, 7, 12, 3, 15, 10, 19, 12];
  K.forEach(([x, l]) => bl(l.replace('_', ' '), +x, 266, 1.9)); keyLeds(p, X, Y, K.map(([x]) => +x), 258.7, (i) => (seq.includes(i) || i < 23 ? '#5dffc0' : ''), (i) => (_, r) => (seq.includes(i) ? chase(8, { div: 2, prog: 1 })(seq.indexOf(i), 0.5) : steady(0, 0.5))); t('◂', 260, 259, 3.2); t('▸', 1203, 259, 3.2);
});

// ---------------------------------------------------------------- BeatStep Pro
def('arturia-beatstep-pro', [415, 163, 16, 24], { body: '#e6e8ec', ppm: 8 }, (p) => {
  const ink = '#2b313a', { X, Y, t, cap, ln, logo, shape } = kit(p, 23, 22, 1234, 484, '#e6e8ec', ink, '#9a9da2'), W = { c: '#c6d2da', edge: '#3a4149', size: 2.8, o: { w: 600 } }, wt = '#f0f2f4', lit = { c: '#f4f8ff', rest: 0.55, lc: '#ffffff' };
  const mini = (x, y, c, on, m) => p.bar(X(x), Y(y), 3.8, 2, c, m || (on ? steady : 0), on ? 1 : 0);
  logo(128, 46, 8.6, 'YOUR EXPERIENCE • YOUR SOUND', 17, '#3c4552'); cap('SYNC', 72.3, 95.3, 14.4, 5.4, W); ['INT', 'USB', 'MIDI', 'CLK'].forEach((s, i) => { const x = 117.3 + i * 21.8; mini(x, 89.5, wt, !i); t(s, x, 99.3, 2.1); });
  // tempo
  p.box(X(50), Y(119), X(282.4), Y(199.3), { f: '#08090b', r: 1.2 }).seg7(X(70), Y(150.5), '120', 4.6, 7.2, 7, '#ff3a26', '#08090b').k(X(166.4), Y(160), 'enc:16'); cap('', 237.2, 160, 14.4, 14.4, { ...W, m: beat(0, 4), lc: '#ffffff' }); ['TEMPO / VALUE', 'RATE / FINE', 'TAP / METRO'].forEach((s, i) => t(s, [98.8, 167.3, 239][i], 190.5, 2.4, { c: wt }));
  ln([[73, 244.7], [259, 244.7]], 0.35); p.k([73, 165.7, 259].map(X), Y(246), 'enc:16'); for (const x of [119.5, 213]) { cap('', x, 245.4, 7.2, 7.2, { ...W, t: 1.8, round: 1 }); t('CURRENT', x, 217.6, 2.2); t('TRACK', x, 226, 2.2); } ['SWING', 'RANDOMNESS', 'PROBABILITY'].forEach((s, i) => t(s, [73, 166.2, 259.7][i], 275, 2.4));
  // roller, links, transport
  p.box(X(46), Y(287), X(286), Y(340), { f: '#b1b7b6', r: 3 }).box(X(50.7), Y(291.6), X(281.8), Y(326.6), { f: '#f1f2f4', s: '#8b9192', lw: 0.3, r: 1.2 }); for (const x of [110.6, 167, 223.4]) ln([[x, 293], [x, 325]], 0.3, '#a5a99f'); ['1/4', '1/8', '1/16', '1/32'].forEach((s, i) => t(s, 81.4 + i * 57, 309.4, 3.2, { c: '#a9aba3' })); t('SLOWER', 54, 333.4, 2.2, L); t('ROLLER / LOOPER', 166.5, 333.4, 2.2); t('FASTER', 280, 333.4, 2.2, { a: 'right' });
  p.box(X(46), Y(351), X(286), Y(404), { f: '#b1b7b6', r: 3 }); [['TRNS LNK', 73, 364], ['PRST LNK', 73, 390.7], ['«', 135.5, 390.7], ['»', 197.7, 390.7], ['CHAN', 260, 364.4], ['LST STEP', 260, 390.7]].forEach(([s, x, y]) => cap(s, x, y, 14.6, 5.4, { ...W, size: s.length < 2 ? 4 : 2.6 })); ['16', '32', '48', '64'].forEach((s, i) => { const x = 134.2 + i * 21.7; mini(x, 358.4, ['#ffe2de', '#e0414a'][i] || wt, i < 2); t(s, x, 368, 2.1); });
  cap('SHIFT', 73.2, 449.2, 14.4, 14.4, { c: '#0b0c0e', ink: '#f2f2f2', edge: '#8d99a3', size: 3 }); cap('', 135.6, 449.2, 14.4, 14.4, { ...W, icon: rec }); cap('', 198.4, 449.2, 14.4, 14.4, { ...W, icon: stop }); cap('', 260, 449.2, 14.4, 14.4, { ...W, icon: pause, arrow: 1, m: beat(0, 4, 0.35), lc: '#7dffb8' });
  // project and the three sequencers
  [['#b3b9b8', 24, 157], ['#54cd8a', 157, 264], ['#d3b647', 264, 371.4], ['#8460b2', 371.4, 502.5]].forEach(([c, a, b], i) => { const o = i ? 50 + (i - 1) * 107.2 : 0, y = (v) => (i ? v + (i - 1) * 107.2 : v), pc = i === 3 || i === 1 ? wt : ink; p.box(X(299.5), Y(a), X(460), Y(b), { f: c }).box(X(306), Y(i ? y(164) : 57), X(395), Y(i ? y(200.3) : 93.6), { f: '#0a0a0c', s: 'rgba(255,255,255,.3)', lw: 0.3, r: 0.8 }).seg7(X(334), Y(i ? y(173) : 66), '01', 4, 6.4, 8.6, '#c9c4ec');
    if (!i) { ['CC', 'MCU/HUI'].forEach((s, k) => { mini(419, 74.4 + k * 15.5, '#e0414a', !k); t(s, 429, 74.4 + k * 15.5, 2.1, L); }); cap('PROJECT', 350.3, 115, 29, 5.4, W); cap('CONTROL MODE', 350.3, 142, 29, 5.4, W); cap('KNOBS', 433, 115, 12.6, 5.4, W); cap('SAVE', 433, 142, 12.6, 5.4, W); return; }
    [i === 3 ? 'SHIFT' : 'PITCH', 'VELO', 'GATE'].forEach((s, k) => { mini(419, y(166.6 + k * 15.3), wt, !k, k === 2 ? beat([0, 2, 1][i - 1], [4, 4, 2][i - 1]) : 0); t(s, 429, y(166.6 + k * 15.3), 2.1, { ...L, c: pc }); });
    cap('‹', 325.8, y(222), 12.8, 5.4, { ...W, size: 4 }); cap('›', 375.2, y(222), 12.8, 5.4, { ...W, size: 4 }); cap('KNOBS', 433, y(222), 12.6, 5.4, W); cap('MUTE', 433, y(248.6), 12.6, 5.4, W); cap(['SEQUENCER 1', 'SEQUENCER 2', 'DRUM'][i - 1], 350.3, y(248.6), 29, 5.4, { ...W, ...(i === 1 ? lit : {}) }); });
  // sixteen encoders
  p.box(X(477), Y(54.4), X(1230), Y(207), { f: '#a8aeac', r: 0.8 }); [['Set 1', 664.4, 54.4, 1], ['Set 2', 1046.4, 54.4, 1], ['Set 3', 663.4, 207, -1], ['Set 4', 1046, 207, -1]].forEach(([s, x, y, d]) => { shape([[x - 24, y - d], [x + 24, y - d], [x + 15, y + 10 * d], [x - 15, y + 10 * d]], '#e6e8ec'); t(s, x, y + 3.8 * d, 2.7); });
  ln([[514.5, 130.6], [1194, 130.6]], 0.9, '#eceef1'); ln([[853, 89], [853, 175.5]], 0.9, '#eceef1'); const KX = R(515, 1191.5, 8); [89.5, 171.7].forEach((y, r) => { p.k(KX.map(X), Y(y), 'enc:15.8'); KX.forEach((x, i) => t(String(i + 1 + r * 8), x - 24.5, y + 17.5, 2.7)); });
  // steps and pads
  const run = chase(16, { prog: [0, 3, 6, 8, 10, 14], base: 0.08 }); R(495, 1213.2, 16).forEach((x, i) => cap(String(i + 1), x, 238, 10.6, 13.6, { c: '#a6e2c4', edge: '#3f9d72', size: 3, lc: '#3dff9c', m: () => run(i, 0.3), icon: i % 4 ? 0 : (g) => g.fillRect(-3.8, 4, 7.6, 0.6) })); t('Clear Ptn', 477, 267, 2.4, { ...L, c: '#a9acb0' });
  const top = ['C#', 'D#', '', 'F#', 'G#', 'A#', 'OCT -', 'OCT +'], hit = { 9: beat(0, 4), 13: beat(4, 8), 0: beat(6, 16), 11: beat(2, 4), 4: beat(3, 8), 15: beat(10, 16) };
  [['Chromatic|Major|Minor|Dorian|Mixolydian|Harm Minor|Blues|User', top, 330], ['Forward|Reverse|Alternate|Triplet|1/4|1/8|1/16|1/32', 'CDEFGABC'.split(''), 437]].forEach(([m, n, y], r) => KX.forEach((x, i) => { const k = r * 8 + i; cap('', x, y, 24, 24, { c: '#d6dfe8', edge: '#6b7680', t: 2.4, lc: '#eaf4ff', m: hit[k], rest: hit[k] ? 0.45 : 0 }); t(n[i], x - 34, y + 44, 2.6, L); t(m.split('|')[i], x + 35, y + 44, 2.5, { a: 'right', c: '#a3a6ab' }); }));
});
