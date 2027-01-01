// Korg volca mix, laid out in a straight-on photo (0.1977 mm per px). Every socket sits on top.
import { cham, meter, rgb } from './kit.js';
import { plan } from './replicas.js';
import { hoop, korg, tools, wide, brushed } from './electribes.js';
import { MIX_PORTS } from './mixers.js';

const K = 0.1977, H = 31, INK = '#ecebe6', on = (x, y) => [(x - 596) * K, H, (y - 374.5) * K, 0];
MIX_PORTS['korg-volca-mix'] = { ins: [on(384, 140), on(505, 140), on(627, 140)], main: [on(993, 150), on(993, 226)], phones: [on(909.5, 150.5)], send: [on(849, 150.5)], power: on(259, 150.5) };
export const VOLCAMIX = { 'korg-volca-mix': {
  size: [193, 115, H, H], tall: 45, verified: true, opt: { body: '#17181a', ppm: 10, metal: 0.25 },
  draw: (p) => {
    const P = plan(p, 108, 84, 976, 581, { ink: INK }), T = tools(p, P, K, { ink: INK, st: 'extra-condensed', w: 650 }), { X, Y, at, g, t, ln, box, light } = T, M = (x, y, z = 0) => p.at(...at(x, y)).multiply(p.lift(z)), z = 2.5;
    brushed(p, '#1b1c1e', 0.06); T.screws([[139.5, 117], [1053, 118.5], [138.5, 630], [1053, 631]]);
    const jack = (x, y, r = 4.3) => { const [a, b] = at(x, y); p.shade(a, b, r * 1.3); p.solid.add(hoop(r, r * 0.45, 2), M(x, y), rgb('#2b2c2f')); p.dot(X(x), Y(y), r * 0.5, '#030303'); }, small = (x, y, turn = 0) => p.k(X(x), Y(y), { d: 6.6, h: 10, shape: 'pin', c: '#17181a', ticks: 0, turn });
    { const [a, b] = at(183, 111); g.strokeStyle = INK; g.lineWidth = 0.35; g.beginPath(); g.arc(a, b, 1.3, -0.9, Math.PI + 0.9); g.moveTo(a, b - 1.7); g.lineTo(a, b - 0.1); g.stroke(); } p.cap(X(183), Y(150), 7.6, 7.6, '', { round: 1, c: '#141517', edge: '#050506' }); t('DC IN 9V', 250, 111, z); jack(259, 150.5, 4.6);
    t('VOLCA|DC OUT', 185, 192.5, z); [231, 302, 372.5].forEach((y, i) => { t(String(i + 1), 140, y, z + 0.4); jack(184.5, y, 4.7); ln([[213, y], [258.5, y]], 0.4); p.poly([[X(213), Y(y - 5)], [X(213), Y(y + 5)], [X(205), Y(y)]], INK); });
    box(327, 104, 683, 644, { s: INK, lw: 0.4, r: 1.5 }); [['1', 384], ['2', 505], ['3-4', 627]].forEach(([s, x], i) => {
      T.tag(s, x, 105, 3, '#1b1c1e', INK); jack(x, 140); t('LO/HI CUT', x, 181.5, z); T.arcs(x, 228, 7.4, -140, 140, 0.35); p.k(X(x), Y(228), { d: 11.8, h: 14, c: '#1b1c1f', shape: 'cut', ticks: 0, turn: [0, -60, 20][i] }); t('SEND', x, 271, z); small(x, 302, -100);
      box(x - 5, 430, x + 5, 613, { f: '#040405', r: 1 }); for (let j = 0; j < 12; j++) ln([[x - (j === 2 ? 27 : 20), 446 + j * 13.8], [x + (j === 2 ? 27 : 20), 446 + j * 13.8]], j === 2 ? 0.5 : 0.25); if (i < 2) t('0dB', x + 60, 474, 1.9);
      const f = [476, 500, 486][i], [a, b] = at(x, f); p.shade(a, b + 2, 8); p.solid.add(cham(9.4, 16.2, 9, 1.6), M(x, f), rgb('#232427')); p.glow.add(cham(9.2, 1.1, 0.4, 0.1), M(x, f, 8.8), rgb('#5aa8ff'));
      p.cap(X(x), Y(373), 7, 7, 'M', { round: 1, c: '#1f2329', edge: '#050506', ink: '#9cc8ff', size: 2.6, t: 2.6 }); if (i < 2) { p.glow.add(hoop(3.4, 2.5, 0.3), M(x, 373, 2.5), rgb('#4a9cff')); } });
    [['AUX IN', 728.5], ['SYNC OUT', 788.5], ['SEND OUT', 849]].forEach(([s, x]) => { t(s, x, 115, z); jack(x, 150.5); }); { const [a, b] = at(909.5, 117); g.strokeStyle = g.fillStyle = INK; g.lineWidth = 0.35; g.beginPath(); g.arc(a, b, 1.5, Math.PI, 0); g.stroke(); for (const q of [-1.7, 0.95]) g.fillRect(a + q, b, 0.75, 1.5); } jack(909.5, 150.5);
    t('LINE', 990, 107, z); [[150, '#efefec', 'L'], [226, '#c0332c', 'R']].forEach(([y, c, s]) => { p.solid.add(wide(5, 1.2), M(993, y), rgb('#101112')); p.solid.add(hoop(4.1, 2.4, 2.6), M(993, y), rgb(c)); p.metal.add(hoop(3.3, 2.2, 7.5), M(993, y), rgb('#d9d9d4')); p.solid.add(hoop(2.25, 0.9, 7), M(993, y), rgb(c)); t(s, 1031, y, z); });
    [['WIDTH', 728.5, 0], ['DYNAMICS', 819, -50], ['SPEED', 909.5, -20]].forEach(([s, x, r]) => { t(s, x, 195, z); small(x, 226, r); }); [['TEMPO', 728.5, -10], ['VOLUME', 910, 30]].forEach(([s, x, r]) => { t(s, x, 271, z); small(x, 303, r); });
    box(770, 272, 868, 350, { f: '#060a18', r: 0.8 }); p.seg7(X(781), Y(290), '120', 4, 8.2, 5.7, '#58a6ff', '#060a18', '#101c3a'); p.cap(X(727.5), Y(374), 8, 8, '', { c: '#d8d5c8', edge: '#050506', t: 2.6, ink: '#222', icon: (q) => { q.beginPath(); q.moveTo(-1.3, -1.5); q.lineTo(1.6, 0); q.lineTo(-1.3, 1.5); q.fill(); } });
    korg(p, X(827), Y(424), 5.4, INK); t('volca mix', 796, 480, 7.2, { w: 500, st: 'normal' }); t('ANALOGUE PERFORMANCE MIXER', 783, 505, 1.9, { st: 'condensed' });
    [['L', 967], ['R', 1013]].forEach(([s, x], k) => { t(s, x, 265, z); ['#ff3a2c', '#ff9a2c', '#b6e34a', '#b6e34a'].forEach((c, j) => light(x, 287 + j * 20.5, j > 1, { c, r: 1.15, m: meter(0.95 - j * 0.24, k * 3) })); });
    t('SPEAKER', 966, 385, z); box(925, 397, 1006, 453, { f: '#050506', r: 0.6 }); p.rk(X(965.5), Y(425), 15, 9.6, '#1a1b1d'); t('ON', 914, 425, 2.1, { a: 'right' }); t('OFF', 1015, 425, 2.1, { a: 'left' });
    for (const [x, y] of [[228, 548], [965.6, 548]]) for (const [r, n] of [[0, 1], [22, 6], [48, 12], [75, 18]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; p.dot(X(x + Math.sin(a) * r), Y(y - Math.cos(a) * r), 1.35, '#020203'); }
  },
} };
