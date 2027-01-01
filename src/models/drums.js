// Behringer TD-3 series, RD-6, RD-8 series and RD-9, laid out from straight-on product photos. x and y are positions in those photos.
import { R, beat, chase, steady, cham, rgb, discGeo, extrudeProfile, upright } from './kit.js';
import { plan } from './replicas.js';

export const DRUMS = {};
const pairs = (xs, s) => xs.map((x, i) => [x, s.split('/')[i]]);
/** square lettering of the product names: x left, y top, h height in mm */
const GL = { R: [[[0, 0], [1, 0], [1, 0.5], [0, 0.5]], [[0, 0.5], [0, 1]], [[1, 0.66], [1, 1]]], D: [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0.4]]], T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]], 3: [[[0, 0], [1, 0], [1, 1], [0, 1]], [[0.25, 0.5], [1, 0.5]]], 6: [[[1, 0], [0, 0], [0, 1], [1, 1], [1, 0.5], [0, 0.5]]], 9: [[[0, 1], [1, 1], [1, 0], [0, 0], [0, 0.5], [1, 0.5]]], '-': [[[0, 0.5], [0.55, 0.5]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]], Y: [[[0, 0], [0, 0.5], [1, 0.5]], [[1, 0], [1, 1], [0.3, 1]]], M: [[[0, 1], [0, 0], [1, 0], [1, 1]], [[0.5, 0], [0.5, 1]]], O: [[[0.5, 0], [1, 0], [1, 1], [0, 1], [0, 0], [0.5, 0]]], E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.9, 0.5]]], S: [[[1, 0], [0, 0], [0, 0.5], [1, 0.5], [1, 1], [0, 1]]], I: [[[0, 0], [0, 1]]], G: [[[1, 0], [0, 0], [0, 1], [1, 1], [1, 0.5], [0.55, 0.5]]], N: [[[0, 1], [0, 0], [1, 0], [1, 1]]] };
const tech = (p, str, x, y, W, h, c, bold = 0.24) => {
  const g = p.g, wd = { '-': 0.55, I: 0, ' ': 0.2 }, lw = h * bold, H = h - lw, n = [...str], gap = lw * 1.55, sum = n.reduce((a, q) => a + (wd[q] ?? 1), 0), w = (W - lw - gap * (n.length - 1)) / sum; let o = x + lw / 2;
  g.save(); g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'butt'; g.lineJoin = 'miter'; for (const q of n) { for (const l of GL[q] || []) p.round(l.map(([a, b], i) => { const e = i === 0 ? l[1] : i === l.length - 1 && q !== 'D' ? l[i - 1] : null, s = e ? lw / 2 : 0; return [o + a * w + (e ? Math.sign(a - e[0]) * s : 0), y + lw / 2 + b * H + (e ? Math.sign(b - e[1]) * s : 0)]; }), h * 0.16); o += (wd[q] ?? 1) * w + gap; } g.restore();
};
/** pressed into the front edge: a bit darker than the case */
const press = (hex) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.84 + 3).toString(16).padStart(2, '0')).join('')}`;
const light = (hex) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.8 + 51).toString(16).padStart(2, '0')).join('')}`;
/** the maker's triangle, W wide, middle at x y */
export const logo = (p, x, y, W, c) => {
  const g = p.g, H = W * 0.74, q = W * 0.09, P = [[0, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]; g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = W * 0.028; g.beginPath(); g.moveTo(-W / 4, 0); for (let i = 0; i < 3; i++) g.arcTo(...P[i], ...P[(i + 1) % 3], q); g.closePath(); g.stroke();
  g.translate(0, H * 0.1); g.rotate(0.62); g.beginPath(); g.ellipse(0, 0, W * 0.125, W * 0.21, 0, 0, 7); g.ellipse(-W * 0.028, -W * 0.01, W * 0.085, W * 0.185, 0, 0, 7, true); g.fill('evenodd'); g.beginPath(); g.ellipse(-W * 0.085, W * 0.03, W * 0.03, W * 0.11, 0.1, 0, 7); g.fill(); g.restore();
};
/** smiley of the yellow ones, d across; grin adds the angry eyebrows of the MO */
const smile = (p, x, y, d, c, grin) => {
  const g = p.g, k = d / 2; g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = d * 0.035; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, k, 0, 7); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * k * 0.3, -k * 0.28, k * 0.075, k * 0.19, 0, 0, 7); g.fill(); if (grin) { g.beginPath(); g.moveTo(s * k * 0.6, -k * 0.58); g.lineTo(s * k * 0.16, -k * 0.36); g.stroke(); } g.beginPath(); g.moveTo(s * k * 0.72, k * 0.12); g.lineTo(s * k * 0.56, k * 0.22); g.stroke(); } g.beginPath(); g.arc(0, k * 0.02, k * 0.66, 0.32, Math.PI - 0.32); g.stroke(); g.restore();
};
/** back of the case: list of [kind, % from the left seen from behind, label] */
const rear = (ink, title, list) => (q) => {
  if (Array.isArray(title)) q.word(q.X(title[0]), q.Y(38), title[1], ink); else if (title) q.txt(title, 84, 26, 5, { w: 800, st: 'normal', c: ink });
  for (const [k, u, s] of list) {
    if (k === 'din') q.din(u, 60, 6.4); else if (k === 'big') q.dot(u, 60, 4.6, '#050506').ring(u, 60, 4.6 * 0.78, '#a9adb0', 4.6 * 0.22); else if (k === 'j') q.dot(u, 60, 2.9, '#050506').ring(u, 60, 2.9 * 0.78, '#a9adb0', 2.9 * 0.22); else if (k === 'usb') q.box(u - 1.7, 44, u + 1.7, 74, { f: '#050506', s: '#c9ccce', lw: 0.8, r: 0.6 }); else if (k === 'sw') q.box(u - 1.9, 46, u + 1.9, 74, { f: '#141416', s: '#000', lw: 0.5, r: 0.5 }); else if (k === 'dc') q.box(u - 1.5, 48, u + 1.5, 72, { f: '#050506', s: '#3b3c3e', lw: 0.6, r: 1.5 });
    if (s) q.txt(s, u, 20, 1.9, { c: ink, w: 650 });
  }
};

// ---------------------------------------------------------------- TD-3 and TD-3-MO
/** The case, measured in the maker's pictures: a nearly flat panel, set in a little from the sides and the back, above a lower rim; in front of it a steep strip with
 * the name pressed in; the bottom shell up to 17 mm. Heights count from the desk. F: half the depth */
const TD = { W: 305, F: 82.5, seam: 17.1, front: 29, edge: 38, rim: 4.7, rear: 43, in: 2.7, back: 2.5, strip: 11 };
const tdCase = (body, base, see) => ({ solid, clear, frost }) => {
  const { W, F, seam, front, edge, rim, rear, in: q, back, strip } = TD, C = rgb(body), B = rgb(base || body), z = F - strip, I = upright(0, 0, 0).identity(), lid = [[F, seam + 0.3], [F, front], [z, edge]], end = [[-F, rear - rim], [-F, seam + 0.3]];
  for (const x of [-1, 1]) for (const y of [-1, 1]) solid.add(discGeo(7, 1.9), upright(x * 122, 0, y * 64), rgb('#0c0c0d'), 'rubber');
  if (!see) {
    solid.add(extrudeProfile([[F - 0.5, 1.7], [F - 0.5, seam], [-F + 0.5, seam], [-F + 0.5, 1.7]], W - 1, -W / 2 + 0.5, 0.9), I, B);
    solid.add(extrudeProfile([...lid, [z - 0.9, edge], [z - 1.5, edge - rim], ...end], W, -W / 2, 0.7), I, C);
    solid.add(extrudeProfile([[z - 0.5, edge - rim - 2], [z - 0.5, edge], [-F + back, rear], [-F + back, rear - rim - 2]], W - q * 2, -W / 2 + q, 0.6), I, C); return;
  }
  // see-through: no part may lie on top of another one, or its colour counts twice. The bottom shell is an open tray.
  clear.add(extrudeProfile([...lid, [-F + back, rear], [-F + back, rear - rim], ...end], W - q * 2, -W / 2 + q, 0), I, C);
  for (const x of [-W / 2, W / 2 - q]) clear.add(extrudeProfile([...lid, [z - 0.9, edge], [z - 1.5, edge - rim], ...end], q, x, 0), I, C);
  const h = seam - 1.7, wall = (w, l, x, y) => frost.add(cham(w, l, h, 0.3), upright(x, 1.7, y), B); for (const s of [-1, 1]) { wall(W - 1, 2, 0, s * (F - 1.5)); wall(2, F * 2 - 5, s * (W / 2 - 1.5), 0); for (let i = -3; i < 4; i++) wall(0.9, 5, i * 38, s * (F - 5)); }
  frost.add(cham(W - 5, F * 2 - 5, 1.2, 0.2), upright(0, 1.7, 0), B);
  for (const x of [-143, 0, 143]) { clear.add(discGeo(2.7, 17), upright(x, seam, F - 8.5), C); clear.add(discGeo(2.7, 22), upright(x, seam, -F + 9), C); } // posts for the screws
};
/** every version with that case; name: pressed into the strip at the front; rd: with the sockets of the RD-6 */
const tdCases = (name, colors, rd) => Object.fromEntries(Object.entries(colors).map(([k, c]) => {
  const { W, F, edge, front, rear, rim, in: q, back, strip } = TD, { base, clear } = c.opt, D = F * 2, ink = c.a.word || c.a.ink;
  return [k, { ...c, opt: { ...c.opt, base: 0, rim: [TD.seam, TD.front], solid: tdCase(c.body, base && base[0], clear), deck: [rear, back, edge, D - strip, W - q * 2, 0],
    faces: name ? [{ deck: [edge, D - strip, front, D, W - 10, 0], clear: 1, draw: (p) => { const w = 66, x = (p.w - w) / 2; tech(p, name, x + 0.35, 4.95, w, 5, light(c.body)); tech(p, name, x, 4.6, w, 5, press(c.body)); } }] : [],
    backs: [{ at: [rear - rim, -F, 2, -F], w: W - 4, draw: tdRear(ink, rd) }] } }];
}));
/** sockets in the back; heights above the desk in mm */
const tdRear = (ink, rd) => (p) => {
  const V = (y) => ((TD.rear - TD.rim - y) / p.l) * 100, t = (s, u, y, z = 2) => p.txt(s, u, V(y), z, { c: ink, w: 650 }), ring = (u, y, r, w = 1.5) => p.dot(u, V(y), r, '#8d9194').dot(u, V(y), r - w, '#08080a');
  p.line([[0, V(TD.seam)], [100, V(TD.seam)]], 'rgba(0,0,0,.28)', 0.4); p.word(p.X(rd ? 15.4 : 32.3), p.Y(V(28.6)), 69, ink);
  ring(65.5, 19.4, 5.1, 1.6); t(rd ? 'START/STOP' : 'OUTPUT', 65.5, 35, rd ? 2.3 : 2.5); if (rd) { ring(58, 19.4, 5.1, 1.6); t('MIX OUT', 58, 35, 2.3); t('VOICE OUT', 41.8, 35, 2.3); pairs([31.4, 35.5, 39.7, 43.8, 48, 52.2], 'OH,CH/CP/CY/LT,HT/SD/BD').forEach(([u, s]) => { ring(u, 18.9, 3.6, 1); t(s.replace(',', '/'), u, 28.4, 1.9); }); } for (const [u, s] of [[72.8, 'OUT/THRU'], [79.8, 'IN']]) { p.dot(u, V(15.6), 9, '#8d9194'); p.din(u, V(15.6), 7.9); t(s, u, 28.4, 1.9); } t('MIDI', 76.3, 35, 2.5);
  p.box(83.9, V(25.2), 88, V(14.9), { f: '#8d9194', r: 0.6 }).box(84.6, V(23.8), 87.3, V(16.3), { f: '#101114', r: 1.2 }); t('USB', 86, 28.6, 1.9); p.box(90, V(24), 91.8, V(18.3), { f: '#141416', s: '#000', r: 0.3 }); t('POWER', 90.9, 35, 2.3); t('OFF / ON', 90.9, 29.5, 1.6); p.box(93.8, V(25), 97, V(15.2), { f: '#101012', r: 0.6 }).ring(95.4, V(20.3), 3, '#3a3b3e', 0.6).dot(95.4, V(20.3), 0.9, '#8d9194'); t('DC INPUT', 95.4, 35, 2.3); t('9V', 95.4, 29.5, 1.6);
  for (const u of [69, 88.8]) p.line([[u, V(36)], [u, V(21)]], ink, 0.35);
};
/** sequencer half, the same on both; M turns TD-3 photo positions into those of the photo in use */
const lower = (p, P, M, { ink, blk, on, btn, bk }) => {
  const k = 0.424, X = (x) => P.X(M(x, 0)[0]), Y = (y) => P.Y(M(0, y)[1]), W = { w: 700 }, red = '#ff4a1c';
  const t = (s, x, y, z = 1.9, c = ink) => s.split('|').forEach((q, i) => p.txt(q, X(x), Y(y + i * z * 2.3), z, { ...W, c })), inv = (a, b, c, d) => p.box(X(a), Y(b), X(c), Y(d), { f: blk, r: 0.5 }), fr = (a, b, c, d) => p.box(X(a), Y(b), X(c), Y(d), { s: ink, lw: 0.4, r: 0.8 }), ln = (pts, w = 0.4, c = ink) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w);
  const B = (x, y, w, h, c = btn) => p.cap(X(x), Y(y), w * k, h * k, '', { c, edge: '#09090a', t: 2.6 }), led = (x, y, m, o = false) => p.led(X(x), Y(y), red, o, 0.95, m);
  fr(52, 241, 122, 297); ln([[81, 241], [81, 257]]); t('D.C.', 65, 250); t('BAR RESET', 101, 250, 1.6); t('CLEAR', 87, 265, 1.8); B(87, 283, 32, 17);
  inv(52, 300, 122, 382); led(87, 308, beat(0, 4, 0.5), true); B(87, 332, 31, 31); t('START/STOP', 87, 360, 2.1, on); t('RAND', 111, 302 + 6, 1.4, on);
  inv(126, 241, 207, 253); t('PITCH MODE', 167, 247.4, 2, on); led(167, 261, steady, true); B(167, 285, 32, 18); ln([[126, 300], [207, 300]]); t('FUNCTION', 150, 308, 1.9); led(190, 308, steady); t('NORMAL|MODE', 180, 320, 1.7); B(144, 333, 18, 31); t('BAR', 145, 360, 1.9);
  // the octave of note buttons
  inv(212, 241, 524, 253); pairs([230, 250, 269, 290, 309, 348, 368, 388, 408, 427, 448, 467, 507], 'C/C♯/D/D♯/E/F/F♯/G/G♯/A/A♯/B/C').forEach(([x, s]) => t(s, x, 247.4, 1.9, on)); pairs([229, 269, 308, 346, 388, 427, 470, 507], 'INT/MIDI/USB/TRIG/1PPS/2PPQ/24PPQ/48PPQ').forEach(([x, s]) => t(s, x, 261, 1.35));
  pairs([249, 289, 368, 408, 447], 'DEL/INS/CH/COPY/PASTE').forEach(([x, s], i) => { p.box(X(x - 11), Y(254), X(x + 11), Y(311), { f: '#0c0c0d', r: 0.5 }); led(x, 261, beat(i, 8, 0)); B(x, 282, 17, 29, bk); t(s, x, 304, 1.4, '#e6e6e4'); });
  const N = [229, 269, 308, 348, 388, 427, 467, 506]; N.forEach((x, i) => { led(x, 308, (_, r) => chase(8, { prog: [0, 3, 6] })(i, r)); B(x, 333, 19, 31); });
  fr(168, 353, 526, 367); t('PATTERN', 187, 360.4, 1.7); N.forEach((x, i) => { t(String(i + 1), x, 360.4, 2.1); inv(x - 8, 374, x + 8, 384); t(String(i + 1), x, 379.4, 1.8, on); }); t('SELECTOR', 190, 377, 1.7);
  pairs([249, 289, 368, 408, 447], 'DEL/INS/CH/CPY/PST').forEach(([x, s]) => { inv(x - 8, 368.5, x + 8, 376); t(s, x, 372.5, 1.4, on); });
  for (const x of [249, 289, 328, 368, 408, 447, 487]) ln([[x, x === 328 || x === 487 ? 255 : 312], [x, 352]], 0.35);
  // time mode
  inv(529, 241, 683, 253); t('TIME MODE', 606, 247.4, 2, on); led(605, 261, steady); B(664, 270, 32, 18); fr(529, 284, 602, 299); t('TRANSPOSE', 566, 281, 1.5); t('DOWN', 546, 292, 1.7); t('UP', 585, 292, 1.7); t('ACCENT', 625, 292, 1.7); t('SLIDE', 664, 292, 1.7);
  p.dot(X(546), Y(272), 1.1, ink); p.ring(X(585), Y(272), 1, ink, 0.4); ln([[620, 272], [630, 272]], 0.6);
  [546, 585, 625, 664].forEach((x, i) => { led(x, 308, beat(i, 4, 0)); B(x, 333, 19, 31); }); t('STEP', 546, 360, 1.9); t('♪♪♪', 585, 360, 2.6); t('♪', 555, 271, 3.4); t('♪', 595, 271, 3.4); t('A', 625, 356, 1.9); t('B', 664, 356, 1.9); t('PATTERN SECTION', 645, 364, 1.5); pairs([546, 585, 625, 664], '9/0/100/200').forEach(([x, s]) => { inv(x - 9, 374, x + 9, 384); t(s, x, 379.4, 1.7, on); });
  fr(687, 241, 757, 297); t('BACK', 722, 262, 2); B(722, 283, 32, 17); t('SEGNO', 722, 250, 1.5); inv(687, 300, 757, 382); t('SYNC', 699, 307, 1.4, on); t('D.S.', 724, 307, 1.6, on); B(722, 333, 31, 31); t('WRITE/NEXT', 722, 360, 2.1, on); t('TAP', 722, 374, 1.8, on);
  // front lip
  ln([[46, 387], [763, 387]], 0.5, 'rgba(0,0,0,.35)');
};

const td = ({ bg, ink, blk, on, btn, bk = btn, kn, face }) => (p) => {
  const P = plan(p, 51.4, 29.9, 706, 357.5, { bg, ink }), { X, Y } = P, W = { w: 700 }, t = (s, x, y, z = 2, c = ink, o) => p.txt(s, X(x), Y(y), z, { ...W, c, ...o }), ln = (pts, w = 0.4) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), ink, w), inv = (a, b, c, d) => p.box(X(a), Y(b), X(c), Y(d), { f: blk, r: 0.4 }), fr = (a, b, c, d) => p.box(X(a), Y(b), X(c), Y(d), { s: ink, lw: 0.4, r: 0.5 });
  p.line([[0, Y(234)], [100, Y(234)]], 'rgba(0,0,0,.3)', 0.5);
  tech(p, 'TD-3', p.X(X(73)), p.Y(Y(42)), 25, 5.6, ink); t('Computer Controlled', 199, 55, 2.9); t('Analog Bass Line Synthesizer', 662, 55, 2.9);
  const well = (x, y, r) => p.dot(X(x), Y(y), r, 'rgba(8,10,12,.72)'), cap = kn === '#d6d8da' ? '#a9abae' : kn, small = { d: 15, h: 13, c: cap, shape: 'cut', face: '#dcdedf', ink: '#4c4f52', ticks: 1 }, big = { ...small, d: 23, h: 16 };
  for (const x of [87, 145, 202, 260, 318, 375, 607, 665, 722]) well(x, 112, 8.5); for (const x of [87, 722, 260, 375]) well(x, x === 87 || x === 722 ? 192 : 194, 12.5);
  pairs([87, 145, 202, 260, 318, 375, 607, 665, 722], 'TUNE/CUTOFF/RESONANCE/ENVELOPE/DECAY/ACCENT/DISTORTION/TONE/LEVEL').forEach(([x, s]) => { p.k(X(x), Y(112), small); t(s, x, 77, 2.2); });
  pairs([421, 456, 491, 526, 561], 'FILTER IN/SYNC IN/CV OUT/GATE OUT/PHONES').forEach(([x, s]) => { p.j(X(x), Y(84), '', { r: 3.2, hex: 2 }).nm(s); s.split(' ').forEach((q, i) => t(q, x, 100 + i * 5, 1.6)); }); p.led(X(535), Y(145), '#ff4a1c', true, 1.1, steady);
  [['TEMPO', 50, 126], ['WAVEFORM', 131, 199], ['PATTERN GROUP', 238, 315], ['MODE', 320, 461], ['DISTORTION', 609, 677], ['VOLUME', 683, 760]].forEach(([s, a, b]) => { fr(a, 139, b, 152); t(s, (a + b) / 2, 146, 2.1); }); inv(205, 139, 238, 152); t('TRACK', 221.5, 146, 2, on); for (const x of [129, 202, 317, 463, 607, 680]) ln([[x, 139], [x, 227]]);
  p.k(X(87), Y(192), big); p.k(X(722), Y(192), big); for (const x of [260, 375]) p.k(X(x), Y(194), { d: 22.5, h: 16, c: cap, line: '#17181a', ink: '#4c4f52', ticks: 0, shape: 'bar' }); t('SLOW', 58, 225, 1.8); t('FAST', 114, 225, 1.8); t('MIN', 698, 225, 1.8); t('MAX', 750, 225, 1.8);
  p.slide([X(165), X(643)], Y(194), { w: 11, h: 4.4, c: '#1c1d1f' }); P.wave('ramp', 140, 194, 1.1, 0.4); P.wave('sq', 190, 194, 1.1, 0.4); t('OFF', 619, 194, 1.8); t('ON', 667, 194, 1.8);
  [[222, 194], [227, 175], [241, 162], [259, 157], [278, 162], [292, 175], [297, 194]].forEach(([x, y], i) => t(String(i + 1), x, y, 1.9)); [[209, 185, 'I'], [207, 159, 'II'], [310, 169, 'III'], [308, 194, 'IV']].forEach(([x, y, s]) => t(s, x, y, 1.8));
  [[411, 168, 'WRITE'], [418, 185, 'PLAY'], [448, 176, 'TRACK']].forEach(([x, y, s]) => { inv(x - 12, y - 5, x + 12, y + 5); t(s, x, y + 0.4, 1.7, on); }); t('PLAY', 416, 204, 1.7); t('WRITE', 410, 220, 1.7); t('PATTERN', 446, 212, 1.7); ln([[429, 204], [434, 204], [434, 220], [425, 220]], 0.35);
  if (face) smile(p, p.X(X(535)), p.Y(Y(188)), 25, ink); else { logo(p, p.X(X(535)), p.Y(Y(182)), 22.5, ink); p.word(p.X(X(535)), p.Y(Y(213)), 30, ink); }
  lower(p, P, (x, y) => [x, y], { ink, blk, on, btn: '#b7b9bb', bk });
};
const TDB = { size: [TD.W, TD.F * 2, TD.front, TD.rear], verified: true, tall: 56 };
const tc = (body, sw, a) => ({ body, sw: [sw, a.blk], a: { bg: body, kn: '#d6d8da', ...a }, opt: { base: a.base && [a.base, 16], clear: a.clear } });
/** the ten colours the TD-3 and the RD-6 share; the last five have a see-through top on a clear base */
const PALE = { ink: '#eae5dd', blk: '#dcd7cf', btn: '#d3d5d6' }, CLEAR = { ...PALE, clear: 1, base: '#cfcfcb' };
const TEN = () => Object.fromEntries(Object.entries({ Silver: ['#a8aaab', { ink: '#17181a', blk: '#1d1e1f', on: '#e6e6e4', btn: '#d6d8d9', bk: '#1f2022' }], Black: ['#1f1f20', { ink: '#dcdbd8', blk: '#b9b8b5', on: '#17181a', btn: '#cdcfd0', bk: '#3a3b3d' }], Red: ['#b43231', { ...PALE, blk: '#c2bcb6', on: '#8e2222', bk: '#2b2c2e' }], Blue: ['#4868a3', { ...PALE, blk: '#cfd0ca', on: '#33507f', bk: '#2b2c2e' }], Yellow: ['#fcb62a', { ink: '#20221f', blk: '#272a28', on: '#fcb62a', btn: '#d6d8d9', bk: '#272a28', face: 1 }], 'Clear red': ['#cc2240', { ...CLEAR, on: '#96182e', bk: '#2b2c2e' }], 'Clear green': ['#4cb441', { ...CLEAR, on: '#266421', bk: '#2b2c2e' }], 'Clear blue': ['#168bdb', { ...CLEAR, on: '#075a80', bk: '#2b2c2e' }], 'Clear purple': ['#7044b4', { ...CLEAR, on: '#7044b4', bk: '#2b2c2e' }], 'Clear orange': ['#f2641e', { ...CLEAR, on: '#9f3206', bk: '#2b2c2e' }] }).map(([k, [c, a]]) => [k, tc(c, c, a)]));
DRUMS['behringer-td-3'] = { ...TDB, make: td, opt: { ppm: 8 }, colors: tdCases('T D - 3', TEN()) };

const mo = ({ bg, ink, blk, on, btn, kn, pt, red }) => (p) => {
  const P = plan(p, 25.8, 18.3, 750.5, 379.5, { bg, ink }), { X, Y } = P, W = { w: 700 }, t = (s, x, y, z = 2, c = ink, o) => s.split('|').forEach((q, i, L) => p.txt(q, X(x), Y(y + (i - (L.length - 1) / 2) * z * 2.6), z, { ...W, c, ...o })), ln = (pts, w = 0.4) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), ink, w), inv = (a, b, c, d) => p.box(X(a), Y(b), X(c), Y(d), { f: blk, r: 0.4 }), fr = (a, b, c, d) => p.box(X(a), Y(b), X(c), Y(d), { s: ink, lw: 0.4, r: 0.5 });
  p.line([[0, Y(230)], [100, Y(230)]], 'rgba(0,0,0,.3)', 0.5);
  tech(p, 'TD-3-MO', p.X(X(45)), p.Y(Y(22)), 47, 6.2, ink); t('Modded Out Analog Bass Line Synthesizer', 157, 51, 2.7);
  pairs([307, 339, 371, 469, 501, 534, 566, 598, 630, 663, 695, 727, 759], 'FILTER|IN/FILTER|FM IN/FILTER|CV IN/ACCENT|IN/SLIDE|IN/GATE|IN/CV|IN/SYNC|IN/ACCENT|OUT/GATE|OUT/CV|OUT/FILTER|OUT/PHONES').forEach(([x, s]) => { p.j(X(x), Y(50), '', { r: 3.2, hex: 2 }).nm(s.replace('|', ' ')); t(s, x, 29, 1.7); });
  const small = { d: 13, h: 15, c: kn, line: pt, skirt: 1, ticks: 1 }, K = (x, y, s, dy = 33) => { p.k(X(x), Y(y), small); if (s) t(s, x, y - dy, 2); };
  pairs([62, 124, 185, 247, 308, 370, 493, 555, 616, 677, 738], 'TUNE/CUTOFF/RESONANCE/ENVELOPE/DECAY/ACCENT/SOFT ATTACK///FILTER TRACKING/OVERDRIVE').forEach(([x, s]) => K(x, 101, s)); t('NORMAL —— DECAY —— ACCENT', 585, 68, 2); K(493, 188, 'SLIDE TIME'); K(616, 188, 'FILTER FM');
  smile(p, p.X(X(432)), p.Y(Y(101)), 17, ink, true);
  [[493, beat(0, 1, 0)], [555, beat(0, 2, 0)], [616, beat(0, 4, 0)]].forEach(([x, m]) => p.led(X(x), Y(136), '#ff3326', false, 1, m)); t('GATE', 510, 136, 1.7);
  p.tog(X(539), Y(188), 0, 1).tog(X(571), Y(188), 0, 1).tog(X(41), Y(165), 0, -1).tog(X(759), Y(165), 0, 1); t('SWEEP|SPEED', 539, 158, 1.7); t('ACCENT|SWEEP', 573, 158, 1.7); t('FAST', 524, 176, 1.4); t('SLOW', 524, 200, 1.4); t('2', 585, 176, 1.6); t('1', 585, 188, 1.6); t('0', 585, 200, 1.6); for (const y of [175, 188, 201]) p.dot(X(556), Y(y), 0.5, ink); t('HI RES', 557, 214, 1.6);
  [['TEMPO', 65, 150], ['WAVE', 155, 202], ['PATTERN GROUP', 246, 330], ['MODE', 335, 458], ['VOLUME', 651, 736]].forEach(([s, a, b]) => { fr(a, 130, b, 143); t(s, (a + b) / 2, 137, 2); }); inv(208, 130, 246, 143); t('TRACK', 227, 137, 2, on); for (const x of [62, 153, 205, 332, 461, 648, 739]) ln([[x, 130], [x, 224]]);
  for (const x of [107, 693]) p.k(X(x), Y(188), { ...small, d: 21 }); for (const x of [268, 370]) p.k(X(x), Y(188), { d: 20, h: 16, c: kn, line: pt, ticks: 0, shape: 'bar' }); t('SLOW', 78, 220, 1.7); t('FAST', 136, 220, 1.7); t('MIN', 665, 220, 1.7); t('MAX', 723, 220, 1.7);
  [[229, 188], [234, 168], [249, 154], [268, 149], [287, 154], [302, 168], [307, 188]].forEach(([x, y], i) => t(String(i + 1), x, y, 1.9)); inv(418, 164, 446, 175); t('TRK', 432, 170, 1.8, on); t('PATT.', 432, 206, 1.8); t('WRITE', 404, 164, 1.5); t('PLAY', 411, 188, 1.5);
  t('LEVEL', 41, 140, 1.9); t('SUB OSC', 41, 196, 1.9); t('MUFFLER', 760, 141, 1.9); t('ACCENT', 760, 196, 1.9); p.cap(X(40), Y(211), 7, 7, '', { round: 1, c: red, t: 3 }); p.cap(X(760), Y(211), 7, 7, '', { round: 1, c: red, t: 3 }); p.slide(X(178), Y(188), { w: 5, h: 11, c: '#101011' }); P.wave('ramp', 178, 164, 1.1, 0.4); P.wave('sq', 178, 212, 1.1, 0.4); t('OFF', 194, 188, 1.6);
  lower(p, P, (x, y) => [25 + (x - 51) * 1.0622, 238 + (y - 242) * 1.078], { ink, blk, on, btn, bk: btn });
};
DRUMS['behringer-td-3-mo'] = {
  ...TDB, make: mo, opt: { ppm: 8 },
  colors: tdCases('', { Silver: tc('#cac7c1', '#cac7c1', { ink: '#17181a', blk: '#17181a', on: '#eceded', btn: '#1b1c1e', kn: '#1a1b1d', pt: '#d8262b', red: '#c5222a', base: '#3c1817' }), Yellow: tc('#fdb72a', '#fdb72a', { ink: '#23231f', blk: '#2a2a25', on: '#fdb72a', btn: '#2b2c2e', kn: '#2a2b2d', pt: '#d8262b', red: '#d8432f', base: '#3c1817' }), Black: tc('#242426', '#242426', { ink: '#7386a0', blk: '#70849d', on: '#17191c', btn: '#18181a', kn: '#1a1b1d', pt: '#d8262b', red: '#c5222a', base: '#3c1817' }) }),
};

// ---------------------------------------------------------------- RD-6
const rd6 = ({ bg, ink, blk, on, face }) => (p) => {
  const P = plan(p, 11.3, 28.3, 1257.4, 620.7, { bg, ink }), { X, Y } = P, k = 305 / 1280, W = { w: 700 }, red = '#ff4a35', C16 = R(236, 1101, 16);
  const t = (s, x, y, z = 2.6, c = ink, o) => s.split('|').forEach((q, i) => p.txt(q, X(x), Y(y + i * z * 5), z, { ...W, c, ...o })), ln = (pts, w = 0.45, c = ink) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w), inv = (a, b, c, d, q = 0.8) => p.box(X(a), Y(b), X(c), Y(d), { f: blk, r: q }), fr = (a, b, c, d, q = 1, c0 = ink) => p.box(X(a), Y(b), X(c), Y(d), { s: c0, lw: 0.45, r: q });
  p.line([[0, Y(381)], [100, Y(381)]], 'rgba(0,0,0,.28)', 0.6);
  tech(p, 'RD-6', p.X(X(50)), p.Y(Y(48)), 25.4, 5.8, ink); t('Computer Controlled', 278, 65, 4.7, ink, { w: 560 }); t('Analog Drum Machine', 1128, 65, 4.7, ink, { w: 560 });
  const well = (x, y, r) => p.dot(X(x), Y(y), r, 'rgba(8,10,12,.72)'), small = { d: 15, h: 13, c: '#a9abae', shape: 'cut', face: '#dcdedf', ink: '#4c4f52', ticks: 1 }, big = { ...small, d: 23, h: 16 };
  for (const x of [80, 181, 284, 385, 487, 589, 996, 1098, 1200]) well(x, 164, 8.5); for (const x of [80, 1200, 385, 589]) well(x, x === 80 || x === 1200 ? 311 : 310, 12.5);
  pairs([80, 181, 284, 385, 487, 589, 996, 1098, 1200], 'ACCENT/BASS DRUM/SNARE DRUM/L.H. TOM/CYMBAL ~ CLAP/O.C. HI HAT/DISTORTION/TONE/LEVEL').forEach(([x, s]) => { p.k(X(x), Y(164), small); t(s.replace(' ~ ', '/'), x, 103, 2.7); });
  pairs([669, 731, 793, 854, 916], 'IN/OUT/LT/HT/PHONES').forEach(([x, s], i) => { p.j(X(x), Y(117), '', { r: 3.4, hex: 2 }).nm(i < 2 ? `SYNC ${s}` : i < 4 ? `TRIGGER ${s}` : s); t(s, x, 145, 2.1); const d = i ? -1 : 1; p.poly([[X(x - 3), Y(90 - 3 * d)], [X(x + 3), Y(90 - 3 * d)], [X(x), Y(90 + 3 * d)]], ink); }); t('SYNC', 700, 156, 2.1); t('TRIGGER OUT', 823, 156, 2.1);
  // headings of the middle row
  [['TEMPO', 15, 149, 82], ['SELECT', 159, 278, 231], ['INSTRUMENT', 289, 482, 414], ['MODE', 492, 739, 615], ['DISTORTION', 1002, 1120, 1061], ['VOLUME', 1131, 1265, 1200]].forEach(([s, a, b, m]) => { fr(a, 212, b, 235, 1.4); t(s, m, 224, 3.2); }); inv(159, 212, 184, 235, 1.4); t('6', 172, 224, 3.2, on); inv(289, 212, 348, 235, 1.4); t('TRACK', 318, 224, 3.2, on); for (const x of [155, 283, 487, 744, 996, 1125]) ln([[x, 212], [x, 368]]);
  p.k(X(80), Y(311), big); p.k(X(1200), Y(311), big); t('SLOW', 29, 362, 2.2); t('FAST', 129, 362, 2.2); t('MIN', 1155, 362, 2.2); t('MAX', 1247, 362, 2.2);
  p.k(X(385), Y(310), { d: 22.5, h: 16, c: '#a9abae', ink: '#4c4f52', ticks: 0, shape: 'bar', turn: 12 }); p.k(X(589), Y(310), { d: 22.5, h: 16, c: '#a9abae', ink: '#4c4f52', ticks: 0, shape: 'bar', turn: 48 });
  p.slide([X(219), X(1061)], Y(310), { w: 11, h: 4.4, c: '#1c1d1f' }); t('CY|RD-6', 175, 302, 2.6); t('CP|BR110', 263, 302, 2.6); t('OFF', 1017, 310, 2.7); t('ON', 1101, 310, 2.7);
  [[322, 326, 'AC', 303], [322, 292, 'BD', 303], [339, 262, 'SD', 320], [369, 245, 'LT', 350], [402, 245, 'HT', 422], [431, 262, 'CY/CP', 462], [449, 292, 'OH', 469], [449, 326, 'CH', 469]].forEach(([x, y, s, q], i) => { inv(x - 7, y - 7, x + 7, y + 7, 0.6); t(String(i + 1), x, y + 0.5, 2.4, on); t(s, q, y + 0.5, 2.5); });
  [[651, 263, 'WRITE', 22], [664, 293, 'PLAY', 18], [718, 278, 'TRACK', 24]].forEach(([x, y, s, w]) => { inv(x - w, y - 7, x + w, y + 7, 0.6); t(s, x, y + 0.5, 2.5, on); }); ln([[675, 263], [688, 263], [688, 293], [684, 293]]); ln([[688, 278], [694, 278]]); t('PLAY', 661, 327, 2.5); t('WRITE', 649, 356, 2.5); t('PATTERN', 717, 341, 2.5); ln([[678, 327], [686, 327], [686, 356], [672, 356]]); ln([[686, 341], [692, 341]]);
  p.led(X(870), Y(224), '#ffab30', true, 1.4, steady); if (face) smile(p, p.X(X(870)), p.Y(Y(307)), 27, ink); else { logo(p, p.X(X(870)), p.Y(Y(294)), 22.8, ink); p.word(p.X(X(870)), p.Y(Y(347)), 30, ink); }
  // sequencer: the frames left and right
  const lab = (s, a, b, c, d, z, c0 = ink) => { fr(a, b, c, d, 0.3, c0); t(s, (a + c) / 2, (b + d) / 2 + 0.5, z, c0); };
  const hole = (a, b, c, d) => { const x = p.X(X(a)), y = p.Y(Y(b)); if (p.bare) p.g.clearRect(x, y, p.X(X(c)) - x, p.Y(Y(d)) - y); p.box(X(a), Y(b), X(c), Y(d), { f: p.bare ? null : bg, s: ink, lw: 0.4, r: 0.2 }); }; // label in the colour of the case; on a clear one that is the plastic itself
  const btn1 = (x, y, w, h) => p.cap(X(x), Y(y), w * k, h * k, '', { c: '#b7b9bb', edge: '#17181a', t: 2.6 });
  fr(18, 392, 141, 491); fr(1139, 392, 1262, 491); inv(17, 497, 142, 642, 1.2); inv(1138, 497, 1262, 642, 1.2); lab('D.C.', 23, 398, 56, 413, 2.4); lab('BAR RESET', 61, 398, 136, 413, 2.4); t('CLEAR', 80, 436, 2.8); btn1(80, 471, 54, 31); btn1(79, 554, 52, 53); btn1(1200, 471, 53, 31); btn1(1200, 554, 52, 53);
  p.led(X(79), Y(511), red, true, 1.5, beat(0, 4, 0.6)); t('START / STOP', 80, 602, 2.9, on); ln([[116, 470], [123, 470], [123, 486]], 0.45); ln([[123, 515], [123, 553], [116, 553]], 0.45, on); p.dot(X(115), Y(470), 0.6, ink).dot(X(115), Y(553), 0.6, on); hole(103, 491, 142, 508); t('RAND', 122, 500, 2.6);
  lab('%', 1183, 398, 1217, 414, 2.8); p.led([X(1174), X(1227)], Y(428), red, false, 1.5, (i) => steady(0, i ? 0 : 1)); t('I', 1160, 428, 3); t('II', 1245, 428, 3); t('PATTERN GROUP', 1200, 445, 2.7); lab('D.S.', 1183, 502, 1217, 517, 2.4, on); lab('WRITE / NEXT', 1156, 593, 1245, 609, 2.8, on); t('TAP|STEP RESET', 1200, 620, 2.6, on); ln([[1165, 470], [1158, 470], [1158, 486]]); ln([[1158, 515], [1158, 553], [1165, 553]], 0.45, on); p.dot(X(1166), Y(470), 0.6, ink).dot(X(1166), Y(553), 0.6, on); hole(1139, 491, 1177, 508); t('SYNC', 1158, 500, 2.6);
  // scale switch and the note table
  fr(147, 392, 1134, 642); p.box(X(168), Y(411), X(189), Y(475), { f: '#0b0b0c', r: 0.4 }); p.solid.add(cham(4.4, 6.2, 4.5, 0.4), p.at(p.X(X(178.5)), p.Y(Y(460))), rgb('#1f2022')); [[423, 4], [436, 3], [449, 2], [461, 1]].forEach(([y, s], i) => { t(String(s), 155, y, 2.4); p.dot(X(163), Y(y), 0.4, ink); const e = [402, 428, 453, 478][i]; ln([[192, y], [196, y], [200, e], [204, e]], 0.4); }); t('SCALE|FUNCTION', 177, 497, 2.6); btn1(178, 554, 31, 54);
  const note = (x, y, z, flag, c = on) => { p.dot(X(x), Y(y + 5 * z), 0.62 * z, c); ln([[x + 2.2 * z, y + 5 * z], [x + 2.2 * z, y - 7 * z]], 0.35, c); if (flag) ln([[x + 2.2 * z, y - 7 * z], [x + 6 * z, y - 2 * z]], 0.5, c); };
  [[402, [[213, 551], [556, 897], [902, 1134]]], [428, [[213, 378], [383, 551], [556, 724], [729, 897], [902, 1070], [1075, 1134]]], [453, [[213, 666], [671, 1134]]], [478, [[213, 435], [441, 666], [671, 897], [902, 1134]]]].forEach(([y, L], r) => L.forEach(([a, b]) => { inv(a, y - 10.5, b, y + 10.5, 1); note(a + 23, y, 1, r < 2); if (r < 2) { const g = r ? 57.7 : 115.3; if (a + 23 + g < b) note(a + 23 + g, y, 0.8, 1); if (a + 23 + 2 * g < b) { note(a + 23 + 2 * g, y, 1, 1); ln([[a + 32, y - 5], [a + 23 + g, y - 8.5], [a + 23 + 2 * g, y - 5]], 0.4, on); } } }));
  C16.forEach((x, i) => { if (i) ln([[x - 28.8, 489], [x - 28.8, 580], [x - 25, 587]], i % 4 ? 0.4 : 1.4); ln([[x - 25, 587], [x + 25, 587]], 0.4); p.led(X(x), Y(511), red, false, 1.5, (_, r) => chase(16, { prog: [0, 2, 7, 10, 11, 14, 15] })(i, r)); btn1(x, 554, 30, 53); t(String(i + 1), x, 602, 2.6); inv(x - 16, 621, x + 16, 636, 0.6); t(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '100', '200', 'CPY', 'PST', 'DEL', 'INS'][i], x, 629, 2.9, on); });
  pairs(C16.slice(0, 8), 'INT/MIDI/USB/TRIG/1PPS/2PPQ/24PPQ/48PPQ').forEach(([x, s]) => t(s, x, 497, 2)); lab('LAST STEP', 149, 594, 217, 610, 2.5); ln([[217, 602], [228, 602]], 0.8); ln([[147, 614], [1134, 614]]); inv(157, 620, 201, 637, 0.6); t('BAR', 179, 629, 3, on); ln([[201, 629], [213, 629]], 1.1, blk);
};
DRUMS['behringer-rd-6'] = { ...TDB, make: rd6, opt: { ppm: 8 }, colors: tdCases('R D - 6', TEN(), 1) };

// ---------------------------------------------------------------- RD-9
const rd9 = (p) => {
  const bg = '#dfdfd7', ink = '#33353a', nav = '#3b4863', dk = '#14161c', edge = '#8f9ea9', wht = '#ecebe5', P = plan(p, 164, 152, 952, 503, { bg, ink }), { X, Y } = P, k = 0.484, W = { w: 680 };
  const t = (s, x, y, z = 2.4, c = ink, q) => s.split('|').forEach((e, i, L) => p.txt(e, X(x), Y(y + (i - (L.length - 1) / 2) * z * 3.6), z, { ...W, c, ...q })), ln = (pts, w = 0.4, c = ink) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w), nb = (a, b, c, d, q = 1) => p.box(X(a), Y(b), X(c), Y(d), { f: nav, r: q });
  const fr = (a, b, c, d, s) => { p.box(X(a), Y(b), X(c), Y(d), { s: ink, lw: 0.4, r: 1 }); if (s) { const m = (a + c) / 2, w = s.length * 2.7 + 5; nb(m - w, b - 5, m + w, b + 5, 1); t(s, m, b + 0.5, 2.3, wht); } };
  const btn = (x, y, w, h, s, z = 2, lit = '#ffffff', on = 0, m) => p.cap(X(x), Y(y), w * k - 1.4, h * k - 1.6, s, { c: dk, ink: on ? (lit === '#ffffff' ? '#f4f4ff' : lit) : '#8b8f98', edge: on ? lit : edge, size: z, t: 2.4, lc: lit, m: on ? m || steady : undefined, rest: on ? 0.75 : 0 });
  const small = { d: 13, h: 15, c: '#1b1c1f', line: '#f2f2ef', skirt: 1, ticks: 1 }, voice = { d: 12.4, h: 14, c: '#7b7f79', line: '#c23127', skirt: 1, ticks: 1 }, red = '#ff3b2e';
  p.k([X(204), X(330)], Y(214), small); t('MASTER', 208, 192); t('PHONES', 334, 192); logo(p, p.X(X(271)), p.Y(Y(190)), 18.5, ink); p.word(p.X(X(271)), p.Y(Y(211)), 25, ink);
  tech(p, 'RD-9', p.X(X(364)), p.Y(Y(189)), 84, 18, nav, 0.27); tech(p, 'RHYTHM DESIGNER', p.X(X(807)), p.Y(Y(211)), 139, 7.8, nav, 0.22);
  // filter, edit, mode and sync
  fr(185, 240, 356, 359, 'FX'); [[204, 273, 'CUTOFF', 250], [330, 273, 'RESONANCE', 250], [204, 340, 'ATTACK', 317], [330, 340, 'SUSTAIN', 317]].forEach(([x, y, s, l]) => { p.k(X(x), Y(y), small); t(s, x + 4, l, 2.3); }); btn(249, 273, 27, 19, 'HPF', 2, '#ffffff', 1); btn(291, 273, 27, 19, 'ON', 2, '#ffffff', 1); t('ANALOG FILTER', 270, 291, 2.3); t('WAVE DESIGNER', 270, 308, 2.3); ln([[207, 288], [207, 293], [240, 293]]); ln([[333, 288], [333, 293], [301, 293]]); ln([[207, 312], [207, 307], [240, 307]]); ln([[333, 312], [333, 307], [301, 307]]); p.poly([[X(266), Y(301)], [X(274), Y(301)], [X(270), Y(296)]], nav); t('SIG', 249, 331, 2.2); p.led(X(249), Y(341), red, false, 0.9, beat(0, 4, 0)); btn(291, 340, 31, 21, 'SEND', 2);
  fr(185, 371, 356, 406, 'EDIT'); pairs([207, 249, 291, 333], 'SAVE/COPY/ERASE/DUMP').forEach(([x, s]) => btn(x, 391, 31, 21, s)); fr(185, 417, 356, 452, 'MODE'); pairs([215, 270, 326], 'SONG/PATTERN/STEP').forEach(([x, s], i) => btn(x, 437, 48, 21, s, 2.1, '#ffc928', !i)); fr(185, 463, 356, 493, 'SYNC'); p.cap(X(208), Y(478), 14, 10, '⇄', { c: '#c9d0d4', edge: '#9aa4ac', ink, size: 4, t: 2.2 }); pairs([249, 278, 306, 335], 'INT/MIDI/USB/TRIG').forEach(([x, s], i) => { p.led(X(x), Y(475), '#ffc928', !i, 0.9, i ? undefined : steady); t(s, x, 486, 2.2); });
  // voices
  const V = [367, 430, 513, 596, 679, 762, 845, 928, 1011, 1095]; V.forEach((x) => ln([[x - 1, 255], [x - 1, 490]], 0.4)); 'ACCENT/BASS DRUM/SNARE DRUM/LOW TOM/MID TOM/HI TOM/RIM SHOT  CLAP/HI HAT/CYMBAL'.split('/').forEach((s, i) => { nb(V[i] + 0.5, 240, V[i + 1] - 1.5, 253, 0.2); t(s, (V[i] + V[i + 1]) / 2, 246.5, 2.7, '#dc5a34', { w: 750 }); });
  const row = (y, l, xs, s) => pairs(xs, s).forEach(([x, q]) => { p.k(X(x), Y(y), voice); if (q) t(q, x, l, 2.05); });
  row(301, 279, [395, 450, 491, 534, 575, 617, 658, 700, 741, 784, 825, 867, 908, 950, 992, 1033, 1075], '/TUNE/LEVEL/TUNE/LEVEL/TUNE/LEVEL/TUNE/LEVEL/TUNE/LEVEL/LEVEL/LEVEL/TUNE/LEVEL/LEVEL/LEVEL'); row(367, 344, [450, 491, 534, 575, 617, 700, 784, 950, 992, 1033, 1075], 'ATTACK/DECAY/TONE/SNAPPY/DECAY/DECAY/DECAY/CH DECAY/OH DECAY/CR. TUNE/RIDE TUNE'); row(432, 409, [450, 491], 'P. DEPTH/PITCH');
  pairs([887, 970, 1054], 'RIM SHOT/CLOSED/CRASH').forEach(([x, s]) => btn(x, 431, 50, 22, s, 2.1)); pairs([471, 554, 638, 721, 804, 887, 970, 1053], 'BASS DRUM/SNARE DRUM/LOW TOM/MID TOM/HI TOM/CLAP/OPEN/RIDE').forEach(([x, s], i) => btn(x, 480, 50, 22, s, 2.1, '#ffffff', !i));
  // navy blocks around the steps
  [[186, 499, 527, 557], [186, 499, 357, 643], [186, 624, 523, 643], [529, 624, 692, 643], [698, 624, 860, 643], [866, 624, 1094, 643], [1032, 557, 1094, 643], [533, 499, 727, 557], [733, 499, 1025, 557]].forEach((b) => nb(...b)); fr(1032, 499, 1094, 556);
  btn(215, 528, 48, 46, 'TAP/|HOLD', 2.6); p.box(X(252), Y(507), X(345), Y(549), { f: '#0a0506', r: 0.8 }); p.seg7(X(263), Y(516), '125', 7.6, 12.5, 12.6, '#ff2f35', '#0a0506', '#1f0809'); p.ring(X(377), Y(527), 9.2, '#c9ccd2', 0.8); p.k(X(377), Y(527), { d: 15, h: 15, c: '#1b1c1f', line: '#f2f2ef', skirt: 1, ticks: 0 }); t('DATA', 377, 552, 2.3, wht);
  const leds = (xs, s, on) => pairs(xs, s).forEach(([x, q], i) => { p.led(X(x), Y(509.5), '#ff4a2e', i === on, 0.9, i === on ? steady : undefined); t(q, x, 520, 2.4, wht); });
  leds([420, 449, 478, 507], 'TEMPO/SWING/PROB/FLAM', 0); btn(463, 541, 50, 21, 'DATA MODE', 2.1); btn(564, 529, 48, 46, 'AUTO|SCROLL', 2.4); pairs([611, 642, 673, 704], '16/32/48/64').forEach(([x, s], i) => { p.led(X(x), Y(509.5), '#ff4a2e', false, 0.9, beat(i, 4, 0)); t(s, x, 520, 2.4, wht); }); btn(611, 541, 31, 21, '◀◀', 2.2); btn(658, 541, 48, 21, 'LENGTH', 2.1); btn(706, 541, 31, 21, '▶▶', 2.2);
  leds([756, 794, 832, 870], '1/2/4/8', 0); [756, 794, 832, 870].forEach((x, i) => btn(x, 541, 33, 21, '', 2, '#ffffff', !i)); t('STEP|REPEAT', 909, 517, 2.1, wht); t('NOTE|REPEAT', 947, 517, 2.1, wht); btn(909, 541, 33, 21, '—', 2.4); btn(947, 541, 33, 21, '—', 2.4, '#ffffff', 1); btn(994, 529, 48, 46, 'TRIGGER', 2.5);
  { const w = 17; nb(1062 - w, 494, 1062 + w, 504, 1); t('TRACK', 1062, 499.5, 2.3, wht); } btn(1062, 517, 47, 21, 'MUTE', 2.1); btn(1062, 545, 47, 21, 'SOLO', 2.1); btn(1062, 581, 47, 21, 'SETTINGS', 2.1); btn(1062, 608, 47, 21, 'AUTO FILL', 2.1); ln([[1062, 570], [1062, 564], [1040, 564]], 0.6, wht); p.poly([[X(1034), Y(564)], [X(1041), Y(560)], [X(1041), Y(568)]], wht);
  pairs([215, 270, 326], '●/■/▶').forEach(([x, s], i) => p.cap(X(x), Y(594), 21.5, 20.5, s, { c: dk, ink: i === 2 ? '#8dffc4' : '#7f8b98', edge: i === 2 ? '#2fe08a' : edge, size: 6.5, t: 2.8, lc: '#2fe08a', m: i === 2 ? beat(0, 4, 0.5) : undefined, rest: i === 2 ? 0.8 : 0 }));
  const tag = (s, a, b, m, d) => { p.box(X(a), Y(628), X(b), Y(639), { f: wht, r: 0.4 }); t(s, (a + b) / 2, 634, 2.1); p.poly([[X(m), Y(633.5)], [X(m - 8 * d), Y(629)], [X(m - 8 * d), Y(638)]], wht); }; tag('BASIC RHYTHM', 268, 329, 339, 1); tag('INTRO/FILL IN', 1038, 1087, 1026, -1);
  R(378, 1011, 16).forEach((x, i) => { t(['MIDI', 'USB', 'CLOCK', 'MAP', 'PREFS', 'FILTER', 'POLY', 'RAND', 'PROB', 'FLAM', 'RPT', '1/8', '1/8T', '1/16', '1/16T', '1/32'][i], x, 567.5, 2.3); p.cap(X(x), Y(595), 16.6, 16.6, '', { c: '#e2d6c8', edge: '#57544f', t: 3.6 }); p.box(X(x - 6), Y(585), X(x + 6), Y(589.5), { f: '#2a2a2c', r: 0.3 }); p.led(X(x), Y(587.3), '#dfe3ff', false, 0.95, (_, r) => chase(16, { prog: [0, 4, 8, 12, 14] })(i, r), 3.75); t(String(i < 12 ? i + 1 : i - 11), x, 634, 3.6, wht); });
};
const R9 = [['dc', 8.7, 'DC IN'], ['sw', 11.9, 'POWER'], ['big', 15, 'PHONES'], ['big', 18.2, 'MONO'], ['big', 21.6, 'RETURN'], ['usb', 25.2, 'USB'], ['din', 32.7, 'MIDI IN'], ['din', 37.5, 'MIDI OUT'], ['din', 42.3, 'MIDI THRU'], ...R(50.9, 79.8, 10).map((u, i) => ['big', u, ['RIDE', 'CRASH', 'HI HAT', 'CLAP', 'RIM SHOT', 'HI TOM', 'MID TOM', 'LOW TOM', 'SNARE', 'BASS'][i]]), ...[83.1, 86.3, 89.5].map((u, i) => ['big', u, `TRIG ${i + 1}`]), ['j', 93.2, 'SYNC IN'], ['j', 96, 'OUT']];
DRUMS['behringer-rd-9'] = { size: [477, 264, 32, 59], verified: true, tall: 78, opt: { body: '#dfdfd7', cheeks: ['#bfc1b5', 8], ppm: 6, rear: rear('#33353a', '', R9) }, draw: rd9 };

// ---------------------------------------------------------------- RD-8 and RD-8 MKII
const rd = (o) => (p) => {
  const { bg, low, ink, cap, tun, word, edge, dark, pads, mk2 } = o, P = plan(p, 33, 20, 734, 395, { bg, ink }), { X, Y } = P, W = { w: 650 }, k = 0.642, OR = '#e8814f';
  const t = (s, x, y, z = 2.5, c = ink, q) => p.txt(s, X(x), Y(y), z, { ...W, c, ...q }), ln = (pts, w = 0.45, c = ink) => p.line(pts.map(([x, y]) => [X(x), Y(y)]), c, w), fr = (a, b, c, d, s, x) => { p.box(X(a), Y(b), X(c), Y(d), { s: ink, lw: 0.45, r: 1.2 }); if (s) { const m = s.length * 2.1; p.box(X(x - m), Y(b - 4), X(x + m), Y(b + 4), { f: bg }); t(s, x, b, 2.4); } };
  const btn = (x, y, w, h, s, e, lit, z = 2.2, m) => p.cap(X(x), Y(y), w * k - 1, h * k - 1, s, { c: dark, ink: '#e9e9e6', edge: e, size: z, t: 2.6, lc: e, m: m || (lit ? steady : undefined), rest: lit ? 0.85 : 0 });
  p.box(0, Y(286), 100, 100, { f: low });
  // title row
  const kn = (x, y, d, c, line = '#f2f2ef') => p.k(X(x), Y(y), { d, h: 14, c, line, ticks: 1, skirt: 1 });
  kn(62, 67, 15, '#17181a'); kn(161, 67, 15, '#17181a'); t('MASTER', 68, 50); t('PHONES', 165, 50); p.tri(X(117), Y(51), 0.8, ink); p.word(p.X(X(116)), p.Y(Y(67)), 23, ink); t('Computer Controlled', 237, 72, 4.2, ink, { w: 550 }); t('Rhythm Designer', 632, 70, 5.4, word, { w: 750 }); p.txt('RD-8', X(728), Y(70), 9, { w: 850, st: 'normal', c: word }); ln([[193, 85], [748, 85]], 0.6);
  fr(50, 88, 183, 180, 'FX', 116); [[61, 112, 'CUTOFF', 96], [161, 112, 'RESONANCE', 96], [61, 165, 'ATTACK', 146], [161, 165, 'SUSTAIN', 146]].forEach(([x, y, s, l]) => { kn(x + 4, y + 2, 11, '#17181a'); t(s, x + 5, l, 2.1); }); btn(99, 113, 22, 14, 'HPF', '#d9d4ee', true); btn(132, 113, 22, 14, 'ON', '#d9d4ee', true); t('ANALOG FILTER', 116, 128, 2.2); t('WAVE DESIGNER', 116, 141, 2.2); btn(99, 160, 22, 14, 'SIG', dark, false); btn(132, 163, 22, 14, 'SEND', '#d9a3c2', true, 2);
  const AM = mk2 ? '#e9a13b' : edge;
  fr(50, 189, 183, 216, 'EDIT', 116); pairs([67, 99, 131, 164], 'SAVE/COPY/ERASE/DUMP').forEach(([x, s]) => btn(x, 204, 25, 14, s, AM, false, 2)); fr(50, 225, 183, 250, 'MODE', 116); pairs([73, 115, 158], 'SONG/PATTERN/STEP').forEach(([x, s], i) => btn(x, 240, 36, 14, s, i === 2 ? '#f0c33a' : AM, i === 2, 2.3)); fr(50, 259, 183, 283, 'SYNC', 116); btn(67, 272, 24, 14, '⟳', AM, false, 3); [99, 122, 143, 165].forEach((x, i) => { p.led(X(x), Y(268), '#ff3b2e', i === 0, 1, steady); t(['INT', 'MIDI', 'USB', 'TRIG'][i], x, 277, 2); });
  // twelve voices
  const C = [213, 260, 307, 354, 400, 447, 494, 541, 588, 634, 681, 728]; for (let i = 0; i < 13; i++) ln([[190 + i * 46.7, 88], [190 + i * 46.7, 284]], 0.4);
  const knob = (x, y, c, s, l) => { p.k(X(x), Y(y), { d: 10.6, h: 13, c, line: c === cap ? '#17181a' : '#f6efe8', ticks: 1, skirt: 1 }); t(s, x, l, 2.3); };
  C.forEach((x) => knob(x, 113, cap, 'LEVEL', 96)); pairs([213, 260, 307, 354, 400, 447, 541, 634, 681, 728], 'TUNING/TONE/TONE/TUNING/TUNING/TUNING/OFFSET/TONE/TONE/TONE').forEach(([x, s]) => knob(x, 165, tun, s, 146)); pairs([260, 307, 634, 681], 'DECAY/SNAPPY/DECAY/DECAY').forEach(([x, s]) => knob(x, 215, x === 307 ? cap : tun, s, 197));
  const tag = (x, y, w, s) => { p.box(X(x - w / 2), Y(y - 7), X(x + w / 2), Y(y + 7), { f: '#ece6d8', r: 0.5 }); s.split('|').forEach((q, i, L) => t(q, x, y + (i - (L.length - 1) / 2) * 5.6 + 0.3, L.length > 1 ? 2.05 : 2.3, '#17181a')); };
  pairs([354, 400, 447, 494, 541], 'LOW|CONGA/MID|CONGA/HI|CONGA/CLAVES/MARACAS').forEach(([x, s]) => { tag(x, 211, 36, s); p.slide(X(x), Y(233), { w: 5, h: 10, c: '#d9d4c8' }); }); pairs(C, 'ACCENT/BASS|DRUM/SNARE|DRUM/LOW|TOM/MID|TOM/HI|TOM/RIM|SHOT/HAND|CLAP/COW|BELL/CYMBAL/OPEN|HAT/CLOSED|HAT').forEach(([x, s], i) => { tag(x, 253, 37, s); btn(x, 272, 38, 16, 'SELECT', mk2 ? '#d9a3c2' : edge, i === 1, 2.3); });
  // transport strips
  const D = '#17181a', G = mk2 ? '#747781' : '#b9bab8'; for (const [a, b] of [[51, 314], [318, 469], [473, 697]]) p.box(X(a), Y(289), X(b), Y(333), { f: G, r: 1.2 });
  btn(74, 311, 35, 33, 'TAP|HOLD', mk2 ? '#f1f1ee' : edge, true, 2.5, beat(0, 4, 0.2)); p.box(X(98), Y(294), X(173), Y(328), { f: '#0a0506', r: 0.8 }); if (mk2) p.seg7(X(107), Y(301), 'rd-8', 5.6, 13, 9.4, '#ff2f35', 0, '#1f0809'); else p.seg7(X(108), Y(301), '120', 7, 13, 12, '#ff2f35', '#0a0506', '#1f0809');
  kn(199, 311, 18, '#17181a'); pairs([230, 253, 275, 298], 'TEMPO/SWING/PROB/FLAM').forEach(([x, s], i) => { p.led(X(x), Y(296), '#ff3b2e', i === 0, 1, steady); t(s, x, 305, 1.9, D); }); btn(264, 321, 37, 17, 'DATA MODE', AM, false, 1.9);
  btn(342, 311, 37, 34, 'AUTO|SCROLL', mk2 ? '#f1f1ee' : edge, true, 2.2); pairs([378, 402, 426, 451], '16/32/48/64').forEach(([x, s], i) => { p.led(X(x), Y(296), '#ff3b2e', false, 1, beat(i, 4, 0)); t(s, x, 305, 2, D); }); btn(378, 321, 26, 17, '◀◀', AM, false, 2.2); btn(414, 321, 36, 17, 'LENGTH', AM, false, 2.1); btn(451, 321, 26, 17, '▶▶', AM, false, 2.2);
  pairs([490, 520, 549, 579], '1/2/4/8').forEach(([x, s], i) => { p.led(X(x), Y(296), '#ff3b2e', i === 0, 1, steady); btn(x, 320, 24, 17, s, AM, false, 2.4); }); btn(607, 311, 26, 34, 'STEP|RPT', AM, false, 1.9); btn(637, 311, 26, 34, 'NOTE|RPT', AM, false, 1.9); btn(674, 311, 36, 34, 'TRIGGER', mk2 ? '#f1f1ee' : edge, true, 2.1);
  p.box(X(701), Y(288), X(748), Y(333), { s: mk2 ? '#17181a' : '#55575a', lw: 0.45, r: 1.2 }); btn(725, 301, 38, 16, 'MUTE', AM, false, 2.3); btn(725, 322, 38, 16, 'SOLO', AM, false, 2.3);
  pairs([74, 116, 158], '●/■/▶').forEach(([x, s], i) => { const e = ['#ff3b34', '#f1f1ee', '#38d05a'][i]; p.cap(X(x), Y(360), 22, 21.5, s, { c: dark, ink: e, edge: mk2 || i === 2 ? e : edge, size: 7, t: 2.8, lc: e, m: i === 2 ? beat(0, 4, 0.5) : undefined, rest: i === 2 ? 0.8 : 0 }); }); pairs([74, 116, 158], 'RECORD/STOP/PLAY').forEach(([x, s]) => t(s, x, 384, 2.1, D));
  p.box(X(66), Y(388), X(170), Y(399), { s: D, lw: 0.4, r: 0.5 }); t('BASIC RHYTHM', 118, 394, 2.4, D);
  // sixteen steps
  p.box(X(184), Y(333), X(698), Y(382), { f: '#0f1011', r: 1 }); const S = R(199, 685, 16);
  ['MIDI', 'USB', 'CLOCK', 'MAP', 'PREFS', 'FILTER', 'POLY', 'RAND', 'PROB', 'FLAM', 'RPT', '1/8', '1/8T', '1/16', '1/16T', '1/32'].forEach((s, i) => t(s, S[i], 338, 1.9, '#d9d9d6'));
  S.forEach((x, i) => p.cap(X(x), Y(361), 14.6, 22.5, '', { c: pads[i >> 2], edge: '#050506', t: 3.4, lc: ['#ffffff', '#fff2b0', '#ffc04a', '#ff5a3c'][i >> 2], m: (_, r) => chase(16, { prog: [0, 4, 7, 8, 12, 14] })(i, r), rest: [0, 4, 8, 12].includes(i) ? 0.5 : 0 }));
  p.box(X(184), Y(384), X(570), Y(399), { f: '#17181a', r: 0.8 }).box(X(574), Y(384), X(748), Y(399), { f: '#17181a', r: 0.8 }); S.forEach((x, i) => t(String(i < 12 ? i + 1 : i - 11), x, 392, 2.8, '#ecece9')); btn(725, 351, 38, 16, 'SETTINGS', AM, false, 2); btn(725, 371, 38, 16, 'AUTO FILL', AM, false, 2); t('INTRO/FILL IN', 724, 392, 2.1, '#ecece9');
};
const RD = [['sw', 4.5, 'POWER'], ['dc', 8.5, 'DC IN'], ['big', 14, 'MONO'], ['big', 18.5, 'RETURN'], ['usb', 24, 'USB'], ['din', 30, 'MIDI IN'], ['din', 35.5, 'MIDI OUT'], ['din', 41, 'MIDI THRU'], ...R(47, 79, 11).map((u) => ['big', u]), ...[84, 87, 90, 93, 96].map((u) => ['j', u])];
const rdOpt = { body: '#1f2123', cheeks: ['#17181a', 13], ppm: 6, rear: rear('#d9d9d6', '', RD) }, rdSize = { size: [498, 265, 32, 56], verified: true, tall: 77, opt: rdOpt };
DRUMS['behringer-rd-8'] = { ...rdSize, draw: rd({ bg: '#2a2c30', low: '#cfcfcc', ink: '#ececea', cap: '#ece6d8', tun: '#e8814f', word: '#e8814f', edge: '#e9e6dc', dark: '#1a1b1d', pads: ['#ece7d6', '#efd061', '#e8973a', '#c93a2c'], mk2: 0 }) };
DRUMS['behringer-rd-8-mkii'] = { ...rdSize, draw: rd({ bg: '#2a2c30', low: '#8a8d95', ink: '#ececea', cap: '#eeeeec', tun: '#e8814f', word: '#e8814f', edge: '#e9e6dc', dark: '#17181a', pads: ['#1b1c1e', '#eee5a6', '#e9a63c', '#c5362a'], mk2: 1 }) };
for (const d of Object.values(DRUMS)) if (d.colors) { const c = Object.values(d.colors)[0]; d.draw = d.make(c.a); d.opt = { ...d.opt, ...c.opt, body: c.body }; }
