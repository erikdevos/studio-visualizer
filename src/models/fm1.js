// M-VAVE FM-1, a pocket FM synth that comes in seven colours. x and y are positions in a straight-on product photo.
import { R, beat, chase, steady } from './kit.js';
import { plan } from './replicas.js';

const W = '#f1f2f0', D = '#2a2b2e', F = { w: 700, st: 'normal' };
/** body, pads, print on the body, print on the pads */
const look = (body, pad, ink, mark, sw = [body, pad]) => ({ body, sw, a: { body, pad, ink, mark } });

const draw = ({ body, pad, ink, mark }) => (p) => {
  const { X, Y, at, g } = plan(p, 255, 167, 753, 448, { bg: body, ink }), t = (s, x, y, size = 2.5, o = {}) => p.txt(s, X(x), Y(y), size, { ...F, c: ink, ...o });
  const dash = (h) => (q) => q.fillRect(-0.35, -h / 2, 0.7, h), xs = [316, 395, 679, 764, 850, 935];
  'MASTER SELECT KNOB1 KNOB2 KNOB3 KNOB4'.split(' ').forEach((s, i) => t(s, xs[i] + (i < 2 ? 3 : 0), 202));
  p.k(xs.map(X), Y(237), 'pinb:10.5'); t('PRESETS', 319, 281); t('ALGORITHM', 398, 281); p.k([316, 395].map(X), Y(317), 'pinb:10.5');
  // display
  p.box(X(448), Y(199), X(627), Y(378), { f: '#0a0b0d', r: 4.2 }); const [sx, sy] = at(474, 225), sw = 27.6, sh = 27.4;
  for (const [c, on] of [[g, 1], [p.e, 0]]) {
    c.fillStyle = on ? '#bfe4f5' : '#5b7886'; c.fillRect(sx, sy, sw, sh); c.fillStyle = on ? '#f3d765' : '#776622'; c.fillRect(sx + 1, sy + 1.2, 6.4, 3.2); c.fillStyle = on ? '#3c79c4' : '#1c3a5e'; c.fillRect(sx + 1, sy + 6.6, sw - 2, 4.6);
    const list = [['Filter', '#f08a3c'], ['Reverb', '#4fb477'], ['Delay', '#4a8fd6'], ['Distort', '#e2574c'], ['Chorus', '#a06cd5'], ['Phaser', '#e6b93d']];
    list.forEach(([s, k], i) => { const x = sx + 1 + (i % 3) * 8.7, y = sy + 13 + Math.floor(i / 3) * 4.6; c.globalAlpha = on ? 1 : 0.45; c.fillStyle = k; c.beginPath(); c.roundRect(x, y, 8.1, 3.8, 0.7); c.fill(); c.globalAlpha = 1; });
    const say = (s, x, y, z, k = '#10202a', w = 700) => { c.font = `${w} condensed ${z}px "Archivo Variable", sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = on ? k : k === '#ffffff' ? '#8a8a8a' : '#000'; c.fillText(s, x, y); };
    say('001', sx + 1.7, sy + 2.9, 2.6); say('PIANO 1', sx + 8.6, sy + 2.9, 2.9); say('ALG 5   FB 6', sx + 2, sy + 9, 2.6, '#ffffff'); list.forEach(([s], i) => say(s, sx + 1.6 + (i % 3) * 8.7, sy + 15 + Math.floor(i / 3) * 4.6, 2, '#ffffff', 650)); say('Type:  Low Pass', sx + 1.4, sy + 24.8, 2.7);
    c.strokeStyle = on ? '#10202a' : '#000'; c.lineWidth = 0.3; c.strokeRect(sx + 23.2, sy + 1.9, 2.9, 1.7);
  }
  // buttons
  const key = { c: pad, ink: mark, edge: body === pad ? D : 'rgba(0,0,0,.55)', t: 1.5 }, B = { ...key, size: 2.15, o: { w: 750, st: 'semi-condensed' } };
  p.box(X(295), Y(359), X(415), Y(397), { f: 'rgba(0,0,0,.32)', r: 1.6 }); p.cap(X(326), Y(378), 12.4, 7, 'OCT-', B); p.cap(X(386), Y(378), 12.4, 7, 'OCT+', B);
  p.box(X(661), Y(293), X(953), Y(394), { f: 'rgba(0,0,0,.32)', r: 1.6 }); const bx = [689, 736, 783, 831, 878, 925];
  ['FX SEL ENV LFO EDIT GLO', 'HOME SAVE ARP SEQ PLAY/|STOP REC'].forEach((r, j) => r.split(' ').forEach((s, i) => p.cap(X(bx[i]), Y(j ? 367 : 320), 9, 8.8, s, { ...B, size: s.length > 4 ? 1.85 : 2.15 })));
  p.led(X(807), Y(343), '#ff5a3c', true, 0.6, beat(0, 4, 0.1));
  // silicone keys
  p.box(X(280), Y(422), X(984), Y(587), { f: 'rgba(0,0,0,.42)', r: 4.6 }); const K = { ...key, t: 2.1, size: 1.95, o: { w: 750, st: 'semi-condensed' } };
  const up = [[332, 'OP1'], [375, 'OP2'], [418, 'OP3'], [503, 'OP4'], [546, 'OP5'], [631, 'OP6'], [674, 'PIT'], [717, 'GLO'], [802, 'MONO'], [845, 'POLY'], [930, '']];
  const step = chase(16, { prog: [0, 3, 6, 8, 10, 14] }), glow = mark === W ? '#ffffff' : '#fff6e0';
  for (const [x, s] of up) p.cap(X(x), Y(468), 7.9, 14.6, '', { ...K, icon: (q) => { q.save(); q.translate(0, s ? -2.6 : 0); dash(s ? 5 : 9)(q); q.restore(); if (s) { q.font = '750 condensed 2.1px "Archivo Variable", sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, 0, 3.2); } } });
  for (let i = 0; i < 16; i++) p.cap(X(311 + 42.7 * i), Y(541), 8.2, 17.4, '', { ...K, icon: dash(9), m: (_, r) => step(i, r), lc: glow });
  p.led([461, 588, 759, 886].map(X), Y(505), '#ff5a3c', true, 0.5, (i) => (i ? steady(0, 0.25) : steady(0, 1)));
};

export const FM1 = {
  'm-vave-fm-1': {
    size: [161.5, 96.5, 18, 18], opt: { round: 8.6, ppm: 10 }, make: draw, verified: true,
    colors: {
      Black: look('#3a3b3d', '#1d1e20', W, W), Green: look('#26282a', '#7fd8c4', W, D), Grey: look('#e6ddd4', '#3b4143', D, '#1f2325'), Navy: look('#efece7', '#4f6c97', D, D),
      Brown: look('#ece7e2', '#7a3b33', D, '#2b1512'), Purple: look('#b18ad6', '#7d63bf', D, D), Orange: look('#cf6a42', '#a14a3a', D, '#2b1512'),
    },
  },
};
FM1['m-vave-fm-1'].draw = draw(FM1['m-vave-fm-1'].colors.Black.a);
