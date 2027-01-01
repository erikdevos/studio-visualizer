// Novation Circuit Tracks and Rhythm. Both share one housing; x and y are positions in a straight-on photo of the Rhythm.
import { R, chase, beat, steady } from './kit.js';
import { plan } from './replicas.js';

const F = { w: 600, st: 'normal' };
const draw = (d) => (p) => {
  const { X, Y, at, g } = plan(p, 36, 32, 1204, 1054, { bg: d.bg, ink: d.ink }), t = (s, x, y, z = 3.1, o = {}) => p.txt(s, X(x), Y(y), z, { ...F, ...o });
  p.box(0, 0, 100, 100, { s: '#101113', lw: 1.6, r: 1.5 }); p.txt('CIRCUIT', X(88), Y(91), 6.6, { w: 800, st: 'expanded', a: 'left' }); g.font = '800 expanded 6.6px "Archivo Variable", sans-serif'; const w = g.measureText('CIRCUIT').width; p.txt(d.name, X(88) + ((w + 2.2) * 100) / p.w, Y(91), 6.6, { w: 350, st: 'expanded', a: 'left' });
  // the Novation sign
  { const [x, y] = at(1156, 116); g.save(); g.translate(x, y); g.fillStyle = d.ink; g.beginPath(); g.roundRect(-6.9, -6.9, 13.8, 13.8, 1); g.fill(); g.rotate(Math.PI / 4); g.fillStyle = d.bg; g.beginPath(); g.roundRect(-4.1, -4.1, 3.7, 8.2, [0, 0, 0, 0]); g.fill(); g.beginPath(); g.roundRect(0.5, -4.1, 3.6, 8.2, [0, 3.4, 0, 0]); g.fill(); g.restore(); }
  // knobs, each in a ring that is open at its light
  const arc = (x, y, r, gap, ends) => { const [a, b] = at(x, y), q = (Math.PI * gap) / 180, s = Math.PI / 2 + q, e = Math.PI / 2 - q + Math.PI * 2; g.strokeStyle = d.ink; g.lineWidth = 0.42; g.beginPath(); g.arc(a, b, r, s, e); if (ends) { g.moveTo(a + Math.cos(s) * r, b + Math.sin(s) * r); g.lineTo(a + Math.cos(s) * (r + 1.4), b + Math.sin(s) * (r + 1.4)); g.moveTo(a + Math.cos(e) * r, b + Math.sin(e) * r); g.lineTo(a + Math.cos(e) * (r + 1.4), b + Math.sin(e) * (r + 1.4)); } g.stroke(); };
  const kn = (x, y, big, mark) => p.k(X(x), Y(y), { d: big ? 20 : 17.6, h: big ? 16 : 14.5, c: '#1b1c1f', ticks: 0, shape: 'flare', skirt: 0, mark, ...(mark ? { turn: -130 } : {}) }), light = (x, y, c, m, on) => p.bar(X(x), Y(y), 5.2, 2.1, c, m, on, '#8d8786');
  kn(154, 195, 0, 1); arc(154, 195, 11.4, 30, 1); t('Master Volume', 154, 259); d.macros.forEach((s, i) => { const x = 267 + i * 105.9, y = i % 2 ? 195 : 318; kn(x, y); arc(x, y, 11.4, 21); light(x, y + 54.5, d.led, (_, r) => ({ ...steady(0, r) }), 0.35 + ((i * 5) % 7) / 10); t(`${i + 1} ${s}`, x, y + 71, s.length > 13 ? 2.95 : 3.1); });
  kn(1121, 320, 1, 1); arc(1121, 320, 12.8, 30, 1); light(1121, 381, '#eafaff', steady, 0.9); t('Master Filter', 1121, 398);
  // black keys; sub is the second function at the bottom edge, hot ones have their print lit
  const key = (x, y, h, s, { sub, hot, icon, m } = {}) => { p.cap(X(x), Y(y), 18.6, h, s, { c: '#212329', ink: hot || '#eceef2', edge: '#0f1013', t: 2, size: 3, o: { w: 550, st: 'normal' }, icon: (q) => { if (icon) icon(q); if (sub) { q.fillStyle = hot || '#eceef2'; q.font = '550 2.75px "Archivo Variable", sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(sub, 0, h / 2 - 2.9); } }, m, lc: '#ffffff' }); };
  const up = (f) => (q) => { q.fillStyle = d.arrow; q.beginPath(); q.moveTo(-2.2, 1.9 * f); q.lineTo(2.2, 1.9 * f); q.lineTo(0, -1.9 * f); q.fill(); }, xs = R(266, 1010, 8);
  key(152, 453, 9.2, d.left[0]); xs.forEach((x, i) => key(x, 453, 9.2, ['', '', '1-16|17-32', 'Tempo|Swing', 'Clear', 'Duplicate', 'Save', 'Projects'][i], { icon: i < 2 ? up(i ? 1 : -1) : 0, hot: i === 2 ? d.page : 0 })); key(1122, 453, 9.2, 'Shift');
  if (d.pads) t(d.pads, 152, 418); 'Tap Click Mutate Setup Packs'.split(' ').forEach((s, i) => t(s, xs[i + 3], 418));
  key(152, 545, 18.6, d.left[1], { sub: d.sub }); xs.forEach((x, i) => key(x, 545, 18.6, d.tracks[i], { hot: d.red && !i ? '#ff8a6e' : 0 })); key(1122, 545, 18.6, 'Patterns', { sub: 'View Lock', hot: d.red ? 0 : '#59c8f2' });
  [['Note', 'Expand', 659], ['Velocity', 'Fixed', 765], ['Gate', 'Micro Step', 871], ['Pattern|Settings', 'Probability', 977]].forEach(([s, sub, y], i) => key(152, y, 18.6, s, { sub, hot: d.red && i === 1 ? '#ff8a6e' : 0 }));
  key(1122, 659, 18.6, 'Mixer', { sub: d.red && 'Grid FX' }); key(1122, 765, 18.6, 'FX', { sub: 'Side Chain' }); key(1122, 871, 18.6, '', { sub: 'Rec Quantise', icon: (q) => { q.fillStyle = '#eceef2'; q.beginPath(); q.arc(0, 0, 2, 0, 7); q.fill(); } }); key(1122, 977, 18.6, '', { icon: (q) => { q.fillStyle = '#eceef2'; q.beginPath(); q.moveTo(-1.7, -2); q.lineTo(2, 0); q.lineTo(-1.7, 2); q.fill(); } });
  // the 32 pads: steps on the upper rows, sounds below
  d.rows.forEach((c, j) => xs.forEach((x, i) => { const s = i + (j % 2) * 8, step = d.red ? j < 2 : 1, m = step ? chase(d.red ? 16 : 32, { base: 0.42, prog: d.on.filter((q) => (d.red ? q < 16 : 1)) })(d.red ? s : i + j * 8, 0.72) : beat((i * 3 + j) % 8, 8 + (i % 2) * 8, 0.45)(0, 0.72); p.b(X(x), Y(659 + j * 106), 18.8, 18.8, { c: c[i % c.length], lit: 0.72, t: 2.4, frame: '#24272c', m: () => m }); }));
  if (d.foot) d.foot.forEach((s, i) => s && t(s, xs[i], 1035, 3.1, { c: '#4c555c' }));
};
const dev = (d) => ({ size: [240, 210, 26, 30], verified: true, opt: { body: d.body, round: 3, ppm: 8, base: 0 }, draw: draw(d) });

export const CIRCUITS = {
  'novation-circuit-rhythm': dev({
    name: 'RHYTHM', bg: '#83929c', body: '#2a2c30', ink: '#191b1f', led: '#ffd9cf', arrow: '#ffd9cf', page: '#58c9ea', red: 1, pads: 'Drum Pads', left: ['Sample Rec', 'Sample'], sub: 'Sample Mode', tracks: '1 2 3 4 5 6 7 8'.split(' '), on: [0, 3, 6, 8, 10, 14],
    macros: ['Tune', 'Start', 'Length', 'Slope', 'Distortion', 'HP Filter', 'LP Filter', 'Resonance'], foot: ['One Shot', 'Gated', 'Loop', 'Reverse', 'Choke', '', 'Keyboard', 'Slice'],
    rows: [['#4cc2ff'], ['#4cc2ff'], ['#ffd9d4', '#ffd2d6', '#ffdcd2', '#f7ecb4', '#ffdcae', '#ffdf98', '#ffe070', '#ffdf78'], ['#ffcb5c', '#ffcb5c', '#ffcd64', '#ffa45c', '#ffb75a', '#ff9a68', '#ff9a58', '#ff8a5e']],
  }),
  'novation-circuit-tracks': dev({
    name: 'TRACKS', bg: '#2b2c2f', body: '#1d1e20', ink: '#eceef0', led: '#f3d9ff', arrow: '#cfe4ff', page: '#4a4d55', left: ['Scales', 'Preset'], tracks: ['Synth 1', 'Synth 2', 'MIDI 1', 'MIDI 2', 'Drum 1', 'Drum 2', 'Drum 3', 'Drum 4'], on: [0, 4, 6, 8, 11, 14, 16, 19, 22, 24, 28, 30],
    macros: ['Oscillator', 'Oscillator Mod', 'Amp Envelope', 'Filter Envelope', 'Filter Frequency', 'Resonance', 'Modulation', 'FX'], rows: Array.from({ length: 4 }, () => ['#ecc0f8', '#3cf0dc', '#45b0ff', '#f6bdfc', '#ffb98c', '#d8f26a', '#b9b4ff', '#1fe2ff']),
  }),
};
