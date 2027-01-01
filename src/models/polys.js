// Behringer Poly D, DeepMind 12 and DeepMind 12D, laid out from Behringer's own straight-on product photos; x and y are positions in those photos.
import * as THREE from 'three';
import { R, beat, cham, chase, discGeo, extrudeProfile, lfo, quadGeo, rgb, ringGeo, steady } from './kit.js';
import { plan } from './replicas.js';
import { logo } from './drums.js';
import { tempoText } from '../scene/clock.js';

export const POLYS = {};
const ID = { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }, TILT = new THREE.Matrix4().makeRotationX(Math.PI / 2), CO = { w: 620, st: 'condensed' };
/** DIN socket on a back panel, with its metal ring drawn */
const din = (q, u, v, r) => q.din(u, v, r).ring(u, v, r * 0.93, '#a4a8aa', r * 0.14);
/** ribbed wheel, w x len mm, that rises out of its slot */
export const wheel = (q, u, v, w, len, rise, c, lit) => {
  const a = len / 2 - 1.5, r = (a * a + rise * rise) / (2 * rise), T = Math.asin(a / r), n = 44, pts = [[a, -1]], x = q.X(u), y = q.Y(v);
  for (let i = 0; i <= n; i++) { const t = T - (2 * T * i) / n, k = r - (i % 4 > 1 ? 0.9 : 0); pts.push([Math.sin(t) * k, Math.max(-0.9, Math.cos(t) * k - r + rise)]); } pts.push([-a, -1]);
  q.path(q.g, x - w / 2 - 1, y - len / 2, w + 2, len, 1.2); q.g.fillStyle = '#060607'; q.g.fill();
  const g = extrudeProfile(pts, w, -w / 2, 0.3), m = q.at(x, y).multiply(TILT); q.solid.add(g, m, rgb(c));
  if (lit) { q.lamps.add(g, m, rgb(lit, 0.8), 0, steady(0, 1)); q.lamps.add(quadGeo(len * 0.5), q.at(x, y).multiply(q.lift(0.3)), rgb(lit, 0.5), 1, steady(0, 1), len * 0.5); }
};
/** feet, as [x, z] from the middle, h mm high */
const feet = (solid, list, h, r = 11) => { for (const [x, z] of list) solid.add(extrudeProfile([[z + r, 0], [z + r, h + 0.5], [z - r, h + 0.5], [z - r, 0]], r * 2, x - r, 2), ID, rgb('#0d0d0e')); };

// ---------------------------------------------------------------- Poly D; 0.3235 mm per px
const PD = { bg: '#2b2c2d', ink: '#c3c8ca', wood: '#da8c49', blue: '#6fbcdc', green: '#a5b96a', org: '#ee7440', white: '#eceae4', blk: '#1b1c1e' }, pm = (x) => x * 0.3235;
/** the square lettering POLY and the D in its frame; x, y = top left in mm */
const polyWord = (p, x, y, W, H, c, lw) => { const g = p.g, w = W / 4.55, s = w * 1.18, r = w * 0.32; g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'miter'; const l = (o, pts) => { g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + o * s + a * w, y + b * H)); g.stroke(); }; g.beginPath(); g.moveTo(x, y + H); g.lineTo(x, y); g.lineTo(x + w - r, y); g.arcTo(x + w, y, x + w, y + r, r); g.lineTo(x + w, y + H * 0.62); g.lineTo(x, y + H * 0.62); g.stroke(); g.beginPath(); g.roundRect(x + s, y, w, H, r * 0.6); g.stroke(); l(2, [[0, 0], [0, 1], [0.95, 1]]); l(3, [[0, 0], [0, 0.5], [1, 0.5], [1, 0]]); l(3, [[0.5, 0.5], [0.5, 1]]); };
const emb = (p, x, y, k, c) => { const g = p.g; g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = c; for (const [w, h, r, lw] of [[16.5, 14.5, 4.4, 2.5], [7, 5, 1.2, 1.9]]) { g.lineWidth = lw; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, [0, r, r, 0]); g.stroke(); } g.restore(); };
const pdT = (p, P) => (s, x, y, z = 3.1, o) => s.split('|').forEach((q, i) => p.txt(q, P.X(x), P.Y(y + i * 11), z, { ...CO, ...o }));
const EV = ['0', '', '2', '', '4', '', '6', '', '8', '', '10'], FR = ['-7', '', '-5', '', '-3', '', '-1', '', '1', '', '3', '', '5', '', '7'], SEC = ['M-SEC', '10', '200', '', '600', '', '1', '5', '', '10', 'SEC'], PM = (a, b) => ['', `-${b}`, '', `-${a}`, '', '', '', `${a}`, '', `${b}`, ''], moog = (d) => ({ d, h: d > 20 ? 16 : 15, c: '#1b1c1d', shape: 'lobe', ticks: 0, cap: '#eceeef' });
POLYS['behringer-poly-d'] = {
  size: [647, 360, 46, 72.6], tall: 89, verified: true,
  opt: {
    body: PD.bg, foot: 9.6, keys: 37, kd: 140, margin: [110.3, 20.4], keyColors: ['#f4f4f2', '#17181a'], trim: 0, ppm: 7, deck: [72.2, 4.9, 72.2, 180.5, 606.9],
    solid: ({ solid }) => {
      const F = 180, A = (pts, w, x, c, b = 1) => solid.add(extrudeProfile(pts.map(([z, y]) => [z - F, y]), w, x, b), ID, rgb(c)), W = 647, sd = 18.8, block = (z0, z1, y0, y1, w, x, c, b) => A([[z1, y0], [z1, y1], [z0, y1], [z0, y0]], w, x, c, b);
      for (const x of [-W / 2, W / 2 - sd]) A([[356, 9.6], [360, 20], [360, 62], [350, 72.6], [0, 72.6], [0, 9.6]], sd, x, PD.wood, 1.4);
      const iw = W - sd * 2 + 0.6, x0 = -iw / 2; block(3, 357, 9.8, 42, iw, x0, '#161718'); block(0, 4.6, 9.8, 72.5, iw, x0, PD.wood); block(4, 181, 40, 72, iw, x0, PD.bg, 0.4); block(180, 192.5, 40, 69.5, iw, x0, '#0e0e0f', 0.4); block(191.5, 220, 40, 72.5, iw, x0, PD.wood);
      for (const s of [-1, 1]) block(5, 180, 60, 72.5, 1, s * 304.2 - 0.5, '#b9bdc0', 0.2);
      block(220, 357, 40, 61.6, 91.2, -W / 2 + sd, PD.bg, 0.8); feet(solid, [[-285, 150], [285, 150], [-285, -150], [285, -150]], 9.6, 12);
    },
    rear: (q) => { // seen from behind; 0.5055 mm per px
      const u = (x) => ((x * 0.5055 - 2) * 100) / 643, v = (y) => (((y - 322) * 0.5055 - 0.8) * 100) / 61.4, c = '#d3d7d9', t = (s, x, y, z = 2, o) => s.split('|').forEach((a, i) => q.txt(a, u(x), v(y + i * 4.6), z, { ...CO, w: 680, c, ...o })), jk = (x, r = 5) => q.dot(u(x), v(369), r, '#050506').ring(u(x), v(369), r * 0.8, '#b4b8ba', r * 0.24), kn = (x) => q.dot(u(x), v(369), 4.6, '#111213').ring(u(x), v(369), 4.6, '#77797b', 0.4).line([[u(x), v(369)], [u(x), v(361)]], '#fff', 0.7);
      q.box(u(48), v(338), u(1232), v(402), { f: '#1a1b1d', r: 1.2 });
      q.box(u(62), v(360), u(84), v(379), { f: '#050506', s: '#4a4c4e', lw: 0.4, r: 0.6 }).ring(u(73), v(369), 1.7, '#77797b', 0.5); t('DC IN', 73, 350); q.g.strokeStyle = '#3a3c3e'; q.g.lineWidth = 2; q.g.beginPath(); q.g.arc(q.X(u(113)), q.Y(v(372)), 5, Math.PI, 0); q.g.stroke();
      q.box(u(153), v(360), u(173), v(378), { f: '#050506', s: '#c9ccce', lw: 0.8, r: 0.5 }); t('USB', 163, 350); for (const [s, x] of [['MIDI IN', 213], ['MIDI OUT', 263], ['MIDI THRU', 313]]) { din(q, u(x), v(371), 7.2); t(s, x, 350); }
      kn(366); jk(427); kn(675); t('AFTER PRESSURE', 396, 350); for (const [s, x] of [['PITCH', 489], ['V-TRIG', 552], ['VELOCITY', 645]]) t(s, x, 350); for (const x of [489, 552, 615, 720, 780, 843, 917, 951, 986]) jk(x); for (const x of [1078, 1121, 1163, 1206]) jk(x);
      [['EXT SIGNAL|INPUT', 720], ['SYNC IN', 780], ['SYNC OUT', 843], ['L', 917], ['R', 951], ['EXT V-TRIG|INPUT', 986], ['LOUDNESS', 1078], ['FILTER', 1121], ['OSCILLATOR', 1163], ['MOD SRC', 1206]].forEach(([s, x]) => t(s, x, s.includes('|') ? 346.5 : 350, x > 1050 || x === 986 ? 1.8 : 2));
      t('INT CONTROL OUTPUTS', 520, 394); t('MAIN OUTPUTS', 934, 394); t('EXT CONTROL INPUTS', 1142, 394); for (const x of [145, 181, 346, 696, 745, 902, 966, 1006]) q.line([[u(x), v(343)], [u(x), v(397)]], c, 0.35);
    },
    faces: [
      { deck: [72.6, 195.4, 72.6, 212.9, 59.5, 269.2], clear: 1, draw: (q) => { q.box(0.5, 1, 99.5, 99, { f: '#b9bcbe', r: 2.6 }); polyWord(q, 10.9, 4.6, 16, 8.2, '#111213', 1.9); emb(q, 41.3, 8.75, 0.84, '#111213'); } },
      { deck: [61.8, 220.3, 61.8, 356.7, 90.4, -259.3], draw: (q) => {
        const P = plan(q, 58, 680, 281, 424, { bg: PD.bg, ink: PD.ink }), { X, Y, wave } = P, t = pdT(q, P); q.box(0.4, 0.4, 99.6, 99.6, { s: 'rgba(0,0,0,.45)', lw: 0.6, r: 1 });
        q.k(X(120), Y(777), moog(19), '', { nums: EV, numSize: 2.6 }); t('LFO RATE', 120, 727); q.led(X(161), Y(739), '#ff3b2e', true, 1.2, lfo(8)); q.rk(X(216), Y(739), 19.7, 9, PD.blk); wave('tri', 188, 763, 0.9); wave('sq', 243, 763, 0.9);
        t('GLIDE', 216, 792); q.rk(X(216), Y(814), 19.7, 9, PD.white); t('ON', 241, 834, 2.6); t('TRANSPOSE|UP', 290.5, 727); q.rk(X(290.5), Y(776), 9, 19.7, PD.white, { vert: 1 }); t('DOWN', 290.5, 815);
        for (const [x, s] of [[149.5, 'PITCH'], [243.5, 'MOD']]) { wheel(q, X(x), Y(964), 12.9, 59, 8.5, '#7d1411', '#ff2a1c'); t(s, x, 1071, 3.6); }
      } },
    ],
  },
  draw: (p) => {
    const P = plan(p, 62, 15, 1876, 543, { bg: PD.bg, ink: PD.ink }), { X, Y, at, g, ln, around, wave } = P, t = pdT(p, P), B = '#3a3b3c';
    const big = moog(25), mid = moog(19), sel = { d: 22.6, h: 15, c: '#141415', shape: 'sel', ticks: 0 }, rk = (x, y, c, v) => p.rk(X(x), Y(y), v ? 9 : 19.7, v ? 19.7 : 9, c, v ? { vert: 1 } : {}), on = (x, y) => t('ON', x, y, 2.6), k = (x, y, s, nums = EV) => p.k(X(x), Y(y), s, '', { nums, numSize: 2.6 });
    // sections
    for (const x of [279.5, 690, 1079, 1829]) ln([[x, 21], [x, 550]], 0.6); ln([[1433, 21], [1433, 410.5]], 0.6); ln([[1433, 176], [1829, 176]], 0.6); ln([[1108, 293.5], [1829, 293.5]], 0.6); ln([[1079, 410.5], [1433, 410.5]], 0.6);
    for (const [s, x] of [['CONTROLLERS', 174.5], ['OSCILLATOR BANK', 485], ['MIXER', 884], ['SEQUENCER', 1454], ['OUTPUT', 1880]]) p.txt(s, X(x), Y(538), x > 1800 ? 8 : 9.2, { w: 330, st: 'condensed' });
    for (const [s, x, y] of [['FILTER', 1277, 283], ['LOUDNESS CONTOUR', 1276, 400], ['DISTORTION', 1589, 165], ['CHORUS', 1589, 283]]) t(s, x, y, 5.4, { w: 400 });
    const clear = (x, y, w = 15, h = 32) => p.box(X(x - w), Y(y - h), X(x + w), Y(y + h), { f: PD.bg });
    // controllers
    k(172.5, 174, big, PM(1, 2)); t('TUNE', 172.5, 117); clear(280, 176, 4, 42); rk(280, 176, PD.blue); t('OSCILLATOR|MODULATION', 280, 143, 2.8); on(305, 197); rk(121, 264, PD.green); t('MODE', 121, 243); t('MONO', 90, 285, 2.6); t('UNI', 121, 285, 2.6); t('POLY', 152, 285, 2.6); rk(225, 264, PD.green); t('AUTO DAMP', 225, 243); on(250, 285);
    k(120, 352, mid); k(224, 352, mid, EV.map((q, i) => (i % 10 ? q : ''))); t('GLIDE', 120, 303); t('MODULATION MIX', 224, 303); t('OSC 4/|FILTER EG', 196, 389, 2.3); t('NOISE/|LFO', 252, 389, 2.3); rk(121, 469, PD.blk); rk(225, 469, PD.blk); t('OSC 4', 100, 492, 2.6); t('FILTER EG', 145, 492, 2.6); t('NOISE', 203, 492, 2.6); t('LFO', 249, 492, 2.6);
    // oscillators
    const rows = [115, 233, 351, 469]; rk(303, 470, PD.blue, 1); t('OSC 4|CONTROL', 303, 422, 2.8); t('RANGE', 384.5, 58); t('WAVEFORM', 628, 58); rows.forEach((y, i) => { p.k(X(384.5), Y(y), sel); p.k(X(628), Y(y), sel); around(384.5, y, ['LO', "32'", "16'", "8'", "4'", "2'"], 150, 12, 2.6, CO); around(628, y, [':tri', i < 3 ? ':shk' : ':ramp', ':saw', ':sq', ':wid', ':nar'], 150, 12); p.led(X(423), Y([67, 184, 302, 419][i]), '#ff3b2e', true, 1.2, steady); if (i) k(506.5, y, big, FR); });
    t('OSCILLATOR-1|FREQUENCY', 507, 58); t('OSCILLATOR-2', 507, 174); t('OSCILLATOR-3', 507, 292); t('OSCILLATOR-4', 507, 410);
    // mixer
    { const [a, b] = at(805, 44.5); polyWord(p, a + 0.9, b + 0.9, 20, 5.5, PD.ink, 1.7); emb(p, ...at(930.5, 54.5), 1.19, PD.ink); }
    [116, 233.5, 352, 469].forEach((y) => { k(742, y, mid); t('VOLUME', 742, y - 48); }); for (const y of [116.5, 176, 234.5, 352, 411, 470]) { const nx = y === 176 || y === 411; ln(nx ? [[867, y], [890, y]] : [[788, y], [805, y]], 0.45); rk(836.5, y, PD.org); on(862, y + 21); }
    k(930, 174, mid); t('EXT IN|VOLUME', 930, 116); k(930, 409, mid); t('NOISE|VOLUME', 930, 350); p.led(X(1004.5), Y(176), '#ff3b2e', false, 1.4, steady); t('OVERLOAD', 1004.5, 163, 2.8); rk(1005, 410, PD.org, 1); t('WHITE', 1005, 373); t('PINK', 1005, 449);
    // filter and loudness
    clear(1079, 117, 4, 27); clear(1079, 176, 4, 42); clear(1079, 234, 4, 24); clear(1079, 283, 4, 30); clear(1079, 352, 4, 27); [[117, PD.blue], [176, PD.blue], [234, PD.blue], [293, PD.blue], [352, PD.white]].forEach(([y, c]) => rk(1079, y, c));
    t('FILTER MODE', 1079, 95, 2.8); t('LO', 1054, 138, 2.6); t('HI', 1106, 138, 2.6); t('FILTER|MODULATION', 1079, 143, 2.8); on(1104, 214); on(1104, 314); on(1104, 373); on(1104, 197); t('1', 1040, 234); t('2', 1040, 293); t('KEYBOARD|CONTROL', 1079, 259, 2.8); t('DECAY', 1079, 330, 2.8);
    const M = [1173.5, 1277.5, 1381.5]; [116, 234, 352].forEach((y, r) => M.forEach((x, i) => k(x, y, mid, r ? (i < 2 ? SEC : EV) : i ? EV : PM(2, 4)))); t('CUTOFF|FREQUENCY', M[0], 57); t('EMPHASIS', M[1], 68); t('AMOUNT OF|CONTOUR', M[2], 57); for (const y of [185.5, 303]) ['ATTACK', 'DECAY', 'SUSTAIN'].forEach((s, i) => t(s, M[i], y));
    // distortion and chorus
    [['DIST', 1485.5], ['TONE', 1589], ['LEVEL', 1693]].forEach(([s, x]) => { k(x, 116, mid); t(s, x, 68); }); rk(1787, 116.5, PD.org); on(1812, 137); rk(1787, 234.5, PD.org); on(1812, 255);
    [[1537, 'I', 1], [1640.5, 'II', 0]].forEach(([x, s, l]) => { p.led(X(x), Y(196), '#ff3b2e', !!l, 1.4, steady); p.cap(X(x), Y(234.5), 14.9, 14.9, '', { c: '#f7e85f', edge: '#0c0c0d', t: 3.2 }); t(s, x, 268, 4); });
    // tempo and name
    k(1537, 352, mid, EV.map((q, i) => (i % 10 ? '' : q))); t('TEMPO/GATE LENGTH', 1537, 303); p.box(X(1519), Y(403), X(1555), Y(415), { f: PD.ink, r: 0.6 }); t('SWING', 1537, 410, 2.6, { c: '#1b1c1e' }); logo(p, ...at(1692.5, 350), 23, PD.ink); p.word(...at(1692.5, 391), 31, PD.ink, 0.1);
    // output
    k(1881, 116, mid); t('VOLUME', 1881, 68); ln([[1881, 278], [1881, 321]], 0.45); k(1881, 234, mid); t('PHONES', 1881, 186); { const [a, b] = at(1881, 352); p.shade(a, b, 11); p.metal.add(ringGeo(8, 4, 2.4), p.at(a, b), rgb('#cfd2d4')); p.dot(X(1881), Y(352), 4.2, '#050505'); } p.led(X(1881), Y(409), '#ff3b2e', true, 1.4, steady); t('POWER', 1881, 431); rk(1881, 470, '#3c3e40', 1);
    // sequencer
    const red = '#ff3a2c', bt = (x, y, w, h, l, m, rest = 1) => { const [a, b] = at(x, y); p.path(g, a - w / 2 - 0.6, b - h / 2 - 0.6, w + 1.2, h + 1.2, 1); g.fillStyle = '#0a0a0b'; g.fill(); p.solid.add(cham(w, h, 2.4, 0.5), p.at(a, b), rgb('#1d1c1d')); if (l || m) { const q = (m || steady)(0, l ? rest : 0), up = (z) => p.at(a, b).multiply(p.lift(z)); p.lamps.add(cham(w * 0.62, h * 0.62, 0.1, 0.05), up(2.42), rgb(red, 0.6), 0, q); p.lamps.add(quadGeo(w * 0.72), up(2.6), rgb(red, 0.75), 1, q, w * 0.72); } };
    const tag = (s, x, y, w) => { p.box(X(x - w), Y(y - 5.5), X(x + w), Y(y + 5), { f: PD.ink, r: 0.6 }); t(s, x, y + 0.6, 2.4, { c: '#1b1c1e', w: 700 }); };
    [['HOLD', 1132, 0], ['RESET', 1175, 1], ['ARP', 1218, 0], ['PATTERN', 1261.5, 0]].forEach(([s, x, l]) => { bt(x, 446, 12.3, 5.8, l); t(s, x, 464, 2.4); }); t('REST', 1132, 473, 2.4); t('ACCENT', 1175, 473, 2.4); tag('SET END', 1218, 474, 20); tag('BANK', 1261.5, 474, 16);
    [['SHIFT', 1132, 1], ['PAGE', 1175, 0], ['PLAY/STOP', 1218, 1], ['REC', 1261.5, 0]].forEach(([s, x, l], i) => { bt(x, 493, 12.3, 5.8, l, i === 2 ? beat(0, 4, 0.1) : 0); i ? t(s, x, 511.5, 2.4) : tag(s, x, 512, 16); });
    const pg = chase(8, { div: 2, prog: [] }); R(1318, 1428, 8).forEach((x, i) => { p.led(X(x), Y(446), i < 3 ? '#56e05a' : red, false, 1.1, (_, q) => pg(i, q)); t(String(i + 1), x, 463, 2.4); }); bt(1352.5, 493, 12.3, 5.8, 1); bt(1395, 493, 12.3, 5.8, 0); tag('KYBD', 1352.5, 512, 16); tag('STEP', 1395, 512, 16); t('◂', 1319, 493, 3.4); t('▸', 1428, 493, 3.4);
    const run = chase(8, { prog: [1, 6] }); [1486, 1529, 1572, 1614.5, 1657.5, 1701, 1743.5, 1787].forEach((x, i) => { bt(x, 469, 13.3, 11.6, 0, (_, q) => run(i, q)); t(String(i + 1), x, 498, 3); });
  },
};

// ---------------------------------------------------------------- DeepMind 12 and 12D
const DM = { bg: '#3a3c3d', ink: '#c5c9cb', bar: '#1f2021', wood: '#6f2622', amb: '#ffb13c' }, LIT = { W: ['#a3a7a8', '#ffffff'], C: ['#6f9b9d', '#9ff0f2'], A: ['#a88f68', '#ffd68a'] }, TT = { w: 560, st: 'condensed' };
/** the wide striped name; x, y = left and baseline of the letters, W wide and H high in mm */
const dmName = (p, x, y, W, H, c, bg) => {
  const g = p.g; g.save(); g.translate(x, y); g.font = '900 expanded 10px "Archivo Variable", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const m = g.measureText('DeepMind 12'), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft; g.save(); g.scale(W / w, H / 6.86); g.fillStyle = c; g.fillText('DeepMind 12', m.actualBoundingBoxLeft, 0); g.restore();
  g.fillStyle = bg; for (let i = 0; i < 6; i++) { const t = H * (0.022 + i * 0.011); g.fillRect(-0.5, -H * 0.62 + i * H * 0.135, W + 1, t); } g.restore();
};
/** the tools both panels share; M = mm per px of the photo */
const dm = (p, P, M, sz) => {
  const { X, Y, at, g, ln } = P, ink = DM.ink, t = (s, x, y, z = sz, o) => s.split('|').forEach((q, i, l) => p.txt(q, X(x), Y(y) - ((l.length - 1 - i) * z * 1.16 * 100) / p.l, z, { ...TT, ...o }));
  const bar = (a, b, c, d) => p.box(X(a), Y(b), X(c), Y(d), { f: DM.bar, r: 0.5 }), groove = (x, a, b) => ln([[x, a], [x, b]], 0.7, '#232425');
  /** lit button 10.3 x 7.9 mm in a black frame */
  const lit = (x, y, k, m, rest = 1) => { const [a, b] = at(x, y), w = 10.3, h = 7.9; p.path(g, a - w / 2 - 0.9, b - h / 2 - 0.9, w + 1.8, h + 1.8, 2); g.fillStyle = '#121314'; g.fill(); p.solid.add(cham(w, h, 2.6, 0.7), p.at(a, b), rgb(LIT[k][0])); const q = (m || steady)(0, rest); p.lamps.add(cham(w + 0.06, h + 0.06, 2.64, 0.7), p.at(a, b), rgb(LIT[k][1], 0.9), 0, q); p.lamps.add(quadGeo(9), p.at(a, b).multiply(p.lift(0.3)), rgb(LIT[k][1], 0.35), 1, q, 9); };
  /** sliders with a shared scale; y: [slot top, 10, 0, slot end], list: [x, y of the cap] */
  const group = (list, [s, y1, y0, e], l = 1, r = 1, v = ['10', '5', '0']) => {
    const a = list[0][0], b = list.at(-1)[0], o = 6.7 / M; for (let i = 0; i <= 10; i++) { const y = y1 + ((y0 - y1) * i) / 10; ln([[a - o, y], [b + o, y]], i % 5 ? 0.25 : 0.5); if (i % 5 === 0) { if (l) p.txt(v[i / 5], X(a - o - 0.7 / M), Y(y) + 20 / p.l, 2.9, { ...TT, a: 'right' }); if (r) p.txt(v[i / 5], X(b + o + 0.7 / M), Y(y) + 20 / p.l, 2.9, { ...TT, a: 'left' }); } }
    for (const [x, y] of list) { p.path(g, p.X(X(x)) - 1.2, p.Y(Y(s)), 2.4, p.Y(Y(e) - Y(s)), 1.2); g.fillStyle = '#0c0c0d'; g.fill(); const [u, w] = at(x, y); p.shade(u, w + 1, 9); p.solid.add(cham(12.9, 6.6, 14, 1.1), p.at(u, w), rgb('#1c1d1e')); for (const k of [-4.4, 4.4]) { p.solid.add(cham(3, 1.2, 0.2, 0.04), p.at(u + k, w).multiply(p.lift(13.95)), rgb('#f4f4f2')); } }
  };
  const shapes = (x, ys, k) => ys.forEach((y, i) => { if (i > 4) t(i > 5 ? 'S&G' : 'S&H', x, y, 2.5); else { const q = k, L = [[[-6, 0], [-4, -3.4], [-2, -3.4], [0, 0], [2, 3.4], [4, 3.4], [6, 0]], [[-6, 1], [-3, -3.5], [3, 3.5], [6, -1]], [[-6, 3.5], [-6, -3.5], [0, -3.5], [0, 3.5], [6, 3.5], [6, -3.5]], [[-6, 3.5], [6, -3.5], [6, 3.5]], [[-6, 3.5], [-6, -3.5], [6, 3.5]]][i]; g.strokeStyle = ink; g.lineWidth = 0.45; const [a, b] = at(x, y); g.save(); g.translate(a, b); g.scale(q, q); g.lineWidth = 0.45 / q; p.round(L, i ? 0.01 : 2); g.restore(); } });
  /** curves beside the envelope sliders */
  const curves = (x, ys) => ys.forEach((y, i) => { const [a, b] = at(x, y); g.strokeStyle = ink; g.lineWidth = 0.45; g.beginPath(); if (i === 1) { g.moveTo(a - 3, b + 2.4); g.lineTo(a, b - 2.2); g.lineTo(a + 3, b + 2.4); } else if (i) { g.moveTo(a - 3, b + 2.4); g.quadraticCurveTo(a - 2.8, b - 1.8, a, b - 2.4); g.quadraticCurveTo(a + 0.2, b + 2.2, a + 3, b + 2.4); } else { g.moveTo(a - 3, b + 2.4); g.quadraticCurveTo(a - 1, b + 2, a - 0.6, b - 2.4); g.quadraticCurveTo(a + 2.8, b - 2.2, a + 3, b + 2.4); } g.stroke(); });
  const osc = (x, y, pul) => { const [a, b] = at(x, y); g.strokeStyle = ink; g.lineWidth = 0.45; g.beginPath(); if (pul) { for (const [i, q] of [[-3.4, 1.7], [-3.4, -1.7], [-1, -1.7], [-1, 1.7], [3.4, 1.7], [3.4, -1.7]].entries()) g[i ? 'lineTo' : 'moveTo'](a + q[0], b + q[1]); g.moveTo(a + 1, b - 1.7); g.lineTo(a + 1, b - 0.5); g.moveTo(a + 1, b + 0.3); g.lineTo(a + 1, b + 1.2); } else { g.moveTo(a - 3, b + 1.7); g.lineTo(a + 3, b - 1.7); g.lineTo(a + 3, b + 1.7); } g.stroke(); };
  /** fluted knob with a brushed top and rays around it */
  const knob = (x, y, turn) => { const [a, b] = at(x, y); g.strokeStyle = ink; g.lineWidth = 0.45; g.beginPath(); for (let i = 0; i < 11; i++) { const w = ((-150 + i * 30) * Math.PI) / 180, r1 = i === 5 ? 13.4 : 12.6, c = Math.sin(w), d = -Math.cos(w); g.moveTo(a + c * 10.8, b + d * 10.8); g.lineTo(a + c * r1, b + d * r1); } g.stroke(); p.k(X(x), Y(y), { d: 20.2, h: 16, c: '#1b1c1d', shape: 'lobe', ticks: 0, turn, cap: '#eceeef' }); };
  /** rotary encoder in its dark recess */
  const enc = (x, y) => { const [a, b] = at(x, y), up = (z) => p.at(a, b).multiply(p.lift(z)); p.dot(X(x), Y(y), 13.2, '#0d0d0e'); p.k(X(x), Y(y), { d: 20.6, h: 14, c: '#3c3e40', shape: 'pin', ticks: 0, line: 0 }); p.metal.add(ringGeo(10, 8, 0.6), up(13.8), rgb('#dfe2e4')); p.solid.add(discGeo(8.1, 0.5), up(13.8), rgb('#1a1b1c')); };
  /** white backlit display; the tempo line follows the desk */
  const lcd = (x0, y0, x1, y1) => {
    const [a, b] = at(x0, y0), [c, d] = at(x1, y1), w = c - a, h = d - b, k = w / 220, put = () => { for (const [e, B, I] of [[g, '#6d7b7a', '#2a3030'], [p.e, '#a8bcbb', '#1d2323']]) {
      e.save(); p.path(e, a, b, w, h, 1.2); e.fillStyle = B; e.fill(); e.translate(a, b); e.scale(k, k); const box = (x, y, m, n, f = I) => { e.fillStyle = f; e.fillRect(x, y, m, n); }, tx = (s, x, y, z, f = I, al = 'left') => { e.fillStyle = f; e.textAlign = al; e.textBaseline = 'middle'; e.font = `700 ${z}px "Menlo", "Consolas", monospace`; e.fillText(s, x, y); };
      box(6, 4.5, 207, 11.5); tx('A-21 *ModularFun', 8, 10.6, 12.5, B); tx('MODULAR', 8, 21.5, 8); tx('SEQ USB', 78, 21.5, 8); tx(`BPM:${tempoText()}`, 137, 21.5, 8);
      e.strokeStyle = I; e.lineWidth = 1.2; e.strokeRect(6, 26, 207, 91); e.beginPath(); e.moveTo(38, 26); e.lineTo(38, 117); for (const x of [96, 153]) { e.moveTo(x, 87); e.lineTo(x, 117); } e.stroke(); box(38, 78.5, 175, 8.5); ['VCA ENV', 'VCF ENV', 'MOD ENV'].forEach((s, i) => tx(s, [67, 125, 183][i], 83, 8, B, 'center'));
      tx('POLY', 22, 32, 7.6, I, 'center'); tx('UNI', 20, 40, 7.6, I, 'center'); box(21.4, 46, 1.2, 46); e.beginPath(); e.moveTo(14, 45); e.lineTo(30, 45); e.lineTo(22, 52); e.fill(); tx('255', 22, 100, 7.6, I, 'center'); tx('254', 22, 109, 7.6, I, 'center');
      const sn = (x, o) => 53 - 21 * Math.sin(((x - 42 - o) / 165) * Math.PI * 2 + Math.PI); e.beginPath(); for (let x = 42; x <= 204; x += 3) e[x > 42 ? 'lineTo' : 'moveTo'](x, sn(x, 0)); for (let x = 204; x >= 42; x -= 3) e.lineTo(x, sn(x, ((x - 42) / 162) * 26)); e.fillStyle = I; e.globalAlpha = 0.62; e.fill(); e.globalAlpha = 1; e.lineWidth = 1.5; e.beginPath(); for (let x = 42; x <= 204; x += 3) e[x > 42 ? 'lineTo' : 'moveTo'](x, sn(x, 0)); e.stroke();
      for (const l of [[[41, 117], [43, 96], [47, 90], [48, 102], [84, 103], [86, 112], [91, 117]], [[98, 117], [98, 90], [102, 103], [112, 110], [118, 117]], [[155, 117], [155, 91], [158, 101], [168, 106], [181, 117]]]) { e.beginPath(); l.forEach((q, i) => e[i ? 'lineTo' : 'moveTo'](...q)); e.fillStyle = I; e.fill(); } box(6, 120, 207, 11.5); tx('DETUNE: +/-49.8cents', 8, 126.2, 12.5, B); e.restore(); } };
    p.path(g, a - 0.5, b - 0.5, w + 1, h + 1, 1.5); g.fillStyle = '#101112'; g.fill(); put(); p.screens.push(put);
  };
  const brands = (x, y, z) => { const o = { c: '#aeb2b4' }; const k = z / M; p.txt('tc electronic', X(x - k * 0.6), Y(y), z, { ...o, w: 800, a: 'right' }); p.txt('KLARK', X(x + k * 0.6), Y(y), z, { ...o, w: 900, a: 'left' }); p.txt('TEKNIK', X(x + k * 3.9), Y(y), z, { ...o, w: 500, a: 'left' }); };
  const voices = (xs, y, n, lab) => { const run = chase(12, { div: 1, prog: [] }), on = [0, 1, 3, 4, 7, 8, 9, 11]; xs.forEach((x, i) => { p.led(X(x), Y(y), DM.amb, on.includes(i), 1.3, (_, q) => (i % 3 === 2 ? run(i, q) : beat(i % 4, 8, 0.75)(i, q))); t(String(i + 1), x, n, 2.9); }); p.txt('VOICES', X(lab), Y(y) + 30 / p.l, sz, { ...TT, a: 'right' }); };
  return { X, Y, at, g, ln, t, bar, groove, lit, group, shapes, curves, osc, knob, enc, lcd, brands, voices };
};
/** back panel of both; f maps a name to its place in the photo of the keyboard (0) or the desktop version (1) */
const dmRear = (q, M, x0, y0, H, W, n) => {
  const u = (x) => ((x * M - x0) * 100) / W, v = (y) => (((y - y0) * M - 0.8) * 100) / H, c = DM.ink, t = (s, x, y, z = 2.4, o) => q.txt(s, u(x), v(y), z, { ...TT, w: 650, c, ...o }), jk = (x, y) => q.dot(u(x), v(y), 5.2, '#050506').ring(u(x), v(y), 4.4, '#b4b8ba', 1.2), sep = (x, a, b) => q.line([[u(x), v(a)], [u(x), v(b)]], c, 0.5);
  for (const [x, w, a, b, k] of n.vents) for (let i = 0; i < k; i++) q.box(u(x), v(a + ((b - a) * i) / k), u(x + w), v(a + ((b - a) * (i + 0.5)) / k), { f: '#060607', r: 0.9 });
  dmName(q, q.X(u(n.name[0])), q.Y(v(n.name[1])), n.name[2] * M, n.name[3] * M, '#b7bcbf', n.nbg); n.edge?.forEach((y) => q.line([[u(n.side), v(y)], [u(1280 - n.side), v(y)]], '#1b1c1d', 0.7));
  const s = (x, y) => q.box(u(x) - 900 / W, v(y) - 700 / H, u(x) + 900 / W, v(y) + 700 / H, { f: '#0a0a0b', s: '#4a4c4e', lw: 0.5, r: 1 }); s(n.pw[0], n.pw[1]); q.box(u(n.pw[0]) - 550 / W, v(n.pw[1]) - 400 / H, u(n.pw[0]) + 550 / W, v(n.pw[1]) + 400 / H, { f: '#26282a', r: 0.6 }); q.line([[u(n.pw[0]) + 300 / W, v(n.pw[1]) - 130 / H], [u(n.pw[0]) + 300 / W, v(n.pw[1]) + 130 / H]], '#fff', 0.5);
  { const [x, y] = n.ac; q.box(u(x) - 1500 / W, v(y) - 1100 / H, u(x) + 1500 / W, v(y) + 1100 / H, { f: '#0a0a0b', s: '#2c2e30', lw: 0.8, r: 3 }); for (const [i, j] of [[-5, 1], [0, -2], [5, 1]]) q.box(u(x) + (i * 100 - 50) / W, v(y) + (j * 100 - 200) / H, u(x) + (i * 100 + 50) / W, v(y) + (j * 100 + 200) / H, { f: '#85898b' }); }
  { const [x, y, r] = n.fan; for (let i = -4; i <= 4; i++) { const w = Math.sqrt(1 - (i / 5) ** 2) * r; q.box(u(x) - (w * 100) / W, v(y) + ((i * r * 0.22 - 1.1) * 100) / H, u(x) + (w * 100) / W, v(y) + ((i * r * 0.22 + 1.1) * 100) / H, { f: '#060607', r: 1 }); } for (const i of [-1, 1]) for (const j of [-1, 1]) q.dot(u(x) + (i * r * 92) / W, v(y) + (j * r * 92) / H, 1.9, '#141516').ring(u(x) + (i * r * 92) / W, v(y) + (j * r * 92) / H, 1.9, '#5a5d5f', 0.3); }
  t('POWER', n.pw[0], n.pw[2]); t('AC IN', n.ac[0], n.ac[2]); t(n.model[0], n.model[1], n.model[2], 3.2, { w: 800, st: 'expanded' }); logo(q, q.X(u(n.logo[0])), q.Y(v(n.logo[1])), 18.5, c); q.word(q.X(u(n.logo[0])), q.Y(v(n.logo[2])), 25, c, 0.11);
  const [yj, yl, ya, yb] = n.y; for (const x of n.jacks) jk(x, yj); t('OUTPUT', (n.jacks[0] + n.jacks[1]) / 2, yl); t('L', n.jacks[0], yl + 4.4 / M, 2.1); t('R', n.jacks[1], yl + 4.4 / M, 2.1); ['PHONES', 'SUSTAIN', 'PEDAL/CV'].forEach((a, i) => t(a, n.jacks[i + 2], yl)); n.midi.forEach((x, i) => { din(q, u(x), v(n.ym), 7.6); t(['IN', 'OUT', 'THRU'][i], x, yl + 4.4 / M, 2.1); }); t('MIDI', n.midi[1], yl); t('USB', n.usb, yl + (n.usbDy || 0)); q.box(u(n.usb) - 580 / W, v(yj) - 520 / H, u(n.usb) + 580 / W, v(yj) + 520 / H, { f: '#0a0a0b', s: '#a4a8aa', lw: 0.9, r: 0.8 }); for (const x of n.sep) sep(x, ya, yb);
};
const DW = { solidSides: (A, W, w, pts) => { for (const x of [-W / 2, W / 2 - w]) A(pts, w, x, DM.wood, 1.2); }, screws: (solid, W, list) => { for (const s of [-1, 1]) for (const [y, z] of list) { const m = new THREE.Matrix4().makeRotationY((s * Math.PI) / 2); m.setPosition((s * W) / 2, y, z); solid.add(discGeo(3.4, 0.9), m, rgb('#101011')); } } };

// DeepMind 12; 0.4135 mm per px
POLYS['behringer-deepmind-12'] = {
  size: [822, 257, 40, 101], tall: 103, verified: true,
  opt: {
    body: DM.bg, foot: 9, keys: 49, kd: 140, margin: [119.9, 21.4], keyColors: ['#f4f4f2', '#17181a'], trim: 0, ppm: 6.5, deck: [99.6, 1.5, 64, 111, 785],
    solid: ({ solid }) => {
      const F = 128.5, W = 822, A = (pts, w, x, c, b = 1) => solid.add(extrudeProfile(pts.map(([z, y]) => [z - F, y]), w, x, b), ID, rgb(c)), iw = W - 35.6, x0 = -iw / 2;
      DW.solidSides(A, W, 18.2, [[252, 9], [257, 16], [257, 50], [250, 58], [122, 67], [0, 103], [0, 9]]); DW.screws(solid, W, [[28, 105], [28, -100], [72, -100], [45, 0]]);
      A([[254, 9], [254, 36], [0, 36], [0, 9]], iw, x0, '#161718'); A([[117, 30], [117, 60], [111, 63.8], [0, 99.4], [0, 30]], iw, x0, DM.bg, 0.7); A([[252, 30], [252, 56.5], [117, 58.5], [117, 30]], 101, -W / 2 + 18.2, DM.bg, 0.8); A([[252, 30], [252, 52], [117, 52], [117, 30]], 3, W / 2 - 21.2, '#111213', 0.5);
      feet(solid, [[-370, 105], [370, 105], [-370, -105], [370, -105]], 9, 12);
    },
    rear: (q) => dmRear(q, 0.6422, 2, 304, 90.4, 818, { nbg: '#3a3c3d', side: 30, edge: [372], vents: [[52, 54, 318, 353, 7], [112, 54, 318, 353, 7], [172, 54, 318, 353, 7], [280, 54, 318, 353, 7], [340, 54, 318, 353, 7], [886, 54, 318, 353, 7], [946, 54, 318, 353, 7], [1054, 54, 318, 353, 7], [1114, 54, 318, 353, 7], [1174, 54, 318, 353, 7]], name: [424, 351, 432, 31], pw: [83, 411, 433], ac: [146, 410, 437], fan: [289, 410, 17], model: ['DEEPMIND 12', 221, 389], logo: [639, 397, 426], y: [425, 389, 386, 437], ym: 422, jacks: [937, 970, 1002, 1035, 1067], midi: [1104, 1138, 1173], usb: 1211, sep: [921, 986, 1019, 1051, 1084, 1193, 1230] }),
    faces: [{ deck: [58.9, 117.4, 56.9, 251.6, 100.4, -342.4], draw: (q) => {
      const P = plan(q, 51, 283, 243, 326, { bg: DM.bg, ink: DM.ink }), { X, Y, at, t, knob, lit, g } = dm(q, P, 0.4135, 3.3); knob(130.5, 326, -60); knob(210.5, 326, 50); for (const x of [130.5, 210.5]) { t('0', x - 17, 363.5, 2.9); t('10', x + 17, 363.5, 2.9); } t('VOLUME', 130.5, 377); t('PORTAMENTO', 210.5, 377);
      lit(82.5, 362, 'W', 0, 0); lit(260.5, 362, 'W', 0, 0); t('OCT ▼', 82.5, 385); t('OCT ▲', 260.5, 385);
      for (const [x, s] of [[134, 'PITCH'], [207.5, 'MOD']]) { wheel(q, X(x), Y(485.5), 13.4, 57.5, 9, '#2a2b2c'); t(s, x, 574.5, 4); }
      g.strokeStyle = DM.ink; g.lineWidth = 0.45; for (const [x, s, a, b, f] of [[102, 1, '+', '–', 0], [239.5, -1, 'MAX', 'MIN', 1]]) { const [c, d] = at(x, 430), [, e] = at(x, 542), w = 2; g.beginPath(); if (f) { g.moveTo(c - w, d); g.lineTo(c + w, d); g.lineTo(c, e); g.closePath(); } else { const m = (d + e) / 2; g.moveTo(c - w, d); g.lineTo(c + w, d); g.lineTo(c, m - 1); g.closePath(); g.moveTo(c - w, e); g.lineTo(c + w, e); g.lineTo(c, m + 1); g.closePath(); } g.stroke(); t(a, x, 421, f ? 2.8 : 4); t(b, x, 551, f ? 2.8 : 4); }
    } }],
  },
  draw: (p) => {
    const P = plan(p, 50.5, 2, 1899, 268, { bg: DM.bg, ink: DM.ink }), D = dm(p, P, 0.4135, 3.3), { X, Y, at, t, bar, groove, lit, group, shapes, curves, osc, enc, lcd, brands, voices, g, ln } = D, B = [[58, 125], [128, 270], [274, 394], [397, 518], [521, 864], [867, 1281], [1285, 1341], [1344, 1590], [1593, 1650], [1654, 1710], [1714, 1942]];
    dmName(p, ...at(833, 36), 278 * 0.4135, 20.5 * 0.4135, '#b7bcbf', DM.bg); B.forEach(([a, b], i) => { bar(a, 43, b, 67); bar(a, 221, b, 229); if (i) groove(a - 1.6, 67, 221); });
    for (const [s, x] of [['ARP / SEQ', 199], ['LFO 1', 334], ['LFO 2', 457], ['OSC 1&2', 692], ['POLY', 1312.5], ['VCF', 1467.5], ['VCA', 1622], ['HPF', 1681.5], ['ENVELOPES', 1827]]) t(s, x, 56.5, 7.6); brands(972, 56.5, 3.9); logo(p, ...at(91.5, 127), 18, DM.ink); p.word(...at(91.5, 153), 25.5, DM.ink, 0.1);
    const S = [104, 113, 185.5, 195], row = (l, a = 1, b = 1, v) => { group(l.map(([x, y]) => [x, y]), S, a, b, v); for (const [x, , s] of l) t(s, x, 94.5); };
    row([[199, 152, 'RATE'], [242, 138, 'GATE|TIME']]); row([[302, 124, 'RATE'], [345, 137, 'DELAY|TIME']]); row([[446.5, 152, 'RATE'], [489.5, 166, 'DELAY|TIME']]); row([[549.5, 137, 'PITCH|MOD'], [592.5, 152, 'PWM']]); row([[652.5, 181, 'PITCH|MOD'], [695.5, 174, 'TONE|MOD'], [738.5, 174, 'PITCH'], [781.5, 152, 'LEVEL']]); row([[841.5, 167, 'NOISE|LEVEL']], 1, 0); row([[1252.5, 152, 'DATA|ENTRY']], 1, 0); row([[1312.5, 131, 'UNISON|DETUNE']], 1, 0); row([[1372.5, 138, 'FREQ'], [1415.5, 123, 'RES']]); row([[1475.5, 181, 'ENV'], [1518.5, 152, 'LFO'], [1561.5, 167, 'KYBD']]); row([[1621.5, 138, 'LEVEL']], 1, 0, ['+5', '0', '-5']); row([[1681, 138, 'FREQ']], 1, 0); row([[1741.5, 167, 'A'], [1784.5, 181, 'D'], [1827.5, 152, 'S'], [1870.5, 181, 'R']]);
    for (const [s, x, a, b] of [['OSC 1', 571, 534, 608], ['OSC 2', 717, 637, 797]]) { ln([[a, 78], [a, 74], [x - 14, 74]], 0.4); ln([[x + 14, 74], [b, 74], [b, 78]], 0.4); t(s, x, 75, 2.9); }
    const btn = [['ON/OFF', 156.5, 'W'], ['TAP/HOLD', 199.5, 'C', beat(0, 4, 0.25)], ['EDIT', 242.5, 'A'], ['EDIT', 324, 'A'], ['EDIT', 468.5, 'A'], ['', 550, 'W'], ['', 593, 'W'], ['SYNC', 653, 'W'], ['EDIT', 717.5, 'A'], ['PROG', 886.5, 'A'], ['FX', 929.5, 'A'], ['GLOBAL', 972.5, 'A'], ['COMPARE', 1015.5, 'A'], ['WRITE', 1058.5, 'A'], ['MOD', 1252.5, 'C'], ['EDIT', 1312.5, 'A'], ['2 POLE', 1372.5, 'W'], ['EDIT', 1415.5, 'A'], ['INVERT', 1475.5, 'W'], ['EDIT', 1621.5, 'A'], ['BOOST', 1681.5, 'W'], ['VCA', 1762.5, 'W'], ['VCF', 1805.5, 'W'], ['MOD', 1848.5, 'W'], ['CURVES', 1910.5, 'C']]; for (const [s, x, c, m] of btn) { lit(x, 225, c, m); if (s) t(s, x, 207.5); } osc(550, 207); osc(593, 207, 1);
    lit(156, 113, 'C'); t('CHORD', 156, 96); lit(156, 171, 'C'); t('POLY|CHORD', 156, 154);
    const Ys = [104, 119, 134.5, 149.5, 165, 180, 195]; shapes(396, Ys, 0.62); Ys.forEach((y, i) => { p.led(X(382), Y(y), DM.amb, [0, 2, 3, 6].includes(i), 1.2, i === 3 ? lfo(8) : steady); p.led(X(410), Y(y), DM.amb, [1, 4, 5].includes(i), 1.2, i === 4 ? lfo(16) : steady); });
    p.txt('OCTAVE', X(137), Y(254), 3.3, { ...TT, a: 'right' }); [150, 175, 199.5, 224, 248.5].forEach((x, i) => { p.led(X(x), Y(254), DM.amb, i === 2, 1.3, steady); t(String(i - 2), x, 243.5, 2.8); }); voices(R(1641, 1911.5, 12), 254, 243.5, 1630); p.txt('ANALOG 12-VOICE POLYPHONIC SYNTHESIZER', X(972.5), Y(248), 3.6, { w: 600, st: 'normal' }); curves(1910, [113, 149, 185]);
    lcd(877, 73, 1067, 194); for (const [s, x, y, l] of [['BANK/UP', 1156.5, 95, 77.5], ['–/NO', 1103.5, 145, 126.5], ['+/YES', 1209.5, 145, 126.5], ['BANK/DOWN', 1156.5, 194, 213]]) { lit(x, y, 'W'); t(s, x, l); } enc(1157, 145.5);
  },
};

// DeepMind 12D; positions in the photo at 64 %, 0.3606 mm per px
POLYS['behringer-deepmind-12d'] = {
  size: [457, 225, 50, 115], tall: 120, verified: true,
  opt: {
    body: DM.bg, foot: 8.6, ppm: 8, deck: [114, 1.5, 54, 218, 431],
    solid: ({ solid }) => {
      const F = 112.5, W = 457, A = (pts, w, x, c, b = 1) => solid.add(extrudeProfile(pts.map(([z, y]) => [z - F, y]), w, x, b), ID, rgb(c)), iw = W - 24.4;
      DW.solidSides(A, W, 12.3, [[221, 8.6], [225, 40], [219, 55.5], [1, 117], [0, 8.6]]); DW.screws(solid, W, [[28, 95], [45, -95], [95, -98], [70, -20], [45, 50]]);
      A([[222, 8.8], [224, 40], [218.5, 53.8], [1.5, 113.8], [0.3, 72], [2.5, 62], [0.3, 60], [0.3, 8.8]], iw, -iw / 2, DM.bg, 0.5); feet(solid, [[-196, 90], [196, 90], [-196, -92], [196, -92]], 8.6, 11);
    },
    rear: (q) => dmRear(q, 0.3604, 2, 190, 104.8, 453, { nbg: '#3a3c3d', side: 40, edge: [308, 343], vents: [[70, 56, 207, 290, 8], [140, 56, 207, 290, 8], [1083, 56, 207, 290, 8], [1154, 56, 207, 290, 8], [942, 55, 359, 390, 3], [1154, 55, 359, 390, 3]], name: [253, 274, 773, 54], pw: [137, 433, 463], ac: [250, 408, 454], fan: [504, 415, 18], model: ['DEEPMIND 12D', 383, 370], logo: [603, 415, 445], y: [444, 390, 384, 467], ym: 432, jacks: [678, 737, 795, 853, 912], midi: [977, 1039, 1101], usb: 1170, usbDy: 11, sep: [649, 766, 824.5, 883, 941, 1137, 1203] }),
  },
  draw: (p) => {
    const P = plan(p, 42, 50.5, 1195, 603, { bg: DM.bg, ink: DM.ink }), D = dm(p, P, 0.3606, 3.9), { X, Y, at, t, bar, groove, lit, group, shapes, curves, osc, knob, enc, lcd, brands, voices, ln } = D;
    dmName(p, ...at(74, 115.5), 266 * 0.3606, 19.6 * 0.3606, '#b7bcbf', DM.bg); p.txt('ANALOG 12-VOICE POLYPHONIC SYNTHESIZER', X(487.5), Y(111), 4.4, { w: 620, st: 'normal' }); voices(R(861.5, 1173, 12), 111, 99.5, 850);
    [[75, 151], [154, 319], [322, 603], [606, 1136], [1140, 1205]].forEach(([a, b], i) => { bar(a, 133, b, 161); bar(a, 338, b, 348); if (i) groove(a - 1.6, 161, 338); }); [[155, 527], [530.5, 804], [807.5, 873], [876, 941], [945, 1204]].forEach(([a, b]) => { bar(a, 387, b, 415); bar(a, 591, b, 601.5); groove(a - 1.6, 415, 591); }); groove(267, 432, 573);
    for (const [s, x, y] of [['ARP / SEQ', 236, 148], ['LFO 1&2', 462, 148], ['POLY', 1172, 148], ['OSC 1&2', 341, 402], ['VCF', 667, 402], ['VCA', 840, 402], ['HPF', 908.5, 402], ['ENVELOPES', 1074, 402]]) t(s, x, y, 7.9); brands(733, 150, 4.3); logo(p, ...at(107, 242.5), 18.2, DM.ink); p.word(...at(107, 266), 20.5, DM.ink, 0.1);
    const row = (y, S, l, a = 1, b = 1, v) => { group(l.map(([x, q]) => [x, q]), S, a, b, v); for (const [x, , s] of l) t(s, x, y); }, r1 = (...a) => row(192.5, [203, 214.5, 298, 308], ...a), r2 = (...a) => row(446.5, [457, 467.5, 551, 561], ...a);
    r1([[236, 225, 'RATE'], [285.5, 241, 'GATE|TIME']]); r1([[354.5, 257, 'RATE'], [404, 283, 'DELAY|TIME']]); r1([[520.5, 265, 'RATE'], [570, 232, 'DELAY|TIME']]); r1([[1103.5, 232, 'DATA|ENTRY']], 1, 0); r1([[1172, 257, 'UNISON|DETUNE']], 1, 0);
    r2([[187.5, 478, 'PITCH|MOD'], [237, 494, 'PWM']]); r2([[297, 511, 'PITCH|MOD'], [346, 528, 'TONE|MOD'], [395.5, 537, 'PITCH'], [445, 511, 'LEVEL'], [494, 494, 'NOISE|LEVEL']]); r2([[563, 486, 'FREQ'], [612.5, 477, 'RES']]); r2([[672.5, 494, 'ENV'], [722, 511, 'LFO'], [771, 528, 'KYBD']]); r2([[840, 545, 'LEVEL']], 1, 0, ['+5', '0', '-5']); r2([[908.5, 511, 'FREQ']], 1, 0); r2([[978, 494, 'A'], [1027, 477, 'D'], [1076.5, 502, 'S'], [1125.5, 527, 'R']]);
    for (const [s, x, c, m] of [['ON/OFF', 187, 'W'], ['TAP/HOLD', 236.5, 'C', beat(0, 4, 0.25)], ['EDIT', 286, 'A'], ['EDIT', 379.5, 'A'], ['EDIT', 545.5, 'A'], ['PROG', 636.5, 'A'], ['FX', 686, 'A'], ['GLOBAL', 735, 'A'], ['COMPARE', 784.5, 'A'], ['WRITE', 834, 'A'], ['MOD', 1103.5, 'C'], ['EDIT', 1172, 'A']]) { lit(x, 343, c, m); t(s, x, 324); }
    for (const [s, x, c] of [['', 188, 'W'], ['', 237, 'W'], ['SYNC', 297, 'W'], ['EDIT', 371, 'A'], ['2 POLE', 563, 'W'], ['EDIT', 612.5, 'W'], ['INVERT', 672.5, 'W'], ['EDIT', 840, 'A'], ['BOOST', 908.5, 'W'], ['VCA', 1002, 'W'], ['VCF', 1051.5, 'W'], ['MOD', 1101, 'W'], ['CURVES', 1171.5, 'C']]) { lit(x, 596, c); if (s) t(s, x, 577); } osc(188, 575.5); osc(237, 575.5, 1);
    lit(187, 213, 'C'); t('CHORD', 187, 193.5); lit(187, 280.5, 'C'); t('POLY|CHORD', 187, 260.5); const Ys = [203, 220.5, 238, 256, 273.5, 291, 309]; shapes(462, Ys, 0.62); Ys.forEach((y, i) => { p.led(X(446.5), Y(y), DM.amb, [0, 2, 3, 4, 5].includes(i), 1.3, i === 3 ? lfo(8) : steady); p.led(X(478.5), Y(y), DM.amb, [0, 1, 5, 6].includes(i), 1.3, i === 1 ? lfo(16) : steady); });
    lcd(626, 167, 845, 307); for (const [s, x, y, l] of [['BANK/UP', 962, 192, 172], ['–/NO', 901, 250, 229], ['+/YES', 1023, 250, 229], ['BANK/DOWN', 962, 307, 329.5]]) { lit(x, y, 'W'); t(s, x, l); } enc(962, 250); curves(1172, [467, 509, 550]);
    knob(106.5, 420, -60); knob(107, 526, 50); for (const y of [420, 526]) { t('0', 86, y + 37.5, 3.4); t('10', 130, y + 37.5, 3.4); } t('VOLUME', 108, 472); t('PORTAMENTO', 108, 577.5);
  },
};
