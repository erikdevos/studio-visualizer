// Roland TR-606 Drumatix, laid out from a straight-on photo; x and y are positions in that photo (0.1369 mm per px).
// It has the case, the knobs and the buttons of the TB-303.
import { R, chase, steady } from './kit.js';
import { plan } from './replicas.js';
import { roland } from './airas.js';
import { tools } from './electribes.js';
import { back, parts, solid, strokes } from './tb303.js';

const K = 0.1369, W = 300, D = 146, FACE = '#9fa09f', BLK = '#1b1a1b', INK = '#1d1c1d', ON = '#efeeea', WHITE = '#cfcfca', ORANGE = '#c25a2c', RED = '#ff2a24';
/** "Drumatix": top 218, x-height 232, foot 267 */
const DRUM = [[[1835, 267], [1835, 232], [1875, 232]], [[1885, 228], [1885, 263], [1924, 263], [1924, 228]], [[1936, 267], [1936, 232], [1987, 232], [1987, 267]], [[1961.5, 232], [1961.5, 267]], [[2045, 232], [2000, 232], [2000, 263], [2041, 263]], [[2041, 228], [2041, 267]], [[2063, 213], [2063, 263], [2092, 263]], [[2053, 232], [2092, 232]], [[2104.5, 228], [2104.5, 267]], [[2118, 229], [2167, 266]], [[2167, 229], [2118, 266]]];

export const TR606 = { 'roland-tr-606': {
  size: [W, D, 30, 43], tall: 55, verified: true,
  opt: {
    body: FACE, ppm: 10, metal: 0.18, solid, deck: [43, 2.4, 30, D - 9.8, W - 5], rearWidth: W,
    rear: back([['din', 20.6], ['big', 6.4], ['j', 72.8], ['j', 76.9], ['big', 81.9], ['big', 88.2]], 93.5, 12.8),
  },
  draw: (p) => {
    const P = plan(p, 134, 118, 2155, 995, { bg: FACE, ink: INK }), T = tools(p, P, K, { ink: INK, st: 'semi-condensed', w: 560, led: RED }), { X, Y, at, t, box, g } = T, { line, L, groove, inv, hole, scale, knob, selector, press, led } = parts(p, T, K);
    const wh = { c: ON, w: 620 }, tri = (x, y) => p.poly([[X(x - 9), Y(y + 8)], [X(x + 9), Y(y + 8)], [X(x), Y(y - 8)]], INK), step = (i) => 537 + 96.3 * i;

    // top strip
    for (const x of [668, 1663]) line([[x, 133], [x, 292]], 0.55); groove(308);
    for (const [x, y] of [[245, 145], [385, 145], [551, 144], [1698, 138], [1786, 138], [1895, 137], [2038, 136], [2155, 136]]) tri(x, y);
    for (const [s, x, y, h] of [['RUN/STOP (DP-2)', 256, 172, 3.1], ['INPUT', 344, 146, 2.5], ['OUTPUT', 433, 146, 2.5], ['SYNC', 552, 171, 3.1], ['LT', 1725, 138, 2.5], ['HT', 1815, 138, 2.5], ['TRIGGER OUT', 1743, 165, 3], ['HEADPHONE', 1901, 164, 3], ['OUTPUT', 2035, 163, 3], ['DC 9V', 2157, 163, 3]]) L(s, x, y, h);
    line([[385, 156], [385, 174], [518, 173]], 0.3);
    roland(g, ...at(216, 223), 7.3, INK); strokes(p, at, [[[1769, 267], [1769, 218], [1821, 218], [1821, 263], [1766, 263]]], 1.1, 2); strokes(p, at, DRUM, 1.1, 1); p.dot(X(2104.5), Y(218), 0.75, INK);
    /** names with large and small capitals, as one line around x */
    const names = (x, list) => { const f = (h) => { g.font = `600 semi-condensed ${h}px "Archivo Variable", sans-serif`; }, w = list.map(([s, h]) => { f(h); return g.measureText(s).width; }); let [a, b] = at(x, 150); a -= w.reduce((n, q) => n + q, 0) / 2; g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; list.forEach(([s, h], i) => { f(h); g.fillText(s, a, b); a += w[i]; }); };
    const B = 3.6, S = 2.6;
    [[[['AC', B], ['CENT', S]], 30], [[['B', B], ['ASS', S], [' D', B], ['RUM', S]], 55], [[['S', B], ['NARE', S], [' D', B], ['RUM', S]], 10], [[['L.H.T', B], ['OM', S]], -20], [[['CY', B], ['MBAL', S]], 75], [[['O.C.H', B], ['I HAT', S]], -45]].forEach(([s, a], i) => { const x = 762 + 161 * i; names(x, s); box(x - 5, 156, x + 5, 168, { f: INK }); scale(x, 227, 30, 8.9, 10.4, true); hole(x, 227, 7.7); knob(x, 227, 5.4, 12, a); });

    // middle strip
    for (const [s, x, a] of [['TEMPO', 442, 5], ['VOLUME', 2010, 40]]) { L(s, x, 346, 3.5, { w: 620 }); scale(x, 486, 15, 13, 14.9); hole(x, 486, 11.6); knob(x, 486, 8.7, 16.5, a); }
    for (const [s, x, y] of [['SLOW', 356, 577], ['FAST', 522, 577], ['POWER SW', 1849, 571], ['OFF', 1930, 571], ['MAX', 2094, 571]]) L(s, x, y, 2.5);
    inv('TRACK', 678, 346, 86, 24, 3.5); L('INSTRUMENT', 813, 346, 3.5, { w: 620 }); L('MODE', 1084, 345, 3.5, { w: 620 }); for (const [x, a] of [[760, -104], [1083, 94]]) { hole(x, 486, 11.6); selector(x, 486, a); }
    [['AC', 617, 645, 666, 512], ['BD', 617, 645, 667, 464], ['SD', 642, 670, 693, 420], ['LT', 688, 715, 738, 385], ['HT', 840, 810, 785, 385], ['CY', 880, 851, 828, 420], ['OH', 906, 875, 855, 464], ['CH', 905, 875, 854, 512]].forEach(([s, x, n, d, y], i) => { L(s, x, y, 2.8); inv(String(i + 1), n, y, 20, 18, 2.6); p.dot(X(d), Y(y + (y < 400 ? 9 : 0)), 0.45, INK); });
    inv('WRITE', 1191, 405, 71, 21, 2.9); inv('PLAY', 1220, 446, 56, 21, 2.9); inv('TRACK', 1325, 426, 71, 21, 2.9); L('PLAY', 1222, 500, 2.9); L('WRITE', 1208, 546, 2.9); L('PATTERN', 1334, 521, 2.9); for (const [x, y] of [[1143, 406], [1175, 446], [1184, 497], [1167, 545]]) p.dot(X(x), Y(y), 0.45, INK);
    for (const q of [[[1226, 405], [1273, 405], [1273, 446], [1248, 446]], [[1273, 426], [1290, 426]], [[1250, 501], [1274, 501], [1274, 545], [1244, 545]], [[1274, 521], [1288, 521]]]) line(q, 0.28);
    { const A = (x0, y0, x1, y1, s, font) => { const [a, b] = at(x0, y0), [c, d] = at(x1, y1); g.save(); g.font = `${font} 100px "Archivo Variable", sans-serif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = INK; const q = g.measureText(s); g.translate(a, d); g.scale((c - a) / q.width, (d - b) / 69); g.fillText(s, 0, 0); g.restore(); }; A(1630, 435, 1838, 479, 'TR-606', '480 normal'); A(1425, 496, 1838, 529, 'Computer Controlled', '460 normal'); line([[1424, 488], [1838, 488]], 0.25); }

    // lower plate in its raised frame, black with white print
    { const [a, b] = at(134, 622), [c, d] = at(156, 651), [e, f] = at(2259, 1088); g.fillStyle = '#9b9c9b'; g.fillRect(0, b, p.w, p.l - b); g.fillStyle = 'rgba(40,38,34,.6)'; g.fillRect(0, b, p.w, 0.5); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, b + 0.5, p.w, 0.7); g.fillStyle = '#0d0c0d'; g.fillRect(c, d, e - c, f - d); g.fillStyle = BLK; g.fillRect(c + 0.5, d + 0.7, e - c - 1, f - d - 1); }
    const fr = (a, b, c, d, lw = 0.45) => box(a, b, c, d, { s: ON, lw }), wl = (pts, w = 0.45) => line(pts, w, ON);
    fr(169, 660, 373, 824); fr(168, 829, 372, 1082); fr(379, 659, 2031, 1081); fr(2035, 657, 2243, 822); fr(2036, 827, 2244, 1080);

    // left: clear, run
    fr(177, 682, 229, 713, 0.35); t('D.C.', 203, 698, 3.75, { ...wh, it: 'italic ', w: 700 }); fr(233, 682, 366, 713, 0.35); L('BAR RESET', 299.5, 698, 3.1, wh); L('PATTERN CLEAR', 271, 736, 3, wh); press(271, 777, 84, 42);
    L('RUN', 234, 854, 2.6, wh); L('BATTERY', 327, 854, 2.55, wh); led(274, 854, true, steady); press(273, 927, 130, 88); L('RUN/STOP', 268, 1003, 3.3, wh);

    // scale switch with its lines to the four rows
    box(417, 685, 454, 817, { f: '#050505' }); [704.5, 731.6, 762, 792.5].forEach((y, i) => { t(String(4 - i), 394, y, 3.6, { ...wh, w: 680 }); p.dot(X(405.5), Y(y), 0.55, ON); });
    { const [a, b] = at(435, 792.5); p.b(X(435), Y(792.5), 4.6, 4, { c: '#b9babb', t: 3 }); g.fillStyle = '#222'; g.fillRect(a - 2, b - 0.2, 4, 0.4); }
    for (const q of [[[454, 704], [465, 704], [477, 683], [487, 683]], [[454, 733], [487, 733]], [[454, 762], [465, 762], [477, 775], [487, 775]], [[454, 793], [465, 793], [477, 812], [487, 812]]]) wl(q, 0.35);
    L('SCALE', 432, 832, 3.1, wh); L('FUNCTION', 432, 866, 3.1, wh); press(431, 926, 44, 88);

    // note values over the steps
    wl([[488, 659], [488, 826]]); for (const y of [705, 754, 791]) wl([[488, y], [2031, y]]);
    const note = (i, y, flag) => { const [a, b] = at(step(i) - 4, y + 7); g.save(); g.translate(a, b); g.fillStyle = g.strokeStyle = ON; g.beginPath(); g.ellipse(0, 0, 0.95, 0.68, -0.5, 0, 7); g.fill(); g.lineWidth = 0.35; g.beginPath(); g.moveTo(0.75, -0.2); g.lineTo(0.75, -3.4); if (flag) { g.quadraticCurveTo(1, -2.3, 1.9, -2); g.quadraticCurveTo(2, -1.4, 1.6, -0.9); } g.stroke(); g.restore(); };
    const slur = (x0, x1, y, h, half) => { const [a, b] = at(x0, y), [c, d] = at(x1, y), q = (h * 2) * K; g.strokeStyle = ON; g.lineWidth = 0.4; g.beginPath(); g.moveTo(a, b); if (half) g.quadraticCurveTo((a + c) / 2, b - q * half, c, d - q * half * 0.4); else g.quadraticCurveTo((a + c) / 2, b - q, c, d); g.stroke(); }, bar = (i, y0, y1) => wl([[step(i + 0.5) - 3, y0], [step(i + 0.5) - 3, y1]]);
    for (const i of [0, 2, 4, 6, 8, 10, 12, 14]) note(i, 686, true); for (const i of [0, 6]) slur(step(i) + 17, step(i + 4) - 11, 674, 8); slur(step(12) + 17, 2022, 671, 7); for (const i of [5, 11]) bar(i, 659, 754);
    for (const i of R(0, 15, 16)) note(i, 733, true); for (const i of [0, 3, 6, 9, 12]) slur(step(i) + 14, step(i + 2) - 9, 720, 4); slur(step(15) + 12, 2024, 717, 2, 0.5); for (const i of [2, 8, 14]) bar(i, 705, 754);
    for (const i of [0, 8]) note(i, 772, false); for (const i of [0, 4, 8, 12]) note(i, 808, false); bar(7, 754, 826); for (const i of [3, 11]) bar(i, 791, 826);

    // sixteen steps on white
    box(486, 826, 2031, 989, { f: WHITE }); for (let i = 0; i < 1600; i++) { const [a, b] = at(488 + p.rnd() * 1540, 828 + p.rnd() * 158); g.fillStyle = p.rnd() > 0.5 ? 'rgba(255,255,255,.3)' : 'rgba(110,108,104,.16)'; g.fillRect(a, b, 0.35, 0.35); }
    box(381, 1028, 2028, 1075, { f: WHITE }); const run = chase(16, { prog: [0, 4, 8, 10, 12] });
    R(0, 15, 16).forEach((i) => {
      const x = step(i); if (i < 15) line([[x + 46, 826], [x + 46, 989]], i % 4 === 3 ? 0.6 : 0.25, BLK);
      led(x, 853, i % 4 === 0, (_, q) => run(i, q)); press(x, 926, 44, 88); L(String(i + 1), x - 1, 1010, 3.4, { c: ORANGE, w: 480 });
      box(x - 23, 1038, x + 21, 1066, { f: BLK, r: 0.5 }); const s = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '100', '200', '', '', 'DEL', 'INS'][i]; if (s) L(s, x - 1, 1052, s.length > 2 ? 3 : 3.5, { ...wh, w: 680 }); else wl([[x - 16, 1062], [x + 14, 1042]], 0.35);
    });
    /** tag with an arrow to the right */
    const arrow = (x0, x1, y, h, c, fill) => { const a = h / 2, q = [[x0, y - a], [x1 - 24, y - a], [x1 - 24, y - a * 0.35], [x1 - 18, y - a * 0.35], [x1 - 18, y - a], [x1, y], [x1 - 18, y + a], [x1 - 18, y + a * 0.35], [x1 - 24, y + a * 0.35], [x1 - 24, y + a], [x0, y + a]]; if (fill) p.poly(q.map(([u, v]) => [X(u), Y(v)]), c); else line([...q, q[0]], 0.28, c); };
    arrow(383, 511, 1008, 29, ORANGE); L('LAST STEP', 433, 1009, 2.5, { c: ORANGE, w: 480 }); arrow(390, 491, 1052, 28, BLK, true); L('BAR', 428, 1053, 3.1, { ...wh, w: 680 });

    // right: pattern group, write
    fr(2106, 663, 2166, 694, 0.35); t('S', 2136, 679, 3.4, { ...wh, it: 'italic ' }); wl([[2127, 688], [2145, 670]], 0.3); for (const [x, y] of [[2123, 676], [2149, 682]]) p.dot(X(x), Y(y), 0.35, ON);
    for (const [s, x] of [['I', 2073], ['II', 2203]]) { L(s, x, 716, 3.6, { ...wh, w: 700 }); const w = s.length * 4 + 2; for (const q of [-8.5, 8.5]) wl([[x - w, 716 + q], [x + w, 716 + q]], 0.3); }
    led(2100, 716, true, steady); led(2174, 716, false); L('PATTERN GROUP', 2137, 742, 3, wh); press(2139, 774, 84, 42);
    fr(2108, 835, 2169, 865, 0.35); t('D.S.', 2138, 850, 3.75, { ...wh, it: 'italic ', w: 700 }); press(2140, 925, 130, 88); fr(2063, 976, 2216, 1007, 0.35); L('WRITE/NEXT', 2140, 992, 3.3, wh); L('TAP', 2141, 1026, 3.1, wh); L('STEP RESET', 2138, 1052, 3.1, wh);
  },
} };
