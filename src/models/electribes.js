// Korg Electribe series, laid out from straight-on product photos; x and y are positions in those photos.
import * as THREE from 'three';
import { R, beat, cached, cham, chase, discGeo, lathe, lfo, quadGeo, rgb, ringGeo, steady } from './kit.js';
import { plan } from './replicas.js';

export const ELECTRIBES = {};
const BLACK_KEYS = [1, 4, 6, 9, 11, 13], CREAM = '#e4e2da', DARK = '#1b1c1e';

const shift = (x) => new THREE.Matrix4().makeTranslation(x, 0, 0);

/** disc and ring with a smooth edge, for the larger sizes */
export const wide = (r, h) => cached(`W${r},${h}`, () => lathe([[r, 0], [r, h - 0.5], [r - 0.5, h], [0, h]], 56)), hoop = (r, ri, h) => cached(`H${r},${ri},${h}`, () => lathe([[r, 0], [r, h], [ri, h], [ri, 0.05]], 56));
/** icons on buttons, drawn in mm around the middle */
export const ICON = {
  rec: (r) => (g) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }, stop: (r) => (g) => g.fillRect(-r, -r, r * 2, r * 2),
  play: (r) => (g) => { g.beginPath(); g.moveTo(-r * 0.8, -r); g.lineTo(r, 0); g.lineTo(-r * 0.8, r); g.fill(); },
  pp: (r) => (g) => { g.beginPath(); g.moveTo(-r * 1.9, -r); g.lineTo(-r * 0.2, 0); g.lineTo(-r * 1.9, r); g.fill(); g.fillRect(r * 0.35, -r, r * 0.5, r * 2); g.fillRect(r * 1.3, -r, r * 0.5, r * 2); },
  back: (r) => (g) => { g.beginPath(); g.moveTo(r, -r); g.lineTo(-r * 0.7, 0); g.lineTo(r, r); g.fill(); g.fillRect(-r * 1.1, -r, r * 0.4, r * 2); },
  up: (r) => (g) => { g.beginPath(); g.moveTo(-r, r * 0.7); g.lineTo(0, -r * 0.8); g.lineTo(r, r * 0.7); g.fill(); }, down: (r) => (g) => { g.beginPath(); g.moveTo(-r, -r * 0.7); g.lineTo(0, r * 0.8); g.lineTo(r, -r * 0.7); g.fill(); },
  left: (r) => (g) => { g.beginPath(); g.moveTo(r * 0.7, -r); g.lineTo(-r * 0.8, 0); g.lineTo(r * 0.7, r); g.fill(); }, right: (r) => (g) => { g.beginPath(); g.moveTo(-r * 0.7, -r); g.lineTo(r * 0.8, 0); g.lineTo(-r * 0.7, r); g.fill(); },
};

/** drawing helpers in the units of a photo; k = mm per unit */
export const tools = (p, P, k, { ink = p.ink, st = 'condensed', w = 650, lit = '#ff3348', cap = CREAM, led = '#ff2a35' } = {}) => {
  const { X, Y, at, g } = P, O = { w, st, c: ink }, each = (v, f) => [v].flat().forEach(f);
  /** text, lines split by |, centred on y */
  const t = (s, x, y, size = 2.3, o) => s.split('|').forEach((q, i, A) => p.txt(q, X(x), Y(y + ((i - (A.length - 1) / 2) * size * 1.08) / k), size, { ...O, ...o }));
  const l = (s, x, y, size, o) => t(s, x, y, size, { a: 'left', ...o }), r = (s, x, y, size, o) => t(s, x, y, size, { a: 'right', ...o });
  const box = (a, b, c, d, o) => p.box(X(a), Y(b), X(c), Y(d), o);
  /** filled strip with a word in it */
  const bar = (s, a, b, y, h, f, c, size = (h * k) / 1.25, x = (a + b) / 2) => { box(a, y - h / 2, b, y + h / 2, { f }); if (s) t(s, x, y + 0.03 * h, size, { c }); };
  /** word in a tag that fits around it */
  const tag = (s, x, y, size, f, c) => { t(s, x, y, size, { c }); const m = Math.max(...s.split('|').map((q) => g.measureText(q).width)) / 2 / k + (size * 0.35) / k, h = (s.split('|').length * size * 0.62) / k; box(x - m, y - h, x + m, y + h * 0.96, { f, r: 0.3 }); t(s, x, y, size, { c }); };
  const lamps = (x, y, W, H, z, c, f) => { const [a, b] = at(x, y), q = Math.max(W, H) * 1.05; p.lamps.add(cham(W + 0.06, H + 0.06, z + 0.05, 0.45), p.at(a, b), rgb(c), 0, f); p.lamps.add(quadGeo(q), p.at(a, b).multiply(p.lift(0.2)), rgb(c, 0.8), 1, f, q); };
  /** push buttons of w x h photo units. on: lit when nothing runs; m: what the light does */
  const btn = (xs, y, w2, h2, { c = cap, on, m, lc = lit, h = 2.4, s = '', size, ink: ic = '#222', icon, edge = '#0b0b0c', pill } = {}) => each(xs, (x, i) => {
    const W = w2 * k, H = h2 * k, full = s || icon ? 0.74 : 1, q = on === true || on === i ? full : 0, f = m ? m(i, q) : q ? steady(0, q) : 0; /* the print shines through */ p.cap(X(x), Y(y), W, H, (Array.isArray(xs) ? s.split('/')[i] : s) || '', { c, edge, t: h, ink: ic, size, icon: Array.isArray(icon) ? icon[i] : icon, pill }); if (f) lamps(x, y, W, H, h, lc, f);
  });
  const light = (x, y, on, { c = led, r: q = 1.05, m } = {}) => p.led(X(x), Y(y), c, !!on, q, m);
  /** knobs with a dotted scale */
  const kn = (xs, y, s, dots = 1, dc = ink) => each(xs, (x) => { const d = s.d, [a, b] = at(x, y); p.k(X(x), Y(y), { shape: 'flute', ticks: 0, h: 13, c: '#2b2c2f', ...s }); if (dots) for (let i = 0; i < 11; i++) { const q = ((-150 + i * 30) * Math.PI) / 180; g.beginPath(); g.arc(a + Math.sin(q) * (d / 2 + 1.7), b - Math.cos(q) * (d / 2 + 1.7), 0.34, 0, 7); g.fillStyle = dc; g.fill(); } });
  /** round data wheel with a finger hole */
  const dial = (x, y, q, [dx, dy, dr], c, h = 9) => { const [a, b] = at(x, y), [e, f] = at(dx, dy); p.shade(a, b, q * 1.15); p.solid.add(wide(q, h), p.at(a, b), rgb(c)); p.solid.add(hoop(q * 0.99, q * 0.9, h + 0.5), p.at(a, b), rgb(c, 1.25)); p.solid.add(wide(dr, 0.55), p.at(e, f).multiply(p.lift(h - 0.3)), rgb(c, 0.55)); p.solid.add(hoop(dr * 1.08, dr * 0.94, 0.6), p.at(e, f).multiply(p.lift(h)), rgb(c, 1.5)); };
  const screws = (list, c = '#c6c9cc') => list.forEach(([x, y]) => { p.metal.add(discGeo(2.1, 0.7), p.at(...at(x, y)), rgb(c)); p.solid.add(discGeo(1, 0.1), p.at(...at(x, y)).multiply(p.lift(0.7)), rgb('#26282a')); });
  return { ...P, p, k, t, l, r, box, bar, tag, btn, light, kn, dial, lamps, screws, each, ink };
};

/** brushed metal over the whole panel */
export const brushed = (p, c, a = 0.05) => { const g = p.g; p.bg(c); for (let y = 0; y < p.l; y += 0.2) { g.fillStyle = `rgba(${p.rnd() > 0.5 ? '255,255,255' : '0,0,0'},${p.rnd() * a})`; g.fillRect(0, y, p.w, 0.2); } };
/** Korg lettering, h = height of the capitals in mm */
export const korg = (p, u, v, h, c, a = 'center') => p.txt('KORG', u, v, h / 0.7, { c, a, w: 900, st: 'condensed' });
/** the boxed word with the T in reverse; a to b and y0 to y1 in mm */
const boxed = (p, x0, y0, x1, y1, c, hole, [ta, tb]) => {
  const g = p.g, H = y1 - y0; g.fillStyle = c; g.fillRect(x0 + ta, y0, tb - ta, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 expanded ${H * 0.9}px "Archivo Variable", sans-serif`;
  const put = (s, a, b, q) => { const n = s.length, st = (b - a) / n; [...s].forEach((ch, i) => { g.save(); g.fillStyle = q; g.translate(x0 + a + st * (i + 0.5), y0 + H * 0.54); g.scale(Math.min(1, (st * 0.84) / g.measureText(ch).width), 1); g.fillText(ch, 0, 0); g.restore(); }); }; put('ELEC', 0, ta, c); put('T', ta, tb, hole); put('RIBE', tb, x1 - x0, c);
  g.strokeStyle = c; g.lineWidth = 0.35; g.strokeRect(x0, y0, x1 - x0, H);
};

/** back panel: [kind, % of the width seen from the front, label] */
export const sockets = (list, { c = '#e8e8e5', v = 62, lv = 30, size = 2.2, jack = '#b4b8ba' } = {}) => (q) => {
  for (const [s, x, name] of list) {
    const u = 100 - x;
    if (s === 'din') q.din(u, v, 7.4).ring(u, v, 7, '#a4a8aa', 0.9); else if (s === 'big') q.dot(u, v, 5.4, '#0b0b0c').ring(u, v, 4, jack, 1.3).dot(u, v, 3.1, '#050506'); else if (s === 'j') q.dot(u, v, 3.4, '#0b0b0c').ring(u, v, 2.5, jack, 0.9);
    else if (s === 'dc') q.dot(u, v, 4.6, '#0b0b0c').ring(u, v, 3.8, '#3a3b3d', 0.6).dot(u, v, 1, '#a9acae'); else if (s === 'sw') { const m = 480 / q.w; q.box(u - m, v - 14, u + m, v + 14, { f: '#141517', s: '#000', lw: 0.4, r: 0.6 }).box(u - m * 0.75, v - 9, u + m * 0.05, v + 9, { f: '#35373a', r: 0.4 }); }
    else if (s === 'usbb' || s === 'push') { const b = s === 'usbb', k = (mm, o) => q.box(u - (mm * 50) / q.w, v - (mm * 50) / q.l, u + (mm * 50) / q.w, v + (mm * 50) / q.l, o); k(b ? 11 : 6.4, { f: '#050506', s: b ? '#c9ccce' : '#000', lw: b ? 0.9 : 0.4, r: 0.5 }); k(b ? 5.5 : 4.8, { f: b ? '#2b2c2f' : '#35373a', r: 0.4 }); } // square USB-B socket, small push switch, in mm
    else if (s === 'usb') q.box(u - 1.1, v - 12, u + 1.1, v + 12, { f: '#050506', s: '#c9ccce', lw: 0.8, r: 0.5 }); else if (s === 'usbm') q.box(u - 1.2, v - 6, u + 1.2, v + 6, { f: '#050506', s: '#c9ccce', lw: 0.6, r: 0.5 }); else if (s === 'sd') q.box(u - 4, v - 4, u + 4, v + 4, { f: '#050506', s: '#3a3b3d', lw: 0.5, r: 0.5 }); else if (s === 'kn') q.dot(u, v, 4.6, '#111213').ring(u, v, 4.6, '#6d7073', 0.5); else if (s === 'power') q.box(u - 3, v - 22, u + 3, v + 22, { f: '#0b0b0c', r: 0.8 }); else if (s === 'xlr') q.dot(u, v, 9, '#0b0b0c').ring(u, v, 8.4, '#8d9092', 0.9);
    if (name) name.split('|').forEach((a, i, A) => q.txt(a, u, lv + ((i - (A.length - 1) / 2) * size * 115) / q.l, size, { c, w: 650, st: 'condensed' }));
  }
};

// ---------------------------------------------------------------- EA-1, ER-1, ES-1 and EM-1: one housing, laid out in the photo of the EA-1 (0.254 mm per px)
const EA = [0, 8, 1181, 852], EK = 298 / 1181, sub = (q, x0, y0) => [x0 - 79 / q, y0 - 60.5 / q, EA[2] / q, EA[3] / q];
const ER = sub(1.388, 224, 62), ES = sub(1.4746, 53.5, 50);
const DKNOB = { d: 12, h: 13 };
const first = (q) => (p) => {
  const ink = q.ink || '#1d1e20', P = plan(p, ...EA, { ink }), T = tools(p, P, EK, { ink, lit: q.lit }), { X, Y, at, g, t, l, r, box, bar, btn, light, kn, ln } = T, A = q.accent, BI = q.blockInk || '#fff';
  p.bg(q.body); { const [a, b] = at(24, 21), [c, d] = at(1156, 816), cv = g; cv.save(); p.path(cv, a, b, c - a, d - b, 2); cv.clip(); if (q.gloss) { cv.fillStyle = q.plate; cv.fillRect(a, b, c - a, d - b); } else brushed(p, q.plate, 0.05); cv.restore(); } box(24, 21, 1156, 816, { s: 'rgba(0,0,0,.5)', lw: 0.5, r: 2 });
  // sockets at the rear
  const S = 1.9; arcsPhone(T, 106, 38); t('L/MONO', 164, 36, S); t('R', 262, 36, S); t('OUTPUT', 210, 52, S); t('AUDIO IN', 322, 36, S); t('IN', 525, 52, S); t('OUT', 612, 52, S); t('THRU', 700, 52, S); t('MIDI', 612, 36, S); ln([[520, 36], [592, 36]], 0.3); ln([[632, 36], [705, 36]], 0.3); t('DC 9V', 1000, 36, S); t('STANDBY / ON', 1075, 36, S);
  // names
  { const [a, b] = at(79, 69), [c, d] = at(327, 106); boxed(p, a, b, c, d, ink, q.plate, [at(186, 0)[0] - a, at(224, 0)[0] - a]); }
  t(q.letter, 350, 88, 11.5, { c: A, w: 800, it: 'italic', st: 'normal' }); l(q.sub, 376, 97, 2.9, { w: 560, st: 'normal' }); t(q.model, 965, 99, 3.6, { w: 700, st: 'normal' }); korg(p, X(1054), Y(88.5), 7.6, ink);
  // coloured block
  box(82, 128, 591, 499, { f: q.block, r: 1 }); box(82, 499, 591, 617, { f: q.tray, r: 1 }); const B = { c: BI };
  t('MASTER VOLUME', 126, 143, 1.75, B); kn(126, 183, DKNOB, 1, BI); btn(127, 261, 46, 33, { on: q.thru[1] }); t(q.thru[0], 127, 297, 2, B); btn(128, 350, 43, 31, { icon: ICON.up(1.9) }); btn(128, 413, 43, 31, { icon: ICON.down(1.9) });
  box(174, 196, 405, 297, { f: '#0c0c0d', r: 1 }); p.seg7(X(226), Y(221), q.disp, 6.2, 13.4, 9.6, '#ff2a30', 0, '#2a1011'); light(250, 313, false, {}); l('Peak', 262, 313, 2, B); light(330, 313, true, { c: '#3dff6a', m: beat(0, 4, 0.1) }); l('Beat', 342, 313, 2, B);
  T.dial(494, 230, 77 * EK, [492, 189, 7], '#3a3b3e');
  for (const y of [331, 352, 371, 391, 411, 431]) ln([[160, y], [475, y]], 0.25, BI); q.table.forEach((col, i) => col.split(',').forEach((s, j) => l(s, [193, 263, 331, 407][i], 341.5 + j * 19.7, 1.9, B))); for (const [i, y] of [341, 360.5, 380, 399.5, 420].entries()) light(169, y, i === 0);
  btn(543, 380, 39, 63); t('Write', 543, 424, 2.2, B); btn([219, 292, 363, 433], 460, 49, 30, { on: 0 }); q.modes.split(',').forEach((s, i) => t(s, [219, 292, 363, 433][i], 488, 2.1, B));
  const K = { c: CREAM, edge: '#2a2b2d' }, blk = (f) => (c) => { c.fillStyle = DARK; c.beginPath(); c.roundRect(-4.6, -3.6, 9.2, 7.2, 1); c.fill(); c.fillStyle = '#fff'; f(c); };
  btn(145, 570, 65, 61, { ...K, icon: blk(ICON.rec(1.7)) }); btn(245, 570, 72, 61, { ...K, icon: blk(ICON.stop(1.6)) }); btn(355, 570, 84, 61, { ...K, icon: blk(ICON.pp(1.6)), m: beat(0, 4, 0.5), on: true, lc: '#4dff7a' }); btn(465.6, 570, 65, 61, { ...K, s: 'TAP', size: 3.4 }); btn(544.5, 570, 37, 61, K); t('REC', 145, 529, 1.8, { c: '#1d1e20' }); t('STOP / CANCEL', 245, 529, 1.8, { c: '#1d1e20' }); t('PLAY / PAUSE', 355, 529, 1.8, { c: '#1d1e20' }); t('RESET', 544.5, 529, 1.8, { c: '#1d1e20' });
  // steps
  btn([178, 395], 651, 48, 29, { icon: [ICON.left(1.9), ICON.right(1.9)] }); r('Select', 148, 651, 2.3); [227, 266, 305.5, 345].forEach((x, i) => { light(x, 639, i === 0, { c: '#3dff6a', m: (_, on) => chase(4, { div: 16 })(i, on) }); light(x, 662, i === 0); l(String(i + 1), x + 9, 651, 2.2); });
  const ox = R(178.6, 1065, 16), br = (a, b) => [ox[a] - 24, ox[b] + 24]; if (q.over.length === 1) bar(q.over[0], ...br(0, 15), 676, 11, A, '#fff'); else q.over.forEach((s, i) => bar(s, ...br(i * 4, i * 4 + 3), 676, 11, q.strip || A, q.stripInk || '#fff'));
  q.top.forEach((s, i) => t(s, 470 + i * 62, 651, 1.9));
  btn(119, 713, 39, 54, { s: '' }); t(q.key, 119, 675, 1.9); p.cap(X(120), Y(776), 9.8, 9.8, '', { round: 1, c: '#3a3b3e', edge: '#0b0b0c', t: 2.4 }); t('Shift', 120, 803, 2);
  ox.forEach((x, i) => btn(x, 718, 48, 71, { h: 3.2, m: (_, on) => chase(16, { prog: q.prog })(i, on), on: q.prog.includes(i), icon: (c) => { c.fillStyle = '#26272a'; if (q.keys && BLACK_KEYS.includes(i)) { c.fillRect(-2.9, -1.4, 5.8, 8.2); } c.font = '800 3.6px "Archivo Variable", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, 0, -5); } }));
  for (const [s, a, b] of q.func) bar(s, ...br(a, b), 769, 12, q.strip || A, q.stripInk || '#fff', 2.1); q.fsub.split(',').forEach((s, i) => t(s, ox[i], 792, 1.85));
  q.right(p, q);
};
const arcsPhone = (T, x, y) => { const [a, b] = T.at(x, y), g = T.g; g.strokeStyle = g.fillStyle = T.ink; g.lineWidth = 0.35; g.beginPath(); g.arc(a, b, 1.4, Math.PI, 0); g.stroke(); g.fillRect(a - 1.7, b, 0.8, 1.5); g.fillRect(a + 0.9, b, 0.8, 1.5); };
const OVER4 = ['', '', '', ''];
const oldBack = (c) => sockets([['big', 9, 'PHONES'], ['big', 14, 'L/MONO'], ['big', 22, 'OUTPUT R'], ['big', 27.3, 'AUDIO IN'], ['din', 44.5, 'MIDI IN'], ['din', 51.8, 'OUT'], ['din', 59.3, 'THRU'], ['dc', 82, 'DC 9V'], ['sw', 91, 'STANDBY/ON']], { c, v: 58, lv: 24, size: 2 });
const box1 = (id, tall, verified, body, q) => { ELECTRIBES[id] = { size: [300, 222.5, 32, 44], tall, verified, opt: { body, round: 9, ppm: 7, rear: oldBack(body === '#8a9192' ? '#17181a' : '#e8e8e5') }, draw: first({ body, ...q }) }; };

box1('korg-electribe-ea-1', 53.4, true, '#8a9192', {
  letter: 'A', sub: 'ANALOG MODELING SYNTHESIZER', model: 'EA-1', accent: '#2c55a4', block: '#3a62aa', tray: '#a9afb1', plate: '#c3c8ca', lit: '#ff5a6c', thru: ['AUDIO IN|THRU', 0], disp: 'A.01', keys: 1, prog: [0, 3, 6, 8, 10, 13], key: 'Keyboard', over: ['KEYBOARD'], top: ['Rest / Tie', 'Transpose'],
  table: ['Pattern,Tempo,Gate Time,Pitch,Step Rec', 'Song,Tempo,Position,Pattern,Pitch Ofs', 'Metronome,Input Gain,Clock,Protect', 'MIDI ch,P2 ch,Dump,MIDI Filter,Bend Range'], modes: 'PATTERN,SONG,GLOBAL,MIDI',
  func: [['PATTERN LENGTH', 0, 3], ['PATTERN SCALE / BEAT', 4, 6], ['', 7, 7], ['PART FUNCTION', 8, 11], ['SONG FUNCTION', 12, 15]], fsub: '1,2,3,4,♪x16,♪x16,♪3x12,Swing,Move|Data,Copy|Part,Clear|Motion,Clear|Part,Insert|Pattern,Delete|Pattern,Clear|Event,Clear|Song',
  right: (p, q) => {
    const ink = '#1d1e20', T = tools(p, plan(p, ...EA, { ink }), EK, { ink, lit: q.lit }), { t, l, box, bar, btn, light, kn, ln, wave } = T, A = q.accent, z = 2.3;
    box(594, 111, 1103, 618, { s: ink, lw: 0.4, r: 1 }); ln([[893, 121], [893, 604]], 0.35); for (const [y, a, b] of [[391, 602, 884], [502, 602, 884], [319, 902, 1091], [437, 902, 1091]]) ln([[a, y], [b, y]], 0.35);
    bar('OSCILLATOR', 604, 883, 130.5, 17, A, '#fff', 3); bar('FILTER', 903, 1091, 130.5, 17, A, '#fff', 3); bar('AMP', 903, 1091, 336.5, 17, A, '#fff', 3); bar('EFFECT', 903, 1091, 456, 16, A, '#fff', 3);
    const K = (x, y, s, dy = 38) => { kn(x, y, DKNOB); t(s, x, y + dy, z); }; K(653, 180, 'Portamento'); K(744, 180, 'OSC Balance'); K(836, 180, 'OSC2 Pitch Ofs.'); K(952, 180, 'Cutoff'); K(1046, 180, 'Resonance'); K(952, 268, 'EG Int'); K(1046, 268, 'Decay'); K(1046, 385, 'Level'); K(952, 506, 'Depth', 37); K(1046, 506, 'Time', 37);
    btn(652, 258, 52, 32); t('OSC1', 652, 290, z); [248, 268, 288, 308].forEach((y, i) => light(702, y, i === 0)); ['saw', 'sq', 'tri'].forEach((s, i) => wave(s, 718, 248 + i * 20, 0.9, 0.4)); l('Audio|In', 712, 308, 1.8); btn(785, 258, 52, 32); t('OSC2', 785, 290, z); ['saw', 'sq', 'tri'].forEach((s, i) => { light(835, 248 + i * 20, i === 0); wave(s, 851, 248 + i * 20, 0.9, 0.4); });
    box(620, 326, 737, 349, { f: '#e9eaea', r: 0.6 }); light(633, 337, true); l('Original Value', 645, 338, 2.2); btn(785, 334, 52, 32); t('OSC Mod', 785, 366, z); ['Ring', 'Sync', 'Deci.'].forEach((s, i) => { light(835, 324 + i * 20, i === 0); l(s, 845, 324 + i * 20, 2.1); });
    btn(950, 385, 52, 32, { on: true }); t('Distortion', 950, 416, z); btn(652, 438, 52, 32); t('Part Select', 652, 477, z); ['Part 1', 'Part 2'].forEach((s, i) => { light(702, 429 + i * 20, !i); l(s, 712, 429 + i * 20, 2.1); }); btn(785, 438, 52, 32); t('Motion Seq', 785, 477, z); ['Smooth', 'Trig Hold'].forEach((s, i) => { light(835, 429 + i * 20, false); l(s, 845, 429 + i * 20, 1.9); });
    btn(949, 579, 52, 32); t('Type Select', 949, 605, z); ['Tempo Delay', 'Chorus / Flg.'].forEach((s, i) => { light(999, 569 + i * 20, !i); l(s, 1009, 569 + i * 20, 1.9); });
    // signal path
    const bx = (a, b, s, y = 582, h = 12) => { box(a, y - h, b, y + h, { s: ink, lw: 0.35 }); t(s, (a + b) / 2, y, 1.9); }; l('Audio In', 604, 563, 1.7); ln([[610, 582], [646, 582]], 0.35); bx(646, 681, 'OSC1'); bx(646, 681, 'OSC2', 532); ln([[664, 544], [664, 570]], 0.35); l('OSC Mod', 668, 557, 1.7); ln([[681, 582], [695, 582]], 0.35); ln([[681, 532], [688, 532], [688, 582]], 0.35); bx(695, 729, 'Filter'); ln([[729, 582], [747, 582]], 0.35); ln([[747, 566], [747, 598], [787, 582], [747, 566]], 0.35); t('Amp', 760, 582, 1.9); ln([[787, 582], [804, 582]], 0.35); bx(804, 838, 'Effect'); ln([[838, 582], [858, 582]], 0.35); l('Out', 861, 582, 1.9);
  },
});

const PARTS_ER = [630.2, 666.9, 703.6, 740, 776.7, 813.5, 850.6, 887.3, 923.7];
box1('korg-electribe-er-1', 54, false, '#4b4a47', {
  letter: 'R', sub: 'RHYTHM SYNTHESIZER', model: 'ER-1', accent: '#a82440', block: '#a82440', tray: '#8f9395', plate: '#c3c8ca', lit: '#ff5a6c', thru: ['AUDIO IN|THRU', 0], disp: 'A.01', prog: [0, 4, 6, 8, 12, 15], key: 'Pattern Set', over: OVER4, top: ['Part Mute', 'Solo'],
  table: ['Pattern,Tempo', 'Song,Tempo,Position,Pattern', 'Metronome,Input Gain 1,Input Gain 2,Clock,Protect', 'MIDI ch,Note No.,Dump,MIDI Filter'], modes: 'PATTERN,SONG,GLOBAL,MIDI',
  func: [['PATTERN LENGTH', 0, 3], ['PATTERN SCALE / BEAT', 4, 6], ['', 7, 7], ['PART FUNCTION', 8, 11], ['SONG FUNCTION', 12, 15]], fsub: '1,2,3,4,♪x16,♪x16,♪3x12,Swing,Move|Data,Copy|Part,Clear|Motion,Clear|Part,Insert|Pattern,Delete|Pattern,Clear|Event,Clear|Song',
  right: (p, q) => {
    const ink = '#1d1e20', T = tools(p, plan(p, ...ER, { ink }), EK * 1.388, { ink, lit: q.lit }), { t, l, box, bar, btn, light, kn, ln, wave } = T, A = q.accent, z = 2.3;
    box(598, 95, 962.5, 455, { s: ink, lw: 0.4, r: 1 }); ln([[598, 244], [962.5, 244]], 0.35); ln([[598, 326], [962.5, 326]], 0.35); ln([[811.4, 103], [811.4, 238]], 0.35); ln([[713.5, 251], [713.5, 320]], 0.35);
    bar('OSCILLATOR', 603, 805, 107, 12, A, '#fff', 3); bar('AMP', 819, 954.5, 107, 12, A, '#fff', 3); bar('DELAY', 721, 953, 255, 12, A, '#fff', 3);
    const K = (x, y, s, dy = 26.5) => { kn(x, y, DKNOB); t(s, x, y + dy, z); }; K(638.6, 144, 'Pitch'); K(704.3, 144, 'Mod Depth'); K(770, 144, 'Mod Speed'); K(852.3, 144.6, 'Decay'); K(918.7, 144.6, 'Level'); K(852.3, 206.6, 'Pan'); K(918, 206.6, 'Low Boost'); K(852, 291.4, 'Depth'); K(916.6, 291.4, 'Time');
    kn(770.4, 211, DKNOB, 0); P6(T, 770.4, 211); t('Mod Type', 770.4, 238.5, z); box(601, 194.6, 638.6, 239.5, { f: '#e9eaea', r: 0.6 }); light(609, 206, true); t('Original|Value', 620, 224, 2); btn(662.7, 206.3, 36, 22); t('Wave', 662.7, 229.5, z); light(698, 199.5, false); wave('sine', 709, 199.5, 0.7, 0.4); light(698, 213.5, true); wave('tri', 709, 213.5, 0.7, 0.4);
    btn(628.4, 284.4, 36, 22); t('Motion Seq', 628.4, 308, z); light(664, 277.6, true); l('Smooth', 671, 277.6, 2); light(664, 291.5, false); l('Trig Hold', 671, 291.5, 2); btn(744, 284.4, 36, 22); t('Type', 744, 308, z); light(779, 277.6, true); l('Motion Seq', 786, 277.6, 2); light(779, 291.5, false); l('Tempo Delay', 786, 291.5, 2);
    for (const [x, s] of [[648.5, 'Ring Mod'], [777, 'Ring Mod'], [850.6, 'Crash'], [887.3, 'H.Clap']]) { btn(x, 353, 30, 32, { on: s === 'Crash' }); t(s, x, 375.7, 2.1); } for (const [a, b] of [[617, 680.5], [727.5, 828]]) ln([[a, 385], [a, 380], [b, 380], [b, 385]], 0.35);
    btn(PARTS_ER, 406, 29, 45, { on: 0, h: 3, m: (i, on) => (i ? beat([0, 0, 4, 2, 7, 10, 2, 0, 0][i], [1, 8, 8, 16, 16, 16, 4, 16, 8][i])(i, on) : steady(i, on)) }); [['PERCUSSION SYNTHESIZER', 616, 754], ['AUDIO IN', 763, 828], ['HI-HAT', 836, 900.5], ['ACCENT', 907, 946]].forEach(([s, a, b]) => bar(s, a, b, 436, 9, A, '#fff', 2)); '1 2 3 4 1 2 Close Open'.split(' ').forEach((s, i) => t(s, PARTS_ER[i], 447.5, 2));
  },
});
const P6 = (T, x, y) => ['saw', 'sq', 'tri', 'rnd', 'sine', 'shk'].forEach((s, i) => { const a = ((-125 + i * 50) * Math.PI) / 180, d = 28; T.wave(s, x + Math.sin(a) * d * 1.02, y - Math.cos(a) * d * 0.96, 0.62, 0.38); });

const PARTS_ES = [433.3, 468, 503.2, 538, 572.9, 608, 642.5, 677.3, 712.4], fan = (T, x, y, lines, size) => { for (const [s, a, b, al] of lines) T.t(s, a, b, size, { a: al }); };
const roll = [[steady], [beat, 0, 8], [beat, 4, 8], [beat, 2, 4], [beat, 10, 16], [beat, 7, 16], [beat, 14, 16], [beat, 3, 8], [beat, 12, 16]].map(([f, a, b]) => (f === steady ? f : f(a, b)));
box1('korg-electribe-es-1', 56, false, '#8a9192', {
  letter: 'S', sub: 'RHYTHM PRODUCTION SAMPLER', model: 'ES-1', accent: '#2c7768', block: '#33806f', tray: '#a9afb1', plate: '#c3c8ca', lit: '#ff5a6c', thru: ['AUDIO IN|THRU', 0], disp: 'A.01', prog: [0, 2, 5, 8, 10, 14], key: 'Pattern Set', over: OVER4, top: ['Part Mute', 'Solo'],
  table: ['Pattern,Tempo,Sample,Motion Dest.,Motion Value', 'Song,Tempo,Position,Pattern', 'Sample,Start,End,Fadeout,Memory', 'Metronome,Clock,MIDI ch,Note No.,Audio In Mode'], modes: 'PATTERN,SONG,SAMPLE,GLOBAL',
  func: [['PATTERN', 0, 6], ['SONG', 7, 9], ['SAMPLE', 10, 13], ['GLOBAL', 14, 15]], fsub: 'Length,Scale /|Beat,Swing,Roll|Type,Copy|Part,Clear|Motion,Clear|Part,Insert|Pattern,Delete|Pattern,Clear|Song,Normalize,Truncate,Time|Slice,Delete|Sample,Card,Protect',
  right: (p, q) => {
    const ink = '#1d1e20', T = tools(p, plan(p, ...ES, { ink }), EK * 1.4746, { ink, lit: q.lit }), { t, l, box, bar, btn, light, kn, ln } = T, A = q.accent, z = 2.2, K = (x, y, s, dy = 26) => { kn(x, y, DKNOB); t(s, x, y + dy, z); };
    box(493, 37, 535, 50, { f: '#0c0c0d', r: 0.6 }); t('SmartMedia', 514, 60, 2, { w: 750 });
    box(402, 80, 744, 422, { s: ink, lw: 0.4, r: 1 }); ln([[402, 221], [744, 221]], 0.35); ln([[402, 358], [744, 358]], 0.35); ln([[604.5, 88], [604.5, 215]], 0.35); ln([[535, 245], [535, 352]], 0.35); bar('EFFECT', 409, 597.5, 93.5, 11, A, '#fff', 3); bar('DELAY', 610.5, 739, 93.5, 11, A, '#fff', 3); bar('PART', 409.5, 739, 233, 11, A, '#fff', 3);
    kn(476, 143, { d: 15.6, h: 14 }, 0); fan(T, 476, 143, [['Compressor', 476, 111], ['Pitch Shifter', 461, 119.5, 'right'], ['Ring Mod.', 452, 131, 'right'], ['Phaser', 448, 143, 'right'], ['Flg./Cho.', 453, 155.5, 'right'], ['Reverb', 460, 168, 'right'], ['Distortion', 491, 119.5, 'left'], ['Decimator', 500, 131, 'left'], ['Isolator', 504, 143, 'left'], ['Reso. Filt.', 501, 155.5, 'left'], ['Wah', 492, 168, 'left']], 1.9); t('Type', 476, 172, z);
    K(566, 128, 'Edit 1'); K(566, 187, 'Edit 2', 25); K(644, 128, 'Depth'); K(706, 128, 'Time'); K(644, 267, 'Pitch / Speed'); K(706, 267, 'Filter'); K(644, 327, 'Level', 24.5); K(706, 327, 'Pan', 24.5);
    btn(643.5, 186, 36, 23, { on: true }); t('Motion Seq', 643.5, 212, z); btn(705.5, 186, 36, 23); t('BPM Sync', 705.5, 212, z); btn(479, 191, 36, 23); t('Motion Seq', 479, 212, z); box(406, 176, 441, 218, { f: '#e9eaea', r: 0.6 }); light(413.5, 186, true); t('Original|Value', 423.5, 204, 1.9);
    btn(444, 260, 36, 23); t('Motion Seq', 444, 281, z); light(478, 253, true); l('Smooth', 485, 253, 1.9); light(478, 267, false); l('Trig Hold', 485, 267, 1.9); btn(579.5, 260, 36, 23, { on: true }); t('Effect', 579.5, 277.5, z); btn(579.5, 296.5, 36, 23, { on: true }); t('Roll', 579.5, 313.5, z); btn(579.5, 332, 36, 23); t('Reverse', 579.5, 349.5, z);
    btn([433.5, 468.5], 319.5, 27, 43, { h: 3, m: (i, on) => beat(i * 6, 16)(i, on) }); btn(507.5, 319, 27, 29, { h: 3 }); ['Slice', 'Audio In', 'Accent'].forEach((s, i) => t(s, [433.5, 468.5, 507.5][i], 348.5, 2.1)); btn(PARTS_ES, 387, 27, 44, { on: 0, h: 3, m: (i, on) => roll[i](i, on) }); '1/ST.,2/−,3/ST.,4/−,5,A – 6,B,A – 7,B'.split(',').forEach((s, i) => t(s, PARTS_ES[i], 416, 2.1));
  },
});

box1('korg-electribe-em-1', 55.4, true, '#4b4a47', {
  letter: 'M', sub: 'MUSIC PRODUCTION STATION', model: 'EM-1', accent: '#f0f0ee', block: '#c9c9c7', blockInk: '#1d1e20', tray: '#8f9395', plate: '#101113', gloss: 1, ink: '#efefed', strip: '#d4d4d1', stripInk: '#1a1b1d', lit: '#ff6a2a', thru: ['Tempo Lock', 0], disp: 'A.01', keys: 1, prog: [0, 3, 4, 8, 11, 14], key: 'Keyboard', over: OVER4, top: ['Rest / Tie', 'Transpose', 'Part Mute', 'Solo'],
  table: ['Pattern,Tempo,Wave', 'Motion Dest.,Motion Value,Gate Time,Note No.,Step Rec.', 'Song,Tempo,Position,Pattern,Note Ofs.', 'Metronome,Clock,MIDI ch,Drums Note No.,MIDI Filter'], modes: 'PATTERN,STEP EDIT,SONG,GLOBAL',
  func: [['PATTERN', 0, 9], ['SONG', 10, 12], ['GLOBAL', 13, 15]], fsub: 'Length,Scale /|Beat,Swing,Roll|Type,Move|Data,Copy|Part,Copy|Sound,Clear|Motion,Clear|Part,Swap|Part,Insert|Pattern,Delete|Pattern,Clear|Song,Bend|Range,Dump,Protect',
  right: (p, q) => {
    const ink = '#efefed', A = '#d4d4d1', D = '#1a1b1d', T = tools(p, plan(p, ...ES, { ink }), EK * 1.4746, { ink, lit: q.lit }), { t, l, box, bar, btn, light, kn, ln, tag } = T, z = 2.2, K = (x, y, s, dy = 26) => { kn(x, y, DKNOB); tag(s, x, y + dy, z, A, D); };
    box(402, 80, 744, 422, { s: ink, lw: 0.4, r: 1 }); ln([[402, 221], [744, 221]], 0.35); ln([[402, 363], [744, 363]], 0.35); ln([[604.5, 88], [604.5, 215]], 0.35); ln([[526, 245], [526, 352]], 0.35); bar('EFFECT / DELAY', 409, 597.5, 93.5, 11, A, D, 3); bar('SYNTH FILTER', 610.5, 739, 93.5, 11, A, D, 3); bar('PART COMMON', 409.5, 739, 233, 11, A, D, 3);
    kn(462, 143, { d: 15.6, h: 14 }, 0); fan(T, 462, 143, [['Compressor', 462, 111], ['Pitch Shifter', 447, 119.5, 'right'], ['Ring Mod.', 438, 131, 'right'], ['Phaser', 434, 143, 'right'], ['Flg./Cho.', 439, 155.5, 'right'], ['Reverb', 446, 167, 'right'], ['Distortion', 477, 119.5, 'left'], ['Decimator', 486, 131, 'left'], ['Resonator', 490, 143, 'left'], ['Filter', 487, 155.5, 'left'], ['Mod. Delay', 478, 167, 'left']], 1.9);
    K(566, 128, 'Edit 1 / [Time]'); K(566, 187, 'Edit 2 / [Depth]', 25); K(644, 128, 'Cutoff'); K(706, 128, 'Resonance'); K(644, 187, 'EG Int', 25); K(706, 187, 'Drive', 25); box(405, 176, 426, 218, { f: A, r: 0.6 }); light(415.5, 184, true); t('Orig.|Value', 415.5, 203, 1.7, { c: D }); btn(448, 186, 36, 23); tag('Delay Edit', 448, 209, 2, A, D); btn(513, 186, 36, 23); t('Motion Seq', 513, 209, z);
    btn(428, 260, 36, 23); t('Motion Seq', 428, 281, z); light(464.5, 253, true); l('Smooth', 471.5, 253, 1.9); light(464.5, 267, false); l('Trig Hold', 471.5, 267, 1.9); tag('Synth Part', 462, 292, 2.1, A, D); btn([417, 453.5], 319, 27, 43, { h: 3, m: (i, on) => beat(i * 6, 16)(i, on) }); btn(495, 319, 27, 29, { h: 3 }); ['1', '2', 'Accent'].forEach((s, i) => tag(s, [417, 453.5, 495][i], 348, 2.1, A, D));
    [['Amp EG', 260, 1], ['Roll', 296], ['Effect', 332, 1]].forEach(([s, y, on]) => { btn(573, y, 36, 23, { on: !!on }); t(s, 573, y + 18, z); }); K(644, 264, 'EG Time'); K(706, 264, 'Pitch / [Glide]'); K(644, 325, 'Level', 25); K(706, 325, 'Pan', 25); t('Drum Part', 575, 357, 2.3); btn(PARTS_ES, 389, 27, 44, { on: 0, h: 3, m: (i, on) => roll[i](i, on) }); '1,2,3,4,A – 5,B,A – 6,B,Accent'.split(',').forEach((s, i) => t(s, PARTS_ES[i], 416.5, 2.1));
  },
});

// ---------------------------------------------------------------- EMX-1 and ESX-1, 0.3044 mm per px
const XK = 0.3044, SIL = { d: 14.6, h: 14, c: '#c9cdd0', shape: 'cut', face: '#eceeef', ink: '#17181a' };
const LISTX = [137, 206, 276, 344, 413, 482];
const valve = (esx) => (p) => {
  const C = esx ? '#b3202d' : '#2c579f', ink = '#f3f3f0', P = esx ? plan(p, 21, 25, 1172, 836, { ink }) : plan(p, 19, 22, 1176, 841, { ink }), T = tools(p, P, XK, { ink, lit: '#ff3b2e', cap: '#dfe0dd' }), { X, Y, at, g, t, l, r, box, bar, tag, btn, light, kn, ln, wave } = T, z = 2.1, W = '#f0f0ec';
  brushed(p, C, 0.05); T.screws([[52, 62], [441, 92], [771, 92], [1160, 62], [52, 445], [606, 445], [1160, 445], [52, 828], [611, 838], [1160, 828]]);
  const path = (pts, c = ink, lw = 0.5, f) => { g.beginPath(); pts.forEach((q, i) => { const m = []; for (let j = 0; j < q.length; j += 2) m.push(...at(q[j], q[j + 1])); g[i ? (q.length > 2 ? (q.length > 4 ? 'bezierCurveTo' : 'quadraticCurveTo') : 'lineTo') : 'moveTo'](...m); }); if (f) { g.fillStyle = f; g.fill(); } if (lw) { g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } };
  path([[47, 384], [47, 90], [418, 90], [470, 92, 478, 243, 607, 243], [736, 243, 744, 92, 800, 90], [1167, 90], [1167, 577]]);
  // rear sockets
  for (const [s, x] of [['PHONES', 96], ['L/MONO', 148], ['R', 208], ['INDIV.OUT 3/4', 292], ['AUDIO IN', 375], ['MIC – LINE', 425], ['MIDI IN', 823], ['OUT', 890], ['THRU', 956], ['STANDBY / ON', 1030], ['AC 9V', 1092]]) t(s, x, 46, 1.9);
  // valves behind glass
  { const [a, b] = at(606, 143), rx = 114 * XK, ry = 83 * XK, el = (k) => { g.beginPath(); g.ellipse(a, b, rx * k, ry * k, 0, 0, 7); }; el(1.05); g.fillStyle = '#c9cdd0'; g.fill(); el(1); g.fillStyle = '#0a0807'; g.fill(); g.save(); el(0.985); g.clip(); const gr = g.createRadialGradient(a, b + ry * 0.5, 2, a, b + ry * 0.4, rx); gr.addColorStop(0, '#a04a10'); gr.addColorStop(0.5, '#3a1706'); gr.addColorStop(1, '#0a0605'); g.fillStyle = gr; g.fillRect(a - rx, b - ry, rx * 2, ry * 2); g.restore();
    for (const x of [555, 660]) { const [u, v] = at(x, 143), w = 20, h = 42; p.path(g, u - w / 2, v - h / 2, w, h, 8); g.fillStyle = 'rgba(190,200,205,.2)'; g.fill(); g.strokeStyle = 'rgba(230,235,240,.55)'; g.lineWidth = 0.5; g.stroke(); g.fillStyle = '#7d8286'; g.fillRect(u - 6.5, v - 12, 13, 22); g.fillStyle = '#4c5054'; for (const q of [-4, 0, 4]) g.fillRect(u + q - 0.6, v - 12, 1.2, 22); g.fillStyle = '#1d1a18'; g.fillRect(u - 7.6, v + 11, 15.2, 2.2); g.fillRect(u - 7.6, v - 14, 15.2, 2); p.solid.add(discGeo(1.6, 0.4), p.at(u, v - h / 2 - 0.4), rgb('#8d9296')); for (const [dx, dy, q] of [[0, 15, 9], [0, -14, 6], [-3, 0, 5], [3, 0, 5]]) p.lamps.add(quadGeo(q * 1.6), p.at(u + dx, v + dy).multiply(p.lift(0.5)), rgb('#ff7a1c', 1.3), 1, lfo(64, x / 200)(0, 1), q * 1.6); }
    p.lamps.add(quadGeo(rx * 0.95), p.at(a, b + ry * 0.35).multiply(p.lift(0.3)), rgb('#ff6a10', 0.5), 1, steady(0, 1), rx * 0.95); p.metal.add(ringOval(rx * 1.05, ry * 1.05, 1.6), p.at(a, b), rgb('#d5d8da')); t('VALVE FORCE', 606, 46, 3.4, { w: 800, st: 'expanded' }); }
  korg(p, X(122), Y(121), 7.4, ink); { const [a, b] = at(181, 108), [c, d] = at(357, 133); boxed(p, a, b, c, d, ink, C, [at(257, 0)[0] - a, at(289, 0)[0] - a]); } t(esx ? 'SX' : 'MX', 386, 121, 9, { w: 900, st: 'normal', it: 'italic' });
  const K = (x, y, s, dy = -36, tg) => { kn(x, y, SIL, 1); (tg ? tag(s, x, y + dy, z, W, '#17181a') : t(s, x, y + dy, z)); };
  K(115, 188, 'MASTER VOLUME', -35); K(209, 188, 'TUBE GAIN', -35); K(339, 188, 'AUDIO IN LEVEL', -35); { const [a, b] = at(209, 188); for (let i = 0; i < 9; i++) { const q = ((12 + i * 15) * Math.PI) / 180; g.beginPath(); g.arc(a, b, 11.4, q - Math.PI / 2, q - Math.PI / 2 + 0.2); g.strokeStyle = i > 6 ? '#ff8a2a' : ink; g.lineWidth = 0.5 + i * 0.22; g.stroke(); } }
  // display
  path([[88, 234], [472, 234], [500, 264, 562, 270], [562, 384], [88, 384]], '#00000055', 0.4, '#e9e6d8'); const DI = { c: '#1a1b1d' }; l(`${esx ? 'ESX-1' : 'EMX-1'}`, 98, 247, 3.6, { ...DI, w: 850 }); l(esx ? 'Music Production Sampler' : 'Music Production Station', 152, 248, 2.3, DI);
  p.scr(X(127), Y(268), X(293), Y(343), { t: [esx ? 'ELECTRIBE SX' : 'ELECTRIBE MX', 'A.01  120.0'], c: '#3a1a04', bg: '#ffa526', size: 6.4, back: 0.75 }); '1 2 3 4 5 6A 6B 7A 7B'.split(' ').forEach((s, i) => t(s, 136 + i * 18.5, 361, 2, DI)); t('DRUM PART', 210, 373, 1.9, DI);
  [['AUDIO IN THRU', 253, 1], ['TEMPO LOCK', 286], ['AUTO BPM SCAN', 319], ['WRITE', 361]].forEach(([s, y, on], i) => { t(s, 381, y - 14.5, 1.75, DI); btn(381, y, 58, 20, { on: !!on, lc: '#ff8a2a' }); }); light(430, 287, true, { m: beat(0, 4, 0.1), r: 1.3 }); t('BEAT', 430, 273, 1.8, DI);
  T.dial(485, 317, 38 * XK, [485, 296, 3], '#ecece8', 8);
  // edit lists
  btn(106, 406, 42, 25, { icon: ICON.up(1.7) }); btn(106, 447, 42, 25, { icon: ICON.down(1.7) });
  (esx ? ['PATTERN,TEMPO,SWING,ROLL TYPE,LENGTH,BEAT,ARPEGGIO SCALE', 'SAMPLE,SLICE NO.,OUTPUT BUS,SWING SW,ACCENT SW', 'MOTION DEST.,MOTION VALUE,GATE TIME,NOTE NO.,STEP REC', 'SONG,TEMPO,POSITION,PATTERN,NOTE OFFSET,MUTE HOLD,NEXT SONG', 'SAMPLE,START,END,LOOP START,SAMPLE TUNE,STRETCH STEP,AUTO SAMPLING', 'METRONOME,AUDIO IN MODE,ARP CONTROL,CLOCK,MIDI CH,MEMORY,PROTECT'] : ['PATTERN,TEMPO,SWING,ROLL TYPE,LENGTH,BEAT,ARPEGGIO SCALE', 'WAVE,SYNTH TUNE,OUTPUT BUS,SWING SW,ACCENT SW', 'MOTION DEST.,MOTION VALUE,GATE TIME,NOTE NO.,STEP REC', 'SONG,TEMPO,POSITION,PATTERN,NOTE OFFSET,MUTE HOLD,NEXT SONG', 'METRONOME,ARP CONTROL,MASTER TUNE,PROTECT', 'CLOCK,MIDI CH,BEND RANGE']).forEach((c, i) => c.split(',').forEach((s, j) => l(s, LISTX[i], 395 + j * 10, 1.75)));
  const MX = [172, 240, 310, 379, 448, 517]; btn(MX, 481, 58, 20, { on: 0, lc: '#ff8a2a' }); (esx ? 'PATTERN,PART EDIT,STEP EDIT,SONG,SAMPLE,GLOBAL' : 'PATTERN,PART EDIT,STEP EDIT,SONG,GLOBAL,MIDI').split(',').forEach((s, i) => t(s, MX[i], 466, 1.9)); t('COMPARE', 106, 481, 1.9);
  // transport
  box(50, 499, 606, 577, { f: W, r: 1.2 }); const TB = { c: '#24262a', ink: '#f4f4f2', h: 3 }; btn(107, 541, 54, 56, { ...TB, icon: ICON.back(1.9) }); btn(179, 541, 54, 56, { ...TB, icon: ICON.rec(2.2) }); btn(251, 541, 54, 56, { ...TB, icon: ICON.stop(2) }); btn(345, 541, 95, 56, { ...TB, icon: ICON.pp(2.2), on: true, m: beat(0, 4, 0.5), lc: '#46e070' }); btn(455, 541, 55, 56, { ...TB, s: 'TAP', size: 3.6 }); btn([520, 573], 541, 33, 56, TB); for (const [s, x] of [['ERASE', 107], [esx ? 'SAMPLING' : 'REC', 179], ['STOP', 251], ['PLAY/PAUSE', 345], ['REST/TIE', 520], ['TRANSPOSE', 573]]) t(s, x, 505.5, 1.8, DI); t('PART|MUTE', 520, 541, 1.7, { c: '#fff' }); t('SOLO', 573, 541, 1.7, { c: '#fff' });
  // effect
  t('EFFECT', 697, 244, 3.4, { w: 750 }); kn(697, 317, { d: 22, h: 15, c: '#c9cdd0', shape: 'flute', ink: '#17181a' }, 0); t('TALKING MOD', 697, 268, 1.8);
  fan(T, 0, 0, [['PITCH SHIFTER', 716, 276, 'left'], ['COMPRESSOR', 729, 287, 'left'], ['DISTORTION', 737, 302, 'left'], ['DECIMATOR', 739, 318, 'left'], ['EQ', 737, 335, 'left'], ['LPF', 728, 349, 'left'], ['HPF', 716, 361, 'left'], ['REVERB', 697, 367], ['BPM SYNC DELAY', 680, 361, 'right'], ['SHORT DELAY', 664, 348, 'right'], ['MOD DELAY', 656, 335, 'right'], ['GRAIN SHIFTER', 652, 318, 'right'], ['CHO/FLG', 656, 302, 'right'], ['PHASER', 666, 287, 'right'], ['RING MOD', 678, 276, 'right']], 1.65);
  K(651, 419, 'FX EDIT 1', -37); K(745, 419, 'FX EDIT 2', -37); for (const [i, y] of [[0, 471], [1, 496], [2, 523]]) { box(624, y - 7, 648, y + 7, { s: ink, lw: 0.35 }); t(`FX ${i + 1}`, 636, y, 1.7); ln([[612, y], [624, y]], 0.35); ln([[648, y], [690, y], [690, 497]], 0.35); light(716, 458 + i * 19.5, i === 0); l(`FX ${i + 1}`, 724, 458 + i * 19.5, 1.8); } p.ring(X(690), Y(497), 1.5, ink, 0.35); [['EDIT SELECT', 742, 523], ['FX CHAIN', 651, 560], ['MOTION SEQ', 742, 560, 1]].forEach(([s, x, y, on]) => { btn(x, y, 56, 18, { on: !!on }); t(s, x, y - 15, 1.8); });
  // part section
  for (const [x, a, b] of [[607, 243, 577], [783, 96, 577], [967, 96, 288], [967, 366, 577]]) ln([[x, a], [x, b]], 0.5); t('PART COMMON', 875, 107, 3, { w: 750 }); t('MODULATION', 1060, 107, 3, { w: 750 }); K(829, 172, 'PITCH / [GLIDE]'); K(921, 172, 'PAN'); K(1013, 172, 'SPEED'); K(1107, 172, 'DEPTH'); K(829, 247, 'EG TIME'); K(921, 247, 'LEVEL');
  ['saw', 'sq', 'tri', 'rnd', 'hp'].forEach((s, i) => { light(1014, 212 + i * 19.8, i === 0, { m: i ? undefined : lfo(8) }); wave(s, 1032, 212 + i * 19.8, 0.9, 0.4); });
  box(930, 288, 1003, 366, { s: ink, lw: 0.4, r: 0.8 }); light(941, 301, true); l('SMOOTH', 950, 301, 1.7); light(941, 320, false); l('TRIG HOLD', 950, 320, 1.7); btn(966, 350, 52, 18, { on: true }); t('MOTION SEQ', 966, 336, 1.7); [['TYPE', 1038, 317], ['BPM SYNC', 1038, 350, 1], ['DEST', 1108, 350]].forEach(([s, x, y, on]) => { btn(x, y, 52, 18, { on: !!on }); t(s, x, y - 14, 1.8); });
  (esx ? ['PITCH', 'CUTOFF', 'AMP', 'PAN'] : ['PITCH', 'OSC EDIT 1', 'OSC EDIT 2', 'CUTOFF', 'AMP', 'PAN']).forEach((s, i) => { const y = (esx ? 252 : 212) + i * 19.8; light(1087, y, i === 0); l(s, 1096, y, 1.8); });
  const two = (x, y, s, on) => { btn(x, y, 56, 18, { on: !!on }); t(s, x, y - 14, 1.8); };
  if (esx) {
    K(829, 332, 'START POINT', -34); [0, 1].forEach((i) => { light(808, 392 + i * 19, !i); ln(i ? [[820, 397 + i * 19], [820, 386 + i * 19], [834, 397 + i * 19]] : [[820, 397], [820, 387], [834, 387], [834, 397]], 0.45); }); [0, 1, 2].forEach((i) => { light(897, 372 + i * 19.5, !i); l(`FX ${i + 1}`, 906, 372 + i * 19.5, 1.8); }); two(829, 437, 'AMP EG'); two(921, 437, 'FX SELECT'); two(829, 481, 'ROLL', 1); two(921, 481, 'FX SEND', 1); two(829, 523, 'REVERSE', 1); ln([[975, 373], [1160, 373]], 0.5); tag('FILTER', 1060, 383, 3, C, ink); K(1013, 431, 'CUTOFF', -34); K(1107, 431, 'RESONANCE', -34); K(1013, 508, 'EG INT', -36);
  } else {
    light(793, 271, true); ln([[803, 276], [803, 266], [814, 266], [814, 276]], 0.45); light(793, 291, false); ln([[803, 296], [803, 286], [814, 296]], 0.45); [0, 1, 2].forEach((i) => { light(868, 251 + i * 20, !i); l(`FX ${i + 1}`, 877, 251 + i * 20, 1.6); }); two(824, 317, 'AMP EG', 1); two(893, 317, 'FX SELECT'); two(824, 350, 'ROLL', 1); two(893, 350, 'FX SEND', 1);
    bar('SYNTH OSCILLATOR', 785, 964, 377.5, 13, W, '#17181a', 2.7); bar('SYNTH FILTER', 970, 1163, 377.5, 13, W, '#17181a', 2.7); kn(873, 440, { d: 21, h: 15, c: '#c9cdd0', shape: 'flute', ink: '#17181a' }, 0);
    fan(T, 0, 0, [['VPM', 875, 398], ['WS', 896, 401, 'left'], ['ADDITIVE', 907, 412, 'left'], ['COMB', 916, 428, 'left'], ['FORMANT', 918, 443, 'left'], ['NOISE', 914, 460, 'left'], ['PCM+COMB', 906, 475, 'left'], ['PCM+WS', 894, 486, 'left'], ['AUDIO IN+COMB', 874, 496], ['WAVEFORM', 857, 486, 'right'], ['DUAL OSC', 842, 474, 'right'], ['CHORD', 834, 460, 'right'], ['UNISON', 831, 443, 'right'], ['RING MOD', 834, 427, 'right'], ['OSC SYNC', 842, 412, 'right'], ['CROSS MOD', 857, 401, 'right']], 1.6);
    K(829, 546, 'OSC EDIT 1', -35, 1); K(921, 546, 'OSC EDIT 2', -35, 1); K(1013, 431, 'CUTOFF', -36, 1); K(1107, 431, 'RESONANCE', -36, 1); K(1013, 508, 'EG INT', -37, 1); K(1107, 508, 'DRIVE', -37, 1);
  }
  two(1012, 561, 'TYPE'); [['LPF', 1061, 550, 1], ['HPF', 1094, 550], ['BPF', 1061, 570], ['BPF+', 1094, 570]].forEach(([s, x, y, on]) => { light(x, y, on); l(s, x + 8, y, 1.7); });
  // arpeggiator
  ln([[47, 584], [1167, 584]], 0.5); ln([[279, 584], [279, 833]], 0.5); ln([[279, 681], [1167, 681]], 0.5); t('ARPEGGIATOR', 170, 595, 2.6, { w: 750 }); box(100, 614, 169, 811, { f: '#e9e6d8', r: 1.5 }); box(107, 621, 162, 804, { f: '#c8c9c5', s: '#8d8e8a', lw: 0.4, r: 0.8 }); R(638, 786, 13).forEach((y) => ln([[181, y], [258, y]], 0.35)); box(215, 625, 225, 801, { f: '#060607', r: 1 }); { const [a, b] = at(219, 712); p.shade(a, b, 11); p.solid.add(cham(60 * XK, 30 * XK, 8, 1.2), p.at(a, b), rgb('#c9cdd0')); p.solid.add(cham(60 * XK * 0.94, 0.9, 0.4, 0.1), p.at(a, b).multiply(p.lift(7.9)), rgb('#17181a')); }
  // parts
  const PX = R(321, 742, 9), pad = { h: 3.2, lc: '#ff8a2a' }, hit = [steady, beat(4, 8), beat(0, 8), beat(6, 16), beat(10, 16), beat(2, 4), beat(7, 16), beat(0, 4), beat(14, 16)]; t('DRUM PART', 560, 593, 2.7, { w: 750 }); btn(PX, 636, 40, 68, { ...pad, on: 0, m: (i, on) => hit[i](i, on) }); (esx ? '1/ST.,2/−,3/ST.,4/−,5,6A,6B,7A,7B' : '1,2,3,4,5,6A,6B,7A,7B').split(',').forEach((s, i) => t(s, PX[i], 675, 1.9)); btn(795, 657, 40, 24, { on: false }); t('ACCENT', 795, 675, 1.8);
  if (esx) { tag('[KEYBOARD PART]', 876, 593, 2.1, W, '#17181a'); t('STRETCH PART', 980, 593, 2.1); t('SLICE', 1059, 593, 2.1); btn([849, 901, 953, 1006, 1059], 636, 40, 68, { ...pad, m: (i, on) => beat(i * 6, 32)(i, on) }); ['1', '2', '1/ST.', '2/−', ''].forEach((s, i) => t(s, [849, 901, 953, 1006, 1059][i], 675, 1.9)); btn(1111, 656, 40, 24); t('AUDIO IN', 1111, 675, 1.8); }
  else { bar('SYNTH PART', 822, 1165, 593, 12, W, '#17181a', 2.5); btn([848, 901, 953, 1006, 1058], 636, 40, 68, { ...pad, m: (i, on) => beat(i * 6, 32)(i, on) }); '12345'.split('').forEach((s, i) => t(s, [848, 901, 953, 1006, 1058][i], 675, 1.9)); btn(1111, 657, 40, 24); t('ACCENT', 1111, 675, 1.8); }
  p.cap(X(321), Y(712), 12, 12, '', { round: 1, c: '#24262a', edge: '#0b0b0c', t: 2.6 }); t('SHIFT', 321, 690, 1.8); btn(389, 712, 55, 27); t('PATTERN SET', 389, 691, 1.8); btn(462, 712, 55, 27); tag('KEYBOARD', 462, 691, 1.8, '#17181a', ink); btn([539, 592], 712, 39, 26, { icon: [ICON.left(1.7), ICON.right(1.7)] }); R(640, 871, 8).forEach((x, i) => { light(x, 704, i === 0, { c: '#3dff6a', m: (_, on) => chase(8, { div: 16 })(i, on) }); light(x, 723, i === 0); t(String(i + 1), x, 690, 1.9); });
  for (const [a, b] of [[300, 501], [510, 712], [720, 922], [931, 1134]]) box(a, 738.5, b, 743.5, { f: W }); const SX = R(321, 1111, 16), prog = esx ? [0, 4, 7, 8, 12, 14] : [0, 2, 6, 8, 11, 14];
  SX.forEach((x, i) => btn(x, 775, 41, 50, { h: 3.4, m: (_, on) => chase(16, { prog })(i, on), on: prog.includes(i), lc: '#ff3b2e', icon: (c) => { c.fillStyle = '#26272a'; if (BLACK_KEYS.includes(i)) c.fillRect(-5.2, -6.4, 10.4, 12.8); c.fillStyle = BLACK_KEYS.includes(i) ? '#f2f2ef' : '#26272a'; c.font = 'italic 800 6.4px "Archivo Variable", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, -0.3, 0.4); } }));
  (esx ? 'LAST|STEP,MOVE|DATA,COPY|PART,COPY|SOUND,CLEAR|MOTION,CLEAR|PART,CLEAR|PATTERN,INSERT|PATTERN,DELETE|PATTERN,CLEAR|SONG,NORMA-|LIZE,TRUNCATE,TIME|SLICE,DELETE|SAMPLE,MIDI|UTILITY,CARD' : 'LAST|STEP,MOVE|DATA,SHIFT|NOTE,COPY|PART,COPY|SOUND,CLEAR|MOTION,CLEAR|PART,CLEAR|PATTERN,INSERT|PATTERN,DELETE|PATTERN,CLEAR|SONG,,,,MIDI|UTILITY,CARD').split(',').forEach((s, i) => s && t(s, SX[i], 815, 1.75));
  for (const [s, a, b] of esx ? [['PATTERN', 0, 6], ['SONG', 7, 9], ['SAMPLE', 10, 13], ['GLOBAL', 14, 15]] : [['PATTERN', 0, 7], ['SONG', 8, 10], ['GLOBAL / MIDI', 14, 15]]) { const A = SX[a] - 20, B = SX[b] + 20, m = (A + B) / 2, h = s.length * 3.2; t(s, m, 831, 1.9); ln([[A, 826], [A, 831], [m - h, 831]], 0.35); ln([[m + h, 831], [B, 831], [B, 826]], 0.35); } t('SmartMedia', 1016, 849, 2.2, { w: 800 });
};
const ringOval = (rx, ry, h) => { const a = hoop(1, 0.95, 1), pos = Float32Array.from(a.pos); for (let i = 0; i < pos.length; i += 3) { pos[i] *= rx; pos[i + 1] *= ry; pos[i + 2] *= h; } return { pos, nor: a.nor }; };
const XBACK = [['big', 6.5, 'PHONES'], ['big', 11, 'L/MONO'], ['big', 16, 'R'], ['big', 21, '3'], ['big', 25.5, '4'], ['big', 30.3, 'AUDIO IN'], ['sw', 34.8, 'MIC/LINE'], ['din', 68.4, 'MIDI IN'], ['din', 74, 'OUT'], ['din', 79.7, 'THRU'], ['sw', 86, 'STANDBY/ON'], ['dc', 91, 'AC 9V']];
ELECTRIBES['korg-electribe-emx-1'] = { size: [358, 256, 36, 48], tall: 62, verified: true, opt: { body: '#2c579f', round: 5, base: ['#17181a', 7], ppm: 7, rear: sockets(XBACK, { v: 52, lv: 20, size: 2 }) }, draw: valve(0) };
ELECTRIBES['korg-electribe-esx-1'] = { size: [358, 256, 36, 48], tall: 62, verified: false, opt: { body: '#b3202d', round: 5, base: ['#17181a', 7], ppm: 7, rear: sockets(XBACK, { v: 52, lv: 20, size: 2 }) }, draw: valve(1) };

// ---------------------------------------------------------------- electribe and electribe sampler (2014), 0.3323 mm per px
const second = (smp) => ({ body, edge, ink = '#f2f4f6', knob = '#8f9294' }) => (p) => {
  const P = plan(p, 88.5, 69, 1020.5, 568, { bg: body, ink }), T = tools(p, P, 0.3323, { ink, st: 'semi-condensed', w: 560, lit: '#ff3a33', cap: '#232529' }), { X, Y, at, g, t, box, btn } = T, B = { ink: '#e8eaec', size: 2.5, edge: '#08090a' };
  box(101, 83, 1097, 622, { s: edge, lw: 1, r: 6 }); box(102.5, 84.5, 1095.5, 620.5, { s: 'rgba(255,255,255,.16)', lw: 0.4, r: 5.6 });
  const kn = (x, y, d, c = knob) => { const [a, b] = at(x, y); p.dot(X(x), Y(y), d / 2 + 1.1, '#101113'); p.k(X(x), Y(y), { shape: 'tap', d, h: d > 14 ? 13 : 12, c, ticks: 0, ink: d > 14 || c === body ? '#2a2c2e' : '#3a3c3e', line: d > 14 ? 0 : undefined }); if (d > 14) p.metal.add(hoop(d / 2 + 0.5, d / 2 - 0.1, 0.8), p.at(a, b), rgb('#c9ccd0')); };
  // power, levels, names
  { const [a, b] = at(170, 102.5); g.strokeStyle = ink; g.lineWidth = 0.35; g.beginPath(); g.arc(a, b, 1.3, -0.9, Math.PI + 0.9); g.moveTo(a, b - 1.7); g.lineTo(a, b - 0.2); g.stroke(); } p.dot(X(170), Y(139), 6, '#b9bdc2').cap(X(170), Y(139), 10, 10, '', { round: 1, c: '#1b1c1e', edge: '#060607', t: 1.6 }); t('Volume', 238.5, 102.5, 3); t('Input Level', 309, 102.5, 3); kn(238.5, 136.5, 12.3, body); kn(309, 136.5, 12.3, body);
  t(smp ? 'electribe sampler' : 'electribe', smp ? 841 : 875, 111, smp ? 7.4 : 7.8, { w: 700, st: 'normal' }); t('MUSIC PRODUCTION STATION', smp ? 792 : 888, 128, 2.5, { w: 520 }); korg(p, X(1017), Y(116.5), 10.2, ink);
  for (const [s, x] of [[smp ? 'Sample' : 'Oscillator', 535.5], ['Filter', 658.5], ['Modulation', 782.6], ['Amp/EG', 906], ['Insert Fx', 1031]]) t(s, x, 158.5, 5.6, { w: 480 });
  // display
  box(136, 179, 343, 298, { f: edge, r: 1.6 }); box(140, 183, 339, 294, { f: 'rgba(0,0,0,.25)', r: 1 }); { const a = [X(150.6), Y(190.5), X(329.5), Y(285)], c = '#1c2450', bg = '#a9c4ec'; p.scr(...a, { t: ['120.0', '', '', ''], c, bg, size: 4.8, back: 0.5, frame: '#0d0f14' });
    const over = () => { for (const q of [p.g, p.e]) { q.fillStyle = q === p.e ? '#0a0f2a' : '#27305c'; const [x0, y0] = at(157, 213), [x1, y1] = at(323, 259); q.fillRect(x0, y0, x1 - x0, y1 - y0); const tx = (s, x, y, z, o) => p.txt(s, X(x), Y(y), z, { a: 'left', w: 620, st: 'normal', ...o }, q); tx('001', 169, 223, 4.4, { c: bg }); tx(smp ? 'Advi$ory 1' : 'Magician 1', 163, 246, 5.8, { c: bg }); tx(smp ? 'Part:01  OSC: Trap' : 'Part:01  OSC: Synthclave', 156, 272, 3.5, { c }); q.strokeStyle = c; q.lineWidth = 0.4; const [bx, by] = at(309, 197); q.strokeRect(bx, by, 4, 3); } }; over(); p.screens.push(over); }
  // transport
  const TR = { ...B, h: 2.2 }; btn(163, 350, 45, 45, { ...TR, icon: ICON.rec(2) }); btn(214, 350, 45, 45, { ...TR, icon: ICON.stop(1.9) }); btn(266, 350, 45, 45, { ...TR, c: '#2f55ff', on: true, m: beat(0, 4, 0.55), lc: '#3f6bff', icon: ICON.pp(2) }); { const f = p.at(...at(266, 350)).multiply(p.lift(2.5)); p.solid.add(cham(0.9, 4, 0.2, 0.05), f.clone().multiply(shift(1.6)), rgb('#fff')); p.solid.add(cham(0.9, 4, 0.2, 0.05), f.clone().multiply(shift(3.4)), rgb('#fff')); } btn(317, 350, 45, 45, { ...TR, c: '#3a2426', s: 'Tap', size: 4.6 });
  const small = (list, y) => list.forEach(([s, x, on, c]) => { btn(x, y, 45, 20, { ...B, s, c: on ? '#d8423c' : '#232529', size: s.length > 9 ? 2.2 : 2.5 }); if (on) { const [a, b] = at(x, y); p.lamps.add(quadGeo(12), p.at(a, b).multiply(p.lift(2.7)), rgb('#ff3a33', 0.55), 1, steady(0, 1), 12); } });
  small([['Gate Arp', 163], ['Touch Scale', 214, 1], ['Master Fx', 266], ['MFX Hold', 317, 1]], 398); small([['<', 405], ['>', 456.5]], 274.5); small([['Menu/Enter', 405], ['Exit', 456.5]], 311); small([['Shift', 405], ['Write', 456.5]], 347.5);
  // sound
  kn(431, 207, 17, body); for (const x of [535.5, 663, 789.6, 1035]) kn(x, 207, 17); for (const [x, s] of [[871, 'Level'], [954, 'Pan']]) { kn(x, 206, 12.3); t(s, x, 241, 2.9); } for (const [x, s] of [[535.5, 'Pitch/Glide'], [621, 'Resonance'], [707, 'EG Int'], [789, 'Depth'], [871, 'Attack'], [954, 'Decay/Release'], [1035, 'Edit']]) { kn(x, 279, 12.3); t(s, x, 313, 2.9); } kn(535.5, 346, 12.3); t('Edit', 535.5, 376.5, 2.9); kn(789, 346, 12.3); t('Speed', 789, 376.5, 2.9);
  small([['LPF', 611, !smp], ['HPF', 664, smp], ['BPF', 715.5], ['MFX Send', 868, 1], ['Amp EG', 950, smp], ['IFX On', 1031]], 347); small([['< Part', 405], ['Part >', 456.5], ['Part Mute', 508, 1], ['Part Erase', 560], ['Trigger', 611], ['Sequencer', 664], ['Keyboard', 715.5], ['Chord', 768], ['Step Jump', 819], ['Pattern Set', 868]], 396.5);
  [950, 983, 1016, 1049].forEach((x, i) => btn(x, 388.6, 21, 36, { ...B, s: String(i + 1), size: 3, m: (_, on) => chase(4, { div: 16 })(i, on), on: i === 0, lc: i ? '#4a7dff' : '#d86aff' }));
  // touch pad and trigger pads
  box(134, 431, 347, 596, { f: 'rgba(255,255,255,.14)', r: 2 }); box(141, 437, 340, 590, { f: '#08090a', s: '#000', lw: 0.6, r: 1.2 });
  R(0, 15, 16).forEach((i) => { const x = [417, 504, 589, 675.5, 771, 857.5, 942.6, 1029][i % 8], y = i < 8 ? 469 : 555.5, [a, b] = at(x, y), c = i ? '#ff3b36' : '#b04aff'; btn(x, y, 71, 71, { h: 3, c: '#2a2c31', edge: '#060607' }); const put = (q, f) => p.lamps.add(quadGeo(q), p.at(a, b).multiply(p.lift(3.15)), rgb(c), 1, f, q); put(7, steady(0, 1)); put(3.4, steady(0, 1)); put(20, chase(16)(i, i ? 0 : 1)); });
};
const EBACK = [['dc', 5.6, 'DC 9V'], ['j', 9.5, 'PHONES'], ['j', 13.1, 'MIDI IN'], ['j', 16.7, 'OUT'], ['j', 20.3, 'SYNC IN'], ['j', 23.8, 'OUT'], ['j', 27.4, 'AUDIO IN'], ['big', 33.3, 'L'], ['big', 38.6, 'R']]; // USB and the card slot are on the left side
const E2 = { size: [339, 189, 26, 33], tall: 45, verified: true, opt: { round: 8, ppm: 7.5, metal: 0.25, rear: (q) => { sockets(EBACK, { v: 58, lv: 20, size: 1.9 })(q); korg(q, 12, 52, 8, '#e8e8e5'); q.txt('electribe', 32, 50, 8.5, { w: 600, c: '#e8e8e5' }); } } };
ELECTRIBES['korg-electribe-2'] = { ...E2, make: second(0), colors: { Blue: { body: '#4a78bb', sw: ['#4a78bb', '#8f9294'], a: { body: '#4a78bb', edge: '#3d66a3' } }, Grey: { body: '#5c6064', sw: ['#5c6064', '#8f9294'], a: { body: '#5c6064', edge: '#484c50' } } } };
ELECTRIBES['korg-electribe-sampler'] = { ...E2, make: second(1), colors: { Red: { body: '#9c4856', sw: ['#9c4856', '#8f9294'], a: { body: '#9c4856', edge: '#843a47' } }, Black: { body: '#26282b', sw: ['#26282b', '#8f9294'], a: { body: '#26282b', edge: '#17181a' } } } };
for (const d of Object.values(ELECTRIBES)) if (d.colors) { const c = Object.values(d.colors)[0]; d.draw = d.make(c.a); d.opt = { ...d.opt, ...c.opt, body: c.body }; }
