// Behringer Micro series: JT-4000M, JT-4000 and UB-1. Black rounded case with a low touch keyboard, a curved step and a flat panel.
// Laid out from Behringer's own straight-on product photos; x and y are positions in those photos.
import { beat, chase, lfo, steady } from './kit.js';
import { plan } from './replicas.js';

export const MICROS = {};
const CASE = '#2b2d2f', RIM = '#141516', WHITE = '#e8eaea', ORANGE = '#f0932b', RED = '#ff4338', DECK = 33.4, STEP = 13.7;
const N = { w: 700, st: 'normal' };
/** square lettering of the product names, in a box of 1 x 1 */
const GL = { J: [[[1, 0], [1, 1], [0, 1]]], T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]], '-': [[[0, 0.55], [1, 0.55]]], 4: [[[0.76, 1], [0.76, 0], [0.55, 0], [0, 0.7], [1, 0.7]]], 0: [[[0.5, 0], [1, 0], [1, 1], [0, 1], [0, 0], [0.5, 0]]], M: [[[0, 1], [0, 0], [1, 0], [1, 1]], [[0.5, 0], [0.5, 1]]], m: [[[0, 1], [0.16, 0], [0.5, 0.75], [0.84, 0], [1, 1]]], i: [[[0, 0], [0, 1]]], c: [[[1, 0], [0, 0], [0, 1], [1, 1]]], r: [[[0, 1], [0, 0], [1, 0], [1, 0.62], [0.3, 0.62]], [[0.6, 0.62], [1, 1]]], o: [[[0.5, 0], [1, 0], [1, 1], [0, 1], [0, 0], [0.5, 0]]] };
const WD = { '-': 0.55, i: 0, 4: 1.1, M: 1.15, m: 1.25, J: 0.75 };
/** x left, y top, W wide, H high, all in mm */
const glyphs = (p, s, x, y, W, H, lw, c, gap = 1.9) => {
  const g = p.g, L = [...s], k = (W - lw - gap * lw * (L.length - 1)) / L.reduce((a, q) => a + (WD[q] ?? 1), 0); let o = x + lw / 2;
  g.save(); g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; for (const q of L) { const w = (WD[q] ?? 1) * k; for (const l of GL[q]) p.round(l.map(([a, b]) => [o + a * w, y + lw / 2 + b * (H - lw)]), H * 0.2); o += w + gap * lw; } g.restore();
};

/** sixteen touch keys; positions in px of the JT-4000M photo, 7.754 px per mm */
const keys = (q) => {
  const g = q.g, S = 7.754, x = (a) => (a - 151.5) / S, y = (b) => (b - 463) / S;
  const B = [352.5, 466, 624, 737, 849.5, 1008.5], K = [[174, 243], [270, 339, 270, 305], [366, 435, 399, 418], [462, 531, 512, 531], [558, 627, 558, 577], [654, 723, 671, 690], [750, 819, 784, 803], [846, 915, 896, 915], [942, 1011, 942, 961], [1038, 1108, 1055, 1108]];
  const path = ([a, b, l = a, r = b], i, e = 0) => { // e: that much larger all round
    const E = e * S, t = y(477 - E), m = 602 - E, f = y(693 + E), X = (v) => x(v), c = (i === 0 ? 2.6 : 0.5) + e, d = (i === 9 ? 2.6 : 0.5) + e, u = Math.min(20, b - r), w = Math.min(20, l - a); a -= E; b += E; l -= E; r += E; g.beginPath(); g.moveTo(X(l) + 0.4, t); g.lineTo(X(r) - 0.4, t); g.arcTo(X(r), t, X(r), t + 1, 0.4);
    if (u > 1) { g.lineTo(X(r), y(m - 22)); g.quadraticCurveTo(X(r), y(m), X(r + u), y(m)); g.lineTo(X(b) - 0.5, y(m)); g.arcTo(X(b), y(m), X(b), y(m + 9), 0.5); } g.lineTo(X(b), f - d); g.arcTo(X(b), f, X(b) - d, f, d); g.lineTo(X(a) + c, f); g.arcTo(X(a), f, X(a), f - c, c);
    if (w > 1) { g.lineTo(X(a), y(m) + 0.5); g.arcTo(X(a), y(m), X(a) + 0.5, y(m), 0.5); g.lineTo(X(l - w), y(m)); g.quadraticCurveTo(X(l), y(m), X(l), y(m - 22)); } g.lineTo(X(l), t + 0.4); g.arcTo(X(l), t, X(l) + 0.4, t, 0.4); g.closePath();
  };
  q.bg('#232526'); K.forEach((k, i) => { path(k, i, 0.75); g.fillStyle = '#131415'; g.fill(); }); for (const b of B) { q.path(g, x(b - 31), y(464), 62 / S, 122 / S, 1); g.fillStyle = '#131415'; g.fill(); }
  K.forEach((k, i) => { path(k, i); g.fillStyle = '#0a0b0b'; g.fill(); g.strokeStyle = WHITE; g.lineWidth = 0.42; g.stroke(); });
  for (const b of B) { // woven pattern
    const X = x(b - 25), Y = y(472), w = 50 / S, h = 108 / S, box = (i) => q.path(g, X + i, Y + i, w - i * 2, h - i * 2, 0.7 - i * 0.6); box(0); g.fillStyle = '#101112'; g.fill(); g.save(); box(0.45); g.clip(); g.fillStyle = '#eceeee'; g.fillRect(X, Y, w, h); g.strokeStyle = '#101112'; g.lineWidth = 0.28; g.beginPath();
    const P = h / 4; for (const c of [0.17, 0.46, 0.54, 0.83]) { g.moveTo(X + w * c, Y); g.lineTo(X + w * c, Y + h); } for (let n = -2; n < 7; n++) for (const o of [0, 0.62]) { g.moveTo(X, Y + n * P + o); g.lineTo(X + w, Y + n * P + o + w * 0.58); g.moveTo(X + w, Y + n * P + o); g.lineTo(X, Y + n * P + o + w * 0.58); } g.stroke(); g.restore(); box(0); g.strokeStyle = WHITE; g.lineWidth = 0.4; g.stroke();
  }
};

/** what the three share; left edge, width and height of the case in the photo */
const base = (p, [cx, cw], bg, ink) => {
  const s = cw / 130, q = plan(p, cx + s, s, 128 * s, p.l * s, { bg: RIM, ink }), { X, Y, at, g } = q, t = (w, x, y, z = 2, o = N) => p.txt(w, X(x), Y(y), z, { ...N, ...o });
  { const [a, b] = at(153, 16); p.path(g, a, b, p.w - a * 2, p.l + 9, 5); g.fillStyle = bg; g.fill(); }
  const jack = (x, y) => p.j([X(x)], Y(y), '', { r: 4.1, hex: 2 });
  const knob = (x, y, turn) => p.k(X(x), Y(y), { d: 6.7, h: 9.6, c: '#26282a', ticks: 0, shape: 'pin', ...(turn === undefined ? { line: 0 } : { turn }) });
  const sym = (x, y, c) => { // USB
    const [a, b] = at(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.3; g.beginPath(); g.moveTo(a - 2.4, b); g.lineTo(a + 1.9, b); g.moveTo(a - 1.2, b); g.lineTo(a - 0.2, b - 0.95); g.lineTo(a + 0.9, b - 0.95); g.moveTo(a - 0.4, b); g.lineTo(a + 0.4, b + 0.95); g.lineTo(a + 1.1, b + 0.95); g.stroke(); g.beginPath(); g.arc(a - 2.1, b, 0.5, 0, 7); g.arc(a + 1, b - 0.95, 0.36, 0, 7); g.fill(); g.fillRect(a + 0.9, b + 0.6, 0.7, 0.7); g.beginPath(); g.moveTo(a + 1.7, b - 0.42); g.lineTo(a + 2.6, b); g.lineTo(a + 1.7, b + 0.42); g.fill();
  };
  const power = (x, y, yu, c) => { // USB-C socket, slide switch and its symbols
    sym(257, yu, c); let [a, b] = at(257, y); for (const [i, f] of [[0, '#08090a'], [0.3, '#4b4d50'], [0.55, '#0b0c0d']]) { p.path(g, a - 4.7 + i, b - 1.75 + i, 9.4 - i * 2, 3.5 - i * 2, 1.75 - i); g.fillStyle = f; g.fill(); } g.fillStyle = '#55585b'; g.fillRect(a - 2.9, b - 0.3, 5.8, 0.6);
    [a, b] = at(x, y); p.path(g, a - 4.1, b - 1.8, 8.2, 3.6, 0.4); g.fillStyle = '#0b0c0d'; g.fill(); p.cap(X(x + 15.5), Y(y), 2.9, 3, '', { c: '#1e2022', edge: '#08090a', t: 6.2 });
    [a, b] = at(x, yu + 1); g.strokeStyle = c; g.lineWidth = 0.36; g.beginPath(); g.arc(a, b, 1.15, -Math.PI * 0.3, Math.PI * 1.3); g.moveTo(a, b - 1.5); g.lineTo(a, b - 0.1); g.stroke(); [a, b] = at(x - 47.5, y); g.beginPath(); g.arc(a, b, 0.85, 0, 7); g.stroke(); [a, b] = at(x + 42, y); g.beginPath(); g.moveTo(a, b - 0.95); g.lineTo(a, b + 0.95); g.stroke();
  };
  /** the OLED; lines of text in the small square font */
  const oled = (x0, y0, x1, y1, rows) => { const [a, b] = at(x0, y0), [c, d] = at(x1, y1); p.path(g, a, b, c - a, d - b, 0.3); g.fillStyle = '#0d1216'; g.fill(); g.strokeStyle = '#05070a'; g.lineWidth = 0.3; g.stroke(); p.e.fillStyle = '#02070b'; p.e.fillRect(a, b, c - a, d - b); rows.forEach((r, i) => { for (const e of [g, p.e]) { e.font = '700 2.15px "Menlo", "Consolas", monospace'; e.textAlign = 'left'; e.textBaseline = 'middle'; e.fillStyle = '#5fd0ff'; e.fillText(r, a + 1.7, b + 1.85 + i * 2.8); } }); };
  const btns = (xs, y, on, rest) => xs.forEach((x, i) => { const l = on.includes(i), m = l ? (i === 0 ? lfo(16) : i === on.at(-2) ? beat(0, 2, 0.15) : steady) : i % 2 ? undefined : chase(8, { div: 4 }), z = { round: 1, edge: '#1b1d20', t: 2.9, lc: RED }; p.cap(X(x), Y(y), 6.1, 6.1, '', { ...z, c: l ? '#dc4a42' : rest, m: l ? (q, r) => m(0, r) : undefined, rest: 1 }); });
  const down = (x, y, c) => { const [a, b] = at(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.42; g.beginPath(); g.moveTo(a, b - 0.7); g.lineTo(a, b + 0.1); g.stroke(); g.beginPath(); g.moveTo(a - 0.7, b - 0.1); g.lineTo(a + 0.7, b - 0.1); g.lineTo(a, b + 0.75); g.fill(); };
  return { ...q, t, jack, knob, power, oled, btns, down, mm: s };
};

// ---------------------------------------------------------------- JT-4000M and JT-4000
const jt = (M) => (p) => {
  const k = base(p, M ? [136, 1008] : [140, 1000], '#516181', WHITE), { X, Y, at, g, t, jack, knob, power, oled, btns, down } = k, d = M ? 0 : -3, S = { st: 'normal', c: '#dcdfe2' }, O = { c: ORANGE };
  { const a = g.createLinearGradient(0, 0, 0, p.l); a.addColorStop(0, 'rgba(120,145,200,.2)'); a.addColorStop(1, 'rgba(0,0,0,.1)'); g.fillStyle = a; g.fillRect(2, 1.2, p.w - 4, p.l); }
  power(395, 77 + d, 34 + d, '#dcdfe2'); t('VOLUME', 870, 32 + d, 2, S); t('PHONES', 1022, 32 + d, 2, S); knob(870, 77 + d, -35); jack(1022, 77 + d);
  if (M) { t('MIDI IN', 506, 32, 2, S); jack(506, 77); }
  // names
  { const [a, b] = at(M ? 557.5 : 476, M ? 56.5 : 45), [e] = at(M ? 738 : 685, 0), [f] = at(M ? 745 : 695, 0), [h] = at(M ? 822 : 804, 0), H = M ? 2.75 : 3.8; glyphs(p, M ? 'JT-4000M' : 'JT-4000', a, b, e - a, H, H * 0.19, ORANGE, 1.55); g.save(); g.transform(1, 0, -0.1, 1, (b + H) * 0.1, 0); glyphs(p, 'micro', f, b + H - H * 0.72, h - f, H * 0.72, H * 0.13, '#dfe2e5', 2.3); g.restore();
    if ('letterSpacing' in g) g.letterSpacing = M ? '0.44px' : '0.62px'; t('HYBRID MODELING SYNTHESIZER', M ? 691 : 642, 95, M ? 1.42 : 1.75, S); g.letterSpacing = '0px'; }
  // black frame with tabs for the labels
  const R0 = [186, 130 + d, 1094, 356 + d], mid = 269 + d, blk = '#17181b'; { const [a, b] = at(R0[0] + 3, R0[1] + 3), [c, e] = at(R0[2] - 3, R0[3] - 3); p.path(g, a, b, c - a, e - b, 1.3); g.strokeStyle = blk; g.lineWidth = 0.92; g.stroke(); } p.line([[X(190), Y(mid)], [X(1090), Y(mid)]], blk, 0.85);
  const tab = (s, x, y, w) => { const [a, b] = at(x, y), H = w / 2 / 7.75; g.beginPath(); g.moveTo(a - H - 1.5, b - 0.3); g.bezierCurveTo(a - H - 0.5, b, a - H - 0.4, b + 2, a - H + 0.7, b + 2.1); g.lineTo(a + H - 0.7, b + 2.1); g.bezierCurveTo(a + H + 0.4, b + 2, a + H + 0.5, b, a + H + 1.5, b - 0.3); g.closePath(); g.fillStyle = blk; g.fill(); t(s, x, y + 7.5, 2.2, O); };
  tab('SEL', 257, 133 + d, 44); tab('A', 870, 133 + d, 24); tab('B', 1022, 133 + d, 24); const C = [257, 410, 563, 716, 870, 1023]; 'OSC-X LFO-X FILTER AMP ARP SETTINGS'.split(' ').forEach((s, i) => tab(s, C[i], mid, [68, 66, 70, 52, 48, 96][i]));
  t('ANALOG FILTER', 946, 158 + d, 1.85, O); down(223, 251 + d, ORANGE); t('ENTER', 257, 252 + d, 1.85, O); t('CUTOFF', 870, 252 + d, 1.85, O); t('RESO', 1022, 252 + d, 1.85, O);
  for (const x of [870, 1022]) { const [a, b] = at(x, 200 + d); g.strokeStyle = '#dfe2e5'; g.lineWidth = 0.3; g.beginPath(); for (let i = 0; i <= 20; i++) { const w = ((-150 + i * 15) * Math.PI) / 180; g.moveTo(a + Math.sin(w) * 3.9, b - Math.cos(w) * 3.9); g.lineTo(a + Math.sin(w) * 4.95, b - Math.cos(w) * 4.95); } g.stroke(); }
  knob(257, 200 + d); knob(870, 200 + d, 0); knob(1022, 200 + d, 45);
  // planet with the six waveforms around it
  { const [a, b] = at(411, 200 + d), c = '#d9dce0', w = (x, y, l) => { const [u, v] = at(x, y + d); g.beginPath(); l.forEach(([m, n], i) => g[i ? 'lineTo' : 'moveTo'](u + m, v + n)); g.stroke(); }; g.fillStyle = g.strokeStyle = c; g.save(); g.translate(a, b); g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); g.rotate(-0.5);
    g.strokeStyle = '#47556f'; g.lineWidth = 1.15; g.beginPath(); g.ellipse(0, 0.25, 4.6, 1.5, 0, -0.25, Math.PI + 0.25); g.stroke(); g.strokeStyle = c; g.lineWidth = 0.5; g.beginPath(); g.ellipse(0, 0, 5.5, 2, 0, -0.72, Math.PI + 0.72); g.stroke(); g.lineWidth = 0.28; g.beginPath(); g.ellipse(0, 0, 4.5, 1.35, 0, -0.55, Math.PI + 0.55); g.stroke(); g.fillStyle = 'rgba(71,85,111,.75)'; g.beginPath(); g.ellipse(0.9, -1.75, 0.9, 0.3, 0.35, 0, 7); g.fill(); g.restore();
    g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.32; w(411, 163, [[-1.5, 0.9], [-0.6, -0.4], [-0.6, 0.6], [0.3, -0.7], [0.3, 0.3], [1.3, -1], [1.3, 0.4]]); w(454, 176, [[-1.4, 0.7], [-1.4, -0.8], [0, 0.7], [0, -0.8], [1.4, 0.7]]); w(448, 224, [[-1.4, 0.7], [-0.8, 0.7], [-0.8, -0.7], [0.6, -0.7], [0.6, 0.7], [1.4, 0.7]]); w(410, 240, [[-1.4, 0.7], [-1.4, -0.7], [-0.5, -0.7], [-0.5, 0.7], [0.1, 0.7], [0.1, -0.2], [0.5, -0.2], [0.5, 0.7], [1.3, 0.7], [1.3, -0.7]]); w(368, 226, [[-1.4, 0.2], [-0.9, -0.6], [-0.2, 0.7], [0.5, -0.7], [1.1, 0.5], [1.4, 0]]);
    for (let i = 0; i < 22; i++) { const r = Math.sqrt(p.rnd()) * 1.35, q = p.rnd() * 7, [u, v] = at(374, 180 + d); g.beginPath(); g.arc(u + Math.cos(q) * r, v + Math.sin(q) * r, 0.14, 0, 7); g.fill(); } }
  oled(545, 171 + d, 735, 230 + d, ['BEHRINGER', M ? 'JT-4000M MICRO' : 'JT-4000 MICRO']); btns(C, 322 + d, [0, 2, 4, 5], '#69748a');
};

// ---------------------------------------------------------------- UB-1
const ub = (p) => {
  const BG = '#343638', k = base(p, [138.5, 1003], BG, WHITE), { X, Y, at, g, t, jack, knob, power, oled, btns, down } = k, BLUE = '#79b4d6', S = { st: 'expanded', w: 600, c: '#e3e5e6' }, V = { st: 'normal', c: '#e3e5e6' };
  for (let i = 0; i < 15; i++) p.line([[X(166), Y(44 + i * 22.13)], [X(1114), Y(44 + i * 22.13)]], BLUE, 0.33);
  const gap = (a, b, c, d) => p.box(X(a), Y(b), X(c), Y(d), { f: BG }); gap(241, 24, 278, 46); gap(378, 38, 412, 50); gap(334, 60, 447, 92); gap(480, 20, 812, 92); gap(587, 92, 792, 120); gap(790, 44, 815, 50); gap(830, 40, 905, 50); gap(985, 40, 1057, 50); gap(855, 134, 1033, 154); gap(236, 134, 282, 153);
  gap(212, 232, 290, 250); gap(832, 232, 904, 250); gap(924, 232, 966, 250); gap(993, 232, 1048, 250); const L = ['OSC', 'MOD', 'VCF', 'VCA/MIX', 'ARP', 'SETTINGS'], C = [259, 411, 564, 716, 869, 1021]; C.forEach((x, i) => gap(x - [26, 28, 26, 46, 26, 52][i], 268, x + [26, 28, 26, 46, 26, 52][i], 290));
  for (const [a, b] of [[448, 505], [812, 840], [898, 988]]) for (const y of [66.1, 88.3]) p.line([[X(a), Y(y)], [X(b), Y(y)]], BLUE, 0.33);
  power(396.5, 76, 32, '#e3e5e6'); t('MIDI IN', 507, 31, 2, V); t('VOLUME', 869, 31, 2, V); t('PHONES', 1021, 31, 2, V); jack(507, 76); knob(869, 76, -35); jack(1021, 76);
  // outlined serif name, MICRO next to it
  { const [a, b] = at(569, 91); g.save(); g.font = '700 9.2px "Times New Roman", "Tinos", Georgia, serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const w = g.measureText('UB-1').width; g.translate(a, b); g.scale(16.1 / w, 1); g.lineJoin = 'round'; g.strokeStyle = '#f0f1f1'; g.lineWidth = 0.62; g.strokeText('UB-1', 0, 0); g.fillStyle = BG; g.fillText('UB-1', 0, 0); g.restore(); const [e, f] = at(702, 71), [h] = at(810, 0); g.save(); g.transform(1, 0, -0.14, 1, (f + 2.6) * 0.14, 0); glyphs(p, 'micro', e, f, h - e, 2.6, 0.5, BLUE, 2.3); g.restore(); }
  t('ANALOG SYNTHESIZER', 689, 108, 1.75, S); t('SEL', 259, 145, 2, S); t('A', 869, 145, 2, S); t('PARAM', 945, 145, 2, S); t('B', 1021, 145, 2, S); p.line([[X(880), Y(145)], [X(905), Y(145)]], WHITE, 0.33).line([[X(984), Y(145)], [X(1010), Y(145)]], WHITE, 0.33);
  down(224, 240, '#e3e5e6'); t('ENTER', 259, 241, 1.75, S); t('CUTOFF', 868, 241, 1.75, S); t('VCF', 945, 241, 1.75, S); t('RESO', 1021, 241, 1.75, S); L.forEach((s, i) => t(s, C[i], 278, 2, S));
  knob(259, 199); knob(869, 199, 0); knob(1021, 199, 45); oled(546, 170, 734, 229, ['BEHRINGER', 'UB-1 MICRO']); btns(C, 320, [0, 1, 3, 5], '#808386');
};

const def = (id, c0, c1, draw) => { MICROS[`behringer-${id}-micro`] = { size: [130, 93, 9.5, 26], tall: 36, verified: true, draw, opt: { body: RIM, ppm: 10,
  shell: { deck: DECK, slope: STEP, r: 6.5, c: CASE, plate: RIM, draw: keys, edge: (q) => { const g = q.g, a = g.createLinearGradient(0, 0, 0, q.l); a.addColorStop(0, c0); a.addColorStop(0.35, c1); a.addColorStop(1, c1); g.fillStyle = a; g.beginPath(); g.moveTo(1.2, 0); g.lineTo(q.w - 1.2, 0); g.lineTo(q.w - 1.9, q.l); g.lineTo(1.9, q.l); g.fill(); q.word(q.w / 2, q.l * 0.58, 30.2, '#a78455', 0.1); } },
  rear: (q) => { q.word(q.w / 2, q.l * 0.5 + 0.15, 84, '#3a3c3f', 0.13); q.word(q.w / 2, q.l * 0.5 - 0.1, 84, '#1a1b1d', 0.12); } } }; };
def('jt-4000m', '#4a5976', '#36435a', jt(1)); def('jt-4000', '#4a5976', '#36435a', jt(0)); def('ub-1', '#323436', '#26282a', ub);
