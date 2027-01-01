// Detailed models of the gear in the owner's collection.
// Sizes: [width, depth, front height, rear height] in mm, from manufacturer / retailer spec sheets.
import { R, meter } from './kit.js';

export const OWNED = {};
const def = (id, size, opt, draw) => { OWNED[id] = { size, opt, draw, verified: true }; };

// ---- 6-channel mixer with FX (generic, no brand)
def('generic-mixer-6fx', [250, 235, 42, 66], { body: '#2c2f33' }, (p) => {
  p.bg('#33373b').box(1.5, 2, 98.5, 15, { f: '#24272a', r: 1 }).txt('6-CHANNEL MIXER', 82, 19, 3, { w: 800 });
  const X = R(7, 57, 6);
  p.j(X, 6, '', { r: 5.2 }).j(X, 12, '', { r: 3.2 }).j([72, 79, 86, 93], 8.5, 'MAIN L|MAIN R|PHONES|SEND', { r: 5 });
  X.forEach((u, i) => { if (i) p.line([[u - 5, 17], [u - 5, 97]], '#1d1f22', 0.6); p.txt(String(i + 1), u, 97, 3.4, { w: 800 }); });
  [[22, 'GAIN', '#d6312b'], [31, 'HIGH', '#4b8fd6'], [40, 'MID', '#4b8fd6'], [49, 'LOW', '#4b8fd6'], [58, 'FX', '#d9b13b'], [67, 'PAN', '#e9e8e3']].forEach(([v, l, c]) => p.k(X, v, { d: 9, h: 11, c, line: '#17181a', ticks: 1 }, X.map(() => l), { size: 1.6 }));
  p.s(X, 84, 40, { c: '#f1f1ee', w: 7 }).box(64, 23, 98, 56, { f: '#24272a', r: 1.5 }).txt('DIGITAL FX', 81, 26, 2.4).scr(69, 29, 80, 38, { t: '07', c: '#ff3b2e' }).k(89, 34, 'blk:15', 'PROGRAM').k([72, 81, 90], 49, { d: 10, c: '#d9b13b', line: '#17181a' }, 'TIME DEPTH RETURN');
  for (let i = 0; i < 8; i++) p.led([69, 72], 90 - i * 3.4, i > 6 ? '#ff3b2e' : i > 4 ? '#ffb02e' : '#39e36b', i < 5, 0.9, meter(i * 0.115 + 0.05));
  p.s(90, 82, 46, { c: '#d6312b', w: 9, lab: 'MAIN' }).k(80.5, 72, 'blk:12', 'PHONES');
});
