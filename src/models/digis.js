// Elektron's Digi family: Digitakt, Digitakt II, Digitone, Digitone II and Syntakt, drawn from straight-on product photos (Thomann, Sound on Sound).
// They share one case. x and y are positions in the photo of the top; the first two and the Syntakt use the frame of the Syntakt photo, the II models that of the Digitakt II.
import { R, chase, meter, steady, rgb, discGeo } from './kit.js';
import { plan } from './replicas.js';
import { rubber, sockets, up } from './grooves.js';

const INK = '#eceef1', SUB = '#aeb2b9', DIM = '#8d9097', BG = '#1a1b1e', FONT = '"Archivo Variable", sans-serif';
const FRAME = { one: [78, 25, 1052, 861], two: [76, 22, 1060, 866] };
const PHONES = 'M-1.5 .9V0A1.5 1.5 0 0 1 1.5 0V.9M-1.5 .5H-1V1.5H-1.5ZM1.5 .5H1V1.5H1.5Z';

/** the sign, and the slanted name next to it, `word` mm wide */
const elektron = (g, a, b, h, c, word) => {
  const k = h / 47; g.save(); g.translate(a, b); g.scale(k, k); g.strokeStyle = g.fillStyle = c; g.lineWidth = 5; g.lineJoin = 'miter'; g.stroke(new Path2D('M11 3H60L53 44H4Z')); g.fill(new Path2D('M62 3L30 31H57Z'));
  if (word) { g.font = `italic 900 expanded 46px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const w = g.measureText('elektron').width; g.translate(72, 45); g.scale(word / k / w, 1); g.transform(1, 0, -0.16, 1, 0, 0); g.fillText('elektron', 0, 0); } g.restore();
};

// ---------------------------------------------------------------- what is printed on the keys
const GEAR = `M0-1.1A1.1 1.1 0 1 1-.01-1.1ZM0-2A2 2 0 1 1-.01-2Z${R(0, 315, 8).map((a) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return `M${(c * 2).toFixed(2)} ${(s * 2).toFixed(2)}L${(c * 2.6).toFixed(2)} ${(s * 2.6).toFixed(2)}`; }).join('')}`;
const I = {
  dots: 'M-2.7-.6H-1.5V.6H-2.7ZM-.6-.6H.6V.6H-.6ZM1.5-.6H2.7V.6H1.5Z', bars: 'M-2.6-.6V.6M-1.55-1.7V1.7M-.5-2.4V2.4M.55-1.5V1.5M1.6-2V2M2.6-.7V.7', tap: 'M-.4-2.1H.9L2.5 2.1H-2.5L-.9-1.4M-.2.9L2.3-1.5',
  list: 'M-2.4-1.9H-.9M-2.4-.3H-.9M-2.4 1.3H-.9M.8 1.9V-2.3H2.6V-1.1H.8M.8 1.9A.9.7 0 1 1 .7 1.4', rec: 'M0-2.5A2.5 2.5 0 1 1-.01-2.5Z', play: 'M-1.9-2.4L2.4 0L-1.9 2.4Z', stop: 'M-2-2H2V2H-2Z',
  up: 'M-1.9 2.2L0-2.3L1.9 2.2', down: 'M-1.9-2.2L0 2.3L1.9-2.2', left: 'M2.1-2L-2.2 0L2.1 2', right: 'M-2.1-2L2.2 0L-2.1 2', plus: 'M-1.4 0H1.4M0-1.4V1.4', minus: 'M-1.4 0H1.4',
  lips: 'M-2.8 0Q-1.3-2-.1-1.2H.1Q1.3-2 2.8 0Q0 3-2.8 0ZM-1.9 0Q0-.7 1.9 0Q0 .8-1.9 0Z', unison: 'M0 2.5A.8.8 0 1 1 .01 2.5M0 .9V-.9M-1.9-.3C-1.9.7 0 .2 0 .9M1.9-.3C1.9.7 0 .2 0 .9M0-.9A.75.75 0 1 1 .01-.9M-1.9-.3A.65.65 0 1 1-1.89-.3M1.9-.3A.65.65 0 1 1 1.91-.3',
  notes: 'M-1.1 1.7V-1.9L2.1-2.5V1.1M-1.1-.8L2.1-1.4M-1.1 1.7A.85.6 0 1 1-1.12 1.5M2.1 1.1A.85.6 0 1 1 2.08.9', chord: 'M.6 1.6V-2.6M.6-.5A.8.55 0 1 1 .58-.7M.6.7A.8.55 0 1 1 .58.5M.6 1.9A.8.55 0 1 1 .58 1.7',
};

/** the case with all that the family has in common; gives back what is needed to draw the keys */
const deck = (p, { gen, acc, func, knob = '#2c3037', name, tag, main, browse, cols, dial, pane = [238, 130, 602, 382] }) => {
  const one = gen === 'one', { X, Y, at, g } = plan(p, ...FRAME[gen], { bg: BG, ink: INK }), kit = rubber(p), { pr, key, frame, glow, path, screw } = kit;
  const t = (s, x, y, size = 2.75, c = INK, o) => pr(g, s, ...at(x, y), size, { c, ...o }), width = (s) => { g.font = `560 27.5px ${FONT}`; return g.measureText(s).width / 10; };
  /** two words in two colours, such as Fill/Setup */
  const duo = (a, b, x, y, c = INK) => { const [m, n] = at(x, y), w = width(a), l = m - (w + width(b)) / 2, o = { a: 'left', w: 560 }; pr(g, a, l, n, 2.75, { c, ...o }); pr(g, b, l + w, n, 2.75, { c: acc, ...o }); };
  /** dotted corner at the end of a row; k says which way it turns */
  const corner = (x, y, k) => { for (let i = 0; i < 6; i++) p.dot(X(x - 10 + i * 4), Y(y), 0.15, INK); for (let i = 0; i < 2; i++) p.dot(X(x + k * 11), Y(y - 4 + i * 4), 0.15, INK); };
  // sockets named along the back
  if (one) { [['Left', 208], ['Right', 282], ['Input L', 355], ['Input R', 429], ['MIDI In', 518], ['MIDI Out|Sync A', 616], ['MIDI Thru|Sync B', 714], ['USB', 822], ['DC In', 915], ['Power', 1023]].forEach(([s, x]) => s.split('|').forEach((q, i) => t(q, x, 41 + i * 16.5, 2.55, SUB))); }
  else { for (const [s, x] of [['Out', 250], ['In', 396]]) { t(s, x, 37, 2.55, SUB); for (const k of [-1, 1]) { t(k < 0 ? 'L' : 'R', x + k * 37, 37, 2.55, SUB); for (let i = 0; i < 4; i++) p.dot(X(x + k * (18 + i * 3.6)), Y(38), 0.16, SUB); } } [['MIDI In', 521], ['MIDI Out', 619], ['MIDI Thru', 717], ['USB', 825], ['DC In', 918], ['Power', 1025]].forEach(([s, x]) => t(s, x, 37, 2.55, SUB)); }
  path(g, ...at(one ? 152 : 156, one ? 41 : 38), PHONES, SUB, 0.3);
  for (const [x, y] of [[127, 44], [571, 43], [1083, 45], [123, 865], [gen === 'two' && name === 'Digitone' ? 651 : 571, 865], [1086, 865]]) screw(...at(x, y), '#26272b', '#050506');
  if (main === 'Master Volume') elektron(g, ...at(767, 82), 7.1, '#f4f5f6', 53); else elektron(g, ...at(1017, 74), 9.6, '#e4e8ef');
  // knobs
  const kx = one ? 161 : 163, ky = [179, 302], K = { d: 14, h: 16, c: knob, ticks: 0, shape: 'tap', line: 0, turn: 0 }; for (const y of ky) for (const x of [kx, ...cols]) p.k(X(x), Y(y), K);
  p.solid.add(discGeo(0.8, 0.12), up(p, at(kx, 0)[0] + dial[0], at(0, ky[0])[1] + dial[1], 16), rgb('#f6f7f8')); [...'ABCDEFGH'].forEach((s, i) => t(s, cols[i % 4], i < 4 ? 229 : 352)); t(main, kx, 230); t('Level/Data', kx, 353); t(browse, kx, 370, 2.75, one ? acc : SUB, { w: 560 });
  // display behind a glossy pane
  { const [a, b] = at(pane[0], pane[1]), [c, d] = at(pane[2], pane[3]), [e, f] = at(pane[0] + 30, pane[3] - 28); p.path(g, a, b, c - a, d - b, 0.5); g.fillStyle = '#040405'; g.fill(); g.strokeStyle = '#2b2d31'; g.lineWidth = 0.25; g.stroke(); pr(g, name, e, f, one ? 6.3 : 5.3, { a: 'left', w: 760, c: '#f0f1f3' }); if (tag) pr(g, tag, ...at(pane[0] + 30, pane[1] + 17), 2.75, { a: 'left', w: 600, c: '#f0f1f3' });
    if (!one) { g.font = `760 53px ${FONT}`; const w = g.measureText(name).width / 10; g.fillStyle = '#f0f1f3'; for (const x of [1.1, 2.5]) g.fillRect(e + w + x, f - 2, 0.4, 3.8); } }
  // keys; the bright ones are lit
  const word = (s, c, size = 2.7) => (q, a, b) => pr(q, s, a, b + 0.12, size, { c: c === true ? INK : c || DIM, w: c ? 800 : 560 }), icon = (d, c, fill) => (q, a, b) => path(q, a, b, d, c === true ? INK : c || (one ? '#c9ccd1' : DIM), 0.42, fill);
  const B = (x, y, w, h, draw, on, lab, ly, lc = acc, c) => { key(...at(x, y), w, h, { c, draw, on: on ? 0.95 : 0.22, r: 1.9 }); if (on) frame(...at(x, y), w - 0.1, h - 0.1, -1.1, '#aeb6ff', steady(0, 0.25), 0.15); if (lab) t(lab, x, ly, 2.75, lc, { w: 560 }); };
  const S = (x, y, draw, on, lab, ly = y + 38.5, lc, c) => B(x, y, 10.8, 10.8, draw, on, lab, ly, lc, c), L = (x, y, draw, on, lab, ly = y + 37, lc, c) => B(x, y, 16.8, 10.2, draw, on, lab, ly, lc, c);
  /** step i: w x h, lit in colour c; `pale` for the white keys */
  const trig = (i, x, y, w, h, prog, { c = '#dfe8ff', num = '#f2f3f6', pale } = {}) => {
    const [a, b] = at(x, y), q = prog.includes(i); key(a, b, w, h, { c: pale ? '#d3d2cf' : undefined, r: 2.2, t: 2.8, on: pale ? 0.3 : 0.95, draw: (o) => { pr(o, String(i + 1), a, b - 0.5, w < 12 && i > 8 ? 4.7 : 5.6, { w: one ? 460 : 640, c: num }); o.fillStyle = num; o.fillRect(a - 2.3, b + 2.6, 4.6, 0.75); } });
    const k = chase(16, { prog })(i, q ? 0.95 : 0); frame(a, b, w - (w < 12 ? 2.3 : 3.6), h - 3.6, 2.8, c, k); glow(a, b, Math.min(w, h) - 2, 2.95, c, k, 0.1);
  };
  L(one ? 173 : 171, one ? 467 : 462, (q, a, b) => pr(q, 'FUNC', a, b + 0.12, 2.7, { c: func[1], w: 560 }), 0, '', 0, acc, func[0]);
  return { ...kit, p, X, Y, at, g, t, duo, corner, word, icon, B, S, L, trig };
};

// ---------------------------------------------------------------- displays, 56 x 29 mm
const screen = (k, x, y, c, title, f) => k.live(...k.at(x, y), 56, 29, (q, bpm) => {
  const box = (a, b, w, h, fill) => { q[fill ? 'fillStyle' : 'strokeStyle'] = c; q.lineWidth = 0.4; q[fill ? 'fillRect' : 'strokeRect'](a, b, w, h); }, T = (s, a, b, z, o = c, al = 'center') => { q.font = `700 ${z}px ${FONT}`; q.textAlign = al; q.textBaseline = 'middle'; q.fillStyle = o; q.fillText(s, a, b); };
  const draw = (d, a, b, w = 0.45, dash) => { q.save(); q.translate(a, b); q.strokeStyle = c; q.lineWidth = w; q.lineJoin = 'round'; if (dash) q.setLineDash(dash); q.stroke(new Path2D(d)); q.restore(); }, dial = (a, b, turn, r = 3.4, dash) => { q.strokeStyle = c; q.lineWidth = 0.4; if (dash) q.setLineDash(dash); q.beginPath(); q.arc(a, b, r, 0, 7); q.stroke(); q.setLineDash([]); q.beginPath(); q.moveTo(a, b); q.lineTo(a + Math.sin(turn) * r * 0.88, b - Math.cos(turn) * r * 0.88); q.stroke(); };
  box(0.6, 0.8, 6.2, 4.2, 1); T('A01', 3.7, 3.05, 2.7, '#000'); T(title, 8.2, 3.05, 4.1, c, 'left'); box(36.5, 0.8, 19, 4.2, 1); T(`BPM ${bpm}`, 46, 3.05, 2.9, '#000');
  f({ q, box, T, draw, dial, /** the track in a box, and its level below */ track: (s, n, solid) => { box(0.8, 6.6, 5.8, 9.8, solid); T(s, 3.7, 8.5, 2, solid ? '#000' : c); T(n, 3.7, 13, 4.6, solid ? '#000' : c); level(3.7); }, level: (a) => level(a) });
  function level(a) { box(a - 1.7, 17.6, 3.4, 7.2); box(a - 0.8, 19.4, 1.6, 4.6, 1); T('LEV', a, 26.9, 2.3); }
});
const C = [3.7, 14.9, 26, 37.2, 48.4], WAVE = 'M-3.2 0C-2.4-4-.9-4 0 0S2.4 4 3.2 0', DECAY = 'M-3-3.2V3H3M-3-3C-2.2 1.6-.4 2.4 3 2.7';

// ---------------------------------------------------------------- Digitakt and Syntakt: the same keys
const drums = (p, o) => {
  const k = deck(p, { gen: 'one', cols: [677, 800, 923, 1045], ...o }), { S, L, word, icon, t, duo, corner, trig, X, Y } = k, W = SUB;
  L(173, 547, word('TRK', '#c9ccd1'), 0, o.keys); p.led([X(174)], Y(604), o.keyLed, !!o.keyOn, 1.1); L(173, 692, word('PTN', '#c9ccd1'), 0, 'Metronome', 728); L(173, 804, word('BANK', '#c9ccd1'), 0, 'Mute Mode', 838);
  S(297, 467, icon(I.dots, 0, 1), 0, o.row[0], 504); S(375, 467, icon(GEAR), 0, 'Save Proj', 504); S(454, 467, o.third(k), 0, o.row[1], 504); S(533, 467, icon(I.tap, o.tap), 0, 'Tap Tempo', 504);
  L(311, 547, icon(I.rec), 0, 'Copy', 583); L(414, 547, icon(I.play, o.lit === 'play' ? '#7df06a' : 0), o.lit === 'play', 'Clear', 583); L(518, 547, icon(I.stop, o.lit === 'stop'), o.lit === 'stop', 'Paste', 583);
  o.pages.forEach(([s, l], i) => S([676, 769, 862, 955, 1048][i], 415, word(s, i === o.page[0] ? o.page[1] : '#c9ccd1'), i === o.page[0], l, 453));
  S(676, 507, word('YES', '#c9ccd1'), 0, 'Save Ptn', 544); S(676, 586, word('NO', '#c9ccd1'), 0, 'Reload Ptn', 623); S(833, 507, icon(I.up), 0, 'Rtrg/Oct+', 544, W); S(833, 586, icon(I.down), 0, 'Rtrg/Oct-', 623, W); S(754, 586, icon(I.left), 0, 'µTime-', 623, W); S(911, 586, icon(I.right), 0, 'µTime+', 623, W);
  L(1034, 586, word('PAGE', '#c9ccd1'), 0); duo('Fill/', 'Scale', 1033, 623, W); [989, 1018, 1047, 1077].forEach((x, i) => { t(`${i + 1}:4`, x, 507, 2.5); p.led([X(x)], Y(525), o.pageLed, i < o.pageOn, 1.3); });
  const on = [0, 4, 8, 12]; for (let i = 0; i < 16; i++) { const red = o.red.includes(i); trig(i, [311, 415, 518, 621, 725, 829, 931, 1034][i % 8], i < 8 ? 690 : 801, 17, 17, on, { c: red ? '#ff5a4c' : '#e6eaf2', num: red ? '#ff6a58' : i > 12 && o.bright ? '#ffffff' : '#c6cad0' }); }
  o.under(k, t, duo, corner); return k;
};
const digitakt = (p) => {
  const k = drums(p, {
    name: 'Digitakt', tag: '8 Voice Digital Drum Computer & Sampler', acc: '#f0b32c', func: ['#e59a4a', '#fff0dc'], knob: '#4a4b4e', main: 'Master Volume', browse: 'Sound Browser', dial: [-0.9, -4.4], keys: 'Chromatic', keyLed: '#ffb43a', row: ['Imp/Exp', 'Direct'], third: (q) => q.icon(I.bars), lit: 'play', pages: [['TRIG', 'Quantize'], ['SRC', 'Assign'], ['FLTR', 'Delay'], ['AMP', 'Reverb'], ['LFO', 'Master']], page: [2, '#ff6a5a'], pageLed: '#ffc23a', pageOn: 1, red: [0],
    under: ({ at, path, g }, t) => {
      'KICK/SNARE/TOM/CLAP/COWBELL/CLOSED HAT/OPEN HAT/CYMBAL'.split('/').forEach((s, i) => { const x = [311, 415, 518, 621, 725, 829, 931, 1034][i]; t(s, x, 743, 2.65, INK, { w: 560 }); t(`MIDI ${'ABCDEFGH'[i]}`, x, 853, 2.65, INK, { w: 560 }); });
      t('Quick', 1104, 737, 2.6, '#f0b32c', { w: 560 }); t('Mute', 1104, 752, 2.6, '#f0b32c', { w: 560 }); for (const [y, s] of [[690, 1], [801, -1]]) path(g, ...at(1106, y), `M-4.6 0H-4.3M-3.7 0H-3.4M-2.8 0H0V${s * 5.6}`, '#f0b32c', 0.3);
    },
  });
  screen(k, 272, 168, '#eef062', 'NIGHTRIDE', ({ box, T, draw, dial, track }) => {
    track('SMP', '1', 1); draw('M0 6.6V0L12 3H29L41 6.6', 10.6, 6.6); draw('M12 3V6.6M29 3V6.6M12-.2V2', 10.6, 6.6, 0.35, [0.5, 0.5]); for (const [a, b] of [[10.6, 6.6], [22.6, 9.6], [39.6, 9.6]]) box(a - 0.6, b - 0.6, 1.2, 1.2, 1); 'ATK DEC SUS REL'.split(' ').forEach((s, i) => T(s, C[i + 1], 15.2, 2.3));
    box(10.6, 18, 19.6, 6.8); draw('M0 4.4H8L10.4 1L13 5.6H19', 10.9, 18); box(33.6, 18, 7.2, 6.8); draw('M1 2.2H4L6.2 5.8', 33.6, 18); dial(C[4], 21.4, 0); 'FREQ RES TYPE ENV'.split(' ').forEach((s, i) => T(s, C[i + 1], 26.9, 2.3));
  });
};
const syntakt = (p) => {
  const k = drums(p, {
    name: 'Syntakt', tag: '12 Track Drum Computer & Synthesizer', acc: '#ea625e', func: ['#ee5c5c', '#ffd2cc'], knob: '#33373c', main: 'Main Volume', browse: 'Sound Browser', dial: [-3.1, 3.1], keys: 'Keyboard', keyLed: '#ff6a64', keyOn: 1, row: ['Sound', 'Routing'], tap: '#f0a9ae', lit: 'stop', bright: 1, pages: [['TRIG', 'Quantize'], ['SYN', 'Machine'], ['FLTR', 'Delay'], ['AMP', 'Reverb'], ['LFO', 'Mixer']], page: [1, true], pageLed: '#ff5a2a', pageOn: 4, red: [0, 12],
    third: () => (q, a, b) => { k2(q, a, b); },
    under: ({ at, path, g }, t, duo, corner) => {
      duo('Digital/', 'Mute', 672, 744, SUB); corner(310, 744, -1); corner(1032, 744, 1); duo('Analog/', 'Mute', 465, 854, SUB); corner(310, 854, -1); corner(620, 854, 1); [['M1/', 'Retrig', 724], ['M2/', 'Velocity', 826], ['M3/', 'Mod A', 929], ['M4/', 'Mod B', 1034]].forEach(([a, b, x]) => duo(a, b, x, 854, SUB));
      t('Modifier', 893, 497, 2.75, '#ea625e', { a: 'left', w: 560 }); t('Setup', 893, 513, 2.75, '#ea625e', { a: 'left', w: 560 }); path(g, ...at(884, 505), 'M-.8-.5L0-1.7L.8-.5M-.8.5L0 1.7L.8.5', '#ea625e', 0.25);
    },
  });
  function k2(q, a, b) { q.save(); q.font = `480 4.2px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#c9ccd1'; q.fillText('FX', a, b - 0.5); q.fillRect(a - 2.5, b + 2, 5, 0.5); q.restore(); }
  screen(k, 281, 175, '#f4f6ff', 'VOLTAGE', ({ box, T, draw, dial, track }) => {
    track('TRK', '1'); dial(C[1], 10, 0); for (let i = 0; i < 6; i++) box(C[2] - 3 + i, 7 + i * 1.05, 0.45, 6 - i * 1.05, 1); draw('M-3-3V3H3.4', C[2], 10); draw('M-1.2-1.4A2 2 0 1 1-1.21-1.4M.6-3.2H3.4V.4H1.4', C[3], 10.6, 0.8); draw(DECAY, C[4], 10); 'TUNE SWEP PNCH DEC'.split(' ').forEach((s, i) => T(s, C[i + 1], 14.9, 2.3));
    draw(WAVE, C[1], 21.2); for (let i = 0; i < 5; i++) box(C[2] - 3.4, 18 + i * 1.55, 6.8, i % 2 ? 0.3 : 0.6, 1); draw(DECAY, C[3], 21.2); dial(C[4], 21.2, 0.9, 3.4, [1, 0.5]); 'SMOD TMOD MENV OVER'.split(' ').forEach((s, i) => T(s, C[i + 1], 26.9, 2.3));
  });
};

// ---------------------------------------------------------------- Digitone: narrow steps, the second row white, and four coloured track keys
const digitone = (p) => {
  const acc = '#63b9d6', W = SUB, N = '#c9ccd1', k = deck(p, { gen: 'one', name: 'Digitone', tag: 'Polyphonic Digital Synthesizer', acc, func: ['#62b9cc', '#e4f6fa'], knob: '#4a4b4e', main: 'Master Volume', browse: 'Sound Browser', cols: [658, 787, 916, 1045], dial: [-0.9, -4.4], pane: [230, 132, 591, 380] }), { S, L, word, icon, t, duo, trig, X, Y, at, path, g } = k;
  L(173, 543, word('MIDI', N), 0, 'MIDI Config', 580); S(173, 632, icon(I.notes, true), 0); duo('Add Notes/', 'Arp', 171, 670); path(g, ...at(203, 632), 'M-.4 0H2', acc, 0.35); p.led([X(225)], Y(632), '#ff5a4a', false, 1); L(173, 720, word('PTN', N), 0, 'Metronome', 757); L(173, 800, word('BANK', N), 0, 'Mute Mode', 837);
  S(292, 465, icon(I.dots, 0, 1), 0, 'Imp/Exp', 503); S(370, 465, icon(GEAR), 0, 'Save Proj', 503); S(449, 465, icon(I.lips), 0, 'Unison', 503); S(528, 465, icon(I.tap), 0, 'Tap Tempo', 503);
  L(307, 543, icon(I.rec, '#ff6a58'), 1, 'Copy', 581); L(409, 543, icon(I.play), 0, 'Clear', 581); L(513, 543, icon(I.stop), 0, 'Paste', 581);
  'TRIG/Setup SYN1/Arp_Menu SYN2/Chorus FLTR/Delay AMP/Reverb LFO/Master'.split(' ').forEach((q, i) => { const [s, l] = q.split('/'); S([655, 734, 812, 891, 970, 1049][i], 414, word(s, i === 1 ? '#ff6a5a' : N), i === 1, l.replace('_', ' '), 452); });
  S(655, 503, word('YES', N), 0, 'Save Ptn', 543); S(655, 582, word('NO', N), 0, 'Reload Ptn', 621); S(812, 503, icon(I.up), 0, 'Note/Oct+', 543, W); S(812, 582, icon(I.down), 0, 'Note/Oct-', 621, W); S(734, 582, icon(I.left), 0, 'µTime -', 621, W); S(891, 582, icon(I.right), 0, 'µTime +', 621, W);
  L(1034, 582, word('PAGE', N), 0); duo('Fill/', 'Scale', 1033, 621, W); [989, 1018, 1048, 1077].forEach((x, i) => { t(`${i + 1}:4`, x, 506, 2.5); p.led([X(x)], Y(524), '#ffc23a', !i, 1.3); });
  const on = [0, 4, 8, 12]; for (let i = 0; i < 16; i++) { const red = on.includes(i), pale = i > 7; trig(i, [290, 370, 449, 528, 607, 686, 767, 846][i % 8], pale ? 800 : 688, 10.3, 17.2, on, { c: pale ? '#ff6a58' : '#ff4a3c', pale, num: red ? (pale ? '#ee8a78' : '#ff6a58') : pale ? '#b5b3af' : '#c6cad0' }); }
  [['T1', 947, 688, '#b03a34'], ['T2', 1048, 688, '#c9a233'], ['T3', 947, 800, '#3f6b2e'], ['T4', 1048, 800, '#82389c']].forEach(([s, x, y, c]) => S(x, y, (q, a, b) => pr2(q, s, a, b), 0, 'Mute', y + 38, acc, c)); function pr2(q, s, a, b) { k.pr(q, s, a, b + 0.12, 2.9, { c: 'rgba(255,255,255,.82)', w: 620 }); }
  screen(k, 269, 172, '#eef062', 'GLASSBELL', ({ q, box, T, draw, track }) => {
    track('SYN', '1'); const op = (s, a, b) => { box(a - 2, b - 2, 4, 4); T(s, a, b + 0.15, 2.9); }; op('B', 19, 8.6); op('A', 12, 14.4); op('B', 19, 14.4); op('C', 12, 20.4); draw('M7 2V3.8M2 5.8H5M0 7.8V9.8', 12, 8.6 - 0.2, 0.4); draw('M0 0V2.4M7-6V2.4', 12, 22.6, 0.35, [0.5, 0.5]); T('X', 12, 26.9, 2.3); T('Y', 19, 26.9, 2.3);
    const D = [26.6, 35, 43.4, 51.8]; box(23.2, 6.6, 6.8, 6.6, 1); T('1', 26.6, 10.1, 5.4, '#000'); [['C', '1.00'], ['A', '2.50'], ['B', '4:12']].forEach(([s, n], i) => { box(D[i + 1] - 3.5, 7.4, 7, 5.8); q.fillStyle = '#000'; q.fillRect(D[i + 1] - 1.5, 6.4, 3, 2); T(s, D[i + 1], 7.6, 2.2); T(n, D[i + 1], 10.9, 2.5); }); T('ALGO', 26.6, 15, 2.2); T('RATIO', 43.4, 15, 2.2); box(32, 14.9, 7, 0.35, 1); box(47.8, 14.9, 7, 0.35, 1);
    box(23.2, 17.8, 6.8, 7); draw('M-2.6 0C-1.9-3.2-.7-3.2 0 0S1.9 3.2 2.6 0', 26.6, 21.3); for (const i of [0, 1, 2]) draw(`M-3 ${-2.4 + i * 1.8}L3 ${-1.2 + i * 1.8}`, 35, 21.3); draw('M0-3.4L3.4 0L0 3.4L-3.4 0ZM0-1.5L1.5 0L0 1.5L-1.5 0Z', 43.4, 21.3); T('X', 49.6, 18.8, 2.1); T('Y', 54, 18.8, 2.1); box(48.4, 21.4, 6.8, 2.6); box(50.9, 21.4, 1.8, 2.6, 1); 'HARM DTUN FDBK MIX'.split(' ').forEach((s, i) => T(s, D[i], 26.9, 2.2));
  });
};

// ---------------------------------------------------------------- the II models: a fuller key row, and a keyboard key of its own
const second = (p, o) => {
  const k = deck(p, { gen: 'two', cols: [660, 790, 919, 1049], main: 'Main Volume', browse: 'Preset Pool', dial: [-3.1, 3.1], pane: [229, 126, 593, 376], ...o }), { S, L, B, word, icon, t, duo, X, Y, at, path, g } = k;
  S(172, 541, (q, a, b) => { q.fillStyle = INK; q.fillRect(a - 2.7, b - 2.5, 5.4, 5); q.fillStyle = '#1c1e22'; for (const d of [-0.9, 0.9]) { q.fillRect(a + d - 0.14, b - 2.5, 0.28, 5); q.fillRect(a + d - 0.5, b - 2.5, 1, 2.9); } }, 1, 'KB Setup', 580);
  L(170, 633, word('TRK'), 0, 'Mute Mode', 670); L(170, 717, word('PTN', o.ptn), o.ptn, 'Bank', 754); L(170, 802, word('SONG'), 0, 'Song Edit', 839);
  S(291, 462, icon(I.list), 0, 'Perform', 500); S(370, 462, icon(GEAR), 0, 'Save Proj', 500); S(451, 462, icon(...o.third[0]), 0, o.third[1], 500); S(532, 462, icon(I.tap, '#cf8d8d'), 0, 'Tap Tempo', 500);
  L(305, 541, icon(I.rec), 0, 'Copy', 580); L(411, 541, icon(I.play), 0, 'Clear', 580); L(516, 541, icon(I.stop, true), 1, 'Paste', 580);
  ['TRIG/Quantize', `${o.src}/Machine`, 'FLTR/Setup', 'AMP/Sequencer', 'FX/Send FX', 'MOD/Mixer'].forEach((q, i) => { const [s, l] = q.split('/'); S([658, 738, 817, 897, 975, 1053][i], 409, word(s, i === o.page), i === o.page, l, 447); });
  S(658, 501, word('YES'), 0, 'Save', 539); S(658, 580, word('NO'), 0, 'Reload', 619); S(817, 501, icon(I.up), 0, 'Trig Mode', 539); S(817, 580, icon(I.down), 0, 'Trig Mode', 619); S(738, 580, icon(I.left, o.nav), o.nav, 'µTime−', 619, INK); S(897, 580, icon(I.right, o.nav), o.nav, 'µTime+', 619, INK);
  B(1041, 580, 17, 10.6, word('PAGE'), 0); duo('Fill/', 'Setup', 1035, 619); if (o.octave) { t('KB Octave', 907, 501, 2.75, INK, { w: 560 }); path(g, ...at(863, 501), 'M-.8-.5L0-1.7L.8-.5M-.8.5L0 1.7L.8.5', INK, 0.22); }
  [492, 521].forEach((y, j) => p.led([995, 1025, 1054, 1084].map(X), Y(y), o.pageLed, true, 1.45, j ? steady : meter(0.55, 2))); return k;
};
const digitakt2 = (p) => {
  const k = second(p, { name: 'Digitakt', acc: '#f3bb24', func: ['#f5b01c', '#8d6a14'], third: [[I.bars], 'Samples'], src: 'SRC', page: 1, ptn: true, nav: true, octave: 1, pageLed: '#ff9a2a' });
  k.duo('Track/', 'Mute', 680, 743); k.corner(306, 744, -1); k.corner(1042, 744, 1); const on = [0, 4, 7, 8, 10, 12, 15];
  for (let i = 0; i < 16; i++) k.trig(i, [303, 408, 514, 620, 726, 832, 937, 1042][i % 8], i < 8 ? 687 : 799, 17, 17, on, i ? {} : { c: '#ff6a5c', num: '#ff7a52' });
  screen(k, 276, 172, '#f4f6ff', 'BREAKBEAT', ({ box, T, draw, dial, track, level }) => {
    track('SMP', '1'); box(10.6, 7, 8.6, 6); T('−5', 14.9, 10.1, 3); draw('M0 0V5.6M0 2.8H7.4M5.4 1.2L7.2 2.8L5.4 4.4M7.4 0V5.6', 22.3, 7.2); draw('M0 0H7V6H0Z', 33.6, 7, 0.45, [0.45, 0.6]); box(44.3, 7, 8.4, 6); box(44.3, 7, 3.2, 6, 1); T('A', 45.9, 10.2, 2.5, '#000'); T('7', 50.1, 10.1, 3); 'TUNE PLAY  SAMP'.split(' ').forEach((s, i) => T(s, C[i + 1], 14.9, 2.3));
    [-1.2, 1.1, 3.8].forEach((a, i) => { dial(C[i + 1], 21.2, a); T(['STRT', 'LEN', 'LOOP'][i], C[i + 1], 26.9, 2.3); }); level(C[4]);
  });
};
const digitone2 = (p) => {
  const k = second(p, { name: 'Digitone', acc: '#3cc6c4', func: ['#3db4c8', '#1d6674'], third: [[I.unison, '#c9ccd1'], 'Unison'], src: 'SYN', page: 5, pageLed: '#ff7a2a' }), { S, icon, duo, corner, trig } = k, BLU = { c: '#4aa8ff', num: '#62b8ff' };
  duo('Track/', 'Mute', 571, 743); corner(290, 744, -1); corner(851, 744, 1); const on = [0, 4, 5, 8, 12, 13]; for (let i = 0; i < 16; i++) trig(i, [290, 371, 451, 531, 612, 693, 773, 854][i % 8], i < 8 ? 687 : 799, 10.3, 16.8, on, [0, 5, 8, 13].includes(i) ? BLU : {});
  S(956, 687, icon(I.notes), 0, 'Arpeggiator', 726); S(1055, 687, icon(I.plus, '#fff3b0'), 1, 'Transpose+', 726); S(956, 799, icon(I.chord), 0, 'Note Edit', 838, SUB); S(1055, 799, icon(I.minus, true), 0, 'Transpose−', 838);
  screen(k, 276, 172, '#eef3ff', 'NORTHERN', ({ box, T, draw, dial, track }) => {
    track('SYN', '1'); dial(C[1], 9.9, 0.8); box(C[2] - 3.3, 6.8, 6.6, 6.2); T('2', C[2], 10.1, 3); box(C[3] - 3.3, 6.8, 6.6, 6.2); draw('M-1.2-1.2L1.2 1.2M-1.2 1.2L1.2-1.2', C[3], 9.6); box(C[4] - 4, 6.8, 8, 6.2); T('SYN', C[4], 8.6, 2.2); T('BASE', C[4], 11.4, 2.2); 'SPD MULT FADE DEST'.split(' ').forEach((s, i) => T(s, C[i + 1], 14.9, 2.3));
    draw('M1.4-3.4Q0-3.4 0-1.8T-1 0Q0 .2 0 1.8T1.4 3.4', 11, 21.2); draw('M-1.4-3.4Q0-3.4 0-1.8T1 0Q0 .2 0 1.8T-1.4 3.4', 30, 21.2); draw('M-7 0C-4.6-5-2.4-5 0 0S4.6 5 7 0', 20.5, 21.2); box(C[3] - 3.3, 18, 6.6, 6.4); draw('M-2.4-2V.4Q-1.6 2.6-.8.4V-1Q0-3 .8-1V.4Q1.6 2.6 2.4.4V-2', C[3], 21.2); dial(C[4], 21.2, 0); 'WAVE SPH MODE DEP'.split(' ').forEach((s, i) => T(s, C[i + 1], 26.9, 2.3)); for (let i = 0; i < 4; i++) box(54.8, 11 + i * 2.6, i ? 0.5 : 1, i ? 0.5 : 1, 1);
  });
};

// ---------------------------------------------------------------- backs: the same sockets, other words
/** name: [text, width in mm, mm from the left, size]; sign: [height, width of the word] */
const back = ({ name: [s, W, x0, size], sign, two, amp = '1A' }) => (p) => {
  const k = 215 / 1168, U = (x) => (((x - 22) * k - 2) * 100) / p.w, V = (y) => (((y - 360) * k - 0.8) * 100) / p.l, S = sockets(p, U, V), F = '#f2f3f5', { wide, path } = rubber(p), t = (q, x, y = 574, z = 2.5) => p.txt(q, U(x), V(y), z, { c: INK, w: 650, st: 'normal' }), bx = (x0, y0, x1, y1, f, e) => p.box(U(x0), V(y0), U(x1), V(y1), { f, s: e, lw: 0.25, r: 0.7 }), ln = (a, b, y) => p.line([[U(a), V(y)], [U(b), V(y)]], INK, 0.25);
  elektron(p.g, p.X(U(83)), p.Y(V(two || sign[0] < 8 ? 395 : 382)), sign[0], F, sign[1]); wide(p.g, s, x0 - 2, p.Y(V(412)), size, W, F, '800 normal'); if (two) for (const d of [1.6, 3.2]) { p.g.fillStyle = F; p.g.fillRect(x0 - 2 + W + d, p.Y(V(412)) - 2.8, 0.45, 5.4); }
  bx(85, 479, 200, 563, '#0c0c0d', '#35373b'); bx(101, 490, 184, 551, '#232529'); p.ring(U(128), V(520), 1.2, INK, 0.35); bx(159, 512, 161.5, 529, INK); bx(236, 495, 285, 556, '#0b0b0c', '#3a3c40'); p.dot(U(261), V(522), 2.7, '#000').dot(U(261), V(522), 0.7, '#8d9092'); S.usbB(364, 526);
  path(p.g, p.X(U(260)), p.Y(V(474)), 'M-2.6 0A.95.95 0 1 1-2.61-.02M-4.1 0H-3M-2.6 0H-1M1 0H2.6M4.5 0A.95.95 0 1 1 4.49-.02M3-.01H4.1M3.55-.55V.55M.7-.7A1 1 0 1 0 .7.7', INK, 0.25); p.dot(U(260), V(474), 0.5, INK);
  for (const x of [485, 594, 703]) S.din(x, 500); for (const x of [802, 883, 965, 1046, 1126]) S.big(x, 519, '#d8b45e', 5); t('Power', 141); t(`12VDC ${amp}`, 260); t('USB', 364); t('MIDI In', 703, 576);
  if (two) { t('MIDI Thru', 485, 576); t('MIDI Out', 594, 576); t('R ···· In ···· L', 842); t('R ···· Out ···· L', 1006); const a = p.X(U(1127)), b = p.Y(V(571)); path(p.g, a, b, PHONES, INK, 0.3); return; }
  for (const [x, a, b] of [[485, 'Sync B', 'MIDI Thru'], [594, 'Sync A', 'MIDI Out']]) { t(a, x, 559, 2.4); t(b, x, 576, 2.4); } for (const [q, x] of [['Input', 842], ['Output', 1006]]) { t(q, x, 478); ln(x - 62, x - 32, 478); ln(x + 32, x + 62, 478); } [['In Right', 802], ['In Left', 883], ['Right', 965], ['Left', 1046], ['Headphones', 1124]].forEach(([q, x]) => t(q, x, 574, 2.4));
};

const model = (draw, rear) => ({ size: [215, 176, 47, 47], tall: 63, verified: true, opt: { body: BG, plate: { inset: 0.5, c: '#17181b', t: 2 }, ppm: 9, rear: back(rear) }, draw });
export const DIGIS = {
  'elektron-digitakt': model(digitakt, { name: ['Digitakt', 40.6, 168.8, 10.4], sign: [9, 67.5] }),
  'elektron-digitakt-ii': model(digitakt2, { name: ['Digitakt', 28, 174.3, 7.4], sign: [6.2, 43], two: 1 }),
  'elektron-digitone': model(digitone, { name: ['Digitone', 43, 165.6, 10.4], sign: [9, 67] }),
  'elektron-digitone-ii': model(digitone2, { name: ['Digitone', 30.7, 172, 7.4], sign: [6.2, 43], two: 1 }),
  'elektron-syntakt': model(syntakt, { name: ['Syntakt', 29.6, 178.6, 7.4], sign: [6.2, 43.6], amp: '2A' }),
};
