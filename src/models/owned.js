// Detailed models of the gear in the owner's collection.
// Sizes: [width, depth, front height, rear height] in mm, from manufacturer / retailer spec sheets.
import { R, chase, beat, lfo, meter, steady } from './kit.js';

export const OWNED = {};
const def = (id, size, opt, draw) => { OWNED[id] = { size, opt, draw, verified: true }; };

// low black front with the outlined touch keys, blue panel above it
const jtKeys = (p) => {
  const n = 9, W = p.w / n, g = p.g, wht = '#e4e5e4', H = p.l, B = [2, 3, 5, 6, 7, 9].map((i) => (i - 1) * W);
  for (let i = 0; i < n; i++) {
    const x = i * W + 0.8, e = (i + 1) * W - 0.8, l = B.includes(i * W) ? 2.6 : 0, r = B.includes((i + 1) * W) ? 2.6 : 0, y = H * 0.55;
    g.beginPath(); g.moveTo(x + l, 1); g.lineTo(e - r, 1); g.lineTo(e - r, r ? y - 1.5 : y); if (r) g.quadraticCurveTo(e - r, y, e, y + 0.6); g.lineTo(e, H - 2); g.quadraticCurveTo(e, H - 1, e - 1, H - 1); g.lineTo(x + 1, H - 1); g.quadraticCurveTo(x, H - 1, x, H - 2); g.lineTo(x, y + (l ? 0.6 : 0)); if (l) g.quadraticCurveTo(x + l, y, x + l, y - 1.5); g.closePath(); g.fillStyle = '#0b0c0d'; g.fill(); g.strokeStyle = wht; g.lineWidth = 0.45; g.stroke();
  }
  for (const x of B) { p.path(g, x - 2.7, 1, 5.4, H * 0.48, 0.8); g.fillStyle = '#b9bbbb'; g.fill(); g.save(); g.clip(); g.strokeStyle = '#17181a'; g.lineWidth = 0.35; g.beginPath(); for (let k = -20; k < 40; k += 2.4) { g.moveTo(x - 4, k); g.lineTo(x + 4, k + 8); g.moveTo(x + 4, k); g.lineTo(x - 4, k + 8); } g.stroke(); g.restore(); p.path(g, x - 2.7, 1, 5.4, H * 0.48, 0.8); g.strokeStyle = wht; g.stroke(); }
};
def('behringer-jt-4000m-micro', [130, 93, 13, 36], { body: '#3b4965', apron: { d: 33, slope: 13, lift: 18, c: '#17181a', draw: jtKeys, edge: (p) => p.txt('behringer', 50, 50, 7.5, { c: '#b98a4e', st: 'expanded' }) } }, (p) => {
  p.bg('#3b4965'); const O = '#f0932b';
  p.usb(11.7, 13).box(22.5, 9.5, 28.5, 16.5, { f: '#0f1012' }).k(27, 13, { d: 2.6, h: 6, line: 0, ticks: 0, skirt: 0 }).j([36.5, 88], 13.5, 'MIDI IN|PHONES', { r: 3.4 }).txt('JT-4000M', 53, 10, 5.2, { c: O, w: 700, st: 'normal' }).txt('MICRO', 66.6, 11, 2.5, { w: 500 }).txt('HYBRID MODELING SYNTHESIZER', 54, 18, 1.5).k(74.5, 13, 'sm:6.5');
  p.box(4.8, 28, 95, 92, { s: '#14161a', lw: 0.8, r: 1.5 }).line([[4.8, 67], [95, 67]], '#14161a', 0.7);
  p.k(11.7, 42, 'sm:7').txt('+ ENTER', 11.7, 61, 1.8, { c: O }).dot(27, 46, 2.7, '#dfe2e8').line([[22, 53], [32, 39]], '#dfe2e8', 0.7).ring(27, 46, 4.6, 'rgba(223,226,232,.4)', 0.3);
  p.scr(41, 38, 59.5, 55, { t: ['BEHRINGER', 'JT-4000M MICRO'], c: '#5fd4ff', bg: '#06121c', size: 2.1, a: 'left' });
  p.k([74.5, 88], 45, 'sm:7.5').txt('ANALOG FILTER', 81.2, 32.5, 1.7, { c: O }).labels([74.5, 88], 62.5, 'CUTOFF RESO', 1.7, { c: O });
  const B = [11.7, 27, 42.3, 57.6, 73, 88]; p.labels(B, 70.5, 'OSC-X LFO-X FILTER AMP ARP SETTINGS', 1.8, { c: O }).k(B, 81.5, { d: 5.4, h: 2.6, line: 0, ticks: 0, skirt: 0, c: ['#6b2420', '#6e7688', '#6b2420', '#6e7688', '#6b2420', '#6b2420'], glow: 0 });
  B.forEach((u, i) => (i % 2 && i < 5 ? 0 : p.led(u, 81.5, '#ff4a40', true, 2.6, i === 4 ? beat(0, 2, 0.1) : i ? steady : lfo(16), 2.75)));
});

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
