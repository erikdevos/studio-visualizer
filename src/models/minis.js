// Behringer's Mini series: one rounded housing with a low key deck, a curved step and a raised plate.
// Laid out from straight-on product photos; x and y are positions in those photos.
import { R, beat, chase, steady } from './kit.js';
import { plan } from './replicas.js';

export const MINIS = {};
const FF = '"Archivo Variable", sans-serif', on = () => steady(0, 1);
const KEYS = ['M1,ACTIVE,STEP', 'M2,ALL', 'M3,1/1', 'M4,1/2', 'M5,1/4', 'M6,METRO-,NOME', 'M7,STEP,TRIGGER'], num = (l) => l.map((s, i) => `,${s},${i + 1}`);
const LETTERS = 'A C E G H J L M O Q S T V X Y ␣'.split(' '), LB = 'B D F I K N P R U W Z'.split(' '), BLK = [1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 15];

/** the 27 touch keys, in mm on the deck */
const deck = ({ labels, groups, lit = [], letters, bg = '#212326', key = '#0a0b0d', ink = '#d9dcde', blk, blkInk, box, led = '#ff3a30' }) => (q) => {
  const g = q.g, pad = 3.1, W = (q.w - pad * 2) / 16, k = q.l / 34.5, u = (x) => (x * 100) / q.w, v = (y) => (y * k * 100) / q.l, F = { w: 600, st: 'condensed', c: ink };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y * k, w, h * k, r); }; q.bg(bg);
  for (let i = 0; i < 16; i++) { const x = pad + W * i; g.fillStyle = key; rr(x + 0.35, 0.5, W - 0.7, 18, 0.5); g.fill(); }
  for (const i of BLK) { g.fillStyle = bg; rr(pad + W * i - 4.6, 0, 9.2, 17.1, 1.4); g.fill(); }
  BLK.forEach((i, n) => { // black keys with their woven pattern
    const x = pad + W * i - 3.05; g.save(); rr(x, 0.8, 6.1, 14.9, 0.9); g.fillStyle = blk || '#c9cdd0'; g.fill(); g.clip(); g.strokeStyle = blkInk || '#0c0d0f'; g.lineWidth = 0.3; g.beginPath();
    for (const c of [1.55, 2.75, 3.35, 4.55]) { g.moveTo(x + c, 0); g.lineTo(x + c, 18); }
    for (let y = -6; y < 24; y += 2.5) for (const o of [0, 0.75]) { g.moveTo(x, y + o); g.lineTo(x + 6.1, y + o + 3.6); g.moveTo(x + 6.1, y + o); g.lineTo(x, y + o + 3.6); }
    g.stroke(); g.restore(); rr(x, 0.8, 6.1, 14.9, 0.9); g.strokeStyle = blk ? blkInk : '#e4e7e9'; g.lineWidth = 0.4; g.stroke(); if (letters) { q.dot(u(x + 3.05), v(2.9), 1.2, '#c9cdd0'); q.txt(LB[n], u(x + 3.05), v(2.95), 2.4, { ...F, c: '#101114', w: 700 }); }
  });
  const ch = chase(16, { prog: lit });
  labels.forEach((s, i) => {
    const x = pad + W * i + 0.95, w = W - 1.9, c = pad + W * (i + 0.5), [memo, ...rows] = s.split(','), a = i ? 0.8 : 3, b = i < 15 ? 0.8 : 3; g.fillStyle = key; rr(x - 0.6, 16.9, w + 1.2, 14.1, 1.2); g.fill();
    rr(x, 17.5, w, 12.9, [0.8, 0.8, b, a]); g.strokeStyle = box || ink; g.lineWidth = 0.42; g.stroke(); if (letters) q.txt(LETTERS[i], u(i && BLK.includes(i) && !BLK.includes(i + 1) ? c + 1.6 : BLK.includes(i) ? c : c - 1.6), v(2.95), 2.2, F);
    if (memo) q.txt(memo, u(c), v(19.4), 2.1, F); rows.forEach((r, n) => q.txt(r, u(c), v(26 - (rows.length - 1 - n) * 2.3 - (letters ? 0.4 : 0)), Math.min(2.2, 15 / r.length), F));
    q.dot(u(c), v(28.6), 1, '#8a7a5e'); q.led(u(c), v(28.6), led, lit.includes(i), 0.85, (_, rest) => ch(i, rest));
  });
  for (const [a, b, s] of groups) { const x0 = pad + W * (a - 1) + 0.6, x1 = pad + W * b - 0.6, m = (x0 + x1) / 2; g.font = `600 condensed 2.2px ${FF}`; const h = g.measureText(s).width / 2 + 0.7; q.txt(s, u(m), v(32.7), 2.2, F); g.strokeStyle = ink; g.lineWidth = 0.32; g.beginPath(); for (const [p, r] of [[x0, m - h], [m + h, x1]]) if (r - p > 0.4) { g.moveTo(p, 32.6 * k); g.lineTo(r, 32.6 * k); } g.stroke(); }
};

/** everything the seven panels share, on top of the photo coordinates */
function kit(p, [x0, y0, w, h], { bg, ink, tag = ink, tagInk = '#121315', brushed = 0.03, ls = 0, it = '', big = 1, st = 'semi-condensed', wt = 600 }) {
  const P = plan(p, x0, y0, w, h, { bg, ink }), { X, Y, at, g, ln } = P, mm = w / p.w, O = { w: wt, st, it };
  for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? `rgba(255,255,255,${brushed})` : `rgba(0,0,0,${brushed * 1.4})`; g.fillRect(p.rnd() * p.w * 0.7, p.rnd() * p.l, p.w * (0.2 + p.rnd() * 0.6), 0.14); }
  const t = (s, x, y, size = 2.8, o = {}) => { if ('letterSpacing' in g) g.letterSpacing = `${o.ls ?? ls}px`; p.txt(s, X(x), Y(y), size * big, { ...O, c: ink, ...o }); if ('letterSpacing' in g) g.letterSpacing = '0px'; return P; };
  const T = (list, y, size, o) => list.forEach(([s, x]) => t(s, x, y, size, o));
  /** word on a coloured plate, or in an outline */
  const plate = (s, x, y, wd, hg = 3, o = {}) => { g.font = `${wt} ${st} ${(o.size || 2.75) * big}px ${FF}`; const a = (Math.max(o.size < 2 ? 0 : wd * 0.9, g.measureText(s).width + 1.3) * 50) / p.w, b = (hg * 50) / p.l; p.box(X(x) - a, Y(y) - b, X(x) + a, Y(y) + b, o.line ? { s: ink, lw: 0.3, r: 0.7 } : { f: o.f || tag, r: o.r ?? 0.5 }); t(s, x, y + 0.3, o.size || 2.75, { c: o.line ? ink : o.c || tagInk, a: 'center', ...o.o }); };
  /** square button: k dark, r red edge, R fully red */
  const sq = (x, y, m = 'k', edge = '#a3abb2') => {
    const [cx, cy] = at(x, y), S = 6.5; p.box(((cx - 4.35) * 100) / p.w, ((cy - 4.35) * 100) / p.l, ((cx + 4.35) * 100) / p.w, ((cy + 4.35) * 100) / p.l, { f: '#08090a', s: 'rgba(255,255,255,.07)', lw: 0.25, r: 1.7 });
    p.cap(X(x), Y(y), S, S, '', { c: m === 'k' ? edge : '#e2322e', edge: '#050506', t: 2 });
    for (const q of [g, p.e]) { const L = q === p.e; if (L && m === 'k') continue; q.fillStyle = m === 'k' ? edge : L ? '#d8241f' : '#ff5a50'; q.beginPath(); q.roundRect(cx - S / 2, cy - S / 2, S, S, 0.6); q.fill(); q.fillStyle = m === 'R' ? (L ? '#c41c16' : '#ee3228') : L ? '#000' : '#0d0e10'; q.beginPath(); q.roundRect(cx - 2.35, cy - 2.35, 4.7, 4.7, 0.3); q.fill(); }
  };
  const lit = (c = '#ff3b2c', top = '#ffb05e') => ({ ...{ d: 6.6, h: 8, ticks: 0, shape: 'pin', glow: 1 }, c, top });
  /** small knob; marks: 'tick' | 'dot' | 'num' | 'two' */
  const pin = (x, y, { c = '#1d1f22', glow, top, marks, col = ink, blink, d = 6.6 } = {}) => {
    const [cx, cy] = at(x, y); g.strokeStyle = g.fillStyle = col; g.lineWidth = 0.3; g.beginPath(); const dir = (a) => [Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)];
    if (marks === 'two') for (const s of [-1, 1]) p.dot(X(x + s * 2.6 * mm), Y(y + 4.7 * mm), 0.5, col);
    else if (marks) for (let a = -150; a <= 150; a += 30) { const [sx, sy] = dir(a), n = (a + 150) / 60; if (marks === 'num' && n % 1 === 0) { p.txt(String(n * 2), ((cx + sx * 6.1) * 100) / p.w, ((cy + sy * 6.1 + 0.2) * 100) / p.l, 2.1, { c: col, w: 550, st: 'semi-condensed' }); g.strokeStyle = col; g.lineWidth = 0.3; } if (marks === 'dot') p.dot(((cx + sx * 4.8) * 100) / p.w, ((cy + sy * 4.8) * 100) / p.l, 0.34, col); else { g.beginPath(); g.moveTo(cx + sx * 3.9, cy + sy * 3.9); g.lineTo(cx + sx * 4.9, cy + sy * 4.9); g.stroke(); } }
    p.k(X(x), Y(y), glow ? { ...lit(c, top), d } : { d, h: 8, c, ticks: 0, shape: 'pin' }, '', glow ? { m: blink ? beat(0, 4, 0.1) : on, mc: c } : {});
  };
  const lo = (x, y, a, b, dx, dy, size = 2.2) => { t(a, x - dx, y + dy, size, { w: 550 }); t(b, x + dx, y + dy, size, { w: 550 }); };
  const jack = (xs, y) => p.j([xs].flat().map(X), Y(y), '', { r: 4.1, hex: 2 });
  const phones = (x, y, c = ink) => { const [a, b] = at(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.35; g.beginPath(); g.arc(a, b, 1.35, Math.PI, 0); g.lineTo(a + 1.35, b + 0.6); g.moveTo(a - 1.35, b); g.lineTo(a - 1.35, b + 0.6); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.roundRect(a + s * 1.15 - 0.4, b + 0.25, 0.8, 1.6, 0.3); g.fill(); } };
  /** power button and USB socket with their symbols */
  const power = (x, u, y0, y1, c = ink) => {
    let [a, b] = at(x, y0); g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.36; g.beginPath(); g.arc(a, b, 1.25, -Math.PI * 0.3, Math.PI * 1.3); g.moveTo(a, b - 1.6); g.lineTo(a, b - 0.1); g.stroke();
    [a, b] = at(u, y0); g.lineWidth = 0.32; g.beginPath(); g.moveTo(a - 2.4, b); g.lineTo(a + 2.1, b); g.moveTo(a - 1, b); g.lineTo(a, b - 1.1); g.lineTo(a + 0.9, b - 1.1); g.moveTo(a - 0.2, b); g.lineTo(a + 0.6, b + 1.1); g.lineTo(a + 1.3, b + 1.1); g.stroke(); g.beginPath(); g.arc(a - 2.5, b, 0.55, 0, 7); g.arc(a + 1.1, b - 1.1, 0.4, 0, 7); g.fill(); g.fillRect(a + 1, b + 0.75, 0.75, 0.75); g.beginPath(); g.moveTo(a + 2, b - 0.45); g.lineTo(a + 2.9, b); g.lineTo(a + 2, b + 0.45); g.fill();
    p.cap(X(x), Y(y1), 6.4, 6.4, '', { round: 1, c: '#25272a', edge: '#08090a', t: 2.4 }); [a, b] = at(u, y1); for (const [s, f] of [[0, '#050506'], [0.35, '#c4c8ca'], [0.65, '#08090a']]) { g.fillStyle = f; g.beginPath(); g.roundRect(a - 1.8 + s, b - 4.6 + s, 3.6 - s * 2, 9.2 - s * 2, 1.8 - s); g.fill(); } g.fillStyle = '#2b2d30'; g.fillRect(a - 0.35, b - 2.7, 0.7, 5.4);
  };
  /** the slanted MINI word mark, x and y are its left and middle, H mm high */
  const mini = (x, y, H, c = ink) => { const [a, b] = at(x, y); g.save(); g.translate(a, b - H / 2); g.transform(1, 0, -0.14, 1, H * 0.14, 0); g.strokeStyle = c; g.lineWidth = H * 0.24; g.lineJoin = g.lineCap = 'round'; g.lineCap = 'butt'; const s = (o, pts) => { g.beginPath(); pts.forEach(([i, j], n) => g[n ? 'lineTo' : 'moveTo']((o + i) * H, j * H)); g.stroke(); }; s(0, [[0, 1], [0.42, 0.1], [0.62, 0.9], [1.05, 0.1], [1.05, 1]]); s(1.45, [[0, 0], [0, 1]]); s(1.85, [[0, 1], [0, 0.1], [0.66, 0.9], [0.66, 0]]); s(2.93, [[0, 0], [0, 1]]); g.restore(); };
  const lines = (pts, lw = 0.35, c = ink) => ln(pts, lw, c), poly = (pts, c) => p.poly(pts.map(([x, y]) => [X(x), Y(y)]), c), box = (a, b, c, d, o) => p.box(X(a), Y(b), X(c), Y(d), o);
  const screws = (pts) => { p.screws('#c3c7ca', pts.map(([x, y]) => [X(x), Y(y)])); };
  /** labels on an arc around a selector, in photo positions */
  const spots = (list, size = 2.6) => list.forEach(([s, x, y, c]) => t(s, x, y, size, c ? { c } : {}));
  /** memory, record and play buttons on the right */
  const side = (x, ys, modes, o = {}) => ['MEMORY,WRITE', 'RECORD,ERASE', 'PLAY,ACTIVE'].forEach((s, i) => { const [a, b] = s.split(','); t(a, x, ys[i][0]); plate(b, x, ys[i][1], o.wd || 9.4, o.h || 2.9, o); sq(x, ys[i][2], modes[i], o.edge); });
  const din = (x, y) => p.din(X(x), Y(y), 8.1);
  return { ...P, t, T, plate, sq, pin, lo, jack, phones, power, mini, lines, poly, box, screws, spots, side, din, mm };
}

const def = (id, plate, look, keys, word, draw) => {
  MINIS['behringer-' + id] = { size: [193, 124, 11.5, 27], verified: true, draw: (p) => draw(kit(p, plate, look), p), opt: {
    body: look.bg, ppm: 8, metal: look.metal, shell: { deck: 36, slope: 15, r: 8, c: '#1c1e20', plate: look.bg, draw: deck(keys), edge: (q) => q.txt('behringer', 50, 62, 6, { c: word, st: 'expanded', w: 600 }) } } };
};
const RED = { c: '#ff3b2c', glow: 1, top: '#ffb868' };

// ---------------------------------------------------------------- Pro VS mini
const VS = '#3b84c9';
def('pro-vs-mini', [49.5, 38, 1115, 425], { bg: '#1a1b1e', ink: '#eceeef', tag: VS, tagInk: '#eceeef', it: 'italic', st: 'semi-condensed' }, { letters: 1, lit: [0, 4, 8, 12], ink: '#b9c0c6', labels: num(['MENU', 'SET', 'SCALE', 'SWING', 'SET', 'SET', 'CLEAR,ALL', 'CLEAR,ACTIVE', 'METRO-,NOME', 'SET', 'SET', 'ENV', 'ENV', 'NAME', 'INIT', 'STORE']), groups: [[1, 1, 'SYST'], [2, 2, 'SYNC'], [3, 4, 'TEMPO'], [5, 5, 'ARP'], [6, 9, 'SEQUENCER'], [10, 10, 'LFO'], [11, 11, 'OSC'], [12, 12, 'FIL'], [13, 13, 'MIX'], [14, 16, 'PROGRAM']] }, '#eceeef', (k, p) => {
  const { X, Y, t, T, plate, sq, pin, jack, phones, power, mini, lines, poly, box, screws, din } = k, bar = (s, a, b, y, x) => { box(a, y - 7.5, b, y + 7.5, { f: VS }); t(s, x, y + 1, 2.8); };
  screws([[76, 65], [1137, 72], [70, 430], [1141, 436]]); power(111, 163, 53, 112);
  p.scr(X(312), Y(93), X(452), Y(135), { t: ['FUNCTION SELECT', ''], c: '#a9e6ff', bg: '#2a2838', size: 2.2, a: 'left', back: 0.1 });
  t('Pro', 541, 97, 9.4, { c: VS, w: 850, st: 'normal' }); t('VS', 622, 97, 9.6, { c: VS, w: 250 }); mini(660, 107, 2.9); t('HYBRID VECTOR SYNTHESIZER', 605, 132, 2.75);
  T([['VOLUME', 801], ['SYNC', 967], ['MIDI IN', 1071]], 57, 3); phones(893, 58); pin(803, 112); jack([893, 967], 117); din(1071, 119); box(57, 167, 1155, 173.5, { f: VS });
  // joystick
  p.dot(X(177), Y(302), 14.6, '#0b0c0e').ring(X(177), Y(302), 14.4, '#2c2e31', 0.4).k(X(177), Y(302), { d: 20.6, h: 9, c: '#27292c', line: 0, ticks: 0, skirt: 0 });
  for (const [s, x, y, a, b, q] of [['A', 60, 301, 70, 301, 'l'], ['C', 290, 301, 280, 301, 'r'], ['B', 177, 186, 177, 197, 'u'], ['D', 174, 417, 175, 407, 'd']]) { t(s, x, y, 3.4); poly({ l: [[a, b], [a + 15, b - 16], [a + 15, b + 16]], r: [[a, b], [a - 15, b - 16], [a - 15, b + 16]], u: [[a, b], [a - 16, b + 15], [a + 16, b + 15]], d: [[a, b], [a - 16, b - 15], [a + 16, b - 15]] }[q], VS); } t('WAVEFORM MIX', 173, 445, 2.9);
  sq(334, 229, 'r'); sq(334, 411, 'r'); for (const y of [231, 322, 411]) sq(427, y, 'k', '#8f98a1');
  t('+', 334, 266, 3.4); t('–', 334, 377, 3.4); lines([[334, 278], [334, 301]], 0.4, VS); lines([[334, 346], [334, 369]], 0.4, VS); t('PROG /', 333, 313, 2.9); plate('OCTAVE', 333, 331, 11, 2.7); t('DATA ENTRY', 332, 445, 2.9);
  for (const [s, y, l, c] of [['FIL', 207, 0, VS], ['AMP', 231, 1, VS], ['MIX', 253, 0], ['1', 295, 1], ['2', 316, 0], ['A', 358, 1], ['B', 382, 0], ['C', 404, 0], ['D', 427, 0]]) { t(s, s.length > 1 ? 474 : 474, y, 2.8, c ? { c } : {}); p.dot(X(503), Y(y), 1.25, '#070708').led(X(503), Y(y), '#ff4a35', !!l, 1.05, steady); }
  for (const [a, b, m] of [[197, 241, 231], [248, 274, 265], [290, 327, 320], [350, 437, 411]]) { lines([[517, a], [517, b]], 0.4, VS); lines([[517, m], [529, m]], 0.4, VS); }
  bar('ENVELOPE', 530, 910, 193, 584); bar('LFO', 530, 699, 284, 560); bar('ANALOG FILTER', 741, 910, 284, 814); bar('OSC', 530, 699, 374, 560); bar('CHORUS', 741, 910, 374, 787);
  [[231, 'R1 R2 R3 R4', 265], [321, 'RATE AMT CUTOFF RESO', 356], [411, 'WAVE FREQ RATE AMT', 447]].forEach(([y, l, ty], r) => [560, 667, 773, 880].forEach((x, i) => { pin(x, y, { marks: 'tick' }); t(l.split(' ')[i], x, ty, 2.8); if (!r) t('ADSR'[i], x + 37, y, 2.8, { c: VS }); }));
  lines([[927, 200], [927, 440]], 0.45, VS); t('TEMPO', 975, 196); pin(976, 232, { marks: 'tick' }); t('MEMORY', 975, 268); plate('WRITE', 976, 286, 11, 2.7); plate('FUNC', 1067, 286, 11, 2.7); sq(977, 325, 'r'); sq(1067, 325, 'r'); t('PLAY', 976, 360); t('RECORD', 1067, 360); plate('ACTIVE', 976, 377, 11, 2.7); plate('CLEAR', 1067, 377, 11, 2.7); sq(977, 415, 'r'); sq(1067, 415, 'R');
  for (const q of [0, 8, 16, 24]) box(1019 + q, 204 + q * 0.7, 1114 - q, 264 - q * 0.7, { s: '#c9ccce', lw: q ? 0.25 : 0.7 }); lines([[1019, 204], [1043, 221]], 0.25); lines([[1114, 204], [1090, 221]], 0.25); lines([[1019, 264], [1043, 247]], 0.25); lines([[1114, 264], [1090, 247]], 0.25); lines([[1062, 232], [1055, 218], [1039, 235], [1066, 250], [1082, 237]], 0.45, VS); for (const [x, y] of [[1062, 232], [1055, 218], [1039, 235], [1066, 250]]) p.dot(X(x), Y(y), 0.55, VS);
});

// ---------------------------------------------------------------- JT mini
const JO = '#dc5b32';
def('jt-mini', [51, 38.5, 1165, 445], { bg: '#161718', ink: '#a5a6a8', tag: '#8f9092', wt: 650, st: 'semi-condensed', big: 1.04 }, { lit: [0, 4, 8, 12], ink: '#c4c6c8', labels: [...KEYS, 'M8,FREE-,STYLE', 'M9,ON/OFF', 'M10,SMOOTH', ',CLEAR', ',SLOPE', ',SINE', ',SAW', ',SQUARE', ',RAND'], groups: [[1, 2, 'CLEAR'], [3, 5, 'SCALE'], [9, 11, 'MOTION SEQUENCE'], [12, 12, 'VCF'], [13, 16, 'LFO']] }, '#c08a3a', (k, p) => {
  const { X, Y, t, T, plate, sq, pin, lo, jack, phones, power, mini, lines, box, screws, spots, side, din, wave, arcs } = k;
  screws([[78, 68], [1188, 72], [73, 452], [1192, 452]]); power(115, 170, 55, 116); t('JT', 311, 98, 10.2, { w: 850, st: 'normal' }); mini(353, 111, 2.9); t('ANALOG SYNTHESIZER', 349, 137, 2.8, { ls: 0.15 });
  plate('FUNC', 544, 72, 9, 2.8); sq(544, 117, 'r'); T([['TEMPO', 658], ['VOLUME', 749], ['MIDI IN', 1119]], 56); t('IN SYNC OUT', 976, 57); phones(839, 56); pin(658, 114, { ...RED, marks: 'tick', blink: 1 }); lo(658, 114, 'LOW', 'HIGH', 27, 37); pin(749, 115, { marks: 'tick' }); t('5', 749, 80, 2.2); lo(749, 115, '0', '10', 18, 37); jack([839, 934, 1012], 117); din(1121, 119);
  spots([['POLY', 82, 226], ['UNI', 97, 200], ['UP', 131, 180], ['DN', 171, 180], ['ARP', 202, 180, JO], ['U+D', 206, 200], ['RND', 219, 226]], 2.7); arcs(146, 228, 8.6, 12, 26, 0.35, JO); arcs(146, 228, 8.6, 46, 80, 0.35, JO); spots([["32'", 84, 364], ["16'", 100, 337], ["8'", 131, 318], ["4'", 167, 318], ["2'", 199, 337], ["1'", 208, 364]], 2.7); arcs(146, 370, 8.6, -80, -52, 0.3); arcs(146, 370, 8.6, 52, 80, 0.3); arcs(146, 370, 8.6, -8, 14, 0.3);
  for (const y of [228, 370]) p.k(X(146), Y(y), { d: 14.4, h: 8.5, c: '#17181a', ticks: 0, shape: 'pin', turn: -15 });
  for (const [s, a, b] of [['LFO', 235, 325], ['VCO', 349, 554], ['VCF', 579, 783], ['ENV', 808, 1058]]) { box(a, 188, b, 218, { f: JO, r: 0.8 }); const m = (a + b) / 2; box(m - 25, 191, m + 25, 215, { f: '#131415', r: 0.8 }); t(s, m, 204, 3.7, { w: 700 }); }
  for (const x of [335, 566, 795]) lines([[x, 220], [x, 460]], 0.7, '#7d7e80');
  for (const [s, x, y] of [['RATE', 277, 268], ['DELAY TIME', 277, 397], ['PITCH MOD', 393, 268], ['DETUNE', 508, 268], ['PWM MOD', 393, 397], ['CUTOFF', 623, 268], ['RES', 737, 268], ['LFO MOD', 623, 397], ['ENV MOD', 737, 397]]) { pin(x, y, { ...RED, marks: 'tick' }); if (s === 'CUTOFF') lo(x, y, 'LOW', 'HIGH', 27, 37); else { t('5', x, y - 36, 2.3); lo(x, y, '0', '10', 18, 37); } t(s, x, y + 55); }
  p.box(X(471), Y(380), X(546), Y(414), { f: '#060607', s: '#2a2b2d', lw: 0.3, r: 0.4 }); p.b(X(497), Y(397), 5.6, 4.4, { c: '#2a2c2f', t: 4.5, frame: '#060607' }); wave('tri', 473, 429, 1.3, 0.3); wave('ramp', 495, 429, 1.2, 0.3); wave('pul', 517, 429, 1.3, 0.3); wave('sq', 541, 429, 1.3, 0.3); t('WAVEFORM', 508, 452);
  R(0, 6, 7).forEach((i) => lines([[807, 272 + i * 20.8], [1057, 272 + i * 20.8]], i % 3 ? 0.3 : 0.6, '#8d8e90')); t('10', 1069, 272, 2.6); t('5', 1068, 334.5, 2.6); t('0', 1068, 397, 2.6);
  [838, 901, 964, 1026].forEach((x, i) => { const y = [350, 330, 372, 341][i]; box(x - 10, 241, x + 10, 428, { f: '#050506', r: 1.6 }); p.b(X(x), Y(y), 3, 4, { c: '#ff3b2e', lit: 1, t: 5, frame: 'rgba(0,0,0,0)', m: on }); t('ADSR'[i], x, 452, 2.8); });
  side(1121, [[185, 201, 241], [279, 296, 335], [373, 390, 430]], ['r', 'R', 'r']);
});

// ---------------------------------------------------------------- CZ-1 mini
const NV = '#10102e';
def('cz-1-mini', [43, 37.5, 1166, 445], { bg: '#83b2dc', ink: '#f4f8fc', tag: NV, tagInk: '#f4f8fc', brushed: 0.07, metal: 0.25, st: 'semi-condensed' }, { letters: 1, bg: '#101113', key: '#050506', lit: [0, 4, 8, 12], ink: '#dfe5ea', labels: num(['MENU', 'SET', 'SCALE', 'SWING', 'SET', 'SET', 'ALL', 'CLEAR,ACTIVE', 'METRO-,NOME', 'SET', 'SET', 'SET', 'SET', 'NAME', 'INIT', 'STORE']), groups: [[1, 1, 'SYST'], [2, 2, 'SYNC'], [3, 4, 'TEMPO'], [5, 5, 'ARP'], [6, 9, 'SEQUENCER'], [10, 10, 'PORTA'], [11, 11, 'PITCH'], [12, 12, 'VIBRA'], [13, 13, 'FIL'], [14, 16, 'PROGRAM']] }, '#f4f8fc', (k, p) => {
  const { X, Y, t, T, plate, sq, pin, jack, phones, power, mini, lines, poly, box, screws, din, wave } = k, I = { it: 'italic' }, bar = (s, y) => { box(741, y - 8, 917, y + 8, { f: NV }); t(s, 829, y + 0.6, 2.8); };
  screws([[69, 69], [1180, 68], [69, 449], [1181, 449]]); power(106, 161, 55, 116);
  box(193, 78, 294, 155, { s: NV, lw: 0.35 }); for (const x of [227, 260]) lines([[x, 78], [x, 155]], 0.3, NV); for (const y of [88, 100, 111, 122, 133]) lines([[193, y], [294, y]], 0.2, NV); lines([[193, 141], [294, 141]], 0.3, NV); for (const [s, x, y] of [['6 OCT', 210, 88], ['MAX', 276, 88], ['0', 210, 133], ['MIN', 276, 133], ['PITCH', 210, 148.5], ['WAVE', 243, 148.5], ['AMP.', 277, 148.5]]) { if (y < 140) box(x - 13, y - 5, x + 13, y + 5, { f: '#83b2dc' }); t(s, x, y, 1.7); } wave('ramp', 243, 88, 1.7, 0.3); wave('tri', 243, 111, 1.6, 0.3); wave('sine', 243, 133, 1.7, 0.3);
  p.scr(X(315), Y(93), X(463), Y(136), { t: ['PROG 16', 'CZ ORGAN'], c: '#7fe6ff', bg: '#0b1322', size: 2.6, a: 'left', back: 0.08 }); t('CZ-1', 517, 101, 6.2, { w: 700, o: 0.3, st: 'normal' }); mini(562, 104, 2.9); t('HYBRID PHASE DISTORTION', 556, 125, 2.05); t('SYNTHESIZER', 516, 138, 2.05);
  t('WAVEFORMS', 719, 63, 2.1); box(648, 76, 790, 154, { s: NV, lw: 0.35 }); for (const x of [683.5, 719, 754.5]) lines([[x, 76], [x, 154]], 0.3, NV); lines([[648, 115], [790, 115]], 0.3, NV);
  [[[-9, -6], [9, 6]], [[-9, 6], [-9, -6], [2, -6], [2, 6], [9, 6]], [[-7, 6], [-4, -7], [-1, 6], [8, 6]], [[-9, 6], [-7, -5], [-4, 3], [1, -6], [6, -3], [9, 6]], [[-9, 6], [-5, -4], [-1, -5], [-1, 6], [8, 6]], [[-10, 6], [-9, -6], [-7, 5], [-5, -4], [-3, 5], [-1, -2], [1, 5], [3, 0], [5, 5], [9, 5]], [[-9, 6], [-7, 1], [-5, 5], [-2, -6], [0, 5], [2, -6], [4, 5], [7, 1], [9, 6]], [[-10, 6], [-8, -6], [-6, 5], [-4, -6], [-2, 5], [0, -6], [2, 5], [4, -4], [6, 5], [9, 5]]].forEach((w, i) => { const x = 665.7 + (i % 4) * 35.5, y = i < 4 ? 101 : 141; t(String(i + 1), x, y - 17, 1.7); lines(w.map(([a, b]) => [x + a, y + b]), 0.35); });
  T([['VOLUME', 828], ['SYNC', 1001], ['MIDI IN', 1111]], 51, 3, I); phones(923, 52); pin(829, 114); jack([923, 1002], 115); din(1112, 114); lines([[52, 177], [1197, 177]], 0.35, NV);
  // param dial on its sunburst
  for (let i = 0; i < 11; i++) for (const s of [-1, 1]) for (const v of [-1, 1]) { const a = 6 + i * 5.6, y = 334 + v * 18; lines([[118 + s * a, y + v * Math.max(0, 40 - i * 4)], [118 + s * 64, y + v * Math.max(0, 40 - i * 4) + v * (58 - i * 5.3)]], 0.28, NV); if (i < 11) lines([[118 + s * a, y + v * Math.max(0, 40 - i * 4)], [118 + s * a, 334]], 0.28, NV); }
  p.k(X(112), Y(334), { d: 12.4, h: 10, c: '#17181b', cap: '#dfe2e4', line: 0, ticks: 0, shape: 'pin' }); box(94, 383, 146, 398, { f: '#83b2dc' }); t('PARAM', 120, 390, 2.6, I);
  sq(224, 237, 'r'); sq(224, 426, 'r'); t('+', 224, 275, 3); t('–', 224, 393, 3); lines([[224, 288], [224, 313]], 0.35, NV); lines([[224, 360], [224, 385]], 0.35, NV); t('PROG /', 223, 326, 2.9); plate('OCTAVE', 224, 345, 11, 2.6, { r: 0 }); lines([[271, 267], [271, 455]], 0.4);
  sq(351, 237, 'k', '#8497a8'); sq(540, 237, 'k', '#8497a8'); t('SELECT', 446, 238, 2.9); for (const s of [-1, 1]) { lines([[446 + s * 58, 237], [446 + s * 36, 237]], 0.35); lines([[446 + s * 51, 232], [446 + s * 58, 237], [446 + s * 51, 242]], 0.35); }
  for (const [y, f, n] of [[283, 1, 1], [378, -1, 2]]) { const a = f > 0 ? 0 : 14, b = 14 - a; lines([[290 + a, y], [582 + a, y], [582 + b, y + 19], [290 + b, y + 19], [290 + a, y]], 0.35, NV); for (const x of [388, 484]) lines([[x + a, y], [x + b, y + 19]], 0.35, NV); T([['DCO ' + n, 351], ['DCW ' + n, 446], ['DCA ' + n, 540]], y + 10, 2.7); }
  lines([[296, 302], [296, 378]], 0.35, NV); [277, 281, 285, 289, 293].forEach((x, i) => lines([[x, 330 - i * 5], [x, 350 + i * 5]], 0.28, NV)); for (const x of [351, 446, 540, 659]) for (const y of [331, 426]) sq(x, y, 'k', '#8497a8');
  [['1', 623], ['2', 647], ["1+2'", 670], ["1+1'", 694]].forEach(([s, x], i) => { t(s, x, 217, 1.6); p.dot(X(x), Y(236), 1.35, NV).led(X(x), Y(236), '#ff3b30', i === 3, 1.1, steady); }); lines([[659, 248], [659, 276]], 0.35, NV); t('LINE SELECT', 657, 293, 2.8); t('DETUNE', 657, 387, 2.8);
  box(741, 190, 917, 267, { s: NV, lw: 0.35 }); R(200, 253, 6).forEach((y) => lines([[741, y], [917, y]], 0.18, NV)); for (const x of [822, 869]) lines([[x, 190], [x, 253]], 0.25, NV); lines([[741, 252], [768, 191], [778, 217], [793, 221], [801, 245], [822, 209], [869, 209], [876, 231], [889, 209], [917, 252]], 0.5); t('SUSTAIN', 846, 201, 1.4, { c: NV, w: 750 }); t('AFTER ENV', 893, 201, 1.4, { c: NV, w: 750 }); t('KEY ON', 762, 250, 1.6); t('KEY OFF', 892, 250, 1.6); t('ENVELOPE', 829, 260.5, 1.8); plate('SUS', 838, 245, 3.6, 2, { size: 1.6, r: 0 }); plate('END', 934, 245, 4, 2, { size: 1.6, r: 0 });
  const K = { marks: 'tick', col: NV }; bar('ANALOG FILTER', 292); bar('CHORUS', 387); T([['CUTOFF', 775], ['RESO', 884]], 368, 2.8); T([['RATE', 775], ['AMT', 884]], 462, 2.8); for (const x of [775, 884]) for (const y of [331, 426]) pin(x, y, K); lines([[946, 267], [946, 455]], 0.4);
  t('TEMPO', 1010, 197); pin(1011, 236, K); t('MEMORY', 1010, 273); t('VIBRATO WAVE', 1126, 197, 2.1); lines([[1056, 227], [1056, 267], [1198, 267], [1198, 227]], 0.35, NV); for (const x of [1091.5, 1127, 1162.5]) lines([[x, 227], [x, 267]], 0.3, NV); ['tri', 'saw', 'ramp', 'sq'].forEach((s, i) => { const x = 1074 + i * 35.5; t(String(i + 1), x, 238, 1.6); wave(s, x, 254, 1.7, 0.3); });
  for (const [s, x, y] of [['WRITE', 1010, 292], ['FUNC', 1105, 292], ['ACTIVE', 1010, 387], ['CLEAR', 1105, 387]]) plate(s, x, y, 11, 2.7, { r: 0 }); T([['PLAY', 1010], ['RECORD', 1105]], 368); sq(1011, 331, 'k', '#8497a8'); sq(1105, 331, 'k', '#8497a8'); sq(1011, 426, 'k', '#8497a8'); sq(1105, 426, 'R');
});

// ---------------------------------------------------------------- UB-Xa mini
const UB = '#46a4dc';
def('ub-xa-mini', [52, 47, 1100, 420], { bg: '#1b1d1f', ink: '#eff1f2', st: 'semi-expanded', big: 0.92, brushed: 0 }, { lit: [2, 5, 8, 12], labels: [...KEYS, 'M8,FREE-,STYLE', 'M9,ON/OFF', 'M10,SMOOTH', ',CLEAR', ',4-POLE', ',SINE', ',SAW', ',SQUARE', ',TRIGGER,SYNC'], groups: [[1, 2, 'CLEAR'], [3, 5, 'SCALE'], [9, 11, 'MOTION SEQUENCE'], [12, 12, 'VCF'], [13, 16, 'LFO']] }, '#a57a45', (k, p) => {
  const { X, Y, g, at, plate, sq, pin, jack, phones, power, mini, lines, box, screws, side, din, wave, arcs, mm } = k, B = '#1b1d1f';
  for (let i = 0; i < 19; i++) { const y = 80 + i * 20.3; for (const [a, b] of i < 4 ? [[62, 1000], [1114, 1140]] : [[62, 239], [251, 568], [580, 799], [810, 1008], [1020, 1102], [1114, 1140]]) if (i || a > 1000 || true) lines([[i ? a : Math.max(a, 98), y], [i ? b : Math.min(b, 1096), y]], 0.42, UB); }
  // words knock the lines out behind them
  const t = (s, x, y, size = 2.8, o = {}) => { g.font = `600 semi-expanded ${size * 0.92}px ${FF}`; const h = (g.measureText(s).width / 2 + 0.7) * mm; box(x - h, y - size * 2, x + h, y + size * 2, { f: B }); k.t(s, x, y, size, o); }, T = (l, y, z) => l.forEach(([s, x]) => t(s, x, y, z));
  box(214, 82, 450, 132, { f: B }); screws([[79, 72], [1126, 77], [77, 427], [1126, 433]]); power(115, 167, 63, 119);
  const [lx, ly] = at(293, 105); g.save(); g.font = `700 9.6px "Cooper Black", "Bookman Old Style", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#d5d8da'; g.lineWidth = 0.28; g.translate(lx, ly); g.strokeText('UB-Xa', 0, 0, 25.5); g.restore(); mini(380, 118, 2.9, UB); t('ANALOG SYNTHESIZER', 310, 138, 2.7);
  box(494, 70, 540, 142, { f: B }); plate('FUNC', 517, 78, 7.8, 2.7); sq(517, 120); T([['TEMPO', 625], ['VOLUME', 710], ['MIDI IN', 1060]], 64, 2.9); t('IN SYNC OUT', 919, 65, 2.9); phones(794, 63); pin(625, 118, { ...RED, blink: 1 }); pin(710, 118); jack([794, 883, 957], 120); din(1060, 123);
  for (const y of [231, 360]) p.dot(X(149), Y(y), 11, B); arcs(149, 231, 10.6, -75, 75, 0.35); arcs(149, 360, 10.6, -75, 75, 0.35);
  for (const [s, x, y] of [['POLY', 77, 219], ['UNI', 93, 189], ['OCT', 127, 170], ['5TH', 175, 170], ['RING', 212, 189], ['RING', 227, 217], ['POLY', 227, 231], ["32'", 81, 347], ["16'", 98, 317], ["8'", 131, 298], ["4'", 167, 298], ["2'", 200, 317], ["1'", 213, 347]]) t(s, x, y, 2.5);
  p.k(X(149), Y(231), 'skirt').k(X(149), Y(360), 'skirt').k(X(335), Y(231), 'skirt').k(X(638), Y(231), 'skirt');
  T([['LFO SPEED', 335], ['WAVEFORM', 487], ['FREQ', 638], ['RESO', 757], ['ATTACK', 850], ['DECAY', 967]], 171); box(446, 200, 552, 221, { f: B }); wave('ramp', 456, 210, 1.3, 0.35); wave('sq', 487, 210, 1.4, 0.35); k.t('BOTH', 528, 211); p.box(X(461), Y(226), X(513), Y(248), { f: '#050506', r: 0.4 }); p.b(X(487), Y(235), 3.6, 4.6, { c: '#26282b', t: 5, frame: 'rgba(0,0,0,0)' });
  T([['PWM – MOD – FREQ', 349], ['DETUNE', 523], ['ENV', 638], ['MOD', 757], ['SUSTAIN', 850], ['RELEASE', 968]], 312); for (const x of [757, 850, 967]) pin(x, 237); for (const x of [289, 407, 526, 638, 757, 850, 967]) pin(x, 365);
  T([['OSCILLATORS', 407], ['FILTER', 687], ['ENVELOPE', 909]], 413, 3.3); box(1022, 178, 1098, 440, { f: B }); side(1060, [[185, 201, 237], [273, 288, 325], [361, 376, 412]], ['k', 'R', 'r'], { wd: 9.8 });
});

// ---------------------------------------------------------------- D mini
const DG = '#b3b4b8';
def('d-mini', [14.6, 11.5, 1220, 465], { bg: '#1d1e1f', ink: DG, brushed: 0.04, st: 'semi-condensed' }, { lit: [0, 4, 8, 12], labels: [...KEYS, 'M8,FREE-,STYLE', 'M9,ON/OFF', 'M10,SMOOTH', ',CLEAR', ',SAW', ',TRI', ',SQUARE', ',RAND', ',TRIGGER,SYNC'], groups: [[1, 2, 'CLEAR'], [3, 5, 'SCALE'], [9, 11, 'MOTION SEQUENCE'], [12, 16, 'LFO']] }, '#a47d45', (k, p) => {
  const { X, Y, g, at, t, T, plate, sq, pin, lo, jack, phones, power, mini, lines, box, screws, spots, side, din, wave, arcs } = k, BG = '#1d1e1f', N = { marks: 'num', c: '#3a3c3f' };
  screws([[45, 45], [1204, 45], [45, 444], [1204, 444]]); power(83, 140, 31, 95); { const [x, y] = at(242, 51), G = '#a98458'; g.strokeStyle = G; g.lineWidth = 1.15; g.beginPath(); g.roundRect(x + 0.6, y + 0.6, 7.9, 6.1, [0, 2, 2, 0]); g.stroke(); g.lineWidth = 0.9; g.beginPath(); g.roundRect(x + 2.7, y + 2.5, 3.7, 2.3, [0, 0.9, 0.9, 0]); g.stroke(); } mini(311, 89, 2.8); t('ANALOG SYNTHESIZER', 327, 117, 2.5, { w: 550 });
  plate('FUNC', 530, 48, 7.6, 2.5); sq(530, 95); T([['TEMPO', 650], ['VOLUME', 744], ['MIDI IN', 1134]], 31); t('IN  SYNC  OUT', 982, 31); phones(838, 30); pin(650, 95, { ...RED, marks: 'tick', blink: 1 }); lo(650, 95, 'LOW', 'HIGH', 26, 36, 2.3); pin(744, 95, N); jack([838, 937, 1019], 95); din(1134, 95);
  spots([['POLY', 43, 205], ['UNI', 62, 174], ['OCT', 95, 156], ['5TH', 147, 156], ['RING', 185, 174], ['RING', 202, 205], ['POLY', 202, 221], ["32'", 49, 352], ["16'", 68, 321], ["8'", 104, 301], ["4'", 140, 301], ["2'", 176, 321], ["1'", 191, 352]]); for (const y of [224, 369]) { arcs(120, y, 9.8, -72, -48, 0.35); arcs(120, y, 9.8, 48, 72, 0.35); arcs(120, y, 9.8, -8, 8, 0.35); }
  for (const [s, a, b, c, d, w] of [['OSCILLATOR', 223, 144, 554, 290, 118], ['CONTROLLER', 223, 303, 554, 448, 122], ['MIXER', 565, 144, 710, 448, 62], ['FILTER', 721, 144, 1088, 290, 68], ['CONTOUR', 721, 303, 1088, 448, 92]]) { box(a, b, c, d, { s: DG, lw: 0.4, r: 1.6 }); const m = (a + c) / 2; box(m - w / 2, d - 6, m + w / 2, d + 6, { f: BG }); t(s, m, d + 0.5, 3); }
  p.k([X(120), X(469)], Y(224), { d: 16.5, h: 10.5, c: '#191a1d', ticks: 0, shape: 'sel' }).k(X(120), Y(369), { d: 16.5, h: 10.5, c: '#191a1d', ticks: 0, shape: 'sel' }); p.k([X(321), X(838)], Y(229), { d: 13, h: 10.5, c: '#121315', ticks: 0, shape: 'lobe' });
  T([['DETUNE', 321], ['NOISE', 612], ['CUTOFF', 838], ['EMPHASIS', 937], ['CNTR AMT', 1035]], 166); wave('tri', 398, 210, 1.1, 0.3); wave('tri', 418, 176, 1.1, 0.3); wave('ramp', 449, 159, 1.1, 0.3); for (const [x, y] of [[488, 159], [522, 175], [540, 210]]) wave('sq', x, y, 1.1, 0.3);
  T([['MOD DEPTH', 272], ['LFO RATE', 370], ['ATTACK', 838], ['DECAY', 937], ['SUSTAIN', 1035]], 322); for (const [x, y] of [[271, 386], [370, 386], [612, 230], [937, 230], [1035, 230], [838, 386], [937, 386], [1035, 386]]) pin(x, y, N);
  box(706, 160, 726, 190, { f: BG }); box(706, 316, 726, 345, { f: BG }); t('FILTER', 715, 166); t('MODULATION', 715, 183); t('CONTOUR', 715, 322); t('DECAY', 715, 338); t('ON', 753, 272); t('ON', 753, 428); t('ON', 513, 322); t('OSC MOD', 469, 428); t('WHITE', 612, 297); t('PINK', 612, 428);
  p.rk(X(468), Y(361), 7.6, 14, '#2340b4', { vert: 1 }).rk(X(612), Y(361), 7.6, 14, '#e23a3e', { vert: 1 }).rk(X(715), Y(231), 14, 7.6, '#2340b4').rk(X(715), Y(386), 14, 7.6, '#dcdcd9');
  side(1134, [[163, 181, 222], [262, 280, 321], [360, 378, 419]], ['k', 'R', 'k'], { wd: 8.8, h: 2.6 });
});

// ---------------------------------------------------------------- AKS mini
const AB = '#4aa5e8';
def('aks-mini', [24, 21.7, 1192, 455], { bg: '#e8e9ea', ink: '#212427', brushed: 0.05, metal: 0.2, st: 'semi-expanded', wt: 450, big: 0.95 }, { bg: '#17181a', key: AB, ink: '#0d1013', box: '#0d1013', blk: '#17181a', blkInk: AB, led: '#ff5a5a', lit: [2, 5, 8, 10], labels: [...KEYS, 'M8,ON/OFF', 'M9,SMOOTH', 'M10,CLEAR', ',SINE', ',SAW', ',SQUARE', ',RAND', ',X', ',Y'], groups: [[1, 2, 'CLEAR'], [3, 5, 'SCALE'], [8, 10, 'MOTION SEQUENCE'], [11, 14, 'LFO'], [15, 16, 'JOYSTICK']] }, AB, (k, p) => {
  const { X, Y, g, at, t, T, plate, sq, pin, lo, jack, phones, power, mini, lines, poly, box, screws, side, din, wave } = k, D = { marks: 'dot' }, GY = { c: '#777c80', ...D }, RD = { ...RED, ...D, c: '#ff5a4e', top: '#ff8a70' }, L = { line: 1 };
  screws([[54, 53], [1187, 53], [54, 443], [1186, 443]]); power(90, 146, 39, 101); t('AKS', 283, 88, 8.2, { c: AB, w: 750, st: 'expanded' }); mini(348, 95, 2.9); t('ANALOG SYNTHESIZER', 320, 121, 2.2, { ls: 0.35 });
  plate('FUNC', 527, 55, 9, 3.2, L); sq(527, 101); T([['TEMPO', 644], ['REVERB', 736], ['VOLUME', 829], ['SYNC', 1005], ['MIDI IN', 1118]], 39); phones(925, 37); pin(644, 101, { ...RD, blink: 1 }); pin(736, 101, D); pin(829, 101, D); lo(736, 101, 'DRY', 'WET', 33, 34); lo(829, 101, '0', '10', 20, 34); jack([925, 1005], 101); din(1118, 101);
  lines([[40, 150], [1201, 150]], 0.45, AB); for (const x of [273, 586, 702, 819, 1051]) lines([[x, 150], [x, 459]], 0.45, AB); T([['JOYSTICK', 154], ['OSCILLATOR', 429], ['LFO', 644], ['FILT/OSC', 760], ['ENV SHAPER', 934]], 163, 2.9);
  p.k(X(154), Y(281), { d: 28.4, h: 3, c: '#26282a', line: 0, ticks: 0, skirt: 0 }).k(X(154), Y(281), { d: 20.4, h: 10, c: '#4a4c4f', line: 0, ticks: 0, skirt: 0 });
  lines([[255, 218], [255, 345]], 0.3); lines([[92, 382], [218, 382]], 0.3); for (const s of [-1, 1]) { poly([[255, 281.5 + s * 68], [251, 281.5 + s * 58], [259, 281.5 + s * 58]], '#212427'); poly([[155 + s * 67, 382], [155 + s * 57, 378], [155 + s * 57, 386]], '#212427'); }
  box(344, 183, 398, 230, { f: '#121315', r: 1.6 }); p.dot(X(371), Y(281), 13.5, '#121315'); { const [x, y] = at(371, 281); g.strokeStyle = '#f0f1f2'; g.lineWidth = 0.35; g.beginPath(); for (let i = -5; i <= 5; i++) { const a = (i * 30 * Math.PI) / 180; g.moveTo(x + Math.sin(a) * 10.9, y - Math.cos(a) * 10.9); g.lineTo(x + Math.sin(a) * 13, y - Math.cos(a) * 13); } g.stroke(); } poly([[371, 184], [375, 190], [371, 196], [367, 190]], '#f0f1f2'); t('DETUNE', 371, 355, 2.5, { c: '#f0f1f2' }); p.k(X(371), Y(281), { d: 18, h: 11, c: '#26282b', cap: '#2f9be8', ticks: 0, shape: 'lobe', turn: 0 });
  plate('UNI', 323, 378, 10, 3.2, L); plate('POLY', 419, 378, 10, 3.2, L); sq(323, 419); sq(419, 419); lines([[355, 419], [387, 419]], 0.35); t('OCT –', 323, 453, 2.4); t('OCT +', 420, 453, 2.4);
  const col = (x, rows) => rows.forEach(([s, o, note], i) => { const y = 226 + i * 96; t(s, x, y - 41, 2.8); pin(x, y, o); lo(x, y, '0', '10', 21, 34, 2.3); if (note) { t(note, x + 45, y + 18, 2); lines([[x + 48, y - 2], [x + 40, y + 6]], 0.25); poly([[x + 38, y + 8], [x + 44, y + 6], [x + 40, y + 2]], '#212427'); } });
  col(527, [['shape', { c: '#a6dd3c', glow: 1, top: '#f2ea62', ...D }], ['level', GY], ['level', GY]]); wave('ramp', 527, 356, 1.1, 0.3); wave('sq', 527, 452, 1.2, 0.3); col(644, [['frequency', GY], ['pitch int', GY], ['cutoff int', GY]]); col(760, [['frequency', { c: '#3a66e8', glow: 1, top: '#6d92ff', ...D }], ['response', GY], ['eg int', RD]]); col(877, [['attack', RD, 'SLOW'], ['on', GY, 'LONG'], ['decay', GY, 'SLOW']]); col(993, [['off', RD, 'MAN'], ['trapez', GY], ['signal', GY]]);
  side(1117, [[166, 185, 226], [262, 282, 322], [358, 378, 419]], ['k', 'R', 'k'], { ...L, wd: 10.4, h: 3.2 });
});

// ---------------------------------------------------------------- Phara-O mini
const GO = '#a98a5c';
const RUNE = { P: [[[0, 1], [0, 0], [0.55, 0.25], [0, 0.5]]], H: [[[0, 0], [0, 1]], [[0.6, 0], [0.6, 1]], [[0, 0.5], [0.6, 0.5]]], A: [[[0, 1], [0.32, 0], [0.64, 1]], [[0.1, 0.66], [0.54, 0.66]]], R: [[[0, 1], [0, 0], [0.55, 0.25], [0, 0.5], [0.55, 1]]], '-': [[[0, 0.5], [0.4, 0.5]]], O: [[[0.36, 0.02], [0.72, 0.5], [0.36, 0.98], [0, 0.5], [0.36, 0.02], [0.72, 0.5]]], V: [[[0, 0], [0.3, 1], [0.5, 0]]], C: [[[0.45, 0], [0, 0.5], [0.45, 1]]], F: [[[0, 1], [0, 0], [0.5, 0.2]], [[0, 0.35], [0.5, 0.58]]], L: [[[0, 0], [0, 1], [0.45, 0.85]]], E: [[[0.5, 0], [0, 0.25], [0.4, 0.5], [0, 0.75], [0.5, 1]]], N: [[[0, 1], [0, 0], [0.55, 1], [0.55, 0]]], D: [[[0, 1], [0, 0], [0.5, 0.5], [0, 1], [0, 0]]], Y: [[[0, 0], [0.28, 0.45], [0.56, 0]], [[0.28, 0.45], [0.28, 1]]] };
/** small signs in a box of 10 x 10 around the middle: strokes and filled shapes */
const SIGN = {
  eye: (g) => { g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(0, -5, 6, -0.5); g.quadraticCurveTo(0, 3.4, -6, 0); g.moveTo(-6, -3); g.quadraticCurveTo(0, -7, 6, -3); g.moveTo(-1, 2); g.lineTo(-1.6, 5); g.moveTo(1, 1.8); g.quadraticCurveTo(3, 6, 5.4, 4.4); g.stroke(); g.beginPath(); g.arc(0, -0.8, 1.7, 0, 7); g.fill(); },
  scarab: (g) => { g.beginPath(); g.ellipse(0, 0.8, 2.3, 3.3, 0, 0, 7); g.arc(0, -3.2, 1.3, 0, 7); g.fill(); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * 2, -0.6); g.lineTo(s * 7.5, -1.2); g.moveTo(s * 2, 0.5); g.lineTo(s * 6.6, 0.3); g.moveTo(s * 1.6, 3); g.lineTo(s * 3, 5); g.moveTo(s * 1.2, -3.4); g.lineTo(s * 2.4, -5); } g.stroke(); },
  bird: (g) => { g.beginPath(); g.moveTo(-3.6, -3.6); g.quadraticCurveTo(-1.6, -6, -0.2, -3.6); g.quadraticCurveTo(2.6, -1, 4, 4); g.quadraticCurveTo(0, 3.4, -1.6, 1); g.quadraticCurveTo(-2.6, -1, -1.9, -3); g.fill(); g.beginPath(); g.moveTo(-0.6, 2); g.lineTo(-0.8, 5); g.moveTo(0.8, 3); g.lineTo(0.8, 5); g.moveTo(-2, 5); g.lineTo(2, 5); g.stroke(); },
  jackal: (g) => { g.beginPath(); g.moveTo(-5, -2.6); g.lineTo(-3.4, -5); g.lineTo(-2.4, -3); g.lineTo(-1.6, -0.6); g.lineTo(3.6, -0.8); g.lineTo(5, 3); g.lineTo(3.8, 1.6); g.lineTo(3.4, 5); g.lineTo(2.4, 5); g.lineTo(2, 1.4); g.lineTo(-1.6, 1.6); g.lineTo(-2.4, 5); g.lineTo(-3.4, 5); g.lineTo(-3, -0.4); g.fill(); },
  wings: (g) => { SIGN.jackal(g); g.beginPath(); g.moveTo(0, -0.6); g.quadraticCurveTo(1, -5, 5, -5); g.quadraticCurveTo(3.4, -2, 1.4, -0.6); g.fill(); },
  lotus: (g) => { g.beginPath(); for (const a of [-3.4, -1.7, 0, 1.7, 3.4]) { g.moveTo(0, 0.4); g.lineTo(a, -5); } g.moveTo(-3.4, -5); g.quadraticCurveTo(0, -3.4, 3.4, -5); g.moveTo(0, 0); g.quadraticCurveTo(-0.4, 3, 1.4, 5); g.stroke(); },
  man: (g) => { g.beginPath(); g.arc(-0.8, -4, 1, 0, 7); g.fill(); g.beginPath(); g.moveTo(-1.4, -2.8); g.lineTo(1.6, -2.2); g.lineTo(1.8, 1); g.lineTo(2.6, 5); g.lineTo(1.4, 5); g.lineTo(0.4, 1.8); g.lineTo(-0.8, 5); g.lineTo(-2, 5); g.lineTo(-0.6, 0.6); g.fill(); g.beginPath(); g.moveTo(-1, -2.2); g.lineTo(-3.4, 1); g.stroke(); },
  throne: (g) => { g.beginPath(); g.arc(0, -4, 1, 0, 7); g.fill(); g.beginPath(); g.moveTo(-0.8, -2.8); g.lineTo(1.6, -2.8); g.lineTo(1.6, 1.4); g.lineTo(-2.4, 1.4); g.lineTo(-2.4, 5); g.lineTo(-3.4, 5); g.lineTo(-3.4, 0); g.lineTo(-0.6, -0.2); g.fill(); g.strokeRect(-1.2, 2, 3.6, 3); g.beginPath(); g.moveTo(2.4, 2); g.lineTo(2.4, -1.6); g.stroke(); },
  tent: (g) => { g.beginPath(); g.moveTo(-4, 5); g.lineTo(0, -5); g.lineTo(3.4, 5); g.moveTo(0, -5); g.lineTo(-0.6, 5); g.moveTo(0, -5); g.lineTo(1.4, 5); g.stroke(); },
  loop: (g) => { g.beginPath(); g.ellipse(0, -2.4, 1.9, 2.6, 0, 0, 7); g.moveTo(-1.4, -0.6); g.lineTo(2, 4.6); g.moveTo(1.4, -0.6); g.lineTo(-2, 4.6); g.moveTo(-3, 4.8); g.lineTo(3, 4.8); g.stroke(); },
  horns: (g) => { g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * 1.4, 5); g.quadraticCurveTo(s * 4, 1, s * 3, -1); g.quadraticCurveTo(s * 2.6, -4, s * 1, -5); } g.moveTo(-1, -5); g.lineTo(1, -5); g.stroke(); },
  shrine: (g) => { g.beginPath(); g.roundRect(-3.8, -5, 7.6, 10, 1.6); g.moveTo(0, -4); g.lineTo(0, 2.6); g.moveTo(-1.6, -4); g.lineTo(0, -1); g.lineTo(1.6, -4); g.moveTo(-3.8, 3); g.lineTo(3.8, 3); g.stroke(); },
  harp: (g) => { g.beginPath(); for (let i = -4; i <= 4; i += 1.3) { g.moveTo(i, -4.4); g.lineTo(i * 0.8, 5); } g.moveTo(-5, -4.6); g.quadraticCurveTo(0, -3.2, 5, -4.6); g.moveTo(-4, 5); g.lineTo(4, 5); g.moveTo(-4, 1); g.lineTo(5.6, 0); g.lineTo(5.6, 4); g.stroke(); },
  scale: (g) => { g.beginPath(); g.moveTo(0, -5); g.lineTo(0, 5); g.moveTo(-4, -0.8); g.lineTo(4, -0.8); g.moveTo(-1.4, -4); g.lineTo(0, -5); g.lineTo(1.4, -4); g.stroke(); g.beginPath(); for (const s of [-1, 1]) g.arc(s * 2.6, -1.8, 0.9, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 2, 1.2, 1.7, 0, 0, 7); g.stroke(); },
};
def('phara-o-mini', [15, 12.5, 1251, 477], { bg: '#171819', ink: '#f0f1f2', st: 'semi-condensed', brushed: 0.025 }, { lit: [2, 5, 8, 12], ink: '#eef0f1', labels: [...KEYS, 'M8,TEMPO,DELAY', 'M9,FREE-,STYLE', 'M10,ON/OFF', ',SMOOTH', ',CLEAR', ',SAW', ',TRI', ',SQUARE', ',TRIGGER,SYNC'], groups: [[1, 2, 'CLEAR'], [3, 5, 'SCALE'], [10, 12, 'MOTION SEQUENCE'], [13, 16, 'LFO']] }, '#94744a', (k, p) => {
  const { X, Y, g, at, t, T, plate, sq, pin, jack, phones, power, mini, screws, spots, side, din, arcs, mm } = k, TW = { marks: 'two' }, G = { c: '#7f878d', ...TW }, RL = { ...RED, ...TW };
  const rune = (s, x, y, H, gap, lw, c) => { const [a, b] = at(x, y), W = [...s].map((q) => Math.max(...RUNE[q].flat().map((z) => z[0]))), tot = W.reduce((i, j) => i + j, 0) * H + gap * (s.length - 1); let o = a - tot / 2; g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'miter'; g.lineCap = 'butt'; [...s].forEach((q, i) => { for (const l of RUNE[q]) { g.beginPath(); l.forEach(([u, v], n) => g[n ? 'lineTo' : 'moveTo'](o + u * H, b + (v - 0.5) * H)); g.stroke(); } o += W[i] * H + gap; }); };
  const sign = (n, x, y, s, c = GO) => { const [a, b] = at(x, y); g.save(); g.translate(a, b); g.scale(s, s); g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.55; g.lineJoin = g.lineCap = 'round'; SIGN[n](g); g.restore(); };
  screws([[46, 46], [1233, 46], [46, 454], [1233, 454]]); power(84, 143, 32, 96); rune('PHARA-O', 290, 78, 6.6, 0.85, 0.8, GO); mini(404, 93, 2.7); t('ANALOG SYNTHESIZER', 335, 119, 2.5, { ls: 0.35 }); plate('FUNC', 543, 48, 7.6, 2.5); sq(543, 97);
  T([['TEMPO', 665], ['VOLUME', 762], ['MIDI IN', 1161]], 31); t('IN  SYNC  OUT', 1005, 31); phones(858, 30); pin(665, 96, { ...RL, blink: 1 }); pin(762, 96, { c: '#2c2e31', ...TW }); jack([858, 960, 1044], 96); din(1161, 96);
  [['wings', 87], ['lotus', 133], ['jackal', 177], ['shrine', 227], ['man', 272], ['scarab', 331], ['horns', 394], ['man', 440], ['tent', 483], ['eye', 536], ['throne', 580], ['throne', 612], ['man', 645], ['jackal', 704], ['scarab', 742], ['shrine', 797], ['bird', 846], ['loop', 887], ['throne', 923], ['harp', 975], ['scale', 1030], ['bird', 1076]].forEach(([n, x]) => sign(n, x, 170, 0.66));
  /** half wheel with three sectors; f = 1 opens upward, -1 downward */
  const fan = (x, y, f) => { const [cx, cy] = at(x, y), q = (r0, r1, a, b, lw) => { if (a > b) [a, b] = [b, a]; const s = f > 0 ? (d) => ((d - 90) * Math.PI) / 180 : (d) => ((90 - d) * Math.PI) / 180; g.beginPath(); g.arc(cx, cy, r1, s(a), s(b), f < 0); g.arc(cx, cy, r0, s(b), s(a), f > 0); g.closePath(); g.lineWidth = lw; g.stroke(); }; g.strokeStyle = GO; g.lineJoin = 'miter'; for (const s of [-1, 1]) { q(12.4, 21.3, s * 33, s * 90, 0.28); q(13.3, 20.4, s * 36, s * 87, 0.22); } q(12.8, 20.8, -28, 28, 0.85); for (const r of [9.6, 10.5]) { g.beginPath(); g.arc(cx, cy, r, f > 0 ? Math.PI : 0, f > 0 ? 0 : Math.PI); g.lineWidth = 0.25; g.stroke(); } };
  for (const [x, y, f] of [[400, 238, -1], [753, 238, -1], [223, 469, 1], [577, 469, 1], [930, 469, 1]]) fan(x, y, f); rune('VCO', 400, 250, 3.9, 0.75, 0.42, '#f0f1f2'); rune('VCF', 753, 250, 3.9, 0.75, 0.42, '#f0f1f2'); rune('LFO', 223, 459, 3.9, 0.75, 0.42, '#f0f1f2'); rune('ENV', 577, 459, 3.9, 0.75, 0.42, '#f0f1f2'); rune('DLY', 930, 459, 3.9, 0.75, 0.42, '#f0f1f2');
  sign('man', 577, 262, 1.25); sign('throne', 401, 430, 1.1); sign('throne', 752, 437, 0.95);
  const w = (s, x, y) => { g.font = `600 semi-condensed 2.8px ${FF}`; const h = (g.measureText(s).width / 2 + 0.5) * mm; k.box(x - h, y - 9, x + h, y + 9, { f: '#171819' }); t(s, x, y, 2.8); };
  for (const [s, x, y, o] of [['PORTA', 311, 262, G], ['ENV MOD', 488, 262, RL], ['DETUNE', 400, 327, G], ['RESO', 665, 262, G], ['ENV MOD', 841, 262, G], ['CUTOFF', 753, 327, RL], ['RATE', 223, 358, RL], ['DECAY/RELEASE', 577, 358, RL], ['TIME', 930, 358, G], ['VCO MOD', 134, 421, G], ['VCF MOD', 311, 421, RL], ['ATTACK', 488, 421, G], ['SUSTAIN', 665, 421, G], ['FEEDBACK', 841, 421, RL], ['DRY/WET', 1018, 421, G]]) { w(s, x, y - 37); pin(x, y, o); }
  spots([["32'", 70, 252], ["16'", 88, 225], ["8'", 119, 207], ["4'", 152, 207], ["2'", 183, 225], ["1'", 195, 252], ['POLY', 946, 252], ['UNI', 960, 225], ['OCT', 991, 207], ['5TH', 1046, 207], ['RING', 1081, 225], ['RING', 1091, 252], ['POLY', 1091, 269]], 2.7);
  for (const x of [134, 1019]) { for (const [a, b] of [[-76, -56], [-40, -26], [-8, 6], [26, 40], [56, 76]]) arcs(x, 266, 8.7, a, b, 0.3); p.k(X(x), Y(266), { d: 13.6, h: 8.5, c: '#232527', ticks: 0, shape: 'pin' }); }
  side(1161, [[167, 185, 228], [268, 286, 329], [369, 387, 430]], ['k', 'R', 'k'], { wd: 9, h: 2.7 });
});
