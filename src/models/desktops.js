// Behringer Crave, Edge, Grind and Spice: one flat case with wooden ends, a patch bay and a black panel.
// x and y are positions in straight-on product photos (1280 px wide).
import { R, beat, chase, lfo, steady } from './kit.js';

export const DESKTOPS = {};
const FF = '"Archivo Variable", sans-serif', W = '#f0f1ef', RED = '#ff2f2a', RIM = '#f0354a', GREY = '#8d9194', YEL = '#ffc83a';

/** double-line lettering of the product names; every letter is one unit wide and high */
const LOGO = {
  C: [[[1, 0], [0, 0], [0, 1], [1, 1]]], R: [[[0, 1], [0, 0], [1, 0], [1, 0.56], [0.36, 0.56]], [[0.5, 0.56], [1, 1]]], A: [[[0, 1], [0.62, 0], [1.02, 1]]], V: [[[0, 0], [0.42, 1], [1, 0]]],
  E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [1, 0.5]]], D: [[[0, 0], [1, 0], [1, 1], [0, 1]], [[0, 0], [0, 1]]], G: [[[1, 0], [0, 0], [0, 1], [1, 1], [1, 0.52], [0.5, 0.52]]], I: [[[0, 0], [0, 1]]], N: [[[0, 1], [0, 0], [0.12, 0], [0.88, 1], [1, 1], [1, 0]]],
  P: [[[0, 1], [0, 0], [1, 0], [1, 0.56], [0.34, 0.56]]], S: [[[1, 0], [0, 0], [0, 0.5], [1, 0.5], [1, 1], [0, 1]]],
};
/** x, y, w, h in mm */
const logo = (p, s, x, y, w, h, c, bg) => {
  const g = p.g, n = [...s].reduce((a, q) => a + (q === 'I' ? 0.02 : 1), 0), lw = h * 0.25, gap = h * 0.36, u = (w - lw - gap * (s.length - 1)) / n; g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
  for (const [c2, l] of [[c, lw], [bg, lw * 0.42]]) { g.strokeStyle = c2; g.lineWidth = l; let o = x + lw / 2; for (const q of s) { for (const path of LOGO[q]) p.round(path.map(([a, b]) => [o + a * u, y + lw / 2 + b * (h - lw)]), h * 0.24); o += (q === 'I' ? 0.02 : 1) * u + gap; } }
  g.restore();
};
/** triangle with the ear; x, y = middle of the triangle, k = its width in mm */
const badge = (p, x, y, k, c, bg) => {
  const g = p.g; g.save(); g.translate(x, y); g.scale(k / 15, k / 15); g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.62; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, 5.4); g.arcTo(-7.7, 5.4, -6.6, 3.6, 1.3); g.arcTo(0, -7.4, 6.6, 3.6, 1.7); g.arcTo(7.7, 5.4, 6, 5.4, 1.3); g.closePath(); g.stroke();
  const el = (u, v, a, b, r, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(u, v, a, b, r, 0, 7); g.fill(); }; el(0.35, 1.05, 2.35, 3.35, 0.62, c); el(-0.2, 0.75, 1.95, 3, 0.62, bg); el(-1.15, 1.75, 0.62, 1.7, 0.75, c); g.restore();
};

/** everything the four panels are made of */
function desk(p, [x0, y0, w, h], look) {
  const { body, strip, line = strip, panel = '#0d0d10', knob, io } = look, g = p.g, X = (x) => ((x - x0) * 100) / w, Y = (y) => ((y - y0) * 100) / h, mx = p.w / w, my = p.l / h, at = (x, y) => [(x - x0) * mx, (y - y0) * my];
  p.bg(body).ink = W;
  /** text; o.w = width in photo pixels, so the lettering always runs as wide as the real one */
  const t = (s, x, y, size = 3.1, o = {}) => { const [a, b] = at(x, y); g.save(); g.font = `${o.b || 600} condensed ${size}px ${FF}`; g.textAlign = o.a || 'center'; g.textBaseline = 'middle'; g.fillStyle = o.c || W; g.translate(a, b + size * 0.04); if (o.w) g.scale((o.w * mx) / g.measureText(s).width, 1); g.fillText(s, 0, 0); g.restore(); };
  const box = (a, b, c, d, o) => p.box(X(a), Y(b), X(c), Y(d), o), ln = (pts, l = 0.42, c = W) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, l);
  /** white label with dark letters */
  const tag = (s, x, y, wd) => { box(x - wd / 2, y - 5.4, x + wd / 2, y + 5.4, { f: W, r: 0.9 }); t(s, x, y + 0.2, 2.55, { c: '#111', b: 700, w: wd - 7 }); };
  /** outlined section with a coloured bar at every y in bars */
  const sec = (a, b, c, d, bars) => { box(a, b, c, d, { s: line, lw: 0.4, r: 1 }); for (const [y, x1 = a, x2 = c] of bars) box(x1, y, x2, y + 15, { f: strip }); };
  const title = (s, x, y, wd) => t(s, x, y, 4, { a: 'left', w: wd, b: 550 });
  /** white marks around a knob; ring joins them with a circle */
  const marks = (x, y, ring, r = 8.9, q = 2) => { const [cx, cy] = at(x, y); g.strokeStyle = W; g.lineWidth = 0.42; g.beginPath(); for (let i = 0; i < 11; i++) { const a = ((-150 + 30 * i) * Math.PI) / 180, s = Math.sin(a), c = -Math.cos(a); g.moveTo(cx + s * r, cy + c * r); g.lineTo(cx + s * (r - q), cy + c * (r - q)); } g.stroke(); if (ring) { g.beginPath(); g.arc(cx, cy, r, (-240 * Math.PI) / 180, (60 * Math.PI) / 180); g.stroke(); } };
  const kn = (x, y, s, lab, { ring, wd, bare } = {}) => { if (!bare) marks(x, y, ring); p.k(X(x), Y(y), { d: 13.6, h: knob, c: '#1b1b1d', line: '#fff', skirt: 0, ticks: 0, shape: 'tap' }); if (s) t(s, x, lab, 3.1, { w: wd }); };
  const mini = (x, y) => p.k(X(x), Y(y), { d: 6.2, h: 9.5, c: '#1b1b1d', line: '#fff', skirt: 0, ticks: 0, shape: 'tap' });
  const tog = (x, y, dx, dy) => p.tog(X(x), Y(y), dx, dy);
  const led = (x, y, c = RED, on = 0, m) => { p.dot(X(x), Y(y), 2.15, '#020202'); if (on || m) p.led(X(x), Y(y), c, !!on, 1.6, m); p.dot(X(x), Y(y), 1.6, '#434548'); p.dot(X(x) - 0.12, Y(y) - 0.25, 0.75, '#5c5f63'); };
  /** black slot that a group of buttons sits in */
  const slot = (a, b, c, d, lit) => { box(a, b, c, d, { f: '#020202', s: lit ? '#6a1210' : '#1d1d20', lw: 0.5, r: 1.6 }); };
  const key = (x, y, wd, hd) => p.cap(X(x), Y(y), wd * mx, hd * my, '', { c: '#2a2a2d', edge: 'rgba(0,0,0,0)', t: 3.4, icon: (q) => { const a = wd * mx, b = hd * my; q.strokeStyle = '#3c3c40'; q.lineWidth = 0.35; q.strokeRect(-a / 2 + 0.6, -b / 2 + 0.6, a - 1.2, b - 1.2); } });
  /** clear red button with its light inside */
  const lit = (x, y, wd, hd, m, rest = 0.7) => {
    const a = wd * mx, b = hd * my, [cx, cy] = at(x, y), glow = (q, k) => { q.save(); q.globalAlpha = k; q.beginPath(); q.roundRect(-a / 2 + 0.9, -b / 2 + 0.9, a - 1.8, b - 1.8, 0.6); q.clip(); const f = q.createRadialGradient(0, -b * 0.1, 0, 0, 0, Math.max(a, b) * 0.72); f.addColorStop(0, '#ffc23c'); f.addColorStop(0.1, '#ff5a34'); f.addColorStop(0.45, '#e02a24'); f.addColorStop(1, '#8a100f'); q.fillStyle = f; q.fillRect(-a / 2, -b / 2, a, b); q.restore(); };
    p.cap(X(x), Y(y), a, b, '', { c: '#4d0e0d', edge: 'rgba(0,0,0,0)', t: 3.4, icon: (q) => glow(q, 0.95), m, rest, lc: '#ff2a1c' }); p.e.save(); p.e.translate(cx, cy); glow(p.e, 0.22); p.e.restore();
  };
  /** black button with a thick coloured rim (Spice) */
  const rim = (x, y, wd, hd, c = GREY, m) => {
    const a = wd * mx, b = hd * my, [cx, cy] = at(x, y); box(x - wd / 2 - 3.4, y - hd / 2 - 3.6, x + wd / 2 + 3.4, y + hd / 2 + 3.6, { f: '#020202', s: '#3a0d0d', lw: 0.3, r: 1.2 });
    p.cap(X(x), Y(y), a, b, '', { c, edge: '#000', t: 3.2, icon: (q) => { q.fillStyle = '#131314'; q.beginPath(); q.roundRect(-a / 2 + 0.95, -b / 2 + 0.95, a - 1.9, b - 1.9, 0.5); q.fill(); } });
    if (c === RIM) { const e = p.e; e.save(); e.translate(cx, cy); e.strokeStyle = c; e.lineWidth = 0.9; e.globalAlpha = 0.75; e.strokeRect(-a / 2 + 0.5, -b / 2 + 0.5, a - 1, b - 1); e.restore(); if (m) p.lamp(cx, cy, 0.25, 2.2, c, m(0, 0.5)); }
  };
  /** switch positions: pulse, triangle, saw */
  const wave = (k, x, y, q = 1) => ln(({ sq: [[-6, 4], [-3, 4], [-3, -4], [3, -4], [3, 4], [6, 4]], tri: [[-4, 4], [0, -4], [4, 4]], saw: [[-3, 4], [-3, -4], [4, 4]] })[k].map(([a, b]) => [x + a * q, y + b * q]), 0.5);
  /** five-pin socket */
  const din = (x, y, s, sy, wd) => { const [cx, cy] = at(x, y), r = 8.1; p.din(X(x), Y(y), r); g.fillStyle = '#08080a'; g.beginPath(); g.arc(cx, cy, r * 0.97, 0, 7); g.fill(); g.fillStyle = '#232326'; g.beginPath(); g.arc(cx, cy, r * 0.74, 0, 7); g.fill(); g.fillStyle = '#050506'; g.fillRect(cx - 1.3, cy - r * 0.76, 2.6, 1.7); for (let i = 0; i < 5; i++) { const a = (i / 4) * Math.PI; g.save(); g.translate(cx - Math.cos(a) * r * 0.46, cy + Math.sin(a) * r * 0.46); g.rotate(i === 2 ? Math.PI / 2 : 0); g.fillStyle = '#030303'; g.fillRect(-1.2, -0.75, 2.4, 1.5); g.fillStyle = '#c9c4b8'; g.fillRect(-1, -0.2, 2, 0.45); g.restore(); } t(s, x, sy, 2.4, { c: io.din, w: wd, b: 700 }); };
  /** row of sockets with their labels: the first n are inputs (outlined), the rest outputs (black) */
  const jacks = (xs, y, ly, names, n, half) => names.split('|').forEach((s, i) => {
    const x = xs[i], inp = i < n; box(x - half, ly - 6, x + half, ly + 6, inp ? { s: io.in, lw: 0.4, r: 0.7 } : { f: '#0b0b0d', r: 0.7 }); g.font = `700 condensed 2.45px ${FF}`; const m = g.measureText(s).width / mx; t(s, x, ly + 0.2, 2.45, { c: inp ? io.in : W, b: 700, w: Math.min(m, half * 2 - 4) }); p.j(X(x), Y(y), '', { r: 4, hex: 3 }).nm(s);
  });
  const inOut = (x, y, half) => { box(x - half, y - 6.6, x + half, y + 6.6, { s: io.in, lw: 0.4, r: 0.7 }); t('IN', x, y - 0.2, 2.6, { c: io.in, b: 700 }); box(x - half, y + 6.6, x + half, y + 20, { f: '#0b0b0d', r: 0.7 }); t('OUT', x, y + 13.6, 2.6, { b: 700 }); };
  const brand = (x, apex, base, wy, wd) => { const [cx, a] = at(x, apex), [, b] = at(x, base); badge(p, cx, a + (b - a) * 0.6, 15, W, panel); const [, c] = at(x, wy); p.word(cx, c, wd * mx, W, 0.085); };
  const name = (s, a, b, c, d, col) => { const [x, y] = at(a, b), [x2, y2] = at(c, d); logo(p, s, x, y, x2 - x, y2 - y, col, panel); };
  const face = (a, b, c, d) => box(a, b, c, d, { f: panel, r: 1.4 });
  return { X, Y, g, t, box, ln, tag, sec, title, marks, kn, mini, tog, led, slot, key, lit, rim, wave, din, jacks, inOut, brand, name, face, at };
}

/** the sockets and the big name on the back; seen from behind, x runs from 0 to 1180 */
const rear = (s, c, sock, x0, y0, bg) => (q) => {
  const g = q.g, m = q.w / 1180, k = q.l / 92, r = (x, y, w, h, f, st) => { g.beginPath(); g.roundRect(x * m, y * k, w * m, h * k, 0.7); g.fillStyle = f; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = 0.4; g.stroke(); } }, t = (a, x, y, z) => { g.font = `700 condensed ${z}px ${FF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(a, x * m, y * k); };
  logo(q, s, x0 * m, y0 * k, 188 * m, 51 * k, c, bg); if (x0 < 100) { badge(q, 591 * m, 39 * k, 15.5, c, bg); q.word(591 * m, 69 * k, 21, c, 0.085); }
  r(881, 18, 46, 41, '#1b1b1d'); for (let i = 0; i < 4; i++) r(886 + i * 10, 32, 8, 14, '#e4e5e6'); r(970, 14, 48, 43, '#0c0c0d', '#b9b2a6'); r(980, 24, 28, 24, '#26262a'); r(1048, 27, 21, 22, '#0d0d0e', '#000'); r(1098, 13, 38, 45, '#0b0b0c'); g.beginPath(); g.arc(1117 * m, 33 * k, 2.6, 0, 7); g.fillStyle = '#2c2c30'; g.fill(); g.beginPath(); g.arc(1117 * m, 33 * k, 0.6, 0, 7); g.fillStyle = '#d5d2ca'; g.fill();
  t('MIDI CHANNEL', 904, 69, 2.2); t('USB', 994, 66, 2.3); t('POWER', 1058, 66, 2.3); t('DC INPUT', 1117, 66, 2.3);
};
const add = (id, size, photo, look, draw) => {
  const { body, wood, word, tall, back } = look;
  DESKTOPS['behringer-' + id] = {
    size, tall, verified: true, draw: (p) => draw(p, desk(p, photo, look)),
    opt: { body, cheeks: [wood, 7.5], block: [2, size[3] + 2.4, 2.6], foot: 3.6, ppm: 8, name: (q) => q.word(60, 7.4, 53, word, 0.075), rear: rear(id.toUpperCase(), back || word, 0, id === 'crave' ? 617 : 30, id === 'crave' ? 26 : 22, body) },
  };
};

// ---------------------------------------------------------------- Crave and Grind have the same sequencer
const sequencer = (p, d, { y, x, knobY, leds, arrows, keys, pads, steps, on }) => {
  const { t, tag, kn, led, slot, key, lit, X, Y } = d; kn(x, knobY, 'TEMPO/GATE LENGTH', y, { wd: 125 }); tag('SWING', x, y + 89, 34);
  const [a, b] = [y + 15, y + 74]; for (const v of [a, b]) slot(keys[0] - 29, v - 14, keys[3] + 28, v + 14);
  keys.forEach((k, i) => { key(k, a, 47, 21); if (i < 3) key(k, b, 47, 21); else lit(k, b, 47, 21, beat(0, 4, 0.35), 0.6); });
  ['HOLD/|REST', 'RESET/|ACCENT', 'ARP|', 'PATTERN|'].forEach((s, i) => { const [u, v] = s.split('|'); t(u, keys[i], y + 36, 2.6); if (v) t(v, keys[i], y + 46.5, 2.6); }); tag('SET END', keys[2], y + 46.5, 43); tag('BANK', keys[3], y + 46.5, 31);
  tag('SHIFT', keys[0], y + 95, 31); t('PAGE', keys[1], y + 95, 2.6); t('PLAY/STOP', keys[2], y + 95, 2.6); t('REC', keys[3], y + 95, 2.6);
  t('OCTAVE/LOCATION', (leds[0] + leds[1]) / 2, y - 4, 2.6, { w: 83 }); const run = chase(8, { div: 8 }); R(...leds, 8).forEach((k, i) => { led(k, y + 15, i ? RED : '#4dff78', i === 0 || i === on, i ? (_, r) => ({ ...run(i, r), rest: r }) : beat(0, 4, 0.35)); t(String(i + 1), k, y + 36, 2.6); });
  const m = (arrows[0] + arrows[1]) / 2; slot(m - 57, b - 14, m + 53, b + 14); key(m - 28, b, 48, 21); key(m + 26, b, 48, 21); tag('KYBD', m - 28, b + 21, 31); tag('STEP', m + 26, b + 21, 31);
  p.poly([[X(arrows[0] - 8), Y(b)], [X(arrows[0] + 7), Y(b - 9)], [X(arrows[0] + 7), Y(b + 9)]], W).poly([[X(arrows[1] + 8), Y(b)], [X(arrows[1] - 7), Y(b - 9)], [X(arrows[1] - 7), Y(b + 9)]], W);
  for (const q of pads) { slot(q[0] - 27, y - 16, q[q.length - 1] + 27, y + 30); for (const k of q) key(k, y + 6.5, 47, 40); }
  const S = R(...steps, 8), seq = chase(8, { base: 0.3 }); slot(S[0] - 28, y + 57, S[7] + 28, y + 105, 1); S.forEach((k, i) => { lit(k, y + 81, 46, 42, (_, r) => ({ ...seq(i, r), rest: r })); t(String(i + 1), k, y + 111, 2.6); });
};

const CRAVE = { body: '#ee7a33', strip: '#434d64', line: '#5a6785', knob: 16.5, wood: '#2b1c19', word: '#2a211d', tall: 47, io: { in: '#17110e', din: '#17110e' } };
add('crave', [320, 164, 28, 28], [45, 30, 1191, 622], CRAVE, (p, d) => {
  const { t, box, sec, title, kn, tog, led, wave, din, jacks, inOut, brand, name, face, tag, X, Y } = d, C = R(130.5, 1151, 8), J = R(285, 1167, 17), O = '#f08a3c';
  din(130, 135, 'MIDI IN', 82, 27); din(212, 135, 'MIDI OUT/THRU', 82, 62);
  jacks(J, 108, 82, 'OSC CV|OSC FM|OSC MOD|VCF CUTOFF|VCF RES|MIX 1|MIX 2|VC MIX|MULTIPLE|MULTIPLE|MULTIPLE|OSC PULSE|OSC SAW|ENV|NOISE|VCA/LINE|PHONES', 9, 26); jacks(J, 162, 136, 'MIX CV|EXT AUDIO|TEMPO|PLAY/STOP|RESET|HOLD|ENV GATE|VCA CV|LFO RATE|LFO TRI|LFO SQU|VC MIX|ASSIGN|KB CV|GATE|VCF', 9, 26); inOut(1167, 138, 15);
  face(55, 187, 1228, 634); sec(59, 192, 637, 473, [[192], [357]]); sec(642, 192, 1223, 473, [[192], [357]]); sec(59, 478, 1223, 630, [[478]]); for (const [x, a, b] of [[1079, 192, 357], [932, 357, 473]]) d.ln([[x, a], [x, b]], 0.5, '#0d0d10'), d.ln([[x, a + 15], [x, b]], 0.4, CRAVE.line);
  title('OSCILLATOR (VCO)', 66, 200, 139); title('FILTER (VCF)', 652, 200, 96); title('OUTPUT (VCA)', 1087, 200, 107); title('ENVELOPE', 66, 365, 79); title('MODULATION', 652, 365, 98); title('UTILITY', 941, 365, 59); title('SEQUENCER', 68, 484, 89);
  'FREQUENCY:69 PULSE_WIDTH:79 OSC_MOD:53 MIX:21 CUTOFF:46 RESONANCE:72 VCF_MOD:51 VOLUME:48'.split(' ').forEach((s, i) => { const [n, w] = s.replace('_', ' ').split(':'); kn(C[i], 262, n, 217, { wd: +w }); });
  t('OSC', 541, 301, 2.5); t('EXT/NOISE', 604, 301, 2.5, { w: 49 }); box(249, 300, 301, 312, { s: W, lw: 0.4, r: 0.8 }); t('3340 VCO', 275, 306, 2.45, { b: 700, w: 44 });
  [[1, 'SHAPE', 36], [2, 'MOD SOURCE', 68, 'ENV/OSC MOD', 62, 'LFO', 1], [3, 'MOD DEST', 53, 'WIDTH', 28, 'FREQ', 1], [4, 'MODE', 30, 'LO', 11, 'HI', 1], [5, 'MOD SOURCE', 68, 'ENV', 18, 'LFO', 1], [6, 'MOD POLARITY', 78, 'POS', 17, 'NEG', 1], [7, 'VCA MODE', 53, 'ENV', 18, 'ON', 1]].forEach(([i, s, w, a, aw, b]) => { const x = C[i]; t(s, x, 321, 2.8, { w }); tog(x, 343, i % 3 === 2 ? -1 : 1, 0); if (a) { t(a, x - 17, 342, 2.5, { a: 'right', w: aw }); t(b, x + 17, 342, 2.5, { a: 'left' }); } }); wave('sq', C[1] - 23, 342); wave('saw', C[1] + 22, 342);
  [['ATTACK', 0, 46], ['DECAY', 1, 38], ['SUSTAIN', 2, 50], ['LFO RATE', 4, 56], ['GLIDE', 6, 34], ['VC MIX', 7, 39]].forEach(([s, i, w]) => kn(C[i], 426, s, 381, { wd: w })); t('SUSTAIN', C[3], 405, 2.8, { w: 45 }); tog(C[3], 427, -1, 0); t('ON', C[3] - 17, 426, 2.5, { a: 'right' }); t('OFF', C[3] + 17, 426, 2.5, { a: 'left' });
  led(760, 396, RED, 1, lfo(8)); t('SHAPE', C[5], 405, 2.8, { w: 36 }); tog(C[5], 427, -1, 0); wave('sq', C[5] - 24, 426); wave('tri', C[5] + 22, 426); t('LO/MIX 1', 1116, 466, 2.4); t('HI/MIX 2', 1183, 466, 2.4);
  for (const x of [96, 166]) p.dot(X(x), Y(301), 1.6, '#5a4a38').dot(X(x), Y(301), 1, '#0a0a0a'); name('CRAVE', 82, 319, 180, 347, O);
  sequencer(p, d, { y: 512, x: 131, knobY: 557, keys: [249, 304, 358, 413], leds: [485, 625], arrows: [485.5, 624], pads: [[725, 780], [889, 945, 1000]], steps: [698, 1081], on: 1 });
  t('POWER', 1164, 508, 2.6, { w: 32 }); led(1163, 529, YEL, 1, () => steady(0, 0.9)); brand(1163, 552, 594, 605, 78);
});

// ---------------------------------------------------------------- Grind
const GRIND = { body: '#42454b', strip: '#e6614c', line: '#d9523e', knob: 14, wood: '#6b3527', word: '#eceded', tall: 44, io: { in: '#eceded', din: '#eceded' } };
/** little pictures of the 2 x 10 oscillator models, about 2.6 mm */
const PICT = [
  (q) => { for (const v of [-0.8, 0.8]) q.pl([[-1.1, v - 0.2], [-0.3, v - 0.2], [0.3, v + 0.3], [1.1, v + 0.3]]); }, (q) => q.sn(1.1, 0.8, 1), (q) => { q.s(-1, -0.7, 1.2, 1.3); q.s(-0.1, -0.1, 1.1, 1.1); }, (q) => { q.pl([[0, 1.2], [0, -1.1]]); for (const v of [-0.6, 0.1, 0.8]) q.pl([[-0.9, v - 0.4], [0, v], [0.9, v - 0.4]]); }, (q) => { for (const v of [-0.7, 0, 0.7]) q.pl([[-1.1, v], [-0.6, v - 0.35], [0, v], [0.6, v - 0.35], [1.1, v]]); },
  (q) => { q.pl([[0.1, -1.1], [0.1, 1.1]]); q.pl([[0.1, 0], [-0.6, 0], [-0.6, 0.8]]); }, (q) => q.el(0, -0.15, 1.1, 0.75, 1), (q) => { q.sn(1.1, 0.4, 1); q.pl([[-1.1, 0], [1.1, 0]]); }, (q) => q.pl([[-1.1, 0.6], [-0.8, -0.8], [-0.3, 0.3], [0, -0.4], [0.4, 0.4], [0.7, 0], [1.1, 0.6]]), (q) => { for (const u of [-0.8, 0, 0.8]) for (const v of [-0.8, 0, 0.8]) q.s(u - 0.25, v - 0.25, 0.5, 0.5, 1); },
  (q) => { for (const [u, v] of [[0, -0.8], [-0.7, 0], [0.7, 0], [0, 0.8]]) q.el(u, v, 0.28, 0.4, 1); }, (q) => q.pl(R(-1.1, 1.1, 12).map((u, i) => [u, (i % 2 ? -1 : 1) * [0.2, 0.5, 0.9, 0.4, 1, 0.3][i % 6]])), (q) => { for (const [u, v] of [[-0.8, -0.6], [0, -0.9], [0.8, -0.4], [-0.4, 0], [0.4, 0.3], [-0.8, 0.7], [0.2, 0.9], [0.9, 0.8]]) q.el(u, v, 0.17, 0.17, 1); }, (q) => { for (const v of [-0.9, -0.3, 0.3, 0.9]) q.pl([[-1.1, v], [1.1, v]]); }, (q) => { q.s(-1.1, -0.6, 0.9, 1.2, 1); q.pl([[-0.2, 0.6], [0.1, -0.5], [0.4, 0.5], [0.7, -0.3], [1.1, 0.4]]); },
  (q) => { q.el(0, -0.1, 0.95, 0.95); q.pl([[-0.7, 1.1], [0.7, 1.1]]); }, (q) => { q.s(-1, -0.4, 2, 1.2); q.pl([[-1, -0.9], [1, -0.4]]); }, (q) => { q.pl([[-1.1, 0], [1.1, 0]]); q.pl([[0, -0.6], [0, 0.6]]); }, (q) => q.fl([[-0.5, -0.9], [0.5, -0.9], [0.85, 1], [-0.85, 1]]), (q) => { q.el(-0.5, 0.3, 0.55, 0.45); q.el(0.6, 0.3, 0.5, 0.45); q.pl([[-1, -0.7], [1, -0.7]]); },
];
const pict = (g, x, y, i, c) => {
  g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.26; g.lineJoin = g.lineCap = 'round'; const path = (a) => { g.beginPath(); a.forEach(([u, v], k) => g[k ? 'lineTo' : 'moveTo'](u, v)); };
  PICT[i]({ pl: (a) => { path(a); g.stroke(); }, fl: (a) => { path(a); g.fill(); }, s: (u, v, w, h, f) => (f ? g.fillRect(u, v, w, h) : g.strokeRect(u, v, w, h)), el: (u, v, a, b, f) => { g.beginPath(); g.ellipse(u, v, a, b, 0, 0, 7); f ? g.fill() : g.stroke(); }, sn: (w, h) => { path(R(-w, w, 14).map((u) => [u, -Math.sin((u / w) * Math.PI) * h])); g.stroke(); } }); g.restore();
};
add('grind', [320, 166, 28, 28], [55, 40, 1172, 608], GRIND, (p, d) => {
  const { t, box, sec, title, kn, mini, tog, led, lit, slot, wave, din, jacks, inOut, brand, name, face, g, at } = d, C = [143, 285, 428, 571, 717, 859, 1001, 1141], J = R(295, 1156, 17);
  din(142, 140, 'MIDI IN', 88, 27); din(224, 140, 'MIDI OUT/THRU', 88, 62);
  jacks(J, 116, 89, 'OSC TIMBRE|OSC HAR|OSC FM|OSC MORPH|VCF IN|VCF CUTOFF|VCF RES|MIX 1|MIX 2|VC MIX|VC MIX|LFO TRI|OSC OUT 1|OSC OUT 2|ENV|VCA/LINE|PHONES', 10, 25.4); jacks(J, 169, 142, 'OSC MODEL|OSC V/OCT|OSC LEVEL|OSC TRIG|TEMPO|PLAY/STOP|RESET|HOLD|ENV GATE|VCA CV|LFO RATE|LFO SQU|NOISE|ASSIGN|KB CV|GATE|VCF', 11, 25.4); inOut(1202, 129, 14);
  face(68, 193, 1215, 631); sec(71, 196, 643, 471, [[196], [358]]); sec(647, 196, 1211, 471, [[196], [358]]); sec(71, 476, 1211, 627, [[476]]); for (const [x, a, b] of [[500, 358, 471], [1071, 196, 358], [931, 358, 471]]) { d.ln([[x, a], [x, b]], 0.9, '#0d0d10'); d.ln([[x, a + 15], [x, b]], 0.45, GRIND.line); }
  title('OSCILLATOR', 79, 204, 93); title('FILTER (VCF)', 656, 204, 93); title('OUTPUT (VCA)', 1079, 204, 103); title('ENVELOPE', 79, 366, 77); title('VIBRATO', 510, 366, 64); title('MODULATION', 656, 366, 96); title('UTILITY', 939, 366, 58); title('SEQUENCER', 80, 484, 88);
  'TIMBRE:43 HARMONICS:69 FREQUENCY:68 MORPH:41 CUTOFF:45 RESONANCE:70 VCF_MOD:49 VOLUME:46'.split(' ').forEach((s, i) => { const [n, w] = s.replace('_', ' ').split(':'); kn(C[i], 265, n, 222, { wd: +w }); });
  t('FM', 357, 243, 2.8); mini(357, 266); t('−', 346, 283, 3); t('+', 368, 283, 3); for (const x of [143, 571]) { d.ln([[x, 299], [x, 318]], 0.45); mini(x, 333); t('−', x - 12, 348, 3); t('+', x + 11, 348, 3); }
  for (const [s, x, m] of [['BANK', 214, beat(0, 8, 0.4)], ['MODEL', 499, beat(4, 8, 0.4)]]) { t(s, x, 297, 2.7); slot(x - 27, 308, x + 27, 357, 1); lit(x, 332, 45, 42, m, 0.7); }
  t('A', 274, 317, 2.7); t('B', 274, 347, 2.7); R(290, 424, 10).forEach((x, i) => { box(x - 6.7, 310.5, x + 6.7, 323.5, { s: W, lw: 0.32, r: 0.5 }); pict(g, ...at(x, 317), i, W); led(x, 332, RED, i === 1); box(x - 6.7, 340.5, x + 6.7, 353.5, { f: W, r: 0.5 }); pict(g, ...at(x, 347), i + 10, '#111'); });
  [[4, 'MODE', 29, 'LO', 'HI', 1], [5, 'MOD SOURCE', 66, 'ENV', 'LFO', -1], [6, 'MOD POLARITY', 76, 'POS', 'NEG', -1], [7, 'VCA MODE', 52, 'ENV', 'ON', 0]].forEach(([i, s, w, a, b, k]) => { t(s, C[i], 314, 2.8, { w }); tog(C[i], 344, k, k ? 0 : 0.3); t(a, C[i] - 17, 343, 2.5, { a: 'right' }); t(b, C[i] + 17, 343, 2.5, { a: 'left' }); }); t('LPG', C[7], 325, 2.4);
  [['ATTACK', 0, 45], ['DECAY', 1, 37], ['SUSTAIN', 2, 49], ['OSC MOD', 3, 52], ['LFO RATE', 4, 54], ['GLIDE', 6, 33], ['VC MIX', 7, 38]].forEach(([s, i, w]) => kn(C[i], 426, s, 383, { wd: w }));
  led(762, 397, RED, 1, lfo(8)); t('SHAPE', C[5], 405, 2.8, { w: 35 }); tog(C[5], 427, -1, 0); wave('sq', C[5] - 24, 426); wave('tri', C[5] + 23, 426); t('LO/MIX 1', 1109, 463, 2.4); t('HI/MIX 2', 1172, 463, 2.4);
  sequencer(p, d, { y: 512, x: 143, knobY: 556, keys: [257, 311, 366, 420], leds: [492, 630], arrows: [493, 629], pads: [[728, 782], [889, 942, 996]], steps: [702, 1076], on: 3 });
  name('GRIND', 1036, 503, 1132, 530, '#ef5a45'); t('POWER', 1155, 505, 2.5, { w: 30 }); led(1155, 525, YEL, 1, () => steady(0, 0.9)); brand(1155, 546, 588, 599, 76);
});

// ---------------------------------------------------------------- Edge
const EDGE = { body: '#98187c', strip: '#44474d', line: '#5b5f66', panel: '#19191c', knob: 14.5, wood: '#2b1b18', word: '#e6e2e6', tall: 45, io: { in: '#f0e6ee', din: '#f0e6ee' } };
add('edge', [321, 164, 28, 28], [47, 20, 1171, 610], EDGE, (p, d) => {
  const { t, sec, title, kn, tog, led, lit, key, slot, wave, din, jacks, inOut, brand, name, face, ln, marks } = d, J = R(297, 1149, 13), S = R(455, 1145, 8);
  din(129, 119, 'MIDI IN', 68, 27); din(213, 118, 'MIDI OUT/THRU', 68, 61);
  jacks(J, 92, 66, 'OSC 1 CV|OSC 2 CV|OSC DECAY|ADV/CLOCK|TRIGGER|VELOCITY|NOISE LEVEL|OSC 1|OSC 2|OSC EG|TRIGGER|VELOCITY|PHONES', 7, 32.5); jacks(J, 143, 118, '1-2 FM AMT|EXT AUDIO|TEMPO|PLAY/STOP|VCF MOD|VCF DECAY|VCA CV|VCA DECAY|PITCH|VCF EG|VCA|VCA EG', 8, 32.5); inOut(1147, 119, 14);
  face(57, 170, 1213, 609); sec(61, 173, 633, 390, [[173], [281]]); sec(638, 173, 1208, 390, [[173], [281]]); sec(61, 394, 1208, 605, [[394]]); for (const x of [524, 800, 932]) { ln([[x, 173], [x, 281]], 0.8, EDGE.panel); ln([[x, 188], [x, 281]], 0.4, EDGE.line); }
  title('OSCILLATOR (VCO 1)', 72, 181, 146); title('EG (VCO 1&2)', 532, 181, 93); title('NOISE', 646, 181, 44); title('OUTPUT (VCA)', 940, 181, 104); title('OSCILLATOR (VCO 2)', 70, 289, 148); title('FILTER (VCF)', 646, 288, 94); title('SEQUENCER', 69, 402, 88);
  const top = [['FREQUENCY', 126, 68, 1], ['ENVELOPE', 298, 59], ['LEVEL', 470, 36], ['DECAY', 578, 37], ['NOISE/EXT', 750, 62], ['DECAY', 1044, 37], ['VOLUME', 1141, 46]], mid = [['FREQUENCY', 125, 68, 1], ['ENVELOPE', 297, 59], ['LEVEL', 470, 36], ['1-2 FM AMT', 578, 62], ['CUTOFF', 751, 45], ['RESONANCE', 850, 70], ['DECAY', 948, 37], ['ENVELOPE', 1046, 59], ['NOISE/VCF MOD', 1143, 90]];
  top.forEach(([s, x, w, ring]) => kn(x, 241, s, 198, { wd: w, ring })); mid.forEach(([s, x, w, ring]) => kn(x, 348, s, 306, { wd: w, ring })); for (const [x, y] of [[297, 274], [297, 382], [1046, 381]]) { t('−', x - 25, y, 3.2); t('+', x + 24, y, 3.2); }
  const sm = (s, x, y) => t(s, x, y, 2.45);
  t('SHAPE', 212, 207, 2.9, { w: 38 }); wave('sq', 212, 220); tog(212, 242, 0, -1); wave('tri', 212, 266); t('SEQ PITCH MOD', 384, 207, 2.9, { w: 87 }); sm('OSC 1 & 2', 384, 220); sm('OFF', 411, 242); sm('OSC 2', 383, 264); tog(383, 242, 0, 1); t('COLOR', 677, 207, 2.9, { w: 38 }); sm('PINK', 677, 220); sm('WHITE', 677, 264); tog(678, 242, 0, 1); t('VCA MODE', 972, 206, 2.9, { w: 56 }); sm('FAST', 972, 219); sm('SLOW', 972, 264); tog(973, 242, 0, -1);
  t('SHAPE', 211, 315, 2.9, { w: 38 }); wave('sq', 211, 328); tog(211, 350, 0, -1); wave('tri', 211, 374); t('HARD SYNC', 384, 315, 2.9, { w: 65 }); sm('ON', 384, 328); sm('OFF', 383, 372); tog(383, 350, 0, -1); t('VCF', 678, 315, 2.9, { w: 22 }); sm('HP', 678, 328); sm('LP', 678, 372); tog(678, 350, 0, -1); for (const [s, x, y] of [['200Hz', 714, 326], ['2kHz', 794, 326], ['20Hz', 717, 383], ['20kHz', 788, 383]]) sm(s, x, y);
  led(865, 207, '#ffcf5a', 1, () => steady(0, 0.9)); name('EDGE', 815, 228, 918, 255, '#d02fb0');
  kn(124, 470, 'TEMPO', 427, { wd: 39, ring: 1 }); t('CLOCK', 210, 436, 2.9, { w: 38 }); sm('MIDI', 209, 450); sm('USB', 236, 472); sm('INT/EXT', 209, 494); tog(209, 472, -0.6, 0.6); ln([[222, 450], [236, 450], [236, 463]], 0.35); ln([[236, 481], [236, 509], [295, 509], [295, 501]], 0.35); ln([[124, 503], [124, 509], [209, 509], [209, 502]], 0.35);
  kn(296, 471, 'SCALE', 422, { wd: 37, bare: 1 }); for (const [s, x, y] of [['1/4', 256, 481], ['1/8', 254, 463], ['1/16', 261, 448], ['1/32', 278, 435], ['1/4T', 313, 435], ['1/8T', 332, 448], ['1/16T', 341, 463], ['1/32T', 342, 481]]) sm(s, x, y);
  t('PITCH', 398, 453, 3, { w: 35 }); t('VEL', 404, 563, 3, { w: 22 }); const run = chase(8, { div: 2 }); S.forEach((x, i) => { t(String(i + 1), x, 402, 3.6); kn(x, 449, '', 0); kn(x, 563, '', 0); led(x, 508, RED, i === 0, (_, r) => ({ ...run(i, r), rest: r })); });
  slot(215, 547, 376, 598); key(241, 572, 48, 44); lit(295, 572, 48, 44, beat(0, 4, 0.35), 0.75); key(350, 572, 48, 44); t('TRIGGER', 241, 538, 2.8, { w: 49 }); t('PLAY/', 295, 526, 2.8); t('STOP', 295, 538, 2.8); t('ADVANCE', 350, 538, 2.8, { w: 54 }); brand(122, 528, 570, 581, 78);
});

// ---------------------------------------------------------------- Spice
const SPICE = { body: '#d62a24', strip: '#39413f', line: '#505957', knob: 14.5, wood: '#57302a', word: '#f3f1ef', tall: 45, io: { in: '#f6efee', din: '#f6efee' } };
add('spice', [321, 164, 28, 28], [57, 32, 1172, 608], SPICE, (p, d) => {
  const { t, sec, title, kn, tog, led, rim, wave, din, jacks, inOut, brand, name, face, ln } = d, C = [115, 306, 402, 498, 594, 690, 786, 882, 978, 1073, 1169], J = R(282, 1170, 16);
  din(133, 135, 'MIDI IN', 82, 27); din(218, 135, 'MIDI OUT/THRU', 82, 61);
  jacks(J, 108, 81, 'VCO 1|VCO 1 SUB|VCO 1 PWM|VCA|VCO 2|VCO 2 SUB|VCO 2 PWM|CUTOFF|VCA|VCO 1|VCO 1 SUB 1|VCO 1 SUB 2|VCA EG|VCO 2|VCO 2 SUB 1|VCO 2 SUB 2', 8, 27.5); jacks(J, 161, 134, 'PLAY|RESET|TRIGGER|RHYTHM 1|RHYTHM 2|RHYTHM 3|RHYTHM 4|CLOCK|VCF EG|SEQ 1|SEQ 1 CLK|SEQ 2|SEQ 2 CLK|CLOCK|TRIGGER|PHONES', 8, 27.5); inOut(1212, 119, 9);
  face(66, 186, 1218, 622); sec(71, 190, 832, 406, [[190], [298]]); sec(836, 190, 928, 406, [[190]]); sec(932, 190, 1214, 406, [[190], [298]]); sec(71, 411, 1214, 618, [[411]]);
  title('VCO 1', 79, 198, 39); title('VCF', 846, 197, 27); title('VCA', 941, 197, 29); title('VCO 2', 79, 306, 41); title('VCF ENVELOPE', 941, 305, 109); title('SEQUENCER', 81, 419, 87);
  [[215, 258, 1], [323, 366, 2]].forEach(([l, y, n]) => {
    [['FREQUENCY', 68], ['SUB 1 FREQ', 63], ['SUB 2 FREQ', 65], [`VCO ${n} LEVEL`, 69], ['SUB 1 LEVEL', 69], ['SUB 2 LEVEL', 70], 0, n > 1 ? ['RESONANCE', 70] : ['CUTOFF', 46], ['ATTACK', 45], ['DECAY', 37], n > 1 ? ['AMOUNT', 49] : ['VOLUME', 47]].forEach((q, i) => q && kn(C[i], y, q[0], l, { wd: q[1], ring: !i }));
    t('SHAPE', 211, l + 9, 2.9, { w: 38 }); wave('sq', 211, l + 21); tog(211, y + 1, n > 1 ? 0 : 0.4, n > 1 ? 1 : 0); wave('saw', 211, l + 67); wave('sq', 235, y + 1, 0.8); p.poly([[d.X(243), d.Y(y + 1)], [d.X(247), d.Y(y - 2)], [d.X(247), d.Y(y + 4)]], W); wave('saw', 251, y + 1, 0.8);
    t(`SEQ ${n} ASSIGN`, C[6], l, 3.1, { w: 76 }); rim(787, l + 24, 21, 21, RIM); t(`OSC ${n}`, 815, l + 24, 2.4); t('SUB 1', 766, l + 44, 2.4); t('SUB 2', 806, l + 44, 2.4); rim(767, l + 64, 21, 21, RIM); rim(806, l + 64, 21, 21, RIM);
  }); t('−', 1143, 398, 3); t('+', 1192, 398, 3);
  // left part of the sequencer
  kn(118, 468, '', 0, { ring: 1 }); t('TEMPO', 118, 507, 3, { w: 39 }); led(119, 529, YEL, 1, () => steady(0, 0.9)); brand(119, 546, 587, 599, 77);
  t('RESET', 216, 441, 2.9, { w: 36 }); t('EG', 260, 441, 2.9); t('NEXT', 304, 441, 2.9, { w: 30 }); rim(216, 463, 21, 20); rim(260, 463, 21, 20, RIM); rim(304, 463, 21, 20); name('SPICE', 205, 491, 317, 519, '#ea3b2e');
  t('PLAY/', 229, 539, 2.9); t('STOP', 229, 551, 2.9); t('TRIGGER', 293, 551, 2.9, { w: 48 }); rim(230, 586, 47, 42); rim(294, 586, 47, 42);
  ['±1', '±2', '±5'].forEach((s, i) => { t(s, 374 + 29.5 * i, 438, 2.4); led(374 + 29.5 * i, 454, RED, !i); }); t('SEQ OCT', 403, 471, 2.9, { w: 47 }); rim(405, 494, 47, 20); t('JI', 384, 531, 2.4); t('ET', 423, 531, 2.4); ['8', '12', '8', '12'].forEach((s, i) => { t(s, 374 + 19.7 * i, 540.5, 2.4); led(374 + 19.7 * i, 556, RED, !i); }); t('QUANTIZE', 404, 573, 2.9, { w: 57 }); rim(405, 596, 47, 20);
  // two four-step sequencers that run against each other
  const S = [498, 594, 690, 785, 881, 977, 1073, 1168]; S.forEach((x, i) => { const k = i % 4, run = chase(4, { div: i > 3 ? 3 : 4 }); t(String(k + 1), x, 418, 3.6); kn(x, 468, '', 0); led(x, 522, RED, !k, (_, r) => ({ ...run(k, r), rest: r })); if (i > 3) kn(x, 575, '', 0); else for (const y of [557, 596]) rim(x, y, 48, 21, RIM); });
  t('SEQ 1', 643, 436, 2.8); t('SEQ 2', 1025, 436, 2.8); t('ASSIGN', 643, 530, 2.9, { w: 42 }); t('RHYTHM', 833, 530, 2.9, { w: 48 }); t('DIV', 1024, 530, 2.9); for (const x of [547, 643, 738]) { t('SEQ 1', x, 556, 2.8); t('SEQ 2', x, 595, 2.8); }
});
