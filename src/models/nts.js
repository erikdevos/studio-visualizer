// Korg Nu:Tekt NTS-1 and NTS-1 mkII, laid out from the straight-on photos on korg.com. x and y are positions in those photos.
import { beat, cham, chase, discGeo, rgb, ringGeo, steady } from './kit.js';
import { plan } from './replicas.js';

export const NTS = {};
const GOLD = '#d3b176', at0 = (p, x, y) => p.at(p.X(x), p.Y(y));

/** what both boards share: gold lettering, a raised display, three bare pots and pin rows */
const board = (p, y0, o) => {
  const P = plan(p, 38, y0, 1134, 688, { bg: '#0e0f11', ink: '#d6d8da' }), { X, Y, t, ln, g, at } = P;
  // copper tracks that show through the black lacquer
  p.seed = 11; for (let i = 0; i < 46; i++) { let x = 60 + p.rnd() * 1080, y = y0 + 20 + p.rnd() * 480; const pts = [[x, y]]; for (let k = 0; k < 4; k++) { const a = Math.round(p.rnd() * 8) * (Math.PI / 4), l = 15 + p.rnd() * 60; pts.push([x += Math.cos(a) * l, y += Math.sin(a) * l]); } ln(pts, 0.16, '#1d1f23'); p.dot(X(x), Y(y), 0.32, '#1d1f23'); }
  p.txt('KORG', X(o.korg[0]), Y(o.korg[1]), 8.6, { w: 900, st: 'normal', c: GOLD }); o.title(P);
  // display: a light housing that stands on the board, printed face on top
  const [a, b, c, d] = o.disp, cx = X((a + c) / 2), cy = Y((b + d) / 2), w = ((c - a) * 129) / 1134, h = ((d - b) * 129) / 1134; p.box(X(a), Y(b), X(c), Y(d), { f: '#08080a' });
  p.seg7(X(a + 20), Y(b + 26), o.word, 4.2, 9.2, 8, o.led, 0, '#17171b'); p.solid.add(cham(w + 1, h + 1, 6.6, 0.2), at0(p, cx, cy), rgb('#dcdad2')); p.tops.push([p.X(cx), p.Y(cy), w, h, 6.66]);
  // pots without knobs: a tin case with a black splined shaft
  o.pots.forEach(([x, y, s], i) => {
    const m = at0(p, X(x), Y(y)); p.path(g, p.X(X(x)) - s * 0.56, p.Y(Y(y)) - s * 0.56, s * 1.12, s * 1.2, 1); g.strokeStyle = '#d6d8da'; g.lineWidth = 0.35; g.stroke();
    p.metal.add(cham(s, s, 6, 0.6), m, rgb(i ? '#8d8f92' : '#cfccc2')); p.metal.add(ringGeo(i ? 3.6 : 4.3, 2.4, 8.2), m, rgb(i ? '#77797c' : '#dad7cd')); p.k(X(x), Y(y), { d: i ? 6 : 6.2, h: 18, c: '#131315', shape: 'pin', ticks: 0, line: 0, mark: 0 });
    for (const q of [-1, 0, 1]) p.metal.add(cham(1.3, 1.7, 0.6, 0.2), at0(p, X(x + q * 23), Y(y + s * 5)), rgb('#d9d6cc')); t('TYPE|A|B'.split('|')[i], x, o.potLab, 3.1, { w: 550 });
  });
  for (const [x, y] of o.pins) { p.box(X(x - 16), Y(y), X(x + 16), Y(y + 166), { s: '#d6d8da', lw: 0.3, r: 1 }); for (let i = 0; i < 9; i++) ln([[x - 15, y + 20 + i * 18], [x + 15, y + 4 + i * 18]], 0.5); for (let i = 0; i < 7; i++) p.metal.add(discGeo(0.75, 0.6), at0(p, X(x), Y(y + 14 + i * 23)), rgb('#d9d6cc')); }
  // round tact switches with a light above each
  o.keys.forEach(([s, x], i) => { p.ring(X(x), Y(o.ky), 3.6, '#c9cbcd', 0.55); p.metal.add(ringGeo(3.1, 2.3, 1.4), at0(p, X(x), Y(o.ky)), rgb('#5b5d60')); p.solid.add(discGeo(2.35, 4.6), at0(p, X(x), Y(o.ky)), rgb('#1a1a1c')); t(s, x, o.ky + 57, 2.95, { w: 550 }); p.led(X(x), Y(o.ky - 46), o.lamp, true, 0.85, s === 'ARP' ? beat(0, 2, 0.15) : steady); });
  for (const b2 of o.frames) ln([...b2, b2[0]], 0.35);
  for (const [x, y] of o.screws) { p.metal.add(discGeo(2.5, 1.7), at0(p, X(x), Y(y)), rgb(o.screw)); p.solid.add(cham(2.8, 0.55, 0.1, 0.02), at0(p, X(x), Y(y)).multiply(p.lift(1.68)), rgb('#0b0b0c')); p.solid.add(cham(0.55, 2.8, 0.1, 0.02), at0(p, X(x), Y(y)).multiply(p.lift(1.68)), rgb('#0b0b0c')); }
  return P;
};

/** sockets on the back, positions in % seen from behind */
const back = (list) => (q) => {
  const T = { c: GOLD, w: 600 }; for (const [k, u, s] of list) {
    if (k === 'j') q.dot(u, 58, 2.7, '#050506').ring(u, 58, 2.7 * 0.78, '#a9adb0', 2.7 * 0.22); else if (k === 'usb') q.box(u - 3.4, 47, u + 3.4, 69, { f: '#050506', s: '#b9bcbf', lw: 0.6, r: 1.3 }); else if (k === 'vol') q.box(u - 4.5, 50, u + 4.5, 66, { f: '#050506', s: GOLD, lw: 0.25, r: 1.2 }); else if (k === 'b') q.dot(u, 58, 1.3, '#26272a');
    if (s) q.txt(s, u, 24, 2.1, T);
  }
};
const CASE = { body: '#0f1012', cheeks: ['#d9dadb', 1.6], block: [4, 18.4, 1.4], foot: 3, ppm: 10, name: ['Nu:Tekt Synthesizer', GOLD, 3.3] };

NTS['korg-nts1'] = {
  size: [129, 78, 20, 20], verified: true, tall: 39, opt: { ...CASE, rear: back([['vol', 14, 'VOLUME'], ['usb', 27, 'USB'], ['j', 42, 'MIDI IN'], ['j', 54], ['j', 66], ['', 60, 'OUT – SYNC – IN'], ['j', 81, 'AUDIO IN']]) },
  draw: (p) => {
    const { X, Y, ln } = board(p, 62, {
      korg: [262, 131], title: ({ X: U, Y: V }) => p.txt('digital', U(911), V(136), 8.2, { w: 760, st: 'normal', c: GOLD }), disp: [190, 217, 462, 346], word: 'tAPE', led: '#ff2f4a', pots: [[602, 281, 13.4], [782, 281, 10.4], [961, 281, 10.4]], potLab: 376, pins: [[119, 237], [1085, 237]], lamp: '#ff2d38', ky: 485,
      keys: [['OSC', 185], ['FILTER', 304], ['EG', 423], ['MOD', 542], ['DELAY', 662], ['REVERB', 782], ['ARP', 1020]], frames: [[[490, 459], [834, 459], [834, 511], [490, 511]]], screws: [[60, 86], [1147, 86], [64, 724], [1147, 724]], screw: '#3a3b3e',
    });
    for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) p.dot(X(866 + i * 17), Y(467 + k * 18), 0.65, '#000');
    // paper keyboard over the ribbon
    p.box(X(140), Y(609), X(190), Y(675), { f: '#050506', r: 1.6 }).box(X(150), Y(622), X(190), Y(664), { f: '#1d3a3c' }).box(X(173), Y(579), X(1040), Y(705), { f: '#f1f2f1', r: 0.3 });
    const w = 867 / 10; for (let i = 1; i < 10; i++) ln([[173 + i * w - 2, 584], [173 + i * w - 2, 697]].map(([x, y], n) => [x, n ? y : [1, 3, 4, 6, 7, 8, 10].includes(i) ? 655 : y]), 0.3, '#17181a');
    for (const x of [275, 408, 496, 628, 717, 805, 938]) p.box(X(x - 17), Y(584), X(x + 17), Y(658), { f: '#101113' });
  },
};

NTS['korg-nts1-mk2'] = {
  size: [129, 78, 20, 20], verified: true, tall: 39, opt: { ...CASE, rear: back([['j', 12], ['j', 24], ['', 18, 'OUT – AUDIO – IN'], ['j', 37], ['j', 49], ['', 43, 'OUT – SYNC – IN'], ['j', 61], ['j', 72], ['', 66.5, 'OUT – MIDI – IN'], ['usb', 84, 'USB'], ['b', 93]]) },
  draw: (p) => {
    const { X, Y } = board(p, 57, {
      korg: [257, 128], title: ({ X: U, Y: V }) => { p.txt('digital', U(785), V(131), 8.2, { w: 760, st: 'normal', c: GOLD }); p.txt('mkII', U(984), V(136), 6.2, { w: 760, st: 'normal', c: GOLD }); }, disp: [185, 176, 461, 309], word: 'KOrG', led: '#a9a4ff', pots: [[602, 243, 13.4], [783, 243, 10.4], [963, 243, 10.4]], potLab: 339, pins: [[113, 234], [1088, 234]], lamp: '#f3efb4', ky: 423,
      keys: [['OSC', 179], ['FILTER', 299], ['EG', 420], ['MOD', 541], ['DELAY', 661], ['REVERB', 782], ['SEQ', 903], ['ARP', 1023]], frames: [[[488, 395], [835, 395], [835, 449], [488, 449]], [[850, 395], [1062, 395], [1075, 408], [1075, 449], [850, 449]]], screws: [[55, 80], [1147, 82], [55, 727], [1147, 728]], screw: '#d5d2c8',
    });
    p.box(X(63), Y(500), X(1138), Y(740), { f: '#141416', s: '#1d1d20', lw: 0.3, r: 1.2 });
    for (const x of [177, 365, 459, 646, 740, 834, 1022]) p.box(X(x - 37), Y(527), X(x + 37), Y(611), { f: '#0f0f11', s: '#c79a57', lw: 0.6, r: 1 });
    for (let i = 0; i < 10; i++) p.cap(X(130 + i * 94), Y(667), 8.1, 8.9, '', { c: '#f1f1ee', edge: '#c79a57', t: 0.35, lc: '#ffffff', m: (_, r) => chase(10, { div: 2, prog: i % 3 ? [] : 1 })(i, r), rest: 0.25 });
  },
};
