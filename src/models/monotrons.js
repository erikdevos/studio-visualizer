// Korg monotron, monotron DELAY, monotron DUO and monotribe, laid out from the straight-on photos on korg.com. x and y are positions in those photos.
import * as THREE from 'three';
import { cached, cham, chase, discGeo, extrudeProfile, fluteGeo, beat, lfo, quadGeo, rgb, slabGeo, steady } from './kit.js';
import { plan } from './replicas.js';

const I = new THREE.Matrix4(), stand = (x, y, z) => { const m = new THREE.Matrix4().makeRotationX(-Math.PI / 2); m.setPosition(x, y, z); return m; };
const quad = (B, c, a, b, d, e) => { const V = (q) => new THREE.Vector3(...q), n = V(b).sub(V(a)).cross(V(d).sub(V(a))).normalize(), P = n.y < 0 ? [a, d, b, a, e, d] : [a, b, d, a, d, e]; if (n.y < 0) n.negate(); B.add({ pos: new Float32Array(P.flat()), nor: new Float32Array(P.flatMap(() => [n.x, n.y, n.z])) }, I, rgb(c)); };

/** the wide square lettering of both names, W x H mm around x, y (mm) */
const LET = { m: [2.3, [[0, 1], [0, 0], [2.3, 0], [2.3, 1]], [[1.15, 0], [1.15, 1]]], n: [1.7, [[0, 1], [0, 0], [1.7, 0], [1.7, 1]]], o: [1.7, 'o'], t: [1.15, [[0.3, -0.42], [0.3, 1], [1.15, 1]], [[-0.1, 0], [1.1, 0]]], r: [1.05, [[0, 1], [0, 0], [1.05, 0]]], i: [0, [[0, 0], [0, 1]], [[0, -0.46], [0, -0.3]]], b: [1.7, 'o', [[0, -0.46], [0, 0.6]]], e: [1.7, [[0.1, 0.52], [1.7, 0.52], [1.7, 0], [0, 0], [0, 1], [1.65, 1]]] };
const mark = (p, word, x, y, W, H, c, lw) => {
  const g = p.g, gap = 0.55, L = [...word].map((q) => LET[q]), T = L.reduce((s, q) => s + q[0] + gap, -gap), kx = (W - lw) / T, ky = H - lw; let o = x - W / 2 + lw / 2; const y0 = y - ky / 2; g.save(); g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'butt'; g.lineJoin = 'round';
  for (const [w, ...S] of L) { for (const s of S) if (s === 'o') { p.path(g, o, y0, w * kx, ky, ky * 0.3); g.stroke(); } else p.round(s.map(([a, b]) => [o + a * kx, y0 + b * ky]), ky * 0.3); o += (w + gap) * kx; } g.restore();
};
const phones = (g, x, y, k, c, lw = 0.45) => { g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = g.fillStyle = c; g.lineWidth = lw / k; g.beginPath(); g.arc(0, 0, 1.25, Math.PI * 0.86, Math.PI * 2.14); g.stroke(); g.fillRect(-1.45, 0.35, 0.75, 1.25); g.fillRect(0.7, 0.35, 0.75, 1.25); g.restore(); };
/** small knob; a lit one is clear plastic with the lamp of the LFO inside */
const pot = (p, u, v, lit, m) => {
  p.dot(u, v, 4.2, '#050506'); if (!lit) { p.k(u, v, { d: 6.8, h: 10.4, c: '#17181a', shape: 'pin', ticks: 0, ink: '#55575b' }); return; }
  const [c, glow] = lit, M = p.at(p.X(u), p.Y(v)), h = 10.4; p.solid.add(fluteGeo('mono-lit', [[3.3, 0.4], [3.3, h * 0.3, 1], [3.05, h * 0.92, 1], [2.6, h], [0, h]], 14), M, rgb(c));
  p.lamps.add(fluteGeo('mono-lit2', [[3.36, 0.4], [3.36, h * 0.3, 1], [3.11, h * 0.92, 1], [2.66, h + 0.05], [0, h + 0.05]], 14), M, rgb(glow, 0.62), 0, m(0, 0.8)); p.lamps.add(quadGeo(8), M.clone().multiply(p.lift(0.3)), rgb(glow), 1, m(0, 0.8), 8);
};
const slot = (p, u, v, w, h, pos) => { const x = p.X(u), y = p.Y(v), H = h * 0.44, d = (pos - 0.5) * (h - H - 0.8); p.path(p.g, x - w / 2, y - h / 2, w, h, 0.4); p.g.fillStyle = '#030304'; p.g.fill(); p.solid.add(cham(w * 0.72, H, 2.6, 0.3), p.at(x, y + d), rgb('#232427')); for (const q of [-0.3, 0, 0.3]) p.solid.add(cham(w * 0.72, 0.45, 0.4, 0.05), p.at(x, y + d + H * q).multiply(p.lift(2.5)), rgb('#5b5d61')); };

// ---------------------------------------------------------------- monotrons
// One case for all three: a shell that wraps around the sides and the bottom, a top that steps down towards you, and a sunken ribbon.
// z runs from the rear edge, in mm
const S = [120, 72, 12.6, 17], F = S[1] / 2, CH = 3, W = S[0] - CH * 2, Z = { up: 46.4, low: 49, out: [51.2, 66.8], flo: [53.6, 64.4] }, RX = { out: [17.1, 103.3], flo: [19.6, 100.8] }, DEP = 2.3;
const top = (z) => 14.8 - ((z - Z.low) * 2.2) / (S[1] - Z.low), px = (v) => v - S[0] / 2, pz = (v) => v - F;
const tub = (key, w, r, y0, y1, d) => cached(`mono-${key}`, () => { const s = new THREE.Shape(), a = w / 2; s.moveTo(-a, y1); s.lineTo(-a, y0 + r); s.absarc(-a + r, y0 + r, r, Math.PI, Math.PI * 1.5, false); s.lineTo(a - r, y0); s.absarc(a - r, y0 + r, r, -Math.PI / 2, 0, false); s.lineTo(a, y1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g; });
const shell = (o) => ({ solid }) => {
  const B = rgb(o.body), flat = (pts, w, x, b = 0.02) => solid.add(extrudeProfile(pts.map(([z, y]) => [pz(z), y]), w, x, b), I, B), D = S[1], x0 = px(CH), y0 = 9.9;
  solid.add(tub('shell', S[0], 10, 0.9, y0 - 0.1, D), I, rgb(o.shell)); solid.add(tub('in', W, 7, 3.4, y0, D + 0.3), I, rgb(o.under));
  for (const x of [px(0), px(S[0] - CH)]) solid.add(extrudeProfile([[F, y0 - 0.1], [F, top(D) + 0.7], [pz(Z.low), top(Z.low) + 1.6], [pz(Z.up - 8), 18.2], [-F, 17.2], [-F, y0 - 0.1]], CH, x, 0.5), I, rgb(o.shell));
  flat([[Z.low, y0 - 0.1], [Z.low, top(Z.low)], [Z.up, 17.8], [0.9, 17], [-0.1, 16], [-0.1, y0 - 0.1]], W, x0); // upper part with the step
  flat([[Z.out[0], 9], [Z.out[0], top(Z.out[0])], [Z.low - 0.2, top(Z.low)], [Z.low - 0.2, 9]], W, x0); flat([[D + 0.1, 9], [D + 0.1, top(D) - 1], [D - 1, top(D - 1)], [Z.out[1], top(Z.out[1])], [Z.out[1], 9]], W, x0);
  const side = [[Z.out[1], 9], [Z.out[1], top(Z.out[1])], [Z.out[0], top(Z.out[0])], [Z.out[0], 9]]; flat(side, RX.out[0] - CH, x0); flat(side, S[0] - CH - RX.out[1], px(RX.out[1]));
  flat([[Z.out[1] + 0.1, 9], [Z.out[1] + 0.1, top(Z.out[1]) - DEP - 0.02], [Z.out[0] - 0.1, top(Z.out[0]) - DEP - 0.02], [Z.out[0] - 0.1, 9]], W - 1, x0 + 0.5); // floor under the ribbon
  const P = (x, z, dn) => [px(x), top(z) - (dn ? DEP : 0), pz(z)], [a, b] = RX.out, [c, d] = RX.flo, [e, f] = Z.out, [h, k] = Z.flo; // sloping walls of the recess
  quad(solid, o.wall, P(a, e), P(b, e), P(d, h, 1), P(c, h, 1)); quad(solid, o.wall, P(a, f), P(b, f), P(d, k, 1), P(c, k, 1)); quad(solid, o.wall, P(a, e), P(a, f), P(c, k, 1), P(c, h, 1)); quad(solid, o.wall, P(b, e), P(b, f), P(d, k, 1), P(d, h, 1));
  solid.add(cached('mono-wheel', () => new THREE.CylinderGeometry(6, 6, 2, 40)), new THREE.Matrix4().makeTranslation(px(31.6), 8.9, -F + 5), rgb('#2c2d30')); // volume wheel
  if (o.button) solid.add(discGeo(1.75, 1), new THREE.Matrix4().makeRotationY(Math.PI).setPosition(px(10.6), 11.3, -F - 0.1), rgb(o.button));
  for (const x of [22, 98]) for (const z of [12, 60]) solid.add(cham(9, 6, 1, 0.2), stand(px(x), 0, pz(z)), rgb('#0c0c0d'));
};
/** back, seen from behind; x and y as in the photo of the DELAY */
const rear = (o) => (q) => {
  const X = (x) => (((x - 100) / 8.33 - 2) * 100) / 116, Y = (y) => ((16.2 - (515 - y) / 8.33) * 100) / 12.4;
  if (o.under !== o.body) q.box(X(126), Y(378), X(1074), Y(433), { f: o.body }); q.line([[X(128), Y(433)], [X(1072), Y(433)]], '#050506', 0.25);
  for (const x of [173, 215]) q.box(X(x - 9), Y(403), X(x + 9), Y(427), { f: '#030304' });
  for (const x of [522, 615]) q.dot(X(x), Y(433), 2.75, '#0a0a0b').ring(X(x), Y(433), 2.45, '#5f6165', 0.5).dot(X(x), Y(433), 1.75, '#000').ring(X(x), Y(433), 1.75, '#8b8e92', 0.25);
  q.box(X(792), Y(432), X(891), Y(456), { f: '#030304', r: 0.8 }); q.box(X(802), Y(436), X(881), Y(447), { f: '#2c2d30' }); for (let i = 0; i < 26; i++) q.line([[X(803 + i * 3.05), Y(436)], [X(803 + i * 3.05), Y(447)]], '#111214', 0.14);
  if (o.button) q.box(X(996), Y(402), X(1031), Y(440), { f: '#050506', r: 1.4 }); if (o.trim) { q.box(X(995), Y(401), X(1034), Y(438), { f: '#1d4f92', r: 1.8 }).dot(X(1015), Y(419), 1.45, '#aeb2b6'); for (const a of [0.4, 1.97]) { const g = q.g, x = q.X(X(1015)), y = q.Y(Y(419)); g.strokeStyle = '#2b2d30'; g.lineWidth = 0.45; g.beginPath(); g.moveTo(x - Math.cos(a) * 1.3, y - Math.sin(a) * 1.3); g.lineTo(x + Math.cos(a) * 1.3, y + Math.sin(a) * 1.3); g.stroke(); } }
};
/** what is moulded into every top: the words at the rear edge, the raised panel and the loudspeaker slots */
const top3 = (p, o) => {
  const P = plan(p, 73, 36.3, W * 9.36, p.l * 9.17, { bg: o.body, ink: o.ink }), { X, Y, at, g, ln } = P;
  const low = o.low, hi = o.hi; for (const [dx, c] of [[0.14, low], [0, hi]]) { g.save(); g.translate(dx, dx); ln([[289, 66], [354, 51], [354, 66], [289, 66]], 0.22, c); p.txt('vol', X(379), Y(58), 3.1, { c, w: 600, st: 'normal' }); p.txt('aux', X(589), Y(58), 3.1, { c, w: 600, st: 'normal' }); phones(g, ...at(691, 55), 0.95, c, 0.38); g.restore(); }
  const edge = [[121, 435], [121, 107], [129, 99], [563, 99], [703, 258], [1088, 258], [1096, 266], [1096, 430]], [, ya] = at(0, 250), [, yb] = at(0, 440); for (const [d, rgbs] of [[0.28, o.lowRgb], [0, o.hiRgb]]) { const k = g.createLinearGradient(0, ya, 0, yb); k.addColorStop(0, `rgba(${rgbs},1)`); k.addColorStop(1, `rgba(${rgbs},0)`); g.save(); g.translate(d, d); ln(edge, 0.32, k); g.restore(); }
  const line = (y) => 563 + ((y - 99) * 140) / 159 + 25, A = 0.77; for (let i = 0; i < 16; i++) { // slots between the slanted edge and the right-hand side
    const xt = 622 + i * 37.3, f = (y) => xt - A * (y - 80); let a = Math.max(80, 80 + (xt - 1084) / A), b = 247; while (b > a && f(b) < line(b)) b -= 1; if (b - a < 12) continue; for (const [d, c, lw] of [[0.22, hi, 1.75], [0, '#030304', 1.7]]) { g.save(); g.translate(d, d); g.lineCap = 'round'; ln([[f(a), a], [f(b), b]], lw, c); g.restore(); }
  }
  return P;
};
const WK = [236, 376, 470, 611, 705, 798, 939];
const ribbon = (floor, key, hair) => (q) => { const { X, Y, ln } = plan(q, 228, 507, 760, 105, { bg: floor }); for (const x of [324, 558, 887]) ln([[x, 508], [x, 611]], 0.24, hair); for (const x of WK) { ln([[x + 17.5, 577], [x + 17.5, 611]], 0.24, hair); q.box(X(x), Y(508), X(x + 36), Y(577), { f: key }); } };
const mono = (o, rib, draw) => ({
  size: S, verified: true, tall: 28, draw: (p) => draw(p, top3(p, o)),
  opt: { body: o.body, ppm: 14, solid: shell(o), deck: [17, 0.9, 17.8, Z.up, W], rear: rear(o), faces: [{ deck: [top(Z.flo[0]) - DEP, Z.flo[0], top(Z.flo[1]) - DEP, Z.flo[1], RX.flo[1] - RX.flo[0], px((RX.flo[0] + RX.flo[1]) / 2)], draw: ribbon(...rib) }] },
});
const DARK = { body: '#1c1d1f', under: '#151618', wall: '#242528', hi: '#3b3c40', low: '#08080a', hiRgb: '74,76,80', lowRgb: '4,4,5' }, KR = { w: 900, st: 'ultra-condensed' };

export const MONOTRONS = {};
MONOTRONS['korg-monotron'] = mono({ ...DARK, shell: '#eceded', ink: '#f4f4f2' }, ['#0b0b0c', '#f3f3f1', '#d8d9da'], (p) => {
  const { X, Y, at, t, ln } = plan(p, 261, 96.2, W * 5.98, p.l * 5.82, { ink: '#f4f4f2' }), N = { w: 620, st: 'condensed' };
  p.txt('KORG', X(345), Y(164.5), 5.1, { ...KR }); mark(p, 'monotron', ...at(434, 194.5), 43, 3.2, '#f4f4f2', 0.68); { const [a, b] = at(434, 213); p.g.font = '600 expanded 2.1px "Archivo Variable", sans-serif'; p.g.fillStyle = '#f4f4f2'; p.g.textAlign = 'center'; p.g.textBaseline = 'middle'; p.g.fillText('ANALOGUE RIBBON SYNTHESIZER', a, b, 43); }
  slot(p, X(313), Y(300), 4.2, 8.4, 0.5); [['standby', 278], ['pitch', 299], ['cutoff', 320]].forEach(([s, y]) => { p.dot(X(333), Y(y), 0.5, '#f4f4f2'); t(s, 339, y, 2.9, { ...N, a: 'left' }); }); ln([[378, 297], [383, 297], [383, 322], [378, 322]], 0.3); t('mod', 388, 310, 2.9, { ...N, a: 'left' });
  for (const [s, x, y] of [['VCO', 453, 266], ['LFO', 602, 266], ['VCF', 801, 267]]) t(s, x, y, 3.1, N); for (const [a, b] of [[552, 584], [620, 652], [751, 783], [821, 851]]) ln([[a, 267], [b, 267]], 0.3);
  [['pitch', 451], ['rate', 551], ['int.', 651], ['cutoff', 751], ['peak', 851]].forEach(([s, x], i) => { pot(p, X(x), Y(301), i === 1 && ['#c98a80', '#ff6450'], lfo(8)); for (const d of [-15, 15]) p.dot(X(x + d), Y(327), 0.42, '#f4f4f2'); t(s, x, 344, 2.9, N); });
});

MONOTRONS['korg-monotron-delay'] = mono({ ...DARK, shell: '#222326', trim: 1, ink: '#b9bf5f' }, ['#0b0b0c', '#f3f3f1', '#d8d9da'], (p, P) => {
  const { X, Y, at, t, ln, g } = P, G = '#b9bf5f', O = '#ef9a52', C = { w: 650, st: 'ultra-condensed' }, [x0, y0] = at(122, 100), [xe, ye] = at(1095, 450);
  // the raised part is printed like a night sky, with a radar around the lamp
  g.save(); g.beginPath(); [[122, 450], [122, 101], [563, 101], [703, 260], [1095, 260], [1095, 450]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](...at(a, b))); g.clip(); p.seed = 23; for (let i = 0; i < 420; i++) { const x = x0 + p.rnd() * (xe - x0), y = y0 + p.rnd() * (ye - y0), r = 0.07 + p.rnd() ** 5 * 0.34; g.fillStyle = G; g.globalAlpha = 0.45 + p.rnd() * 0.55; g.beginPath(); g.ellipse(x, y, r * (1 + p.rnd()), r, -0.7, 0, 7); g.fill(); } g.globalAlpha = 1;
  const [cx, cy] = at(377, 352), ray = (a, r0, r1, c = G) => { const q = (a * Math.PI) / 180; g.strokeStyle = c; g.beginPath(); g.moveTo(cx + Math.cos(q) * r0, cy + Math.sin(q) * r0); g.lineTo(cx + Math.cos(q) * r1, cy + Math.sin(q) * r1); g.stroke(); }; g.lineWidth = 0.34; for (const r of [7.1, 10.7, 14.3]) { g.strokeStyle = G; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); } for (let i = 0; i < 12; i++) { ray(15 + i * 30, 7.1, 14.3); ray(15 + i * 30, 4.9, 6); } g.restore();
  const clear = (a, b, c, d) => p.box(X(a), Y(b), X(c), Y(d), { f: DARK.body }); clear(441, 288, 473, 312); clear(500, 322, 566, 384);
  p.txt('KORG', X(207), Y(141), 6.2, { ...KR, c: O }); p.txt('DELAY', X(442), Y(142), 5.2, { w: 800, st: 'expanded', it: 'italic', c: O, o: 0.4 }); mark(p, 'monotron', ...at(347, 184), 43.2, 2.9, G, 0.74); { const [a, b] = at(346, 210); g.font = '650 expanded 2px "Archivo Variable", sans-serif'; g.fillStyle = G; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ANALOGUE RIBBON SYNTHESIZER', a, b, 43.4); }
  for (const [s, x, a, b, c, d] of [['LFO', 457, 318, 441, 475, 595], ['VCF', 688, 628, 675, 707, 750], ['DELAY', 919, 783, 895, 947, 1060]]) { p.box(X(a), Y(295), X(b), Y(302), { f: O, r: 0.35 }); p.box(X(c), Y(295), X(d), Y(302), { f: O, r: 0.35 }); t(s, x, 300, 3, C); }
  slot(p, X(156), Y(352), 4, 8.3, 0.45); p.box(X(151), Y(285), X(162), Y(305), { f: O, r: 0.5 }).box(X(151), Y(402), X(162), Y(421), { f: O, r: 0.5 }); t('STANDBY', 211, 321, 2.65, C); ln([[185, 360], [203, 346], [221, 360]], 0.36); ln([[183, 399], [193, 399], [193, 383], [211, 383], [211, 399], [221, 399]], 0.36);
  [['RATE', 377], ['INT.', 533], ['CUTOFF', 688], ['TIME', 843], ['FEEDBACK', 998]].forEach(([s, x], i) => { pot(p, X(x), Y(352), !i && ['#c9ad5c', '#ffcb52'], lfo(16)); p.box(X(x - 61), Y(396), X(x + 61), Y(434), { f: O, r: 2.1 }); t(s, x, 416, 3.3, { ...C, c: '#26262a' }); });
});

MONOTRONS['korg-monotron-duo'] = mono({ body: '#1f4069', under: '#17181a', wall: '#2c4d7e', shell: '#26272a', button: '#e8564a', ink: '#eef1f3', hi: '#38609a', low: '#122746', hiRgb: '82,122,176', lowRgb: '14,32,60' }, ['#f0f1f1', '#0e0f11', '#2a2c30'], (p, P) => {
  const { X, Y, at, t, ln, g } = P, K = '#eef1f3', T = { w: 650, st: 'semi-condensed' }, B = { w: 700, st: 'normal' };
  p.txt('KORG', X(203), Y(161), 6.2, { ...KR }); p.txt('/', X(441), Y(165), 6, { w: 500, it: 'italic', st: 'normal' }); p.txt('D', X(468), Y(165), 6, { w: 800, it: 'italic', st: 'expanded' }); p.txt('UO', X(516), Y(171), 4.1, { w: 800, it: 'italic', st: 'expanded' }); mark(p, 'monotron', ...at(344, 208), 43.2, 2.9, K, 0.74); { const [a, b] = at(343, 235); g.font = '650 expanded 2px "Archivo Variable", sans-serif'; g.fillStyle = K; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ANALOGUE RIBBON SYNTHESIZER', a, b, 43.4); } ln([[142, 257], [670, 257]], 0.36);
  for (const [x, a, b] of [[300, 276, 444], [455, 276, 420], [764, 276, 444]]) ln([[x, a], [x, b]], 0.3); p.box(X(466), Y(276), X(598), Y(420), { f: '#f0bd59', r: 0.3 });
  slot(p, X(157), Y(360), 4.1, 8.2, 0.78); [['STANDBY', 325], ['VCO1', 358], ['VCO1+2', 397]].forEach(([s, y]) => t(s, 188, y, 2.5, { ...T, a: 'left' }));
  for (const [s, x] of [['VCO1', 376], ['VCO2', 687], ['VCF', 919]]) t(s, x, 289, 3.5, B);
  [['PITCH', 377], ['X-MOD INT.', 532], ['PITCH', 687], ['CUTOFF', 841], ['PEAK', 996]].forEach(([s, x], i) => {
    const c = i === 1 ? '#2b2c30' : K, [a, b] = at(x, 357); g.strokeStyle = c; g.lineWidth = 0.27; for (let k = 0; k < 21; k++) { const q = ((-150 + k * 15) * Math.PI) / 180, r1 = k % 5 ? 5.1 : 5.7; g.beginPath(); g.moveTo(a + Math.sin(q) * 4.3, b - Math.cos(q) * 4.3); g.lineTo(a + Math.sin(q) * r1, b - Math.cos(q) * r1); g.stroke(); }
    t('0', x - 39, 410, 2.1, { ...T, c }); t('10', x + 43, 410, 2.1, { ...T, c }); if (i === 1) t('5', x, 292, 2.2, { ...T, c }); pot(p, X(x), Y(357), i === 2 && ['#d58a88', '#ff6a66'], lfo(4)); t(s, x + (i ? 0 : 1), 437, 2.55, T);
  }); ln([[423, 436], [461, 436]], 0.36);
});

// ---------------------------------------------------------------- monotribe
/** frame around the sunken ribbon: outside W x H, flat rim r, then sloping down to w x h */
const frameGeo = (w, h, w1, h1, t, r, dy) => cached('tribe-frame', () => {
  const Q = (a, b, z, y = 0) => [[-a / 2, -b / 2 + y, z], [a / 2, -b / 2 + y, z], [a / 2, b / 2 + y, z], [-a / 2, b / 2 + y, z]], L = [Q(w, h, 0), Q(w - 0.4, h - 0.4, t), Q(w - r * 2, h - r * 2, t), Q(w1, h1, 0.1, dy)], pos = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; pos.push(...L[k][i], ...L[k][j], ...L[k + 1][j], ...L[k][i], ...L[k + 1][j], ...L[k + 1][i]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
const TB = '#2b2c2e', TI = '#bdb9ab';
const tribe = (p) => {
  const { X, Y, at, t, ln, g, wave } = plan(p, 10.8, 50, 1191.6, 822, { bg: TB, ink: TI }), E = { w: 850, st: 'expanded' }, L = (s, x, y, z = 2.55, o) => t(s, x, y, z, { ...E, ...o }), m = (x, y, z = 0) => p.at(...at(x, y)).multiply(p.lift(z));
  // ribbed foot under the housing
  const [w, d] = [207, 145]; [[4, 3.6, 3], [7.5, 3.8, 2], [11.2, 4, 1]].forEach(([y, h, i]) => p.solid.add(slabGeo(w - i * 2, d - i * 2, h, 7 - i * 0.6, 0.6), stand(0, y, 0), rgb('#232426'))); for (const x of [-82, 82]) for (const z of [-62, 62]) p.solid.add(cham(30, 9, 4.2, 0.3), stand(x, 0, z), rgb('#17181a'));
  L('IN – SYNC – OUT', 325, 77, 2.2); phones(g, ...at(475, 82), 1.15, TI, 0.4); L('OUTPUT', 630, 77, 2.2); L('AUDIO IN', 738, 77, 2.2); L('DC 9V', 845, 76, 2.2); { const [a, b] = at(845, 93); g.strokeStyle = TI; g.lineWidth = 0.3; for (const q of [-3.6, 0, 3.6]) { g.beginPath(); g.arc(a + q, b, 1.15, 0, 7); g.stroke(); } for (const q of [-1.8, 1.8]) { g.beginPath(); g.moveTo(a + q - 0.65, b); g.lineTo(a + q + 0.65, b); g.stroke(); } const [c, e] = at(953, 82); g.lineWidth = 0.35; g.beginPath(); g.arc(c, e, 1.5, -1.1, 4.24); g.stroke(); g.beginPath(); g.moveTo(c, e - 2); g.lineTo(c, e - 0.4); g.stroke(); }
  mark(p, 'monotribe', ...at(255, 125), 68, 5.3, TI, 1.55); { const [a, b] = at(58, 147); g.font = '650 expanded 2.1px "Archivo Variable", sans-serif'; g.fillStyle = TI; g.textAlign = 'left'; g.textBaseline = 'middle'; const s = 'ANALOGUE RIBBON STATION', k = (68 - g.measureText(s).width) / (s.length - 1); let o = a; for (const q of s) { g.fillText(q, o, b); o += g.measureText(q).width + k; } } p.txt('KORG', X(1068), Y(119), 8.3, KR);
  for (const [s, x] of [['VCO', 213], ['VCF', 446], ['VCA', 600], ['LFO', 834]]) L(s, x, 188, 5);
  for (const [s, x, y] of [["64'", 70, 262], ["32'", 91, 232], ["16'", 119, 215], ["8'", 158, 215], ["4'", 184, 232], ["2'", 203, 262]]) L(s, x, y, 2.3);
  for (const [s, x, y] of [['OCTAVE', 135, 343], ['WAVE', 291, 343], ['CUTOFF', 445, 343], ['LEVEL', 600, 343], ['RATE', 757, 343], ['INT.', 912, 343], ['RHYTHM', 1068, 343], ['NOISE', 136, 505], ['RANGE', 291, 505], ['PEAK', 446, 505], ['EG', 602, 505], ['TARGET', 728, 505], ['MODE', 835, 505], ['WAVE', 943, 505], ['TEMPO', 1069, 505]]) L(s, x, y, 2.7);
  for (const [s, x, y] of [['WIDE', 322, 398], ['NARROW', 322, 434], ['KEY', 322, 470], ['VCO', 758, 397], ['VCO+', 758, 426], ['VCF', 758, 440], ['VCF', 758, 469], ['FAST', 866, 397], ['SLOW', 866, 433], ['1SHOT', 866, 469]]) L(s, x, y, 2.15, { a: 'left' });
  for (const [x, y] of [[336, 242], [987, 395]]) { ln([[x - 13, y + 7], [x - 13, y - 7], [x + 13, y + 7], [x + 13, y - 7]], 0.38); wave('tri', x, y + 37, 2, 0.38); ln([[x - 13, y + 81], [x - 13, y + 67], [x, y + 67], [x, y + 81], [x + 13, y + 81], [x + 13, y + 67]], 0.38); }
  ln([[634, 404], [634, 390], [660, 404]], 0.38); ln([[634, 441], [634, 427], [658, 427], [658, 441]], 0.38); ln([[634, 475], [642, 463], [661, 463]], 0.38);
  for (const [x, y, a] of [[131, 268, -12], [444, 268, 20], [443, 428, -40], [761, 268, 35], [917, 270, -25]]) { p.dot(X(x), Y(y), 7.7, '#111113'); p.k(X(x), Y(y), { d: 14, h: 16, c: '#17181a', shape: 'pin', cap: '#dfe1e3', line: 0, mark: 1, ticks: 0, turn: a }); }
  for (const [x, y] of [[138, 432], [605, 275], [1070, 275]]) { p.dot(X(x), Y(y), 4, '#08080a'); p.k(X(x), Y(y), { d: 6.4, h: 9.4, c: '#17181a', shape: 'pin', ticks: 0, ink: '#4b4d50' }); } pot(p, X(1071), Y(431), ['#a79d96', '#ff4a35'], beat(0, 4, 0.1));
  for (const [x, y, k] of [[294, 275, 0], [294, 430, 0], [604, 430, 0], [733, 430, -0.5], [839, 430, 0], [946, 430, 0]]) p.lever(X(x), Y(y), 7.4, 15.8, 0, k, { c: '#e3e5e7', len: 13 });
  // lights: voices, transport and the eight steps
  const hole = (x, y) => p.dot(X(x), Y(y), 2.5, '#0a0a0b').ring(X(x), Y(y), 2.2, '#3b3c3f', 0.3), GR = '#a6ff2e', RD = '#ff3030', on = [0, 2, 3, 6]; for (const [x, s] of [[139, 'SYNTH'], [209, 'BD'], [281, 'SD'], [353, 'HH']]) { hole(x, 540); L(s === 'SD' ? 'SN' : s, x, 577, 2.5); if (s === 'BD') p.led(X(x), Y(540), GR, true, 1.35, steady); else p.dot(X(x), Y(540), 1.35, '#3a3c38').dot(X(x - 2), Y(538), 0.4, '#85888a'); }
  for (let i = 0; i < 8; i++) { const x = 568 + i * 72; hole(x, 540); L(String(i + 1), x, 577, 2.5); p.led(X(x), Y(540), RD, true, 1.35, () => chase(8, { div: 2, prog: on })(i, on.includes(i) ? 0.85 : 0)); }
  for (const [x, c, M] of [[139, GR, steady], [209, RD, null], [318, GR, beat(0, 4, 0.35)]]) { hole(x, 677); if (M) p.led(X(x), Y(677), c, true, 1.35, M); else p.dot(X(x), Y(677), 1.35, '#4a1a17'); } L('FLUX', 137, 714, 2.5); p.dot(X(209), Y(714), 1, TI); p.poly([[312, 708], [324, 714], [312, 720]].map(([a, b]) => [X(a), Y(b)]), TI);
  for (const [a, y, s] of [['ACTIVE', 569, 'STEP'], ['GATE', 707, 'TIME']]) { p.box(X(385), Y(y - 17), X(462), Y(y + 17), { f: TI }); L(a, 423, y - 7, 2.6, { c: TB }); L(s, 423, y + 9, 2.6, { c: TB }); } ln([[473, 620], [517, 620]], 0.35); ln([[474, 757], [525, 757]], 0.35);
  const keys = (xs, y, bw) => xs.forEach((x, i) => { const wd = Array.isArray(bw) ? bw[i] : bw; p.solid.add(cham(wd, 9.2, 2.3, 0.6), m(x, y), rgb('#1b1c1e')); p.box(X(x) - ((wd / 2 + 0.55) * 100) / p.w, Y(y) - 515 / p.l, X(x) + ((wd / 2 + 0.55) * 100) / p.w, Y(y) + 515 / p.l, { f: '#060607', r: 0.9 }); });
  keys([138, 210, 282, 353, 425], 617, 11.6); keys(Array.from({ length: 8 }, (_, i) => 568 + i * 72), 617, 11.6); keys([138, 210, 318, 425], 755, [11.6, 11.6, 23.6, 11.6]);
  // ribbon
  const [cx, cy] = at(821, 747), fw = 562 / 5.81, fh = 145 / 5.67, rw = 488 / 5.81, rh = 71 / 5.67; p.box(X(575), Y(697), X(1063), Y(768), { f: '#0b0b0c' }); p.solid.add(frameGeo(fw, fh, rw, rh, 2, 1.1, (747.5 - 732.5) / 5.67), p.at(cx, cy), rgb('#1a1b1d'));
  for (const x of [639, 790, 998]) ln([[x, 699], [x, 768]], 0.3, '#c9cacb'); for (const x of [584, 673, 733, 823, 882, 942, 1031]) { ln([[x + 11, 745], [x + 11, 768]], 0.3, '#c9cacb'); p.box(X(x), Y(699), X(x + 22), Y(746), { f: '#f3f3f1' }); }
};
/** back, seen from behind; x and y as in the photo in Sound On Sound */
const tribeBack = (q) => {
  const X = (x) => (((x - 65) / 5.3 - 2) * 100) / 203, Y = (y) => ((53.2 - (393 - y) / 5.3) * 100) / (54 - 15 - 1.6), K = '#050506';
  q.box(X(177), Y(195), X(1033), Y(301), { f: '#292a2c', s: '#0d0d0f', lw: 0.45, r: 1.2 }); for (const [x, y, c] of [[223, 259, '#c9ccce'], [665, 260, '#3a3c3f'], [986, 261, '#3a3c3f']]) { q.dot(X(x), Y(y), 3, c).ring(X(x), Y(y), 3, '#0c0c0d', 0.3); for (const a of [0.3, 1.87]) q.line([[-1, -1], [1, 1]].map(([s]) => [X(x) + (Math.cos(a) * s * 170) / 203, Y(y) + (Math.sin(a) * s * 170) / 37.4]), '#15161a', 0.6); }
  q.box(X(250), Y(238), X(350), Y(268), { f: '#17181a', r: 0.5 }).box(X(262), Y(229), X(338), Y(276), { f: K, s: '#3b3d40', lw: 0.3, r: 0.8 }).box(X(270), Y(238), X(330), Y(256), { f: '#1d1e20', r: 0.4 });
  q.box(X(371), Y(220), X(424), Y(284), { f: '#101113', s: '#45474a', lw: 0.35, r: 0.4 }).dot(X(398), Y(250), 2.9, K).dot(X(398), Y(250), 0.8, '#d5d8da'); q.dot(X(588), Y(246), 6, '#101113').ring(X(588), Y(246), 5.4, '#4b4d51', 0.7).dot(X(588), Y(246), 3.4, K);
  for (const x of [493, 729, 825, 921]) q.dot(X(x), Y(265), 3.5, '#101113').ring(X(x), Y(265), 3, '#4b4d51', 0.6).dot(X(x), Y(265), 1.9, K).ring(X(x), Y(265), 1.9, '#9b9ea2', 0.3);
};
MONOTRONS['korg-monotribe'] = { size: [207, 145, 49, 54], verified: true, tall: 70, opt: { body: TB, round: 7, foot: 15, ppm: 10, rear: tribeBack }, draw: tribe };
