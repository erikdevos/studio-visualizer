// Procedural wood, floor and plaster textures, so the app needs no image files.
import * as THREE from 'three';

const hash = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const noise = (x, y, s) => {
  const xi = Math.floor(x), yi = Math.floor(y), f = x - xi, g = y - yi, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const mix = (a, b, t) => a + (b - a) * t;
const cache = new Map();

function paint(key, w, h, fn) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = fn(x / w, y / h), i = (y * w + x) * 4; im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 8;
  cache.set(key, t); return t;
}
const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

/** Grain runs along u. One tile covers 1.2 x 0.6 m on a desk top. */
export const wood = (light, dark, contrast = 1, seed = 1) => paint(`w${light}${dark}${contrast}`, 1536, 768, (u, v) => {
  const L = hex(light), D = hex(dark);
  const stave = Math.floor(v * 5), sv = hash(stave, 0, seed), uu = u + sv * 5;
  const warp = noise(uu * 3, v * 5 + sv * 9, seed) * 0.22;
  const ring = Math.abs(Math.sin((v * 9 + warp * 6 + sv * 3) * 3.1));
  const fine = noise(uu * 9, v * 210, seed + 2) * 0.6 + noise(uu * 30, v * 380, seed + 6) * 0.4, pores = Math.max(0, noise(uu * 90, v * 380, seed + 4) - 0.7) * 0.5;
  const t = Math.min(1, Math.max(0, (ring * 0.3 + fine * 0.42 + pores + (sv - 0.5) * 0.24) * contrast));
  const seam = Math.abs(v * 5 - Math.round(v * 5)) < 0.005 ? 0.88 : 1;
  return [0, 1, 2].map((i) => mix(L[i], D[i], t) * seam);
});
export const planks = (light, dark) => paint(`p${light}${dark}`, 1024, 1024, (u, v) => {
  const L = hex(light), D = hex(dark), r = v * 8, row = Math.floor(r), off = hash(row, 3, 1), q = u + off, col = Math.floor(q), id = hash(row, col, 5);
  const g = noise(u * 9 + id * 30, v * 190, 2) * 0.5 + noise(u * 3 + id * 9, v * 34, 7) * 0.3 + (id - 0.5) * 0.4;
  const e = Math.min(r - row, 1 - (r - row)) < 0.012 || Math.min(q - col, 1 - (q - col)) < 0.0025 ? 0.55 : 1;
  return [0, 1, 2].map((i) => mix(L[i], D[i], Math.min(1, Math.max(0, g))) * e);
});
