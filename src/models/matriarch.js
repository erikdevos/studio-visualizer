// Moog Matriarch, laid out from a product photo taken from above. Positions are in px of that photo (2000 px wide), read from
// enlarged strips: inside a section, `O` is the left edge of its strip and x and y count in enlarged px (2.3267 per photo px).
import * as THREE from 'three';
import { beat, cached, cham, chase, discGeo, extrudeProfile, lathe, lfo, rgb, steady } from './kit.js';
import { plan } from './replicas.js';
import { tools } from './electribes.js';
import { wheel } from './polys.js';
import { hexNut, moogWord } from './moogs.js';

const W = 813, D = 362, F = D / 2, END = 15, IN = W - END * 2, KD = 154, HR = 115, ID = new THREE.Matrix4(), BLACK = '#19191b', INK = '#dcdddb', Z = 2.3267;
const XC = { st: 'extra-condensed', w: 600 }, WIDE = { st: 'expanded', w: 600 };

const solid = ({ solid: s }) => {
  const add = (pts, w, x, c, b = 0) => s.add(extrudeProfile(pts, w, x, b), ID, rgb(c)), bar = (z0, z1, y0, y1, w, x, c, b) => add([[z1, y0], [z1, y1], [z0, y1], [z0, y0]], w, x, c, b);
  for (const x of [-W / 2, W / 2 - END]) add([[F - 3, 2], [F, 30], [F, 54], [F - 146, 64], [F - 150, 77], [F - 162, 82], [-F + 5, 119], [-F, 84], [-F + 5, 2]], END, x, '#151516', 1);
  add([[F - KD, 4], [F - KD, 66], [F - KD - 4, 77.6], [-F + 7, HR], [-F + 3, HR - 0.6], [-F + 3, 4]], IN + 1, -IN / 2 - 0.5, BLACK);
  bar(F - KD - 1, F - 1.5, 4, 29, IN + 1, -IN / 2 - 0.5, BLACK, 0.5); bar(F - KD - 1, F - 14, 28, 45, IN + 1, -IN / 2 - 0.5, '#0b0b0c');
  bar(F - KD - 1, F - 1, 30, 58, 90, -IN / 2, BLACK, 0.8); bar(F - KD - 1, F - 4, 30, 56, 13, IN / 2 - 13, BLACK, 0.6);
  for (const x of [-350, 350]) for (const z of [-145, 145]) s.add(discGeo(9, 4.5), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(x, 0, z), rgb('#0c0c0d'));
};

/** outlined word, fitted into a width in mm */
const outlined = (q, s, x, y, w, size, c, bg) => { const g = q.g; g.save(); g.font = `600 expanded ${size}px ${getFont(g)}`; g.textAlign = 'left'; g.textBaseline = 'middle'; const m = g.measureText(s).width; g.translate(x, y); g.scale(w / m, 1); g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = size * 0.075; g.strokeText(s, 0, 0); g.fillStyle = bg; g.fillText(s, 0, 0); g.restore(); };
/** the family that the panel already uses */
const getFont = (g) => g.font.replace(/^.*?px\s*/, '');
const wide = (q, s, x, y, w, size, c) => { const g = q.g; g.save(); q.txt('', 0, 0); g.font = `700 expanded ${size}px ${getFont(g)}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = c; g.translate(x, y); g.scale(w / g.measureText(s).width, 1); g.fillText(s, 0, 0); g.restore(); };
const logo = (q, x, y, H, c, bg) => { moogWord(q.g, x, y, H, c, bg, 9); moogWord(q.g, x, y, H, bg, bg, 4.6, true); };

/** controls shared by the panel and the block left of the keys */
const kit = (p, P, k, C) => {
  const T = tools(p, P, k, { ink: INK, ...XC }), { X, Y, at, g } = T, S = { O: 0, top: 540, ink: INK, bg: C.bg }, x = (v) => S.O + v / Z, y = (v) => S.top + v / Z;
  const t = (s, a, b, size = 3.5, o) => T.t(s, x(a), y(b), size, { c: S.ink, ...o }), tag = (s, a, b, size, f = S.ink, c = S.bg) => T.tag(s, x(a), y(b), size, f, c);
  const line = (pts, lw = 0.4) => { g.strokeStyle = S.ink; g.lineWidth = lw; g.lineJoin = 'miter'; g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](...at(x(a), y(b)))); g.stroke(); };
  const rays = (a, b, n, r0, r1, lw, skip) => { const [u, v] = at(x(a), y(b)); g.strokeStyle = S.ink; g.lineWidth = lw; for (let i = 0; i <= n; i++) { if (skip && i % skip === 0) continue; const q = ((i / n - 0.5) * 300 * Math.PI) / 180; g.beginPath(); g.moveTo(u + Math.sin(q) * r0, v - Math.cos(q) * r0); g.lineTo(u + Math.sin(q) * r1, v - Math.cos(q) * r1); g.stroke(); } };
  /** bi: scale with a minus and a plus side. f: colour of the tag behind the name */
  const knob = (a, b, name, turn, { bi, f, dy = 76, d = 19, h = 19 } = {}) => {
    rays(a, b, 10, 10, 12.2, 0.32); if (bi) { const [u, v] = at(x(a), y(b)); g.strokeStyle = g.fillStyle = S.ink; g.lineWidth = 0.3; for (const s of [-1, 1]) { const q = (e) => -Math.PI / 2 + s * e; g.beginPath(); g.arc(u, v, 14.2, q(0.16), q(1.02), s < 0); g.stroke(); const e = q(1.06), c = Math.cos(e), n = Math.sin(e), [cx, cy] = [u + c * 14.2, v + n * 14.2]; g.beginPath(); g.moveTo(cx - n * s * 0.8, cy + c * s * 0.8); g.lineTo(cx + c * 0.6 + n * s * 0.6, cy + n * 0.6 - c * s * 0.6); g.lineTo(cx - c * 0.6 + n * s * 0.6, cy - n * 0.6 - c * s * 0.6); g.fill(); t(s < 0 ? '–' : '+', a + s * 80, b - 33, 2.6); } t('0', a, b - 79, 2.8); }
    p.k(X(x(a)), Y(y(b)), { d, h, c: '#111113', shape: 'mother', ticks: 0, turn }); if (name) f ? tag(name, a, b + dy, 3.4, f, '#17181a') : t(name, a, b + dy);
  };
  const sel = (a, b, name, turn) => { p.k(X(x(a)), Y(y(b)), { d: 19, h: 17, c: '#111113', shape: 'sel', ticks: 0, turn }); const [u, v] = at(x(a), y(b)); p.metal.add(discGeo(3.9, 0.5), p.at(u, v).multiply(p.lift(17)), rgb('#d9dcde')); t(name, a, b + 76); };
  const nut = (a, b, r = 4.1) => { const [u, v] = at(x(a), y(b)); p.shade(u, v, r * 1.4); hexNut(p, p.at(u, v), r); };
  /** patch sockets: [x, y, name]; * = output. full: name in the patch list, where the panel prints a short one */
  const jacks = (list, grp = '') => list.forEach(([a, b, s, dy = 41]) => { const out = s.endsWith('*'), n = s.replace('*', ''); nut(a, b); p.j(X(x(a)), Y(y(b)), '', { r: 2.9, c: '#c6c2b8' }).nm(grp + n); if (n) out ? tag(n, a + 2, b + dy, 2.5) : t(n, a + 2, b + dy, 2.5); });
  const lever = (a, b, dx) => { nut(a, b, 3.5); const [u, v] = at(x(a), y(b)); p.solid.add(cached('whitelever', () => lathe([[1, 0], [1.1, 3.5], [1.9, 4], [1.7, 13], [1.2, 13.8], [0, 14]], 14)), p.at(u, v).multiply(new THREE.Matrix4().makeRotationY(0.42 * dx)), rgb('#e9e9e6')); };
  const light = (a, b, c, m, on = true) => p.led(X(x(a)), Y(y(b)), c, on, 1.5, m);
  /** square translucent button; lit: how bright it glows */
  const key = (a, b, c, lit = 0, m) => { const u = x(a), v = y(b), w = 17; p.cap(X(u), Y(v), w, w, '', { c, t: 3.2, edge: '#070708' }); const [e, f] = at(u, v); p.solid.add(cached('keydome', () => lathe([[6.3, 0], [5.4, 0.45], [3, 0.8], [0, 0.9]], 28)), p.at(e, f).multiply(p.lift(3.2)), rgb(c, 1.08)); if (lit) T.lamps(u, v, w, w, 3.2, c, m ? m(0, lit) : steady(0, lit)); };
  return { T, S, x, y, t, tag, line, rays, knob, sel, nut, jacks, lever, light, key };
};

const draw = (C) => (p) => {
  const P = plan(p, 54, 571, 1893, 482, { bg: BLACK, ink: INK }), k = IN / 1893, K = kit(p, P, k, C), { T, S, x, y, t, tag, line, knob, sel, jacks, lever, light, key } = K, { X, Y, at, g, box } = T;
  const SEC = [[57, 207, 'arp'], [214.5, 386], [394, 480], [487, 830.5, 'osc'], [838, 1002], [1009, 1242.7, 'vcf'], [1250, 1336], [1343, 1678], [1685, 1849, 'dly'], [1856.5, 1943]];
  for (const [a, b, c] of SEC) box(a, 588.6, b, 995, { f: C[c] || C.bg, s: C.frame, lw: 0.75, r: 0.9 });
  const go = (O, c) => { S.O = O; S.bg = C[c] || C.bg; S.ink = C[c] ? C.ink : INK; }, title = (s, a, b = 143) => t(s, a, b, 4.5), [R1, R2, R3] = C.keys;
  // arpeggiator and sequencer
  go(0, 'arp'); title('ARP/SEQ', 308); jacks([[186, 192, 'RATE / DIV IN'], [424, 192, 'CV OUT*'], [263, 285, 'VEL OUT*'], [353, 285, 'GATE OUT*']], 'ARP '); knob(310, 432, 'RATE / DIV', -20); light(312, 531, '#ff6a3c', beat(0, 1, 0.2));
  for (const [b, s, xs, n] of [[565, 'MODE', [162, 212, 264], ['ARP', 'SEQ', 'REC']], [683, 'DIRECTION', [161, 214, 266], ['ORD', 'FW/BW', 'RND']], [800, 'OCT / BANK', [183, 214, 244], ['1', '2', '3']]]) { lever(212, b, -1); xs.forEach((a, i) => t(n[i], a, b + 35, 2.6)); t(s, 213, b + 57); }
  sel(413, 683, 'SEQUENCE', -52); [[359, 628], [392, 608], [431, 608], [467, 628]].forEach(([a, b], i) => t(String(i + 1), a, b, 2.8)); [['REST', 217, R1], ['TIE', 318, R2], ['RATCHET', 418, R3]].forEach(([s, a, c]) => { key(a, 961, c); t(s, a, 1036); });
  // modulation
  go(0); title('MODULATION', 699); jacks([[626, 192, 'RATE IN'], [771, 192, 'NOISE OUT*'], [555, 287, 'SYNC IN'], [701, 287, 'S / H OUT*'], [846, 287, 'WAVE OUT*']], 'MOD '); knob(700, 432, 'RATE', 20); light(700, 531, '#ff2d2a', lfo(8)); sel(606, 683, 'WAVEFORM', -75); knob(802, 683, 'PITCH AMT', -130, { f: C.blue });
  { const w = (pts, a, b) => line(pts.map(([e, f]) => [a + e, b + f])); const wave = (a, b, n) => { const pts = []; for (let i = 0; i <= 24; i++) pts.push([a - 9 + (i * 18) / 24, b - Math.sin((i / 24) * Math.PI * n) * 8]); line(pts); }; wave(528, 660, 2); w([[-9, 9], [-9, -9], [9, 9]], 549, 625); w([[-9, 8], [9, -8], [9, 8]], 579, 604); w([[-10, 9], [-10, -9], [0, -9], [0, 9], [10, 9], [10, -9]], 626, 604); w([[-10, 9], [-10, 0], [-4, 0], [-4, -9], [4, -9], [4, 2], [10, 2], [10, 9]], 658, 624); wave(681, 660, 4); }
  line([[705, 772], [705, 759], [742, 759]], 0.35); lever(704, 798, -1); ['1 & 3', 'ALL', '2 & 4'].forEach((s, i) => t(s, 654 + i * 49.5, 834, 2.6)); t('PITCH MOD ASSIGN', 704, 857); knob(606, 961, 'CUTOFF AMT', -140, { dy: 75, f: C.green }); knob(804, 961, C.blue ? 'PULSE WIDTH AMT' : '', 40, { dy: 75, f: C.blue }); if (!C.blue) { t('PULSE WIDTH AMT', 804, 1036); box(x(725), y(1024), x(884), y(1047), { s: INK, lw: 0.3 }); }
  // the two columns with a multiple and attenuators
  const mult = (a, b, c, d, n) => { line([[a, c], [b, c], [b, d], [a, d], [a, c]]); jacks([[a, c, ''], [b, c, ''], [a, d, ''], [b, d, '']], n); }, M = (c, n, z) => { title('UTILITIES', c, 143 - z); mult(c - 45, c + 46, 192, 285 - z, `${n} MULT`); t('MULT', c, 324 - z * 1.5); knob(c, 432 - z * 2, 'ATTENUATOR', n === 'A' ? 120 : -125, { bi: 1 }); jacks([[c - 45, 551, 'INPUT'], [c + 46, 551, 'OUTPUT*'], [c + 1, 633, 'CV IN']], `${n} ATT `); };
  go(400); M(87, 'A', 0); knob(89, 798, 'ATTENUATOR', -30, { bi: 1 }); jacks([[44, 918, 'INPUT'], [136, 918, 'OUTPUT*'], [90, 1000, 'CV IN']], 'B ATT ');
  go(1200); M(215, 'C', 1.5); knob(213, 796, 'LFO RATE', -75, { dy: 74 }); light(214, 894, '#ff5a3c', lfo(5)); jacks([[168, 915, 'RATE IN'], [260, 915, 'TRI OUT*'], [213, 998, 'SQUARE OUT*', 38]], 'LFO ');
  // oscillators
  go(400, 'osc'); title('OSCILLATORS', 602); for (const a of [405, 604, 803]) { line([[a, 159], [a, 576]]); line([[a, 816], [a, 1040]]); }
  [304, 503, 702, 901].forEach((c, i) => {
    t(String(i + 1), c, 170, 4); jacks([[c - 46, 192, 'PITCH IN'], [c + 44, 192, 'WAVE OUT*'], [c - 45, 285, 'PWM IN'], [c + 44, 285, 'LIN FM IN']], `OSC ${i + 1} `); sel(c, 430, 'OCTAVE', [-18, 18, -18, -50][i]); ["16'", "8'", "4'", "2'"].forEach((s, j) => t(s, c + [-56, -22, 20, 53][j], [380, 359, 359, 379][j], 2.7));
    if (i) { knob(c + 1, 683, 'FREQUENCY', [0, -8, 12, 3][i], { bi: 1 }); light(c + 2, 798, '#ff3a2c', steady, i === 3 || !C.osc); t(String(i), c - 68, 798, 2.6); line([[c - 60, 798], [c - 26, 798]], 0.35); line([[c - 53, 794], [c - 60, 798], [c - 53, 802]], 0.35); } else { key(c + 2, 679, C.red, 0.35); t('SYNC', c + 2, 757); t('ENABLE', c + 2, 779); }
    sel(c + 3, 961, 'WAVEFORM', [-15, 18, -15, -48][i]); line([[c - 66, 912], [c - 57, 894], [c - 48, 912]]); line([[c - 32, 894], [c - 32, 876], [c - 14, 894]].map(([a, b]) => [a, b]));
    for (const [a, b, n] of [[c + 22, 884, 9], [c + 59, 903, 9]]) { box(x(a - 15), y(b - 15), x(a + 15), y(b + 15), { s: S.ink, lw: 0.3, r: 0.4 }); line(a < c + 40 ? [[a - n, b + 9], [a - n, b - 9], [a, b - 9], [a, b + 9], [a + n, b + 9], [a + n, b - 9]] : [[a - n, b - 9], [a - 5, b - 9], [a - 5, b + 9], [a + 5, b + 9], [a + 5, b - 9], [a + n, b - 9]]); }
  });
  // mixer
  go(800); title('MIXER', 278); jacks([[143, 238, 'NOISE IN'], [234, 192, 'OSC 1 IN'], [324, 192, 'OSC 2 IN'], [234, 285, 'OSC 3 IN'], [324, 285, 'OSC 4 IN'], [415, 238, 'OUTPUT*']], 'MIX '); knob(279, 430, 'NOISE', -150); [[180, 680, -30], [378, 680, -90], [180, 959, -28], [378, 959, 30]].forEach(([a, b, q], i) => knob(a, b, `OSCILLATOR ${i + 1}`, q, { f: C.blue }));
  // filters
  go(800, 'vcf'); title('FILTERS', 758); jacks([[543, 192, 'VCF 1 IN'], [687, 192, 'VCF 2 IN'], [831, 192, 'VCF 1 OUT*'], [976, 192, 'VCF 2 OUT*'], [614, 283, 'CUTOFF 1 IN'], [759, 283, 'CUTOFF 2 IN'], [904, 283, 'ENV AMT IN']]);
  K.rays(758, 450, 50, 14.9, 16.2, 0.28, 5); K.rays(758, 450, 10, 14.9, 17.3, 0.5); p.k(X(x(758)), Y(y(450)), { d: 27, h: 23, c: '#111113', shape: 'mother', ticks: 0, turn: -15 }); t('CUTOFF', 758, 562); [['200Hz', 650, 383], ['2kHz', 860, 383], ['20Hz', 684, 544], ['20kHz', 834, 544]].forEach(([s, a, b]) => t(s, a, b, 2.7));
  knob(578, 561, 'RESONANCE 1', -145); knob(938, 561, 'RESONANCE 2', -90); lever(758, 680, 0); [['SERIES', 'HP / LP', 696], ['STEREO', 'LP / LP', 758], ['PARALLEL', 'HP / LP', 824]].forEach(([s, q, a]) => { t(s, a, 716, 2.5); t(q, a, 731, 2.2); }); t('FILTER MODE', 758, 757); knob(577, 797, 'SPACING', -35, { bi: 1 }); knob(938, 797, 'ENVELOPE AMT', 60, { bi: 1 }); knob(757, 957, 'KB TRACKING', 135);
  // envelopes
  go(1200); title('ENVELOPE GENERATORS', 721, 141); line([[720, 157], [720, 1040]]);
  [['FILTER', 0, 733], ['AMPLITUDE', 388, 662]].forEach(([s, d, v], i) => {
    t(s, 522 + d, 168, 4.3); jacks([[424 + d, 193, 'TRIGGER IN'], [622 + d, 193, 'ENV OUT*'], [522 + d, 284, 'ENV END OUT*']], `${s} `); knob(422 + d, 428, 'ATTACK', [-140, -150][i]); knob(422 + d, 692, 'DECAY', [-105, -100][i]); knob(421 + d, 957, 'RELEASE', [-60, -70][i]);
    const c = 619 + d; for (let j = 0; j < 8; j++) { const b = 486 + j * 49.3; line([[c - 72, b], [c + 72, b]], 0.5); if (j < 7) for (let q = 1; q < 5; q++) line([[c - 59, b + q * 9.9], [c + 59, b + q * 9.9]], 0.28); } box(x(c - 9), y(460), x(c + 9), y(856), { f: '#050506' }); t('SUSTAIN', c - 1, 907);
    const [a, b] = at(x(c), y(v)); p.shade(a, b, 12); p.solid.add(cham(20, 11.5, 15, 1.6), p.at(a, b), rgb('#111113')); p.solid.add(cham(20.2, 1, 0.4, 0.1), p.at(a, b).multiply(p.lift(14.9)), rgb('#eceded'));
  });
  // delay
  go(1550, 'dly'); title('STEREO DELAY', 513, 139); jacks([[369, 235, 'FB CV IN'], [459, 191, C.dly ? 'INPUT 1' : 'DELAY 1 IN'], [550, 191, C.dly ? 'INPUT 2' : 'DELAY 2 IN'], [459, 282, 'TIME 1 IN'], [549, 282, 'TIME 2 IN'], [640, 235, 'MIX IN']], 'DLY '); knob(502, 427, 'TIME', 45); light(500, 527, C.dly ? '#ffe14a' : '#ff8a2c', beat(0, 2, 0.2)); knob(402, 609, 'SPACING', 40, { bi: 1 }); knob(600, 609, 'FEEDBACK', -80); knob(499, 792, 'MIX', -85);
  key(449, 956, R3); key(549, 956, C.dly ? '#d9ecf6' : '#f0472c', 0.6); t('SYNC / TAP', 445, 1031); t('PING PONG', 554, 1031);
  // output
  go(1550); title('OUTPUT', 813, 139); jacks([[767, 191, 'VCA 1 IN'], [858, 191, 'VCA 2 IN'], [767, 281, 'VCA 1 CV IN'], [858, 281, 'VCA 2 CV IN']]); knob(811, 427, 'MAIN VOLUME', 125); lever(806, 608, 0); [['AMP ENV', 750], ['SPLIT', 807], ['DRONE', 864]].forEach(([s, a]) => t(s, a, 647, 2.5)); t('VCA MODE', 806, 667);
  box(x(722), y(722), x(889), y(874), { f: C.para, r: 0.5 }); S.ink = '#17181a'; t('PARAPHONY', 806, 746, 4); lever(805, 793, 0); ['1', '2', '4'].forEach((s, i) => t(s, 765 + i * 39, 829, 2.6)); t('VOICE MODE', 805, 852); S.ink = INK; key(804, 956, C.red, 0.4); t('MULTI TRIG', 803, 1031);
  // strip with the names
  box(61.5, 1003, 1940, 1048, { f: C.strip, s: C.strip === C.bg ? C.frame : undefined, lw: 0.75, r: 0.9 }); const ink = C.strip === C.bg ? INK : C.ink, a = at(69, 1028); p.txt('', 0, 0); outlined(p, 'MATRIARCH', a[0], a[1], 104, 17, ink, C.strip); wide(p, 'SEMI-MODULAR', ...at(326, 1023), 51, 5.2, ink); wide(p, 'ANALOG SYNTHESIZER', ...at(326, 1037), 78, 5.2, ink); logo(p, ...at(1830, 1012), 9.6, ink, C.strip);
};

const side = (C) => (q) => {
  const P = plan(q, 53, 1062, 220, 372, { bg: BLACK, ink: INK }), K = kit(q, P, 90 / 220, C), { T, S, t, tag, knob, key } = K, { X, Y } = T, [R1, R2, R3] = C.keys; S.top = 1000;
  knob(226, 303, 'GLIDE', -130, { dy: 81, f: C.blue }); [[357, C.blue ? R2 : R1, 'PLAY', '[ ◂ KB ]', 0.7], [458, C.blue ? R1 : R2, 'HOLD', '[ SHIFT ]', 0.3], [560, R3, 'TAP', '[ KB ▸ ]', 0]].forEach(([a, c, s, u, lit]) => { key(a, 303, c, lit); C.blue ? tag(s, a - 3, 384, 3.3, C.arp, '#17181a') : t(s, a - 3, 384, 3.5); t(u, a + 2, 232, 2.3); });
  for (const [a, s] of [[281, 'PITCH'], [480, 'MOD']]) { wheel(q, X(S.O + a / Z), Y(1000 + 620 / Z), 9, 61, 13, '#dcdcda'); C.blue && a < 300 ? tag(s, a - 5, 814, 3.4, C.blue, '#17181a') : t(s, a - 4, 814, 3.5); }
};

const back = (C) => (q) => { // seen from behind, in px of the photo of the back
  const u = (a) => ((a - 53) * 100) / 1895, v = (b) => ((b - 934) * 100) / 278, mm = (a, b) => [q.X(u(a)), q.Y(v(b))], J = 1015, o = { c: INK, ...XC };
  const frame = (a, b, f) => q.box(u(a), v(970), u(b), v(1056.5), { f, s: C.frame, lw: 0.6, r: 0.9 }), t = (s, a, b, size = 2.3, c = INK) => s.split('|').forEach((w, i, A) => q.txt(w, u(a), v(b + (i - (A.length - 1) / 2) * size * 2.6), size, { ...o, c }));
  const tag = (s, a, c = INK, bg = BLACK) => { const L = s.split('|'); q.g.font = `600 extra-condensed 2.3px ${getFont(q.g)}`; t(s, a, 1043); const w = Math.max(...L.map((z) => q.g.measureText(z).width)) / 2 + 0.7, h = L.length * 1.35, [e, f] = mm(a, 1043); q.g.fillStyle = c; q.g.fillRect(e - w, f - h - 0.1, w * 2, h * 2); t(s, a, 1043, 2.3, bg); };
  const big = (a) => q.dot(u(a), v(J), 7.6, '#070708').ring(u(a), v(J), 6, '#2e2f31', 1.4).dot(u(a), v(J), 3.3, '#000'), mini = (a) => { const [e, f] = mm(a, J), g = q.g; g.fillStyle = '#c6c2b8'; g.beginPath(); for (let i = 0; i < 6; i++) g[i ? 'lineTo' : 'moveTo'](e + Math.cos(i * 1.0472) * 4.2, f + Math.sin(i * 1.0472) * 4.2); g.fill(); q.dot(u(a), v(J), 3, '#8f8c84').dot(u(a), v(J), 1.9, '#050506'); }, kn = (a) => q.dot(u(a), v(J), 4.4, '#0a0a0b').ring(u(a), v(J), 4, '#333437', 0.5);
  q.box(0.3, v(950), 99.7, v(962), { f: '#b4b4b0' }); for (const a of [1216, 1302, 1388, 1474, 1705]) q.dot(u(a), v(956), 2.3, '#0a0a0b');
  kn(120.8); t('FINE|TUNE', 120.8, 1043); frame(142, 550.6); t('AUDIO', 346.5, 980, 3.6); for (const a of [180, 243, 361.5, 424]) big(a); kn(300); tag('MAIN OUT|LEFT (MONO)', 180); tag('MAIN OUT|RIGHT', 243); t('HEADPHONE|VOLUME', 300, 1043); tag('HEADPHONE|OUT', 361.5); t('INSTRUMENT|IN', 424, 1043); [['EURO|OUT (L)', 491], ['EURO|OUT (R)', 522]].forEach(([s, a]) => { mini(a); tag(s, a); });
  frame(558.5, 711, C.dly); const di = C.dly ? C.ink : INK, db = C.dly || BLACK; t('STEREO DELAY', 634, 980, 3.6, di); [['DELAY|OUT (L)', 585, 1], ['DELAY|OUT (R)', 616, 1], ['SYNC|IN', 647], ['FB 2 CV|IN', 679]].forEach(([s, a, z]) => { mini(a); z ? tag(s, a, di, db) : t(s, a, 1043, 2.3, di); });
  frame(718, 1066); t('KEYBOARD', 892.5, 980, 3.6); big(752); big(814.5); t('SUS PEDAL|IN', 752, 1043); t('EXP PEDAL|IN', 814.5, 1043); ['EXP CV|OUT', 'MOD WHL|OUT', 'KB CV|OUT', 'KB VEL|OUT', 'KB AT|OUT', 'KB GATE|OUT'].forEach((s, i) => { mini(882.5 + i * 31.3); tag(s, 882.5 + i * 31.3); });
  frame(1074.5, 1222, C.arp); const ai = C.arp ? C.ink : INK, ab = C.arp || BLACK; t('ARP/SEQ', 1148, 980, 3.6, ai); ['CLOCK|IN', 'ON / OFF|IN', 'RESET|IN', 'CLOCK|OUT'].forEach((s, i) => { const a = 1102 + i * 31.2; mini(a); i === 3 ? tag(s, a, ai, ab) : t(s, a, 1043, 2.3, ai); });
  frame(1230.6, 1532); t('MIDI', 1449, 980, 3.6); [['IN', 1273.6], ['THRU', 1336.7], ['OUT', 1399.7]].forEach(([s, a]) => { q.din(u(a), v(1003), 7.4).ring(u(a), v(1003), 7.2, '#a4a8aa', 0.8); t(s, a, 1039, 2.4); }); q.dot(u(1448), v(1002), 1.8, '#85888a'); q.box(u(1480), v(1001), u(1507), v(1027), { f: '#050506', s: '#c9ccce', lw: 0.9, r: 0.5 }).box(u(1487), v(1008), u(1500), v(1020), { f: '#d9d9d4', r: 0.3 }); t('USB', 1493.5, 1039, 2.4);
  { const e = mm(1544, 1036); outlined(q, 'MATRIARCH', e[0], e[1], 86, 14.5, INK, BLACK); } wide(q, 'MOOG MUSIC IS AN', ...mm(1757, 1035), 46, 3.3, INK); wide(q, 'EMPLOYEE-OWNED COMPANY', ...mm(1757, 1045), 72, 3.3, INK);
  logo(q, ...mm(847, 1098), 28.3, INK, BLACK);
  q.box(u(130), v(1167), u(137), v(1182), { f: '#020202', s: '#2c2c2e', lw: 0.3, r: 1 }); t('12V DC', 1794, 1142, 2.3); q.dot(u(1794), v(1176), 5.2, '#b9b5ab').dot(u(1794), v(1176), 3.6, '#08080a').dot(u(1794), v(1176), 1, '#c9ccce'); t('POWER', 1859.6, 1142, 2.3); q.box(u(1843), v(1151), u(1876), v(1194), { f: '#0a0a0b', s: '#2e2f31', lw: 0.4, r: 0.8 }).box(u(1849), v(1157), u(1870), v(1188), { f: '#1b1c1f', r: 0.5 }); t('I', 1859.6, 1164, 3); t('O', 1859.6, 1181, 3);
};

const opt = (C) => ({ body: BLACK, solid, ppm: 6.5, keys: 49, kd: KD, lip: 4, margin: [110.5, 28], keyColors: ['#f3f3f0', '#131314'], trim: 0, deck: [HR, 7, 77.6, 204, IN], faces: [{ deck: [58.3, 208, 58.3, 360.4, 90, -IN / 2 + 45], draw: side(C) }], backs: [{ at: [HR - 0.6, -F + 3, 4, -F + 3], w: IN, draw: back(C) }] });
const STD = { bg: '#161617', ink: '#17181a', frame: '#d9dad8', arp: '#d2d23a', osc: '#7fadc9', vcf: '#70b83b', dly: '#a479cf', blue: '#7fadc9', green: '#70b83b', strip: '#7fadc9', para: '#7fadc9', red: '#e23b30', keys: ['#8ecbe6', '#8fdb6a', '#f0e04c'] };
const DARK = { bg: '#1d1d1f', ink: INK, frame: '#c9cac8', strip: '#1d1d1f', para: '#c4c5c4', red: '#e8382c', keys: ['#e8382c', '#e8382c', '#e8382c'] };
const ver = (C, sw) => ({ body: BLACK, sw, a: C, opt: opt(C) });

export const MATRIARCH = { 'moog-matriarch': { size: [W, D, 45, HR], tall: 140, verified: true, make: draw, draw: draw(STD), opt: opt(STD), colors: { Standard: ver(STD, ['#8dbbd6', '#b488dd']), Dark: ver(DARK, ['#1d1d1f', '#e8382c']) } } };
