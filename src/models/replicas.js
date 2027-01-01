// Closer replicas, laid out from product photos of the real panels (positions corrected for perspective).
import { beat, lfo, steady } from './kit.js';

export const REPLICAS = {};
const def = (id, size, opt, draw) => { REPLICAS[id] = { size, opt, draw, verified: true }; };
const TEN = '0 1 2 3 4 5 6 7 8 9 10', EVEN = '0  2  4  6  8  10'.split(' ');

// ---------------------------------------------------------------- Behringer Model D
def('behringer-model-d', [374, 136, 24, 90], { body: '#a4a8ab', cheeks: ['#48201a', 5], ppm: 8 }, (p) => {
  const L = '#d9dbdd', T = { c: '#eceded', w: 700 }, red = '#cf2027', blue = '#1f55d8', wht = '#f1efe6';
  p.ts = 1.22; p.bg('#171a22').ink = '#eceded';
  // section outlines
  p.box(0.7, 1.4, 18, 21.6, { s: L, lw: 0.45, r: 2 }).box(0.7, 22.6, 18, 98.4, { s: L, lw: 0.45, r: 2 });
  for (const [a, b] of [[18.2, 42.4], [42.6, 65.9], [66.1, 88.3], [88.5, 99.3]]) p.box(a, 1.4, b, 98.4, { s: L, lw: 0.45, r: 2 });
  p.box(68.4, 62.2, 88.3, 98.4, { s: L, lw: 0.45, r: 1 }).labels([9.1, 30.3, 54.2, 78, 93.8], 94, 'CONTROLLERS|OSCILLATOR BANK|MIXER|MODIFIERS|OUTPUT', 3.3, T);
  // sockets
  p.usb(3.5, 13.8).din([9.2, 15.1], 13.4, 6).labels([9.2, 15.1], 4.9, 'MIDI IN|MIDI THRU', 1.6, T).txt('USB', 3.5, 7, 1.6, T);
  p.j([24.6, 31.6, 38.6, 44.5, 48.3, 57.1, 61, 70.4, 74.2, 77.8, 81.6, 85.3, 90.5, 96.1], 11, 'MOD SOURCE|OSC 1V/OCT|LFO CV|LFO △|LFO ⊓|EXT|MIX|CUT CV|FC GATE|FILT CONT|LC GATE|LOUD CONT|LOUD CV|MAIN', { r: 3.2, size: 1.25, hex: 1 });
  p.txt('AUDIO', 59, 16.6, 1.25, T).txt('AUDIO', 96.1, 16.6, 1.25, T).line([[57.1, 15], [57.1, 25]], L, 0.35).poly([[56.7, 24], [57.5, 24], [57.1, 27]], L);
  // logo
  p.emblem(52.7, 11.2);
  // controllers
  p.k(9, 34.6, 'moog:18', '', { nums: '-2     0     2' }).txt('TUNE', 9, 25.2, 1.7, T);
  p.k([4.2, 13.4], 53.6, 'moog:14', 'GLIDE|MOD MIX', { nums: EVEN, size: 1.5 }).k([4.2, 13.4], 83.2, 'moog:14', 'MOD DEPTH|LFO RATE', { nums: EVEN, size: 1.5 });
  p.rk([4.2, 13.4], 66, 11.5, 7, '#1b1c1f').rk(8.8, 82.5, 7, 11.5, '#1b1c1f', { vert: 1 }).labels([2.3, 6.4, 11.4, 15.8], 71.4, 'OSC 3|FILTER EG|NOISE|LFO', 1.2, T);
  // oscillator bank
  p.rk(18.4, 34.4, 14, 8.6, blue).txt('OSCILLATOR', 18.4, 26.6, 1.2, T).txt('MODULATION', 18.4, 28.6, 1.2, T).txt('ON', 20.5, 39.2, 1.2, T);
  p.rk(19.9, 77.4, 8.2, 13.5, blue, { vert: 1 }).txt('OSC 3', 19.9, 68.6, 1.2, T).txt('CONTROL', 19.9, 70.6, 1.2, T);
  for (const [v, n] of [[29.6, 1], [53, 2], [77, 3]]) {
    p.k(24.6, v, 'sel:16.5', '', { nums: 'LO 32 16 8 4 2', numSize: 1.35 }).k(38.5, v, 'sel:16.5', '', { nums: '△ ◿ ◺ ⊓ ⊓ ⊓', numSize: 1.5 });
    if (n > 1) p.k(31.5, v, 'moog:18', '', { nums: '-7 -5 -3 -1  1 3 5 7'.split(' '), numSize: 1.3 }).txt(`OSCILLATOR-${n}`, 31.5, v - 12.4, 1.7, T);
  }
  p.txt('OSCILLATOR-1', 31.5, 20, 1.9, T).txt('FREQUENCY', 31.5, 22.8, 1.9, T).txt('RANGE', 24.6, 19.4, 1.7, T).txt('WAVEFORM', 38.5, 19.4, 1.7, T);
  // mixer
  p.k(45.8, 30, 'moog:14.5', 'VOLUME', { nums: EVEN, size: 1.6 }).k(45.8, 53.4, 'moog:14.5', 'VOLUME', { nums: EVEN, size: 1.6 }).k(45.8, 77, 'moog:14.5', 'VOLUME', { nums: EVEN, size: 1.6 });
  for (const v of [29.5, 41.3, 53.3, 65.1, 77]) p.rk(51.4, v, 15, 8.6, red).txt('ON', 53.4, v + 4.7, 1.2, T).line([[48.3, v], [49.7, v]], L, 0.35);
  p.k(57, 42, 'moog:14.5', ['EXT IN'], { nums: EVEN, size: 1.6 }).k(57, 65.4, 'moog:14.5', 'NOISE', { nums: EVEN, size: 1.6 }).txt('OVERLOAD', 61.6, 38.6, 1.25, T).led(61.6, 42, '#ff3b2e', false, 0.9);
  p.rk(61.4, 65.4, 8.2, 13.5, red, { vert: 1 }).txt('WHITE', 61.4, 57.4, 1.25, T).txt('PINK', 61.4, 74, 1.25, T);
  // modifiers
  const sw = [17.6, 29.1, 41.3, 53.3, 65.1, 77]; sw.forEach((v, i) => { p.box(64.3, v - 5.4, 67.3, v + 5, { f: '#171a22' }).rk(65.8, v, 15, 8.6, i < 4 ? blue : wht).txt('ON', 67.9, v + 4.4, 1.2, T); });
  p.txt('FILTER MODE', 65.8, 12.4, 1.2, T).txt('FILTER MOD', 65.8, 24, 1.2, T).txt('KEYBOARD CONTROL', 65.8, 48, 1.1, T).txt('FILTER DECAY', 65.8, 60.4, 1.2, T).txt('LOUD DECAY', 65.8, 72.2, 1.2, T);
  const M = [71.8, 78, 84.4]; p.txt('FILTER', 78, 17.2, 2.1, T);
  p.k(M, 30.4, 'moog:14.5', 'CUTOFF|EMPHASIS|CONTOUR', { nums: EVEN, size: 1.5 }).k(M, 53, 'moog:14.5', 'ATTACK|DECAY|SUSTAIN', { nums: EVEN, size: 1.5 }).k(M, 78.6, 'moog:14.5', 'ATTACK|DECAY|SUSTAIN', { nums: EVEN, size: 1.5 }).box(71.8, 60.6, 84.6, 63.8, { f: '#171a22' }).txt('LOUDNESS CONTOUR', 78.2, 62.2, 2, T);
  // output
  p.k(90.8, 30, 'moog:14.5', 'VOLUME', { nums: EVEN, size: 1.5 }).txt('MAIN OUT', 96.2, 23, 1.4, T).rk(96.2, 29.5, 14, 8.6, red).txt('ON', 97.9, 34.4, 1.2, T).led(90.8, 42.4, '#ff9a1f', true, 1.1);
  p.txt('A-440', 91.2, 48, 1.4, T).rk(91.2, 53.3, 15, 8.6, red).k(90.8, 77, 'moog:14.5', 'VOLUME', { nums: EVEN, size: 1.5 }).j(96.4, 77, 'PHONES', { r: 3.2, size: 1.4, hex: 1 }).tri(96.2, 50);
  p.screws('#33363a', [[2.3, 3.2], [35.8, 3.2], [57.1, 3.2], [97.2, 3.2], [2.3, 96.8], [35.8, 96.8], [64.4, 96.8], [97.2, 96.8]]);
});

// ---------------------------------------------------------------- Behringer K-2 (the MK2 panel)
def('behringer-k-2', [424, 136, 24, 95], { body: '#1a1b1d', cheeks: ['#371b15', 5], ppm: 8 }, (p) => {
  const I = '#e9e9e6', T = { w: 700 }, LT = { w: 700, a: 'left' }, s = 1.45; p.ts = 1.16; p.bg('#121314').ink = I;
  const ln = (pts, w = 0.55) => p.line(pts, I, w), arrow = (u, v) => p.poly([[u - 0.5, v - 1.1], [u - 0.5, v + 1.1], [u + 0.25, v]], I);
  // section lines
  ln([[10.7, 1.6], [10.7, 10]]); ln([[10.7, 26], [10.7, 50]]); ln([[10.7, 73.5], [10.7, 98]]); ln([[1.2, 73.5], [19.6, 73.5]]); ln([[20, 1.6], [20, 52]]); ln([[20, 53.4], [20, 98]]);
  ln([[20, 53.4], [40.6, 53.4], [40.6, 36], [54.3, 36], [54.3, 98]], 0.8); for (const u of [26.8, 33.7]) { ln([[u, 1.6], [u, u > 30 ? 31 : 51.6]]); ln([[u, 54.6], [u, 98]]); }
  ln([[40.6, 1.6], [40.6, 36]]); ln([[40.6, 54], [40.6, 98]]); ln([[54.3, 1.6], [54.3, 36]]); ln([[40.8, 22.6], [54.1, 22.6]]); ln([[47.5, 37], [47.5, 98]]); ln([[61.4, 1.6], [61.4, 98]], 0.8); ln([[61.8, 59.9], [98.8, 59.9]], 0.6);
  // headings
  [[2.4, 'VOLTAGE CONTROLLED|OSCILLATOR 1'], [11.7, 'VOLTAGE CONTROLLED|OSCILLATOR 2'], [27.4, 'VOLTAGE CONTROLLED|HIGHPASS FILTER'], [34.3, 'VOLTAGE CONTROLLED|LOWPASS FILTER'], [54.9, 'ENVELOPE|GENERATOR 2']].forEach(([u, t]) => t.split('|').forEach((x, i) => p.txt(x, u, 3.6 + i * 2.3, u > 27 && u < 40 ? 1.3 : 1.6, LT)));
  [[20.8, 'FREQUENCY|MODULATION'], [27.4, 'CUTOFF FREQUENCY|MODULATION'], [34.3, 'CUTOFF FREQUENCY|MODULATION']].forEach(([u, t]) => t.split('|').forEach((x, i) => p.txt(x, u, 56 + i * 2.2, 1.45, LT)));
  [[41.2, 'MODULATION|GENERATOR'], [48, 'ENVELOPE|GENERATOR 1']].forEach(([u, t]) => t.split('|').forEach((x, i) => p.txt(x, u, 38.8 + i * 2.3, 1.6, LT)));
  p.txt('VCO MIXER', 23.4, 3.6, 1.6, T).txt('PORTAMENTO', 6, 75.6, 1.5, T).txt('MASTER TUNE', 15.4, 75.6, 1.5, T);
  // oscillators
  const big = (u, v, lab, nums) => p.k(u, v, 'msb:17.5', [lab], { below: 1, size: s, nums, numSize: 1.35 }), sm = (u, v, lab, nums = TEN) => p.k(u, v, 'ms:13.5', [lab], { below: 1, size: s, nums, numSize: 1.25 });
  big(5.9, 18.6, 'WAVEFORM', '△ ◿ ⊓ ∿'); big(15.4, 18.6, 'WAVEFORM', '◿ ⊓ ⊓ RING'); sm(5.9, 40, 'PW', '⊓         _'); sm(15.4, 40, 'PITCH', '-5 -4 -3 -2 -1 0 1 2 3 4 5'); big(5.9, 61.8, 'SCALE', "32' 16' 8' 4'"); big(15.4, 61.8, 'SCALE', "16' 8' 4' 2'"); sm(6, 86, 'TIME'); sm(15.4, 86, '', '-5 -4 -3 -2 -1 0 1 2 3 4 5');
  p.slide([10.7, 10.7], 16.5).slide(10.7, 58); [[22.6, 'SYNC'], [64, 'FM']].forEach(([v, t]) => ['OFF', t, 'VCO 1→2'].forEach((x, i) => p.txt(x, 10.7, v + i * 2.1, 1.15, T)));
  // mixer, filters, modulation
  sm(23.4, 18.6, 'VCO 1 LEVEL'); sm(23.4, 40.6, 'VCO 2 LEVEL'); for (const u of [30.25, 37.15]) { big(u, 18.6, 'CUTOFF FREQUENCY', TEN); sm(u, 40.6, 'PEAK'); }
  p.slide(33.7, 39.5).txt('REV 2', 33.7, 32.6, 1.15, T).txt('REV 1', 33.7, 46.6, 1.15, T).txt('FILTER TYPE', 33.7, 48.8, 1.1, T);
  for (const [u, l] of [[23.4, 'EG1/EXT'], [30.25, 'EG2/EXT'], [37.15, 'EG2/EXT']]) { sm(u, 66.6, 'MG/T.EXT'); sm(u, 87, l); }
  // midi, amplifier
  p.txt('MIDI IN', 44, 4, 1.6, T).din(44, 13.2, 6.4).tri(50.7, 11).txt('VOLTAGE CONTROLLED AMPLIFIER', 47.5, 25, 1.5, T).poly([[46.4, 27.2], [46.4, 31.4], [49, 29.3]], I).poly([[46.7, 28], [46.7, 30.6], [48.3, 29.3]], '#121314').txt('EG 2 & EXT', 47.5, 33.6, 1.2, T); ln([[44.4, 29.3], [46.4, 29.3]], 0.35); ln([[49, 29.3], [50.8, 29.3]], 0.35);
  // modulation generator and envelopes
  p.led(44, 49, '#ff3325', true, 1.3); sm(44, 67, 'WAVEFORM', '◺     △     ◿'); sm(44, 87, 'FREQUENCY'); [[50, 'DELAY TIME'], [68, 'ATTACK TIME'], [87, 'RELEASE TIME']].forEach(([v, l]) => sm(50.9, v, l)); [[15.4, 'HOLD TIME'], [33, 'ATTACK TIME'], [50.4, 'DECAY TIME'], [68, 'SUSTAIN LEVEL'], [87, 'RELEASE TIME']].forEach(([v, l]) => sm(57.9, v, l));
  // patch panel: the signal flow drawing first, sockets on top
  const bx = (a, c, b, d, t) => { p.box(a, c, b, d, { s: I, lw: 0.35 }); t.split('|').forEach((x, i, q) => p.txt(x, a + 0.25, (c + d) / 2 + (i - (q.length - 1) / 2) * 1.8, 1.2, LT)); }, w = 0.32;
  [[62.4, 65.9, 'VOLTAGE|CONTROLLED|OSCILLATOR 1'], [66.7, 70.2, 'VOLTAGE|CONTROLLED|OSCILLATOR 2'], [71.3, 73.2, 'VCO|MIXER'], [74, 77.4, 'VOLTAGE|CONTROLLED|HP FILTER'], [78.4, 81.8, 'VOLTAGE|CONTROLLED|LP FILTER'], [82.7, 86.1, 'VOLTAGE|CONTROLLED|AMPLIFIER']].forEach(([a, b, t]) => bx(a, 4, b, 10, t));
  ln([[65.9, 5], [66.3, 5], [66.3, 2.7], [70.6, 2.7], [70.6, 5.5], [71.3, 5.5]], w); ln([[70.2, 8], [71.3, 8]], w); for (const [a, b] of [[73.2, 74], [77.4, 78.4], [81.8, 82.7], [86.1, 87.2]]) { ln([[a, 7], [b, 7]], w); arrow(b, 7); }
  for (const u of [63.1, 68, 75.5, 79.6, 84.2]) ln([[u, 10], [u, 13]], w); ln([[63.1, 12], [75.5, 12]], w); ln([[62.6, 10], [62.2, 14], [62.2, 34.2], [63.2, 34.2]], w); ln([[63.1, 23], [63.1, 28], [68, 28], [68, 44.8], [69.9, 44.8]], w); ln([[68, 23], [68, 27], [75, 27], [75, 44.8], [76.8, 44.8]], w); ln([[75.5, 23], [75.5, 28.4], [82.5, 28.4], [82.5, 31.8]], w); ln([[84.2, 10], [82.4, 24], [81.2, 27], [81.2, 31.8]], w); ln([[79.6, 23], [79.6, 28.4]], w);
  bx(64.4, 31.6, 67.8, 37.4, 'MODULATION|GENERATOR'); bx(75.2, 31.6, 78.2, 37.4, 'ENVELOPE|GEN 2'); bx(81.2, 31.6, 84.2, 37.4, 'ENVELOPE|GEN 1'); bx(65, 52.6, 68.3, 58.4, 'SAMPLE|& HOLD'); bx(83.8, 52.6, 87.1, 58.4, 'NOISE|GENERATOR'); bx(73.7, 66.8, 77, 72.8, 'BAND PASS|FILTER'); bx(80.6, 66.8, 83.9, 72.8, 'F-V|CONVERTER'); bx(87.4, 66.8, 90.7, 72.8, 'ENVELOPE|FOLLOWER');
  ln([[67.8, 34.2], [85.8, 34.2]], w); ln([[63.2, 55.4], [70, 55.4]], w); ln([[73.4, 55.4], [78.9, 55.4]], w); ln([[82.2, 55.4], [88.7, 55.4]], w); ln([[66.5, 44.8], [66.5, 52.6]], w); ln([[76.8, 44.8], [76.8, 50], [76.2, 53]], w); ln([[78, 37.4], [78, 44.8], [88.2, 44.8], [87.2, 42], [87.2, 34.2], [89.3, 34.2]], w); ln([[63.1, 69.8], [96.3, 69.8]], w); ln([[69.6, 69.8], [69.8, 74.6], [86.8, 74.6], [87.4, 71.5]], w);
  p.poly([[75.2, 52.8], [75.2, 58.4], [77.2, 55.6]], '#121314').line([[75.2, 52.8], [75.2, 58.4], [77.2, 55.6], [75.2, 52.8]], I, w).txt('VCA', 75.9, 55.6, 0.9, T).poly([[66.7, 67], [66.7, 72.6], [68.7, 69.8]], '#121314').line([[66.7, 67], [66.7, 72.6], [68.7, 69.8], [66.7, 67]], I, w).txt('AMP', 67.4, 69.8, 0.9, T);
  const J = { r: 3.6, size: 1.15, hex: 2 }, row = (v, us, l) => p.j(us, v, l, J);
  row(18.4, [63.1, 68, 71.7, 75.5, 79.6, 84.2], 'TOTAL|FREQ|EXT SIGNAL IN|CUTOFF FREQ|CUTOFF FREQ|INITIAL GAIN'); row(12.8, 96.4, ['SIGNAL OUT']); row(23, 96.4, ['PHONES']); row(34.2, [63.2, 70, 73.4, 79.6, 85.8, 89.3, 92.8, 96.4], 'PWM IN|OUT|OUT|OUT|REV OUT|TRIG IN|CV IN HZ/V|CV OUT HZ/V'); row(44.8, [66.5, 69.9, 73.4, 76.8, 82.3, 88.2, 92.8, 96.4], 'CLOCK|OUT|REV OUT|CONTROL|EG1 TRIG IN|TRIG IN|CV IN V/OCT|TRIG OUT'); row(55.6, [63.2, 70, 73.4, 78.9, 82.2, 88.7, 92.8], 'IN|OUT|IN|OUT|PINK|WHITE|TRIG SW'); row(69.8, [63.1, 71.9, 78.7, 85.6, 92.9, 96.4], 'SIGNAL IN|OUT|OUT|CV OUT|ENV OUT|TRIG OUT');
  p.labels([63.1, 68, 75.5, 79.6], 22.4, '-5V~+5V|-5V~+5V|-5V~+5V|-5V~+5V', 0.95, T).b(96.4, 55.8, 4.6, 4.6, { c: '#1f2123', t: 2 }).txt('TRIG SW', 96.4, 51.8, 1.1, T);
  p.txt('EXTERNAL SIGNAL PROCESSOR', 71.9, 62.3, 1.6, T).led([89, 96.2], 63.3, '#ff3b2e', false, 0.8).led(86.9, 24.4, '#ffae2b', true, 1.2).txt('ON', 86.9, 27.6, 1.1, T);
  p.k(90.7, 17.8, 'msb:18', '', { nums: TEN, numSize: 1.5 }).txt('VOLUME', 90.7, 4.2, 1.6, T); [[65, 'SIGNAL LEVEL'], [72.3, 'LOW CUT FREQ'], [79.6, 'HIGH CUT FREQ'], [87, 'CV ADJUST'], [94.4, 'THRESHOLD LEVEL']].forEach(([u, l]) => sm(u, 86, l));
  p.screws('#2f3134', [[1.4, 3], [38.6, 3], [60, 3], [98.4, 3], [1.4, 96.8], [38.6, 96.8], [60, 96.8], [98.4, 96.8]]);
});

const PM = '-5 4 3 2 1 0 1 2 3 4 +5';
/** Lay a panel out in the units of a straight photo: the panel starts at x0, y0 and measures w x h of them. Text and stroke sizes stay in mm. */
export function plan(p, x0, y0, w, h, { bg, ink = '#f1f2f0', lw = 0.75, knob = 'pro:13.4', dy = 34 } = {}) {
  const X = (x) => ((x - x0) * 100) / w, Y = (y) => ((y - y0) * 100) / h, W = ink, g = p.g, T = { w: 700, st: 'normal' }, N = { w: 650, st: 'normal' }, S = { w: 700 }, E = { w: 700, st: 'expanded' }; if (bg) p.bg(bg); p.ink = W;
  const t = (s, x, y, size = 2.8, o = T) => p.txt(s, X(x), Y(y), size, o), ln = (a, l = 0.45, c = W) => p.line(a.map(([x, y]) => [X(x), Y(y)]), c, l);
  const each = (v, f) => [v].flat().forEach(f), at = (x, y) => [p.X(X(x)), p.Y(Y(y))];
  const sec = (a, b, c, d, name, tw, m = (a + c) / 2) => { p.box(X(a), Y(b), X(c), Y(d), { s: W, lw, r: 3.6 }); if (name) { p.box(X(m - tw / 2), Y(b - 5), X(m + tw / 2), Y(b + 6), { f: bg }); t(name, m, b + 2, 3.4); } };
  const kn = (xs, y, labs = '', nums = TEN, k = knob, o = {}) => each(xs, (x, i) => { p.k(X(x), Y(y), k, '', nums ? { nums, numSize: 2 } : {}); t(labs.split('|')[i] || '', x, y + (o.dy || dy), o.size, o.t); });
  const sw = (xs, y) => p.slide([xs].flat().map(X), Y(y), { w: 5.4, h: 12, c: '#3b3e42', rnd: 1 });
  const SH = { saw: [[-6, 4], [5, -4], [5, 4]], ramp: [[-5, 4], [-5, -4], [6, 4]], tri: [[-6, 4], [0, -4], [6, 4]], sq: [[-6, 4], [-4, 4], [-4, -4], [3, -4], [3, 4], [6, 4]], pul: [[-6, 4], [-6, -4], [-2, -4], [-2, 4], [2, 4], [2, -4], [6, -4], [6, 4]], sine: Array.from({ length: 13 }, (_, i) => [i - 6, -4 * Math.sin((i / 6) * Math.PI)]), lp: [[-6, -3], [1, -3], [5, 4]], hp: [[-5, 4], [-1, -3], [6, -3]], rnd: [[-5, 3], [-3, -1], [-1, 3], [1, -4], [3, 3], [5, 0]], shk: [[-6, 4], [3, -4], [6, 4]], wid: [[-7, 4], [-5, 4], [-5, -4], [2, -4], [2, 4], [6, 4]], nar: [[-6, 4], [-2, 4], [-2, -4], [1, -4], [1, 4], [6, 4]] };
  const wave = (k, x, y, q = 1, l = 0.55, c = W) => ln(SH[k].map(([a, b]) => [x + a * q, y + b * q]), l, c);
  const dash = (s, x, y, hw, l, size) => { t(s, x, y, size); ln([[x - hw, y], [x - hw + l, y]]); ln([[x + hw - l, y], [x + hw, y]]); };
  /** white name plate with the old style lettering */
  const badge = (s, a, b, c, d) => { p.box(X(a), Y(b), X(c), Y(d), { f: '#f6f6f3', r: 1.6 }); const H = p.Y(Y(d) - Y(b)), wd = p.X(X(c) - X(a)); g.save(); g.fillStyle = '#121314'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `small-caps 700 ${H * 0.9}px "Luminari", "Palatino", Georgia, serif`; g.translate(...at((a + c) / 2, (b + d) / 2 + 0.5)); g.fillText(s, 0, 0, wd * 0.93); g.restore(); };
  /** marks around a knob: list of texts or :wave names over arc degrees, r mm from the middle */
  const around = (x, y, list, arc, r, size = 2.4, o = T, tick = 1.6) => {
    const [cx, cy] = at(x, y), mm = (dx, dy) => [((cx + dx) * 100) / p.w, ((cy + dy) * 100) / p.l];
    list.forEach((s, i) => {
      if (s === null) return; const a = ((-arc / 2 + (arc * i) / (list.length - 1)) * Math.PI) / 180, sx = Math.sin(a), sy = -Math.cos(a), R = r + tick, side = Math.sign(sx) * (Math.abs(sx) > 0.2), long = s.length > 2 && s[0] !== ':';
      if (tick) p.line([mm(sx * r, sy * r), mm(sx * R, sy * R)], W, 0.45); if (!s) return;
      if (s[0] === ':') { const [u, v] = mm(sx * (R + 2.6), sy * (R + 2.2)); wave(s.slice(1), (u * w) / 100 + x0, (v * h) / 100 + y0, 0.95, 0.5); return; }
      p.txt(s, ...mm(sx * (R + 0.6) - side * (long ? 1.6 : 0), sy * (R + (side ? 0.6 : 1.7)) - (long ? 1.6 : 0)), size, { ...o, a: side < 0 ? 'right' : side ? 'left' : 'center' });
    });
  };
  const arcs = (x, y, r, a, b, l, c = W) => { const [cx, cy] = at(x, y); g.beginPath(); g.arc(cx, cy, r, ((a - 90) * Math.PI) / 180, ((b - 90) * Math.PI) / 180); g.strokeStyle = c; g.lineWidth = l; g.stroke(); };
  /** small triangle, up = 1 or down = -1 */
  const mark = (x, y, up) => p.poly([[X(x - 2), Y(y + up)], [X(x + 2), Y(y + up)], [X(x), Y(y - up * 2)]], W);
  /** vertical lettering */
  const vert = (s, x, y, size, o = E) => { g.save(); g.translate(...at(x, y)); g.rotate(-Math.PI / 2); g.font = `${o.w} ${o.st} ${size}px "Archivo Variable", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = W; g.fillText(s, 0, 0); g.restore(); };
  return { X, Y, W, T, N, S, E, g, at, t, ln, sec, kn, sw, wave, dash, badge, around, arcs, mark, vert };
}

// ---------------------------------------------------------------- Behringer Pro-800
def('behringer-pro-800', [424, 136, 24, 97], { body: '#141516', cheeks: ['#4a211a', 5.5], ppm: 8 }, (p) => {
  const { X, Y, W, T, N, S, t, ln, sec, kn, sw, wave, dash, badge } = plan(p, 53, 42, 1170, 374, { bg: '#131517' });

  // program section
  p.box(X(88), Y(80), X(384), Y(380), { f: '#17191b', s: '#25282b', lw: 0.4, r: 4 }); t('PROGRAM', 154, 86, 2.6); p.seg7(X(101), Y(99.5), 'A-00', 5.6, 11.2, 10.3, '#ff0f16'); ln([[216, 93], [216, 368]], 0.4);
  badge('Pro~800', 239, 93, 355, 121); const g = p.g;
  for (const y of [147, 189, 231]) ln([[225, y], [370, y]], 0.5);
  const key = (x, y, s, size, f) => { const X0 = p.X(X(x)), Y0 = p.Y(Y(y)), r = 5.2; p.path(g, X0 - r, Y0 - r, r * 2, r * 2, 1.7); g.fillStyle = f || '#141618'; g.fill(); g.strokeStyle = W; g.lineWidth = 0.55; g.stroke(); s.split('|').forEach((q, i, a) => t(q, x, y + (i - (a.length - 1) / 2) * 6.2 + (size > 3 ? 0.5 : 1.2), size, size > 3 ? { w: 700, st: 'normal' } : S)); };
  [[116, 168], [154, 168], [192, 168], [116, 210], [154, 210], [192, 210], [116, 251], [154, 251], [192, 251], [154, 293]].forEach(([x, y], i) => key(x, y, String((i + 1) % 10), 5.4)); t('PROGRAM SELECT', 154, 322, 2.6);
  [['PRESET', 240, 168], ['PERF', 278, 168], ['SETTINGS', 316, 168], ['TUNE', 354, 168], ['SYNC|SOURCE', 240, 210], ['SYNC|CLOCK', 297, 210], ['REC', 354, 210], ['SEQ|1', 240, 251], ['SEQ|2', 278, 251], ['ARP|UP-ON', 316, 251], ['ARP|ASSIGN', 354, 251]].forEach(([s, x, y]) => key(x, y, s, s === 'SETTINGS' ? 1.95 : 2.1, s === 'REC' ? '#ef4f3c' : ''));
  const L = (x, y, on, m) => p.led(X(x - 10.5), Y(y - 9), '#ff3426', on, 0.85, m); L(240, 168, true, steady); L(278, 168, false, steady); L(354, 210, false, steady); L(240, 251, true, beat(0, 4, 0.06)); L(278, 251, false, steady); L(316, 251, true, beat(0, 2, 0.1));
  p.k(X(292), Y(328), 'pro:14.5'); t('VALUE', 297, 361, 2.6);

  // oscillators
  sec(391, 66, 808, 145, 'OSCILLATOR A', 88, 598); sec(391, 150, 808, 228, 'OSCILLATOR B', 88, 598);
  kn([431, 689, 763], 103, 'FREQUENCY|PULSE WIDTH|LEVEL'); kn([431, 689, 763], 187, 'FREQUENCY|PULSE WIDTH|LEVEL'); kn(508, 187, 'FINE', PM);
  t('SYNC', 508, 86, 2.2, N); t('OFF', 508, 131, 2.2, N); sw([507, 562, 598, 635], 108); sw([562, 598, 635], 192);
  for (const y of [84, 168]) { wave('saw', 562, y); wave('tri', 598, y); wave('sq', 635, y); dash('SHAPE', 598, y + 47, 37, 18, 2.6); }
  // modulation, noise, glide
  sec(391, 234, 709, 312, 'POLY-MOD', 68, 598); kn(431, 271, '', PM); kn(504, 271, ''); t('FIL ENV', 471, 296, 1.9, S); t('OSC B', 541, 296, 1.9, S); dash('SOURCE AMOUNT', 471, 304.5, 54, 12, 2.5);
  t('FREQ A', 598, 253, 2.1, N); t('FILTER', 635, 253, 2.1, N); t('UNISON', 690, 246, 2.1, N); t('TRACK', 690, 253, 2.1, N); sw([598, 635, 690], 277); t('DESTINATION', 617, 300, 2.5); t('OFF', 690, 300, 2.1, N);
  sec(391, 318, 709, 396, 'LFO-MOD', 62, 598); kn([431, 543], 355, 'FREQUENCY|INITIAL AMOUNT'); wave('tri', 478, 331); wave('sq', 490, 331); wave('saw', 502, 331); sw([489, 616, 653, 690], 359); wave('sq', 479, 377); wave('rnd', 499, 377); t('SHAPE', 488, 389, 2.6);
  t('FREQ A-B', 616, 331, 1.95, S); t('PW A-B', 653, 331, 1.95, S); t('FILTER', 690, 331, 1.95, S); dash('DESTINATION', 653, 379, 37, 5, 2.4);
  sec(718, 234, 808, 312); kn(763, 271, 'NOISE'); sec(718, 318, 808, 396); kn(763, 355, 'GLIDE');
  // filter and amplifier
  sec(817, 150, 1126, 312, 'FILTER', 46, 971); sec(817, 318, 1126, 396, 'AMPLIFIER', 68, 971); const F = [862, 935, 1009, 1083], E = 'ATTACK|DECAY|SUSTAIN|RELEASE';
  kn([862, 935], 187, 'CUTOFF|RESONANCE'); kn(1009, 187, 'ENVELOPE', PM); t('AMOUNT', 1009, 230, 2.6); sw(1082, 192); ['FULL', '1/2', 'OFF'].forEach((s, i) => p.txt(s, X(1096), Y(178 + i * 14), 2, { ...N, a: 'left' })); t('KEYBOARD', 1081, 221); kn(F, 271, E); kn(F, 355, E);
  // sockets, logo, output
  p.txt('ANALOG  8-VOICE POLYPHONIC SYNTHESIZER', X(816), Y(70), 3.3, { ...T, a: 'left' }); const J = [852, 907, 962, 1017]; p.j(J.map(X), Y(103), '', { r: 4, hex: 2 }); ['SYNC IN', 'FILTER CV IN', 'PHONES', 'AUDIO OUT'].forEach((s, i) => { t(s, J[i], 125, 2.2, N); const d = i < 2 ? 1 : -1; p.poly([[X(J[i] - 1.8), Y(85 - d)], [X(J[i] + 1.8), Y(85 - d)], [X(J[i]), Y(85 + d * 1.6)]], W); });
  p.din(X(1081), Y(103), 8); t('MIDI IN', 1081, 136, 2.8); p.tri(X(1172), Y(100), W, 1.75);
  kn(1174, 187, 'MASTER TUNE', PM); kn(1174, 355, 'VOLUME'); p.led(X(1172), Y(268), '#ff4030', true, 1.4, steady); t('POWER', 1172, 282, 2.2, N);
  p.screws('#3a3d41', [79, 438, 831, 1197].flatMap((x) => [[X(x), Y(54)], [X(x), Y(405)]]));
});

// ---------------------------------------------------------------- Behringer Pro-1
def('behringer-pro-1', [424, 136, 24, 95], { body: '#121314', cheeks: ['#2f1b17', 5.8], ppm: 8 }, (p) => {
  const BG = '#0f1011', { X, Y, W, N, T, t, ln, sec, kn, sw, wave, dash, badge, around, mark } = plan(p, 26, 14, 1214, 391, { bg: BG, dy: 39 });
  const M5 = '5 4 3 2 1 0 1 2 3 4 5', sm = (s, x, y) => t(s, x, y, 2.2, N), pair = (x, y, a, b) => { sm(a, x, y - 24); sm(b, x, y + 23); sw(x, y); };
  // modulation
  sec(48, 37, 233, 381, 'MODULATION', 80, 140); t('FROM', 115, 51, 2.8); t('TO', 205, 51, 2.8); for (const [a, b] of [[54, 95], [134, 164], [180, 195], [215, 227]]) ln([[a, 51], [b, 51]]); ln([[174.5, 57], [174.5, 375]], 0.5);
  [[98.6, 'FIL ENV'], [209, 'OSC B'], [319.6, 'LFO']].forEach(([y, s]) => { kn(90.6, y, 'AMOUNT'); sm('WHEEL', 151.6, y - 23.6); sm('DIRECT', 151.6, y + 23.6); sw(150.6, y); t('ROUTE', 151, y + 39); t(s, 123.6, y + 49.5); });
  ['OSC A FREQ', 'OSC A PW', 'OSC B FREQ', 'OSC B PW', 'FILTER'].forEach((s, i) => { const y = 79.6 + i * 64.6; sw(205.5, y); ['WH', 'OFF', 'DIR'].forEach((q, k) => p.txt(q, X(194.5), Y(y - 14 + k * 14.5), 2.2, { ...N, a: 'right' })); t(s, 204, y + 26, 2.7); });
  // name plate and sockets
  badge('Pro~1', 241, 36.6, 351.6, 74.6);
  'MOD WH CV|OSC CV|GATE/CLK|LFO CV|LFO OUT|KYBD CV|GATE|EXT|MIXER|CUTOFF CV|RESO CV|FILTER ENV|AMP ENV|PHONES|AUDIO OUT'.split('|').forEach((s, i) => { const x = 381 + i * 53.14, inp = [0, 1, 2, 3, 7, 9, 10].includes(i); p.j(X(x), Y(66), '', { r: 4, hex: 2 }).nm(s); sm(s, x, 41); mark(x, inp ? 48 : 34.5, inp ? -1 : 1); }); ln([[448, 65], [474, 65]], 0.5); ln([[661, 65], [687, 65]], 0.5);
  // oscillators
  const oct = (y) => { p.k(X(360), Y(y), 'pro:14.5'); around(360, y, ['0', '1', '2', '3'], 92, 8.2, 2.2); t('OCTAVE', 360, y + 39); };
  sec(241, 83, 579, 177, 'OSCILLATOR A', 90, 410); sec(241, 185, 662, 280, 'OSCILLATOR B', 90, 452); kn(284, 129.6, 'FREQUENCY', M5); kn(284, 233, 'FREQUENCY', M5); oct(129.6); oct(233); kn(504.6, 129.6, 'PULSE WIDTH'); kn(542.6, 233, 'PULSE WIDTH');
  sw([413, 451], 129.6); wave('saw', 413, 102); wave('sq', 451, 102); dash('SHAPE', 432, 156, 27, 7, 2.6); sw([413, 451, 489.6], 233); wave('saw', 413, 205); wave('tri', 451, 205); wave('sq', 489.6, 205); dash('SHAPE', 451.6, 259, 38, 18, 2.6); pair(558, 130.6, 'SYNC', 'OFF'); pair(596, 233, 'LO FREQ', 'NORMAL'); pair(633.6, 233, 'KYBD', 'OFF');
  // mixer, glide, filter, amplifier
  sec(588, 85, 825.5, 178, 'MIXER', 44, 706.5); kn([630.6, 706.5, 782.5], 131, 'OSC A|OSC B|NOISE/EXT'); sec(671, 187, 825.5, 281, 'GLIDE', 40, 748); kn(729, 234, 'RATE'); pair(782, 234, 'AUTO', 'NORMAL');
  const F = [877, 952.5, 1028, 1104], ENV = 'ATTACK|DECAY|SUSTAIN|RELEASE'; sec(834, 86, 1146.5, 282.6, 'FILTER', 44, 991); kn(F, 132, 'CUTOFF|RESONANCE|ENVELOPE|KEYBOARD'); t('AMOUNT', 1028, 181); t('AMOUNT', 1104, 181); kn(F, 235, ENV); sec(834, 291, 1146.5, 384.6, 'AMPLIFIER', 68, 991); kn(F, 338, ENV);
  // clock, sequencer, arpeggiator, mode
  sec(241, 288, 447, 382, 'LFO/CLOCK', 72, 344); kn(284, 335, 'FREQUENCY'); sw([336.6, 375.6, 413], 335.6); wave('saw', 337, 308); wave('tri', 375.6, 308); wave('sq', 413, 308); dash('SHAPE', 375.6, 361, 38, 18, 2.6);
  sec(456, 289, 557.6, 382, 'SEQUENCER', 76, 506.6); pair(488, 336, 'SEQ 1', 'SEQ 2'); pair(527, 336, 'RECORD', 'PLAY'); sm('OFF', 507.6, 336); sec(566, 289, 628, 382, 'ARP', 30, 597); pair(596, 336, 'UP', 'UP/DOWN'); sm('OFF', 614.5, 336);
  sec(636.6, 290, 825.5, 383, 'MODE', 40, 731); [['POLY', 'MONO'], ['RETRIG', 'NORMAL'], ['/EXT', 'NORMAL'], ['DRONE', 'OFF']].forEach(([a, b], i) => pair(668 + i * 38, 337, a, b)); sm('REPEAT', 744, 306); sm('GATE', 810, 325); p.led(X(810), Y(337), '#ff3426', false, 1.2, beat(0, 1, 0));
  // output
  p.tri(X(1191), Y(62), W, 1.75); p.din(X(1191), Y(133), 8.2); t('MIDI IN', 1191, 172); kn(1190.5, 235.6, 'MASTER TUNE', M5); p.led(X(1190), Y(286), '#ffb428', true, 1.6, steady); sm('POWER', 1190, 296.5); kn(1190.5, 339, 'VOLUME');
  p.screws('#33363a', [51, 429, 839, 1217].map((x) => [X(x), Y(25)]).concat([48, 428, 838, 1215].map((x) => [X(x), Y(395)])));
});

// ---------------------------------------------------------------- Behringer Neutron
def('behringer-neutron', [424, 136, 24, 94], { body: '#17181a', cheeks: ['#5b2822', 6.5], ppm: 8 }, (p) => {
  const R = '#b8191a', K = '#2c2829', L = '#f0c9c4', { X, Y, W, g, at, t, ln, wave, arcs } = plan(p, 65, 39, 1149, 368, { bg: R, ink: '#f7f3f0' });
  const F = { w: 500, st: 'semi-condensed' }, B = { w: 700, st: 'semi-condensed' }, yel = '#ffb000';
  /** dark artwork inside a shape: draw(add) fills or strokes in panel mm */
  const art = (pts, f, paint) => { g.save(); g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](...at(x, y))); g.closePath(); g.clip(); const xs = pts.map((q) => at(...q)), x0 = Math.min(...xs.map((q) => q[0])), x1 = Math.max(...xs.map((q) => q[0])), y0 = Math.min(...xs.map((q) => q[1])), y1 = Math.max(...xs.map((q) => q[1])); if (f) { g.fillStyle = f; g.fillRect(x0, y0, x1 - x0, y1 - y0); } g.strokeStyle = g.fillStyle = f ? R : K; paint(x0, y0, x1, y1); g.restore(); };
  const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const ovals = (x0, y0, x1, y1) => { let row = 0; for (let y = y0; y < y1 + 2; y += 2.3, row++) for (let x = x0 + (row % 2) * 2; x < x1 + 2; x += 4) { g.beginPath(); g.ellipse(x, y, 1.35, 0.72, -0.9, 0, 7); g.fill(); } };
  const stripes = (x0, y0, x1, y1) => { const m = (x0 + x1) / 2, q = (x1 - x0) / 2; for (let i = -9; i <= 9; i++) { const a = Math.abs(i) / 9, x = m + Math.sign(i) * q * (a ** 1.25), lw = 0.35 + a * 1.5; g.fillRect(x - lw / 2, y0, lw, y1 - y0); } };
  const dots = (x0, y0, x1, y1) => { let row = 0; for (let y = y0 + 0.8; y < y1 + 2; y += 2.9, row++) for (let x = x0 + (row % 2) * 1.8, i = 0; x < x1 + 2; x += 3.6, i++) { g.beginPath(); g.arc(x, y, i % 3 === row % 3 ? 1.5 : 0.95, 0, 7); g.fill(); } };
  const waves = (x0, y0, x1, y1) => { g.lineWidth = 1.05; for (let y = y0 - 2; y < y1 + 3; y += 2.3) { g.beginPath(); for (let x = x0; x <= x1; x += 1) g[x === x0 ? 'moveTo' : 'lineTo'](x, y + Math.sin(x * 0.13 + y * 0.35) * 1.3 + Math.sin(x * 0.31 + y) * 0.4); g.stroke(); } };
  const scales = (f) => (x0, y0, x1, y1) => { g.lineWidth = f; for (let x = x0 - 4, i = 0; x < x1 + 10; x += 7.6, i++) for (const r of [8.6, 6.2, 3.8]) { g.beginPath(); g.arc(x, y1 + 0.5, r, Math.PI, 0); g.stroke(); } };
  const lattice = (x0, y0, x1, y1) => { g.lineWidth = 0.75; for (let y = y0; y < y1 + 3; y += 3.1) for (let x = x0; x < x1 + 3; x += 3.1) { g.strokeRect(x - 0.8, y - 0.8, 1.6, 1.6); g.beginPath(); g.moveTo(x + 0.8, y + 0.8); g.lineTo(x + 2.3, y + 2.3); g.moveTo(x + 2.3, y + 0.8); g.lineTo(x + 0.8, y + 2.3); g.stroke(); } };
  const fan = (dark) => (x0, y0, x1, y1) => { g.lineWidth = dark ? 0.7 : 0.6; for (let i = -14; i < 62; i++) { const y = y0 + i * 2.35; g.beginPath(); g.moveTo(x0, y + (dark ? 12 : 0)); g.lineTo(x1, dark ? y : y + 1.6 + i * 0.16); g.stroke(); } };
  const out = [[72, 107], [76, 103], [303, 102], [350, 49], [421, 49], [421, 399], [72, 399]];
  art([[72, 103], [303, 102], [350, 48], [421, 48], [421, 97], [355.6, 97], [355.6, 399], [347, 399], [347, 183], [72, 183]], K, ovals);
  art(rect(424, 236, 491.6, 266), K, ovals); art(rect(424, 316, 491.6, 351), K, ovals); art(rect(427, 50, 561, 96), 0, stripes); art(rect(568, 49, 779, 97), 0, dots); art(rect(568, 147, 779, 181), 0, waves); art(rect(497, 236, 779, 266), 0, scales(0.7)); art(rect(497, 316, 779, 351), K, scales(0.8)); art(rect(784, 49, 923, 97), 0, lattice); for (const y of [147, 231, 316]) art(rect(784, y, 923, y + 35), 0, stripes);
  art(rect(928, 48, 1087.5, 399), 0, fan(0)); art(rect(1087.5, 48, 1211, 399), K, fan(1));
  // outlines
  ln([...out, out[0]], 0.4, L); const bx = (a, b, c, d, r = 1.6) => p.box(X(a), Y(b), X(c), Y(d), { s: L, lw: 0.4, r }); bx(73.5, 183, 347, 396); bx(355.6, 97, 418, 396);
  bx(424, 48, 564, 232); bx(427.6, 96.6, 561, 230); bx(567, 48, 779, 232); bx(495.6, 235, 779, 399); bx(423, 235, 491.6, 399); bx(783.5, 48, 923, 399); bx(927.5, 47, 1211.5, 400);
  for (const [a, c, ys] of [[570, 777, [96.6, 182]], [498, 777, [265.6, 351.6]], [426, 489.5, [265.6, 351.6]], [786, 921, [96.6, 182, 266, 351.6]]]) for (const y of ys) ln([[a, y], [c, y]], 0.35, L); for (const [a, c, ys] of [[568, 779, [145]], [496, 779, [315]], [423, 491.6, [314]], [784, 923, [145, 230, 314]]]) for (const y of ys) ln([[a, y], [c, y]], 0.35, L);
  // white tabs
  const tab = (s, x, y, w, h = 13, size = 3.6, c = R) => { p.box(X(x - w / 2), Y(y - h / 2), X(x + w / 2), Y(y + h / 2), { f: W, r: 0.9 }); t(s, x, y + 0.4, size, { ...B, c }); };
  [['DELAY', 673, 137, 43], ['OVERDRIVE', 673, 222, 66], ['ENVELOPE 1', 637, 306.5, 74], ['ENVELOPE 2', 637, 391, 74], ['OUTPUT', 816.5, 137, 50], ['SAMPLE & HOLD', 853.5, 221.6, 90], ['SLEW RATE LIMITER', 853.5, 306.5, 109], ['ATTENUATORS', 853.5, 391, 83], ['LFO', 493.6, 222.6, 28], ['VCF', 386, 391, 31], ['OSC 1', 142.6, 391, 35], ['OSC 2', 278.6, 391, 35], ['OCTAVE', 209.6, 176.6, 48]].forEach((q) => tab(...q));
  // logo
  p.tri(X(114.6), Y(72), W, 1.3); g.save(); g.font = '800 expanded 8.2px "Archivo Variable", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = W; g.fillText('NEUTRON', ...at(218, 73.5), 49); g.restore(); p.box(X(149), Y(83.5), X(286), Y(92.5), { s: K, lw: 0.35, r: 1.6 }); t('ANALOG SYNTHESIZER', 217.5, 88.4, 2.3, { w: 600, st: 'expanded', c: K });
  { const [x, y] = at(296, 69.6); g.strokeStyle = W; g.lineWidth = 0.4; for (const a of [0.5, 1.55, 2.6]) { g.beginPath(); g.ellipse(x, y, 5.6, 2, a, 0, 7); g.stroke(); } p.dot(X(296), Y(69.6), 1.1, W); }
  // knobs with a printed ring of ticks
  const kb = (x, y, s, d = 14, dy = 27, size = 3.3) => { const [cx, cy] = at(x, y), r = d / 2 + 1.7; arcs(x, y, r + 0.5, -145, 145, 0.35); g.strokeStyle = W; for (let i = 0; i <= 10; i++) { const a = ((-145 + i * 29) * Math.PI) / 180; g.lineWidth = i % 5 ? 0.5 : 0.8; g.beginPath(); g.moveTo(cx + Math.sin(a) * (r - 1.1), cy - Math.cos(a) * (r - 1.1)); g.lineTo(cx + Math.sin(a) * (r + 0.5), cy - Math.cos(a) * (r + 0.5)); g.stroke(); } p.k(X(x), Y(y), `lobe:${d}`); if (s) t(s, x, y + dy, size, F); };
  kb(141.6, 165.6, 'TUNE', 23, 46); kb(278, 165.6, 'TUNE', 23, 46); kb(209.6, 126.6, 'OSC MIX', 13.4); const col = (y, l) => l.forEach(([x, s]) => kb(x, y, s));
  col(97, [[386, 'FREQ'], [529, 'RATE'], [601, 'TIME'], [673, 'REPEATS'], [745, 'MIX'], [817.5, 'VOLUME']]); col(182, [[386, 'RESO'], [601, 'DRIVE'], [673, 'TONE'], [745, 'LEVEL'], [817.5, 'RATE'], [889.5, 'GLIDE']]);
  const AD = [[529, 'A'], [601, 'D'], [673, 'S'], [745, 'R']]; col(266.6, [[141.6, 'SHAPE'], [278, 'SHAPE'], [386, 'MOD DEPTH'], [457.6, 'NOISE'], ...AD, [817.5, 'SLEW'], [889.5, 'PORTA TIME']]); for (const x of [141.6, 278]) { arcs(x, 351, 12.4, 48, 132, 1.1); arcs(x, 351, 12.4, 228, 312, 1.1); arcs(x, 351, 14.8, 55, 125, 0.7, K); arcs(x, 351, 14.8, 235, 305, 0.7, K); } col(351, [[141.6, 'WIDTH'], [278, 'WIDTH'], [386, 'ENV DEPTH'], [457.6, 'VCA BIAS'], ...AD, [817.5, '1'], [889.5, '2']]);
  // the big LFO knob with its five shapes
  for (const [a, b] of [[-27, 27], [34, 84], [96, 142], [-84, -34], [-142, -96]]) arcs(493.6, 168, 13.8, a, b, Math.abs(a + b) < 1 ? 3.2 : 1.9); p.k(X(493.6), Y(168), 'lobe:20'); t('SHAPE', 493.6, 209.5, 3.3, F);
  // lights, buttons and small symbols
  const sym = (k, x, y) => { p.ring(X(x), Y(y), 2.35, W, 0.4); wave(k, x, y, 0.62, 0.4); }, lamp = (x, y, on, c = yel, m = steady, r = 1.05) => p.led(X(x), Y(y), c, on, r, m), bt = (x, y, c, lit, s, dx = 0, dy = 21) => { p.b(X(x), Y(y), 7, 7, { c, lit: lit || 0, t: 3, frame: '#101113', m: steady }); if (s) t(s, x + dx, y + dy, 3.2, F); };
  sym('ramp', 493.6, 116); sym('tri', 445, 155.5); sym('sq', 542, 155.5); sym('sine', 464.6, 211.5); sym('saw', 522.6, 211.5); lamp(493.6, 135, 1); for (const [x, y] of [[460, 160.6], [528, 160.6], [473, 200.6], [515, 200.6]]) lamp(x, y, 0);
  lamp(494, 80.6, 1, '#3a4dff', lfo(8), 1.25); lamp(853, 164.5, 1, '#3a4dff', beat(0, 2, 0.05), 1.25); lamp(853.5, 79.5, 0); lamp(637.5, 164.5, 0);
  bt(341.6, 97, '#9fb0c4', 0, 'MODE', 0, 19); bt(387, 227.5, '#9fb0c4', 0); t('KEY', 409, 223.5, 2.5, B); t('TRK', 409, 231.5, 2.5, B); bt(189.6, 276, '#9fb0c4', 0, 'RANGE', 0, 19); bt(230.6, 276, '#9fb0c4', 0, 'RANGE', 0, 19); bt(209.6, 318.6, '#6fe6ff', 0.9, 'OSC SYNC', 0, 18.5); bt(209.6, 358, '#6fe6ff', 0.9, 'PARAPHONIC', 0, 18.5); bt(458, 97, '#6fe6ff', 0.9, 'KEY SYNC', 0, 19);
  ['hp', 'tri', 'lp'].forEach((k, i) => { const y = 129 + i * 17.7; ln([[341, y], [353, y]], 0.4); lamp(341, y, !i); sym(k, 357, y); });
  [8, 16, 32].forEach((n, i) => { const y = 202.6 + i * 21.2; lamp(192.6, y, 1); lamp(226.6, y, 1); t(String(n), 209.6, y, 3.4, F); });
  ['pul', 'sq', 'saw', 'tri', 'sine'].forEach((k, i) => { const y = 223.6 + i * 21.4; for (const [x, sx, e, on] of [[108, 93, 117, [2, 3]], [312, 327, 303, [1, 2]]]) { ln([[sx, y], [e, y]], 0.35); sym(k, sx, y); lamp(x, y, on.includes(i)); } }); ln([[117, 223.6], [117, 309.2]], 0.35); ln([[303, 223.6], [303, 309.2]], 0.35);
  for (const x of [141.6, 278]) { p.box(X(x - 20), Y(306), X(x + 20), Y(319), { s: W, lw: 0.4, r: 1 }); t('3340 VCO', x, 312.8, 2.6, B); } ln([[206, 254], [206, 302]], 0.35); ln([[213, 254], [213, 302]], 0.35);
  p.din(X(889.5), Y(97), 8); t('MIDI IN', 889.5, 128.5, 3, F);
  // patch field
  p.box(X(997), Y(47.5), X(1018), Y(63), { f: R, s: L, lw: 0.4, r: 1 }); t('IN', 1007.5, 55.5, 3.6, B); tab('OUT', 1148, 55, 32, 15);
  const IN = ['OSC 1|OSC 2|OSC 1+2|INVERT IN', 'SHAPE 1|SHAPE 2|PW 1|PW 2', 'VCF IN|FREQ MOD|RES|OD IN', 'VCA IN|VCA CV|DELAY IN|DELAY TIME', 'E. GATE 1|E. GATE 2|S&H IN|S&H CLOCK', 'LFO RATE|LFO SHAPE|LFO TRIG|MULT', 'ATT 1 IN|ATT 1 CV|ATT 2 IN|SLEW IN', 'SUM 1 [A]|SUM 1 [B]|SUM 2 [A]|SUM 2 [B]'], OUT = ['OSC 1|OSC 2|OSC MIX', 'VCF 1|VCF 2|OVERDRIVE', 'VCA|OUTPUT|NOISE', 'ENV 1|ENV 2|INVERT', 'LFO|LFO UNI|S&H', 'MULT 1|MULT 2|MIDI GATE', 'ATT 1|ATT 2|SLEW', 'SUM 1|SUM 2|ASSIGN'];
  IN.forEach((r, i) => { const y = 92 + i * 37.8; r.split('|').forEach((s, k) => { const x = 949.5 + k * 40, w = 5 + s.length * 3.7; p.box(X(x - w / 2), Y(y + 14.5), X(x + w / 2), Y(y + 22.5), { f: R, r: 0.5 }); t(s, x, y + 18.7, 2.05, B); }); OUT[i].split('|').forEach((s, k) => { const x = 1108.5 + k * 39.3; tab(s, x, y + 18.5, 6 + s.length * 3.5, 7.6, 2.05); }); p.j([949.5, 989.5, 1029.5, 1069.5, 1108.5, 1147.8, 1187].map(X), Y(y), '', { r: 4.1, hex: 2 }); [...r.split('|').map((s) => `${s} in`), ...OUT[i].split('|').map((s) => `${s} out`)].forEach((s, k, a) => { const j = p.jacks.at(k - a.length); j.lab = s; }); });
  p.screws('#1d1e20', [88, 515, 760, 1190].flatMap((x) => [[X(x), Y(50)], [X(x), Y(397)]]));
});

// ---------------------------------------------------------------- Behringer Toro
def('behringer-toro', [424, 136, 24, 97], { body: '#141517', cheeks: ['#9a5626', 6], ppm: 8 }, (p) => {
  const BG = '#151618', G = '#4b5458', { X, Y, W, E, g, at, t, ln, arcs, mark, vert } = plan(p, 54, 42, 1166, 374, { bg: BG }), box = (a, b, c, d, o) => p.box(X(a), Y(b), X(c), Y(d), o);
  // knob with long ticks, numbered 0, 5 and 10
  const kb = (x, y, d, r) => { const [cx, cy] = at(x, y); g.strokeStyle = W; g.lineWidth = 0.4; for (let i = 0; i <= 10; i++) { const a = ((-150 + i * 30) * Math.PI) / 180, sx = Math.sin(a), sy = -Math.cos(a); g.beginPath(); g.moveTo(cx + sx * r, cy + sy * r); g.lineTo(cx + sx * (r + 2.6), cy + sy * (r + 2.6)); g.stroke(); if (i % 5 === 0) p.txt(String(i), ((cx + sx * (r + 4.8)) * 100) / p.w, ((cy + sy * (r + 4.6)) * 100) / p.l, 2.7, E); } p.k(X(x), Y(y), `lobe:${d}`); };
  // volume and filter
  for (const [a, b, c, d, i, j, k, l, s, m] of [[77.6, 65.6, 236, 289.6, 82.6, 70.6, 231.6, 246, 'VOLUME', 157.6], [1037.5, 68, 1196, 293.6, 1043.5, 73.6, 1191, 249.6, 'FILTER', 1117]]) { box(a, b, c, d, { f: G, r: 4 }); box(i, j, k, l, { f: BG, r: 2.8 }); t(s, m, (l + d) / 2 + 1, 5, E); }
  kb(157.6, 188, 25, 13.8); kb(1118, 191, 25, 13.8); p.din(X(112), Y(98.6), 8); t('MIDI IN', 112, 127, 2.4, E); p.j(X(212.6), Y(92), '', { r: 4.2, hex: 2 }); arcs(213, 116, 1.7, -100, 100, 0.5); for (const x of [208.4, 217.6]) p.dot(X(x), Y(117.5), 0.75, W);
  p.j([1075, 1118, 1161.5].map(X), Y(95), '', { r: 4.2, hex: 2 }); [['PITCH', 1075], ['FILTER', 1118], ['GATE', 1161.5]].forEach(([s, x], i) => { mark(x, 77.5, -1); t(s, x, 113, 2.4, E); if (i < 2) t('CV', x, 121, 2.4, E); });
  // programmed preset
  box(267.5, 66.5, 1007, 290, { s: G, lw: 1.7, r: 4 }); kb(326, 126.6, 18.5, 10.2); kb(326, 229, 18.5, 10.2); t('TUNE', 326, 174.5, 3, E); t('BEAT', 326, 276.5, 3, E);
  t('PROGRAMMED PRESET', 645, 96, 4.4, E); const cr = (pts) => ln(pts, 0.6); cr([[534, 96], [442, 96], [438, 99], [438, 117]]); cr([[757, 96], [851, 96], [855, 99], [855, 117]]);
  const TY = [135, 152.2, 169.4, 186.6, 203.8, 221], sl = (x, c) => { box(x - 5, 121, x + 5, 236, { f: '#030303', r: 1.8 }); TY.forEach((y) => ln([[x + 9.5, y], [x + 24, y]], 0.4)); const y = 215 - ((x * 7) % 61); p.b(X(x), Y(y), 2.4, 5, { c: '#24262a', t: 5, frame: '#030303' }); p.led(X(x), Y(y), c, true, 0.5, steady, 5.2); };
  sl(386, '#f4fbff'); t('GLIDE', 386, 262, 3, E); p.slide(X(436.6), Y(178), { w: 5, h: 12, c: '#3b3e42', rnd: 1 }); vert('LO', 424.5, 205, 2.5); vert('MED', 424.5, 180, 2.5); vert('HI', 424.5, 153, 2.5); vert('OCTAVE', 449.5, 178, 2.5);
  'B-MIX-A|OSC B FREQ|ATTACK|SUSTAIN LEVEL|DECAY|CUTOFF|EMPHASIS|CONTOUR AMOUNT|CONTOUR ATTACK|CONTOUR DECAY'.split('|').forEach((s, i) => { const x = 477.6 + i * 41.9; sl(x, i > 1 && i < 5 ? '#ff2a1c' : '#f4fbff'); vert(s, x - 11.5, 179, s.length > 12 ? 2.45 : 2.6); });
  [10, 8, 6, 4, 2, 0].forEach((n, i) => t(String(n), 888, TY[i], 2.7, E)); for (const [a, b, s] of [[561.4, 645.2, 'VOLUME'], [687, 854.7, 'FILTER']]) { cr([[a, 240], [a, 251], [a + 4, 254], [b - 4, 254], [b, 251], [b, 240]]); t(s, (a + b) / 2, 263, 3, E); }
  p.tri(X(949), Y(140), W, 1.85); g.save(); g.fillStyle = W; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 8.4px "Marker Felt", "Comic Sans MS", cursive'; g.fillText('Toro', ...at(937, 232), 17); g.restore();
  p.poly([[939, 208], [941, 211.5], [947, 210.5], [950, 208.5], [958, 211], [966, 215], [973, 214], [977, 209], [981, 206], [985, 206.5], [985, 209.5], [981, 209.5], [979, 213], [976, 217.5], [975, 224], [977, 230], [975, 240], [971, 240], [971.5, 232], [968, 228], [962, 230], [958, 227], [952, 226], [948, 222.5], [943, 221.5], [942, 217], [938, 213]].map(([x, y]) => [X(x), Y(y)]), W);
  // foot switch rows
  for (const [a, c, y] of [[78, 710, 306], [725.5, 1196, 308]]) box(a, y, c, y + 86.5, { f: G, s: W, lw: 0.85, r: 4 });
  [['VARIABLE', 157.6, 1, 0.75], ['TORO', 317, 0], ['TUBA', 477, 0], ['BASS', 637, 0], ['GLIDE', 797, 1], ['DECAY', 957, 1], ['OCTAVE', 1117, 1]].forEach(([s, x, r, on]) => { p.b(X(x), Y(342.5), 12.6, 12.6, { c: '#0b0b0c', t: 2.2, frame: '#050506', m: steady }).b(X(x), Y(342.5), 10, 10, { c: r ? '#d4202c' : '#cdd6db', t: 3.6, lit: on || 0, m: steady, frame: '#050506' }); t(s, x, 371.5, 3, E); });
  for (const x of [157.6, 317, 477, 637]) p.dot(X(x), Y(382.5), 0.9, W); t('PRESETS', 397, 383, 4, E); for (const [a, b] of [[165, 309], [325, 351], [443, 469], [485, 629]]) ln([[a, 382.5], [b, 382.5]], 0.5);
  p.screws('#2c2e31', [77, 470, 805, 1196].flatMap((x) => [[X(x), Y(53)], [X(x), Y(405)]]));
});

// ---------------------------------------------------------------- Behringer Wasp Deluxe
def('behringer-wasp-deluxe', [374, 136, 24, 87], { body: '#1b1c1d', cheeks: ['#33272a', 6.8], ppm: 9 }, (p) => {
  const BG = '#292b2d', { X, Y, W, T, E, g, at, t, ln, wave, around, arcs, mark } = plan(p, 57, 39, 1166, 428, { bg: BG, ink: '#d6a536' }), M = { w: 700, st: 'semi-expanded' }, lb = (s, x, y, size = 2.9) => t(s, x, y, size, M);
  // frame and dividers
  p.box(X(65.6), Y(48.6), X(1216.6), Y(458), { s: W, lw: 1.1, r: 4 }); const v = (x, a, b) => ln([[x, a], [x, b]], 1.05), hz = (y, a, b) => ln([[a, y], [b, y]], 1.05); hz(140, 65.6, 1216.6); hz(160.4, 65.6, 1216.6); v(283, 48.6, 140); v(162, 140, 458); v(449, 140, 259); v(449, 345, 441); v(641, 140, 336); v(833, 140, 336); v(1120, 140, 458); hz(298, 833, 1120);
  for (let x = 641; x < 833; x += 9.6) hz(336, x, Math.min(833, x + 6)); for (let y = 336; y < 455; y += 9.6) v(737, y, y + 6);
  [['KEYBOARD', 113.6], ['OSCILLATORS', 305.6], ['CONTROL OSC', 545], ['FILTER', 737], ['ENVELOPE GENERATORS', 976.5], ['OUTPUT', 1168]].forEach(([s, x]) => t(s, x, 150.8, s === 'KEYBOARD' ? 3.5 : 3.9, E));
  // top row
  p.box(X(74), Y(83), X(113), Y(118), { f: '#c9ccce', r: 0.6 }).box(X(77.5), Y(86.5), X(109.5), Y(114.5), { f: '#0b0b0c', r: 1 }).box(X(83), Y(94), X(104), Y(107), { f: '#2a2c2e' }); ln([[79, 71], [107, 71]], 0.6); ln([[86, 71], [91, 66], [97, 66]], 0.5); ln([[90, 71], [95, 76], [101, 76]], 0.5); p.dot(X(80), Y(71), 0.9, W).dot(X(98), Y(66), 0.6, W); mark(108, 71, 1);
  p.din([161.6, 231].map(X), Y(100.6), 8.2); lb('MIDI IN', 163, 63); lb('MIDI THRU', 231, 63); p.j([353.6, 401.6, 449.6, 1120].map(X), Y(100.6), '', { r: 4.2, hex: 2 }); [['OSC1', 353.6], ['OSC2', 401.6], ['EXT', 449.6], ['MAIN', 1119]].forEach(([s, x], i) => { lb(s, x, 71.6, 2.7); mark(x, i === 2 ? 81 : 62.5, i === 2 ? -1 : 1); }); lb('AUDIO', 449.6, 125, 2.7); lb('AUDIO', 1120, 125, 2.7); lb('POWER', 1167, 71.6, 2.7); p.led(X(1167), Y(101), '#ffcf5a', true, 1.3, steady);
  /** the insect, seen from above; k = size, a = turn */
  const wasp = (x, y, k, a) => { g.save(); g.translate(...at(x, y)); g.rotate(a); g.scale(k, k); g.strokeStyle = g.fillStyle = W; g.lineCap = 'round'; const el = (cx, cy, rx, ry, r, f) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, r, 0, 7); f ? g.fill() : g.stroke(); }; g.lineWidth = 0.32; for (const s of [-1, 1]) { el(s * 5.6, 1.2, 5.4, 1.7, s * 0.55, 0); el(s * 4, 3.4, 3.4, 1.1, s * 0.95, 0); for (const f of [0.25, -0.35]) { g.beginPath(); g.moveTo(s * 1.4, -0.6); g.lineTo(s * 9.6, 3.2 + f * 3); g.stroke(); } g.lineWidth = 0.5; for (const [mx, my, ex, ey] of [[3, -4.4, 4.6, -7], [3.6, -2.2, 6.2, -3.6], [2.4, 3.6, 3.4, 8]]) { g.beginPath(); g.moveTo(s, -1.4); g.lineTo(s * mx, my); g.lineTo(s * ex, ey); g.stroke(); } g.lineWidth = 0.35; g.beginPath(); g.moveTo(s * 0.5, -5); g.quadraticCurveTo(s * 1.2, -7, s * 2.6, -8); g.stroke(); g.lineWidth = 0.32; } el(0, -1.6, 1.6, 2.1, 0, 1); el(0, -4.4, 1.35, 1, 0, 1); g.beginPath(); g.moveTo(-1.7, 1.4); g.quadraticCurveTo(-2.1, 5, 0, 8.6); g.quadraticCurveTo(2.1, 5, 1.7, 1.4); g.quadraticCurveTo(0, 0.2, -1.7, 1.4); g.fill(); g.strokeStyle = BG; g.lineWidth = 0.42; for (const y of [2.6, 4, 5.4, 6.6]) { g.beginPath(); g.moveTo(-2, y); g.quadraticCurveTo(0, y + 0.8, 2, y); g.stroke(); } g.restore(); };
  wasp(587, 92, 1.32, 0.55); wasp(901, 78, 0.88, 0.75);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '800 semi-expanded 15.6px "Archivo Variable", sans-serif'; g.translate(...at(737, 108)); for (const [c, l] of [[W, 4.3], [BG, 2.9], [W, 1.1]]) { g.strokeStyle = c; g.lineWidth = l; g.strokeText('WASP', 0, 0, 50); } g.fillStyle = W; g.fillText('WASP', 0, 0, 50); g.font = '800 semi-expanded 7.6px "Archivo Variable", sans-serif'; g.translate(((902 - 737) * p.w) / 1166, ((122 - 108) * p.l) / 428); g.lineWidth = 0.7; g.strokeStyle = W; g.strokeText('DELUXE', 0, 0, 32); g.fillText('DELUXE', 0, 0, 32); g.restore();
  p.tri(X(1034.6), Y(87), W, 1.6);
  // knobs: a ring of dots, printed choices, or a bend arc
  const ring = (x, y) => { const [cx, cy] = at(x, y); g.fillStyle = W; for (let i = 0; i <= 24; i++) { const a = ((-150 + i * 12.5) * Math.PI) / 180; if (i % 24) { g.beginPath(); g.arc(cx + Math.sin(a) * 10.2, cy - Math.cos(a) * 10.2, 0.62, 0, 7); g.fill(); } } around(x, y, ['', ''], 300, 9.4, 2, T, 2.2); }, kb = (x, y, s, f = ring) => { f(x, y); p.k(X(x), Y(y), 'disc'); (s || '').split('|').forEach((q, i) => lb(q, x, y + 39.5 + i * 9.5)); };
  const pick = (list, arc) => (x, y) => around(x, y, list, arc, 9.3, 2.8, M, 1.9), bend = (x, y) => { arcs(x, y, 11, -78, -9, 0.6); arcs(x, y, 11, 9, 78, 0.6); lb('0', x, y - 34, 2.9); for (const s of [-1, 1]) { mark(x + s * 34, y - 3, -1.6); lb(s < 0 ? '−' : '+', x + s * 30, y + 20, 4); } around(x, y, ['', ''], 60, -11.6, 2, T, 1.8); };
  const FT = pick(['32', '16', '8', '4', '2'], 116), SHP = pick(['OFF', ':saw', ':sq', 'ENH'], 100);
  kb(114.6, 209, 'BEND', bend); p.k(X(113.6), Y(297), 'pot:7.5'); lb('TUNE', 114, 321); kb(114.6, 384, 'GLIDE'); for (const y of [209, 384]) { kb(209.6, y, 'FT', FT); kb(401.6, y, '', SHP); } kb(305.6, 209); lb('10', 282.6, 248.6); lb('50', 327, 248.6); lb('WIDTH %', 305.6, 258); kb(305.6, 384, 'PITCH');
  lb('MIX', 205.6, 298); kb(257.6, 298, 'OSC 1'); kb(353.6, 298, 'OSC 2'); kb(449.6, 298, 'EXT'); ln([[297, 298], [314, 298]], 0.7); ln([[393, 298], [410, 298]], 0.7); ln([[489, 298], [497.6, 298], [497.6, 345]], 0.7);
  kb(497.6, 209, 'FREQ'); kb(593, 209, 'PITCH|MOD'); kb(497.6, 384, 'NOISE|SIGNAL'); kb(593, 384, '', pick([':sine', ':ramp', ':saw', ':sq', 'NOISE', 'RND', null], 180));
  kb(689, 209, 'FREQ'); kb(785, 209, "'Q'"); kb(737, 298, '', pick(['LO', 'BAND', 'NOTCH', 'HI'], 100)); kb(689, 384, '', bend); kb(785, 384, '', bend); p.box(X(676), Y(418), X(797), Y(428), { f: BG }); lb('FILTER CONTROL', 736.6, 423.5); for (const [a, b] of [[593, 689], [881, 785]]) { ln([[a, 430], [a, 442.5], [b, 442.5], [b, 435]], 0.7); mark(b, 435, 1.6); }
  kb(880.5, 209, 'ATTACK'); kb(976.5, 209, 'DECAY'); kb(1072.5, 209); lb('REPEAT', 1044, 256, 2.6); lb('SUSTAIN', 1089, 246.5, 2.6); lb('LEVEL', 1096, 255, 2.6); lb('HOLD', 928, 254.5, 2.7); p.t(X(929), Y(273)); p.txt('VCA ENV', X(841.5), Y(286.5), 3, { ...M, a: 'left' }).txt('CONTROL ENV', X(841.5), Y(310.5), 3, { ...M, a: 'left' }); kb(880.5, 384, 'ATTACK'); kb(976.5, 384, 'DECAY'); kb(1072.5, 384); lb('REPEAT', 1044, 431, 2.6); lb('DELAY', 1095, 422, 2.6);
  kb(1167.5, 209, 'VOLUME'); p.j(X(1168), Y(298), '', { r: 4.2, hex: 2 }); ln([[1168, 316], [1168, 346]], 0.7); kb(1167.5, 384, 'PHONES');
  p.screws('#26282a', [82, 458, 825, 1200].flatMap((x) => [[X(x), Y(51)], [X(x), Y(455)]]));
});
