// Korg volca series, laid out in the pixels of straight-on product photos.
// They all share one case: 193 x 115 mm with a sunken touch strip. The official heights include the knobs.
import { R, beat, chase, steady } from './kit.js';
import { plan } from './replicas.js';

export const VOLCAS = {};
const W = 191, SIDE = 7, V0 = 0.664, RED = '#ff3a2c';
const on = () => steady(0, 0.6), CLR = 'rgba(0,0,0,0)';

/** drawing helpers in photo pixels; [x0, y0, w, h] is the outline of the device in the photo */
function kit(p, k, s, ink) {
  const { X, Y } = k, g = p.g, F = { st: 'extra-condensed', w: 700 }; p.ink = ink;
  const each = (xs, f) => [xs].flat().forEach(f);
  /** text by the height of its capitals */
  const t = (q, x, y, px = 13, o) => p.txt(q, X(x), Y(y), px / s / 0.7, { ...F, c: p.ink, ...o });
  const row = (xs, y, l, px, o) => l.split('|').forEach((q, i) => q && q.split('/n').forEach((a, j, A) => t(a, xs[i], y + (j - (A.length - 1) / 2) * (px || 13) * 1.12, px, o)));
  const wide = (q) => (p.g.measureText(q).width * s) / 2;
  /** text on a line that runs from a to b */
  const brk = (q, x, y, a, b, px = 11, o) => { t(q, x, y, px, o); const m = wide(q) + px * 0.5; for (const [c, d] of [[a, x - m], [x + m, b]]) if (d > c) p.line([[X(c), Y(y)], [X(d), Y(y)]], (o && o.c) || p.ink, 0.35); };
  /** text in a filled or outlined tag */
  const tag = (q, x, y, px, c, f, w) => { t(q, x, y, px, { c }); const m = w ? w / 2 : wide(q) + px * 0.5, B = [X(x - m), Y(y - px * 0.85), X(x + m), Y(y + px * 0.85)]; p.box(...B, f ? { f, r: 0.4 } : { s: p.ink, lw: 0.35 }); t(q, x, y, px, { c }); };
  const ln = (a, l = 0.4, c = p.ink) => p.line(a.map(([x, y]) => [X(x), Y(y)]), c, l);
  const box = (a, b, c, d, o) => p.box(X(a), Y(b), X(c), Y(d), o);
  const both = (f) => { const G = p.g; f(); p.g = p.e; f(); p.g = G; };
  /** knobs: small clear (lit ones glow), small black, and the large ones */
  const kn = (xs, y, { lit = 1, m, c = '#8d8b80', ticks = 0, mc = '#ff7a64' } = {}) => each(xs, (x) => { p.dot(X(x), Y(y), 4.3, '#0b0b0c'); p.k(X(x), Y(y), { ...VOL, c: lit ? '#a99389' : c, top: lit ? '#d98c7c' : '#a5a397', ticks }, '', { m: m || (lit ? on : 0), mc }); });
  const kb = (xs, y, ticks = 0) => each(xs, (x) => { p.dot(X(x), Y(y), 4.3, '#0b0b0c'); p.k(X(x), Y(y), { ...VOL, c: '#17181a', shape: 'pin', ticks }); });
  const cut = (xs, y, d, o) => each(xs, (x) => p.k(X(x), Y(y), { d, h: 14 + d * 0.1, c: '#1b1c1f', shape: 'cut', ticks: 0, turn: -118, ...o }));
  /** raised translucent buttons with a printed top; f = edge colour, c = top */
  const bt = (xs, y, w, h, c, { f = '#aebccb', lit = 0, m = steady } = {}) => each(xs, (x, i) => { const a = (q) => (Array.isArray(q) ? q[i] : q); p.b(X(x), Y(y), w / s, h / s, { c: a(f), lit: a(lit), m, frame: a(lit) ? '#d8564e' : '#08080a', t: 2.6 }); if (a(c)) p.b(X(x), Y(y), w / s - 1.9, h / s - 1.9, { c: a(c), m: steady, frame: CLR, t: 2.95 }); });
  const jack = (xs, y) => each(xs, (x) => { p.dot(X(x), Y(y), 4.2, '#0c0c0d').j(X(x), Y(y), '', { r: 3.9, c: '#2b2c2f' }); });
  const din = (x, y) => { p.dot(X(x), Y(y), 9, '#0a0a0b').din(X(x), Y(y), 8.4).dot(X(x), Y(y), 7.1, '#101113'); const cx = p.X(X(x)), cy = p.Y(Y(y)); g.fillStyle = '#77797b'; for (let i = 0; i < 5; i++) { const a = (i / 4) * Math.PI; g.beginPath(); g.arc(cx - Math.cos(a) * 4, cy - Math.sin(a) * 4 + 0.6, 0.6, 0, 7); g.fill(); } g.fillStyle = '#3a3c3f'; g.fillRect(cx - 0.9, cy + 5, 1.8, 1.9); };
  /** power button, DC socket and their symbols */
  const pwr = (x, dx, y, ly, { c = '#141517', edge = '#050506' } = {}) => {
    p.cap(X(x), Y(y), 7, 7, '', { round: 1, c, edge }).dot(X(dx), Y(y + 1), 4.8, '#0a0a0b').ring(X(dx), Y(y + 1), 3.9, '#2a2b2e', 0.5).dot(X(dx), Y(y + 1), 0.9, '#a9acae');
    const cx = p.X(X(x)), cy = p.Y(Y(ly)); g.strokeStyle = p.ink; g.lineWidth = 0.32; g.beginPath(); g.arc(cx, cy, 1.15, -0.9, Math.PI + 0.9); g.moveTo(cx, cy - 1.5); g.lineTo(cx, cy - 0.1); g.stroke();
    t('DC 9V', dx - 5.3 * s, ly, 1.75 * s); const a = p.X(X(dx)) - 0.4; g.beginPath(); for (const q of [0, 6.6]) { g.moveTo(a + q - 1.1, cy); g.lineTo(a + q, cy - 1.1); g.lineTo(a + q + 1.1, cy); g.lineTo(a + q, cy + 1.1); g.closePath(); } g.moveTo(a + 1.1, cy); g.lineTo(a + 2.2, cy); g.moveTo(a + 4.4, cy); g.lineTo(a + 5.5, cy); g.moveTo(a + 4.2, cy - 0.7); g.arc(a + 3.3, cy, 1.1, -0.7, 0.7, true); g.stroke();
  };
  const phones = (x, y) => { const cx = p.X(X(x)), cy = p.Y(Y(y)); g.strokeStyle = g.fillStyle = p.ink; g.lineWidth = 0.32; g.beginPath(); g.arc(cx, cy, 1.25, Math.PI, 0); g.stroke(); for (const q of [-1.45, 0.8]) g.fillRect(cx + q, cy, 0.65, 1.3); };
  /** MIDI IN, sync and headphone sockets */
  const io = (mx, my, js, jy, ly) => { din(mx, my); jack(js, jy); t('MIDI IN', mx, ly, 1.75 * s); t('IN–SYNC–OUT', (js[0] + js[1]) / 2, ly, 1.75 * s); phones(js[2], ly); };
  const screws = (l, r, a, b, c = '#c3c7ca') => { p.screws(c, [[X(l), Y(a)], [X(r), Y(a)], [X(l), Y(b)], [X(r), Y(b)]]); for (const [x, y] of [[l, a], [r, a], [l, b], [r, b]]) p.b(X(x), Y(y), 1.3, 1.3, { c: '#33363a', t: 0.65, frame: CLR, m: steady }); };
  /** red four-digit display; without a text it shows the tempo of the desk */
  const disp = (a, b, c, d, q, { col = '#ff2d4a', bg = '#1f0a10', ghost = '#3a1019', n = 4, lift = 0 } = {}) => { box(a, b, c, d, { f: bg, r: 0.8 }); const w = (c - a) / s, h = (d - b) / s, gap = (w * 0.9) / n, dw = gap * 0.6, dh = h * 0.56, x0 = a + (w * 0.05 + gap * 0.2) * s, y = b + (h * 0.22 + lift) * s; if (q) p.seg7(X(x0), Y(y), q, dw, dh, gap, col, 0, ghost); else { p.seg7(X(x0), Y(y), '8', dw, dh, gap, CLR, 0, ghost); p.seg7(X(x0 + gap * s), Y(y), '120', dw, dh, gap, col, bg, ghost); } };
  const korg = (x, y, px, c = p.ink) => t('KORG', x, y, px, { c, w: 900, st: 'condensed' });
  /** play triangle and record dot */
  const pr = (a, b, y, r = 1.25) => { p.poly([[X(a - r * s), Y(y - r * s)], [X(a + r * s * 1.1), Y(y)], [X(a - r * s), Y(y + r * s)]], p.ink); p.dot(X(b), Y(y), r, p.ink); };
  const arc = (x, y, r, a, b, f, c, l) => { g.beginPath(); if (f) g.moveTo(p.X(X(x)), p.Y(Y(y))); g.arc(p.X(X(x)), p.Y(Y(y)), r, a, b); if (f) { g.closePath(); g.fillStyle = c; g.fill(); } else { g.strokeStyle = c; g.lineWidth = l; g.stroke(); } };
  return { ...k, p, s, t, row, brk, tag, ln, box, both, kn, kb, cut, bt, jack, din, pwr, phones, io, screws, disp, korg, pr, arc };
}
const VOL = { d: 7.3, h: 10.5, ticks: 0, shape: 'clear' };

/** ph = outline in the photo; plate = colour of the top plate; hgt = official height including knobs */
const volca = (id, ph, { body = '#111214', plate, ink = '#ecebe6', wall, floor, tink, v0 = V0, v1 = 0.935, hgt, inset = 1.7, metal }, top, tray) => {
  const [x0, y0, w, h] = ph, s = w / W, dx = (SIDE - 1) * s;
  VOLCAS['korg-volca-' + id] = {
    size: [193, 115, 24, 29], tall: hgt, verified: true,
    opt: { body, metal, ppm: 9, tray: { v0, v1, dep: 4, side: SIDE, wall: wall || body, draw: (q) => { q.bg(floor || body); const k = kit(q, plan(q, x0 + dx, y0 + v0 * h, w - dx * 2, (v1 - v0) * h), s, tink || ink); tray(k, q); } } },
    draw: (p) => { const k = kit(p, plan(p, ...ph), s, ink); p.box((inset / W) * 100, 1.4, 100 - (inset / W) * 100, v0 * 100 - 0.4, { f: plate, r: 1 }); top(k, p); },
  };
};

/** lights along the strip */
const steps = (k, xs, y, c = RED, r = 0.95, m = chase(16)) => k.p.led(xs.map(k.X), k.Y(y), c, true, r, m);
/** 16 pads: f(i) = [face, ink, outline] */
const pads = (k, xs, y0, y1, w, f) => xs.forEach((x, i) => { const [c, , o] = f(i); k.box(x - w / 2, y0, x + w / 2, y1, { f: c, s: o, lw: 0.45, r: 0.7 }); });
/** touch keyboard: 16 white and 11 outlined black keys */
const UPPER = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12, 14];
const touch = (k, xs, w, [a, b], [c, d], face, dark) => { const st = xs[1] - xs[0]; for (const i of UPPER) k.box(xs[i] + st / 2 - w / 2, a, xs[i] + st / 2 + w / 2, b, { f: dark, s: face, lw: 0.4, r: 0.4 }); for (const x of xs) k.box(x - w / 2, c, x + w / 2, d, { f: face, r: 0.4 }); };
const weave = (k, a, b, c, d, col) => { for (let x = a - (d - b); x < c; x += 6) { const l = Math.max(a, x), r = Math.min(c, x + d - b); if (r > l) k.ln([[l, d - (l - x)], [r, d - (r - x)]], 0.12, col); } };

// ---------------------------------------------------------------- volca keys
volca('keys', [11, 3, 1260, 754], { plate: '#c9b28b', ink: '#17171a', floor: '#1c1f2b', tink: '#dcc08c', hgt: 46, metal: 0.12, v0: 0.56 }, (k) => {
  k.screws(44, 1237, 48, 401); k.pwr(104, 200, 87, 39); k.io(873, 116, [989, 1067, 1146], 85, 39);
  k.korg(307, 62, 27, '#fbfaf5'); k.t('volca keys', 480, 63, 17, { c: '#fbfaf5', st: 'expanded', w: 800 });
  k.row([288, 413, 539, 665], 111, 'VCO|VCF|LFO|EG', 22); for (const x of [351, 476, 602, 728]) k.ln([[x, 100], [x, 408]], 0.4);
  const X = [286, 411, 538, 664]; [[160, 202, 'DETUNE|CUTOFF|RATE|ATTACK'], [248, 292, 'PORTAMENTO|PEAK|PITCH INT|DECAY/RELEASE'], [338, 388, 'EG INT|EG INT|CUTOFF INT|SUSTAIN']].forEach(([y, l, q], r) => { X.forEach((x, i) => k.kn(x, y, { lit: [[0, 0, 0, 0], [1, 0, 0, 1], [0, 0, 0, 1]][r][i], c: '#97957f' })); k.row(X, l, q, 14); });
  // voice and octave selectors
  for (const y of [206, 356]) k.p.k(k.X(147), k.Y(y), { d: 17.5, h: 16.5, c: '#17181a', ticks: 0, shape: 'pin', line: 0, mark: 1, turn: -100 });
  k.t('POLY', 72, 205, 13);
  k.t('UNISON', 70, 171, 13); k.t('OCTAVE', 95, 145, 13); k.t('FIFTH', 156, 132, 13); k.t('UNISON', 219, 135, 13); k.t('RING', 211, 152, 13); k.t('POLY', 232, 173, 13); k.t('RING', 232, 189, 13);
  k.t("32'", 82, 357, 13); k.t("16'", 91, 323, 13); k.t("8'", 118, 297, 13); k.t("4'", 157, 284, 13); k.t("2'", 199, 297, 13); k.t("1'", 222, 323, 13);
  for (const [cy, L] of [[206, [-62, -30, 0, 28, 58]], [356, [-62, -30, 0, 28, 58]]]) for (const a of L) { const q = (a * Math.PI) / 180, S = Math.sin(q), C = Math.cos(q); k.ln([[147 + S * 61, cy - C * 61], [147 + S * 68, cy - C * 68]], 0.35); }
  k.t('DELAY', 888, 196, 21); k.kn([830, 945], 238, { lit: 0, c: '#97957f' }); k.kn(1061, 238, { m: beat() }); k.kb(1178, 238); k.row([829, 946, 1060, 1175], 284, 'TIME|FEEDBACK|TEMPO|VOLUME', 14);
  k.pr(831, 945, 318); k.t('MEMORY', 1060, 318, 14); k.t('FUNC', 1175, 318, 14); k.box(1136, 308, 1215, 329, { s: '#17171a', lw: 0.35, r: 0.9 });
  k.bt([829, 945, 1060, 1175], 357, 79, 42, '#121214', { f: ['#ff8a86', '#ff8a86', '#a9b8c8', '#a9b8c8'], lit: [0.4, 0.4, 0, 0] });
  k.row([829, 945, 1060], 397, 'ACTIVE STEP|ERASE|WRITE', 12); k.ln([[879, 396], [917, 396]]); k.ln([[973, 396], [1033, 396]]); k.ln([[1088, 396], [1175, 396], [1175, 388]]);
}, (k) => {
  const X = R(107, 1176, 16), C = '#dcc08c', K = { c: '#23201d' }; weave(k, 60, 428, 1225, 668, '#282c3b');
  touch(k, X, 54, [450, 540], [551, 650], C, '#232735'); k.row(X, 600, 'M1|M2|M3|M4|M5|M6|M7|M8', 12, K); k.row(X, 638, 'ON/OFF|SMOOTH|CLEAR|SAW|TRI|SQUARE|TRIGGER/nSYNC|1/1|1/2|1/4|METRO-/nNOME|STEP/nTRIGGER|TEMPO/nDELAY|FLUX|ACT.STP|ALL', 11, K);
  k.brk('MOTION SEQUENCE', 180, 661, 82, 278); k.brk('LFO', 429, 661, 295, 562); k.brk('TEMPO', 678, 661, 579, 777); k.brk('CLEAR', 1141, 661, 1078, 1204);
  k.box(20, 674, 1260, 720, { f: '#0c0c0e' }); steps(k, X, 690);
});

// ---------------------------------------------------------------- volca bass
volca('bass', [173, 92, 927, 557], { plate: '#c6c8cb', ink: '#17181b', floor: '#0e0e10', tink: '#b89a68', hgt: 46, metal: 0.25 }, (k) => {
  k.screws(199, 1073, 125, 442, '#dfe2e4'); k.pwr(241, 312, 153, 120); k.io(806, 174, [891, 950, 1008], 152, 118);
  k.korg(280, 199, 22); k.t('volca bass', 958, 197, 11, { st: 'expanded', w: 800 }); k.ln([[180, 222], [1092, 222]]); k.ln([[376, 115], [376, 216]]); k.ln([[728, 115], [728, 216]]);
  k.t('EG', 552, 120, 13); k.row([425, 510, 595, 680], 141, 'TEMPO|ATTACK|DECAY//nRELEASE|CUTOFF/nEG INT', 10); k.kn(425, 184, { ticks: 1, m: beat() }); k.kn([510, 595, 680], 184, { ticks: 1 });
  k.t('VCF', 394, 238, 13); k.t('LFO', 636, 238, 13); k.t('VCO', 859, 238, 13); k.row([235, 347, 463, 583, 689, 776, 861, 946, 1029], 257, 'OCTAVE|PEAK||RATE|INT|PITCH 1|PITCH 2|PITCH 3|VOLUME', 10); k.t('CUTOFF', 463, 244, 10);
  const S = { c: '#c9ccd0', face: '#eef0f2', ticks: 1 }; k.cut([235, 347, 583, 689, 1029], 313, 13, S); k.cut(463, 314, 20, S); k.kn([774, 860, 945], 314, { ticks: 1 });
  k.disp(215, 365, 369, 440, '', { bg: '#120a0d', ghost: '#2a1a1d' });
  k.box(992, 371, 1067, 432, { f: '#0c0c0e', r: 0.8 }); k.row([434, 519], 383, 'MEMORY|STEP MODE', 10); k.pr(605, 689, 382); k.row([775, 860, 945], 383, 'VCO1|VCO2|VCO3', 10); k.t('FUNC', 1030, 382, 10, { c: '#ecebe6' });
  k.bt([434, 519, 605, 690, 775, 860, 945, 1030], 412, 57, 30, 0, { f: ['#d8dfe6', '#d8dfe6', '#ffe3e3', '#ffe3e3', '#ffe3e3', '#ffe3e3', '#ffe3e3', '#d8dfe6'], lit: [0, 0, 0.35, 0.35, 0.35, 0.35, 0.35, 0] });
  k.row([434, 519, 605, 690, 775, 860, 945], 440, 'WRITE|SLIDE EDIT|ACTIVE STEP|STEP REC|MUTE|MUTE|MUTE', 9); for (const [a, b] of [[454, 489], [549, 571], [638, 663], [716, 757], [793, 842], [878, 927]]) k.ln([[a, 439], [b, 439]], 0.3); k.ln([[963, 439], [1030, 439], [1030, 433]], 0.3);
}, (k) => {
  const X = R(238, 1035, 16), G = '#b39767', odd = [1, 4, 6, 9, 11, 13], y = 578; weave(k, 200, 466, 1075, 586, '#1c1a18');
  for (const [a, b] of [[218, 418], [431, 630], [643, 842], [855, 1055]]) k.ln([[a, 478], [b, 478]], 0.45, G);
  pads(k, X, 483, 561, 40, (i) => (odd.includes(i) ? [G] : ['#0a0a0b', 0, G])); X.forEach((x, i) => k.t(i < 8 ? 'M' + (i + 1) : String(i + 1), x, 544, 11, { c: odd.includes(i) ? '#17130d' : '#e8dcc2' }));
  steps(k, X, 491, RED, 0.8, chase(16, { prog: [0, 3, 6, 8, 11, 14] })); k.brk('VCO GROUP', 292, 569, 218, 365, 8); k.brk('LFO TARGET', 451, 569, 378, 524, 8); k.t('LFO WAVE', 557, 569, 8); k.brk('VCO WAVE', 663, 569, 590, 736, 8); k.brk('CLEAR', 956, 569, 856, 1055, 8);
  k.row(X, y + 1, '|||AMP|PITCH|CUTOFF|||||ON||SLIDE|ACT.STEP|PART|ALL', 8); k.t('SUSTAIN', X[10], 569, 8); k.t('AMP', X[11], 569, 8); k.t('EG ON', X[11], y + 1, 8);
  for (const i of [0, 1, 2]) k.box(X[i] - 20, 575, X[i] + 20, 583, { f: G }); for (const x of [X[0] - 7, X[0] + 7, X[1] + 7]) k.ln([[x, 574], [x, 584]], 0.5, '#0e0e10'); for (const i of [6, 7, 8, 9]) { k.box(X[i] - 20, 574, X[i], 584, { f: G }); k.wave(i === 6 ? 'sine' : 'saw', X[i] - 10, 579, i === 6 ? 1.2 : 0.8, 0.35, '#0e0e10'); k.wave('sq', X[i] + 11, 579, 1.1, 0.35, G); }
  k.box(173, 588, 1100, 620, { f: '#2b2a2e' }); steps(k, X, 600);
});

// ---------------------------------------------------------------- volca beats
volca('beats', [173, 92, 927, 557], { plate: '#0f1013', ink: '#c9ccd0', floor: '#0e0e10', tink: '#b89a68', hgt: 46 }, (k) => {
  const A = '#f3a93c', Y = '#f1dd9c', L = '#c9ccd0'; k.screws(197, 1075, 125, 444, '#55585c'); k.pwr(240, 312, 152, 116, { edge: '#3a3c40' }); k.io(804, 174, [890, 948, 1006], 152, 116); k.korg(1024, 197, 22, A);
  k.ln([[180, 222], [1090, 222]], 0.35, L); for (const [x, b] of [[391, 452], [476, 452], [561, 452], [646, 452], [731, 452], [816, 302], [901, 302], [986, 302], [1071, 302]]) k.ln([[x, 226], [x, b]], 0.35, L);
  k.t('STUTTER', 290, 236, 10); k.row([234, 346], 257, 'TIME|DEPTH', 10);
  for (const x of [235, 347]) { k.p.dot(k.X(x), k.Y(315), 8.5, '#b9bcc0'); for (let i = 0; i < 11; i++) { const a = ((-150 + i * 30) * Math.PI) / 180, S = Math.sin(a), C = -Math.cos(a); k.ln([[x + S * 33, 315 + C * 33], [x + S * 41, 315 + C * 41]], 0.35, '#26282c'); } } k.cut([235, 347], 315, 12.4);
  const X = [434, 519, 604, 688]; k.row(X, 236, 'CLICK|SNAPPY|HI PITCH|CLOSED DECAY', 10); k.kn(X, 267); k.row(X, 303, 'PITCH|PITCH|LO PITCH|OPEN DECAY', 10); k.kb(X.slice(0, 2), 333); k.kn(X.slice(2), 333); k.row(X, 369, 'DECAY|DECAY|DECAY|GRAIN', 10); k.kb(X, 399);
  X.forEach((x, i) => { k.box(x - 37, 430, x + 36, 448, { f: Y, r: 0.9 }); k.t(['KICK', 'SNARE', 'TOM', 'HAT'][i], x, 439, 10, { c: '#17181b' }); });
  k.row([773, 858, 943, 1028], 236, 'PCM SPEED|TEMPO|PART LEVEL|VOLUME', 10); k.p.dot(k.X(773), k.Y(267), 5, '#b9bcc0'); k.kn(773, 267, { lit: 0 }); k.kn(858, 267, { m: beat() }); k.kb([943, 1029], 267);
  k.disp(215, 365, 369, 440, '', { bg: '#120a0d', ghost: '#2a1a1d' }); k.t('PART', 816, 316, 10); k.ln([[779, 310], [768, 316], [779, 322]]); k.ln([[853, 310], [864, 316], [853, 322]]); k.t('MUTE', 943, 316, 10); k.tag('FUNC', 1028, 316, 10, '#17181b', '#b9bcc0', 60);
  k.row([774, 858], 377, 'MEMORY|STEP MODE', 10); k.pr(944, 1028, 377); k.bt([774, 859, 944, 1029], 346, 56, 28, 0, { f: '#bcc4d2' }); k.bt([774, 859, 944, 1029], 405, 56, 28, 0, { f: ['#bcc4d2', '#e8cfb8', '#ffdf86', '#ffdf86'], lit: [0, 0.5, 0.7, 0.7] }); k.row([773, 858, 943, 1028], 428, 'WRITE|STEP JUMP|ACTIVE STEP|STEP REC', 8);
  k.t('volca beats', 962, 441, 11, { c: A, st: 'expanded', w: 800, it: 'italic' }); k.ln([[757, 450], [1040, 450]], 0.35, A);
}, (k) => {
  const X = R(238, 1034, 16), G = '#ab9364', M = '#ffb02e'; weave(k, 200, 466, 1075, 586, '#1c1a18'); for (const [a, b] of [[218, 418], [431, 630], [643, 842], [855, 1055]]) k.ln([[a, 478], [b, 478]], 0.45, G);
  pads(k, X, 483, 564, 41, () => [G]); X.slice(0, 8).forEach((x, i) => { k.t('M', x, 537, 8, { c: '#17130d' }); k.t(String(i + 1), x, 548, 8, { c: '#17130d' }); }); steps(k, X, 492, M, 0.8, chase(16, { prog: [0, 4, 8, 12] }));
  k.brk('ANALOGUE', 371, 570, 218, 523, 8); k.brk('PCM', 636, 570, 537, 736, 8); k.brk('MOTION REC', 795, 570, 750, 842, 8); k.t('GLOBAL', X[12], 570, 8); k.brk('CLEAR', 981, 570, 910, 1055, 8); k.row(X, 580, 'KICK|SNARE|LO TOM|HI TOM|CL HAT|OP HAT|CLAP|CLAVES|AGOGO|CRASH|STUTTER|SPEED|STUTTER|ACT.STEP|PART|ALL', 8);
  k.box(173, 588, 1100, 620, { f: '#2b2a2e' }); steps(k, X, 602, M);
});

// ---------------------------------------------------------------- volca fm and fm2 (one layout, different display, sockets and pads)
const fm = (id, two) => volca(id, [177, 97, 924, 555], { plate: '#40352e', ink: '#ece6d8', floor: '#15130f', tink: '#e2cd97', hgt: 40, v0: 0.553 }, (k) => {
  const T = two ? '#7ff0de' : '#6fe3da', B = '#2c241f', C = '#ece6d8', lit = two ? 0 : 1; k.screws(204, 1072, 131, 385, '#6d6f71'); k.pwr(247, 318, 157, 125);
  if (two) { k.jack([778, 837, 893, 952, 1009], 157); k.box(754, 131, 862, 182, { s: C, lw: 0.5, r: 5 }); k.t('IN – MIDI – OUT', 808, 124, 9); k.t('IN–SYNC–OUT', 923, 124, 9); k.phones(1009, 124); } else k.io(809, 179, [893, 951, 1009], 157, 125);
  k.disp(393, 109, 631, 170, two ? 'ArCt1C' : 'VoLCA FM', { n: 8, col: two ? '#35ffe0' : '#ff3f86', bg: two ? '#06110f' : '#120a0d', ghost: two ? '#0b1f1c' : '#251519' });
  k.row([268, 320], 195, 'TRANSPOSE|VELOCITY', 9); k.box(246, 207, 340, 379, { f: '#0b0b0c', r: 0.6 }); k.box(287, 207, 297, 379, { f: '#26272a' }); for (const [x, y] of [[268, 288], [314, 288]]) { k.ln([[x, 215], [x, 372]], 1.2, '#1d1e20'); k.p.b(k.X(x), k.Y(y), 7, 7, { c: '#17181a', t: 6, m: steady, frame: CLR }).b(k.X(x), k.Y(y), 7.1, 1.5, { c: T, t: 6.3, m: steady, frame: CLR }); } k.tag('VALUE', 315, 390, 9, B, C, 46);
  k.row([403, 487, 571, 656], 183, 'MODULATOR|CARRIER|LFO|PROGRAM', 10); k.row([403, 487, 571], 198, 'ATTACK|ATTACK|RATE', 9); k.tag('PARAM', 656, 198, 9, B, C, 61); k.kn([402, 487, 572], 225, { lit }); k.kb(656, 224); k.row([403, 487, 571], 263, 'DECAY|DECAY|P.DEPTH', 9); k.t('ALGRTM', 654, 262, 10); k.kn([402, 487, 572, 657], 290, { lit });
  k.ln([[446, 180], [446, 307]]); k.ln([[530, 180], [530, 307]]); k.ln([[615, 180], [615, 307]]); k.ln([[615, 247], [698, 247]]);
  k.korg(908, 205, 22); k.t('volca fm', 1022, 204, 15, { st: 'normal', w: 700 }); k.t('DIGITAL FM SYNTHESIZER', 1021, 219, 6, { st: 'normal', w: 500 });
  k.t('ARP', 819, 232, 10); k.row([777, 862, 946, 1030], 241, 'TYPE|DIV|TEMPO|VOLUME', 9); k.kn([777, 862], 267, { lit: 0 }); k.kn(946, 267, { m: beat() }); k.kb(1031, 267);
  k.p.poly([[k.X(409), k.Y(322)], [k.X(397), k.Y(328)], [k.X(409), k.Y(334)]], C).poly([[k.X(481), k.Y(322)], [k.X(493), k.Y(328)], [k.X(481), k.Y(334)]], C); k.t('OCTAVE', 445, 328, 9); k.t('SAVE', 572, 328, 9); k.tag('EDIT', 656, 328, 9, B, C, 61); k.pr(777, 862, 328); k.t('MEMORY', 946, 328, 9); k.tag('FUNC', 1031, 328, 9, C, 0, 61);
  k.bt([402, 487, 572, 656, 777, 862, 946, 1031], 355, 57, 30, [T, T, T, '#dca24c', T, T, T, '#f68fa2'], { f: ['#dce4ea', '#dce4ea', '#dce4ea', '#dce4ea', two ? '#dce4ea' : '#ffb3b3', two ? '#dce4ea' : '#ffb3b3', '#dce4ea', '#dce4ea'], lit: two ? 0 : [0, 0, 0, 0, 0.5, 0.5, 0, 0] });
  k.box(373, 383, 518, 396, { f: C }); k.t('–      OPERATOR      +', 445, 390, 9, { c: B }); k.tag('EXPORT', 572, 390, 9, B, C, 62); k.ln([[518, 390], [541, 390]]); k.ln([[603, 390], [657, 390], [657, 378]]); k.row([777, 862, 946], 390, 'ACTIVE STEP|ERASE|WRITE', 9); k.ln([[808, 389], [842, 389]]); k.ln([[882, 389], [928, 389]]); k.ln([[966, 389], [1031, 389], [1031, 378]]);
}, (k) => {
  const X = R(242, 1035, 16), C = two ? '#eedfc0' : '#e2cd97', D = { c: '#1c1712' }, n = two ? 6 : 5; weave(k, 205, 408, 1075, 588, two ? '#33353a' : '#26221c'); touch(k, X, 41, [426, 490], [500, 574], C, two ? '#24262b' : '#0f0e0d'); k.row(X, 518, '1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16', 10, D);
  X.slice(0, n).forEach((x) => k.box(x - 19, 549, x + 19, 573, { f: '#1c1a18' })); const L = (two ? 'MONO|UNISON|CHORUS|REVERB|ARP/nON/OFF|PROGRAM/nRANDOM|1/1|1/2|1/4|WARP/nACT.STEP|TRNSPS/nNOTE|ON/OFF|SMOOTH|CLEAR|ACT.STEP|ALL' : 'POLY|MONO|UNISON|CHORUS|ARP/nON/OFF|1/1|1/2|1/4|METRO-/nNOME|WARP/nACT.STEP|TRNSPS/nNOTE|ON/OFF|SMOOTH|CLEAR|ACT.STP|ALL').split('|'); L.forEach((q, i) => k.row([X[i]], 561, q, 8.5, i < n ? { c: '#f3ead2' } : D));
  k.brk('VOICE MODE', two ? 268 : 295, 582, 222, two ? 317 : 355, 8); k.brk('TEMPO', two ? 612 : 560, 582, two ? 540 : 487, two ? 687 : 633, 8); k.brk('MOTION SEQUENCE', 877, 582, 804, 950, 8); k.brk('CLEAR', 1009, 582, 963, 1055, 8);
  k.box(177, 590, 1101, 622, { f: two ? '#0d0e0e' : '#4b484a' }); steps(k, X, 603, two ? '#4dff8c' : RED);
});
fm('fm', 0); fm('fm2', 1);

// ---------------------------------------------------------------- volca sample: the original is all white, the second one has a grey case and USB
const sample = (id, two) => volca(id, [175, 96, 921, 555], { body: two ? '#6f7375' : '#e9e9e6', plate: '#f0f0ee', ink: '#6c7073', wall: '#f0f0ee', floor: '#c5cacb', tink: '#26282a', hgt: 45, v1: 0.895, inset: two ? 2 : 1.4 }, (k) => {
  const K = { c: '#17181a' }, WH = { c: '#fbfbfa' }, G = '#8f9393', r = '#c93a34', lit = (i) => (two ? [0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1][i] : 1); k.screws(200, 1071, 128, 446); k.pwr(245, 315, 157, 121, { c: '#f4f4f2', edge: '#b4b7b9' }); k.io(805, 178, [889, 947, 1005], 156, 120); k.korg(251, 203, 26, '#7c8083');
  if (two) { k.t('USB', 716, 120, 9); k.box(696, 155, 737, 171, { f: '#1b1c1e', s: '#a9acae', lw: 0.5, r: 1 }); k.ln([[702, 138], [731, 138]], 0.35); k.p.dot(k.X(702), k.Y(138), 0.6, '#6c7073'); k.ln([[710, 138], [716, 133], [722, 133]], 0.3); k.ln([[714, 138], [719, 143], [725, 143]], 0.3); }
  k.t('volca sample', 390, 191, 14, { c: r, st: 'normal', w: 700 }); k.t('DIGITAL SAMPLE SEQUENCER', 398, 210, 7, { c: r, st: 'normal', w: 500 }); k.ln([[180, 225], [1090, 225]], 0.3, '#8f9393');
  k.t('ANALOGUE ISOLATOR', 293, 240, 10); k.t('BASS', 238, 260, 10); k.t('TREBLE', 349, 260, 10); k.ln([[224, 270], [262, 270], [270, 278], [278, 300]], 0.3); k.ln([[262, 300], [272, 278], [282, 270], [304, 270], [314, 278], [323, 300]], 0.3); k.ln([[307, 300], [315, 278], [323, 270], [368, 270]], 0.3);
  k.cut([236, 347], 316, 12.8, two ? {} : { c: '#7b7f82', face: '#9ea2a4' }); k.disp(218, 368, 370, 443, two ? 'LIVE' : '', { bg: two ? '#4a1420' : '#160b0e', ghost: two ? '#631d2a' : '#2b1a1e' });
  k.box(398, 226, 727, 454, { f: G }); const X = [435, 520, 604, 688]; [[268, 241, 'SAMPLE|START POINT|LENGTH|HI CUT'], [334, 307, 'SPEED|EG INT|ATTACK|DECAY'], [400, 373, 'LEVEL|PAN|ATTACK|DECAY']].forEach(([y, l, q], n) => { X.forEach((x, i) => (n || i ? k.kn(x, y, { lit: lit(n * 4 + i), c: '#7d7c76' }) : k.kb(x, y))); k.row(X, l, q, 10, K); }); k.t('SAMPLE', 562, 280, 10, K); k.t('PITCH', 562, 346, 10, K); k.t('AMP', 562, 411, 10, K); k.t('STEP PROGRAMMABLE PARAMETERS', 562, 440, 10, K);
  k.row([774, 858, 943, 1027], 239, 'TEMPO|SWING|REVERB MIX|VOLUME', 10); k.kn(773, 268, { m: beat() }); k.kb([857, 942, 1026], 268); k.box(737, 295, 1069, 454, { f: G }); p2(k, K, WH);
}, (k) => {
  const X = R(237, 1031, 16), D = '#7b807f'; for (const [a, b] of [[218, 416], [429, 628], [641, 840], [852, 1052]]) k.ln([[a, 480], [b, 480]], 0.7, D); pads(k, X, 485, 554, 41, () => [D]); X.forEach((x, i) => { k.t(two || i < 10 ? 'M' : 'S', x, 530, 8.5); k.t(String(two || i < 10 ? i + 1 : i - 9), x, 541, 8.5); });
  steps(k, X, 495, RED, 0.8, chase(16, { prog: [0, 3, 4, 7, 8, 11, 13] })); k.brk('PART', 475, 562, 218, 735, 8); k.t('LOOP', X[10], 562, 8); k.brk('MOTION SEQ', 845, 562, 798, 892, 8); k.brk('CLEAR', 978, 562, 904, 1051, 8); k.row(X, 571, '1|2|3|4|5|6|7|8|9|10|ON/OFF|ON/OFF|CLEAR|ACT.STEP|PART|ALL', 8); k.brk('ALT', 686, 571, 668, 704, 8); steps(k, X, 583);
});
/** the button block of both sample models */
function p2(k, K, WH) {
  const X = [773, 858, 942, 1027]; k.p.ink = '#17181a'; k.ln([[778, 302], [768, 308], [778, 314]]); k.t('PART', 816, 308, 10); k.ln([[853, 302], [863, 308], [853, 314]]); k.t('MUTE', 942, 307, 10); k.row(X, 323, 'REVERSE|REVERB|SOLO', 9, WH); k.tag('FUNC', 1027, 318, 9.5, '#6c7073', '#f4f4f2', 58);
  k.row(X, 377, 'MEMORY|STEP MODE', 10); k.pr(942, 1027, 376); k.row(X, 434, 'WRITE|STEP JUMP|ACTIVE STEP|STEP REC', 9, WH); k.bt(X, 347, 56, 29, 0, { f: '#f6f7f8' }); k.bt(X, 405, 56, 29, ['', '', '#ff3b30', '#ff3b30'], { f: ['#f6f7f8', '#f6f7f8', '#ffb0a8', '#ffb0a8'], lit: [0, 0, 0.4, 0.4] }); k.p.ink = '#6c7073';
}
sample('sample', 0); sample('sample2', 1);

// ---------------------------------------------------------------- volca kick
volca('kick', [49, 77, 1169, 702], { plate: '#0b0b0d', ink: '#f3f3f0', floor: '#0b0b0d', hgt: 46, v1: 0.9 }, (k) => {
  const D = '#0b0b0d', L = '#f3f3f0'; k.screws(86, 1184, 121, 519, '#5b5e61'); k.pwr(140, 226, 154, 112, { edge: '#33353a' }); k.io(847, 180, [956, 1029, 1102], 153, 112); k.korg(147, 222, 30); k.t('volca kick', 1073, 226, 21, { st: 'normal', w: 700 }); k.t('ANALOGUE KICK GENERATOR', 1073, 251, 9, { st: 'normal', w: 500 });
  k.t('PULSE', 421, 123, 14); k.t('AMP', 635, 123, 14); k.row([367, 474, 581, 688], 145, 'COLOUR|LEVEL|ATTACK|DECAY', 13); k.kn([367, 474, 581, 688], 194, { ticks: 1, lit: 0, c: '#97957f' }); k.ln([[528, 137], [528, 224]]);
  k.box(336, 251, 762, 431, { s: L, lw: 0.55, r: 0.8 }); k.box(442, 240, 656, 262, { f: D }); k.t('MS-20 RESONATOR', 549, 252, 18); k.row([129, 269, 382, 566, 701, 808, 915, 1022, 1129], 289, 'DRIVE|TONE||BEND|TIME|ACCENT|SWING|TEMPO|VOLUME', 14); k.t('PITCH', 382, 278, 14); k.tag('OCTAVE', 442, 278, 9.5, D, L, 62);
  k.cut([129, 269, 1131], 357, 12.4, { ticks: 1 }); k.cut([566, 700], 357, 12.4); k.cut(414, 357, 20); k.kb([808, 915], 357, 1); k.kn(1022, 357, { ticks: 1, m: beat() }); k.disp(103, 420, 298, 517, 'A.StP', { bg: '#230b14', ghost: '#3a1420' });
  k.pr(380, 487, 447); k.row([594, 702, 808, 916, 1023], 448, 'STEP MODE|TOUCH FX|ACCENT|ACTIVE STEP|MEMORY', 13); k.tag('FUNC', 1130, 445, 11, D, L, 48);
  k.bt([380, 487, 594, 701, 809, 915, 1022, 1130], 480, 73, 37, ['#0c0c0e', '#0c0c0e', '#0c0c0e', '#0c0c0e', '', '', '', '#0c0c0e'], { f: ['#f08a8a', '#f08a8a', '#b9c6d2', '#b9c6d2', '#f6f8fa', '#ffe9e4', '#f6f8fa', '#b9c6d2'], lit: [0.6, 0.6, 0, 0, 0, 0.7, 0, 0] });
  k.tag('SLIDE', 806, 518, 11, D, L, 50); k.tag('BEND REVERSE', 914, 518, 11, D, L, 106); k.tag('WRITE', 1023, 518, 11, D, L, 56); k.ln([[831, 518], [861, 518]]); k.ln([[967, 518], [995, 518]]); k.ln([[1051, 518], [1130, 518], [1130, 505]]);
}, (k) => {
  const X = R(132, 1136, 16), dark = [1, 4, 6, 9, 11, 13], L = '#f4f4f1', c = (i) => ({ c: dark.includes(i) ? L : '#17181a' }); for (const [a, b] of [[105, 358], [372, 626], [640, 893], [908, 1162]]) k.ln([[a, 564], [b, 564]], 0.45);
  pads(k, X, 571, 656, 54, (i) => (dark.includes(i) ? ['#0a0a0b', 0, '#d9dad8'] : [L])); X.forEach((x, i) => { k.t(String(i + 1), x, 603, 12, c(i)); k.row([x], 639, '1/4|1/2|1/1|4/3|2/1|3/1|1 OCT UP|2 OCT UP|SUSTAIN|ON/OFF|CLEAR|ACT. STEP|ACCENT|SLIDE|BEND/nREVERSE|ALL'.split('|')[i], 10, c(i)); });
  steps(k, X, 581, RED, 0.85, chase(16, { prog: [0, 4, 8, 12, 14] })); k.brk('ROLL', 299, 670, 105, 493, 11); k.t('MOTION SEQUENCE', 767, 670, 11); k.brk('CLEAR', 1002, 670, 841, 1162, 11); steps(k, X, 691, RED, 0.85);
});

// ---------------------------------------------------------------- volca drum
volca('drum', [64, 63, 1152, 692], { plate: '#1a1b1d', ink: '#efe0c2', floor: '#e3cfa8', tink: '#1b1a18', hgt: 39, metal: 0.12 }, (k, p) => {
  const S = '#d6b58a', D = '#17181a', C = '#efe0c2'; p.poly([[640, 74], [1206, 74], [1206, 517], [569, 517], [641, 317], [614, 232], [640, 210]].map(([x, y]) => [k.X(x), k.Y(y)]), S); for (const [x, y, r] of [[706, 277, 14], [813, 277, 14], [760, 367, 14], [760, 305, 25]]) p.ring(k.X(x), k.Y(y), r, 'rgba(120,88,50,.35)', 0.2);
  k.screws(95, 1184, 103, 500, '#4d5053'); k.pwr(150, 237, 138, 97, { edge: '#33353a' }); p.ink = D; k.io(840, 165, [957, 1029, 1101], 138, 98);
  // display
  k.box(373, 74, 641, 216, { f: '#17181a', r: 1.2 }); k.box(386, 82, 630, 203, { f: '#0c0c0d', s: '#2d2f33', r: 1 }); k.box(396, 99, 622, 192, { f: '#0d0705', r: 0.8 }); const O = '#ff9a3c', H = '#f7dca0'; p.seg7(k.X(444), k.Y(107), 'EdtStEP'.slice(0, 3), 2.7, 3, 4.1, O); p.seg7(k.X(528), k.Y(107), 'StEP', 2.7, 3, 4.1, O);
  k.both(() => { k.ln([[402, 129], [616, 129]], 0.25, O); k.row([416, 416, 420], 140, 'SRC', 10, { c: H }); k.t('MOD', 416, 158, 10, { c: H }); k.t('EG', 420, 176, 10, { c: H }); for (const [y, a] of [[140, ['sine', 'saw', 'pul']], [158, ['ramp', 'sine', 'rnd']], [176, ['tri', 'ramp', 'rnd']]]) a.forEach((q, i) => k.wave(q, 442 + i * 25, y, 1.1, 0.3, H)); for (const y of [140, 158, 176]) k.box(432, y - 8, 452, y + 8, { s: O, lw: 0.25 }); for (const x of [508, 515, 522]) k.ln([[x - 3, 140], [x + 3, 158], [x - 3, 176]], 0.3, O); for (const q of [1, -1, 0.5, -0.5]) k.ln(R(545, 607, 40).map((x) => [x, 158 + q * 15 * Math.sin((x - 545) / 9.9)]), 0.25, '#ff6a2c'); });
  // left, on black
  p.ink = C; k.t('LEVEL', 182, 241, 12); k.tag('VALUE', 226, 241, 11, D, C, 44); k.row([311, 417], 241, 'AMOUNT|RATE', 12); k.t('SELECT', 496, 241, 12); k.tag('PARAM', 547, 241, 11, D, C, 48); k.t('MOD', 366, 264, 12); k.t('EG', 366, 354, 12); k.row([206, 311, 417, 523], 332, 'PITCH|ATTACK|RELEASE|SEND', 12); for (const y of [277, 368]) k.ln([[311, y], [417, y]]); k.ln([[523, 368], [622, 368]]);
  for (const [x, y] of [[206, 277], [311, 277], [417, 277], [523, 277], [206, 368], [311, 368], [417, 368], [523, 368]]) p.ring(k.X(x), k.Y(y), 4.5, C, 0.5); k.kb([206, 523], 277); k.kn([311, 417], 277, { lit: 0 }); k.kn([206, 311, 417, 523], 368, { lit: 0 });
  k.korg(163, 457, 30, '#e6cf9f'); k.tag('EDIT/STEP', 312, 426, 11, D, C, 72); k.row([417, 523], 426, 'ACT. STEP|LAYER 1/2', 12); k.bt([312, 417, 523], 459, 71, 38, '#8e98a5', { f: ['#ffd6d2', '#d3dde6', '#d3dde6'], lit: [0.6, 0, 0] }); k.tag('SLICE', 417, 492, 11, D, C, 71); k.tag('ACCENT', 523, 492, 11, D, C, 71); k.ln([[312, 484], [312, 492], [381, 492]]); k.ln([[453, 492], [487, 492]]);
  // right, on copper
  p.ink = D; k.row([945, 1038, 1132], 199, 'SWING|TEMPO|VOLUME', 12); k.kb([945, 1132], 235); k.kn(1039, 235, { m: beat() }); k.row([706, 812], 241, 'DECAY|BODY', 12); k.t('WAVE', 759, 269, 12); k.t('GUIDE', 759, 286, 12); k.t('TUNE', 757, 332, 12); k.ln([[728, 292], [760, 306], [792, 292]], 0.6); k.ln([[760, 306], [760, 322]], 0.6); k.kn([706, 813], 277, { lit: 0 }); k.kn(760, 368, { lit: 0 });
  k.t('volca drum', 1063, 328, 22, { st: 'normal', w: 700 }); k.t('DIGITAL PERCUSSION SYNTHESIZER', 1055, 354, 9, { st: 'normal', w: 600 }); k.row([708, 813], 426, 'STEP JUMP|MUTE', 12); k.pr(919, 1024, 426); k.tag('FUNC', 1130, 426, 11, D, 0, 60); k.bt([708, 814, 919, 1024, 1130], 459, 71, 38, '#111214', { f: ['#c3d0dc', '#c3d0dc', '#ffc2bc', '#c3d0dc', '#c3d0dc'], lit: [0, 0, 0.6, 0, 0] }); k.row([708, 813, 919, 1024], 492, 'LOAD KIT|SAVE KIT|LOAD PRG.|SAVE PRG.', 11); for (const [a, b] of [[741, 782], [845, 882], [957, 988]]) k.ln([[a, 492], [b, 492]]); k.ln([[1061, 492], [1130, 492], [1130, 484]]);
}, (k) => {
  const X = R(146, 1136, 16), I = { c: '#f3ead6' }; k.box(64, 686, 1216, 720, { f: '#0d0d0f' }); pads(k, X, 543, 655, 60, (i) => (i % 4 ? ['#6b6f75'] : ['#101113'])); X.forEach((x, i) => { k.t(String(i + 1), x, 583, 15, { ...I, w: 500 }); k.row([x], 639, '||||||||LAYER|PATTERN|TUBE/nSTRING|ON/OFF|CLR PART|CLR ALL|PART|ALL'.split('|')[i], 10, I); });
  steps(k, X, 559, RED, 0.85, chase(16, { prog: [0, 3, 6, 10, 12, 15] })); k.brk('PARTS', 311, 668, 117, 505, 10); k.t('COPY', 542, 668, 10); k.t('CHOKE', 608, 668, 10); k.brk('RANDOMIZE', 707, 668, 645, 769, 10); k.t('MODEL', 806, 668, 10); k.brk('MOTION', 938, 668, 843, 1034, 10); k.brk('CLEAR', 1103, 668, 1041, 1165, 10); steps(k, X, 696);
});

// ---------------------------------------------------------------- volca nubass
volca('nubass', [28, 22, 1230, 743], { plate: '#111214', ink: '#f0f1f2', floor: '#0b0b0d', hgt: 46 }, (k, p) => {
  const g = p.g, B = [k.X(38), k.Y(40), k.X(645), k.Y(510)].map((v, i) => (i % 2 ? p.Y(v) : p.X(v))), G = g.createLinearGradient(B[0], 0, B[2], 0); G.addColorStop(0, '#1f3f88'); G.addColorStop(0.55, '#19326f'); G.addColorStop(1, '#111214'); g.fillStyle = G; g.fillRect(B[0], B[1], B[2] - B[0], B[3] - B[1]);
  k.screws(62, 1218, 68, 489, '#4d5053'); k.pwr(119, 212, 107, 65, { edge: '#050506' }); k.io(849, 130, [973, 1051, 1129], 100, 58);
  // tube
  k.box(362, 38, 644, 168, { f: '#0a0b10', r: 5 }); k.box(376, 52, 628, 160, { f: '#07091a', s: '#5a6070', lw: 0.5, r: 8 }); const U = '#4a5cff'; k.both(() => { for (const [a, b, c, d] of [[421, 84, 435, 96], [442, 84, 456, 96], [543, 84, 568, 95]]) k.box(a, b, c, d, { f: U }); k.ln([[444, 110], [462, 110], [462, 128], [444, 128]], 0.6, U); k.ln([[474, 132], [474, 114], [500, 114], [500, 132], [512, 132], [512, 114], [534, 114], [534, 132]], 0.8, '#7d8cff'); k.box(546, 108, 574, 124, { s: U, lw: 0.5 }); k.ln([[586, 84], [586, 134]], 0.8, U); }); p.halo(p.X(k.X(505)), p.Y(k.Y(118)), 13, 'rgba(60,80,255,.4)');
  k.box(392, 60, 612, 78, { f: 'rgba(255,255,255,.16)', r: 2 });
  k.t('VACUUM TUBE OSCILLATOR', 208, 190, 13); k.row([109, 208, 306], 210, 'PITCH|SATURATION|LEVEL', 12); k.kn([109, 208, 307], 244, { lit: 0 }); k.t('SUB OSC', 257, 284, 12); k.ln([[208, 276], [208, 284], [226, 284]], 0.5); k.ln([[289, 284], [308, 284], [308, 276]], 0.5);
  k.t('VOLTAGE CONTROLLED FILTER', 629, 187, 13); k.row([457, 603, 676, 825], 206, 'CUTOFF|PEAK|ATTACK|DECAY', 12); k.tag('LFO RATE', 738, 206, 11, '#f0f1f2', 0, 66); k.cut(455, 292, 19.5); k.cut(605, 290, 12); k.kn([713, 825], 243, { lit: 0 }); k.t('EG INT', 682, 301, 12); k.tag('LFO INT', 736, 301, 11, '#f0f1f2', 0, 56); k.t('ACCENT', 826, 301, 12); k.kn([713, 825], 339, { lit: 0 }); k.ln([[362, 218], [362, 366]], 0.6); k.ln([[898, 213], [898, 362]], 0.6);
  k.row([969, 1041, 1168], 203, 'DRIVE|TEMPO|VOLUME', 12); k.tag('SWING', 1093, 202, 11, '#f0f1f2', 0, 48); k.kb([970, 1171], 243); k.kn(1069, 243, { m: beat() }); k.t('TONE', 970, 300, 12); k.kb(970, 339); k.korg(1151, 327, 32); k.t('volca nubass', 199, 337, 24, { st: 'normal', w: 700 }); k.t('VACUUM TUBE SYNTHESIZER', 197, 363, 11, { st: 'normal', w: 500 });
  k.disp(81, 385, 284, 485, 'ACnt.', { bg: '#160a0e', ghost: '#331219' }); k.pr(372, 485, 408); k.row([597, 710, 823, 935, 1048], 407, 'STEP MODE|TRANSPOSE|ACCENTS|SLIDES|MEMORY', 12); k.tag('FUNC', 1161, 403, 11, '#f0f1f2', 0, 64);
  k.bt([374, 485, 598, 711, 823, 936, 1048, 1161], 442, 74, 38, ['#0f0f11', '#0f0f11', '#0f0f11', '#a3b2c0', '#a3a9b4', '#a3b2c0', '#0f0f11', '#0f0f11'], { f: ['#ffaaa8', '#ffaaa8', '#c6d3df', '#c6d3df', '#ffaaa8', '#c6d3df', '#c6d3df', '#c6d3df'], lit: [0.7, 0.7, 0, 0, 0.7, 0, 0, 0] });
  k.row([373, 485, 598, 710, 823, 935, 1048], 478, 'STEP JUMP|STEP REC|ACT. STEP|RAND.|RAND.|RAND.|WRITE', 11); for (const [a, b] of [[414, 449], [523, 559], [636, 686], [734, 800], [847, 912], [961, 1022]]) k.ln([[a, 478], [b, 478]]); k.ln([[1073, 475], [1161, 475], [1161, 467]]);
}, (k) => {
  const X = R(114, 1169, 16), wh = [1, 4, 6, 9, 11, 13]; for (const [a, b] of [[84, 356], [365, 637], [646, 918], [927, 1201]]) k.ln([[a, 531], [b, 531]], 0.5); pads(k, X, 538, 635, 63, (i) => [wh.includes(i) ? '#f4f5f6' : '#5b6268']); X.forEach((x, i) => k.t(String(i + 1), x, 613, 15, { w: 500, c: wh.includes(i) ? '#17181a' : '#f0f1f2' }));
  steps(k, X, 554, RED, 0.85, chase(16, { prog: [0, 2, 5, 8, 10, 14] })); k.row(X, 653, '||AMP|PITCH|CUTOFF|ON/OFF|ON/OFF|<<|>>|ON/OFF|CLEAR|TRANSPOSE|ACCENTS|SLIDES|ACT. STEP|ALL', 10); for (const i of [0, 1]) { k.box(X[i] - 24, 641, X[i] - 1, 661, { f: '#e6e8ea' }); k.wave(i ? 'tri' : 'saw', X[i] - 12, 651, 1.4, 0.4, '#0b0b0d'); k.wave('sq', X[i] + 13, 651, 1.5, 0.4); }
  k.t('VTO WAVE', X[0], 671, 10); k.t('LFO WAVE', X[1], 671, 10); k.brk('LFO TARGET', X[3], 671, 222, 430, 10); k.t('LFO SYNC', X[5], 671, 10); k.t('SUSTAIN', X[6], 671, 10); k.brk('SHIFT', 641, 671, 574, 708, 10); k.brk('MOTION', 782, 671, 715, 849, 10); k.brk('CLEAR', 1028, 671, 856, 1201, 10); steps(k, X, 700);
});

// ---------------------------------------------------------------- volca modular
volca('modular', [23, 14, 1232, 739], { body: '#151a3c', plate: '#eceeec', ink: '#1b2b48', floor: '#1b2b48', tink: '#f3f4f2', wall: '#141b52', hgt: 39, v1: 0.92 }, (k, p) => {
  const N = '#1b2b48', L = '#eceeec', E = '#17181b', bx = k.box;
  /** pin header with n x m holes on a plate that is white on the left and navy from column d on */
  const hd = (x, y, n, m = 1, d = 9, dot) => { const w = n * 14 + 8, h = m * 17 + 6, a = x - w / 2, b = y - h / 2; if (dot) p.dot(k.X(dot[0]), k.Y(dot[1]), 1.7, dot[2] ? N : L).ring(k.X(dot[0]), k.Y(dot[1]), 1.7, N, 0.3); bx(a - 7, b - 7, a + w + 7, b + h + 7, { f: L, s: N, lw: 0.35 }); if (d < n) bx(a + 4 + d * 14, b - 7, a + w + 7, b + h + 7, { f: N }); p.b(k.X(x), k.Y(y), w / k.s, h / k.s, { c: E, t: 5, m: steady, frame: CLR }); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) p.b(k.X(a + 11 + i * 14), k.Y(b + 11.5 + j * 17), 0.9, 0.9, { c: '#5c6066', t: 5.1, m: steady, frame: CLR }), p.jacks.push({ m: p.at(p.X(k.X(a + 11 + i * 14)), p.Y(k.Y(b + 11.5 + j * 17))), r: 0.9, z: 5, lab: `${Math.round(x)},${Math.round(y)}:${i}${j ? 'b' : ''}` }); };
  const ic = (q, x, y, w = 26) => { bx(x - w / 2, y - 8, x + w / 2, y + 8, { f: N }); k.wave(q, x, y, 1, 0.35, L); };
  k.screws(63, 1218, 58, 479); k.pwr(121, 216, 93, 51, { c: '#1d2c66', edge: '#101a40' }); k.jack([901, 977, 1054, 1130], 97); k.row([859, 1018], 54, 'CV-IN|IN–SYNC–OUT', 12); k.phones(1130, 50); for (const [x, f] of [[901, 0], [977, 0], [1054, 1], [1130, 1]]) f ? p.ring(k.X(x), k.Y(97), 5, N, 1) : p.ring(k.X(x), k.Y(97), 5.1, N, 0.35); k.ln([[846, 97], [868, 97]]);
  // links between the modules
  k.ln([[318, 122], [318, 160], [388, 145], [388, 110]]); k.ln([[190, 190], [190, 222], [150, 232]]); k.ln([[206, 190], [206, 275], [222, 296]]); k.ln([[222, 190], [222, 222], [262, 242]]); k.ln([[428, 190], [428, 226]]); k.ln([[460, 190], [502, 235], [492, 300], [460, 326]]); k.ln([[556, 190], [556, 226]]); k.ln([[588, 190], [630, 235], [620, 300], [590, 326]]); k.ln([[1062, 190], [1070, 218], [1028, 236]]); k.ln([[713, 362], [740, 376], [752, 360]]);
  k.t('CLOCK', 318, 51, 13); k.kn(318, 93, { ticks: 1, m: beat() }); k.t('56', 293, 126, 10); k.t('240', 346, 126, 10); bx(400, 57, 497, 72, { f: N }); k.t('/4 /3 /2', 429, 65, 10, { c: L }); k.wave('pul', 466, 65, 0.9, 0.3, L); k.wave('sq', 487, 65, 0.7, 0.3, L); hd(437, 95, 7, 1, 4);
  k.t('WOGGLE', 583, 54, 13); hd(565, 96, 2, 2, 1, [540, 73]); ic('sq', 522, 112, 20); bx(596, 68, 618, 122, { f: N }); k.wave('rnd', 607, 82, 1, 0.3, L); k.wave('sine', 607, 108, 1, 0.3, L); p.led(k.X(633), k.Y(78), '#ff5a5a', true, 1.7, beat(0, 2, 0.2)).led(k.X(633), k.Y(113), '#ff5a5a', true, 1.7, beat(1, 4, 0.2));
  k.t('SPLIT', 729, 54, 13); hd(729, 96, 3, 2, 2); hd(828, 97, 1, 2, 0, [812, 72, 1]); ic('sq', 796, 113, 20); k.t('SOURCE', 222, 141, 13); hd(214, 170, 6, 1, 4, [274, 186, 1]); ic('sq', 167, 201); ic('tri', 246, 201);
  k.t('FUNCTIONS', 507, 138, 13); hd(443, 172, 3); hd(571, 172, 3); ic('sq', 420, 201); ic('pul', 548, 201); k.t('DUAL LPG', 760, 139, 13); hd(706, 172, 3, 1, 2, [674, 157]); hd(835, 172, 3, 1, 2, [802, 157]); p.dot(k.X(733), k.Y(188), 1.6, N).dot(k.X(862), k.Y(188), 1.6, N); k.t('SPACE OUT', 1078, 144, 13); hd(1062, 175, 3, 1, 2, [1030, 158]); p.dot(k.X(1096), k.Y(189), 1.6, N);
  // printed fans behind the knobs
  const fan = (x, y, r, a, b) => k.arc(x, y, r, a, b, 1, N); fan(278, 250, 9.2, -2.2, 0); fan(214, 340, 9.2, -2.8, 0); fan(706, 253, 9.4, -2.6, 0); fan(835, 253, 9.4, -2.6, 0); fan(1132, 253, 8.8, -2.5, 0); p.dot(k.X(1000), k.Y(246), 6, N).ring(k.X(999), k.Y(248), 5.1, L, 0.3); for (const x of [706, 835]) k.arc(x, 253, 7.2, -1.5, 0, 0, L, 0.35); for (const a of [-1.9, -1.55, -1.2, -0.85, -0.5]) { const q = (x, y, r) => [x + Math.cos(a) * r * k.s, y + Math.sin(a) * r * k.s]; k.ln([q(278, 250, 4), q(278, 250, 9.4)], 0.35, L); }
  k.kn([150, 278], 250); k.kn(214, 342); k.kn([443, 571], 253); k.kn([443, 571], 342); k.kn(706, 253); k.kn(835, 253, { lit: 0 }); k.kn(996, 253, {}); k.kb(1132, 253); k.kb(770, 344);
  k.row([149, 278, 443, 571, 707, 835, 1004, 1132], 293, 'RATIO|MOD|ATTACK|SHAPE|CUTOFF|CUTOFF|AMOUNT|VOLUME', 13); k.row([213, 442, 571], 382, 'FOLD|RELEASE|TIME', 13); k.tag('MICROTUNE', 1005, 316, 12, L, N, 88); for (const [q, x, y] of [['2:1', 149, 216], ['1:1', 108, 244], ['3:1', 193, 244], ['1:2', 107, 267], ['1:4', 118, 286], ['4:1', 181, 286]]) k.t(q, x, y, 10);
  for (const [x, y] of [[443, 253], [571, 253], [443, 342], [571, 342]]) for (const d of [-1, 1]) p.poly([[x + d * 32, y + 6], [x + d * 47, y + 6], [x + d * (y < 300 ? 36 : 44), y - 6]].map(([a, b]) => [k.X(a), k.Y(b)]), N);
  hd(694, 344, 1, 3); bx(716, 309, 735, 351, { f: N }); k.t('a', 726, 319, 11, { c: L }); k.t('b', 726, 341, 11, { c: L }); bx(790, 310, 810, 328, { f: N }); k.t('c', 800, 318, 11, { c: L }); hd(848, 339, 1, 2, 0); bx(870, 309, 928, 365, { f: N }); k.t('a+bxc', 899, 326, 12, { c: L }); k.t('a–bxc', 899, 350, 12, { c: L });
  for (const x of [442, 571]) { hd(x, 411, 3, 1, 0); bx(x - 36, 434, x + 36, 450, { f: N }); k.t('+     –', x - 9, 441, 12, { c: L }); k.wave('pul', x + 24, 442, 1, 0.3, L); }
  k.korg(1166, 349, 32); k.t('volca modular', 220, 421, 25, { st: 'normal', w: 700 }); k.t('MICRO MODULAR SYNTHESIZER', 187, 448, 10, { st: 'normal', w: 500 }); k.pr(825, 937, 399); k.t('MEMORY', 1050, 400, 12); k.tag('FUNC', 1161, 400, 11, N, 0, 64);
  k.bt([825, 938, 1050, 1161], 435, 76, 40, '#24426e', { f: ['#ffb9bc', '#c6dbea', '#c6dbea', '#c6dbea'], lit: [0.4, 0, 0, 0] }); k.row([825, 938, 1050], 470, 'ACT. STEP|STEP REC.|WRITE', 12); k.ln([[864, 470], [899, 470]]); k.ln([[977, 470], [1022, 470]]); k.ln([[1076, 470], [1162, 470], [1162, 463]]);
}, (k) => {
  const X = R(111, 1169, 16), wh = [1, 4, 6, 9, 11, 13], I = '#f3f4f2', c = (i) => ({ c: wh.includes(i) ? '#1b2b48' : I }); X.forEach((x, i) => { const w = wh.includes(i); k.box(x - 31, 533, x + 31, w ? 609 : 623, { f: w ? '#f6f6f3' : '#a31d3d', r: 1 }); k.t(String(i + 1), x, 559, 16, c(i)); });
  const L = '|||CLEAR|DOWN|UP|NOTE|ACT. STEP|MICRO-/nTUNING|LONG|BOUNCE|STOCH.|ON / OFF|CLEAR|ACT. STEP|ALL'.split('|'); X.forEach((x, i) => L[i] && k.row([x], i === 8 ? 603 : 596, L[i], 10, c(i))); k.tag('EDIT', X[2], 596, 10, '#a31d3d', I, 28);
  k.t('SCALE', X[0], 634, 10); k.t('TONIC', X[1], 634, 10); k.brk('MICROTUNING', 287, 635, 220, 355, 10); k.brk('OCTAVE', 429, 635, 362, 496, 10); k.brk('RANDOMIZE', 606, 635, 503, 709, 10); k.t('GATE', X[9], 635, 10); k.brk('MODE', 853, 635, 785, 920, 10); k.brk('MOTION', 993, 635, 927, 1061, 10); k.brk('CLEAR', 1134, 635, 1068, 1201, 10);
  k.row(X, 666, '||CHROMA|MAJOR|minor|HARM.m.|MELO.m.|DORIAN|PHRYG.|LYDIAN|EXOTIC1|EXOTIC2|JAPANESE|m.PENTA.|M.PENTA.|REVERSE', 9.5); k.ln([[88, 633], [76, 633], [76, 664], [226, 664]]); steps(k, X, 650, '#ff4a5a', 0.9);
});
