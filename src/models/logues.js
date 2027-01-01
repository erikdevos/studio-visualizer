// Korg monologue and minilogue series, laid out from straight-on product photos. x and y are positions in those photos.
import { R, beat, chase, lfo, steady } from './kit.js';
import { plan } from './replicas.js';

export const LOGUES = {};
const WOOD = '#8a4a26', ROSE = '#7c3a25', NO = { w: 600 };

/** shared parts; k = mm per unit of the photo */
const kitOf = (p, P, k, { ink, key = '#1a1b1d', lit, knob = '#24262a' }) => {
  const { X, Y, t, ln, wave } = P, SL = 0.45 / k;
  const txt = (s, x, y, size = 2.5, o = NO) => s.split('|').forEach((q, i) => t(q, x, y + (i * size * 1.05) / k, size, o));
  return {
    txt, lab: (s, x, y, size = 2.3) => txt(s, x, y, size, { w: 600, a: 'left' }),
    kn: (list, y, dy, d = 13.2) => list.forEach(([x, s]) => { p.k(X(x), Y(y), { d, h: d > 18 ? 17 : 15, c: knob, shape: 'tap', ticks: 0, ink: '#9a9fa4' }); if (s) txt(s, x, y + dy); }),
    lv: (x, y, dy, s, dyl) => { p.lever(X(x), Y(y), 7.4, 18.6, 0, dy); if (s) txt(s, x, y + dyl); },
    lh: (x, y, dx) => p.lever(X(x), Y(y), 18.6, 7.4, dx, 0),
    v: (x, a, b) => ln([[x, a], [x, b]], 0.4), head: (s, x, y) => t(s, x, y, 3.5, { w: 620 }),
    leds: (pts, on, m) => pts.forEach(([x, y], i) => p.led(X(x), Y(y), lit, on === i || on === true, 0.95, m || steady)),
    btn: (xs, y, w, h, labs, dy, on = -1, m) => { xs.forEach((x, i) => p.cap(X(x), Y(y), w, h, '', { c: key, edge: '#040405', t: 2, lc: lit, m: i === on ? m || steady : undefined, rest: i === on ? 1 : 0 })); labs.split('/').forEach((s, i) => txt(s, xs[i], y + dy)); },
    over: (s, a, b, y) => { const m = (a + b) / 2, h = (s.length * 1.1) / k; txt(s, m, y); ln([[a, y], [m - h, y]]); ln([[m + h, y], [b, y]]); },
    shapes: (list, x, y, step, q = 1) => list.forEach((s, i) => wave(s, x, y + i * step, (q * 0.27) / k, 0.4)),
    screws: (pts, c = '#77797c') => p.screws(c, pts.map(([x, y]) => [X(x), Y(y)])),
    // steps: translucent keys, all of them softly lit, the running one bright
    steps: (xs, y, w, h, c, base) => xs.forEach((x, i) => p.cap(X(x), Y(y), w, h, '', { c, edge: '#060607', t: 2.6, lc: lit, m: (_, r) => chase(xs.length, { base })(i, r), rest: base + 0.2 })), SL,
  };
};
const slider = (p, P, [x0, y0], [x1, y1], [x, y]) => { P.ln([[x0, y0], [x1, y1]], 4.4, '#060607'); p.k(P.X(x), P.Y(y), { d: 9.5, h: 14, c: '#191a1c', shape: 'pin', ticks: 0, line: 0 }); };
const usb = (P, x, y, k) => { const { X, Y, ln } = P, u = 1 / k; ln([[x - 2.6 * u, y], [x + 2.6 * u, y]], 0.3); ln([[x - 1.2 * u, y], [x, y - 1 * u], [x + 1.4 * u, y - 1 * u]], 0.25); ln([[x - 0.6 * u, y], [x + 0.6 * u, y + 1 * u], [x + 1.6 * u, y + 1 * u]], 0.25); };

/** back of the case: black strip with the sockets in the wood; list of [kind, % of the width], seen from behind */
const woodBack = (name, list) => (q) => {
  q.box(16, 40, 82, 82, { f: '#101113', r: 1.5 }).txt(name, 48, 21, q.l * 0.27, { w: 900, st: 'normal', c: '#17130f' });
  for (const [s, u] of list) if (s === 'din') q.din(u, 61, 6); else if (s === 'big') q.dot(u, 61, 4.3, '#050506').ring(u, 61, 4.3 * 0.78, '#a9adb0', 4.3 * 0.22); else if (s === 'usb') q.box(u - 1.3, 53, u + 1.3, 69, { f: '#050506', s: '#c9ccce', lw: 0.8, r: 0.5 }); else if (s === 'dc') q.box(u - 1, 55, u + 1, 67, { f: '#050506', s: '#3a3b3d', lw: 0.6, r: 0.6 }); else if (s === 'sw') q.box(u - 1.5, 56, u + 1.5, 66, { f: '#1f2022', s: '#000', lw: 0.4, r: 0.5 }); else q.dot(u, 63, 2.7, '#050506').ring(u, 63, 2.7 * 0.78, '#a9adb0', 2.7 * 0.22);
};

// ---------------------------------------------------------------- monologue
const mono = ({ bg = '#2a2b2e', ink = '#e8e8e6', screw } = {}) => (p) => {
  const P = plan(p, 18, 10, 722, 340, { bg, ink }), k = 350 / 722, { X, Y, t, ln } = P, K = kitOf(p, P, k, { ink, lit: '#ff2436' }), { txt, lab } = K;
  p.ring(X(128), Y(37), 1.1, ink, 0.3); txt('OUTPUT', 166, 38, 2); txt('AUDIO IN', 204, 38, 2); txt('IN – SYNC – OUT', 280, 38, 2); txt('IN —— MIDI —— OUT', 365, 38, 2); usb(P, 484, 37, k); p.ring(X(572), Y(37), 0.9, ink, 0.3); txt('DC 9V', 610, 38, 2);
  K.screws([[34, 52], [258, 52], [497, 52], [722, 51], [259, 233], [496, 233], [38, 268], [720, 268], [258, 318], [496, 318]], screw);
  for (const x of [109.7, 169.7, 288.4, 348, 407.5, 657]) K.v(x, 60, 171);
  [['VCO 1', 139, 59], ['VCO 2', 235, 59], ['MIXER', 317, 59], ['FILTER', 377, 59], ['EG', 527, 59], ['LFO', 527, 119], ['SEQ', 677, 59]].forEach((q) => K.head(...q));
  K.kn([[76.6, 'MASTER'], [257, 'PITCH'], [317, 'VCO 1'], [377, 'CUTOFF'], [467.5, 'ATTACK'], [527, 'DECAY'], [588.4, 'INT'], [678.5, 'TEMPO']], 84, 24); K.kn([[76.6, 'DRIVE'], [135.3, 'SHAPE'], [257, 'SHAPE'], [317, 'VCO 2'], [377, 'RESONANCE'], [527, 'RATE'], [588.4, 'INT']], 144.7, 23); K.kn([[631, 'PROGRAM/VALUE']], 203, 21, 14.4);
  K.lv(138.8, 84, 0, 'WAVE', 24); K.shapes(['ramp', 'tri', 'sq'], 154, 71, 12); K.lv(186, 84, 0, 'OCTAVE', 24); K.leds([66.6, 78, 89.7, 101].map((y) => [211, y]), 3);
  K.lv(186.6, 143, 0, 'WAVE', 24); K.shapes(['ramp', 'tri', 'rnd'], 201, 131, 12, 0.9); K.lv(215.6, 143, 0); lab('SYNC', 226, 131); lab('RING', 226, 155.5);
  K.lv(423.8, 84, 0, 'TYPE', 24); K.shapes(['tri', 'hp', 'pul'], 440, 72, 11.6); K.lv(423.8, 143, 0, 'WAVE', 24); K.shapes(['ramp', 'tri', 'sq'], 440, 131, 12); K.lv(466.6, 143, 0, 'MODE', 24); lab('FAST', 478, 131); lab('SLOW', 478, 143); lab('1-SHOT', 478, 155.5);
  K.lv(629.7, 84, 0, 'TARGET', 24); lab('PITCH', 639, 71, 2); lab('PITCH 2', 639, 83.5, 2); lab('CUTOFF', 639, 96, 2); K.lv(629.7, 143, 1, 'TARGET', 24); lab('PITCH', 639, 131, 2); lab('SHAPE', 639, 143, 2); lab('CUTOFF', 639, 155.5, 2);
  p.cap(X(676), Y(143), 12, 12, '', { c: '#b81a22', edge: '#050506', t: 2.6, lc: '#ff2436', m: beat(0, 4, 0.55), rest: 0.8 }); txt('KEY TRG|/HOLD', 676, 167);
  K.leds([57, 69, 80.6, 92, 103].map((x) => [x, 187.5]), 0); K.lh(80.6, 210, -0.6); txt('OCTAVE', 80.6, 224);
  K.lv(215.6, 202.5, 0); lab('NOTE', 226, 190); lab('SLIDE', 226, 202.5); lab('MOTION', 226, 214.5); ln([[206, 202], [204, 202], [204, 268], [214, 268]], 0.45);
  K.over('EDIT', 275, 361, 188.4); K.btn([287.5, 318, 348], 202.5, 13, 7, 'EDIT|MODE/WRITE/EXIT', 14.5); K.over('SEQUENCER', 394, 510, 188.4); K.btn([407, 437, 467, 496], 202.5, 13, 7, 'PLAY/REC/REST/SHIFT', 14.5, 0);
  p.scr(X(529), Y(188.5), X(582), Y(215), { t: ['monologue', '120.0 BPM'], c: '#f2f6fa', bg: '#20242a', size: 3.4, back: 0.3 });
  for (const x of [216, 336, 455, 573]) ln([[x, 247], [x + 115, 247]], 0.45); K.steps(R(228.8, 674.3, 16), 268, 12.2, 13, '#a3131b', 0.32);
  slider(p, P, [79, 253], [155, 279], [116, 267]); p.txt('KORG', X(84.6), Y(321), 8.6, { w: 900, st: 'normal' }).txt('monologue', X(173), Y(316), 7.8, { w: 720, st: 'normal' }); t('MONOPHONIC ANALOGUE SYNTHESIZER', 184, 329, 2.55, { w: 500 });
};
const mc = (body, a = {}) => ({ body, sw: [body, a.led || '#d3202a'], a: { bg: body, ...a } });
LOGUES['korg-monologue'] = {
  size: [350, 276, 22, 57], verified: true, tall: 76, make: mono,
  opt: { keys: 25, start: 4, kd: 113, lip: 2, margin: [21, 21], keyColors: ['#f4f4f1', '#17181a'], back: [WOOD, 9], ppm: 7, rear: woodBack('KORG', [['dc', 20], ['sw', 26], ['usb', 32], ['din', 42], ['din', 49], ['j', 57], ['j', 61], ['big', 68], ['big', 73], ['big', 78]]) },
  colors: { Black: mc('#2a2b2e'), Silver: mc('#b9bcbf', { ink: '#1a1b1d', screw: '#e6e8ea' }), Blue: mc('#2c3264'), Red: mc('#b52a2b'), Gold: mc('#b99b62', { ink: '#1f1a12', screw: '#e8dcc0' }) },
};

// ---------------------------------------------------------------- minilogue xd and its module (same panel, drawn from the photo of the module)
const xd = (mod) => (p) => {
  const ink = '#e4e4e6', L = '#cfcaff', P = mod ? plan(p, 40, 34, 1208, 440, { bg: '#2f3035', ink }) : plan(p, 40, 29, 1203, 420, { bg: '#202023', ink }), k = 500 / 1206, { X, Y, t, ln } = P, K = kitOf(p, P, k, { ink, lit: L }), { txt, lab } = K;
  p.ring(X(281), Y(44), 1, ink, 0.3); txt('L/MONO', 325, 45, 1.8); txt('R', 368, 45, 1.8); txt('– OUTPUT –', 347, 53, 1.8); txt('DAMPER', 412, 45, 1.8); txt('1 – CV IN – 2', 527, 45, 1.8); txt('IN – SYNC – OUT', 596, 45, 1.8); txt('IN —— MIDI —— OUT', 726, 45, 1.8); usb(P, 872, 45, k); p.ring(X(917), Y(45), 0.9, ink, 0.3); txt('DC 9V', 1016, 45, 1.8);
  K.screws([[89, 101], [477, 101], [823, 101], [1198, 102], [90, 313], [477, 314], [822, 314], [1195, 315], [478, 386], [822, 387]], '#55575a');
  for (const x of [190, 258, 548, 617, 685, 960]) K.v(x, 115, 321);
  [['VCO 1', 411, 118], ['VCO 2', 411, 188], ['MULTI  ENGINE', 411, 257], ['MIXER', 582, 118], ['FILTER', 651, 118], ['AMP EG', 823, 119], ['EG', 822, 188], ['LFO', 822, 257], ['EFFECTS', 1063, 119]].forEach((q) => K.head(...q));
  K.kn([[151, 'MASTER'], [220, 'PORTAMENTO'], [372, 'PITCH'], [442, 'SHAPE'], [582, 'VCO 1'], [650, 'CUTOFF'], [719, 'ATTACK'], [788, 'DECAY'], [858, 'SUSTAIN'], [926, 'RELEASE'], [1065, 'TIME'], [1133, 'DEPTH']], 144, 30);
  K.kn([[151, 'TEMPO'], [220, 'VOICE MODE|DEPTH'], [372, 'PITCH'], [442, 'SHAPE'], [511, 'CROSS MOD|DEPTH'], [582, 'VCO 2'], [650, 'RESONANCE'], [719, 'ATTACK'], [788, 'DECAY'], [858, 'EG INT']], 213, 30); K.kn([[442, 'TYPE'], [511, 'SHAPE'], [582, 'MULTI'], [788, 'RATE'], [858, 'INT']], 283, 29); K.kn([[1133, 'PROGRAM/VALUE']], 215, 29, 15);
  for (const [y, w] of [[143, 0], [212, 1]]) { K.lv(274, y, 1, 'WAVE', 31); K.shapes(['ramp', 'tri', 'sq'], 291, y - 12, 14, 0.85); K.lv(308, y, w ? -0.1 : 0, 'OCTAVE', 31); K.leds(R(y - 20, y + 20, 4).map((q) => [335, q]), 3); }
  K.lv(495, 143, 1, 'SYNC', 31); K.lv(529, 143, 1, 'RING', 31); K.lv(274, 283, 1); lab('USR', 286, 268, 1.9); K.shapes(['hp', 'rnd'], 292, 282, 14, 0.8);
  K.leds(R(130, 182, 5).map((x) => [x, 264]), 2); K.lh(155, 291, 0); txt('OCTAVE', 157, 311); K.lv(206, 281, 0); K.leds(R(261, 302, 4).map((y) => [233, y]), 2); ['POLY', 'UNISON', 'CHORD', 'ARP/|LATCH'].forEach((s, i) => { lab(s.split('|')[0], 239, 261 + i * 13.6, 1.75); if (i > 2) lab('LATCH', 239, 306, 1.75); });
  p.box(X(311), Y(264), X(408), Y(299), { f: '#08080b', r: 0.6 }).seg7(X(326), Y(273), 'HiGh', 3.5, 7.2, 5.8, '#a29bff', 0, '#15151c');
  K.lv(632, 283, 1, 'DRIVE', 29); K.lv(667, 283, 1, 'KEY|TRACK', 29); K.lv(701, 283, 1, 'WAVE', 29); K.lv(736, 283, 1, 'MODE', 29); K.shapes(['ramp', 'tri', 'sq'], 718, 270, 13, 0.85); lab('BPM', 747, 270, 1.9); lab('NORMAL', 747, 283, 1.9); lab('1-SHOT', 747, 297, 1.9);
  for (const [y, a] of [[213, ['PITCH', 'PITCH 2', 'CUTOFF']], [283, ['PITCH', 'SHAPE', 'CUTOFF']]]) { K.lv(924, y, 1, 'TARGET', 30); a.forEach((s, i) => lab(s, 936, y - 13 + i * 13.6, 1.9)); }
  K.lv(977, 143, 1); K.lv(1011, 143, 1); ['MOD', 'REV', 'DEL'].forEach((s, i) => lab(s, 988, 131 + i * 13.6, 1.9)); ['SELECT', 'ON', 'OFF'].forEach((s, i) => lab(s, 1022, 131 + i * 13.6, 1.9));
  p.scr(X(981), Y(187), X(1073), Y(245), { t: '', c: '#6fa8e8', bg: '#04060a', wave: 1 });
  K.over('EDIT', 995, 1128, 267); K.btn([1010, 1045, 1079, 1113], 283, 13, 6.2, 'EDIT|MODE/WRITE/EXIT/SHIFT', 14); K.over('SEQUENCER', 995, 1128, 336); K.btn([1010, 1045, 1079, 1113], 352, 13, 6.2, 'MOTION|MODE/PLAY/REC/REST', 14, 1);
  for (const x of [378, 517, 654, 791]) ln([[x, 335], [x + 131, 335]], 0.4); K.steps(R(392, 907, 16), 350, 11.6, 6.8, '#8b88a4', 0.3);
  if (mod) { K.lv(308, 350, 1, 'KEYBOARD', 30); ln([[326, 350], [370, 350]], 0.4); }
  p.dot(X(155), Y(350), 12.6, '#0b0b0c'); p.ring(X(155), Y(350), 10.2, '#26272a', 1.4); p.k(X(155), Y(350), { d: 9.6, h: 15, c: '#131315', shape: 'pin', ticks: 0, line: 0 });
  p.txt('KORG', X(157), Y(418), 11, { w: 900, st: 'normal', c: '#b7c3cc' }).txt('minilogue xd', X(283), Y(411), 8, { w: 720, st: 'normal' }); t('POLYPHONIC ANALOGUE SYNTHESIZER', 287, 428, 2.7, { w: 500 });
};
const XD = [['dc', 18.5], ['sw', 24], ['usb', 31.5], ['din', 40], ['din', 46.5], ['j', 52], ['j', 55], ['j', 57.8], ['j', 60.6], ['big', 67.5], ['big', 71], ['big', 74.6], ['big', 78]];
LOGUES['korg-minilogue-xd'] = { size: [500, 300, 24, 68], verified: true, tall: 85, draw: xd(0), opt: { body: '#202023', keys: 37, kd: 129, lip: 14, margin: [30, 28.6], keyColors: ['#f5f5f3', '#141416'], back: [ROSE, 6, -1.6], ppm: 6, rear: woodBack('KORG', XD) } };
LOGUES['korg-minilogue-xd-module'] = { size: [500, 179, 48, 68], verified: true, tall: 85, draw: xd(1), opt: { body: '#2f3035', base: [ROSE, 41], back: [ROSE, 6, -2.6], ppm: 6, rear: woodBack('KORG', XD) } };

// ---------------------------------------------------------------- minilogue
LOGUES['korg-minilogue'] = {
  size: [500, 300, 24, 68], verified: true, tall: 85, opt: { body: '#d9dbde', keys: 37, kd: 130, lip: 14, margin: [25.6, 26], keyColors: ['#f7f7f5', '#141416'], back: [ROSE, 6, -1.6], ppm: 6, rear: woodBack('KORG', [['dc', 18.5], ['sw', 24], ['usb', 31.5], ['din', 42], ['din', 48.5], ['j', 57], ['j', 60.5], ['big', 68], ['big', 73], ['big', 78]]) },
  draw: (p) => {
    const ink = '#26272a', P = plan(p, 48, 26, 1187, 418, { bg: '#dfe1e4', ink }), k = 500 / 1187, { X, Y, t, ln, wave } = P, K = kitOf(p, P, k, { ink, lit: '#ff2a1f' }), { txt, lab } = K;
    p.ring(X(324), Y(35), 1, ink, 0.3); txt('OUTPUT', 367, 36, 1.9); txt('AUDIO IN', 411, 36, 1.9); txt('IN – SYNC – OUT', 528, 36, 1.9); txt('IN —— MIDI —— OUT', 641, 36, 1.9); usb(P, 757, 35, k); p.ring(X(865), Y(35), 0.9, ink, 0.3); txt('DC 9V', 906, 36, 1.9);
    K.screws([[89, 97], [477, 97], [800, 97], [1189, 97], [89, 328], [478, 327], [798, 328], [1189, 328]], '#e9e3d6');
    for (const [x, b] of [[196, 310], [428, 310], [491, 310], [610, 310], [855, 310], [1097, 250]]) K.v(x, 105, b);
    [['VCO 1', 312, 110], ['VCO 2', 312, 178], ['VCO 2 MODULATION', 308, 246], ['MIXER', 458, 109], ['FILTER', 551, 101], ['AMP EG', 734, 109], ['EG', 734, 177], ['LFO', 734, 246], ['DELAY', 977, 109]].forEach((q) => K.head(...q));
    const EG = [[643, 'ATTACK'], [704, 'DECAY'], [765, 'SUSTAIN'], [825, 'RELEASE']];
    K.kn([[154, 'MASTER'], [333, 'PITCH'], [394, 'SHAPE'], [457, 'VCO1'], ...EG, [887, 'HI PASS|CUTOFF'], [948, 'TIME'], [1009, 'FEEDBACK']], 135, 28); K.kn([[154, 'TEMPO'], [333, 'PITCH'], [394, 'SHAPE'], [457, 'VCO2'], [520, 'RESONANCE'], [581, 'EG INT'], ...EG, [1129, 'VOICE MODE|DEPTH']], 204, 28); K.kn([[274, 'CROSS MOD|DEPTH'], [333, 'PITCH|EG INT'], [457, 'NOISE'], [704, 'RATE'], [765, 'INT']], 272, 28); K.kn([[550, 'CUTOFF']], 140, 35, 21.5); K.kn([[1009, 'PROGRAM/VALUE']], 205, 27, 15.5);
    for (const y of [135, 204]) { K.lv(217, y, 0, 'OCTAVE', 28); K.leds(R(y - 19, y + 20, 4).map((q) => [244, q]), y < 200 ? 3 : 2); K.lv(276, y, 0, 'WAVE', 28); K.shapes(['ramp', 'tri', 'sq'], 294, y - 13, 13, 0.85); }
    [[380, 'SYNC'], [413, 'RING'], [517, '2-POLE'], [551, 'KEY|TRACK'], [585, 'VELOCITY'], [626, 'WAVE'], [660, 'EG MOD']].forEach(([x, s]) => K.lv(x, 272, 1, s, 28)); txt('4-POLE', 517, 244, 2.1); K.shapes(['ramp', 'tri', 'sq'], 643, 259, 13, 0.8); ['INT', 'RATE', 'OFF'].forEach((s, i) => lab(s, 671, 257 + i * 15, 1.9)); K.lv(812, 272, 0, 'TARGET', 28); ['PITCH', 'SHAPE', 'CUTOFF'].forEach((s, i) => lab(s, 823, 257 + i * 15, 1.9));
    K.lv(1057, 135, 0, 'OUTPUT|ROUTING', 28); ['POST FILTER', 'PRE FILTER', 'BYPASS'].forEach((s, i) => lab(s, 1068, 120 + i * 15, 1.5)); K.btn([1126], 136, 13.5, 12.5, 'SHIFT', 27);
    K.leds(R(134, 186, 5).map((x) => [x, 255]), 1); K.lh(160, 282, 0); txt('OCTAVE', 160, 299); slider(p, P, [159, 332], [244, 360], [196, 349]);
    p.scr(X(884), Y(187), X(947), Y(224), { t: ['minilogue', '120.0'], c: '#dff1ff', bg: '#10151b', size: 4.4 });
    K.over('EDIT', 865, 968, 265); K.btn([881, 916, 951], 283, 13.4, 6.4, 'EDIT|MODE/WRITE/EXIT', 14); K.over('SEQUENCER', 1003, 1141, 265); K.btn([1020, 1055, 1090, 1124], 283, 13.4, 6.4, '1 – 8|9 – 16/PLAY/REC/REST', 14, 1);
    K.steps(R(881, 1124, 8), 329, 13.2, 11.8, '#b3190f', 0.32); txt('VOICE MODE', 1002, 351, 2.1);
    'POLY/DUO/UNISON/MONO/CHORD/DELAY/ARP/SIDECHAIN'.split('/').forEach((s, i) => { const x = 880 + i * 34.8, q = (a, b, w = 7) => p.box(X(x + a), Y(388 + b), X(x + a + w), Y(388 + b + w), { s: ink, lw: 0.3, r: 0.4 }); txt(s, x, 362, 1.95); p.led(X(x), Y(371), '#ff2a1f', i === 0, 0.95, steady); [[[-8, -8], [1, -8], [-8, 1], [1, 1]], [[-9, -8], [0, 0]], [[-7, -8], [-3, -4], [1, 0]], [[-3, -8], [-3, 1]], [[-3, -9], [-3, -3], [-3, 3]], [[-9, -3], [-1, -3], [6, -3]], [[-9, 2], [-4, -2], [1, -6], [5, -9]], [[-5, -5], [-8, 2], [1, 2]]][i].forEach(([a, b]) => q(a, b, i > 3 ? 5 : 7)); });
    p.txt('KORG', X(166), Y(405), 11, { w: 900, st: 'normal' }).txt('minilogue', X(276), Y(399), 8, { w: 720, st: 'normal' }); t('POLYPHONIC ANALOGUE SYNTHESIZER', 295, 415, 2.7, { w: 500 });
  },
};
for (const d of Object.values(LOGUES)) if (d.colors) { const c = Object.values(d.colors)[0]; d.draw = d.make(c.a); d.opt = { ...d.opt, ...c.opt, body: c.body }; }
