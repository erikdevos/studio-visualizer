// Korg MS series, SQ-1 and Kaoss Pads, laid out from straight-on product photos. x and y are positions in those photos.
import * as THREE from 'three';
import { R, beat, chase, cham, discGeo, lfo, rgb, ringGeo, steady } from './kit.js';
import { plan } from './replicas.js';

export const KORGS = {};
const TEN = '0 1 2 3 4 5 6 7 8 9 10', PM = '-5 -4 -3 -2 -1 0 +1 +2 +3 +4 +5', B = { w: 700 }, L = { w: 700, a: 'left' };
const move = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

// ================================================================ MS series
/** The photos look down on the panel, so it gets wider towards the front: [left, right] at the top and at the bottom edge */
const slanted = (p, [l0, r0], [l1, r1], y0, y1, ink, k) => {
  const V = (y) => ((y - y0) * 100) / (y1 - y0), U = (x, y) => { const t = (y - y0) / (y1 - y0), a = l0 + (l1 - l0) * t, b = r0 + (r1 - r0) * t; return ((x - a) * 100) / (b - a); };
  const t = (s, x, y, size = 2.7, o = B) => { s.split('|').forEach((q, i) => p.txt(q, U(x, y), V(y) + (i * size * k * 112) / p.l, size * k, o)); }, ln = (pts, w = 0.35) => p.line(pts.map(([x, y]) => [U(x, y), V(y)]), ink, w * k);
  const box = (a, c, b, d, s) => { ln([[a, c], [b, c], [b, d], [a, d], [a, c]], 0.45); const q = s.split('|'); q.forEach((r, i) => p.txt(r, U(a + 4, c), V((c + d) / 2) + ((i - (q.length - 1) / 2) * 2.25 * k * 100) / p.l, 2.05 * k, L)); };
  const arrow = (x, y, dx, dy) => { const [u, v] = [p.X(U(x, y)), p.Y(V(y))], g = p.g, s = 1.1 * k; g.fillStyle = ink; g.beginPath(); g.moveTo(u + dx * s, v + dy * s); g.lineTo(u - dx * s - dy * s * 0.75, v - dy * s - dx * s * 0.75); g.lineTo(u - dx * s + dy * s * 0.75, v - dy * s + dx * s * 0.75); g.fill(); };
  const jack = (xs, y, labs, dy, below = '') => { const n = labs.split('/'), m = below.split('/'); xs.forEach((x, i) => { p.j(U(x, y), V(y), '', { r: 4.3 * k, hex: 2 }).nm(n[i] || ''); if (n[i]) t(n[i], x, y - dy - (n[i].includes('|') ? dy * 0.36 : 0), 2.05); if (m[i]) t(m[i], x, y + dy + 3, 1.75); }); };
  return { U, V, t, ln, box, arrow, jack };
};
/** left of the keys: ribbed wheel and a push button */
const wheel = (body, dark) => (p) => {
  p.bg(body); const x = p.w * 0.52, y = p.l * 0.34, r = 17, w = 10; p.box(((x - 7) * 100) / p.w, ((y - 17) * 100) / p.l, ((x + 7) * 100) / p.w, ((y + 17) * 100) / p.l, { f: '#060607', r: 1 });
  const m = p.at(x - w / 2, y).multiply(move(0, 0, -6)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)); p.solid.add(discGeo(r, w), m, rgb(dark));
  for (let i = 0; i < 26; i++) p.solid.add(cham(1.6, w - 0.6, 0.8, 0.2), p.at(x, y).multiply(move(0, 0, -6)).multiply(new THREE.Matrix4().makeRotationX((i / 26) * Math.PI * 2)).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)).multiply(move(0, 0, r - 0.3)), rgb(dark, 1.6));
  const bx = p.w * 0.3, by = p.l * 0.68; p.metal.add(ringGeo(5, 2.6, 2.2), p.at(bx, by), rgb('#c9c5bb')); p.solid.add(discGeo(2.6, 6), p.at(bx, by), rgb('#141416'));
};
const screw = (p, P, pts) => pts.forEach(([x, y]) => { p.metal.add(discGeo(2.6, 0.7), p.at(p.X(P.U(x, y)), p.Y(P.V(y))), rgb('#8f9092')); });
const waves = (p, P, ink, k) => (kind, x, y) => { const S = { saw: '-3,1 -3,-1 3,1', tri: '-3,1 0,-1 3,1', sq: '-3,1 -3,-1 0,-1 0,1 3,1', pul: '-3,1 -3,-1 -1.6,-1 -1.6,1 3,1', noise: '-4,0 -3,0 -2,-1 -1,1 0,-1 1,1 2,-1 3,0 4,0' }[kind].split(' ').map((q) => q.split(',').map(Number)); p.line(S.map(([a, b]) => [P.U(x, y) + (a * 0.62 * k * 100) / p.w, P.V(y) + (b * 1.05 * k * 100) / p.l]), ink, 0.35 * k); };

const ms20 = ({ bg, ink, knob = '#1c1d1f', mark = '#f4f4f1' }) => (p) => {
  const k = p.w / 471, P = slanted(p, [82, 1987], [52, 2024], 38, 655, ink, k), { U, V, t, ln, box, arrow, jack } = P, wv = waves(p, P, ink, k); p.bg(bg).ink = ink;
  const K = (d, h) => ({ d: d * k, h: h * k, c: knob, ink: mark, ticks: 0, shape: 'flute', skirt: 0 }), sm = (x, y, lab, ly, nums = TEN) => { p.k(U(x, y), V(y), K(14, 14.5), '', nums ? { nums, numSize: 2 * k } : {}); t(lab, x, ly, 2.35); }, big = (x, y, lab, ly, nums) => { p.k(U(x, y), V(y), K(20, 16.5), '', { nums, numSize: 2.2 * k }); t(lab, x, ly, 2.35); };
  // section lines
  ln([[241, 50], [228, 493]], 0.55); ln([[385, 50], [378, 373]], 0.55); ln([[75, 500], [365, 500]], 0.7); ln([[227, 509], [222, 653]], 0.55); ln([[522, 50], [517, 373]], 0.55); ln([[655, 50], [652, 373]], 0.55); ln([[516, 389], [512, 653]], 0.55); ln([[653, 389], [650, 653]], 0.55); ln([[793, 50], [792, 264]], 0.55); ln([[789, 389], [787, 653]], 0.55); ln([[926, 280], [924, 653]], 0.55); ln([[1060, 280], [1061, 653]], 0.55);
  ln([[371, 653], [377, 381], [791, 381], [792, 271], [1061, 271], [1060, 50]], 0.9); ln([[1190, 50], [1198, 653]], 0.9); ln([[1207, 432], [1991, 432]], 0.8);
  // headings
  t('VOLTAGE CONTROLLED|OSCILLATOR   1', 103, 58, 2.75, L); t('VOLTAGE CONTROLLED|OSCILLATOR   2', 251, 58, 2.75, L); t('VCO MIXER', 457, 58, 2.75); t('VOLTAGE CONTROLLED|HIGHPASS FILTER', 529, 58, 2.65, L); t('VOLTAGE CONTROLLED|LOWPASS FILTER', 662, 58, 2.65, L); t('VOLTAGE CONTROLLED AMPLIFIER', 924, 60, 2.9); t('ENVELOPE|GENERATOR 2', 1085, 59, 2.75, L);
  t('FREQUENCY|MODULATION', 420, 397, 2.3, L); t('CUTOFF FREQUENCY|MODULATION', 543, 397, 2.3, L); t('CUTOFF FREQUENCY|MODULATION', 679, 397, 2.3, L); t('MODULATION|GENERATOR', 820, 290, 2.75, L); t('ENVELOPE|GENERATOR 1', 954, 290, 2.75, L); t('PORTAMENTO', 151, 521, 2.5); t('MASTER TUNE', 302, 521, 2.5);
  // oscillators
  const blank4 = '       '.split(' '); big(163, 152, 'WAVE FORM', 217, blank4.slice(0, 0)); big(312, 152, 'WAVE FORM', 214, blank4.slice(0, 0)); wv('tri', 118, 112); wv('saw', 150, 97); wv('sq', 180, 97); wv('pul', 208, 97); wv('noise', 218, 116); wv('saw', 268, 112); wv('sq', 296, 97); wv('pul', 330, 97); t('RING', 362, 114, 2.1);
  sm(158, 288, 'PW', 335, ' , , , , , , , , , , '.split(',').map((q) => q.trim())); wv('sq', 130, 323); wv('pul', 161, 244); sm(308, 287, 'PITCH', 335, PM); big(152, 418, 'SCALE', 482, []); big(304, 418, 'SCALE', 482, []); [["32'", 113, 378], ["16'", 141, 363], ["8'", 172, 363], ["4'", 198, 380], ["16'", 265, 378], ["8'", 291, 363], ["4'", 322, 363], ["2'", 348, 380]].forEach(([s, x, y]) => t(s, x, y, 2.2)); sm(148, 585, 'TIME', 633); sm(301, 585, '', 633, PM);
  // mixer, filters, modulation
  sm(451, 153, 'VCO 1 LEVEL', 201); sm(450, 299, 'VCO 2 LEVEL', 348); big(588, 155, 'CUTOFF FREQUENCY', 215, TEN); big(724, 155, 'CUTOFF FREQUENCY', 215, TEN); sm(586, 299, 'PEAK', 348); sm(722, 299, 'PEAK', 348); [[447, 'EG1/EXT'], [583, 'EG2/EXT'], [720, 'EG2/EXT']].forEach(([x, s]) => { sm(x, 480, 'MG/T.EXT', 527); sm(x - 2, 583, s, 633); });
  // amplifier, generators
  ln([[853, 153], [898, 153]], 0.4); ln([[950, 153], [973, 153]], 0.4); ln([[898, 134], [898, 173], [950, 153], [898, 134]], 0.45); ln([[923, 203], [923, 166]], 0.4); arrow(923, 166, 0, -1); t('EG 2 & EXT', 924, 211, 2.35);
  p.led(U(857, 375), V(375), '#ff2f3f', true, 1.4 * k, lfo(16)); sm(856, 478, 'WAVE FORM', 527, []); wv('saw', 823, 512); wv('tri', 857, 430); wv('pul', 892, 512); sm(855, 583, 'FREQUENCY', 633);
  [[372, 'DELAY TIME', 423], [480, 'ATTACK TIME', 527], [583, 'RELEASE TIME', 633]].forEach(([y, s, l]) => sm(992, y, s, l)); [[155, 'HOLD TIME', 202], [270, 'ATTACK TIME', 320], [372, 'DECAY TIME', 423], [480, 'SUSTAIN LEVEL', 527], [583, 'RELEASE TIME', 633]].forEach(([y, s, l]) => sm(1121 + y * 0.013, y, s, l));
  // patch panel: the signal flow first, sockets on top (measured in the second photo)
  const o = 902, q = (pts) => ln(pts.map(([x, y]) => [x + o, y]), 0.38), bx = (a, c, b, d, s) => box(a + o, c, b + o, d, s), ar = (x, y, a, b) => arrow(x + o, y, a, b), J = (xs, y, s, b) => jack(xs.map((x) => x + o), y, s, 26, b);
  [[324, 393, 'VOLTAGE|CONTROLLED|OSCILLATOR 1'], [414, 485, 'VOLTAGE|CONTROLLED|OSCILLATOR 2'], [512, 550, 'VCO|MIXER'], [573, 642, 'VOLTAGE|CONTROLLED|HP FILTER'], [664, 733, 'VOLTAGE|CONTROLLED|LP FILTER'], [751, 820, 'VOLTAGE|CONTROLLED|AMPLIFIER']].forEach(([a, b, s]) => bx(a, 70, b, 103, s));
  q([[393, 86], [403, 78], [403, 65], [497, 65], [500, 80], [512, 80]]); q([[485, 93], [512, 93]]); [[550, 573], [642, 664], [733, 751], [820, 845]].forEach(([a, b]) => { q([[a, 87], [b, 87]]); ar(b - 3, 87, 1, 0); });
  [[355, 103], [442, 103], [605, 103], [692, 103], [783, 103]].forEach(([x, y]) => { q([[x, 134], [x, y]]); ar(x, y + 3, 0, -1); }); q([[342, 130], [346, 118], [692, 118]]); q([[355, 108], [355, 124], [440, 124]]); q([[525, 134], [560, 112], [560, 98], [573, 98]]);
  q([[342, 206], [346, 216], [375, 216], [375, 256], [386, 256]]); q([[342, 256], [386, 256]]); q([[455, 256], [484, 256]]); q([[554, 256], [613, 256]]); q([[443, 206], [447, 216], [586, 216], [586, 324], [600, 324]]); q([[605, 206], [609, 216], [694, 216], [694, 266], [723, 266]]); q([[692, 206], [694, 216]]); q([[783, 120], [752, 120], [752, 216], [718, 216], [718, 246], [723, 246]]); q([[792, 256], [826, 256]]);
  q([[657, 273], [660, 324], [738, 324]]); ar(657, 278, 0, -1); q([[786, 273], [790, 324], [957, 324]]); ar(786, 278, 0, -1); q([[415, 324], [415, 376]]); ar(415, 373, 0, 1); q([[345, 392], [385, 392]]); ar(382, 392, 1, 0); q([[456, 392], [488, 392]]); q([[560, 392], [598, 392]]); q([[630, 392], [669, 392]]); q([[628, 340], [628, 356], [614, 362], [614, 380]]); q([[741, 392], [775, 392]]); q([[845, 392], [883, 392]]);
  q([[990, 256], [990, 283]]); ar(990, 262, 0, -1); q([[990, 298], [990, 324]]); q([[957, 324], [1028, 324]]); q([[953, 256], [920, 256], [920, 218], [900, 218]]); q([[889, 290], [920, 290], [920, 256]]); ar(900, 218, -1, 0); t('VCO 1', 882 + o, 218, 1.95); t('VCO 2', 824 + o, 310, 1.95); q([[889, 306], [845, 310]]);
  bx(386, 239, 455, 273, 'MODULATION|GENERATOR'); bx(613, 239, 683, 273, 'ENVELOPE|GENERATOR|1'); bx(723, 239, 792, 273, 'ENVELOPE|GENERATOR|2'); bx(385, 376, 456, 410, 'SAMPLE|& HOLD'); bx(775, 376, 845, 410, 'NOISE|GENERATOR'); bx(973, 283, 1007, 298, ' KBD');
  const amp = (x, y, w, h, s) => { ln([[x + o, y - h], [x + o, y + h], [x + w + o, y], [x + o, y - h]], 0.45); t(s, x + w * 0.38 + o, y, 1.6); }; amp(598, 392, 32, 16, 'VCA'); amp(402, 490, 33, 15, 'AMP');
  J([341, 443, 525, 605, 692, 785], 167, 'TOTAL/FREQ/EXT SIGNAL IN/CUTOFF FREQ/CUTOFF FREQ/INITIAL GAIN', '-5V→+5V/-5V→+5V/3VPP MAX/-5V→+5V/-5V→+5V/0V→+5V'); J([342, 484, 554, 826, 953, 1026], 256, 'OUT/OUT/OUT/REV OUT/VCO 1+2|CV IN/KBD|CV OUT'); J([889], 290, 'VCO 2|CV IN'); J([415, 557, 628, 738, 957, 1028], 324, 'CLOCK/REV OUT/CONTROL|INPUT/EG 1|TRIG IN/TRIG IN/TRIG OUT'); J([345, 488, 560, 669, 741, 883, 960, 1031], 392, 'IN/OUT/IN/OUT/PINK/WHITE//');
  t('EXTERNAL SIGNAL PROCESSOR', 501 + o, 443, 2.6); q([[347, 490], [402, 490]]); q([[435, 490], [526, 490]]); q([[597, 490], [670, 490]]); q([[741, 490], [776, 490]]); q([[909, 490], [1035, 490]]); q([[446, 490], [455, 519], [818, 519], [824, 490], [838, 490]]); ar(835, 490, 1, 0); bx(526, 473, 597, 506, 'BAND PASS|FILTER'); bx(670, 473, 741, 506, 'F-V|CONVERTER'); bx(838, 473, 909, 506, 'ENVELOPE|FOLLOWER'); t('PEAK', 870 + o, 459, 2.05); p.led([U(870 + o, 443), U(1035 + o, 443)], V(443), '#ff3b2e', false, 0.8 * k, steady);
  J([347, 490, 632, 776, 965, 1035], 488, 'SIGNAL IN/OUT/OUT/F→V|CV OUT/ENV OUT/TRIG OUT'); [[367, 'SIGNAL LEVEL'], [475, 'LOW CUT FREQ'], [585, 'HIGH CUT FREQ'], [693, 'CV ADJUST'], [802, 'THRESHOLD LEVEL']].forEach(([x, s]) => sm(x + o, 583, s, 633));
  // volume and outputs
  p.k(U(912 + o, 138), V(138), K(21, 17), '', { nums: '1 2 3 4 5 6 7 8 9 10', numSize: 2.4 * k }); t('VOLUME', 903 + o, 72, 2.4); t('STANDBY', 930 + o, 197, 2.05); t('ON', 864 + o, 194, 2.05); p.led(U(849 + o, 192), V(192), '#ff2f3f', true, 1.3 * k, steady); q([[960, 87], [990, 87]]); ar(988, 87, 1, 0); jack([1017 + o], 99, 'SIGNAL OUT', 26); t('PHONES', 1018 + o, 135, 2.2); p.j(U(1018 + o, 163), V(163), '', { r: 4.6 * k, hex: 3 });
  p.txt('KORG', U(962 + o, 570), V(570), 11.5 * k, { w: 900, st: 'normal' }).txt('SYNTHESIZER', U(980 + o, 610), V(610), 6.6 * k, { w: 500, st: 'normal' }); screw(p, P, [[97, 106], [79, 588], [1070 + o, 110], [1094 + o, 588]]);
};
const DARK = '#17181a', MS = { keys: 37, ppm: 7, keyColors: ['#f3f2ee', '#17181a'] };
KORGS['korg-ms20-mini'] = { size: [493, 257, 42, 208], verified: true, opt: { ...MS, body: '#1d1e20', cheeks: ['#202123', 9], kd: 108, margin: [30, 3], top: 64, side: wheel('#1d1e20', '#161719') }, draw: ms20({ bg: '#1d1e20', ink: '#dfe0e2' }) };
const fs = (bg, ink, cheek, extra) => ({ body: bg, sw: [bg, cheek], opt: { trim: cheek, cheeks: [cheek, 10.5], side: wheel(cheek, cheek === DARK ? '#161719' : '#d3d3d0'), base: [cheek, 49.5] }, a: { bg, ink, ...extra } });
KORGS['korg-ms20-fs'] = {
  size: [573, 316, 50, 248], verified: true, make: ms20, opt: { ...MS, ppm: 6, kd: 142, margin: [36, 4], top: 76 },
  colors: { Black: fs('#1d1e20', '#dfe0e2', DARK), White: fs('#eeeeec', '#5d6064', '#e6e6e4', { knob: '#ebebe8', mark: '#55585c' }), Blue: fs('#1b2572', '#d9dcea', DARK), Green: fs('#4a4d2b', '#dcdccb', DARK) },
};

KORGS['korg-ms10'] = {
  size: [499, 309, 48, 249], verified: false, opt: { ...MS, keys: 32, start: 5, body: '#1f1e20', cheeks: ['#2a272b', 10], kd: 138, margin: [38, 3], top: 76, side: wheel('#1f1e20', '#161719') },
  draw: (p) => {
    const ink = '#dcdad6', k = p.w / 471, P = slanted(p, [112, 1183], [95, 1197], 48, 447, ink, k), { U, V, t, ln, arrow } = P, wv = waves(p, P, ink, k); p.bg('#1f1e20').ink = ink;
    const K = (d, h) => ({ d: d * k, h, c: '#1a1a1c', ticks: 0, shape: 'flute', skirt: 0 }), sm = (x, y, s, ly, nums = TEN) => { p.k(U(x, y), V(y), K(15.5, 15.5), '', { nums, numSize: 2.1 * k }); t(s, x, ly, 2.5); }, big = (x, y, s, ly, nums) => { p.k(U(x, y), V(y), K(21, 17.5), '', { nums, numSize: 2.3 * k }); t(s, x, ly, 2.5); };
    ln([[354, 62], [352, 258]], 0.6); ln([[467, 62], [465, 258]], 0.6); ln([[107, 266], [580, 266]], 0.8); ln([[581, 62], [578, 438]], 0.6); ln([[694, 62], [693, 438]], 0.9); ln([[236, 272], [230, 438]], 0.8); ln([[351, 272], [346, 438]], 0.6); ln([[465, 272], [462, 438]], 0.6); ln([[103, 352], [226, 352]], 0.45); ln([[700, 389], [1187, 389]], 0.6);
    t('VOLTAGE CONTROLLED OSCILLATOR', 240, 65, 2.9); t('VOLTAGE CONTROLLED|LOWPASS FILTER', 366, 65, 2.8, L); t('VOLTAGE CONTROLLED|AMPLIFIER', 481, 65, 2.8, L); t('ENVELOPE GENERATOR', 637, 65, 2.8); t('PORTAMENTO', 177, 275, 2.4); t('EXTERNAL SIGNAL', 173, 360, 2.4); t('FREQUENCY MODULATION', 292, 275, 2.5); t('CUTOFF FREQUENCY|MODULATION', 376, 275, 2.5, L); t('MODULATION|GENERATOR', 500, 275, 2.8, L);
    big(181, 118, 'SCALE', 163, "32' 16' 8' 4'"); big(298, 118, 'WAVE FORM', 163, []); wv('tri', 266, 97); wv('saw', 286, 84); wv('sq', 312, 84); wv('noise', 333, 97); sm(178, 215, 'PITCH', 248, PM); sm(293, 215, 'PW/PWM', 248, []); big(411, 121, 'CUTOFF FREQUENCY', 163, TEN); sm(406, 217, 'PEAK', 248);
    sm(174, 313, 'TIME', 344); sm(172, 400, 'LEVEL', 432); sm(290, 331, 'MG', 364); sm(288, 400, 'EG/EXT', 432); sm(405, 331, 'MG', 364); sm(404, 400, 'EG/EXT', 432); p.led(U(484, 284), V(284), '#ff2f3f', true, 1.4, lfo(16)); sm(520, 334, 'WAVE FORM', 366, []); wv('tri', 522, 299); wv('saw', 492, 353); wv('pul', 548, 353); sm(520, 400, 'FREQUENCY', 432);
    [[125, 'HOLD TIME', 155], [200, 'ATTACK TIME', 232], [267, 'DECAY TIME', 298], [336, 'SUSTAIN LEVEL', 365], [400, 'RELEASE TIME', 432]].forEach(([y, s, l]) => sm(636, y, s, l)); ln([[500, 124], [509, 124]], 0.4); ln([[540, 124], [548, 124]], 0.4); ln([[509, 110], [509, 138], [540, 124], [509, 110]], 0.5); ln([[523, 154], [523, 132]], 0.4); t('EG & EXT', 523, 162, 2.4);
    const bx = P.box, q = (a) => ln(a, 0.4); bx(740, 87, 810, 115, 'VOLTAGE|CONTROLLED|OSCILLATOR'); bx(830, 87, 900, 115, 'VOLTAGE|CONTROLLED|LP FILTER'); bx(921, 87, 990, 115, 'VOLTAGE|CONTROLLED|AMPLIFIER'); [[810, 830], [900, 921], [990, 1015]].forEach(([a, b]) => { q([[a, 101], [b, 101]]); arrow(b - 2, 101, 1, 0); });
    [752, 796, 888, 956].forEach((x) => { q([[x, 138], [x, 115]]); arrow(x, 118, 0, -1); }); q([[842, 140], [820, 124], [820, 108], [830, 108]]); q([[752, 180], [752, 200], [888, 200], [888, 172]]); q([[842, 200], [842, 226], [853, 226]]); q([[730, 124], [888, 124]]); q([[730, 124], [730, 260], [751, 260], [751, 278]]); q([[796, 247], [796, 278]]); q([[956, 124], [932, 124], [930, 219]]); q([[888, 247], [888, 279], [1110, 279]]); q([[1003, 245], [1003, 286]]); q([[1038, 232], [1070, 230]]); q([[1038, 300], [1070, 318]]); q([[1100, 187], [1110, 200], [1110, 210], [1056, 210], [1052, 232]]); q([[843, 278], [845, 262], [853, 238]]);
    bx(738, 219, 810, 247, 'MODULATION|GENERATOR'); bx(853, 219, 923, 247, 'ENVELOPE|GENERATOR'); bx(968, 219, 1038, 245, 'KEYBOARD'); bx(968, 286, 1038, 313, 'TRIGGER|DETECTOR'); bx(786, 341, 855, 369, 'NOISE|GENERATOR'); q([[752, 353], [786, 353]]); q([[855, 353], [889, 353]]); q([[958, 353], [992, 353]]);
    P.jack([752, 796, 842, 888, 956], 160, 'FREQ/PWM/EXT SIGNAL IN/CUTOFF FREQ/INITIAL GAIN', 17, '-5V→+5V/-5V→+5V/3VPP MAX/-5V→+5V/0V→+5V'); P.jack([751, 796, 843], 290, 'OUT/OUT/REV OUT', 16); P.jack([752, 889, 958], 352, 'PINK/WHITE/OUT', 17); [[187, 'KBD CV IN'], [230, 'KBD CV OUT'], [273, 'TRIGGER IN'], [319, 'TRIGGER OUT']].forEach(([y, s]) => { P.jack([1083], y, '', 0); t(s, 1112, y, 2.1, L); });
    p.k(U(1056, 112), V(112), K(22, 18), '', { nums: '1 2 3 4 5 6 7 8 9 10', numSize: 2.4 }); t('VOLUME', 1054, 64, 2.6); t('POWER OFF', 1054, 153, 2.4); P.jack([1129], 111, 'SIGNAL OUT', 18);
    p.txt('KORG', U(752, 418), V(418), 11, { w: 900, st: 'normal' }).txt('SYNTHESIZER', U(886, 424), V(424), 7.4, { w: 500, st: 'normal' }); screw(p, P, [[119, 95], [106, 402], [1173, 92], [1183, 402]]);
  },
};

// ================================================================ SQ-1
KORGS['korg-sq-1'] = {
  size: [193, 84, 35, 46], verified: true, opt: { body: '#17181a', ppm: 10 },
  draw: (p) => {
    const W = '#eceded', G = '#a3a4a8', { X, Y } = plan(p, 167, 109, 931, 401, { bg: '#1a1b1d', ink: W }), C = { w: 700, st: 'condensed' }, t = (s, x, y, z = 2.9, o = {}) => p.txt(s, X(x), Y(y), z, { ...C, ...o }), ln = (a, c = G, w = 0.28) => p.line(a.map(([x, y]) => [X(x), Y(y)]), c, w);
    p.k(X(282), Y(193), { d: 20.5, h: 16.5, c: '#1c1d1f', ticks: 0, shape: 'flute', skirt: 0, turn: -13 }); t('SEQUENCER MODE', 284, 258, 3.3);
    const arr = (x, y, w, both) => { ln([[x - w, y], [x + w, y]], W, 0.4); for (const s of both ? [-1, 1] : [1]) p.poly([[X(x + s * w), Y(y - 2.8)], [X(x + s * w), Y(y + 2.8)], [X(x + s * (w + 5)), Y(y)]], W); };
    for (const y of [149, 158]) arr(233, y, 6, true); for (const y of [127, 136]) { arr(262, y, 8); arr(292, y, 5); } for (const y of [146, 155]) arr(330, y, 5); ln([[206, 170], [216, 170], [207, 180], [219, 180]], W, 0.45); arr(219, 180, 1); ln([[200, 217], [200, 207], [204, 217], [204, 207], [208, 217], [208, 207], [212, 217], [212, 207], [213, 217], [218, 217]], W, 0.4); arr(219, 217, 1);
    [['CV', 301, 127], ['DUTY', 301, 138], ['CV', 340, 145], ['SLIDE', 340, 156], ['CV', 340, 176], ['DUTY', 340, 187], ['RANDOM', 372, 181], ['RANDOM', 339, 213]].forEach(([s, x, y]) => t(s, x, y, 2.5, { a: 'left' }));
    p.g.strokeStyle = W; ln([[361, 125], [386, 125]], W, 0.4); ln([[368, 125], [374, 120], [379, 120]], W, 0.35); ln([[370, 125], [376, 130], [381, 130]], W, 0.35); p.dot(X(361), Y(125), 0.7, W);
    p.cap(X(435), Y(168), 7.6, 7.6, '', { round: 1, c: '#26272a', edge: '#060607', t: 2.2 }); p.ring(X(435), Y(206), 1.35, W, 0.35).line([[X(435), Y(196)], [X(435), Y(205)]], '#1a1b1d', 1).line([[X(435), Y(197)], [X(435), Y(205)]], W, 0.35);
    p.j([520, 594, 662, 716, 774, 828, 884, 937].map(X), Y(168), '', { r: 4, hex: 3 }); [['littleBits OUT', 520], ['OUT', 606], ['CV - A OUT - GATE', 693], ['CV - B OUT - GATE', 804], ['IN - SYNC - OUT', 916]].forEach(([s, x]) => t(s, x, 205, 2.75)); p.ring(X(582), Y(205), 1.7, W, 0.35); for (const [a, b] of [[-5, 0], [5, 0], [-3.5, 4], [3.5, 4], [0, 5]]) p.dot(X(582 + a), Y(205 + b), 0.25, W);
    t('KORG', 1011, 156, 5.6, { w: 900, st: 'normal' }); t('SQ-1', 978, 187, 4.9, { w: 800, st: 'normal', a: 'left' }); t('STEP SEQUENCER', 1020, 206, 2.35, { w: 500, c: G }); t('A', 396, 249, 6); t('B', 396, 376, 6);
    [['GATE ON/OFF', 273], ['ACTIVE STEP', 293], ['SLIDE', 312], ['STEP JUMP', 331]].forEach(([s, y], i) => { p.bar(X(208), Y(y), 3.2, 2, '#ff4a32', steady, i ? 0 : 1, '#7a1712'); t(s, 223, y, 2.6, { a: 'left' }); });
    const pot = { d: 6.2, h: 11, c: '#a19d96', top: '#c9c4bc', ticks: 0, shape: 'clear' }, pad = (x, y, m, rest, lc = '#ff2848') => p.cap(X(x), Y(y), 11.3, 6.1, '', { c: '#e6e2e4', edge: '#3a1218', t: 1.7, m, rest, lc });
    const xs = R(434.5, 1026.5, 8), run = chase(16, { base: 0.22, prog: 1 }); [[249, 301, 0], [375, 428, 8]].forEach(([yk, yb, s]) => {
      p.k(xs.map(X), Y(yk), pot, '', { m: (i) => chase(16)(i + s, i + s ? 0 : 0.9), mc: '#ff3352' }); xs.forEach((x, i) => pad(x, yb, () => run(i + s, 0.75))); const v = yb + 28;
      ['1V', '2V', '5V', '8V (Hz/V)', 'LINEAR', 'MINOR', 'MAJOR', 'CHROMA'].forEach((q, i) => { t(q, xs[i], v, 2.6, { c: G }); }); [[450, 505], [536, 590], [619, 660], [796, 836], [880, 918], [966, 998]].forEach(([a, b]) => ln([[a, v], [b, v]])); t(`CV ${s ? 'B' : 'A'} RANGE`, 561, v + 14, 2.6, { c: G }); t(`CV ${s ? 'B' : 'A'} BEHAVIOR`, 900, v + 14, 2.6, { c: G });
    });
    pad(324, 301, steady, 0, '#ffffff'); t('MODE', 325, 327, 2.75); t('CLEAR', 323, 341, 2.75, { c: G }); p.k([239, 323].map(X), Y(375), pot, '', { m: (i) => (i ? steady(0, 0.8) : beat(0, 4, 0.12)(0, 0.9)), mc: '#ff3352' }); t('SPEED', 241, 402, 2.75); t('DUTY', 325, 402, 2.75); pad(240, 428, beat(0, 4, 0.35), 0.9); pad(325, 428, steady, 0, '#ffffff');
    p.poly([[X(227), Y(450)], [X(227), Y(462)], [X(238), Y(456)]], W); ln([[238, 464], [244, 447]], W, 0.45); p.box(X(247), Y(451), X(257), Y(462), { f: W }).box(X(293), Y(449), X(353), Y(462), { f: G }); t('FUNCTION', 323, 456, 2.75, { c: '#1a1b1d' }); p.ring(X(320), Y(470), 0.7, G, 0.35).box(X(334), Y(466), X(352), Y(475), { s: G, lw: 0.3 });
    ln([[360, 302], [400, 302]]); ln([[376, 302], [376, 428], [400, 428]]); p.screws('#6d6f72', [[201, 138], [1066, 138], [201, 482], [1066, 482]].map(([x, y]) => [X(x), Y(y)]));
  },
};

// ================================================================ Kaoss Pads
/** brightness of the pad lights in the photo, row by row */
const GRID = ['99090709', '00006000', '93030955', '66660000', '09006079', '00090600', '39003003', '00336357'].map((r) => [...r].map((q) => q / 9));
const RED = '#ff2440', GRN = '#2fe05c', CROWN = (c, cap) => ({ d: 19, h: 13, c, cap, ink: '#1d1c1b', ticks: 0, shape: 'crown', skirt: 0 });
/** metal lever that leans to the right, for the input switches */
const lever = (p, u, v) => { const x = p.X(u), y = p.Y(v); p.metal.add(discGeo(1.5, 11), p.at(x, y).multiply(new THREE.Matrix4().makeRotationY(0.85)), rgb('#d9dadc')); };

/** gold RCA pairs behind; knobs and phone jacks in the front edge. All positions in % of the width */
const ports = (p, rca, knobs, jacks) => {
  const out = (u, v, z, a) => new THREE.Matrix4().multiplyMatrices(p.m, move(p.X(u), -p.Y(v), z)).multiply(new THREE.Matrix4().makeRotationX(a)); for (const u of rca) for (const z of [-9, -22]) p.metal.add(discGeo(4, 8), out(u, -0.4, z, -Math.PI / 2), rgb('#d8b45a'));
  for (const u of knobs) { p.solid.add(discGeo(5, 9), out(u, 99.8, -14, Math.PI / 2), rgb('#17181a')); p.solid.add(cham(0.9, 7, 0.4, 0.05), out(u, 103.4, -9.2, 0), rgb('#f2f2f0')); }
  for (const u of jacks) { p.metal.add(ringGeo(5.4, 3.2, 1.4), out(u, 99.7, -14, Math.PI / 2), rgb('#c79f55')); p.solid.add(discGeo(3.2, 1.1), out(u, 99.7, -14, Math.PI / 2), rgb('#0a0a0b')); }
};
const kp3 = ({ lit, frame, digits, name, cap, crown, left, right, rows, bank, tap }) => (p) => {
  const I = '#b9bbbd', { X, Y, at, g } = plan(p, 119, 73, 1043, 1055, { bg: '#4a4b4d', ink: I }), t = (s, x, y, z = 3.4, o = {}) => s.split('|').forEach((q, i) => p.txt(q, X(x), Y(y + i * 16.5), z, { w: 500, st: 'semi-condensed', ...o }));
  const poly = (pts, c) => p.poly(pts.map(([x, y]) => [X(x), Y(y)]), c), boxed = (s, x, y, w, z = 3) => { p.box(X(x - w / 2), Y(y - 9), X(x + w / 2), Y(y + 9), { s: I, lw: 0.35 }); t(s, x, y, z); }, ln = (a, w = 0.35) => p.line(a.map(([x, y]) => [X(x), Y(y)]), I, w);
  // folded top plate: dark strips left and right, a dark field on top and a sunken pad
  poly([[155, 73], [280, 73], [280, 962], [350, 902], [930, 902], [1000, 962], [1000, 73], [1125, 73], [1125, 960], [1162, 1128], [119, 1128], [155, 960]], '#292a2c'); poly([[280, 73], [322, 95], [322, 403], [350, 435], [350, 902], [280, 962]], '#3f4042'); poly([[1000, 73], [958, 95], [958, 403], [930, 435], [930, 902], [1000, 962]], '#434446'); p.box(X(320), Y(95), X(960), Y(415), { f: '#27282a', r: 3 }); p.box(X(350), Y(433), X(930), Y(902), { f: '#1b1c1d', r: 2 }); poly([[350, 902], [386, 867], [896, 867], [930, 902]], '#3b3c3e');
  // left
  t(left[0], 215, left[0].includes('|') ? 133 : 141); p.k(X(215), Y(228), CROWN(crown, cap)); t(left[1], 216, left[1].includes('|') ? 290 : 306); p.k(X(215), Y(378), CROWN(crown, cap)); if (left[2] === 'FX RELEASE') { boxed(left[2], 217, 461, 90); t('LEVEL', 217, 480); } else t(left[2], 218, 465);
  p.box(X(211), Y(520), X(225), Y(776), { f: '#050506', s: '#4a4a4c', lw: 0.4, r: 1 }); const [sx, sy] = at(215, 535); p.shade(sx + 2, sy + 1, 13); for (const d of [-2, 2]) p.metal.add(cham(20, 3.6, 10, 0.7), p.at(sx, sy + d), rgb('#c4beb4')); const btn = (s, x, y, w, h, on, o = {}) => p.cap(X(x), Y(y), w / 4.967, h / 4.967, s, { c: '#59636f', ink: '#101214', edge: '#0b0c0d', size: 3.3, t: 2.6, lc: '#c9c6ff', m: steady, rest: on, o: { w: 500, st: 'semi-condensed' }, ...o }); btn(left[3], 217, 860, 104, 64, 0.8, { c: '#8b8ea4', size: left[3].length > 5 ? 3.1 : 4.4 });
  // top
  p.txt('KORG', X(400), Y(143), 9.4, { w: 900, st: 'normal' }); name(p, X, Y, at, g, t, I); t('INPUT SELECT', 399, 195, 3.3); t('MIC', 374, 211, 3.3); t('LINE', 424, 211, 3.3); p.box(X(357), Y(228), X(452), Y(270), { f: '#070708', s: '#3b3c3e', lw: 0.6, r: 4.2 }); lever(p, X(410), Y(249)); t('PEAK', 502, 241, 3.2); p.box(X(467), Y(255), X(536), Y(287), { f: '#0b0b0c', r: 0.8 }).led(X(502), Y(273), '#ff5038', true, 1.5, beat(0, 4, 0.25));
  p.box(X(551), Y(210), X(732), Y(289), { f: '#0a0a10', s: '#1b2038', lw: 0.7, r: 0.8 }); p.seg7(X(571), Y(228), digits[0], 5.6, 8.8, 7.7, digits[1], 0, 'rgba(255,255,255,.045)'); p.box(X(746), Y(211), X(815), Y(242), { f: '#060606', r: 1 }).box(X(746), Y(257), X(815), Y(287), { f: '#060606', r: 1 }); for (const q of [p.g, p.e]) { p.txt('PROG', X(781), Y(231), 3.2, { c: q === p.g ? '#f2f2f2' : '#8a8a8a', w: 600 }, q); } t('BPM', 781, 273, 3.2, { c: '#2b2b2c' });
  btn('WRITE', 886, 228, 92, 27, 0.05, { ink: '#c9d2dc', t: 2, size: 3.5 }); btn('SHIFT', 886, 273, 92, 27, 0.05, { ink: '#c9d2dc', t: 2, size: 3.5 }); ln([[338, 300], [560, 300]]); ln([[723, 300], [947, 300]]); t('PROGRAM MEMORY', 641, 301, 3.4);
  const xs = R(374, 907, 8); let x0 = 338; rows.forEach(([s, end]) => { p.box(X(x0), Y(311), X(end), Y(332), { s: I, lw: 0.35 }); x0 = end + 1; void s; }); rows.flatMap(([s]) => s.split(',')).forEach((s, i) => t(s, xs[i], 322, s.length > 9 ? 2.85 : 3.1)); xs.forEach((x, i) => btn(String(i + 1), x, 370, 54, 54, i ? 0.06 : 0.9, { size: 5, lc: i ? '#c9d6ff' : lit, c: i ? '#59636f' : '#8c5a66', ...(i ? {} : tap === GRN ? { c: '#4f8c66' } : {}) }));
  // right
  t('PROGRAM', 1061, 123); t('BPM', 1061, 163); poly([[1062, 131], [1056, 141], [1068, 141]], I); poly([[1062, 155], [1056, 145], [1068, 145]], I); p.box(X(1080), Y(140), X(1094), Y(150), { s: I, lw: 0.35, r: 0.6 }); p.k(X(1064), Y(224), CROWN(crown, cap));
  p.cap(X(1061), Y(380), 17, 17, right[0], { round: 1, c: tap === GRN ? '#3f8a58' : '#a34450', ink: '#1a0c0e', edge: '#0b0c0d', t: 2.8, size: 3.4, m: beat(0, 4, 0.18), rest: 0.8, lc: lit, o: { w: 500 } });
  right.slice(1).forEach(([s, y, w, h, on, over, oy]) => { btn(s, 1061, y, w, h, on, on > 0.5 ? { c: '#8b8ea4' } : {}); if (over) boxed(over, 1061, oy, 90); });
  // the pad itself: coloured light frame around 8 x 8 lights that drift along with the clock
  const f = [X(389), Y(472), X(893), Y(864)]; for (const q of [p.g, p.e]) { p.path(q, p.X(f[0]), p.Y(f[1]), p.X(f[2] - f[0]), p.Y(f[3] - f[1]), 2.6); q.fillStyle = q === p.g ? '#0a0b10' : '#000'; q.fill(); q.strokeStyle = q === p.g ? frame : frame + '88'; q.lineWidth = 1.7; q.stroke(); }
  GRID.forEach((r, j) => r.forEach((b, i) => p.bar(X(423 + i * 62.4), Y(500 + j * 48), 11.4, 8.7, lit, (_, s) => chase(16, { div: 1, prog: 1, base: b * 0.75 })((i * 2 + j) % 16, s), b * 0.85, '#101117')));
  // sample banks and the front edge
  ln([[358, 979], [582, 979]]); ln([[698, 979], [922, 979]]); t(bank[0], 640, 979, 3.5); p.box(X(358), Y(987), X(922), Y(1004), { s: I, lw: 0.35 }); t(bank[1], 640, 996, 3.4); [[411, 'A', '#4f8f63', GRN], [563, 'B', '#a5545f', '#ff3048'], [716, 'C', '#a5545f', '#ff3048'], [868, 'D', '#a89552', '#ffc02e']].forEach(([x, s, c, lc], i) => btn(s, x, 1046, 102, 62, 0.8, { c, lc, size: 5.4, t: 3, m: beat(i * 4, 16, 0.5) }));
  t('PHONES', 187, 1110); t('VOLUME', 296, 1110); t('TRIM', 992, 1110); t('MIC', 1084, 1110); g.strokeStyle = I; g.lineWidth = 0.5; { const [x, y] = at(241, 1102); g.beginPath(); g.arc(x, y, 1.9, Math.PI, 0); g.stroke(); p.box(X(230), Y(1100), X(234), Y(1113), { f: I }).box(X(248), Y(1100), X(252), Y(1113), { f: I }); } ln([[1026, 1096], [1046, 1112]], 0.9); p.dot(X(1026), Y(1096), 1, I); p.box(X(634), Y(1097), X(646), Y(1114), { f: I, r: 0.4 });
  // what sticks out: gold RCA sockets behind, two small knobs in front
  ports(p, [216, 286, 360, 430].map(X), [288, 987].map(X), [187, 1084].map(X));
};
const PAD = { size: [210, 214, 32, 38], verified: true, opt: { body: '#3a3b3d', round: 5, ppm: 8 } };
KORGS['korg-kp3-plus'] = { ...PAD, draw: kp3({
  lit: RED, frame: '#d8404f', digits: ['FLt.1', '#ff2b3f'], cap: '#5a554f', crown: '#cfc7bb', tap: RED, left: ['INPUT|VOLUME', 'FX DEPTH', 'FX RELEASE', 'HOLD'], bank: ['SAMPLE BANK', 'LOOP EDIT'],
  rows: [['CARD,LOAD,SAVE', 564], ['MIDI FILTER,MESSAGE', 717], ['PAD LED', 794], ['USB,EXT.CTRL', 947]],
  right: ['TAP/|RANGE', ['AUTO BPM', 533, 86, 45, 0.7, 'ALIGN', 321], ['PAD|MOTION', 634, 86, 43, 0.06, 'REVERSE', 593], ['MUTE', 735, 86, 43, 0.06], ['SAMPLING', 861, 104, 62, 0.12, 'RESAMPLING', 810]],
  name: (p, X, Y, at, g, t, I) => { p.txt('KAOSS PAD', X(642), Y(140), 6.9, { w: 300, st: 'normal' }); p.line([[X(551), Y(158)], [X(733), Y(158)]], I, 0.35); t('DYNAMIC EFFECT/SAMPLER', 642, 170, 3.4, { w: 700 }); p.txt('KP3+', X(884), Y(143), 5.4, { w: 600, st: 'expanded' }); },
}) };
KORGS['korg-kaossilator-pro-plus'] = { ...PAD, draw: kp3({
  lit: '#45e85c', frame: '#f2cf2e', digits: ['L.000', '#ffd52e'], cap: '#b9bab9', crown: '#eceded', tap: GRN, left: ['INPUT|VOLUME', 'PROGRAM|VOLUME', 'GATE ARP|TIME/SPEED', 'GATE ARP'], bank: ['LOOP RECORDER BANK', 'LOOP LENGTH/LEVEL'],
  rows: [['CARD,LOAD,SAVE', 564], ['MIDI', 641], ['PAD LED', 717], ['UTILITY', 794], ['USB,EXT.CTRL', 947]],
  right: ['TAP|TEMPO', ['SCALE', 531, 86, 45, 0.06, 'NOTE RANGE', 490], ['KEY', 631, 86, 43, 0.06], ['ERASE|LOOP', 732, 86, 45, 0.06, 'DELETE LOOP', 691], ['REC', 859, 104, 62, 0.1]],
  name: (p, X, Y, at, g, t, I) => { const [x, y] = at(676, 138); g.save(); g.fillStyle = '#b3aa96'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'small-caps 500 9px "Palatino", Georgia, serif'; g.fillText('Kaossilator Pro +', x, y, 73); g.restore(); t('DYNAMIC PHRASE SYNTHESIZER / LOOP RECORDER', 654, 160, 2.9, { w: 700 }); void I; },
}) };

// The KP2 of 2002: silver, a clear blue window on top and one big glowing pad
KORGS['korg-kp2'] = {
  size: [204, 207, 34, 40], verified: true, opt: { body: '#9fa1a6', round: 6, ppm: 9, name: (q) => { q.box(28, 22, 72, 62, { f: '#121319', r: 3.2 }); } },
  draw: (p) => {
    const I = '#1c1d22', { X, Y, g } = plan(p, 497, 90, 668, 592, { bg: '#a2a4a9', ink: I }), t = (s, x, y, z = 3, o = {}) => p.txt(s, X(x), Y(y), z, { w: 650, st: 'semi-condensed', ...o });
    // brushed plate in the middle
    const x0 = p.X(X(608)), x1 = p.X(X(1042)), yb = p.Y(Y(652)), shape = (d) => { g.beginPath(); g.moveTo(x0 - d, 0); g.lineTo(x0 - d, yb - 5); g.quadraticCurveTo(x0 - d, yb + d, x0 + 6, yb + d); g.quadraticCurveTo((x0 + x1) / 2, yb + 7 + d, x1 - 6, yb + d); g.quadraticCurveTo(x1 + d, yb + d, x1 + d, yb - 5); g.lineTo(x1 + d, 0); g.closePath(); }; shape(0.9); g.fillStyle = '#5b5d62'; g.fill(); shape(0); g.fillStyle = '#b7b9bc'; g.fill(); g.save(); g.clip(); g.globalAlpha = 0.11; for (let y = 0; y < yb + 8; y += 0.42) { g.fillStyle = p.rnd() > 0.5 ? '#fff' : '#66686c'; g.fillRect(x0, y, x1 - x0, 0.2); } g.restore();
    // clear window with the blue light behind it
    for (const [q, on] of [[p.g, 1], [p.e, 0]]) { p.path(q, p.X(X(635)), 1.2, p.X(X(1015) - X(635)), p.Y(Y(230)) - 1.2, 1.6); const k = q.createLinearGradient(p.X(X(635)), 0, p.X(X(1015)), 0); for (const [a, c, e] of [[0, '#5fc6f0', '#3a86b8'], [0.1, '#3b34a8', '#2a2590'], [0.5, '#33289c', '#241c80'], [0.9, '#3b34a8', '#2a2590'], [1, '#5fc6f0', '#3a86b8']]) k.addColorStop(a, on ? c : e); q.fillStyle = k; q.fill(); if (on) { q.strokeStyle = '#8fdcf4'; q.lineWidth = 0.6; q.stroke(); } const c = on ? '#c9f1fb' : '#7fc4da'; p.txt('KORG', X(720), Y(127), 9, { w: 900, st: 'normal', c }, q).txt('KAOSS PAD', X(906), Y(121), 7.4, { w: 400, st: 'normal', c }, q).txt('DYNAMIC EFFECT/CONTROLLER', X(906), Y(142), 2.7, { w: 700, c }, q).txt('INPUT SELECT', X(812), Y(162), 2.6, { w: 700, c }, q).txt('PEAK', X(731), Y(170), 2.6, { w: 700, c }, q); }
    p.led(X(731), Y(188), '#ff4a5a', true, 1.4, beat(0, 4, 0.2)); p.box(X(788), Y(172), X(842), Y(208), { f: '#0c0d14', r: 5 }); lever(p, X(810), Y(190)); p.box(X(879), Y(163), X(974), Y(220), { f: '#25060d', r: 0.8 }).seg7(X(891), Y(175), '001', 6.2, 11.2, 8.4, '#ff2448', '#25060d');
    // knobs
    const kn = { d: 13, h: 15.5, c: '#a9abad', ink: '#f7f7f4', ticks: 0, shape: 'flute', skirt: 0 }; t('INPUT VOLUME', 556, 164, 2.8); p.k(X(577), Y(207), kn); t('FX DEPTH', 552, 261, 2.8); p.k(X(556), Y(308), kn); t('PROGRAM/BPM', 1097, 164, 2.8); p.k(X(1075), Y(207), kn);
    // program memory: eight round buttons
    t('PROGRAM MEMORY', 825, 239, 2.4); R(650, 990, 8).forEach((x, i) => { p.cap(X(x), Y(264), 9.4, 9.4, String(i + 1), { round: 1, c: '#a59f9c', ink: '#3b3a3c', edge: '#6f7176', t: 1.8, size: 3.6, m: chase(8, { div: 4 }), rest: i === 2 ? 0.9 : 0, lc: '#ff2f5a' }); });
    // touch pad
    p.box(X(639), Y(299), X(1007), Y(572), { f: '#111217', r: 1.6 }); const a = [p.X(X(653)), p.Y(Y(312)), p.X(X(995) - X(653)), p.Y(Y(556) - Y(312))]; for (const [q, on] of [[p.g, 1], [p.e, 0]]) { const c = q.createRadialGradient(a[0] + a[2] * 0.48, a[1] + a[3] * 0.48, 2, a[0] + a[2] * 0.5, a[1] + a[3] * 0.5, a[2] * 0.62); c.addColorStop(0, on ? '#e9d3bb' : '#a37a48'); c.addColorStop(0.28, on ? '#c9c5d3' : '#4d4a66'); c.addColorStop(1, on ? '#b4b3c4' : '#2f2e44'); q.fillStyle = c; q.fillRect(...a); }
    for (const [x, y, d] of [[823, 580, 1], [823, 291, -1]]) p.poly([[X(x - 5), Y(y + d * 5)], [X(x + 5), Y(y + d * 5)], [X(x), Y(y - d * 4)]], I); p.poly([[X(630), Y(440)], [X(622), Y(435)], [X(622), Y(445)]], I).poly([[X(1016), Y(440)], [X(1024), Y(435)], [X(1024), Y(445)]], I);
    // sample buttons
    [[675, 'HOLD', '#1c1c20', '#8f9096', '#ffffff', 0], [774, 'SAMPLE 1', '#b9b2b6', I, '#ff7ad0', 0.7], [872, 'SAMPLE 2', '#b9b2b6', I, '#ff7ad0', 0.1], [970, 'REC/STOP', '#b9b2b6', '#b0202c', '#ff3030', 0.15]].forEach(([x, s, c, ink, lc, on], i) => p.cap(X(x), Y(612), 22, 11, s, { pill: 1, c, ink, lc, edge: '#6c6e73', t: 2, size: 2.7, m: i === 1 ? beat(0, 8, 0.4) : steady, rest: on }));
    // right: tap button and lever
    p.cap(X(1099), Y(305), 22, 22, 'TAP/BPM', { round: 1, c: '#a79f98', ink: I, edge: '#6c6e73', t: 2.2, size: 3, m: beat(0, 4, 0), rest: 0.1, lc: '#ff5a5a' }); p.box(X(1066), Y(394), X(1132), Y(534), { s: '#77797e', f: '#a4a6aa', lw: 0.8, r: 9 }); t('PAD', 1099, 408, 2.5); t('MOTION', 1099, 420, 2.5); t('MUTE', 1099, 512, 2.5); p.tog(X(1099), Y(465), 0, -1);
    // list of programs (too small to read in the photo) and the front edge
    for (let i = 0; i < 9; i++) { const y = 376 + i * 22; p.box(X(520), Y(y), X(541), Y(y + 6), { f: '#4b4d55' }).box(X(520), Y(y + 9), X(552 + ((i * 7) % 20)), Y(y + 14), { f: '#6c6e76' }); }
    ports(p, [560, 600, 640, 680].map(X), [575, 1077].map(X), [530, 1127].map(X)); t('PHONES', 530, 626, 2.6); t('VOLUME', 575, 626, 2.6); t('TRIM', 1077, 626, 2.6); t('MIC', 1127, 626, 2.6); for (const x of [530, 575, 1077, 1127]) p.poly([[X(x - 4), Y(636)], [X(x + 4), Y(636)], [X(x), Y(645)]], I);
  },
};
for (const d of Object.values(KORGS)) if (d.colors) { const c = Object.values(d.colors)[0]; d.draw = d.make(c.a); d.opt = { ...d.opt, ...c.opt, body: c.body }; }
