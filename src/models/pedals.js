// Effect pedals: Zoom MultiStomp and Behringer's compact series, drawn from straight-on product photos (Thomann, Zoom).
// Both cases are built from a side profile in mm: s = distance from the rear edge, h = height above the desk.
import * as THREE from 'three';
import { cham, discGeo, extrudeProfile, rgb, ringGeo } from './kit.js';

const M = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), lift = (z) => M(0, 0, z), FONT = '"Archivo Variable", sans-serif';
const raw = (g) => { if (g.index) g = g.toNonIndexed(); return { pos: g.attributes.position.array, nor: g.attributes.normal.array }; };
const lathe = (pts, seg = 28) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.rotateX(Math.PI / 2); return raw(g); };
/** flat piece with a free outline, t mm thick, standing on z = 0 */
const slab = (shape, t, b = 0.8) => raw(new THREE.ExtrudeGeometry(shape, { depth: t - b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 10 }));
/** matrix on the side of a pedal: k = -1 left, 1 right, z pointing outwards */
const side = (k, x, y, z) => { const m = new THREE.Matrix4().makeRotationY((k * Math.PI) / 2); m.setPosition(k * x, y, z); return m; };
/** positions in a photo -> position on a sloping face that runs from s0 to s1 (mm from the rear edge) */
const onto = (p, { cx, y0, k }, s0, s1) => {
  const X = (x) => 50 + (((x - cx) / k) * 100) / p.w, Y = (y) => (((y - y0) / k - s0) * 100) / (s1 - s0), at = (x, y) => [p.X(X(x)), p.Y(Y(y))];
  /** text stretched to an exact size: middle, width and capital height in photo px */
  const fit = (s, x, y, w, cap, c = p.ink, font = '700', gs = [p.g]) => { const [a, b] = at(x, y); for (const g of gs) { g.save(); g.font = `${font} 10px ${FONT}`; const q = cap / k / 6.86; g.translate(a, b); g.scale(w / k / g.measureText(s).width, q); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(s, 0, 3.43); g.restore(); } };
  return { X, Y, at, fit, mm: (v) => v / k };
};

// ---------------------------------------------------------------- Zoom MultiStomp
const ZW = 73, HD = Math.PI * 2;
/** the ZOOM lettering, w mm wide with its middle at x, y (mm) */
const zoom = (g, x, y, w, c) => {
  const k = w / 623; g.save(); g.translate(x - w / 2, y - 47 * k); g.scale(k, k); g.translate(-425, -71); g.strokeStyle = c; g.lineWidth = 17; g.lineJoin = 'round'; g.beginPath();
  g.moveTo(427, 80); g.lineTo(548, 80); g.quadraticCurveTo(572, 82, 563, 100); g.quadraticCurveTo(558, 113, 530, 115); g.lineTo(448, 124); g.quadraticCurveTo(428, 128, 432, 144); g.quadraticCurveTo(434, 156, 452, 155); g.lineTo(570, 153);
  for (const pts of [[[600, 80], [702, 80], [725, 107], [748, 80], [850, 80], [862, 92], [862, 143], [850, 155], [748, 155], [725, 129], [702, 155], [600, 155], [588, 143], [588, 92], [600, 80]], [[888, 164], [888, 94], [900, 82], [940, 82], [952, 94], [952, 124], [966, 138], [980, 124], [980, 94], [992, 82], [1028, 82], [1040, 94], [1040, 166]]]) pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b));
  g.stroke(); g.restore();
};
/** MULTISTOMP lettering between x0 and x1 (photo px), capitals around y */
const multistomp = (o, g, x0, x1, y, h, c) => {
  const W = x1 - x0, f = '900 expanded'; o.fit('MULTI', x0 + W * 0.22, y - h * 0.09, W * 0.44, h * 0.62, c, f); o.fit('S', x0 + W * 0.505, y, W * 0.105, h, c, f); o.fit('TOMP', x0 + W * 0.78, y + h * 0.12, W * 0.44, h * 0.62, c, f);
  g.fillStyle = c; for (const [a, b, q] of [[0, 0.47, 0.4], [0.54, 1, -0.5]]) { const [u, v] = o.at(x0 + W * a, y + h * q); g.fillRect(u, v, o.mm(W * (b - a)), o.mm(h * 0.13)); }
};
const tri = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y - h / 2); g.lineTo(x + w / 2, y + h / 2); g.fill(); };

/** housing: hs = side profile [s, h] from rear to front; sides = colour of the recessed panels */
const zoomCase = ({ D, body, sides, hs, jacks }) => ({ solid, metal }) => {
  const F = D / 2, I = new THREE.Matrix4(), z = (s) => s - F, C = rgb(body);
  solid.add(extrudeProfile([...hs].reverse().map(([s, h]) => [z(s), h]), ZW, -ZW / 2, 1.4), I, C);
  for (const x of [-1, 1]) for (const s of [15, D - 14]) solid.add(cham(16, 14, 3, 0.4), new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(x * 24, 0, z(s)), rgb('#0c0c0d'));
  const nut = lathe([[7, 0], [7, 2.6], [6.3, 3.2], [3.9, 3.2]], 6), tube = lathe([[4.7, 3], [4.7, 5.6], [4.3, 6], [3.2, 6], [3.2, 3]], 24);
  for (const k of [-1, 1]) {
    if (sides) solid.add(extrudeProfile([[116, 3], [107, 11.4], [92, 14.2], [75.6, 17.4], [65, 24], [54, 33.2], [48, 38.4], [42, 41.4], [30, 43.3], [11, 44.4], [9, 43], [6.4, 3]].map(([s, h]) => [z(s), h]), 0.5, k > 0 ? ZW / 2 - 0.1 : -ZW / 2 - 0.4, 0.1), I, rgb(sides));
    for (const s of [21.8, 43.5].slice(0, jacks[k < 0 ? 0 : 1])) { const m = side(k, ZW / 2 - 0.3, 18.3, z(s)); if (sides) solid.add(lathe([[8.1, 0], [8.1, 1.1], [7.4, 1.5], [0, 1.5]]), m, rgb('#1d2a86')); metal.add(nut, m.clone().multiply(lift(sides ? 1.2 : 0)), rgb('#c9ccce')); metal.add(tube, m, rgb('#d8dadc')); solid.add(discGeo(3.3, 0.2), m.clone().multiply(lift(3.4)), rgb('#030304')); }
  }
};
/** printed back; positions in the photo of the MS-70CDR+ seen from behind */
const zoomBack = (ink, midi) => (p) => {
  const U = (x) => 50 + (((x - 219) / 5.5) * 100) / p.w, V = (y) => (((y - 103) / 5.5) * 100) / p.l, g = p.g; p.ink = ink; const B = { w: 600, c: ink }, d = midi ? [26, -38] : [0, 0];
  p.dot(U(220 + d[0] * 0.2), V(225 - (midi ? 18 : 0)), 6.7, '#050506').ring(U(220 + d[0] * 0.2), V(225 - (midi ? 18 : 0)), 6.6, '#2c2d31', 0.5).dot(U(220 + d[0] * 0.2), V(225 - (midi ? 18 : 0)), 4.4, '#18191c').dot(U(220 + d[0] * 0.2), V(225 - (midi ? 18 : 0)), 1, '#8d9092');
  p.box(U(279), V(191), U(328), V(206), { f: '#050506', s: '#3a3b40', lw: 0.3, r: 1.4 }).dot(U(303), V(228), 1.9, '#050506').ring(U(303), V(228), 1.7, '#35363a', 0.4); p.txt('DC 5V', U(303), V(252), 2.9, B);
  const sym = (x, y) => { g.strokeStyle = g.fillStyle = ink; g.lineWidth = 0.35; for (const [a, r] of [[-22, 1.3], [0, 1.3], [22, 1.3]]) { g.beginPath(); g.arc(p.X(U(x + a)), p.Y(V(y)), r, 0, 7); g.stroke(); } g.beginPath(); g.arc(p.X(U(x)), p.Y(V(y)), 0.6, 0, 7); g.fill(); g.beginPath(); g.moveTo(p.X(U(x - 15)), p.Y(V(y))); g.lineTo(p.X(U(x + 15)), p.Y(V(y))); g.stroke(); };
  const [a, b] = midi ? [226, 262] : [142, 195]; sym(a, b); p.txt('DC 9V', U(a), V(b + 22), 3.1, B); p.box(U(a - 27), V(b + 34), U(a + 27), V(b + 36), { f: ink });
  const [e, f] = midi ? [226, 312] : [109, 257]; p.box(U(e - 61), V(f - 9), U(e + 61), V(f + 9), { f: ink }).txt('USE AD-16 ONLY', U(e), V(f + 0.5), 2.3, { w: 700, c: midi ? '#2f8a1f' : '#ffffff' });
  { const x = p.X(U(303)), y = p.Y(V(173)); g.lineWidth = 0.4; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.moveTo(x - 1.4, y); g.lineTo(x, y - 1.3); g.lineTo(x + 1.2, y - 1.3); g.moveTo(x - 0.4, y); g.lineTo(x + 0.7, y + 1.3); g.lineTo(x + 1.6, y + 1.3); g.stroke(); g.beginPath(); g.arc(x - 3, y, 0.7, 0, 7); g.fill(); }
  if (midi) { for (const [x, s] of [[92, 'OUT'], [139, 'IN']]) p.dot(U(x), V(187), 3, '#050506').ring(U(x), V(187), 2.6, '#33343a', 0.6).txt(s, U(x), V(217), 3, B); p.txt('MIDI', U(116), V(156), 3.1, B); }
};

// MultiStomp + : one case, positions in the photo of the MS-70CDR+
const ZP = { cx: 237.5, y0: 3, k: 5.97 }, PLUS = [[0, 2.5], [0, 46.5], [3.6, 50], [52, 44], [58, 40.8], [63, 38], [75.5, 48.4], [128, 42.8], [131.6, 40.4], [133, 36], [133, 2.5]];
const pixel = (s) => `800 ${s || 'semi-condensed'}`;
/** the little stompbox or amp on the display */
const art = {
  pedal: (o, gs, ink, [l1, l2]) => { for (const g of gs) { const [a, b] = o.at(169, 74), [c, d] = o.at(304, 244), w = c - a, h = d - b; g.strokeStyle = g.fillStyle = ink; g.lineWidth = 0.45; g.strokeRect(a, b, w, h); g.beginPath(); g.arc(a + w / 2, b + h * 0.09, 1.1, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { const x = a + w * (0.16 + i * 0.227), y = b + h * 0.255; g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.moveTo(x, y); g.lineTo(x, y - 1.8); g.stroke(); g.beginPath(); g.arc(x, y, 1.4, 0, 7); g.globalAlpha = 0.4; g.fill(); g.globalAlpha = 1; } g.fillRect(a, b + h * 0.66, w, 0.5); for (let i = 0; i < 7; i++) { g.lineWidth = 0.3; g.beginPath(); g.moveTo(a + 1 + i * 0.9, b + h); g.lineTo(a + 1 + i * 0.9, b + h * (0.71 + i * 0.022)); g.lineTo(a + 3.2 + i * 0.75, b + h * (0.69 + i * 0.018)); g.moveTo(c - 1 - i * 0.9, b + h); g.lineTo(c - 1 - i * 0.9, b + h * (0.71 + i * 0.022)); g.lineTo(c - 3.2 - i * 0.75, b + h * (0.69 + i * 0.018)); g.stroke(); } g.beginPath(); g.arc(a + w / 2, b + h * 0.93, 1.5, 0, 7); g.stroke(); g.globalAlpha = 0.6; g.fillRect(a + w * 0.36, b + h * 0.73, w * 0.28, h * 0.12); g.globalAlpha = 1; } o.fit(l1, 236, 149, l1.length * 13.4, 22, ink, pixel(), gs); if (l2) o.fit(l2, 236, 171, l2.length * 16.6, 19, ink, pixel(), gs); },
  /** plain stompbox with either a rubber block (box) or a tone curve and three lines of text (bass) */
  box: (o, gs, ink, L) => { const bass = L.length > 2; for (const g of gs) { const [a, b] = o.at(168, 72), [c, d] = o.at(306, 246), w = c - a, h = d - b; g.strokeStyle = g.fillStyle = ink; g.lineWidth = 0.45; g.beginPath(); g.roundRect(a, b, w, h, 1); g.stroke(); g.beginPath(); g.arc(a + w / 2, b + h * 0.09, 1, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { const x = a + w * (0.15 + i * 0.233), y = b + h * 0.26; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.stroke(); g.globalAlpha = 0.45; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (i % 2 ? 0.9 : -0.3), y - 1.4); g.stroke(); }
    if (bass) { g.beginPath(); g.moveTo(a, b + h * 0.4); g.lineTo(a + w * 0.36, b + h * 0.4); g.lineTo(a + w * 0.52, b + h * 0.52); g.lineTo(a + w * 0.62, b + h * 0.52); g.lineTo(c, b + h * 0.39); g.stroke(); g.beginPath(); g.arc(a + w * 0.84, b + h * 0.91, 1.5, 0, 7); g.stroke(); } else { g.fillRect(a, b + h * 0.54, w, 0.4); g.globalAlpha = 0.7; g.fillRect(a + w * 0.09, b + h * 0.69, w * 0.82, h * 0.2); g.globalAlpha = 1; } }
    if (bass) L.forEach((q, i) => o.fit(q, 173 + q.length * 6.6, 179 + i * 24, q.length * 13.2, 18, ink, pixel(), gs)); else o.fit(L[0], 236, 147, 100, 22, ink, pixel(), gs); },
  amp: (o, gs, ink) => { for (const g of gs) { const [a, b] = o.at(147, 71), [c, d] = o.at(328, 246), w = c - a, h = d - b; g.fillStyle = g.strokeStyle = ink; g.lineWidth = 0.4; g.strokeRect(a, b + h * 0.12, w, h * 0.87); g.globalAlpha = 0.75; g.fillRect(a, b + h * 0.12, w, h * 0.23); g.globalAlpha = 1; g.beginPath(); g.moveTo(a + 1, b + h * 0.12); g.lineTo(a + 3, b); g.lineTo(c - 3, b); g.lineTo(c - 1, b + h * 0.12); g.stroke(); g.globalAlpha = 0.45; for (let i = 0; i < 26; i++) for (let j = 0; j < 14; j++) g.fillRect(a + 0.7 + i * (w - 1) / 26, b + h * 0.5 + j * h * 0.034, 0.55, 0.4); g.globalAlpha = 1; for (const q of [0.28, 0.72]) { g.beginPath(); g.arc(a + w * q, b + h * 0.72, w * 0.19, 0, 7); g.stroke(); g.beginPath(); g.arc(a + w * q, b + h * 0.72, w * 0.07, 0, 7); g.fill(); } } for (const g of gs) for (let i = 0; i < 4; i++) { const [x, y] = o.at(181 + i * 37, 111); g.fillStyle = '#f0b8ff'; g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 0.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.8, y - 1.2); g.stroke(); } o.fit('FD TWIN-R', 237, 143, 170, 20, ink, '900 semi-expanded', gs); },
  loop: (o, gs, ink) => { o.fit('001', 236, 97, 50, 25, ink, pixel(), gs); o.fit('USER 001', 236, 130, 96, 16, ink, pixel(), gs); for (const g of gs) { const [a, b] = o.at(130, 74), [c, d] = o.at(342, 165); g.strokeStyle = g.fillStyle = ink; g.lineWidth = 0.3; g.strokeRect(a, b, c - a, d - b); const [e, f] = o.at(124, 173), [i, j] = o.at(350, 193); g.fillRect(e, f, i - e, j - f); } const back = '#d9dfe8'; [['TIME', 'FREE', 152], ['START', 'QUICK', 208], ['STOP', 'QUICK', 262], ['LOOPVOL', '100', 318]].forEach(([s, t, x]) => { o.fit(s, x, 183, s.length > 5 ? 52 : s.length * 8.6, 14, back, pixel('condensed'), gs); o.fit(t, x, 207, t.length * 8.6, 13, ink, pixel('condensed'), gs); }); },
};

const PADS = { fx: [['MEMORY', 'down'], ['MEMORY', 'up'], ['SCROLL', 'left'], ['SCROLL', 'right']], loop: [['LOOP FX', 'cycle'], ['RHYTHM', 'drum'], ['UNDO', 'undo'], ['STOP|HOLD▸CLEAR', 'stop']] };
const ICON = { // raised signs on the rubber pads, around 0,0 in mm
  down: (g) => { g.moveTo(-5.4, -3.6); g.lineTo(5.4, -3.6); g.lineTo(0, 4.8); g.closePath(); }, up: (g) => { g.moveTo(-5.4, 3.6); g.lineTo(5.4, 3.6); g.lineTo(0, -4.8); g.closePath(); }, left: (g) => { g.moveTo(5.2, -5); g.lineTo(5.2, 5); g.lineTo(-6, 0); g.closePath(); }, right: (g) => { g.moveTo(-5.2, -5); g.lineTo(-5.2, 5); g.lineTo(6, 0); g.closePath(); },
  stop: (g) => g.rect(-3.2, -3, 6.4, 6), cycle: (g) => { g.arc(0, 0, 4.9, 0.4, 5.9); g.arc(0, 0, 4.1, 5.9, 0.4, true); g.closePath(); g.moveTo(-1.6, -2.4); g.lineTo(2.6, 0); g.lineTo(-1.6, 2.4); }, undo: (g) => { g.moveTo(-5.5, -1.6); g.lineTo(-1.5, -4.6); g.lineTo(-1.5, -2.6); g.lineTo(3, -2.6); g.quadraticCurveTo(6, -2, 6, 1); g.quadraticCurveTo(6, 4, 3, 4.2); g.lineTo(-3, 4.2); g.lineTo(-3, 2.2); g.lineTo(2.6, 2.2); g.quadraticCurveTo(4, 2, 4, 0.8); g.quadraticCurveTo(4, -0.6, 2.6, -0.7); g.lineTo(-1.5, -0.7); g.lineTo(-1.5, 1.4); }, drum: (g) => { g.ellipse(0, -1.4, 4.8, 1.7, 0, 0, 7); g.moveTo(-4.8, 0.6); g.lineTo(4.8, 0.6); g.lineTo(3.8, 4.6); g.lineTo(-3.8, 4.6); g.closePath(); g.moveTo(-6, -5); g.lineTo(-5, -5.3); g.lineTo(0.4, -2); g.lineTo(-0.4, -1.6); g.moveTo(6, -5); g.lineTo(5, -5.3); g.lineTo(-0.4, -2); g.lineTo(0.4, -1.6); },
};
/** chrome footswitch in its dish; returns nothing, z = 0 is the deck */
const stomp = (p, x, y, dish, top) => { const m = p.at(x, y), q = (z) => m.clone().multiply(lift(z)); if (dish) p.solid.add(lathe([[12.4, 0], [12.4, 1], [11.8, 2.4], [7.6, 4.4], [6.4, 4.4], [6.2, 2]], 40), m, rgb(dish)); p.metal.add(lathe([[6.1, 0], [6.1, 5.2], [5.4, 6], [0, 6]]), m, rgb('#aeb2b6')); p.metal.add(lathe([[5, 0], [5, top - 7.4], [4.5, top - 6.4], [0, top - 6]], 30), q(6), rgb('#eef0f2')); };

const plus = (name, v) => {
  const { body, ink = '#15181c', lcd, dark, look, lines, L, R: Rt, knobs = ['ADD', 'DELETE', 'LIBRARY', 'MENU'], pads = 'fx', gold, sides = '#141517', note = 'HOLD▸TUNER' } = v, D = 133;
  const port = (o, g, x, list) => { const rows = list.length === 1 ? [[162, list[0]]] : list.map((s, i) => [i ? 238 : 127, s]); for (const [y, s] of rows) { const [a, b] = s.split('|'), [X, Y] = o.at(x - 9, y); if (a.length > 2) { tri(g, X + 1.4, Y, 4, 2.4, ink); o.fit(a, x, y + 27, a.length * 9.8, 11.5, ink); } else { tri(g, X - 0.7, Y, 3.7, 2.4, ink); if (a === '♫') { const [hx, hy] = o.at(x + 18, y); g.strokeStyle = g.fillStyle = ink; g.lineWidth = 0.4; g.beginPath(); g.arc(hx, hy, 1.6, Math.PI, 0); g.stroke(); g.fillRect(hx - 2, hy, 0.9, 1.6); g.fillRect(hx + 1.1, hy, 0.9, 1.6); } else o.fit(a, x + 18, y, 11, 16, ink); } if (b) o.fit(b, x, y + 27, b.length > 5 ? 56 : 58, 12, ink); } };
  const draw = (p) => {
    p.bg(body); p.ink = ink; const o = onto(p, ZP, 3.6, 52), g = p.g; { const [x, y] = o.at(235, 28); zoom(g, x, Math.max(y, 3.2), 30.6, ink); }
    { const [a, b] = o.at(110, 53), [c, d] = o.at(365, 262); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(a, b, c - a, d - b, 1.4); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 0.4; g.stroke(); }
    const [a, b] = o.at(118, 62), [c, d] = o.at(355, 253); p.path(g, a - 0.5, b - 0.5, c - a + 1, d - b + 1, 1); g.fillStyle = '#0a0b0c'; g.fill(); for (const [q, k] of [[g, 1], [p.e, v.glow || 0.6]]) { q.globalAlpha = k; p.path(q, a, b, c - a, d - b, 0.5); q.fillStyle = lcd; q.fill(); q.globalAlpha = 1; }
    art[look](o, [g, p.e], dark, lines || []); multistomp(o, g, 55, 270, 298, 19, ink); o.fit(name, 348.5, 299, 143, 17, ink, '700 semi-condensed'); port(o, g, 72, L); port(o, g, 404, Rt);
  };
  // rising edge with the four push knobs
  const rise = (p) => { p.bg(body); const g = p.g, u = (x) => 50 + (((x - 237.5) / 5.97) * 100) / p.w; const xs = [97, 190, 283, 377]; for (const x of xs) { g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(p.X(u(x)), p.Y(36), 6.8, 5.6, 0, 0, 7); g.fill(); }
    p.k(xs.map(u), 36, { d: 12.2, h: 13, c: '#17181b', ticks: 0, shape: 'flare', line: 0 }); if (gold) for (const x of xs) p.metal.add(discGeo(3.4, 0.5), p.at(p.X(u(x)), p.Y(36)).multiply(lift(12.9)), rgb('#e6cf86'));
    p.box(u(78), 77, u(417), 96, { f: v.bar || '#141518' }); p.txt('PUSH', u(60), 86.5, 2.1, { c: ink, w: 700, st: 'condensed' }); knobs.forEach((s, i) => p.txt(s, u([103, 195, 288, 383][i]), 87.5, 2.75, { c: v.barInk || '#f4f5f6', w: 650, st: 'normal' })); };
  const deck = (p) => {
    p.bg(body); p.ink = ink; const o = onto(p, ZP, 75.5, 128), g = p.g, [cx, cy] = o.at(236, 613), RUB = '#1a1b1f', EM = '#34363c';
    PADS[pads].forEach(([s, icon], i) => {
      const r = i % 2, lo = i > 1, [a, b] = o.at(r ? 260 : 50, lo ? 630 : 458), [c, d] = o.at(r ? 422 : 213, lo ? 766 : 594), w = c - a, h = d - b, q = new THREE.Shape(), C = 14.2;
      // corners in turn; the one next to the footswitch is cut out along a circle
      const px = (x) => x - (a + c) / 2, py = (y) => (b + d) / 2 - y, X0 = cx, Y0 = cy, ex = r ? a : c, ey = lo ? b : d, dx = Math.sqrt(Math.max(0, C * C - (ey - Y0) ** 2)), dy = Math.sqrt(Math.max(0, C * C - (ex - X0) ** 2)), P = [X0 + (r ? dx : -dx), ey], Q = [ex, Y0 + (lo ? dy : -dy)];
      const ox = r ? c : a, oy = lo ? d : b; q.moveTo(px(ox), py(oy)); q.lineTo(px(ex), py(oy)); q.lineTo(px(Q[0]), py(Q[1])); const t0 = Math.atan2(Q[1] - Y0, Q[0] - X0), t1 = Math.atan2(P[1] - Y0, P[0] - X0); let dt = t1 - t0; if (dt > Math.PI) dt -= HD; if (dt < -Math.PI) dt += HD; for (let n = 1; n <= 10; n++) { const t = t0 + (dt * n) / 10; q.lineTo(px(X0 + Math.cos(t) * C), py(Y0 + Math.sin(t) * C)); } q.lineTo(px(ox), py(ey)); q.closePath();
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(a - 0.5, b - 0.5, w + 1, h + 1); g.fillStyle = body; g.beginPath(); g.arc(cx, cy, C + 0.6, 0, 7); g.save(); g.clip(); g.fillRect(a - 0.5, b - 0.5, w + 1, h + 1); g.restore();
      p.solid.add(slab(q, 3, 0.7), p.at((a + c) / 2, (b + d) / 2), rgb(RUB));
      const [s1, s2] = s.split('|'), tx = (a + c) / 2, ty = lo ? d - (s2 ? 8.6 : 4.4) : b + 4.6, ix = tx + (icon === 'left' ? -1 : icon === 'right' ? 1 : 0) * (pads === 'fx' ? 2 : 0), iy = lo ? b + (pads === 'fx' ? 8.6 : 7.4) : d - 9.4;
      g.fillStyle = RUB; g.fillRect(a, b, w, h); const put = (y, H, W) => p.tops.push([W ? ix : tx, y, W || w - 2.2, H, 3.03]); const lab = (t, y, size) => p.txt(t, (tx * 100) / p.w, (y * 100) / p.l, size, { c: EM, w: 750, st: 'semi-expanded' });
      lab(s1, ty, 4.2); if (s2) lab(s2, ty + 4.6, 2.5); put(s2 ? ty + 2.2 : ty, s2 ? 9.2 : 5.4); g.save(); g.translate(ix, iy); g.fillStyle = '#0a0a0c'; g.strokeStyle = EM; g.lineWidth = 0.4; g.beginPath(); ICON[icon](g); g.fill(); g.stroke(); g.restore(); put(iy, 11.2, 13.4);
    });
    p.led(o.X(236), o.Y(488), v.ledc || '#ff4a2e', true, 1.6); if (note) { o.fit(note, pads === 'loop' ? 380 : 370, 613, pads === 'loop' ? 84 : 101, 12.5, ink, '650 condensed'); if (pads === 'loop') p.box(o.X(322), o.Y(612), o.X(334), o.Y(614), { f: ink }); }
    stomp(p, cx, cy, '#1f2c92', 14.5);
  };
  return { size: [79, D, 45, 50], tall: 61, verified: true, opt: { body, ppm: 12, solid: zoomCase({ D, body, sides, hs: PLUS, jacks: [L.length, Rt.length] }), rear: zoomBack(ink, pads === 'loop'), rearWidth: ZW, deck: [50.1, 3.6, 44.1, 52, 69.6], faces: [{ deck: [38.1, 63.1, 48.5, 75.5, 69.6], draw: rise }, { deck: [48.5, 75.6, 42.9, 128, 69.6], draw: deck }] }, draw };
};

// original MS-70CDR: three knobs with wide skirts and a round cursor ring; positions in Zoom's own product photo
const OP = { cx: 370, y0: 77, k: 5 }, OBODY = '#7ba6cb', OINK = '#1f2a36';
const first = () => {
  const D = 130.3, hs = [[0, 2.5], [0, 44], [3, 47.4], [48, 44], [51.5, 41], [53, 38.6], [68, 44.4], [69.4, 47], [126, 42.4], [129, 40.4], [130.3, 37], [130.3, 2.5]];
  const draw = (p) => {
    p.bg(OBODY); p.ink = OINK; const o = onto(p, OP, 3, 48), g = p.g, box = (x0, y0, x1, y1, f, q = g) => { const [a, b] = o.at(x0, y0), [c, d] = o.at(x1, y1); q.fillStyle = f; q.fillRect(a, b, c - a, d - b); }; { const [x, y] = o.at(369, 102); zoom(g, x, y, 34.4, OINK); }
    { const [a, b] = o.at(258, 121), [c, d] = o.at(483, 288); g.strokeStyle = 'rgba(20,40,70,.28)'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(a, b, c - a, d - b, 1.6); g.stroke(); }
    box(266, 129, 474, 281, '#1a2026'); const gs = [g, p.e], K = '#55636f', BG = '#dfe4e3'; for (const [q, k] of [[g, 1], [p.e, 0.5]]) { q.globalAlpha = k; box(269, 132, 471, 278, BG, q); q.globalAlpha = 1; }
    for (const q of gs) { box(281, 150, 356, 168, K, q); box(379, 150, 396, 168, K, q); box(281, 169, 460, 171, K, q); box(281, 169, 283.5, 268, K, q); box(457, 169, 460, 268, K, q); box(359, 150, 377, 171, K, q); box(361, 152, 375, 172, BG, q); for (const x of [288, 344, 400]) box(x, 256, x + 51, 268, K, q); }
    o.fit('HD Hall', 317, 159, 64, 13, BG, pixel(), gs); o.fit('1', 368, 160, 6, 13, K, pixel(), gs); o.fit('2', 387, 160, 8, 13, BG, pixel(), gs); o.fit('PreD', 310, 186, 38, 12, K, pixel(), gs); o.fit('Decay', 371, 186, 47, 12, K, pixel(), gs); o.fit('Mix', 418, 186, 28, 12, K, pixel(), gs); [['81', 322, 0.35], ['45', 379, 0.42], ['62', 436, 0.62]].forEach(([s, x, f], i) => { o.fit(s, x, 245, 18, 12, K, pixel(), gs); const [a, b] = o.at(312 + i * 56, 213); for (const q of gs) { q.strokeStyle = q.fillStyle = K; q.lineWidth = 0.35; q.beginPath(); q.moveTo(a, b); q.arc(a, b, 3.9, 2.2, 2.2 + 5.02); q.closePath(); q.stroke(); q.beginPath(); q.moveTo(a, b); q.arc(a, b, 3.3, 2.2, 2.2 + 5.02 * f); q.fill(); } }); o.fit('EXIT', 370, 262, 24, 8, BG, pixel('condensed'), gs); o.fit('PAGE', 425, 262, 24, 8, BG, pixel('condensed'), gs);
    for (const [x, d] of [[222, 1], [516, 1]]) { for (const [y, s] of [[182, 'L'], [262, 'R']]) { const [a, b] = o.at(x - 7, y); tri(g, a, b, 4.6, 3.2, OINK); o.fit(s, x + 15, y, 7.5, 12, OINK, '700 condensed'); } o.fit('MONO', x + 1, 204, 38, 14, OINK, '700 condensed'); }
    { const [a, b] = o.at(251, 300), [c, d] = o.at(278, 300), [e] = o.at(369, 300), [f] = o.at(475, 300); g.fillStyle = g.strokeStyle = OINK; g.beginPath(); g.moveTo(a - 1.1, b - 0.5); g.lineTo(a + 1.1, b - 0.5); g.lineTo(a + 0.8, b + 1.4); g.lineTo(a - 0.8, b + 1.4); g.fill(); g.lineWidth = 0.35; g.beginPath(); g.moveTo(a - 1.2, b - 0.8); g.lineTo(a + 1, b - 1.6); g.moveTo(a + 1.8, b + 1.4); g.lineTo(a + 3, b - 1.5); g.stroke(); g.lineWidth = 0.5; g.beginPath(); g.arc(c, d, 1.2, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4; g.beginPath(); g.moveTo(c + Math.cos(t) * 1.2, d + Math.sin(t) * 1.2); g.lineTo(c + Math.cos(t) * 1.75, d + Math.sin(t) * 1.75); g.stroke(); } g.lineWidth = 0.35; g.strokeRect(e - 1.5, b - 1.4, 3, 2.8); g.beginPath(); g.moveTo(e - 1.5, b - 0.5); g.lineTo(e + 1.5, b - 0.5); g.moveTo(e - 1.5, b + 0.5); g.lineTo(e + 1.5, b + 0.5); g.stroke(); g.strokeRect(f - 0.8, b - 1.5, 2.2, 2.2); g.strokeRect(f - 1.5, b - 0.8, 2.2, 2.2); }
  };
  const strip = (p) => { p.bg(OBODY); const u = (x) => 50 + (((x - 370) / 5) * 100) / p.w; p.k([261, 371, 479].map(u), 52, { d: 17.4, h: 13.5, c: '#1b1c1f', ticks: 0, shape: 'skirt', line: 0 }); };
  const deck = (p) => {
    p.bg(OBODY); p.ink = OINK; const o = onto(p, OP, 69.4, 126), g = p.g; multistomp(o, g, 238, 505, 442, 24, OINK); o.fit('MS-70CDR', 278, 473, 115, 14, OINK, '800'); ['Chorus', 'Delay', 'Reverb'].forEach((s, i) => { p.txt(s, o.X(450), o.Y(474 + i * 18.2), 4.7, { c: OINK, w: 750, st: 'normal', a: 'left' }); });
    const [x, y] = o.at(370, 590), m = p.at(x, y); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(x, y, 18.2, 0, 7); g.fill(); p.solid.add(lathe([[17.4, 0], [17.4, 1.6], [16.6, 2.4], [11.4, 2.8], [10.8, 2], [10.8, 0]], 48), m, rgb('#17181b')); for (const t of [0.785, 2.356, 3.927, 5.498]) p.solid.add(cham(0.5, 6, 0.4, 0.05), p.at(x, y, t).multiply(M(0, 14, 2.3)), rgb('#050506'));
    p.metal.add(lathe([[10.6, 0], [10.6, 2.2], [9.4, 3.8], [6.4, 4.4], [6, 3]], 40), m, rgb('#c9ced4')); p.metal.add(lathe([[5.7, 3], [5.7, 11.4], [5, 12.2], [0, 12.6]], 32), m, rgb('#e6e9ec')); p.led(o.X(289), o.Y(511), '#ff3b36', true, 2);
    const box = (u, v, k = 1, n = 1) => { const [a, b] = o.at(u, v); g.strokeStyle = g.fillStyle = OINK; g.lineWidth = 0.4; for (let i = n - 1; i >= 0; i--) { g.fillStyle = OBODY; g.beginPath(); g.roundRect(a - 1.8 * k + i * 0.6, b - 1.9 * k - i * 0.6, 3.6 * k, 3.8 * k, 0.5); g.fill(); g.stroke(); } g.fillStyle = OINK; g.beginPath(); g.moveTo(a - 1.7 * k, b); g.lineTo(a + 1.7 * k, b); g.stroke(); for (const q of [-0.8, 0, 0.8]) g.fillRect(a + q * k - 0.2, b - 1.2 * k, 0.5, 0.5); g.beginPath(); g.arc(a, b + 0.95 * k, 0.45, 0, 7); g.stroke(); };
    box(370, 484, 1.1, 3); box(370, 700, 1.1, 3); for (const [a, b, c] of [[241, 262, 222], [476, 498, 517]]) { box(a, 590); box(b, 590); const [e, f] = o.at(c, 589); g.fillStyle = OINK; g.beginPath(); g.arc(e, f, 1.4, 0, 7); g.fill(); g.fillStyle = OBODY; g.fillRect(e - 0.85, f - 0.2, 1.7, 0.4); g.fillRect(e - 0.2, f - 0.85, 0.4, 1.7); }
    for (const [a, s] of [[287, '♪'], [452, 'Y']]) { p.dot(o.X(a), o.Y(675), 2.7, OINK); const [e, f] = o.at(a, 675); g.strokeStyle = g.fillStyle = OBODY; g.lineWidth = 0.55; g.beginPath(); if (s === 'Y') { g.moveTo(e, f + 1.7); g.lineTo(e, f + 0.2); g.moveTo(e - 0.9, f - 1.6); g.lineTo(e - 0.9, f - 0.6); g.quadraticCurveTo(e - 0.8, f + 0.2, e, f + 0.2); g.quadraticCurveTo(e + 0.8, f + 0.2, e + 0.9, f - 0.6); g.lineTo(e + 0.9, f - 1.6); g.stroke(); } else { g.moveTo(e + 0.2, f + 1); g.lineTo(e + 0.2, f - 1.6); g.lineTo(e + 1.2, f - 0.4); g.stroke(); g.beginPath(); g.ellipse(e - 0.4, f + 1, 0.8, 0.6, -0.3, 0, 7); g.fill(); } }
  };
  return { size: [77.5, D, 45, 47.4], tall: 58.5, verified: true, opt: { body: OBODY, ppm: 12, solid: zoomCase({ D, body: OBODY, hs, jacks: [2, 2] }), rear: (p) => p.dot(50, 40, 5, '#0a0a0b').ring(50, 40, 4.6, '#2c2d31', 0.5).dot(50, 40, 1, '#8d9092').txt('DC 9V', 50, 58, 3, { c: OINK }).box(70, 38, 78, 43, { f: '#050506', r: 0.4 }).txt('USB', 74, 50, 2.6, { c: OINK }), rearWidth: ZW, deck: [47.5, 3, 44.1, 48, 69.6], faces: [{ deck: [38.7, 53, 44.5, 68, 69.6], draw: strip }, { deck: [47.1, 69.4, 42.5, 126, 69.6], draw: deck }] }, draw };
};

const LR = ['L|MONO', 'R'], ZOOMS = {
  'zoom-ms-70cdr-plus': plus('MS-70CDR+', { body: '#2a80cf', ink: '#0e1a28', lcd: '#63e0a4', dark: '#1d6a50', look: 'pedal', lines: ['HD HALL', 'REVERB'], L: LR, R: LR }),
  'zoom-ms-70cdr': first(),
  'zoom-ms-50g-plus': plus('MS-50G+', { body: '#d9dde0', lcd: '#ff8d92', dark: '#a02243', look: 'pedal', lines: ['KRAMPUS', 'DRIVE'], L: LR, R: ['INPUT'], ledc: '#ffa52e' }),
  'zoom-ms-60b-plus': plus('MS-60B+', { body: '#c4262b', lcd: '#ffb0ae', dark: '#b23a48', look: 'box', lines: ['CLEAR', 'DRIVER', 'PREAMP'], L: LR, R: ['INPUT'] }),
  'zoom-ms-200d-plus': plus('MS-200D+', { body: '#dfbf2b', lcd: '#f6e39a', dark: '#5f4d1c', glow: 0.34, look: 'box', lines: ['TS DRIVE'], L: ['OUTPUT'], R: ['INPUT'] }),
  'zoom-ms-80ir-plus': plus('MS-80IR+', { body: '#17181b', ink: '#c3c7cb', lcd: '#dc7bf2', dark: '#5a1f86', look: 'amp', L: ['♫|L/MONO', 'R'], R: LR, gold: 1, sides: '#cbb88b', bar: '#a9adb1', barInk: '#17181b' }),
  'zoom-ms-90lp-plus': plus('MS-90LP+', { body: '#2f8f22', lcd: '#d9dfe8', dark: '#5a3a46', glow: 0.3, look: 'loop', L: LR, R: LR, knobs: ['MEMORY', 'LOOP FX', 'RHYTHM', 'MENU'], pads: 'loop', note: 'REC/PLAY' }),
};

// ---------------------------------------------------------------- Behringer compact series
const BW = 67.6, BD = 123, BF = BD / 2;
/** outline seen from above, origin in the middle of its rear edge, y to the rear; the front edge bulges by q mm */
const plan = (w, l, r, q, r2 = r) => { const s = new THREE.Shape(), a = w / 2; s.moveTo(-a + r, 0); s.lineTo(a - r, 0); s.quadraticCurveTo(a, 0, a, -r); s.lineTo(a, -l + q + r2); s.quadraticCurveTo(a, -l + q, a - r2, -l + q * 0.62); s.quadraticCurveTo(0, -l - q * 0.55, -a + r2, -l + q * 0.62); s.quadraticCurveTo(-a, -l + q, -a, -l + q + r2); s.lineTo(-a, -r); s.quadraticCurveTo(-a, 0, -a + r, 0); return s; };
const flat = (y, s) => new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, s - BF);
const TILT = Math.atan((48 - 38) / 78), tread = (y, s) => new THREE.Matrix4().makeRotationX(-Math.PI / 2 + TILT).setPosition(0, y, s - BF);
const compact = (body, outs, ins) => ({ solid, metal }) => {
  const C = rgb(body), I = new THREE.Matrix4(), z = (s) => s - BF;
  solid.add(slab(plan(BW - 1, BD - 1, 3, 5, 9), 17, 1.4), flat(2, 0), C); solid.add(slab(plan(BW - 6, BD - 6, 3, 5, 9), 1.8, 0.2), flat(0.2, 3), rgb('#0d0d0e'));
  solid.add(extrudeProfile([[z(112), 3], [z(112), 18.4], [z(50), 34], [z(42), 36.6], [z(1.5), 37.6], [z(0), 36], [z(0), 3]], BW - 1, -(BW - 1) / 2, 1.2), I, C);
  solid.add(extrudeProfile([[z(108), 18], [z(108), 27], [z(44), 40], [z(44), 34]], BW - 9, -(BW - 9) / 2, 0.4), I, rgb(body, 0.55)); // what shows in the gap below the treadle
  solid.add(slab(plan(BW, 79.2, 4, 5, 9), 13, 1.5), tread(48 - 13 * Math.cos(TILT), 43.2 - 13 * Math.sin(TILT)), C);
  for (const k of [-1, 1]) {
    solid.add(discGeo(4.4, 0.6), side(k, BW / 2 - 0.3, 38.6, z(49)), C); solid.add(discGeo(2.1, 1), side(k, BW / 2 - 0.2, 38.8, z(49)), rgb('#141416'));
    for (const s of [56, 74].slice(0, k < 0 ? outs : ins)) { const m = side(k, BW / 2 - 0.6, s > 60 ? 14.4 : 16, z(s)); solid.add(lathe([[5.6, 0], [5.6, 1.6], [5, 2.2], [3.9, 2.2], [3.9, 0.4]]), m, rgb('#141416')); metal.add(ringGeo(4, 2.9, 2.4), m, rgb('#cfd2d5')); solid.add(discGeo(3, 0.2), m.clone().multiply(lift(0.6)), rgb('#030304')); }
  }
  { const m = side(1, BW / 2 - 0.6, 18, z(38)); solid.add(cham(9.4, 10.6, 1.2, 0.3), m, rgb('#121214')); solid.add(discGeo(3.2, 0.15), m.clone().multiply(lift(1.15)), rgb('#020203')); metal.add(discGeo(0.8, 0.3), m.clone().multiply(lift(1.2)), rgb('#c9ccce')); }
};
/** the Behringer ear in its triangle, in relief: middle of the foot of the triangle at x, y; w mm wide */
const ear = (g, x, y, w, c) => { g.save(); g.translate(x, y); g.scale(w / 100, w / 100); g.strokeStyle = c; g.lineWidth = 3.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-2, -80); g.quadraticCurveTo(0, -83, 2, -80); g.lineTo(48, -5); g.quadraticCurveTo(50, 0, 44, 0); g.lineTo(-44, 0); g.quadraticCurveTo(-50, 0, -48, -5); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-22, -14); g.bezierCurveTo(14, -6, 26, -48, 8, -54); g.bezierCurveTo(-4, -58, -12, -40, -10, -34); g.bezierCurveTo(-8, -26, 0, -36, -2, -42); g.stroke(); g.restore(); };
const PL = '#131417', KN = { c: '#2c2d31', ticks: 0, shape: 'pin' };
const compactPedal = (v) => {
  const { cal, body, ink = '#17181a', title, id, outs, ins, ctl, plate = 1, badge } = v;
  const draw = (p) => {
    p.bg(body); p.ink = '#d9dcdf'; const o = onto(p, cal, 1.5, 42), g = p.g; if (plate) { p.path(g, p.w / 2 - 32, 0.6, 64, 36.4, 2.6); g.fillStyle = PL; g.fill(); }
    const B = { w: 750, st: 'normal' }, t = (s, x, y, size = 2.5, q) => p.txt(s, o.X(x), o.Y(y), size, { ...B, ...q });
    ctl({ p, o, g, t, k: (x, y, s, name, lo, hi, { small, dy, turn = -145 } = {}) => { const d = small ? 10 : 12.7; p.ring(o.X(x), o.Y(y), d / 2 + 0.6, body, 0.7); p.k(o.X(x), o.Y(y), { ...KN, d, h: small ? 14.5 : 16, turn }); if (name) t(name, x, y - (dy || 9) * cal.k, 2.75); if (lo) for (const [q, w] of [[-4, lo], [4, hi]]) { p.dot(o.X(x + q * cal.k), o.Y(y + (d / 2 + 1.4) * cal.k), 0.42, p.ink); t(w, x + q * 1.05 * cal.k, y + (d / 2 + 3.6) * cal.k, 2.2); } }, led: (x, y, c, s = 'ON/BATT') => { p.dot(o.X(x), o.Y(y), 2, '#08080a'); p.led(o.X(x), o.Y(y), c, true, 1.5, null, 0.9); if (s) t(s, x, y - 3.3 * cal.k, 2.15); } });
  };
  const top = (p) => {
    const g = p.g, u = (x) => 50 + (x * 100) / p.w, w = (s) => (s * 100) / p.l, T = (s, x, y, W, cap, c, f) => { g.save(); g.font = `${f} 10px ${FONT}`; g.translate(p.w / 2 + x, y); g.scale(W / g.measureText(s).width, cap / 6.86); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(s, 0, 3.43); g.restore(); };
    const port = (s, y, r) => p.txt(s, r ? u(31.4) : u(-31.4), w(y), 3.3, { c: ink, w: 750, st: 'semi-expanded', a: r ? 'right' : 'left' }); port(outs[0], 5); port(ins[0], 5, 1); if (outs[1]) port(outs[1], 24.6); if (ins[1]) port(ins[1], 24.6, 1);
    p.box(u(-31.2), w(8), u(31.2), w(21.4), { s: ink, lw: 0.38, r: 1.4 }); title.forEach(([s, W], i) => T(s, 0, 11.6 + i * 6.2, W, 4.2, ink, '650 semi-expanded'));
    const bw = 20; p.box(u(-bw / 2), w(24.4), u(bw / 2), w(30), { f: badge || ink, r: 0.9 }); T(id, 0, 27.2, 17, 3.7, badge ? body : v.on || body, '700');
    // rubber pad with the emblem in relief
    const px = p.w / 2, y0 = 32.4, RB = '#1c1d20', EM = '#33353a', s = new THREE.Shape(), a = 31, L = 43.4; s.moveTo(-a + 5, -1.6); s.quadraticCurveTo(0, 1.6, a - 5, -1.6); s.quadraticCurveTo(a, -2.6, a, -7.6); s.lineTo(a, -L + 9); s.quadraticCurveTo(a, -L + 4, a - 5, -L + 2.8); s.quadraticCurveTo(0, -L - 2.6, -a + 5, -L + 2.8); s.quadraticCurveTo(-a, -L + 4, -a, -L + 9); s.lineTo(-a, -7.6); s.quadraticCurveTo(-a, -2.6, -a + 5, -1.6);
    p.solid.add(slab(s, 2, 0.8), p.at(px, y0), rgb(RB)); g.fillStyle = RB; g.fillRect(px - 20, y0 + 6, 40, 32); g.save(); g.shadowColor = '#000'; g.shadowOffsetY = 4; g.shadowBlur = 3; ear(g, px, y0 + 27.6, 26, EM); g.restore(); p.word(px, y0 + 33.2, 34, EM, 0.11); p.tops.push([px, y0 + 21.6, 38, 30.4, 2.03]);
  };
  return { size: [70, BD, 37, 38], tall: 54, verified: true, opt: { body, ppm: 12, solid: compact(body, outs.length, ins.length), deck: [37.75, 1.5, 36.75, 42, BW - 2], faces: [{ deck: [48.15, 43.4, 38.15, 121, BW - 1], clear: 1, draw: top }] }, draw };
};
/** round FX or mode selector with names around it: [angle in degrees, text, dx, dy, align] in mm */
const modes = ({ p, o, g, t }, x, y, list) => { const [a, b] = o.at(x, y); g.strokeStyle = p.ink; g.lineWidth = 0.4; list.forEach(([d, s, dx, dy, al], i) => { const q = ((d - 90) * Math.PI) / 180; g.beginPath(); g.arc(a, b, 7.6, q - 0.36, q + 0.36); g.stroke(); g.beginPath(); g.moveTo(a + Math.cos(q) * 7.6, b + Math.sin(q) * 7.6); g.lineTo(a + Math.cos(q) * 8.7, b + Math.sin(q) * 8.7); g.stroke(); p.txt(s, ((a + dx) * 100) / p.w, ((b + dy) * 100) / p.l, 1.95, { w: 700, st: 'semi-condensed', a: al }); }); };
const sw = (c, x, y, h, list) => { c.p.box(c.o.X(x) - 3.4, c.o.Y(y - h / 2), c.o.X(x) + 3.4, c.o.Y(y + h / 2), { f: '#020203', s: '#000' }); c.p.slide(c.o.X(x), c.o.Y(y), { w: 3.6, h: h / c.o.k0, c: '#1c1d20' }); list.forEach(([s, yy, X]) => c.p.txt(s, c.o.X(X), c.o.Y(yy), 2.2, { w: 750, st: 'normal', a: 'left' })); };
const four = (names, ranges, xs, y, led, lx, ly) => (c) => { names.forEach((n, i) => c.k(xs[i], y, 0, n, ...ranges[i])); c.led(lx, ly, led); };
const MM = ['MIN', 'MAX'], LH = ['LO', 'HI'];

const COMPACTS = {
  'behringer-fx600': compactPedal({ cal: { cx: 211.5, y0: 8, k: 5.84 }, body: '#b4bac6', ink: '#9b2f33', on: '#d5d9e2', id: 'FX600', title: [['DIGITAL', 26.6], ['MULTI-FX', 29.4]], outs: ['OUT A', 'OUT B'], ins: ['IN A', 'IN B'], ctl: (c) => { [69, 164, 257].forEach((x, i) => c.k(x, 125, 0, ['LEVEL', 'PAR 1', 'PAR 2'][i], ...MM)); c.led(209, 43, '#e9e63c'); modes(c, 351, 125, [[-60, 'PHASER', -8.4, -7.8, 'right'], [-18, 'CHORUS', -1.4, -9.8, 'center'], [38, 'FLANGER', 1.6, -12, 'center'], [-118, 'DELAY', -8, 5.8, 'right'], [-168, 'TREMOLO', -2.4, 10.4, 'center'], [150, 'PITCH SHIFTER', -0.6, 12.6, 'center']]); c.k(351, 125, 0, '', '', '', { turn: 188 }); c.t('FX', 351, 36, 2.8); } }),
  'behringer-sf300': compactPedal({ cal: { cx: 635.5, y0: 12, k: 5.55 }, body: '#f0692c', id: 'SF300', title: [['SUPER', 20.6], ['FUZZ', 15.6]], outs: ['OUT'], ins: ['IN'], ctl: (c) => { c.k(500, 97, 0, 'LEVEL', ...MM, { turn: 150 }); c.k(589, 95, 0, 'TREBLE', 'CUT', 'BOOST', { small: 1, turn: 150, dy: 8.2 }); c.k(677, 97, 0, 'GAIN', ...MM, { turn: 148 }); c.k(589, 179, 0, 'BASS', 'CUT', 'BOOST', { small: 1, turn: 150, dy: 7.2 }); c.led(634, 48, '#ffb03a'); c.t('MODE', 751, 48, 2.75); c.o.k0 = 5.55; sw(c, 752, 113, 64, [['FUZZ 1', 87, 767], ['FUZZ 2', 111, 767], ['BOOST', 135, 767]]); } }),
  'behringer-to800': compactPedal({ cal: { cx: 1064, y0: 31, k: 4.7 }, body: '#3fc64d', id: 'TO800', title: [['VINTAGE', 29.4], ['TUBE OVERDRIVE', 57.6]], outs: ['OUT'], ins: ['IN'], ctl: (c) => { c.k(983, 102, 0, 'DRIVE', ...MM, { turn: -150 }); c.k(1062, 149, 0, 'TONE', ...LH); c.k(1139, 100, 0, 'LEVEL', ...MM, { turn: -150 }); c.led(1062, 61, '#ff3a3a'); } }),
  'behringer-dr600': compactPedal({ cal: { cx: 205, y0: 8, k: 5.89 }, body: '#bcc2d6', ink: '#2f67cf', on: '#e4e8f6', id: 'DR600', title: [['DIGITAL', 26.6], ['REVERB', 25.4]], outs: ['OUT A', 'OUT B'], ins: ['IN A', 'IN B'], ctl: (c) => { c.k(67, 128, 0, 'LEVEL', ...MM); c.k(162, 128, 0, 'TONE', ...LH); c.k(256, 128, 0, 'TIME', ...MM); c.led(209, 45, '#f0dc3a'); modes(c, 351, 126, [[-62, 'HALL', -8.2, -7.4, 'right'], [-22, 'PLATE', -1.6, -9.8, 'center'], [34, 'SPRING', 2, -12, 'center'], [-124, 'GATE', -7.4, 8.2, 'right'], [-170, 'ROOM', -1.4, 10.6, 'center'], [146, 'MODULATE', 0.6, 12.8, 'center']]); c.k(351, 126, 0, '', '', '', { turn: 205 }); c.t('MODE', 351, 38, 2.75); } }),
  'behringer-um300': compactPedal({ cal: { cx: 635.5, y0: 12, k: 5.55 }, body: '#e2375a', id: 'UM300', title: [['ULTRA', 20.4], ['METAL', 20.6]], outs: ['OUT'], ins: ['IN'], ctl: (c) => { c.k(494, 95, 0, 'DIST', ...MM, { turn: -165 }); c.k(589, 92, 0, 'HIGH', '-15', '+15', { small: 1, turn: 180, dy: 7.8 }); c.k(682, 92, 0, 'MID', '-15', '+15', { small: 1, turn: 180, dy: 7.8 }); c.k(777, 95, 0, 'LEVEL', ...MM, { turn: -165 }); c.k(589, 172, 0, 'LOW', '-15', '+15', { small: 1, turn: -165, dy: 6.9 }); c.k(682, 172, 0, 'FREQ', '200', '5K', { small: 1, turn: -165, dy: 6.9 }); c.led(635, 48, '#ffb03a'); c.p.line([[c.o.X(642), c.o.Y(110)], [c.o.X(637), c.o.Y(110)], [c.o.X(637), c.o.Y(188)], [c.o.X(642), c.o.Y(188)]]); } }),
  'behringer-nr300': compactPedal({ cal: { cx: 638.5, y0: 8, k: 5.84 }, body: '#dbe2e2', id: 'NR300', title: [['NOISE', 21], ['REDUCER', 29.8]], outs: ['OUT', 'SEND'], ins: ['IN', 'RETURN'], ctl: (c) => { c.t('MODE', 513, 75, 2.75); c.o.k0 = 5.84; sw(c, 511, 127, 68, [['MUTE', 115, 536], ['REDUCTION', 139, 536]]); c.k(684, 126, 0, 'THRESH', ...MM, { turn: 145 }); c.k(779, 126, 0, 'DECAY', ...MM, { turn: 145 }); c.led(684, 52, '#ffad33', 'MUTE/BATT'); c.led(778, 52, '#ff3f35', 'REDUCTION'); } }),
  'behringer-uc200': compactPedal({ cal: { cx: 1060.5, y0: 31, k: 4.9 }, body: '#f5a62e', id: 'UC200', title: [['ULTRA', 20.6], ['CHORUS', 28.4]], outs: ['OUT A', 'OUT B'], ins: ['IN'], ctl: four(['LEVEL', 'TONE', 'RATE', 'DEPTH'], [MM, LH, MM, MM], [943, 1023, 1102, 1182], 130, '#ffa63c', 1063, 63) }),
  'behringer-eq700': compactPedal({ cal: { cx: 206, y0: 27, k: 4.59 }, body: '#e3b044', plate: 0, id: 'EQ700', title: [['GRAPHIC', 30.4], ['EQUALIZER', 37]], outs: ['OUT'], ins: ['IN'], ctl: ({ p, o, g, t }) => {
    p.ink = '#17181a'; [91, 123, 156, 189, 221, 253, 286, 328].forEach((x, i) => { const u = o.X(x), [a, b] = o.at(x, 143); p.txt(['100', '200', '400', '800', '1.6k', '3.2k', '6.4k', 'LEVEL'][i], u, o.Y(42), 1.95, { w: 750, st: 'semi-condensed' }); p.box(o.X(x - 12), o.Y(49.6), o.X(x + 12), o.Y(51), { f: p.ink }); p.box(o.X(x - 8), o.Y(78), o.X(x + 8), o.Y(207), { f: '#0d0d0e', r: 0.4 }); if (i < 7) for (const y of [90, 117, 143, 169, 195]) p.box(o.X(x + 11), o.Y(y - 0.9), o.X(x + (i === 6 ? 16 : 20)), o.Y(y + 0.9), { f: p.ink });
      const k = p.at(a, b + (i % 3 ? 0.4 : -0.3)), up = (z) => k.clone().multiply(lift(z)); p.solid.add(cham(1.6, 4, 7, 0.3), k, rgb('#111113')); p.solid.add(lathe([[2.6, 0], [2.6, 2.2], [2, 3], [0, 3]], 20), up(6).multiply(new THREE.Matrix4().makeScale(1.05, 1.75, 1)), rgb('#1b1c1f')); p.solid.add(cham(4.4, 0.55, 0.3, 0.05), up(8.95), rgb('#f1f1ee')); });
    for (const [x, q] of [[70, 'right'], [343, 'left']]) for (const [s, y] of [['+15', 89], ['0', 135], ['–15', 182]]) t(s, q === 'right' ? 77 : 341, y, 2, { a: q }); p.box(o.X(305), o.Y(88), o.X(306.6), o.Y(184), { f: p.ink }); p.led(o.X(304), o.Y(63), '#ff4238', true, 1.6); } }),
  'behringer-hm300': compactPedal({ cal: { cx: 634.5, y0: 23, k: 5.31 }, body: '#d61f6d', id: 'HM300', title: [['HEAVY', 21.8], ['METAL', 22]], outs: ['OUT'], ins: ['IN'], ctl: four(['LEVEL', 'LOW', 'MID', 'DIST'], [MM, LH, LH, MM], [502, 590, 678, 765], 134, '#ff9a33', 635, 58) }),
  'behringer-cs400': compactPedal({ cal: { cx: 1060.5, y0: 38, k: 5.04 }, body: '#3a9aa4', ink: '#f1f6f6', id: 'CS400', title: [['COMPRESSOR', 46.8], ['SUSTAINER', 36.2]], outs: ['OUT'], ins: ['IN'], ctl: four(['LEVEL', 'TONE', 'ATTACK', 'SUSTAIN'], [MM, LH, MM, MM], [937, 1019, 1102, 1184], 143, '#f3d43a', 1061, 72) }),
};

export const PEDALS = { ...ZOOMS, ...COMPACTS };
/** sockets for the cables, in mm: [side, distance from the rear, height]; side -1 = left (outputs), 1 = right (inputs), 0 = back */
export const PEDAL_PORTS = (id) => (id.startsWith('zoom-') ? { half: 36.5, out: [[-1, 21.8, 18.3], [-1, 43.5, 18.3]], in: [[1, 21.8, 18.3], [1, 43.5, 18.3]], power: [0, 0, 30], midi: [0, 0, 33] } : { half: 33.4, out: [[-1, 56, 16], [-1, 74, 14.4]], in: [[1, 56, 16], [1, 74, 14.4]], power: [1, 38, 18] });
