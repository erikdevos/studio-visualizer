// Classic studio carpets. The patterns are drawn in code: a quarter (or the whole) of the rug on a small canvas,
// one pixel per knot, then mirrored and given the uneven dye and weave of a real one.
import * as THREE from 'three';
import { PROPS } from './props.js';

const KW = 384, KH = 552; // knots across and along
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TAU = Math.PI * 2;

// ---- motifs
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const flower = (g, x, y, r, [a, b, c], n = 8, turn = 0) => { for (let i = 0; i < n; i++) { const t = (i / n) * TAU + turn; disc(g, x + Math.cos(t) * r * 0.66, y + Math.sin(t) * r * 0.66, r * 0.36, a); } disc(g, x, y, r * 0.62, b); disc(g, x, y, r * 0.3, c); };
const leaf = (g, x, y, l, t, c) => { g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.36, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.36, 0, 0); g.fill(); g.restore(); };
const palmette = (g, x, y, r, t, [a, b, c]) => { g.save(); g.translate(x, y); g.rotate(t); for (const [k, q] of [[1, a], [0.7, b], [0.38, c]]) { g.fillStyle = q; g.beginPath(); g.moveTo(0, r * 0.7 * k); for (const s of [-1, 1]) { g.moveTo(0, r * 0.7 * k); g.bezierCurveTo(s * r * 1.1 * k, r * 0.6 * k, s * r * 0.9 * k, -r * 0.5 * k, 0, -r * k); } g.fill(); } g.restore(); };
/** rounded lobes all around, longer than wide */
const lobed = (g, cx, cy, r, tall, n, depth, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 240; i++) { const t = (i / 240) * TAU, q = r * (1 - depth + depth * Math.abs(Math.cos((t * n) / 2))), x = cx + Math.cos(t) * q, y = cy + Math.sin(t) * q * tall; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.fill(); };

/** borders on a quarter: bands from the outside in, [width, colour, motif(g, along, across, n)] */
function borders(g, W, H, bands) {
  let o = 0;
  for (const [w, c, f, step = w] of bands) {
    g.fillStyle = c; g.fillRect(o, o, W, H); // everything further in is painted over by the next band
    if (f) { const m = o + w / 2; for (const [L, flip] of [[W, 0], [H, 1]]) { const n = Math.round((L - m) / step), s = (L - m) / n; for (let i = flip ? 1 : 0; i <= n; i++) { const a = m + i * s; g.save(); if (flip) { g.translate(m, a); g.rotate(-Math.PI / 2); } else g.translate(a, m); f(g, w, i, s); g.restore(); } } }
    o += w;
  } return o;
}
const quarter = (draw) => (g, p) => {
  const W = KW / 2, H = KH / 2, q = canvas(W, H), c = q.getContext('2d'); draw(c, W, H, p);
  for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.setTransform(a, 0, 0, b, a < 0 ? KW : 0, b < 0 ? KH : 0); g.drawImage(q, 0, 0); } g.setTransform(1, 0, 0, 1, 0, 0);
};

// ---- designs; p = [field, second, border, light, dark, accent]
const persian = quarter((g, W, H, [fld, second, edge, light, dark, acc]) => {
  const R = rng(11), vine = (gg, w, i, s) => { gg.strokeStyle = acc; gg.lineWidth = 1.3; gg.beginPath(); gg.moveTo(-s / 2, 0); gg.quadraticCurveTo(-s / 4, (i % 2 ? 1 : -1) * w * 0.34, 0, 0); gg.quadraticCurveTo(s / 4, (i % 2 ? -1 : 1) * w * 0.34, s / 2, 0); gg.stroke(); if (i % 2) flower(gg, 0, 0, w * 0.34, [light, fld, dark]); else palmette(gg, 0, 0, w * 0.36, 0, [fld, light, second]); leaf(gg, s * 0.22, 0, 7, 0.7, acc); leaf(gg, -s * 0.22, 0, 7, 2.5, acc); };
  const dots = (a, b) => (gg, w, i) => flower(gg, 0, 0, w * 0.4, i % 2 ? [a, b, a] : [b, a, b], 6), o = borders(g, W, H, [[4, dark], [2, light], [9, fld, dots(light, acc), 8], [2, dark], [30, edge, vine, 25], [2, dark], [9, light, dots(fld, second), 8], [2, dark], [1, fld]]);
  g.save(); g.beginPath(); g.rect(o, o, W, H); g.clip(); g.fillStyle = fld; g.fillRect(0, 0, W, H);
  // winding stems with flowers over the field
  for (let y = o + 9; y < H + 14; y += 19) for (let x = o + 9 + ((y / 19) & 1) * 10; x < W + 14; x += 21) {
    const a = x + (R() - 0.5) * 7, b = y + (R() - 0.5) * 7, t = R() * TAU, k = R(); g.strokeStyle = R() < 0.5 ? acc : light; g.lineWidth = 1; g.beginPath(); g.arc(a, b, 9 + R() * 4, t, t + 3.6); g.stroke();
    leaf(g, a + Math.cos(t) * 8, b + Math.sin(t) * 8, 6, t + 1, acc); leaf(g, a + Math.cos(t + 2.4) * 8, b + Math.sin(t + 2.4) * 8, 6, t + 3, second); if (k < 0.34) palmette(g, a, b, 7.5, Math.PI * Math.round(R() * 2) * 0.5, [light, second, acc]); else flower(g, a, b, k < 0.7 ? 5.5 : 4, k < 0.55 ? [light, second, light] : [second, light, dark], 6, t);
  }
  // corner pieces echo the medallion in the middle
  const star = (x, y, r, tall) => { for (const [k, c] of [[1.04, dark], [1, second], [0.8, light], [0.76, edge], [0.5, dark], [0.47, fld], [0.25, light], [0.2, second]]) lobed(g, x, y, r * k, tall, 16, 0.1, c); for (const [k, n, q] of [[0.88, 24, 3.4], [0.62, 16, 5], [0.36, 10, 4]]) for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * TAU, a = x + Math.cos(t) * r * k * 0.97, b = y + Math.sin(t) * r * k * tall * 0.97; if (k === 0.62) { palmette(g, a, b, q + 2, t + Math.PI / 2, [light, fld, acc]); } else flower(g, a, b, q, [light, acc, fld], 6, t); } flower(g, x, y, r * 0.15, [light, acc, dark], 8); };
  star(o, o, 74, 1.15); for (const [k, c] of [[1.12, dark], [1, second], [0.66, light], [0.4, fld]]) lobed(g, W, H - 128, 15 * k, 1.9, 8, 0.16, c); star(W, H, 84, 1.24); g.restore();
});

const bokhara = quarter((g, W, H, [fld, second, edge, light, dark, acc]) => {
  const oct = (gg, x, y, a, b, c) => { gg.fillStyle = c; gg.beginPath(); [[-0.5, -1], [0.5, -1], [1, -0.45], [1, 0.45], [0.5, 1], [-0.5, 1], [-1, 0.45], [-1, -0.45]].forEach(([p, q], i) => (i ? gg.lineTo(x + p * a, y + q * b) : gg.moveTo(x + p * a, y + q * b))); gg.fill(); };
  const gem = (gg, w, i, s) => { oct(gg, 0, 0, s * 0.4, w * 0.4, i % 2 ? light : acc); oct(gg, 0, 0, s * 0.26, w * 0.26, i % 2 ? dark : fld); oct(gg, 0, 0, s * 0.1, w * 0.1, light); }, comb = (a) => (gg, w, i) => { gg.fillStyle = i % 2 ? a : light; gg.fillRect(-1.5, -w / 2, 3, w); };
  const o = borders(g, W, H, [[4, dark], [5, fld, comb(dark), 5], [1, light], [22, edge, gem, 21], [1, light], [5, dark, comb(fld), 5], [10, fld, gem, 11], [2, dark], [1, light]]);
  g.save(); g.beginPath(); g.rect(o, o, W, H); g.clip(); g.fillStyle = fld; g.fillRect(0, 0, W, H); const sx = (W - o) / 2.5, sy = (H - o) / 4.5;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { // rows of guls, in four colours that swap sides
    const x = W - i * sx, y = H - j * sy, a = sx * 0.43, b = sy * 0.4; oct(g, x, y, a, b, dark); oct(g, x, y, a * 0.93, b * 0.9, light); g.save(); g.beginPath(); g.rect(x - a, y - b, a * 2, b * 2); g.clip();
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.save(); g.beginPath(); g.rect(u < 0 ? x - a : x, v < 0 ? y - b : y, a, b); g.clip(); oct(g, x, y, a * 0.84, b * 0.78, u * v > 0 ? second : acc); g.restore(); for (const [p, q] of [[0.55, 0.34], [0.36, 0.56], [0.62, 0.1]]) { g.fillStyle = light; g.fillRect(x + u * a * p - 1, y + v * b * q - 1, 2.4, 2.4); } }
    oct(g, x, y, a * 0.4, b * 0.42, light); oct(g, x, y, a * 0.32, b * 0.32, fld); g.fillStyle = light; g.fillRect(x - a * 0.18, y - 1, a * 0.36, 2); g.fillRect(x - 1, y - b * 0.2, 2, b * 0.4); g.restore();
    const X = x + sx / 2, Y = y + sy / 2, c = 7; for (const [k, q] of [[1, dark], [0.72, light], [0.42, fld]]) { g.fillStyle = q; g.beginPath(); g.moveTo(X - c * 1.5 * k, Y); g.lineTo(X, Y - c * k); g.lineTo(X + c * 1.5 * k, Y); g.lineTo(X, Y + c * k); g.fill(); } g.fillStyle = dark; g.fillRect(X - 0.5, Y - sy / 2, 1, sy / 2 - c); g.fillRect(X - 0.5, Y + c, 1, sy / 2 - c);
  } g.restore();
});

const kilim = quarter((g, W, H, [fld, second, edge, light, dark, acc]) => {
  const tri = (x, y, w, h, c) => { g.fillStyle = c; for (let i = 0; i < h; i += 3) { const k = 1 - Math.abs(i / h) ; g.fillRect(x - (w / 2) * k, y + i, w * k, 3.2); } }, gem = (x, y, r, t, cs) => cs.forEach((c, n) => { const k = 1 - n / cs.length; g.fillStyle = c; for (let i = -r * t * k; i < r * t * k; i += 3) { const a = r * k * (1 - Math.abs(i) / (r * t * k)); g.fillRect(x - a, y + i, a * 2, 3.2); } });
  let y = 0; const plan = [[9, dark], [6, light], [24, fld, 't'], [4, dark], [10, acc, 'd'], [4, light], [44, second, 'g'], [4, light], [10, edge, 'd'], [4, dark], [26, light, 't'], [5, edge], [44, fld, 'g'], [5, light], [10, dark, 'd'], [4, acc], [26, edge, 't'], [6, light], [60, second, 'g']];
  for (const [h, c, kind] of plan) {
    g.fillStyle = c; g.fillRect(0, y, W, h); const on = [fld, second, edge, light, dark, acc].filter((q) => q !== c);
    if (kind === 't') for (let x = W, n = 0; x > -24; x -= 24, n++) { tri(x, y, 24, h, on[n % 2 ? 0 : 3]); tri(x, y + h * 0.3, 10, h * 0.35, on[2]); }
    if (kind === 'd') for (let x = W, n = 0; x > -10; x -= 12, n++) gem(x, y + h / 2, 4, 0.9, [on[n % 2 ? 1 : 3]]);
    if (kind === 'g') for (let x = W, n = 0; x > -46; x -= 48, n++) { const m = y + Math.min(h, 44) / 2; gem(x, m, 23, 0.92, n % 2 ? [light, dark, acc, light] : [dark, light, edge, dark]); gem(x - 24, m - 17, 5, 1, [light]); gem(x - 24, m + 17, 5, 1, [light]); gem(x - 24, m, 5, 1.3, [acc, light]); } y += h;
  }
});

const berber = (g, [fld, , , , dark]) => { // loose diamonds, drawn by hand so to speak: no mirroring
  const R = rng(5); g.fillStyle = fld; g.fillRect(0, 0, KW, KH); g.strokeStyle = dark; g.lineWidth = 5; g.lineJoin = 'round'; const s = KW / 3, t = KH / 4;
  for (const d of [-1, 1]) for (let k = -5; k < 9; k++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const y = (i / 40) * KH, x = k * s + s / 2 + (d * y * s) / t + Math.sin(i * 0.9 + k * 2.1) * 2.6 + (R() - 0.5) * 3; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.lineWidth = 3.4; for (let j = 0; j <= 8; j++) for (let i = 0; i <= 3; i++) { const x = i * s + (j & 1 ? s / 2 : 0), y = (j * t) / 2; if ((i * 7 + j * 3) % 4 === 1) { g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 9, y + 9); g.moveTo(x + 9, y - 9); g.lineTo(x - 9, y + 9); g.stroke(); } else if ((i + j * 5) % 5 === 2) for (const q of [-9, 0, 9]) disc(g, x + q, y, 2.4, dark); }
};
const plain = (g, [fld, , edge]) => { g.fillStyle = edge; g.fillRect(0, 0, KW, KH); g.fillStyle = fld; g.fillRect(5, 5, KW - 10, KH - 10); };

// ---- from drawing to wool
const cache = new Map();
/** depth: how uneven the pile is, dye: how much the colour drifts from row to row, as in hand-dyed wool */
function wool(key, draw, p, { depth = 0.1, dye = 0.07 }) {
  if (cache.has(key)) return cache.get(key); const k = 3, c = canvas(KW, KH), g = c.getContext('2d', { willReadFrequently: true }); draw(g, p);
  const src = g.getImageData(0, 0, KW, KH).data, out = canvas(KW * k, KH * k), h = out.getContext('2d'), im = h.createImageData(KW * k, KH * k), d = im.data, R = rng(77), row = []; let drift = 0;
  for (let y = 0; y < KH; y++) { drift = drift * 0.96 + (R() - 0.5) * 0.3; row.push(1 + drift * dye); } const knot = Float32Array.from({ length: KW * KH }, () => 1 + (R() - 0.5) * depth * 2);
  for (let y = 0; y < KH * k; y++) for (let x = 0; x < KW * k; x++) { const a = (x / k) | 0, b = (y / k) | 0, n = b * KW + a, e = 1 - (x % k === 0 ? depth * 0.9 : 0) - (y % k === 0 ? depth * 1.3 : 0), m = row[b] * knot[n] * e, i = (y * KW * k + x) * 4; d[i] = src[n * 4] * m; d[i + 1] = src[n * 4 + 1] * m; d[i + 2] = src[n * 4 + 2] * m; d[i + 3] = 255; }
  h.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(out); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; cache.set(key, t); return t;
}
let strands; const fringeMap = () => { if (strands) return strands; const c = canvas(1024, 64), g = c.getContext('2d'), R = rng(3); for (let x = 0; x < 1024; x += 9) { g.strokeStyle = ['#e9dfc8', '#dccfb2', '#f1ead9'][(R() * 3) | 0]; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 4, 0); g.quadraticCurveTo(x + 4, 30, x + 4 + (R() - 0.5) * 12, 50 + R() * 13); g.stroke(); } strands = new THREE.CanvasTexture(c); strands.colorSpace = THREE.SRGBColorSpace; strands.anisotropy = 8; strands.wrapS = THREE.RepeatWrapping; return strands; };

export const SIZES = { 180: 120, 230: 160, 290: 200, 340: 240 }; // length and width in cm
const PILE = 0.007;
const rug = (id, name, note, draw, variants, { fringe = true, pile, ...w } = {}) => {
  const v = Object.fromEntries(Object.entries(variants).map(([k, p]) => [k, { sw: [p[0], p[2]], p }])), high = pile || PILE;
  PROPS[id] = {
    id, name, note, cat: 'rug', on: ['floor'], variants: v, choices: { len: Object.keys(SIZES).map(Number) }, opt: { variant: Object.keys(v)[0], len: 230 }, size: (o) => [o.len * 10, SIZES[o.len] * 10, high * 1000],
    build: (o) => {
      const L = o.len / 100, W = SIZES[o.len] / 100, g = new THREE.Group(), p = v[o.variant].p, top = new THREE.MeshStandardMaterial({ map: wool(id + o.variant, draw, p, w), roughness: 1, envMapIntensity: 0.6 }), side = new THREE.MeshStandardMaterial({ color: p[2], roughness: 1 });
      const geo = new THREE.BoxGeometry(W, high, L).rotateY(Math.PI / 2).translate(0, high / 2, 0), m = new THREE.Mesh(geo, [side, side, top, side, side, side]); m.receiveShadow = true; g.add(m);
      if (fringe) for (const s of [-1, 1]) { const t = fringeMap(), q = new THREE.PlaneGeometry(W - 0.01, 0.055), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * W); q.rotateX(-Math.PI / 2).rotateY((s * Math.PI) / 2).translate(s * (L / 2 + 0.026), 0.0022, 0); const f = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, roughness: 1, side: 2 })); f.receiveShadow = true; g.add(f); }
      return { group: g };
    },
  };
};
//                field      second     border     light      dark       accent
rug('rug-persian', 'Persian rug', 'Medallion and flowers', persian, { Red: ['#8e2a26', '#24344f', '#23304a', '#dccba4', '#1c1a22', '#b98a4a'], Blue: ['#2a3f63', '#8c2f2a', '#7d2925', '#dccfb0', '#171b28', '#b5894e'], Rust: ['#a8512f', '#3b4a45', '#5a2a22', '#e2cda0', '#2a1c18', '#c9964c'], Ivory: ['#d5c7a5', '#8d3a30', '#33455e', '#efe5cb', '#3a2c28', '#a9814a'] });
rug('rug-bokhara', 'Bokhara rug', 'Rows of octagons', bokhara, { 'Dark red': ['#7a221f', '#2b2530', '#6a1d1c', '#dcc9a3', '#1d1719', '#a8472f'], Navy: ['#27354f', '#14192a', '#22304a', '#d8ccb1', '#10131e', '#7c3a32'], Gold: ['#a97c3c', '#5a2f22', '#9a6c31', '#ead9b2', '#3a261a', '#7b3b27'] });
rug('rug-kilim', 'Kilim', 'Flat weave with bold bands', kilim, { Terracotta: ['#a84a30', '#2f4a55', '#c58a3c', '#e4d4b2', '#2b2422', '#7c2f2a'], Blue: ['#35546f', '#8f3b32', '#6f8f97', '#e2d8c1', '#1f2730', '#c08a44'], 'Black and white': ['#2a2928', '#4c4a47', '#8b867d', '#e6e0d3', '#1b1a1a', '#6a655e'] }, { depth: 0.07, dye: 0.1, pile: 0.004 });
rug('rug-berber', 'Berber rug', 'Thick wool, loose diamonds', berber, { Ivory: ['#e2dac8', '', '#d8cfba', '', '#2e2a27'], Charcoal: ['#3a3836', '', '#2f2d2c', '', '#d8cfbc'] }, { depth: 0.16, dye: 0.03, pile: 0.014 });
rug('rug-plain', 'Studio carpet', 'Plain, with a bound edge', plain, { Charcoal: ['#3b3c3e', '', '#1f2022'], Grey: ['#85868a', '', '#54565a'], Burgundy: ['#64242a', '', '#3a1519'], 'Forest green': ['#2f4a3c', '', '#1a2a22'], Sand: ['#b8a587', '', '#857356'] }, { fringe: false, depth: 0.17, dye: 0.02 });
