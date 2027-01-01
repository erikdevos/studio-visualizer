// Behringer LM Drum, laid out from the straight-on product photo (3000 px wide); sizes are in mm.
import { R, beat, cached, cham, chase, lathe, rgb, steady } from './kit.js';
import { plan } from './replicas.js';
import { ICON, sockets, tools } from './electribes.js';

const OR = '#ea6a42', BG = '#242426', FR = '#9a9cac', INK = '#e4e4ee';
const V = [1612, 1695, 1778, 1862, 1945, 2028, 2111, 2194, 2277, 2361, 2444, 2527, 2610, 2694, 2777, 2860];
/** the name: Lm filled, Drum in outline; W = width in mm */
const serif = (g, s, x, y, h, W, outline) => { g.save(); g.font = `400 ${h}px "Bodoni 72", Didot, Georgia, "Times New Roman", serif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.letterSpacing = '-1px'; g.translate(x, y); g.scale(W / g.measureText(s).width, 1); if (outline) { g.strokeStyle = OR; g.lineWidth = 0.38; g.strokeText(s, 0, 0); } else { g.fillStyle = OR; g.fillText(s, 0, 0); } g.restore(); };

const draw = (p) => {
  const P = plan(p, 61, 64, 2878, 1586, { bg: BG, ink: OR }), K = 0.1609, T = tools(p, P, K, { ink: OR, st: 'semi-condensed', w: 650 }), { X, Y, g, at, t, l, ln, box } = T, z = 2.55;
  p.box(0, 0, 100, Y(104), { f: '#303033' }); ln([[61, 104], [2939, 104]], 0.3, '#48484c'); p.box(0, Y(1592), 100, 100, { f: '#1c1c1e' });
  { const [x, y] = at(200, 228); serif(g, 'Lm', x, y, 22, 21.4); serif(g, 'Drum', x + 21, y, 22, 44, 1); } l('HYBRID 8/12-BIT SAMPLING DRUM MACHINE', 651, 213, 4.1, { w: 480, st: 'normal' }); { const [x, y] = at(2724, 191); p.word(x, y, 55, OR, 0.13); }
  for (const q of [[89, 254, 1317, 408], [89, 432, 1317, 583], [89, 606, 1527, 1049], [89, 1073, 1527, 1547], [1339, 254, 1527, 583], [1562, 254, 2515, 460], [2538, 254, 2912, 460], [1562, 484, 2912, 701], [1562, 725, 2912, 1547]]) box(...q, { s: OR, lw: 0.65, r: 1.1 });
  /** word with a line on both sides */
  const head = (s, x, y, a, b, size = 3.1) => { t(s, x, y, size); const h = g.measureText(s).width / 2 / K + 9; ln([[a, y], [x - h, y]], 0.6); ln([[x + h, y], [b, y]], 0.6); };
  /** bracket under (d = 1) or over (d = -1) a group */
  const brk = (s, x, y, a, b, d, size = 3) => { t(s, x, y, size); const h = g.measureText(s).width / 2 / K + 9; ln([[a, y - 20 * d], [a, y], [x - h, y]], 0.4); ln([[x + h, y], [b, y], [b, y - 20 * d]], 0.4); };
  /** key with a frame that lights up */
  const key = (x, y, w, h, s = '', { c = FR, on, m, lc = '#ffffff', size = 2.9, icon, ink = INK, fw = 0.95, o } = {}) => {
    const W = w * K, H = h * K, q = p.at(...at(x, y)); box(x - w / 2 - 3, y - h / 2 - 3, x + w / 2 + 3, y + h / 2 + 3, { f: '#09090a', r: 1 }); p.solid.add(cham(W, H, 2.6, 0.4), q, rgb(c));
    if (on || m) { const f = (m || steady)(0, on ? 1 : 0); for (const [w, h, a, b] of [[W, fw, 0, 1], [W, fw, 0, -1], [fw, H, 1, 0], [fw, H, -1, 0]]) p.lamps.add(cham(w, h, 2.9, 0.15), p.at(...at(x, y)).multiply(p.lift(0).setPosition((a * (W - fw)) / 2, (b * (H - fw)) / 2, 0)), rgb(lc), 0, f); /* only the frame lights up */ p.lamps.add(cached(`lmq${W}`, () => lathe([[W * 0.85, 0], [0, 0.01]], 20)), q.clone().multiply(p.lift(0.2)), rgb(lc, 0.5), 1, f, W * 0.85); }
    p.cap(X(x), Y(y), W - fw * 2, H - fw * 2, s, { c: '#1f1f21', ink, edge: '#09090a', size, t: 2.75, icon, o });
  };
  // top rows
  const C8 = [183, 331, 479, 628, 777, 926, 1075, 1223]; 'MIDI/USB/SYNC/RAND/STEP|REPEAT/NOTE|REPEAT/AUTO|FILL/TRIGGER'.split('/').forEach((s, i) => { t(s, C8[i], s.includes('|') ? 290 : 279, z); key(C8[i], 352, 92, 57, '', { icon: i === 4 || i === 5 ? (c) => c.fillRect(-4.6, -0.3, 9.2, 0.6) : undefined }); });
  'SAVE/COPY/ERASE/DUMP/SONG/PATT/STEP/PADS'.split('/').forEach((s, i) => key(C8[i], 526, 92, 57, s, { on: i === 6 })); head('EDIT', 404, 458, 131, 679); head('MODE', 1000, 458, 727, 1274);
  t('TEMPO', 1432, 281, 3.1); t('RATE', 1432, 313, z); key(1432, 526, 92, 57, 'TAP', { m: beat(0, 4, 0.1) });
  const C4 = [182, 309, 435, 561]; 'LENGTH/SAMP/BANK/QUAN'.split('/').forEach((s, i) => key(C4[i], 679, 92, 57, s, { size: 2.8 })); ['', 'MUTE', 'SOLO', ''].forEach((s, i) => key(C4[i], 798, 92, 57, s, { icon: i % 3 ? undefined : (c) => { const d = i ? 1 : -1; for (const a of [-1.1, 1.1]) { c.beginPath(); c.moveTo(a - 0.9 * d, -1.1); c.lineTo(a + 1 * d, 0); c.lineTo(a - 0.9 * d, 1.1); c.fill(); } } }));
  key(198, 956, 130, 130, '', { c: '#8f4046', on: false, icon: ICON.rec(2.5), ink: '#f0787c', fw: 1.1 }); key(372, 956, 130, 130, '', { icon: ICON.stop(2.4), fw: 1.1 }); key(546, 956, 130, 130, '', { on: true, m: beat(0, 4, 0.5), fw: 1.1, icon: (c) => { c.fillRect(-6.8, -2.3, 1.3, 4.6); c.fillRect(-4.6, -2.3, 1.3, 4.6); c.beginPath(); c.moveTo(-1.6, 2.3); c.lineTo(-0.9, 2.3); c.lineTo(0.7, -2.3); c.lineTo(0, -2.3); c.fill(); c.beginPath(); c.moveTo(2.2, -2.4); c.lineTo(6.6, 0); c.lineTo(2.2, 2.4); c.fill(); } });
  key(716, 992, 92, 57, 'NO –'); key(870, 992, 92, 57, 'MENU'); key(1025, 992, 92, 57, 'YES +'); key(1306, 710, 92, 57, '', { icon: ICON.up(1.2) }); key(1306, 946, 92, 57, '', { icon: ICON.down(1.2) }); key(1171, 827, 92, 57, '', { icon: ICON.left(1.2) }); key(1440, 827, 92, 57, '', { icon: ICON.right(1.2) });
  screen(p, T);
  // pads
  const C = [198, 372, 546, 720, 894, 1068, 1243, 1417], GOLD = '#ffa838', prog = [0, 3, 6, 9, 13];
  for (let i = 0; i < 16; i++) { const x = C[i % 8], y = i < 8 ? 1211 : 1409, on = prog.includes(i); key(x, y, 132, 132, '', { on, lc: GOLD, fw: 1, m: (_, q) => chase(16, { prog })(i, q), icon: (c) => { c.fillStyle = on ? '#f3bd55' : '#c6c8d4'; c.beginPath(); c.roundRect(-5.2, -9.5, 10.4, 3.5, [0, 0, 1.2, 1.2]); c.fill(); c.fillStyle = on ? '#a43c12' : '#242426'; c.font = '650 semi-condensed 3.1px "Archivo Variable", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, 0, -7.65); } }); }
  const row = (s, y) => s.split('/').forEach((q, i) => t(q, C[i], y, 2.9)); row('1/2/1/2/HI/LO/COWBELL/CLAPS', 1122); row('1/2/OPEN/HI/MID/LO/1/2', 1301); row('SIDESTICK/1/2/3/1/2/CRASH/PERCUSSION', 1499);
  brk('CABASA', 284, 1103, 129, 440, -1); brk('TAMBOURINE', 633, 1103, 477, 789, -1); brk('CONGAS', 981, 1103, 825, 1138, -1); brk('HI HAT', 284, 1320, 129, 615, 1); brk('TOMS', 807, 1320, 650, 1138, 1); brk('RIDE', 1329, 1320, 1173, 1485, 1); brk('SNARE', 459, 1518, 129, 789, 1); brk('BASS', 981, 1518, 825, 1138, 1);
  const lens = (x, y, on) => { box(x - 9, y - 7, x + 9, y + 7, { f: '#55555a', r: 0.2 }); if (on) p.bar(X(x), Y(y), 2.7, 2, '#ff4a3c', beat(0, 4, 0), 1); }; lens(1504, 1090); ln([[1504, 1106], [1504, 1410], [1495, 1410]], 0.35);
  // knobs with a fan of fine lines
  const kb = (x, y, turn, fan = 1) => { const [a, b] = at(x, y); if (fan) { g.strokeStyle = '#a8917f'; for (let i = 0; i < 31; i++) { const q = ((-150 + i * 10) * Math.PI) / 180, e = i % 5 ? 8 : 8.7; g.lineWidth = 0.28; g.beginPath(); g.moveTo(a + Math.sin(q) * 6.5, b - Math.cos(q) * 6.5); g.lineTo(a + Math.sin(q) * e, b - Math.cos(q) * e); g.stroke(); } } p.k(X(x), Y(y), { d: 11.8, h: 14, c: '#19191b', shape: 'pin', top: '#3a3a3d', line: fan ? 1 : 0, ticks: 0, turn }); };
  kb(1432, 383, 0, 0); kb(1306, 827, 0, 0); [[1654, 0, 'ATTACK'], [1907, -35, 'SUSTAIN'], [2050, 60, 'CUTOFF'], [2431, -90, 'RESONANCE'], [2626, -66, 'INPUT'], [2820, 30, 'MASTER']].forEach(([x, q, s]) => { kb(x, 384, q); t(s, x, 313, z); });
  key(1780, 387, 94, 57, 'SEND'); key(2176, 387, 94, 57, 'HPF'); key(2302, 387, 94, 57, 'ON'); lens(1780, 304, 1); t('SIG', 1780, 329, z); lens(2720, 304); t('REC', 2720, 329, z); head('WAVE DESIGNER', 1780, 280, 1598, 1962); head('ANALOG FILTER', 2239, 280, 1995, 2477); head('VOLUME', 2720, 280, 2576, 2873);
  [30, 0, -90, 30, -60, -35, -90].forEach((q, i) => kb([1654, 1849, 2042, 2237, 2431, 2624, 2817][i], 582, q)); head('TUNE', 2236, 510, 1598, 2873); t('SNARE', 1654, 671, z); [[1849, 'HI'], [2042, 'MID'], [2234, 'LO'], [2429, 'HI'], [2623, 'LO']].forEach(([x, s]) => t(s, x, 650, z)); brk('TOMS', 2042, 671, 1816, 2267, 1); brk('CONGAS', 2526, 671, 2398, 2656, 1); t('HI HAT|DECAY', 2817, 660, z);
  // sliders: slim black paddles
  const pad = cached('lmpad', () => lathe([[1.5, 0], [1.3, 7], [1.45, 9.4], [0.9, 10.6], [0, 10.9]], 14)), sl = (x, a, b, y) => { box(x - 10, a, x + 10, b, { f: '#020203', s: '#3a3a3d', lw: 0.25, r: 1.4 }); const [u, v] = at(x, y); p.shade(u, v, 2.6); const m = p.at(u, v); m.elements[4] *= 1.9; m.elements[5] *= 1.9; m.elements[6] *= 1.9; p.solid.add(pad, m, rgb('#48484c')); };
  [822, 888, 908, 908, 892, 868, 848, 818, 800, 792, 796, 822, 856, 898, 900, 848].forEach((y, i) => sl(V[i], 763, 935, y)); [1276, 1366, 1384, 1374, 1336, 1283, 1243, 1214, 1206, 1214, 1249, 1311, 1385, 1443, 1455, 1399].forEach((y, i) => sl(V[i], 1170, 1500, y));
  for (const x of [1653, 2818]) { t('LEFT', x, 787, 2.5); t('RIGHT', x, 912, 2.5); } head('VOICE SELECT', 2236, 968, 1602, 2869); V.slice(0, 15).forEach((x, i) => key(x, 1023, 58, 58, '', { on: i === 1, fw: 0.9 }));
  'BASS/SNARE/SIDESTICK/HI HAT/HI/MID/LO/RIDE/CRASH/CABASA/TAMB/HI/LO/COWBELL/CLAPS/CLICK'.split('/').forEach((s, i) => t(s, V[i], 1111, 2.45)); brk('TOMS', 2028, 1082, 1921, 2135, -1); brk('CONGA', 2567, 1082, 2503, 2634, -1); head('DRUMS', 1945, 1150, 1602, 2287); head('PERCUSSION', 2567, 1150, 2351, 2786); head('MIXER', 2235, 1522, 1602, 2869);
};
/** the LCD with its little dials; the last line shows the pattern and tempo */
const screen = (p, { X, Y, at }) => {
  const [x0, y0] = at(673, 642), [x1, y1] = at(1069, 853), W = x1 - x0, H = y1 - y0, LC = '#dcebf5', BK = '#15161c';
  p.box(X(669), Y(638), X(1073), Y(857), { f: '#08080a', r: 1.2 }); p.scr(X(676), Y(645), X(1066), Y(850), { c: LC, bg: BK, t: '', back: 0.05 });
  for (const g of [p.g, p.e]) {
    g.save(); g.translate(x0, y0); g.strokeStyle = g.fillStyle = LC; g.lineWidth = 0.35; g.textAlign = 'center'; g.textBaseline = 'middle'; const f = (s, x, y, z = 2.5, c = LC) => { g.fillStyle = c; g.font = `650 ${z}px Menlo, monospace`; g.fillText(s, x, y); g.fillStyle = LC; };
    const u = W / 5.05, c = (i) => u * (i + 0.53), dial = (x, y, a) => { g.beginPath(); g.arc(x, y, 3.3, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 3, y - Math.cos(a) * 3); g.stroke(); };
    g.strokeRect(c(0) - 3.2, 1.9, 6.4, 7); f('12', c(0), 5.6); g.strokeRect(c(1) - 3.2, 1.9, 6.4, 7); f('13', c(1), 5.6); dial(c(2), 5.4, -2.4); g.fillRect(c(3) - 3.6, 4.6, 4, 1.7); g.beginPath(); g.moveTo(c(3) + 0.4, 3.2); g.lineTo(c(3) + 3.6, 5.45); g.lineTo(c(3) + 0.4, 7.7); g.fill(); dial(c(4), 5.4, 0);
    ['BIT', 'SAMP', 'DIST', 'PLAY', 'TUNE'].forEach((s, i) => f(s, c(i), 11.7, 2.6)); g.strokeRect(c(0) - 3.2, 14, 6.4, 10.4); f('B01', c(0), 16.9, 2.2); f('M16', c(0), 21.7, 2.2); g.fillRect(c(1) - 1, 14, 2, 7.6); for (let i = 0; i < 5; i++) { g.fillRect(c(1) - 3.2, 14.3 + i * 1.75, 1.5, 0.35); g.fillRect(c(1) + 1.7, 14.3 + i * 1.75, 1.5, 0.35); } dial(c(2), 18, -2.3); dial(c(3), 18, 2.3); dial(c(4), 18, -2.3); ['', 'LEV', 'STRT', 'LEN', 'LOOP'].forEach((s, i) => s && f(s, c(i), 24, 2.6));
    g.fillRect(0.8, H - 6.2, W - 1.6, 5.2); f('01|1 UNTITLED', 15, H - 3.4, 3.2, BK); f('PAT P140', W - 11, H - 3.4, 3.2, BK); g.restore();
  }
};
const rear = (q) => {
  const v = 48, S = { c: OR, v, lv: 64.5, size: 2.15, jack: '#c9cccf' }, o = { c: OR, w: 650 };
  /** name with lines beside it, from a to b % */
  const fr = (a, b, s) => { q.box(100 - b, 17, 100 - a, 70, { s: OR, lw: 0.5, r: 0.8 }); const m = 100 - (a + b) / 2, e = (s.length * 0.68 * 100) / q.w + 0.3; q.txt(s, m, 23, 2.4, o); if ((b - a) / 2 - 0.5 > e + 0.3) q.line([[100 - b + 0.5, 23], [m - e, 23]], OR, 0.4).line([[m + e, 23], [100 - a - 0.5, 23]], OR, 0.4); };
  const brk = (a, b, s) => { const m = (a + b) / 2, e = (s.length * 0.66 * 100) / q.w + 0.3; q.txt(s, m, 32, 2.1, o).line([[a, 39], [a, 32], [m - e, 32]], OR, 0.35).line([[m + e, 32], [b, 32], [b, 39]], OR, 0.35); }, V = (i) => 20.9 + i * 2.12; brk(V(3) - 0.7, V(4) + 0.7, 'CONGA'); brk(V(9) - 0.7, V(11) + 0.7, 'TOMS'); q.txt('SIDE', V(13), 60.5, 2.15, o).txt('OFF/ON', 92, 60, 1.7, o);
  for (const b of [[86, 96.4, 'MAIN OUTPUT'], [81.6, 85.2, 'INPUT'], [45.8, 80.8, 'VOICE OUT'], [37.8, 45.2, 'TRIGGER OUTS'], [31.8, 37.1, 'SYNC'], [16.8, 31.1, 'MIDI'], [13, 16.2, 'USB'], [6.8, 12.4, 'POWER']]) fr(...b);
  sockets([['big', 94.5, 'L/MONO'], ['big', 91.1, 'RIGHT'], ['big', 87.7, 'PHONES'], ['big', 83.3, 'REC'], ...R(79.1, 47.3, 16).map((x, i) => ['j', x, 'CLICK,CLAPS,COWB,LO,HI,TAMB,CABA,CRASH,RIDE,LO,MID,HI,HI HAT,STICK,SNARE,BASS'.split(',')[i]]), ['j', 43.5, '1'], ['j', 41.4, '2'], ['j', 39.3, '3'], ['j', 35.4, 'IN'], ['j', 33.2, 'OUT'], ['din', 28.6, 'IN'], ['din', 23.9, 'OUT'], ['din', 19, 'THRU'], ['usbb', 14.6, ''], ['dc', 10.6, '12V DC'], ['push', 8, '']], S)(q);
};
export const LMDRUM = { 'behringer-lm-drum': { size: [479, 264, 32, 60], tall: 73, verified: true, opt: { body: BG, cheeks: ['#843c1f', 8.2], ppm: 7, rear }, draw } };
