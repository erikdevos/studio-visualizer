// Moog semi-modulars in the 60 HP case with wooden ends, laid out from straight-on product photos.
// x and y are positions in those photos (3000 px wide); sizes are in mm.
import * as THREE from 'three';
import { beat, cached, chase, discGeo, extrudeProfile, lathe, lfo, rgb, steady } from './kit.js';
import { plan } from './replicas.js';
import { sockets, tools } from './electribes.js';

export const MOOGS = {};
// D: the published 133 mm is the length of the sloping panel. Measured in a straight side photo of the DFAM the case is 141 mm deep.
const W = 319, D = 141, F = D / 2, WOOD = 7, IW = W - WOOD * 2, HF = 50.5, HR = 95, LIP = 15.8, STEP = 12.3, INK = '#dcdddb', BLACK = '#19191b', ID = new THREE.Matrix4();

/** the Moog lettering as strokes, seven times as wide as its x-height H (mm); x, y = top left */
export const moogWord = (g, x, y, H, c, hole, lw = 7.6, core) => { // core: only the lines, without the emblem (for an outlined word)
  g.save(); g.translate(x, y); g.scale(H / 45, H / 45); g.strokeStyle = g.fillStyle = c; g.lineWidth = lw; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.beginPath();
  g.moveTo(4, 45); g.lineTo(4, 0); g.moveTo(4, 21); g.arc(21, 21, 17, Math.PI, 0); g.lineTo(38, 45); g.moveTo(38, 21); g.arc(55, 21, 17, Math.PI, 0); g.lineTo(72, 45); g.stroke();
  for (const a of core ? [139, 181] : [97, 139, 181]) { g.beginPath(); g.arc(a, 22.5, 18.7, 0, 7); g.stroke(); }
  g.beginPath(); g.moveTo(200, 0); g.lineTo(200, 55.5); g.lineTo(160, 55.5); g.stroke();
  if (core) return g.restore();
  g.fillStyle = hole; g.beginPath(); g.arc(97, 22.5, 15, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(88, 24); g.lineTo(106, 14); g.moveTo(88, 34); g.lineTo(106, 24); g.stroke(); g.lineWidth = 3.4; g.beginPath(); g.moveTo(104.5, 3); g.lineTo(104.5, 26); g.stroke(); g.restore();
};

/** six-sided nut of a socket or switch, r = half its width */
export const hexNut = (p, m, r) => { p.solid.add(discGeo(r * 0.44, 1.56), m.clone(), rgb('#060607')); /* the hole */ p.metal.add(cached(`hexnut${r}`, () => { const q = new THREE.CylinderGeometry(r * 0.94, r, 1.5, 6).toNonIndexed(); q.rotateX(Math.PI / 2); q.translate(0, 0, 0.75); q.computeVertexNormals(); return q; }), m.multiply(new THREE.Matrix4().makeRotationZ(p.rnd() * 6)), rgb('#b9b5ab')); };
/** the case: it leans out at the front, and has a step at the back with the sockets below it */
const PROFILE = [[F - 17, 1.8], [F, HF], [-F + LIP, HR], [-F, 52], [-F + STEP, 36.5], [-F + STEP, 1.8]];
const shell = (wood) => ({ solid }) => {
  solid.add(extrudeProfile(PROFILE, IW + 1, -IW / 2 - 0.5), ID, rgb(BLACK));
  const ends = [[F - 19.5, 1.5], [F - 16, 4], [F + 0.5, HF + 0.6], [-F + LIP - 0.4, HR + 1.2], [-F - 0.4, 54], [-F + 0.3, 50.5], [-F + STEP - 2, 39], [-F + STEP - 0.6, 35.5], [-F + STEP - 0.6, 5], [-F + STEP + 2.4, 1.5]];
  for (const s of [-1, 1]) {
    solid.add(extrudeProfile(ends, WOOD, s < 0 ? -W / 2 : W / 2 - WOOD, 1), ID, rgb(wood));
    for (const [z, y] of [[F - 13.2, 38], [F - 44.5, 10], [F - 101, 10], [F - 123.3, 78]]) { const t = new THREE.Matrix4().makeRotationY((s * Math.PI) / 2); t.setPosition((s * W) / 2, y, z); solid.add(discGeo(2.9, 0.8), t, rgb('#0f0f10')); }
    for (const z of [F - 29, F - 116]) { const t = new THREE.Matrix4().makeRotationX(-Math.PI / 2); t.setPosition(s * 138, 0, z); solid.add(discGeo(5, 2.4), t, rgb('#0c0c0d')); }
  }
};
/** the two faces at the back: logo above the step, sockets below */
const backs = (list, extra) => [
  { at: [HR, -F + LIP, 52, -F], w: IW, draw: (q) => { moogWord(q.g, q.w / 2 - 28.5, 11, 13.5, INK, BLACK); q.g.strokeStyle = INK; q.g.lineWidth = 0.25; q.g.beginPath(); q.g.arc(q.w / 2 + 35, 12, 1.1, 0, 7); q.g.stroke(); q.txt('R', 50 + 3500 / q.w, 28, 1.7, { c: INK, w: 700 }); } },
  { at: [36.5, -F + STEP, 1.8, -F + STEP], w: IW, draw: (q) => { sockets(list, { c: INK, v: 52, lv: 18, size: 2.3 })(q); extra?.(q); } },
];

/** a panel of this family, with its knobs, scales, switches and sockets */
const board = (p, [x0, y0, w, h]) => {
  const P = plan(p, x0, y0, w, h, { bg: '#1d1d1f', ink: INK }), T = tools(p, P, IW / w, { ink: INK, st: 'extra-condensed', w: 600 }), { X, Y, at, g, t, tag } = T, k = IW / w;
  /** text in which → becomes a short arrow */
  const word = (s, x, y, size) => { const [a, b] = s.split('→'); if (!b) return t(s, x, y, size); const gap = '   ', [cx, cy] = at(x, y); t(a + gap + b, x, y, size); const x0 = cx - g.measureText(a + gap + b).width / 2 + g.measureText(a).width, w = g.measureText(gap).width, m = x0 + w / 2, e = size * 0.2; g.lineWidth = size * 0.09; g.strokeStyle = g.fillStyle = INK; g.beginPath(); g.moveTo(m - e, cy); g.lineTo(m + e * 0.4, cy); g.stroke(); g.beginPath(); g.moveTo(m, cy - e * 0.75); g.lineTo(m + e, cy); g.lineTo(m, cy + e * 0.75); g.fill(); };
  const ray = (cx, cy, a, r0, r1, lw) => { const s = Math.sin(a), c = -Math.cos(a); g.lineWidth = lw; g.beginPath(); g.moveTo(cx + s * r0, cy + c * r0); g.lineTo(cx + s * r1, cy + c * r1); g.stroke(); }, deg = Math.PI / 180;
  /** ring: a closed circle with ticks inside, in that many steps (1 = the usual 8); otherwise a fine scale of rays. q: size of the knob, 1 = large */
  const knob = (x, y, name, turn, ring, q = 1) => {
    const [a, b] = at(x, y); g.strokeStyle = INK; if (ring) { g.lineWidth = 0.42; g.beginPath(); g.arc(a, b, 11.4 * q, 0, 7); g.stroke(); const n = ring === 1 ? 8 : ring; for (let i = 0; i <= n; i++) ray(a, b, (i / n - 0.5) * 300 * deg, 9.6 * q, 11.4 * q, 0.42); }
    else for (let i = -25; i <= 25; i++) i % 5 || !i ? ray(a, b, i * 6 * deg, 9.6 * q, 10.8 * q, 0.32) : ray(a, b, i * 6 * deg, 10.3 * q, 12.5 * q, 0.48);
    p.k(X(x), Y(y), { d: 19.6 * q, h: 19 * q, c: '#111113', shape: 'mother', ticks: 0, turn }); word(name, x, y - (q < 1 && !ring ? 10.9 : 13.9 * q) / k, 3.9 * (0.45 + 0.55 * q));
  };
  const tog = (x, y, dy, name, a, b, dx = 0) => { nut(x, y, 3.9); p.tog(X(x), Y(y), dx, dy); if (name) t(name, x, y - 9.65 / k, 3.35); if (a) t(a, x, y - 6 / k, 2.8); if (b) t(b, x, y + 6.1 / k, 2.8); };
  const nut = (x, y, r = 4.1) => { const [a, b] = at(x, y); p.shade(a, b, r * 1.4); hexNut(p, p.at(a, b), r); };
  /** sockets in rows; * = output (name in a light tag), ! = light disc under it */
  const patch = (xs, rows, y, step, up = 54) => rows.forEach((row, i) => row.split('|').forEach((s, j) => { const out = s.includes('*'), n = s.replace(/[*!]/g, ''), cy = y + i * step; if (s.includes('!')) p.dot(X(xs[j]), Y(cy), 5, '#aeb1b6'); nut(xs[j], cy); p.j(X(xs[j]), Y(cy), '', { r: 2.9, c: '#c6c2b8' }).nm(n + (out ? ' out' : '')); if (out) tag(n, xs[j], cy - up, 2.6, INK, '#1d1d1f'); else word(n, xs[j], cy - up, 2.6); }));
  const screws = (l) => T.screws(l, '#6d6f71');
  return { ...T, P, k, knob, tog, nut, patch, screws, sub: (s, x, y) => t(s, x, y, 2.8) };
};
/** arrow button pointing left (-1) or right (1) */
const arrow = (T, x, y, s, c) => { const { p, at } = T, [a, b] = at(x, y); p.shade(a, b, 7); p.solid.add(cached(`moogarrow${s}`, () => { const q = new THREE.Shape(), r = 1.1; q.moveTo(-3.4 * s, 3.9); q.quadraticCurveTo(-4.3 * s, 4.6, -4.3 * s, 3.4); q.lineTo(-4.3 * s, -3.4); q.quadraticCurveTo(-4.3 * s, -4.6, -3.4 * s, -4.1); q.lineTo(3.7 * s, -0.7); q.quadraticCurveTo(4.9 * s, 0, 3.7 * s, 0.7); q.closePath(); return new THREE.ExtrudeGeometry(q, { depth: 2, bevelThickness: 0.4, bevelSize: 0.3, bevelOffset: -0.3, bevelSegments: 2 }); }), p.at(a, b), rgb(c)); };

const def = (id, { wood, list, extra, draw }) => { MOOGS[id] = { size: [W, D, HF, HR], tall: 107, opt: { body: BLACK, ppm: 9, solid: shell(wood), deck: [HR, LIP, HF, D, IW], backs: backs(list, extra) }, draw }; };
const lock = (q) => { q.box(94.6, 42, 95.5, 64, { f: '#020202', s: '#2c2c2e', lw: 0.3, r: 1 }).ring(95.05, 23, 0.8, INK, 0.35).box(94.5, 23, 95.6, 30, { f: INK, r: 0.3 }); };
const polar = (q) => { const u = 100 - 10.2, v = 29; q.line([[u - 0.9, v], [u + 0.9, v]], INK, 0.3); for (const a of [-1, 0, 1]) q.dot(u + a, v, 0.6, INK); const [x, y] = [q.X(84 + 1.75), q.Y(18.5)]; q.g.strokeStyle = INK; q.g.lineWidth = 0.35; q.g.beginPath(); q.g.arc(x, y, 0.95, Math.PI, 0); q.g.stroke(); for (const a of [-0.95, 0.95]) q.line([[((x + a) * 100) / q.w, 18.5], [((x + a) * 100) / q.w, 21]], INK, 0.7); };

// ---------------------------------------------------------------- Mother-32
const CAP = '#a3a496', RED = '#ff3a26';
def('moog-mother-32', { wood: '#4f2818', list: [['big', 16, 'AUDIO OUT /    '], ['dc', 10.2, '12VDC']], extra: (q) => { lock(q); polar(q); }, draw: (p) => {
  const T = board(p, [299, 312, 2437, 1058]), { X, Y, g, at, t, l, ln, box, btn, light, knob, tog, sub, wave } = T;
  box(307, 328, 2727, 1351, { s: '#0c0c0d', lw: 0.7, r: 1.2 }); T.screws([[402, 352], [1134, 352], [1909, 352], [2639, 352], [411, 1333], [1138, 1333], [1907, 1333], [2632, 1328]]);
  knob(498, 472, 'FREQUENCY', -60, 1); knob(961, 472, 'PULSE WIDTH', 0, 1); knob(1192, 472, 'MIX', -35); knob(1472, 472, 'CUTOFF', -85); knob(1752, 472, 'RESONANCE', 50); knob(2118, 472, 'VOLUME', 20);
  knob(498, 703, 'GLIDE', -140); knob(960, 703, 'VCO MOD AMOUNT', -110); knob(1888, 703, 'VCF MOD AMOUNT', 15);
  knob(651, 937, 'TEMPO / GATE LENGTH', 10, 1); knob(961, 937, 'LFO RATE', 70, 1); knob(1424, 937, 'ATTACK', -130); knob(1887, 937, 'DECAY', -40); knob(2117, 937, 'VC MIX', 0);
  sub('VCO', 1130, 583); sub('NOISE / EXT', 1256, 583); sub('200Hz', 1363, 410); sub('2KHz', 1583, 410); sub('20Hz', 1409, 584); sub('20KHz', 1536, 584); sub('(SWING)', 652, 1043); sub('LO / MIX 1', 2055, 1046); sub('HI / MIX 2', 2180, 1046);
  const pulse = (x, y) => ln([[x - 8, y + 7], [x - 4, y + 7], [x - 4, y - 7], [x + 4, y - 7], [x + 4, y + 7], [x + 8, y + 7]], 0.42);
  tog(729, 473, 1, 'VCO WAVE'); pulse(730, 425); ln([[721, 516], [738, 516], [722, 529]], 0.42); tog(729, 704, 1, 'VCO MOD SOURCE', 'EG / VCO MOD', 'LFO'); tog(1193, 704, 1, 'VCO MOD DEST', 'PULSE WIDTH', 'FREQUENCY'); tog(1425, 704, -1, 'VCF MODE', 'HIGH PASS', 'LOW PASS'); tog(1657, 704, 1, 'VCF MOD SOURCE', 'EG', 'LFO');
  tog(1936, 474, 1, 'VCA MODE', 'ON', 'EG'); tog(2119, 704, 1, 'VCF MOD POLARITY', '+', '–'); tog(1193, 937, 1, 'LFO WAVE'); pulse(1193, 889); ln([[1184, 990], [1193, 978], [1202, 990]], 0.42); tog(1656, 937, 1, 'SUSTAIN', 'ON', 'OFF');
  // lights: LFO speed, tempo, place in the pattern
  light(1078, 939, 1, { c: RED, r: 1.5, m: lfo(8) }); light(764, 1097, 1, { c: '#ff6a5c', r: 1.5, m: beat(0, 4, 0.2) }); { const [a, b] = at(441, 948); p.shade(a, b, 3.6); p.solid.add(discGeo(2.5, 1.2), p.at(a, b), rgb('#8d7f80')); p.solid.add(discGeo(1.5, 1.7), p.at(a, b), rgb('#b5a6a6')); }
  t('OCTAVE / LOCATION', 1098, 1066, 3.35); [965, 1003, 1041, 1079, 1118, 1156, 1194, 1232].forEach((x, i) => { const [a, b] = at(x, 1097); p.solid.add(discGeo(1.55, 0.5), p.at(a, b), rgb('#8e8f8a')); if (i === 0 || i === 3) p.led(X(x), Y(1097), i ? '#ff5a4a' : '#a6f03a', true, 1.35, steady, 0.55); t(String(i + 1), x, 1125, 2.8); });
  // buttons
  const B = { c: CAP, edge: '#050506', h: 2.2 }, R1 = [643, 883, 1380, 1499, 1738, 1857, 1977], R2 = [645, 765, 884], S = [1320, 1440, 1559, 1678, 1798, 1917, 2036, 2155];
  btn(R1, 1098, 60, 51, B); btn([...R2, ...S], 1193, 60, 51, B); 'HOLD / REST,PATTERN (BANK),1-8,9-16,17-24,25-32,SET END'.split(',').forEach((s, i) => sub(s, R1[i], 1139)); 'RESET / ACCENT,(SHIFT),RUN / STOP (REC)'.split(',').forEach((s, i) => sub(s, R2[i], 1234)); S.forEach((x, i) => sub(String(i + 1), x, 1234));
  p.led(S.map((x) => X(x)), Y(1257), '#ff2a26', false, 1, chase(8, { div: 2 })); arrow(T, 1034, 1194, -1, CAP); arrow(T, 1162, 1194, 1, CAP); sub('(KB)', 1032, 1258); sub('(STEP)', 1166, 1258);
  p.din(X(446), Y(1161), 8.1); t('MIDI IN', 444, 1038, 3.9);
  // names
  t('MOTHER-32', 648, 1310, 8, { w: 600 }); ln([[789, 1288], [789, 1333]], 0.5); l('SEMI-MODULAR', 808, 1299, 3.6); l('ANALOG SYNTHESIZER', 808, 1324, 3.6); { const [a, b] = at(1421, 1288); moogWord(g, a, b, 5.65, INK, '#1d1d1f'); }
  t('IN /', 2501, 364, 3.35); T.tag('OUT', 2539, 364, 3.35, INK, '#1d1d1f');
  T.patch([2336, 2443, 2550, 2657], ['EXT. AUDIO|MIX CV|VCA CV|VCA*', 'NOISE*|VCF CUTOFF|VCF RES.|VCF*', 'VCO 1V/OCT|VCO LIN FM|VCO SAW*|VCO PULSE*', 'VCO MOD|LFO RATE|LFO TRI*|LFO SQ*', 'MIX 1|MIX 2|VC MIX CTRL|VC MIX*', 'MULT|MULT 1*|MULT 2*|ASSIGN*', 'GATE!|EG*|KB*|GATE*', 'TEMPO|RUN / STOP!|RESET!|HOLD!'], 464, 107.5);
} });

// ---------------------------------------------------------------- DFAM
def('moog-dfam', { wood: '#4b3024', list: [['big', 16, 'AUDIO OUT /    '], ['dc', 10.2, '12VDC']], extra: (q) => { lock(q); polar(q); }, draw: (p) => {
  const T = board(p, [109, 45, 2797, 1216]), { X, Y, g, at, t, l, r, ln, box, light, knob, tog, sub } = T;
  box(121, 64, 2894, 1242, { s: '#0c0c0d', lw: 0.7, r: 1.2 }); T.screws([[228, 88], [1156, 90], [1859, 90], [2782, 91], [218, 1217], [1154, 1218], [1858, 1218], [2791, 1217]]);
  knob(279, 279, 'VCO DECAY', -50); knob(671, 279, 'VCO 1 EG AMOUNT', 65); knob(938, 280, 'VCO 1 FREQUENCY', -95, 1); knob(1701, 281, 'CUTOFF', -20); knob(1967, 281, 'RESONANCE', 30); knob(2378, 282, 'VOLUME', 45);
  knob(276, 576, '1→2 FM AMOUNT', -140); knob(669, 576, 'VCO 2 EG AMOUNT', 10); knob(937, 577, 'VCO 2 FREQUENCY', -60, 1); knob(1556, 578, 'VCF DECAY', -35); knob(1822, 578, 'VCF EG AMOUNT', 80); knob(2090, 579, 'NOISE / VCF MOD', -120); knob(2379, 579, 'VCA DECAY', 15); knob(527, 864, 'TEMPO', 5, 1);
  for (const [x, y] of [[597, 396], [597, 694], [1749, 695]]) { sub('(–)', x, y); sub('(+)', x + 146, y); } sub('200Hz', 1576, 209); sub('2kHz', 1822, 209); sub('20Hz', 1634, 399); sub('20kHz', 1770, 399);
  const pulse = (x, y) => ln([[x - 9, y + 8], [x - 5, y + 8], [x - 5, y - 8], [x + 5, y - 8], [x + 5, y + 8], [x + 9, y + 8]], 0.42), tri = (x, y) => ln([[x - 10, y + 7], [x, y - 8], [x + 10, y + 7]], 0.42);
  tog(472, 279, -1, 'SEQ PITCH MOD', 'VCO 1&2', 'VCO 2'); ln([[514, 225], [533, 225], [533, 265]], 0.35); ln([[533, 294], [533, 334], [514, 334]], 0.35); sub('OFF', 533, 280); tog(474, 576, 1, 'HARD SYNC', 'ON', 'OFF');
  tog(1137, 280, -1, 'VCO 1 WAVE'); pulse(1137, 225); tri(1137, 334); tog(1136, 577, 1, 'VCO 2 WAVE'); pulse(1136, 522); tri(1136, 631); tog(1498, 280, 1, 'VCF', 'HP', 'LP'); tog(2176, 279, 1, 'VCA EG', 'FAST', 'SLOW');
  // small knobs: levels, and pitch and velocity per step
  const pot = (x, y, turn) => p.k(X(x), Y(y), { d: 6.9, h: 5.4, c: '#161618', shape: 'pin', ticks: 0, turn }); [['VCO 1 LEVEL', 153, 229, 110], ['NOISE / EXT LEVEL', 352, 427, -60], ['VCO 2 LEVEL', 552, 629, 70]].forEach(([s, a, b, q]) => { t(s, 1312, a, 3.35); pot(1311, b, q); });
  const S = [840, 1060, 1280, 1500, 1720, 1941, 2162, 2382]; S.forEach((x, i) => { t(String(i + 1), x, 751, 4); pot(x, 838, [-130, 20, -70, 75, -110, 45, 110, -20][i]); pot(x, 1057, [135, 20, 80, -60, 120, 0, 90, 40][i]); const [a, b] = at(x, 946); p.solid.add(discGeo(1.7, 0.5), p.at(a, b), rgb('#a5686c')); });
  p.led(S.map((x) => X(x)), Y(946), '#ff3b36', false, 1.5, chase(8, { div: 2 }), 0.55); r('PITCH', 782, 838, 2.8); r('VELOCITY', 782, 1058, 2.8);
  // round buttons
  const key = (x, y, d, c, s, sx, sy) => { const [a, b] = at(x, y); p.dot(X(x), Y(y), d / 2 + 0.5, '#050506'); p.shade(a, b, d * 0.75); p.solid.add(cached(`dfamkey${d}`, () => lathe([[d / 2, 0], [d / 2, 2.1], [d / 2 - 0.35, 2.5], [0, 2.6]], 32)), p.at(a, b), rgb(c)); sub(s, sx, sy); };
  key(275, 864, 9, '#a2a4a5', 'TRIGGER', 277, 795); key(441, 1057, 9.5, '#c8323a', 'RUN / STOP', 441, 988); key(612, 1057, 9.3, '#26272b', 'ADVANCE', 616, 988); light(362, 986, 1, { c: RED, r: 1.4, m: beat(0, 4, 0.2) });
  // names
  t('DFAM', 384, 1190, 8.4, { w: 650 }); for (const x of [473, 727]) ln([[x, 1163], [x, 1215]], 0.45); l('DRUMMER FROM', 496, 1177, 3.5); l('ANOTHER MOTHER', 496, 1206, 3.5); l('SEMI-MODULAR ANALOG', 749, 1177, 3.5); l('PERCUSSION SYNTHESIZER', 749, 1206, 3.5);
  { const [a, b] = at(1390, 1165); moogWord(g, a, b, 5.8, INK, '#1d1d1f'); } p.ring(X(1643), Y(1169), 1.25, INK, 0.3); t('R', 1643, 1170, 1.9, { w: 700 });
  t('IN /', 2659, 130, 3.35); T.tag('OUT', 2705, 130, 3.35, INK, '#1d1d1f');
  T.patch([2562, 2687, 2811], ['TRIGGER|VCA CV|VCA*', 'VELOCITY|VCA DECAY|VCA EG*', 'EXT AUDIO|VCF DECAY|VCF EG*', 'NOISE LEVEL|VCO DECAY|VCO EG*', 'VCF MOD|VCO 1 CV|VCO 1*', '1→2 FM AMT|VCO 2 CV|VCO 2*', 'TEMPO|RUN / STOP|ADV / CLOCK', 'TRIGGER*|VELOCITY*|PITCH*'], 215, 123.8, 51);
} });

// ---------------------------------------------------------------- Subharmonicon
def('moog-subharmonicon', { wood: '#7a4a30', list: [['big', 16, 'AUDIO OUT /    '], ['dc', 10.2, '12VDC']], extra: (q) => { lock(q); polar(q); }, draw: (p) => {
  const T = board(p, [97, 36, 2803, 1210]), { X, Y, g, at, t, l, ln, box, knob, tog, sub } = T, S = 0.84, PALE = '#bccac6', GREY = '#8d938f', PINK = '#ffb0b8';
  box(108, 52, 2889, 1231, { s: '#0c0c0d', lw: 0.7, r: 1.2 }); T.screws([[168, 76], [773, 76], [2127, 80], [2828, 82], [165, 1200], [1191, 1207], [2128, 1208], [2827, 1208]]);
  const disc = (x, y, c, d = 1.7) => { const [a, b] = at(x, y); p.solid.add(discGeo(d, 0.5), p.at(a, b), rgb(c)); };
  // small knobs with rays, or with a closed ring of 16 steps
  const pot = (x, y, turn, ring) => { const [a, b] = at(x, y); g.strokeStyle = INK; g.lineWidth = 0.36; if (ring) { g.beginPath(); g.arc(a, b, 5.5, 0, 7); g.stroke(); } const n = ring ? 16 : 10; for (let i = 0; i <= n; i++) { const q = ((i / n - 0.5) * 300 * Math.PI) / 180, u = Math.sin(q), v = -Math.cos(q), e = ring ? 5.5 : 5.4; g.beginPath(); g.moveTo(a + u * 4.2, b + v * 4.2); g.lineTo(a + u * e, b + v * e); g.stroke(); } p.k(X(x), Y(y), { d: 6.9, h: 5.4, c: '#161618', shape: 'pin', ticks: 0, turn }); };
  // sequencers and polyrhythm
  const C = [211, 385, 559, 733]; t('SEQUENCER 1', 473, 108, 3.9); t('SEQUENCER 2', 472, 339, 3.9); t('POLYRHYTHM', 472, 566, 3.9);
  C.forEach((x, i) => { t(`STEP ${i + 1}`, x + 1, 141, 3.1); t(`STEP ${i + 1}`, x + 3, 369, 3.1); t(`RHYTHM ${i + 1}`, x + 1, 597, 3.1); pot(x, 205, [-20, 25, -5, 30][i]); pot(x, 436, [-105, -35, -60, -70][i]); pot(x, 666, [5, -130, 140, 145][i], true); ln([[x, 717], [x, 850]], 0.42); for (const y of [297, 527]) disc(x, y, GREY); });
  C.forEach((x, i) => [[297, 2], [527, 3]].forEach(([y, div]) => p.led(X(x), Y(y), '#ff3b4a', false, 1.5, () => chase(4, { div })(i, i ? 0 : 1), 0.55)));
  // buttons with the name on top; lit ones glow pink and stay readable
  const key = (x, y, w, h, s, on) => { p.cap(X(x), Y(y), w * T.k, h * T.k, s, { c: on ? PINK : PALE, edge: on ? '#a8303c' : '#050506', t: 2.2, ink: '#17181a', size: Math.min(3.3, (w * T.k - 1.4) / (s.length * 0.43)), o: { st: 'extra-condensed', w: 600 } }); if (on) T.lamps(x, y, w * T.k, h * T.k, 2.2, '#ff5f70', steady(0, 0.3)); };
  for (const x of C) { key(x - 2, 782, 95, 57, 'SEQ 1', 1); key(x - 2, 865, 95, 57, 'SEQ 2', 1); }
  knob(296, 1062, 'TEMPO', -20, 1); key(504, 986, 73, 71, 'RESET'); key(624, 986, 73, 71, 'EG', 1); key(744, 986, 73, 71, 'NEXT'); key(532, 1086, 128, 71, 'PLAY'); key(714, 1086, 128, 71, 'TRIGGER');
  // oscillators: 1 on the left, 2 on the right of the line
  t('OSCILLATORS', 1336, 81, 3.9); ln([[847, 81], [1239, 81]], 0.42); ln([[1431, 81], [1826, 81]], 0.42); ln([[1336, 109], [1336, 180]], 0.42); ln([[1336, 424], [1336, 588]], 0.42); ln([[1336, 888], [1336, 1131]], 0.42);
  const pulse = (x, y) => ln([[x - 8, y + 8], [x - 4, y + 8], [x - 4, y - 7], [x + 4, y - 7], [x + 4, y + 8], [x + 8, y + 8]], 0.42), saw = (x, y) => ln([[x - 9, y + 7], [x - 9, y - 6], [x + 9, y + 7]], 0.42);
  [[847, 1078, 949, 1206, 899, 826, -50, 80, -20, 35], [1782, 1594, 1464, 1722, 1766, 1843, 15, -75, 60, -40]].forEach(([b, x, x1, x2, sx, ix, a0, a1, a2, a3], i) => {
    const n = i + 1; box(b, 81, b + 44, 125, { s: INK, lw: 0.42 }); t(String(n), b + 22, 104, 3.6); knob(x, 289, `VCO ${n} FREQ`, a0, 1); knob(x1, 527, 'SUB 1 FREQ', a1, 16, S); knob(x2, 527, 'SUB 2 FREQ', a2, 16, S);
    knob(x, 850, `VCO ${n} LEVEL`, 40, 0, S); knob(x1, 1063, 'SUB 1 LEVEL', a3, 0, S); knob(x2, 1063, 'SUB 2 LEVEL', -a3 / 2, 0, S);
    tog(sx, 291, 1); t(`VCO ${n} WAVE`, sx + 3, 205, 3.35); pulse(sx + 4, 234); saw(sx + 2, 344); pulse(ix - 18, 289); saw(ix + 18, 289); p.poly([[X(ix - 3), Y(289)], [X(ix + 4), Y(284)], [X(ix + 4), Y(294)]], INK);
    const u = x - 174, w = x + 173; ln([[x - 63, 632], [u, 632], [u, 690], [w, 690], [w, 632], [x + 63, 632]], 0.42); t(`SEQ ${n} ASSIGN`, x, 632, 2.9);
    key(x - 120, 690, 73, 71, `OSC ${n}`, 1); key(x, 690, 71, 71, 'SUB 1'); key(x + 119, 690, 71, 71, 'SUB 2');
  });
  // range of the sequencers and the tuning
  [['±5', 207], ['±2', 253, 1], ['±1', 299], ['12-ET', 622], ['8-ET', 667, 1], ['12-JI', 713], ['8-JI', 759]].forEach(([s, y, on]) => { disc(1336, y, on ? '#a5686c' : '#8f7477'); if (on) p.led(X(1336), Y(y), '#ff3b4a', true, 1.5, steady, 0.55); l(s, 1356, y, 3); });
  key(1336, 383, 91, 53, 'SEQ OCT'); key(1335, 843, 91, 52, 'QUANTIZE');
  // filter and amplifier
  knob(1980, 208, 'CUTOFF', -35); knob(2255, 208, 'VOLUME', 30); knob(1980, 494, 'RESONANCE', 15); knob(2255, 494, 'VCF EG AMT', 60); sub('(–)', 2183, 607); sub('(+)', 2327, 607);
  knob(1980, 779, 'VCF ATTACK', -125, 1); knob(2255, 779, 'VCF DECAY', -10, 1); knob(1980, 1064, 'VCA ATTACK', -140, 1); knob(2255, 1064, 'VCA DECAY', 25, 1);
  // names
  t('SUBHARMONICON', 578, 1190, 7, { w: 650 }); ln([[788, 1167], [788, 1212]], 0.45); l('SEMI-MODULAR ANALOG', 802, 1177, 3.1); l('POLYRHYTHMIC SYNTHESIZER', 802, 1203, 3.1); { const [a, b] = at(1379, 1157); moogWord(g, a, b, 5.65, INK, '#1d1d1f'); }
  t('IN /', 2584, 91, 3.35); T.tag('OUT', 2637, 91, 3.35, INK, '#1d1d1f'); disc(2378, 1017, GREY, 1.6); ln([[2395, 1017], [2404, 1017]], 0.4);
  T.patch([2440, 2562, 2686, 2810], ['VCO 1|VCO 1 SUB|VCO 1 PWM|VCA*', 'VCO 1*|VCO 1 SUB 1*|VCO 1 SUB 2*|VCA', 'VCO 2|VCO 2 SUB|VCO 2 PWM|VCA EG*', 'VCO 2*|VCO 2 SUB 1*|VCO 2 SUB 2*|CUTOFF', 'PLAY|RESET|TRIGGER|VCF EG*', 'RHYTHM 1|RHYTHM 2|RHYTHM 3|RHYTHM 4', 'SEQ 1*|SEQ 1 CLK*|SEQ 2*|SEQ 2 CLK*', 'MIDI IN|CLOCK|CLOCK*|TRIGGER*'], 211.5, 124.2, 65);
} });
