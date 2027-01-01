// Arturia MicroFreak and MiniFreak, each in three editions. x and y are positions in straight-on product photos.
import { R, beat, chase, steady, lfo } from './kit.js';
import { kit } from './arturia.js';

export const FREAKS = {};
const FF = '"Archivo Variable", sans-serif', L = { a: 'left' };
const ORANGE = '#f0692a', AMBER = '#f5a83c', WHITE = '#efeeea', BLK = '#141517';

/** looks of the three editions */
const ED = {
  Standard: { ink: '#eef0f1', blue: '#5aa2e6', osc: ORANGE, enc: WHITE, sub: '#9aa1a8', led: '#ffffff', trace: '#b06a43' },
  Vocoder: { ink: '#23262b', blue: '#6fa6d8', osc: '#f28a45', enc: WHITE, sub: '#8a8f96', led: '#7fbaff', trace: '#e08a4a', light: 1 },
  Stellar: { ink: '#f4f5f7', blue: '#5a9cf2', osc: AMBER, enc: BLK, sub: '#8d939b', led: '#c4d4ff', trace: '#a8743a', stars: 1 },
};

/** what both have in common: knobs with their printed rings, round buttons, lights and drawings */
function freak(p, box, bg, e, mm, k) {
  const P = kit(p, ...box, bg, e.ink, e.blue), { X, Y, at, g, t, bl } = P, ink = e.ink;
  const arc = (x, y, r, a, b, c = ink, lw = 0.3) => { const [cx, cy] = at(x, y); g.beginPath(); g.arc(cx, cy, r, a, b); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
  const gem = (c, line = 0, d = k.d) => ({ d, h: d * 1.08, c, line, ticks: 0, shape: 'gem' });
  /** endless knob in a full ring; pot in an open ring with two little feet */
  const enc = (x, y, c = e.enc) => { arc(x, y, k.r, 0, 7); p.k(X(x), Y(y), gem(c)); };
  const osc = (xs, y, c = e.osc) => p.k(xs.map(X), Y(y), gem(c));
  const pot = (x, y, line = WHITE) => { arc(x, y, k.r, 0.76 * Math.PI, 2.24 * Math.PI); const [cx, cy] = at(x, y), a = k.r * 0.73, b = k.r * 0.68; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(cx + s * a, cy + b); g.lineTo(cx + s * (a - 0.5), cy + b + 1.5); } g.strokeStyle = ink; g.lineWidth = 0.3; g.stroke(); p.k(X(x), Y(y), gem(BLK, line)); };
  const btn = (x, y, { on = 0, ring, m, d = k.b } = {}) => { if (ring) arc(x, y, d / 2 + 1.05, 0, 7, ring, 0.75); p.cap(X(x), Y(y), d, 0, '', { round: 1, c: on ? '#f4f6ff' : '#7a7d80', edge: '#1c1d20', t: 2.2 }); if (on || m) p.led(X(x), Y(y), e.led, !!on, d * 0.27, m, 2.35); };
  const led = (x, y, on = 0, m, c = e.led) => { p.dot(X(x), Y(y), k.l + 0.35, '#0e0f11'); p.led(X(x), Y(y), c, !!on, k.l, m || (() => steady(0, on ? 1 : 0))); if (!on && !m) p.dot(X(x), Y(y), k.l * 0.8, '#3a3630'); };
  /** section title with its line */
  const head = (s, a, b, y, x = (a + b) / 2, o) => { if (e.stars) return; t(s, x, y - k.up, k.h, o); P.ln([[a, y], [b, y]], 0.42); };
  /** modulation matrix: names slanted over the columns */
  const matrix = (cols, rows, x0, dx, ys, lit, rot, x1) => {
    const n = cols.length, a = ys[0] - (ys[1] - ys[0]) * 1.1, top = a - rot, z = ys[ys.length - 1];
    for (let i = 0; i <= n; i++) { const x = x0 - dx / 2 + dx * i; P.ln([[x, z], [x, a], [x + rot, top]], 0.25); } ys.forEach((y, j) => { P.ln([[x0 - dx / 2 - 3, y], [x0 - dx / 2 + dx * n, y]], 0.25); t(rows[j], x0 - dx / 2 - 5, y, k.s, { a: 'right' }); });
    cols.forEach((s, i) => { const inv = s.startsWith('Assign'), [cx, cy] = at(x0 + dx * i + 1, a); g.save(); g.translate(cx, cy); g.rotate(-Math.PI / 4); g.font = `600 condensed ${k.s * 1.05}px ${FF}`; g.textBaseline = 'middle'; g.textAlign = 'left'; if (inv && !k.wide) { const w = g.measureText(s).width; g.fillStyle = ink; g.fillRect(-0.7, -k.s * 0.62, w + 1.4, k.s * 1.24); } g.fillStyle = inv && !k.wide ? bg : ink; g.fillText(s, 0, 0.1); g.restore(); });
    ys.forEach((y, j) => cols.forEach((_, i) => led(x0 + dx * i, y, lit.includes(`${i}${j}`))));
    P.ln([[x0 - dx / 2 + dx * n + 6, (ys[0] + z) / 2], [x1, (ys[0] + z) / 2]], 0.25);
  };
  /** drawings of the Stellar edition, in mm around a point */
  const pic = (kind, x, y, s = 1, c = ink) => {
    const [cx, cy] = at(x, y); g.save(); g.translate(cx, cy); g.scale(s, s); g.strokeStyle = g.fillStyle = c; g.lineWidth = 0.35; g.lineCap = g.lineJoin = 'round'; const pl = (a, shut, f) => { g.beginPath(); a.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](u, v)); if (shut) g.closePath(); f ? g.fill() : g.stroke(); }, el = (u, v, a, b, r = 0, f) => { g.beginPath(); g.ellipse(u, v, a, b, r, 0, 7); f ? g.fill() : g.stroke(); };
    if (kind === 'star') pl([[0, -1.6], [0.35, -0.35], [1.6, 0], [0.35, 0.35], [0, 1.6], [-0.35, 0.35], [-1.6, 0], [-0.35, -0.35]], 1, 1);
    if (kind === 'planet') { el(0, 0, 1.5, 1.5); el(0, 0, 3, 0.8, -0.4); el(-0.4, -0.5, 0.3, 0.3); }
    if (kind === 'ufo') { el(0, 0.3, 3, 0.9, 0, 1); el(0, -0.5, 1.3, 1.1); for (const u of [-1.6, 0, 1.6]) pl([[u, 1.6], [u * 1.2, 2.5]]); }
    if (kind === 'rocket') { g.rotate(0.8); pl([[0, -3], [1, -1.2], [1, 1.3], [-1, 1.3], [-1, -1.2]], 1, 1); pl([[1, 0.3], [2, 1.9], [1, 1.5]], 1, 1); pl([[-1, 0.3], [-2, 1.9], [-1, 1.5]], 1, 1); pl([[0, 1.8], [0, 3]]); g.fillStyle = bg; el(0, -0.8, 0.45, 0.45, 0, 1); }
    if (kind === 'sat') { g.rotate(-0.7); g.fillRect(-0.7, -1, 1.4, 2); for (const u of [-1, 1]) { g.strokeRect(u * 2.2 - 1.1, -0.7, 2.2, 1.4); pl([[u * 2.2, -0.7], [u * 2.2, 0.7]]); } }
    if (kind === 'rover') { for (const u of [-1.9, 0, 1.9]) el(u, 1.5, 0.65, 0.65); g.fillRect(-2.2, -0.2, 4.4, 1); pl([[0.8, -0.2], [0.8, -1.9], [1.7, -1.9]]); pl([[-1.5, -0.2], [-2.1, -1.4]]); }
    if (kind === 'rock') el(0, 0, 1.5, 0.75, 0.2);
    if (kind === 'dish') { g.beginPath(); g.arc(0, 0, 1.3, 0.2, 2.6); g.fill(); pl([[0, 1], [-0.7, 2.3], [0.7, 2.3]], 1, 1); for (const r of [1.5, 2.3]) { g.beginPath(); g.arc(0, -0.2, r, -1.9, -0.5); g.stroke(); } }
    g.restore();
  };
  const curve = (pts, c = ink, lw = 0.3, dash) => { g.save(); if (dash) g.setLineDash(dash); P.ln(pts, lw, c); g.restore(); };
  /** the light on the display, drawn on the panel and as glow */
  const screen = (x0, y0, x1, y1, f) => { p.box(X(x0), Y(y0), X(x1), Y(y1), { f: '#07080c' }); const [a, b] = at(x0, y0), [c, d] = at(x1, y1); for (const q of [g, p.e]) { q.save(); q.translate(a, b); q.fillStyle = q.strokeStyle = '#dfe9ff'; f(q, c - a, d - b); q.restore(); } };
  const say = (q, s, x, y, z, w = 750, a = 'center', st = 'semi-condensed') => { q.font = `${w} ${st} ${z}px ${FF}`; q.textAlign = a; q.textBaseline = 'middle'; q.fillText(s, x, y); };
  const waves = (x, y, c = ink) => ['sine', 'tri', 'saw', 'sq', 'rnd', 'rnd'].forEach((w, i) => P.wave(w, x[Math.floor(i / 3)], y[i % 3], 0.62 * k.w, 0.35, c));
  return { ...P, arc, enc, osc, pot, btn, led, head, matrix, pic, curve, screen, say, waves };
}

// ---------------------------------------------------------------- MicroFreak
const logo = (q, w, h) => { q.lineWidth = 0.35; q.strokeRect(w * 0.23, h * 0.05, w * 0.54, h * 0.9); q.font = `800 semi-condensed ${h * 0.3}px ${FF}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('MICRO', w / 2, h * 0.22); q.fillText('FREAK', w / 2, h * 0.49); q.font = `700 expanded ${h * 0.115}px ${FF}`; q.fillText('ALGORITHMIC', w / 2, h * 0.71); q.fillText('SYNTHESIZER', w / 2, h * 0.84); };
const micro = (a) => (p) => {
  const e = ED[a.ed], F = freak(p, [292, 127, 681, 251], a.bg, e, 0, { d: 12.4, r: 8.7, b: 9, l: 0.75, s: 2.05, h: 3.5, up: 6, w: 1 }), { t, bl, duo, ln, X, Y, enc, osc, pot, btn, led, head, matrix, pic, curve, screen, say, waves, arc, g, at } = F, S = 2.95;
  p.box(X(677), Y(148), X(902), Y(217), { f: e.light ? '#25262a' : '#0b0c12', r: 0.6 });
  matrix(['Pitch', 'Wave', 'Timbre', 'Cutoff', 'Assign 1', 'Assign 2', 'Assign 3'], ['CycEnv', 'Env', 'LFO', 'Press', 'Key / Arp'], 343, 22, [178, 187, 196, 205, 213], ['02', '31', '33', '50', '43', '63'], 23, 508);
  for (const x of [450, 472, 494]) p.cap(X(x), Y(151), 4.6, 0, '', { round: 1, c: '#66696c', edge: '#1c1d20', t: 1.8 });
  enc(528, 183); t('Matrix', 528, 208, S); btn(590, 183, { on: 1, ring: e.stars ? 0 : e.ink }); p.box(X(570.5), Y(199.5), X(610.5), Y(211), { s: e.ink, lw: 0.3, r: 0.8 }); t('Paraphonic', 590.5, 205.5, S); btn(648, 183); t('Panel', 648, 205.5, S);
  const I = { c: '#e8ebee' }; screen(687, 169, 739, 197, (q, w, h) => logo(q, w, h)); if (e.light) { g.strokeStyle = '#e8ebee'; }
  arc(769, 183, 8.7, 0, 7, '#dfe3e6'); p.k(X(769), Y(183), { d: 12.4, h: 13.4, c: e.enc, line: 0, ticks: 0, shape: 'gem' }); t('Preset', 769, 208, S, I); btn(824, 183, { ring: '#aeb4ba' }); t('Save', 824, 204, S, I); btn(873, 183, { ring: '#aeb4ba' }); t('Utility', 873, 204, S, I);
  t(e.stars ? 'La tête dans les étoiles' : '))) Grain de folie (((', 848, 158, 2.5, { ...I, it: 'italic', w: 500 }); pot(932, 183); t('Master', 932, 208, S);
  head('DIGITAL OSCILLATOR', 377, 574, 232); head('ANALOG FILTER', 581, 719, 232); head('CYCLING ENVELOPE', 726, 966, 232);
  pot(335, 260); t('Glide', 335, 287, S); osc([405, 452, 498, 545], 260); ['Type', 'Wave', 'Timbre', 'Shape'].forEach((s, i) => t(s, [405, 452, 498, 545][i], 287, S));
  btn(590, 260); t('Type', 590, 280, S); ['LPF', 'BPF', 'HPF'].forEach((s, i) => { led(610, 250 + 11 * i, i === 0); if (!e.stars) t(s, 616, 250 + 11 * i, 2.15, L); }); pot(648, 260, e.osc); t('Cutoff', 648, 287, S); pot(696, 260); t('Resonance', 696, 287, S);
  btn(738, 260); t('Mode', 738, 280, S); ['Env', 'Run', 'Loop'].forEach((s, i) => { led(758, 250 + 11 * i, i === 2, i === 2 ? lfo(8) : 0); if (!e.stars) t(s, 764, 250 + 11 * i, 2.15, L); });
  [794, 843, 891, 940].forEach((x) => pot(x, 260)); duo('Rise / ', 'Shape', 794, 287, S, e.ink, e.blue); duo('Fall / ', 'Shape', 843, 287, S, e.ink, e.blue); t('Hold / Sustain', 891, 287, S); t('Amount', 940, 287, S);
  head('OCTAVE', 300, 384, 309); if (e.stars) t('OCTAVE', 342, 311, 3.5); head('ARP / SEQ', 437, 574, 309); head('LFO', 581, 725, 309); head('ENVELOPE', 732, 966, 309);
  for (const x of [323, 360]) arc(x, 338, 6.4, x < 340 ? 0.45 : 3.6, x < 340 ? 5.83 : 8.98); ln([[336, 335.5], [347, 335.5]], 0.3); ln([[336, 340.5], [347, 340.5]], 0.3); btn(323, 338); btn(360, 338); t('←', 323, 359, 3.2); t('→', 360, 359, 3.2);
  if (e.stars) { const [cx, cy] = at(405, 338); for (let i = 0; i < 16; i++) { const q = (i / 16) * 6.283, r = i % 2 ? 6.4 : 7.9; g.beginPath(); g.arc(cx + Math.cos(q) * r, cy + Math.sin(q) * r, i % 2 ? 0.35 : 0.62, 0, 7); g.fillStyle = e.blue; g.fill(); } btn(405, 338); bl('Shift', 405, 358, S); } else { btn(405, 338, { ring: e.blue }); t('Shift', 405, 358, S); }
  btn(452, 338); duo('Arp | ', 'Seq', 452, 358, S, e.ink, e.blue); btn(487, 338); t('Oct | Mod', 487, 358, S);
  [0, 1, 2, 3].forEach((i) => { led(507, 322 + 11 * i, 0, () => chase(4, { div: 4 })(i, i === 1 ? 1 : 0)); t(String(i + 1), 513, 322 + 11 * i, 2.15); });
  enc(545, 338); duo('Rate / ', 'Swing', 545, 364, S, e.ink, e.blue); if (!e.stars) t('Sync', 568, 314, 2.1); led(568, 322, 0, beat(0, 4)); btn(601, 338); t('Shape', 601, 358, S); [[621, 0], [647, 1]].forEach(([x, n]) => [327, 338, 350].forEach((y, i) => led(x, y, !n && !i))); waves([631, 657], [327, 338, 350]);
  enc(697, 338); t('Rate', 697, 364, S); if (!e.stars) t('Sync', 720, 314, 2.1); led(720, 322, 0, lfo(16)); btn(749, 338, { on: e.stars }); t('Amp Mod', 749, 358, S); [794, 843, 891, 940].forEach((x) => pot(x, 338)); t('Attack', 794, 364, S); t('Decay / Rel', 843, 364, S); t('Sustain', 891, 364, S); t('Filter Amt', 940, 364, S);
  if (e.stars) { // drawings instead of section titles
    for (const [x, s] of [[570, 1], [584, 0.8], [597, 0.8], [611, 1]]) pic('dish', x, 158, s, e.sub);
    const w = []; for (let x = 390; x <= 565; x++) { const n = Math.floor((x - 392) / 24.5), c = 402 + n * 24.5, d = Math.abs(x - c), wd = 1 + n * 1.15; w.push([x, 240 - (n >= 0 && d < wd * 2.6 ? 15 * Math.exp(-((d / wd) ** 2)) : Math.sin(x * 1.9) * n * 0.35)]); } curve(w, e.osc, 0.35);
    curve([[584, 242], [690, 242], [700, 240], [708, 233], [713, 240], [720, 272]]); pic('ufo', 710, 223, 0.9); for (const [x, y, s] of [[618, 230, 1], [642, 234, 0.7], [665, 225, 1.1], [681, 230, 1]]) pic('star', x, y, s);
    curve([[753, 268], [759, 232], [800, 237], [845, 240], [920, 232], [966, 270]]); pic('planet', 792, 230, 1.2); pic('star', 830, 226, 0.9); pic('star', 868, 232, 0.7); pic('planet', 905, 224, 0.9); pic('star', 938, 230, 1);
    for (const y of [309, 313]) curve([[440, y], [556, y]], e.ink, 0.25, [5, 1.4]); for (const [x, s] of [[455, 1], [470, 0.7], [488, 1.5], [517, 1], [526, 0.6]]) pic('rock', x, 311 - (s > 1 ? 3 : 0), s); pic('rover', 562, 309, 1.1);
    curve(R(596, 712, 24).map((x) => [x, 312 - 5 * Math.sin((x - 596) / 18)]), e.ink, 0.3, [1.6, 1.2]); pic('rocket', 592, 312, 0.9); pic('sat', 638, 304, 0.9); pic('star', 690, 303, 1); pic('star', 671, 310, 0.6); pic('planet', 718, 311, 0.9);
    curve([[762, 338], [780, 320], [800, 306], [842, 311], [900, 309], [950, 318]], e.ink, 0.3, [2, 1]); pic('rocket', 778, 320, 1); pic('star', 822, 303, 0.8); pic('planet', 868, 306, 1); pic('star', 918, 304, 1);
  }
};
/** artwork on the slope between the panel and the keyboard */
const art = (a) => (q) => {
  const e = ED[a.ed], g = q.g, W = q.w, H = q.l; q.bg(e.light ? '#e9ebee' : e.stars ? '#26272e' : '#0c0d0f'); g.lineCap = 'round';
  if (e.stars) {
    for (let i = 0; i < 90; i++) { g.globalAlpha = 0.25 + q.rnd() * 0.6; g.fillStyle = '#dfe3ee'; g.beginPath(); g.arc(q.rnd() * W, q.rnd() * H, 0.12 + q.rnd() * 0.25, 0, 7); g.fill(); } g.globalAlpha = 0.6; g.strokeStyle = '#b9bdca'; g.lineWidth = 0.22;
    for (let i = 0; i < 10; i++) { const x = W * 0.03 + i * W * 0.037; g.beginPath(); g.arc(x, H * 0.62, 0.7 + (i % 3) * 0.7, 0, 7); g.stroke(); } for (const [x, r] of [[0.67, 11], [0.67, 2.6], [0.87, 7], [0.2, 9]]) { g.setLineDash(r > 5 ? [1.4, 0.8] : []); g.beginPath(); g.arc(W * x, H * (r > 5 ? 0.9 : 1), r, 0, 7); g.stroke(); } g.setLineDash([]);
    for (let i = 0; i < 14; i++) { const b = (i / 14) * 6.283, l = 4 + q.rnd() * 16; g.beginPath(); g.moveTo(W * 0.87, H * 0.5); g.lineTo(W * 0.87 + Math.cos(b) * l, H * 0.5 + Math.sin(b) * l * 0.4); g.stroke(); }
  } else {
    const tones = e.light ? ['#17181b', '#33363b', '#6c7076', '#0d0e10'] : ['#5d5f62', '#8b8d8f', '#44464a', '#a7a9aa'];
    for (let i = 0; i < 58; i++) { // leaves and tendrils
      const x = ((i + q.rnd()) / 58) * W, y = q.rnd() * H, s = (q.rnd() > 0.5 ? 1 : -1) * (3 + q.rnd() * 5), c = tones[i % 4]; g.strokeStyle = g.fillStyle = c; g.globalAlpha = 0.85; g.lineWidth = 0.4 + q.rnd() * 1.1;
      g.beginPath(); g.moveTo(x - s, y + 4); g.bezierCurveTo(x - s * 0.2, y + 5, x - s * 0.4, y - 5, x + s * 0.6, y - 3); g.bezierCurveTo(x + s * 1.3, y - 1, x + s * 0.8, y + 3, x + s * 0.3, y + 0.6); g.stroke();
      for (let k = 0; k < 3; k++) { const b = q.rnd() * 6.283, l = 2 + q.rnd() * 2.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(b + 0.5) * l, y + Math.sin(b + 0.5) * l, x + Math.cos(b) * l * 1.7, y + Math.sin(b) * l * 1.7); g.quadraticCurveTo(x + Math.cos(b - 0.5) * l, y + Math.sin(b - 0.5) * l, x, y); g.fill(); }
    }
    for (const x of e.light ? [0.13, 0.86] : [0.23, 0.77]) { // two birds
      const d = x < 0.5 ? 1 : -1, cx = W * x, cy = H * 0.62; g.globalAlpha = 1; g.fillStyle = e.light ? '#f7f8f9' : '#b5b7b8'; g.strokeStyle = e.light ? '#17181b' : '#1a1b1d'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(cx - d * 24, cy - 3); g.quadraticCurveTo(cx - d * 8, cy + 3, cx, cy - 2); g.quadraticCurveTo(cx + d * 8, cy - 6, cx + d * 12, cy - 6); g.lineTo(cx + d * 15.5, cy - 4.6); g.lineTo(cx + d * 12, cy - 3.6); g.quadraticCurveTo(cx + d * 9, cy + 5.5, cx - d * 4, cy + 4.6); g.quadraticCurveTo(cx - d * 14, cy + 3, cx - d * 24, cy - 3); g.fill(); g.stroke();
      for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(cx - d * (18 - i * 2.6), cy - 1.4); g.quadraticCurveTo(cx - d * (13 - i * 2.6), cy + 1, cx - d * (12 - i * 2.4), cy + 3.4); g.stroke(); } g.fillStyle = '#111'; g.beginPath(); g.arc(cx + d * 11, cy - 4.6, 0.5, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }
  g.font = `${e.stars ? 800 : 750} expanded 6.4px ${FF}`; if ('letterSpacing' in g) g.letterSpacing = '0.6px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = e.stars ? '#f7f8fa' : e.light ? '#5f93c9' : '#6b6e72'; g.fillText('ARTURIA', W * 0.507, H * 0.46); if ('letterSpacing' in g) g.letterSpacing = '0px';
};
const BKEYS = [352, 402, 480, 528, 574, 650, 701, 776, 824, 873], PITCH = 42.6;
/** the printed circuit board with the touch keys and the icon buttons */
const board = (a) => (q) => {
  const e = ED[a.ed], g = q.g, F = kit(q, 296.4, 404.1, 672.2, 230.5, a.low, '#c9cdd0', e.blue), { X, Y, at, ln } = F, C = e.trace, KEY = e.stars ? '#2a2c30' : '#f2f4f4', mm = q.w / 672.2;
  q.box(X(297), Y(404), X(968), Y(444), { f: '#0f0e0e' }); q.box(X(300), Y(444), X(966), Y(632.5), { f: KEY });
  const icon = (x, s, sub, draw, on) => {
    q.box(X(x - 14), Y(407.5), X(x + 14), Y(434.5), { s: C, lw: 0.4, r: 1 }); if (s) q.txt(s, X(x), Y(430.8), 2.1, { c: C, w: 600, st: 'condensed' }); if (sub) q.txt(sub, X(x), Y(438.6), 2, { c: C, w: 600, st: 'condensed' });
    const [cx, cy] = at(x, 420.5); g.save(); g.translate(cx, cy); g.strokeStyle = g.fillStyle = e.stars ? '#e9ecef' : '#9a9da0'; g.lineWidth = 0.38; g.lineJoin = 'round'; draw(g); g.restore(); q.dot(X(x), Y(411.6), 0.85, '#2b2724'); if (on) q.led(X(x), Y(411.6), '#ffffff', on === 1, 0.7, on === 1 ? () => steady(0, 1) : on);
  };
  const pl = (a2) => (c) => { c.beginPath(); a2.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](u, v)); c.stroke(); }, kb = (c) => { c.strokeRect(-2.6, -2, 5.2, 4); for (const u of [-0.9, 0.9]) { c.beginPath(); c.moveTo(u, -2); c.lineTo(u, 2); c.stroke(); c.fillRect(u - 0.45, -2, 0.9, 2.3); } };
  icon(336, 'Hold', 'Tie / Rest', kb); icon(384, 'Up  |A', '', pl([[-3.6, 2], [-1.8, 2], [-1.8, 0.7], [0, 0.7], [0, -0.7], [1.8, -0.7], [1.8, -2], [3.6, -2]]), 1); icon(421, 'Order |B', '', kb); icon(458, 'Random|●', '', pl([[-3.4, 2], [-1.7, 2], [-1.7, -0.6], [0, -0.6], [0, 1], [1.7, 1], [1.7, -2], [3.4, -2]]));
  icon(495, 'Pattern|▶', '', (c) => { for (const [u, v] of [[-3, 0], [-1, -1.6], [-1, 1.4], [1, 0], [2.7, -1.6], [2.7, 1.4], [0.6, -2.2]]) c.fillRect(u - 0.6, v - 0.35, 1.3, 0.7); }); icon(543, 'Spice', '', (c) => { c.beginPath(); c.moveTo(-3, -1.7); c.quadraticCurveTo(-1.6, 1.4, 3, 1.7); c.quadraticCurveTo(-0.6, 3, -2.6, -0.6); c.closePath(); c.stroke(); });
  icon(580, 'Dice', '', (c) => { c.strokeRect(-3, -1.6, 3, 3); c.save(); c.translate(1.7, -0.2); c.rotate(0.6); c.strokeRect(-1.5, -1.5, 3, 3); c.restore(); for (const [u, v] of [[-2.2, -0.8], [-0.8, 0.6], [1.7, -0.2]]) c.fillRect(u - 0.25, v - 0.25, 0.5, 0.5); }); icon(617, 'Bend', '', (c) => { for (const v of [-1.6, 1.7]) { c.beginPath(); c.moveTo(-3.4, v); c.lineTo(3.4, v); c.stroke(); } pl([[-3.4, 0.6], [-1.2, 0.6], [0, -0.7], [1.2, 0.6], [3.4, 0.6]])(c); }, e.stars ? 1 : 0);
  for (const x of [360, 519]) ln([[x, 407], [x, 436]], 0.4, C); for (const [u, v] of [[557, 566], [594, 603], [631, 646]]) ln([[u, 421], [v, 421]], 0.4, C); F.shape([[643, 418.6], [648.5, 421], [643, 423.4]], C);
  for (const x of [653, 954]) q.box(X(x - 2.3), Y(407), X(x + 2.3), Y(434), { f: '#020202', s: '#3a3a3c', lw: 0.3, r: 1 }); q.box(X(660), Y(407), X(944), Y(434), { f: '#0a0a0b', s: C, lw: 0.4, r: 1 });
  for (let i = 0; i < 6; i++) { const x = 672 + i * 44, z = [[x + 26, 409.5], [x, 415], [x + 38, 420.5], [x, 426], [x + 26, 431.5]]; ln(z, e.stars ? 0.4 : 0.28, e.stars ? '#eef0f2' : '#77797c'); }
  // copper pattern: cells of squares and octagons
  const cells = (cx, y0, y1, cols) => { const s = 3.05, [ax, ay] = at(cx, y0), [, by] = at(cx, y1), n = Math.floor((by - ay) / s), oy = (by - ay - n * s) / 2; g.strokeStyle = C; g.lineWidth = 0.32; for (let r = 0; r < n; r++) for (let c = 0; c < cols; c++) { const x = ax + (c - (cols - 1) / 2) * s, y = ay + oy + (r + 0.5) * s; if ((r + c) % 2) g.strokeRect(x - 0.85, y - 0.85, 1.7, 1.7); else { const u = 1.5, v = 0.75; g.beginPath(); [[-v, -u], [v, -u], [u, -v], [u, v], [v, u], [-v, u], [-u, v], [-u, -v]].forEach(([i, j], k) => g[k ? 'lineTo' : 'moveTo'](x + i, y + j)); g.closePath(); g.stroke(); if ((r + c * 3) % 4 === 0 || e.stars) { g.fillStyle = e.stars ? '#fff4df' : e.light ? C : '#3a2d25'; g.beginPath(); g.arc(x, y, e.stars ? 0.52 : 0.42, 0, 7); g.fill(); } } } };
  for (let i = 0; i < 15; i++) {
    const l = 313 + PITCH * i, r = l + PITCH, b = BKEYS.filter((x) => x > l - 14 && x < r + 14); let u = l + 3, v = r - 3; for (const x of b) { if (x < (l + r) / 2) u = Math.max(u, x + 15); else v = Math.min(v, x - 15); }
    if (i === 14) { const [cx] = at((l + r) / 2, 0), y = at(0, 459)[1]; g.save(); g.translate(cx, y); g.fillStyle = C; F.g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [s, dy, z, w, st] of [['MICRO', 0, 4.4, 400, 'condensed'], ['FREAK', 4, 4.4, 750, 'condensed'], ['ALGORITHMIC', 7.4, 1.9, 600, 'normal'], ['SYNTHESIZER', 9.6, 1.9, 600, 'normal']]) { g.font = `${w} ${st} ${z}px ${FF}`; g.fillText(s, 0, dy, 15.5); } g.restore(); cells((l + r) / 2, 488, 626, 4); continue; }
    cells((u + v) / 2, 452, 548, v - u > 24 ? 3 : 2); cells((l + r) / 2, 548, 626, 4);
  }
  for (let i = 0; i <= 15; i++) { const x = 313 + PITCH * i, short = BKEYS.some((b) => Math.abs(b - x) < 14); q.box(X(x - 2.2), Y(short ? 552 : 453), X(x + 2.2), Y(626), { f: '#060606', s: e.stars ? '#4a4d52' : 'rgba(0,0,0,.25)', lw: 0.3, r: 1 }); }
  for (const x of BKEYS) { q.box(X(x - 13), Y(444), X(x + 13), Y(543), { f: e.stars ? '#1b1d20' : '#1a1310', r: 1 }); cells(x, 447, 540, 3); }
};
const mic = (ed, bg, low, sw) => ({ body: bg, sw, a: { ed, bg }, opt: { apron: { d: 107.4, slope: 11.4, lift: 14, c: low, draw: board({ ed, low }), edge: art({ ed }) } } });
FREAKS['arturia-microfreak'] = {
  size: [311, 233, 20, 41], verified: true, make: micro, opt: { ppm: 7 },
  colors: { Standard: mic('Standard', '#262f38', '#141618', ['#262f38', ORANGE]), Vocoder: mic('Vocoder', '#e9ebf0', '#dfe1e5', ['#e9ebf0', '#f28a45']), Stellar: mic('Stellar', '#17181b', '#1c1d20', ['#17181b', AMBER]) },
};

// ---------------------------------------------------------------- MiniFreak
const FN = 'Up|Down|UpDwn|Rand|Order|Poly|Walk|Pattern|Oct 1|Oct 2|Oct 3|Oct 4|Repeat|Ratchet|Rand Oct|Mutate'.split('|');
const mini = (a) => (p) => {
  const e = ED[a.ed], F = freak(p, [137, 114, 1004, 212], a.bg, e, 0, { d: 12.6, r: 8.4, b: 9.2, l: 0.85, s: 2.3, h: 3.9, up: 5.6, w: 0.85, wide: 1 }), { t, bl, duo, ln, X, Y, enc, osc, pot, btn, led, head, matrix, pic, curve, screen, waves, arc, g, at } = F, S = 3.15, I = { c: '#e8ebee' }, B = { c: ED.Standard.blue };
  matrix(['Pitch 1+2', 'Wave 1', 'Timbre 1', 'Cutoff', 'Assign 1', 'Assign 2', 'Assign 3'], ['CycEnv', 'Envelope', 'LFO 1', 'LFO 2', 'Velo/AT', 'Wheel', 'Keyboard'], 208, 15.8, R(163, 206, 7), ['01', '41', '33', '45', '06'], 14, 323);
  for (const x of [280, 296, 312]) p.cap(X(x), Y(142), 6, 0, '', { round: 1, c: x === 280 ? '#dfe2e6' : '#66696c', edge: '#1c1d20', t: 1.8 }); bl('Page', 296, 132, 2.5);
  enc(338, 182); t('Matrix', 338, 201, S); t('Amount', 356, 162, 2.2); led(356, 168, 0, lfo(16));
  head('OSCILLATORS', 398, 691, 146, 399, L); head('ANALOG FILTER', 708, 865, 146, 709, L); head('DIGITAL EFFECTS', 882, 1067, 146, 883, L);
  btn(408, 172); t('Select', 408, 187, S); led(423, 168, 1); led(423, 176); t('1', 430, 168, 2.3); t('2', 430, 176, 2.3); enc(453, 172, BLK); duo('Tune / ', 'Oct', 453, 193, S, e.ink, e.blue); led(472, 159); if (!e.stars) t('Fine', 472, 153, 2.1);
  osc([495, 538, 581, 624], 172); p.k(X(668), Y(172), { d: 12.6, h: 13.6, c: BLK, line: 0, ticks: 0, shape: 'gem' }); 'Type Wave Timbre Shape Volume'.split(' ').forEach((s, i) => t(s, [495, 538, 581, 624, 668][i], 193, S));
  btn(724, 172); t('Type', 724, 187, S); ['LPF', 'BPF', 'HPF'].forEach((s, i) => { led(740, 163.5 + 8.5 * i, i === 0); if (!e.stars) t(s, 745, 163.5 + 8.5 * i, 2.1, L); }); pot(771, 172, e.osc); pot(807, 172); pot(844, 172); t('Cutoff', 771, 193, S); t('Resonance', 807, 193, S); duo('Env / ', 'Velo', 844, 193, S, e.ink, e.blue);
  btn(894, 172); t('FX Select', 894, 187, S); [1, 2, 3].forEach((n, i) => { led(911, 163.5 + 8.5 * i, i === 0); t(String(n), 917, 163.5 + 8.5 * i, 2.2); }); enc(941, 172, BLK); duo('Type / ', 'Sub', 941, 193, S, e.ink, e.blue); [979, 1015, 1052, 1094].forEach((x) => pot(x, 172)); 'Time Intensity Amount Master'.split(' ').forEach((s, i) => t(s, [979, 1015, 1052, 1094][i], 193, S));
  // second row
  if (e.stars) { const [cx, cy] = at(175, 238); for (let i = 0; i < 16; i++) { const q = (i / 16) * 6.283; g.beginPath(); g.arc(cx + Math.cos(q) * (i % 2 ? 6.3 : 7.6), cy + Math.sin(q) * (i % 2 ? 6.3 : 7.6), i % 2 ? 0.35 : 0.6, 0, 7); g.fillStyle = e.blue; g.fill(); } btn(175, 238); } else btn(175, 238, { ring: e.blue }); t('Shift', 175, 254, S);
  for (const x of [218, 250]) arc(x, 238, 6.4, x < 230 ? 0.38 : 3.52, x < 230 ? 5.9 : 9.04); ln([[228.3, 236], [239.7, 236]], 0.3); ln([[228.3, 240], [239.7, 240]], 0.3); btn(218, 238); btn(250, 238); t('←  Octave  →', 234, 254, S);
  btn(290, 238); t('Hold / Rest', 290, 254, S); btn(318, 238); t('Chord', 318, 254, S); bl('Scales', 318, 260, S); pot(363, 238); t('Glide', 363, 259, S);
  head('LFO', 398, 508, 214, 399, L); btn(408, 238); t('Select', 408, 253, S); bl('Edit', 408, 260, S); led(423, 234, 1, lfo(16)); led(423, 242); t('1', 430, 234, 2.3); t('2', 430, 242, 2.3); enc(453, 238, BLK); duo('Rate / ', 'Trig', 453, 260, S, e.ink, e.blue); led(472, 225, 0, beat(0, 4)); if (!e.stars) t('Sync', 472, 219, 2.1); p.k(X(495), Y(238), { d: 12.6, h: 13.6, c: BLK, line: 0, ticks: 0, shape: 'gem' }); duo('Wave / ', 'Load', 497, 260, S, e.ink, e.blue);
  p.box(X(519), Y(213), X(695), Y(269), { f: e.light ? '#202226' : '#0a0b10', r: 1.6 }); btn(539, 238); t('Sound Edit', 539, 253, S, I); bl('Utility', 539, 260, S, B); btn(570, 238); t('Save', 570, 253, S, I); bl('Panel', 570, 260, S, B);
  screen(603, 227, 645, 248, (q, w, h) => { F.say(q, 'BASIC WAVES', w / 2, h * 0.16, 2.3); q.lineWidth = 0.4; [[0.2, 0.75], [0.5, 0.45], [0.8, 0.6]].forEach(([u, v]) => { q.strokeRect(w * u - 1.6, h * 0.34, 3.2, 5); q.fillRect(w * u - 1.6, h * 0.34 + 5 * v, 3.2, 5 * (1 - v)); }); F.say(q, 'Wave   54', w / 2, h * 0.88, 2.1, 600); });
  arc(668, 238, 8.4, 0, 7, '#dfe3e6'); p.k(X(668), Y(238), { d: 12.6, h: 13.6, c: e.enc, line: 0, ticks: 0, shape: 'gem' }); duo('Preset / Edit  ', 'Filters', 660, 260, 2.9, '#e8ebee', B.c); if (e.stars) t('La tête dans les étoiles', 640, 219, 2.4, { ...I, it: 'italic', w: 500 });
  for (const x of [493, 501]) led(x, 209, 1, 0, '#ff4a35');
  head('CYCLING ENVELOPE', 708, 865, 214, 709, L); btn(724, 238); t('Mode', 724, 253, S); ['Env', 'Run', 'Loop'].forEach((s, i) => { led(740, 229.5 + 8.5 * i, i === 2); if (!e.stars) t(s, 745, 229.5 + 8.5 * i, 2.1, L); }); [771, 807, 844].forEach((x) => pot(x, 238)); duo('Rise / ', 'Shape', 771, 259, S, e.ink, e.blue); duo('Fall / ', 'Shape', 807, 259, S, e.ink, e.blue); t('Hold / Sus', 844, 259, S);
  head('ENVELOPE', 882, 1067, 214, 883, L); btn(894, 238); t('Mode', 894, 254, S); ['Mono', 'Poly', 'Para', 'Uni'].forEach((s, i) => { led(909, 225 + 8.4 * i, i === 1); t(s, 913.5, 225 + 8.4 * i, 2, L); }); [941, 979, 1015, 1052].forEach((x) => pot(x, 238)); 'Attack Decay Sustain Release'.split(' ').forEach((s, i) => t(s, [941, 979, 1015, 1052][i], 259, S)); enc(1094, 238, BLK); duo('Tempo / ', 'Swing', 1094, 259, S, e.ink, e.blue); led(1111, 225, 0, beat(0, 4)); if (!e.stars) t('Time Div', 1111, 219, 2.1);
  // sequencer strip
  t('ARPEGGIATOR / SEQUENCER', 311, 272.5, 3.9, L); ln([[311, 279], [1042, 279]], 0.42); for (const x of [484, 587, 691, 796, 900]) p.dot(X(x), Y(279), 0.75, e.ink);
  const DK = e.light ? '#1f2125' : '#0c0d10', ic = e.stars ? '#dfe3e8' : e.light ? '#e0a35c' : '#a9afb6', group = (x0, x1) => p.box(X(x0), Y(286), X(x1), Y(308), { f: DK, s: e.light ? '#8d9198' : '#3b3f46', lw: 0.35, r: 1.2 }), lab = (s, x, y, z = 2.7) => t(s, x, y, z, { c: '#eceef0' });
  for (const [x, u, v, w] of [[175, 'Keyboard', 'Bend / Wheel', 'Vibrato'], [215, 'Macros', 'M1 / M2', 'Assign'], [254.5, 'Seq / Arp', 'Gate / Spice', 'Dice']]) { group(x - 17, x + 17); lab(u, x + 1, 294, 2.5); lab(v, x, 301.5, 2.5); bl(w, x, 313.5, 2.2); led(x - 13, 291, x === 175); }
  group(311, 386); [['Off', 'Copy'], ['Arp', 'Paste'], ['Seq', 'Erase']].forEach(([u, v], i) => { const x = 323 + 26 * i; lab(u, x, 300, 3); bl(v, x, 313.5, 2.2); led(x, 290, i === 2, 0, i === 2 ? '#ffb03a' : e.led); }); group(397, 474); lab('■ / ▶', 409, 300, 2.7); lab('●', 435, 300, 3); lab('Mods', 461, 300, 3); bl('Overdub', 435, 313.5, 2.2); led(409, 290, 1, beat(0, 4, 0.3)); led(435, 290); led(461, 290);
  group(484, 900); const run = chase(16, { prog: [0, 3, 6, 7, 10, 12, 14] });
  FN.forEach((s, i) => {
    const x = 496 + 26.1 * i; t(s, x, 313.5, 2.1); lab(String(i + 1), x - 8, 290.5, 2); led(x + 1, 290, 0, () => run(i, i === 2 ? 1 : 0), i % 4 === 2 ? '#ffb03a' : e.led); if (i) ln([[x - 13, 288], [x - 13, 293]], 0.3, '#8d939b');
    const [cx, cy] = at(x, 300); g.save(); g.translate(cx, cy); g.strokeStyle = g.fillStyle = ic; g.lineWidth = 0.4; g.lineJoin = 'round'; const pl = (q) => { g.beginPath(); q.forEach(([u, v], k) => g[k ? 'lineTo' : 'moveTo'](u, v)); g.stroke(); };
    if (i === 0) pl([[-3.5, 2], [-1.8, 2], [-1.8, 0.7], [0, 0.7], [0, -0.7], [1.8, -0.7], [1.8, -2], [3.5, -2]]); else if (i === 1) pl([[-3.5, -2], [-1.8, -2], [-1.8, -0.7], [0, -0.7], [0, 0.7], [1.8, 0.7], [1.8, 2], [3.5, 2]]); else if (i === 2) pl([[-4, 2], [-2.6, 2], [-2.6, 0], [-1.2, 0], [-1.2, -2], [1.2, -2], [1.2, 0], [2.6, 0], [2.6, 2], [4, 2]]); else if (i === 3) pl([[-3.4, 2], [-1.7, 2], [-1.7, -1.8], [0.6, -1.8], [0.6, 0.6], [2, 0.6], [2, -2.4], [3.6, -2.4]]);
    else if (i === 4) { g.strokeRect(-2.8, -2.2, 5.6, 4.4); g.fillRect(-1.4, -2.2, 0.9, 2.6); g.fillRect(0.6, -2.2, 0.9, 2.6); } else if (i === 5) for (const v of [-1.6, 0, 1.6]) { pl([[-3.2, v], [-0.4, v - 0.2]]); pl([[0.6, v - 0.2], [3.2, v]]); } else if (i === 6) for (const [u, v] of [[-1.3, -0.7], [1.3, 0.7]]) { g.beginPath(); g.ellipse(u, v - 0.7, 0.8, 1.3, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(u, v + 1.4, 0.55, 0.6, 0, 0, 7); g.stroke(); } else if (i === 7) for (const [u, v] of [[-3, 0], [-1.2, -1.6], [-1.2, 1.4], [0.8, 0], [2.6, -1.6], [2.6, 1.4]]) g.fillRect(u - 0.6, v - 0.35, 1.3, 0.75);
    else if (i < 11) { g.beginPath(); g.arc(0, 0.3, 2 + (i - 8) * 0.25, 3.3, 6.1); g.stroke(); g.beginPath(); g.ellipse(0, 1.2, 2.6, 1.4, 0, 0, 7); g.stroke(); for (const u of [-1.3, 1.3]) { g.beginPath(); g.arc(u, -1.5, 0.75, 0, 7); g.stroke(); } } else if (i === 11 || i === 15) { g.beginPath(); for (let k = 0; k <= 16; k++) { const r = k % 2 ? 1.2 : 2.6, q = (k / 16) * 6.283; g[k ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); } g.stroke(); } else if (i === 12) { for (const q of [0.4, 3.54]) { g.beginPath(); g.arc(0, 0, 2.2, q, q + 2.3); g.stroke(); } } else if (i === 13) { pl([[-2.6, 2.2], [1, -1.6]]); g.strokeRect(-0.6, -2.4, 3.4, 1.8); } else { pl([[-3, 1.8], [-1, -1.8], [1, 1.8], [3, -1.8]]); }
    g.restore();
  });
  group(911, 1042); ['16', '32', '48', '64', 'Last'].forEach((s, i) => { const x = 923 + 26.2 * i; lab(s, x, 300, 2.8); led(x, 290, i === 0); }); bl('Page', 962, 313.5, 2.2); t('Last Step', 1028, 313.5, 2.1);
  F.say(g, 'MINIFREAK', at(1088, 0)[0], at(0, 294)[1], 6.6, 800, 'center', 'semi-condensed'); F.say(g, 'ALGORITHMIC SYNTHESIZER', at(1088, 0)[0], at(0, 304)[1], 2.35, 650, 'center', 'condensed');
  if (e.stars) {
    const w = []; for (let x = 478; x <= 645; x++) { const n = Math.floor((x - 480) / 21), c = 489 + n * 21, d = Math.abs(x - c), s = 0.9 + n * 0.8; w.push([x, 150 - (n >= 0 && d < s * 2.6 ? 13 * Math.exp(-((d / s) ** 2)) : 0)]); } curve(w, e.osc, 0.35);
    curve([[712, 151], [790, 151], [806, 143], [814, 152], [826, 158]]); pic('ufo', 818, 137, 1); for (const [x, y, s] of [[738, 141, 1], [762, 145, 0.7], [785, 137, 1]]) pic('star', x, y, s); curve([[888, 148], [930, 140], [980, 148], [1040, 138], [1066, 148]], e.ink, 0.3, [2, 1.2]); pic('rocket', 896, 142, 1.1); pic('sat', 962, 138, 1.1); pic('planet', 1010, 142, 1.2); pic('star', 1046, 144, 1);
    for (const x of [410, 440]) pic('rock', x, 213, 1.1); pic('rover', 462, 210, 1.2); curve([[714, 222], [752, 206], [806, 214], [860, 206]]); pic('planet', 782, 208, 1); pic('star', 826, 211, 0.9); curve([[888, 214], [960, 208], [1066, 214]], e.ink, 0.3, [2, 1.2]); pic('planet', 930, 209, 1.2); pic('star', 996, 212, 1); pic('rocket', 1034, 209, 1); for (const [x, s] of [[232, 1], [262, 0.8], [290, 0.9]]) pic('dish', x, 220, s, e.sub);
  }
};
/** touch strips left of the keys */
const strips = (ed, bg) => (q) => {
  const e = ED[ed], F = kit(q, 138.2, 327, 162.6, 188.6, bg, e.ink, e.blue), { X, Y, ln, space } = F; space('ARTURIA', 213, 331.5, 6, 0.6, '800 expanded'); space('_The sound explorers', 213, 341, 2.3, 0.5, '500 semi-expanded', e.sub);
  for (const [x, k] of [[197.5, 0], [238.5, 1]]) { q.box(X(x - 12.5), Y(357), X(x + 12.5), Y(479), { f: e.light ? '#d9dce1' : '#101114', s: e.light ? '#8d9198' : '#45494f', lw: 0.4, r: 1.6 }); for (let i = 0; i < 7; i++) { const y = 365 + i * 15.3, f = k ? 1 : i > 3 ? -1 : 1; if (!k && i === 3) { ln([[x - 6, y + 4], [x, y], [x + 6, y + 4]], 0.4, e.sub); ln([[x - 6, y + 8], [x, y + 12], [x + 6, y + 8]], 0.4, e.sub); ln([[x - 7, y + 6], [x + 7, y + 6]], 0.35, e.sub); continue; } ln([-7, -3.5, 0, 3.5, 7].map((d, j) => [x + d, y + 6 + (j % 2 ? -f : f) * 6]), 0.45, e.sub); } }
  for (const [x, m] of [[173, 0], [263.5, 1]]) R(362, 474, 13).forEach((y, i) => { q.dot(X(x), Y(y), 0.85, '#141517'); if (m ? i > 6 : i > 2 && i < 7) q.led(X(x), Y(y), e.led, true, 0.7, () => steady(0, 0.9)); });
};
const mf = (ed, bg, keys, sw) => ({ body: bg, sw, a: { ed, bg }, opt: { keyColors: keys, side: strips(ed, bg) } });
FREAKS['arturia-minifreak'] = {
  size: [578, 231, 22, 41], verified: true, make: mini, opt: { keys: 37, kd: 109, lip: 18.5, margin: [95, 22], ppm: 7 },
  colors: { Standard: mf('Standard', '#2f3238', ['#f5f5f3', '#131417'], ['#2f3238', ORANGE]), Vocoder: mf('Vocoder', '#eceef1', ['#f8f8f7', '#17181b'], ['#eceef1', '#f28a45']), Stellar: mf('Stellar', '#17181b', ['#1f2023', '#111214'], ['#17181b', AMBER]) },
};
for (const d of Object.values(FREAKS)) { const c = d.colors.Standard; d.draw = d.make(c.a); d.opt = { ...d.opt, body: c.body }; }
