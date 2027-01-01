// Roland AIRA Compact S-1, J-6 and T-8, drawn from straight-on product photos (Thomann). x and y are positions in the photo of the top.
import { R, chase, beat, steady } from './kit.js';
import { plan } from './replicas.js';
import { tempoText } from '../scene/clock.js';

const INK = '#dfe1dc', CASE = '#24272c', PLATE = '#141517', GAP = '#070708', RUB = '#1d1e21', DIM = '#46525f';
const ORANGE = '#ff8a3c', RED = '#ff4b3e', GREEN = '#3fe07a', K = { d: 6.3, h: 9.4, c: '#1b1c1e', ink: '#4b4e52', ticks: 0, shape: 'pin' };

/** the Roland mark and name; x, y: top left corner in mm, h: height of the mark in mm */
export const roland = (g, x, y, h, ink) => {
  g.save(); g.translate(x, y); g.scale(h / 28, h / 28); g.strokeStyle = g.fillStyle = ink; g.lineWidth = 2.1; g.lineJoin = 'miter';
  const P = (d) => g.stroke(new Path2D(d));
  P('M1 28V1H45Q51 1 51 7.5T45 14H27'); P('M6 28V6H43Q46 6 46 7.7T43 9.6H20Q11 9.6 11 18.6T20 27H52'); P('M52 22.4H21Q15.8 22.4 15.8 18.4T21 14.2H27'); P('M27 18.3H52');
  g.font = '600 38px "Archivo Variable", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const w = g.measureText('Roland').width; g.translate(55, 27.4); g.scale(137 / w, 1); g.fillText('Roland', 0, 0); g.restore();
};

/** everything the three have in common; frame: the case in the photo */
const aira = (p, name, [x0, y0, w, h], d) => {
  const q = plan(p, x0, y0, w, h, { bg: CASE, ink: INK }), { X, Y, at, g } = q, N = { w: 620, st: 'normal' }, S = { w: 620, st: 'semi-condensed' }, mm = p.w / w;
  const t = (s, x, y, size = 2.15, o = N) => p.txt(s, X(x), Y(y), size, o), ln = (a, l = 0.3, c = INK) => p.line(a.map(([x, y]) => [X(x), Y(y)]), c, l);
  /** print that is lit from behind */
  const lit = (on, f) => { f(g); if (on) { p.e.globalAlpha = on; f(p.e); p.e.globalAlpha = 1; } };
  const key = (x, y, s = '', { c = DIM, on = 0, w = 11.3, h = 6.5, size = 2.2, frame, z = 1.9, dy = 0, icon } = {}) => {
    const [a, b] = at(x, y); p.path(g, a - w / 2 - 0.9, b - h / 2 - 0.9, w + 1.8, h + 1.8, 1.5); g.fillStyle = GAP; g.fill(); p.cap(X(x), Y(y), w, h, '', { c: RUB, edge: GAP, t: z });
    lit(on, (q) => {
      if (frame) { q.strokeStyle = c; q.lineWidth = 0.35; q.strokeRect(a - frame[0] / 2, b - frame[1] / 2, frame[0], frame[1]); }
      s.split('|').forEach((r, i, L) => p.txt(r, X(x), Y(y) + ((dy + (i - (L.length - 1) / 2) * size * 1.02 + 0.12) * 100) / p.l, size, { c, w: 680, st: 'condensed' }, q));
      if (icon) { q.save(); q.translate(a, b); q.fillStyle = q.strokeStyle = c; icon(q); q.restore(); }
    });
  };
  const play = (x, y) => key(x, y, '', { c: GREEN, on: 0.9, icon: (q) => { q.beginPath(); q.moveTo(-1.6, -1.15); q.lineTo(1.7, 0); q.lineTo(-1.6, 1.15); q.fill(); } }), rec = (x, y) => key(x, y, '', { c: RED, on: 0.9, icon: (q) => { q.beginPath(); q.arc(0, 0, 1.1, 0, 7); q.fill(); } });
  /** rubber key with a window that lights up */
  const win = (x, y, w, h, s, { c = '#9d979a', lc = ORANGE, k, rest = 1, b = 1.3, size = 2.1, ink = '#231513', dy = 0 } = {}) => {
    const [a, e] = at(x, y); p.path(g, a - w / 2 - b - 0.7, e - h / 2 - b - 0.7, w + 2 * b + 1.4, h + 2 * b + 1.4, 1.5); g.fillStyle = GAP; g.fill();
    p.cap(X(x), Y(y), w + 2 * b, h + 2 * b, '', { c: RUB, edge: GAP, t: 1.8 }); p.cap(X(x), Y(y), w, h, '', { c, edge: '#0c0c0d', t: 1.9, lc, m: () => k, rest }); if (s) p.txt(s, X(x), Y(y) + (dy * 100) / p.l, size, { c: ink, w: 720, st: 'normal' });
  };
  const knob = (x, y, s, ring, { z = K, dots = 1, dy = 42 } = {}) => { p.k(X(x), Y(y), z, '', ring ? { ring } : {}); if (dots) for (const k of [-16, 16]) p.dot(X(x + k), Y(y + 31), 0.42, INK); if (s) t(s, x, y + dy); };
  const rule = (a, b, y) => ln([[a, y], [b, y]], 0.22);

  // lid with the sunken plate
  p.box(X(d.plate[0]), Y(d.plate[1]), X(d.plate[2]), Y(d.plate[3]), { f: PLATE, s: '#050506', lw: 0.45 }); p.line([[X(d.plate[0]), Y(d.plate[3]) + 0.35], [X(d.plate[2]), Y(d.plate[3]) + 0.35]], '#3a3e45', 0.2);
  const [lx, ly] = at(...d.logo); roland(g, lx, ly, 4.5, '#e9ecd9'); p.txt(name, X(d.logo[0]), Y(d.logo[1] + 51), 3.2, { ...N, a: 'left', c: '#e9ecd9' });
  const jy = d.jy; p.dot(X(d.jx[0] - 173), Y(jy + 1), 0.95, '#0a0a0b').dot(X(d.jx[0] - 173), Y(jy + 1), 0.6, '#2b2224'); t('CHARGE', d.jx[0] - 124, jy + 1);
  p.j(d.jx.map(X), Y(jy), 'SYNC IN|SYNC OUT|MIX IN|MIX OUT', { c: '#1b1c1e', r: 3.5, size: 0.01 }); t('IN—SYNC–OUT', d.jx[0] + 51, jy + 41); t('IN—MIX–OUT', d.jx[2] + 50, jy + 41);
  { const [a, b] = at(d.jx[3] + 47, jy + 3); g.strokeStyle = INK; g.lineWidth = 0.26; g.beginPath(); g.arc(a, b, 2, Math.PI, 0); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.roundRect(a + s * 2 - 0.45, b - 0.1, 0.9, 1.7, 0.35); g.stroke(); } }
  knob(d.vol[0], d.vol[1], 'VOLUME', 0, { z: { ...K, d: 6.6 }, dy: 41 });

  // display: shows the tempo of the desk
  { const [a, b, c, e] = d.scr, [xa, ya] = at(a, b), [xb, yb] = at(c, e), pad = 0.4, put = () => { p.path(g, xa, ya, xb - xa, yb - ya, 0.9); g.fillStyle = '#0c090b'; g.fill(); p.e.fillStyle = '#000'; p.e.fillRect(xa - pad, ya - pad, xb - xa + 2 * pad, yb - ya + 2 * pad); const gap = 7.5; p.seg7(((xa + (xb - xa - gap * 3 - 5) / 2) * 100) / p.w, ((ya + (yb - ya - 9.2) / 2) * 100) / p.l, tempoText().padStart(5), 5, 9.2, gap, '#ff2a22', 0, '#1d1719'); }; put(); p.screens.push(put); }
  p.k(X(d.tempo[0]), Y(d.tempo[1]), { d: 9.6, h: 10.6, c: '#1d1e20', ticks: 0, shape: 'tap', line: 0 }); t('TEMPO/VALUE', d.tempo[0], d.tempo[1] + 48, 2.05);
  return { ...q, t, ln, key, play, rec, win, knob, rule, S, N, mm };
};

const s1 = (p) => {
  const { t, ln, key, play, rec, win, knob, rule, at, g, S } = aira(p, 'S-1', [37, 42, 1204, 664], { plate: [70, 155, 1206, 663], logo: [120, 72], jx: [736, 826, 915, 1005], jy: 97, vol: [1127, 99], scr: [107, 187, 301, 280], tempo: [204, 332] });
  const G = '#35b27f', O = '#f08a2c', W = '#e2e4e2';
  ln([[317, 166], [317, 460]]); ln([[446, 166], [446, 359]]); ln([[834, 166], [834, 360]]); ln([[1089, 167], [1089, 457]]); ln([[584, 380], [584, 460]]); ln([[325, 373], [811, 373]]); ln([[856, 373], [1080, 373]]); t('ENV', 834, 374, 2.6);
  t('LFO', 382, 173, 2.6); t('OSCILLATOR', 640, 173, 2.6); t('FILTER', 959, 173, 2.6); t('EFX', 1148, 173, 2.6);
  knob(382, 218, 'RATE', W); knob(381, 314, 'WAVE FORM', 0, { dots: 0 }); knob(512, 218, 'RANGE', 0, { dots: 0 }); knob(511, 314, 'LFO', W);
  for (const [x, y, s] of [[640, 218], [769, 218], [641, 314, 'SUB'], [770, 314, 'NOISE']]) knob(x, y, s, G); knob(897, 217, 'FREQ', O); knob(1022, 217, 'RESO', O); knob(898, 314, 'LFO', W); knob(1022, 314, 'ENV', O); knob(1149, 217, 'DELAY'); knob(1151, 313, 'REVERB');
  knob(641, 412, 'ATTACK'); knob(771, 412, 'DECAY'); knob(899, 412, 'SUSTAIN'); knob(1025, 412, 'RELEASE');
  const wave = (x, y, d) => { const [a, b] = at(x, y); g.save(); g.translate(a, b); g.strokeStyle = INK; g.lineWidth = 0.26; g.stroke(new Path2D(d)); g.restore(); };
  wave(640, 260, 'M-1.6 .9V-.9H-.3V.9H1.5V-.9'); wave(769, 260, 'M-1.5 .9L1.3-.9V.9'); wave(360, 287, 'M-1.4 .3L-.6-.7L.5.7L1.4-.4'); wave(403, 286, 'M-1.3 .8H-.7V-.8H.4V.8H1.2V-.8'); wave(347, 315, 'M-1.3-.7L-.3.7V-.7L.7.7V-.7L1.4.3'); wave(359, 341, 'M-1.4 .7L-.2-.7V.7L1-.7V.7');
  t('RND', 422, 315, 1.9, S); t('NOISE', 414, 341, 1.9, S); [["16'", 490, 188], ["8'", 533, 188], ["32'", 473, 214], ["4'", 548, 214], ["64'", 485, 244], ["2'", 539, 244]].forEach(([s, x, y]) => t(s, x, y, 2, S));
  play(145, 411); rec(260, 411); key(381, 411, 'PATTERN'); t('STEP LOOP', 382, 448, 1.95); key(511, 409, 'STEP', { c: '#ff7a3c', on: 0.9, frame: [8.9, 4.6] }); t('KEY TRANSPOSE', 511, 447, 1.95); key(1152, 409, 'D-MOTION'); t('DESTINATION', 1153, 445, 1.9, S); key(1154, 499, 'HOLD', { size: 2.5 }); t('MANUAL', 1155, 536, 1.95); key(142, 504, 'SHIFT', { size: 2.5 });
  const sm = (x, y, s, o) => key(x, y, s, { w: 6.6, h: 9.9, size: 1.75, frame: [4.9, 7.9], dy: s.includes('|') ? -2 : -2.8, ...o }), hot = (d) => ({ c: '#ff6a42', on: 0.9, icon: (q) => { q.lineWidth = 0.3; q.strokeRect(-1.75, 1.35, 3.5, 1.9); q.beginPath(); q.moveTo(-0.8 * d, 1.65); q.lineTo(0.9 * d, 2.3); q.lineTo(-0.8 * d, 2.95); q.fill(); } });
  sm(227, 504, 'OCT-'); sm(296, 504, 'OCT+'); sm(434, 503, 'PWM|DEPTH'); sm(504, 503, 'PWM|SRC'); sm(572, 502, 'SUB|OCT'); sm(710, 501, 'ENV|TRG'); sm(779, 501, 'AMP'); sm(918, 500, 'POLY'); sm(987, 501, 'PORTA|ON', hot(-1)); sm(1055, 500, 'PORTA|TIME', hot(1));
  const X16 = R(123, 1157, 16), on = [0, 3, 6, 8, 10, 14];
  X16.forEach((x, i) => { const q = on.includes(i); win(x, 596, 5.1, 9.2, String(i + 1), { dy: 2.8, c: q ? '#e0a596' : '#ad9994', lc: '#ff8a5e', k: chase(16, { base: q ? 0.6 : 0.16 })(i, q ? 0.9 : 0.3) }); });
  'EXIT ENTER SHUFFLE LAST'.split(' ').forEach((s, i) => t(s, X16[i], 644, 1.9, S)); 'DELAY REVERB MENU WRITE'.split(' ').forEach((s, i) => t(s, X16[12 + i], 641, 1.9, S));
  const pair = (a, b, s, l, y) => { const m = (X16[a] + X16[b]) / 2, w = s.length * 5.4; t(s, m, y - 1, 1.9, S); rule(X16[a] - 23, m - w, y); rule(m + w, X16[b] + 23, y); l.forEach(([k, r]) => t(r, X16[k], y + 11, 1.9, S)); };
  pair(4, 5, 'OSC', [[4, 'DRAW'], [5, 'CHOP']], 644); pair(7, 9, 'ARPEGGIO', [[7, 'ON'], [8, 'TYPE'], [9, 'RATE']], 643); pair(10, 11, 'CLEAR', [[10, 'NOTE'], [11, 'MOTION']], 642); t('FILTER', X16[6], 643, 1.9, S); t('KYBD', X16[6], 654, 1.9, S);
};

const j6 = (p) => {
  const { t, ln, key, play, rec, win, knob, at, g, X, Y, S } = aira(p, 'J-6', [34, 31, 1207, 669], { plate: [69, 149, 1204, 660], logo: [114, 66], jx: [738, 828, 918, 1009], jy: 87, vol: [1133, 87], scr: [113, 180, 314, 273], tempo: [205, 328] });
  play(400, 217); rec(531, 217);
  // chord sequencer: eight bars on a stave
  t('CHORD SEQUENCER', 899, 162, 2.15); p.box(X(612), Y(172), X(1188), Y(261), { s: INK, lw: 0.25 }); for (const y of [194, 216, 239]) ln([[612, y], [1188, y]], 0.18); for (const [x, l] of [[614.5, 0.7], [619, 0.2], [1185.5, 0.7], [1181, 0.2]]) ln([[x, 172], [x, 261]], l); for (const x of [626, 1174]) for (const y of [205, 228]) p.dot(X(x), Y(y), 0.45, INK);
  const C = R(657, 1143, 8); C.slice(1).forEach((x, i) => ln([[(x + C[i]) / 2, 172], [(x + C[i]) / 2, 261]], 0.2)); C.forEach((x, i) => win(x, 217, 5.5, 9.4, String(i + 1), { b: 1, c: '#d9b184', lc: '#ff9a34', ink: '#3a1d08', k: chase(8, { div: 4, base: 0.55 })(i, 0.75) }));
  for (const x of [301, 628, 935]) ln([[x, 289], [x, 367]], 0.25); ln([[1037, 318], [1094, 318]], 0.25); ln([[1129, 376], [1129, 394]], 0.22); ln([[1088, 467], [1169, 467]], 0.25);
  const o = { dy: 44 }; knob(400, 317, 'FILTER', 0, o); knob(531, 317, 'ENVELOPE', 0, o); knob(724, 317, 'DELAY', 0, o); knob(853, 317, 'REVERB', 0, o); knob(1001, 317, 'STYLE', '#d9dcdb', o); knob(1129, 317, 'VARIATION', '#d9dcdb', o);
  key(151, 429, 'SHIFT', { size: 2.5 }); key(153, 512, 'SOUND', { size: 2.5 }); key(154, 596, 'PATTERN', { size: 2.4 }); key(1129, 425, 'ON', { c: '#ff9a34', on: 0.9, size: 2.7 }); key(1129, 508, 'HOLD', { c: GREEN, on: 0.9, size: 2.7 }); key(1129, 591, 'CHORD', { c: RED, on: 0.9, size: 2.6 }); t('GENRE', 1126, 633, 2.15);
  // keyboard: outlines of the white keys with the black ones cut out
  const W = R(284, 1001, 8), B = [[333, 'OCTAVE|–'], [436, 'OCTAVE|+'], [642], [745], [849]], half = 51.2; g.strokeStyle = INK; g.lineWidth = 0.25;
  W.forEach((x, i) => { const a = x - half + 2, b = x + half - 2, L = B.find(([q]) => Math.abs(q - (x - half)) < 12), r = B.find(([q]) => Math.abs(q - (x + half)) < 12), P = (u, v) => at(u, v), l = L ? L[0] + 50 : a, e = r ? r[0] - 49 : b; g.beginPath(); g.moveTo(...P(l, 394)); g.lineTo(...P(e, 394)); if (r) { g.lineTo(...P(e, 484)); g.quadraticCurveTo(...P(e, 498), ...P(e + 14, 498)); g.lineTo(...P(b, 498)); } g.lineTo(...P(b, 622)); g.quadraticCurveTo(...P(b, 636), ...P(b - 14, 636)); g.lineTo(...P(a + 14, 636)); g.quadraticCurveTo(...P(a, 636), ...P(a, 622)); if (L) { g.lineTo(...P(a, 498)); g.lineTo(...P(l - 14, 498)); g.quadraticCurveTo(...P(l, 498), ...P(l, 484)); } g.closePath(); g.stroke(); });
  for (const [x, s = ''] of B) key(x, 439, s, { w: 10, h: 13.9, size: 1.85, frame: [7.6, 11.6], dy: -3.5 });
  W.forEach((x, i) => win(x, 568, 9.2, 15.4, '', { b: 1.4, c: [0, 2, 4].includes(i) ? '#c9a18c' : '#a9b2c0', lc: [0, 2, 4].includes(i) ? '#ff7a2c' : '#a9c0e6', k: [0, 2, 4].includes(i) ? beat([0, 8, 4][i / 2], 16, 0.35)(0, i === 4 ? 1 : 0.4) : steady(0, 0.32) }));
  t('EXIT ENTER SHUFFLE LAST CLEAR KEY MENU WRITE'.split(' ')[0], W[0], 647, 2); 'ENTER SHUFFLE LAST CLEAR KEY MENU WRITE'.split(' ').forEach((s, i) => t(s, W[i + 1], 646, 2));
};

const t8 = (p) => {
  const { t, ln, key, play, rec, win, knob, rule, at, X, Y, S } = aira(p, 'T-8', [52, 44, 1181, 653], { plate: [87, 160, 1199, 660], logo: [129, 78], jx: [739, 828, 916, 1006], jy: 101, vol: [1128, 101], scr: [122, 192, 313, 282], tempo: [216, 334] });
  const C = [390, 517, 644, 771, 897], L = ['#c5302b', '#ee6f43', '#f0d02c', '#ecedec', '#ecedec']; for (const x of [328, 455, 582, 708, 834, 1083]) ln([[x, 188], [x, 519]], 0.28);
  C.forEach((x, i) => knob(x, 216, 'LEVEL', L[i])); knob(1021, 216, 'CUTOFF'); knob(1147, 216, 'DELAY'); 'TUNE TUNE TUNE DECAY PITCH'.split(' ').forEach((s, i) => knob(C[i], 317, s)); knob(1021, 317, 'RESO'); knob(1147, 317, 'REVERB'); knob(897, 418, 'DECAY'); knob(1021, 418, 'ENV MOD');
  for (const x of [391.5, 518]) { ln([[x, 369], [x, 380]], 0.22); const [a, b] = at(x, 416); p.dot(X(x), Y(416), 5.7, GAP); p.cap(X(x), Y(416), 10.2, 10.2, 'DECAY', { round: 1, c: RUB, edge: GAP, ink: '#ff9a34', size: 2.5, t: 1.9, o: { w: 700, st: 'condensed' } }); p.dot(X(x), Y(416), 5.1, '#16171a').txt('DECAY', X(x), Y(416) + 12 / p.l, 2.5, { c: '#ff9a34', w: 700, st: 'condensed' }); p.e.globalAlpha = 0.9; p.txt('DECAY', X(x), Y(416) + 0.12 / p.l * 100, 2.5, { c: '#ff9a34', w: 700, st: 'condensed' }, p.e); p.e.globalAlpha = 1; }
  const r = { c: '#ff5a50', on: 0.8, w: 10, h: 6.5, size: 2.35 }; key(391, 497, 'BASS|DRUM', r); key(518, 497, 'SNARE|DRUM', r); key(645, 417, 'HAND|CLAP', r); key(645, 497, 'TOM', { ...r, size: 2.6 }); key(771, 417, 'CLOSED|HIHAT', r); key(771, 497, 'OPEN|HIHAT', r);
  key(160, 418, 'SHIFT', { w: 10.2, size: 2.4 }); key(275, 417, 'PATTERN', { w: 10.2, size: 2.4 }); t('STEP LOOP', 277, 452, 2); play(161, 498); rec(275, 498); key(897, 497, 'BASS', { w: 10, size: 2.4 }); key(1021, 497, 'KYBD', { w: 10, size: 2.4, frame: [7.8, 4.4] }); ln([[935, 497], [982, 497]], 0.25); key(1146, 499, 'ACCENT', { w: 10, size: 2.4, c: '#ff9a34', on: 0.9 });
  for (const y of [530, 536]) for (const [a, b] of [[120, 300], [321, 500], [522, 701], [723, 900], [922, 1101], [1122, 1166]]) ln([[a, y], [b, y]], 0.22); for (const y of [541, 547]) for (const [a, b] of [[120, 366], [388, 633], [655, 900], [922, 1166]]) ln([[a, y], [b, y]], 0.22);
  const X16 = R(141, 1144, 16), on = [0, 2, 4, 6, 7, 8, 10, 12, 14];
  'C C# D D# E F F# G G# A A# B C OCT- OCT+ SLIDE'.split(' ').forEach((s, i) => {
    const q = on.includes(i), x = X16[i], c = q ? '#ff9a34' : '#6d6a72', [a, b] = at(x, 591), ch = chase(16, { base: q ? 0.7 : 0.05 })(i, q ? 0.95 : 0.05); key(x, 591, '', { w: 7, h: 10.5 });
    p.cap(X(x), Y(577.5), 4.7, 4.5, '', { c: q ? '#d8a45c' : '#8b8890', edge: '#0c0c0d', t: 1.96, lc: '#ffa22e', m: () => ch, rest: 1 });
    const pr = (g) => { g.strokeStyle = c; g.lineWidth = 0.32; g.strokeRect(a - 2.35, b - 4.4, 4.7, 8.8); p.txt(s, X(x), Y(606), s.length > 2 ? 1.6 : 2.2, { c, w: 700, st: s.length > 3 ? 'extra-condensed' : 'condensed' }, g); }; pr(p.g); if (q) { p.e.globalAlpha = 0.85; pr(p.e); p.e.globalAlpha = 1; }
  });
  'EXIT ENTER SHUFFLE LAST'.split(' ').forEach((s, i) => t(s, X16[i], 636, 1.95, S)); 'DELAY REVERB MENU WRITE'.split(' ').forEach((s, i) => t(s, X16[12 + i], 635, 1.95, S));
  [[4, 'STEP', '1-16', '17-32'], [6, 'FILL', 'TRG', 'PTN'], [8, 'RANDOM', 'RHYTHM', 'BASS'], [10, 'PTN CLEAR', 'ALL', 'INST']].forEach(([i, s, a, b]) => { const m = (X16[i] + X16[i + 1]) / 2, w = s.length * 4.4 + 5; t(s, m, 636, 1.95, S); rule(X16[i] - 23, m - w, 636); rule(m + w, X16[i + 1] + 23, 636); t(a, X16[i], 648, 1.95, S); t(b, X16[i + 1], 648, 1.95, S); });
};

// back, printed only; positions in px of the photo of the back
const rear = (p) => {
  const k = 188 / 1245, U = (x) => (((x - 20) * k - 2) * 100) / p.w, V = (y) => (((y - 88) * k - 0.8) * 100) / p.l, o = { c: '#101113', w: 680, st: 'normal' };
  roland(p.g, p.X(U(107)), p.Y(V(153)), 6.5, '#101113');
  p.txt('POWER', U(871), V(146), 2, o).txt('USB', U(975), V(146), 2, o).txt('OFF • • ON', U(869), V(201), 2, o).txt('IN–MIDI–OUT', U(1114), V(201), 2, o);
  p.box(U(851), V(158), U(890), V(185), { f: '#0a0a0b', r: 0.3 }).box(U(868), V(160), U(886), V(183), { f: '#2a2b2e', r: 0.2 }); p.box(U(929), V(170), U(1019), V(217), { s: 'rgba(0,0,0,.18)', lw: 0.3, r: 0.8 }).box(U(943), V(183), U(1004), V(204), { f: '#0a0a0b', s: '#8d9092', lw: 0.3, r: 1.5 }).box(U(954), V(191), U(993), V(196), { f: '#4a4c50', r: 0.3 });
  for (const x of [1065, 1145]) p.dot(U(x), V(160), 3.8, '#101113').ring(U(x), V(160), 3.1, '#3a3c40', 0.25).dot(U(x), V(160), 1.8, '#000');
};

const def = (base, draw) => ({ size: [188, 106, 25, 25], tall: 36, verified: true, opt: { body: CASE, base: [base, 20.4], round: 9, foot: 1.2, ppm: 9, rear }, draw });
export const AIRAS = { 'roland-aira-s-1': def('#5fe08f', s1), 'roland-aira-j-6': def('#3f97f0', j6), 'roland-aira-t-8': def('#f29a22', t8) };
