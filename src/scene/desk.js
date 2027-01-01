// Desk layouts, tops and legs. All values in metres unless noted.
import * as THREE from 'three';
import { wood } from './textures.js';
import { finish } from './finish.js';

export const LAYOUTS = {
  small: { name: 'Small', w: 120, d: 60, min: [80, 50], max: [140, 80] },
  wide: { name: 'Wide', w: 180, d: 80, min: [140, 60], max: [260, 100] },
  tier: { name: '2-tier', w: 160, d: 80, min: [120, 65], max: [240, 100] },
  corner: { name: 'Corner', w: 190, d: 70, min: [150, 60], max: [260, 90] },
};
export const TOPS = {
  oak: { name: 'Oak', sw: '#c9a26d', tex: ['#d2ad79', '#8f6638', 0.9] },
  walnut: { name: 'Walnut', sw: '#6b4530', tex: ['#8a5c3e', '#38211a', 1] },
  birch: { name: 'Birch', sw: '#e3cda6', tex: ['#ead7b4', '#c09c69', 0.7] },
  black: { name: 'Black oak', sw: '#2b2826', tex: ['#3a3634', '#121110', 1] },
  white: { name: 'White', sw: '#eeeeea', color: '#eeeeea' },
  paint: { name: 'Paint', sw: null },
};
export const LEGS = { square: 'Steel frame', hairpin: 'Hairpin', trestle: 'Trestle', stand: 'Sit-stand', panel: 'Side panels' };

const T = 0.028; // top thickness

export function topMaterial(desk, repeat = 1.2) {
  const t = TOPS[desk.mat] || TOPS.oak;
  if (!t.tex) return finish(new THREE.MeshStandardMaterial({ color: t.color || desk.color }), { unit: 1000, coat: [0.36, 0, 0.3, 0] });
  const map = wood(...t.tex).clone(); map.repeat.set(1 / repeat, 2 / repeat); map.needsUpdate = true;
  return finish(new THREE.MeshStandardMaterial({ map }), { unit: 1000, coat: [0.44, 0, 0.25, 0] });
}

const slab = (shape, mat, y, t = T) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: t - 0.006, bevelThickness: 0.003, bevelSize: 0.003, bevelOffset: -0.003, bevelSegments: 3, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); g.translate(0, y - t + 0.003, 0);
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
};
const rrect = (x0, z0, x1, z1, r = 0.012) => { // shape in (x, -z)
  const s = new THREE.Shape(), a = -z1, b = -z0;
  s.moveTo(x0 + r, a); s.lineTo(x1 - r, a); s.quadraticCurveTo(x1, a, x1, a + r); s.lineTo(x1, b - r); s.quadraticCurveTo(x1, b, x1 - r, b); s.lineTo(x0 + r, b); s.quadraticCurveTo(x0, b, x0, b - r); s.lineTo(x0, a + r); s.quadraticCurveTo(x0, a, x0 + r, a);
  return s;
};
export const bar = (a, b, r, mat, square) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const g = square ? new THREE.BoxGeometry(r * 2, L, r * 2) : new THREE.CylinderGeometry(r, r, L, 14);
  const m = new THREE.Mesh(g, mat); m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); m.castShadow = m.receiveShadow = true; return m;
};

export function buildDesk(desk) {
  const g = new THREE.Group(), W = desk.w / 100, D = desk.d / 100, H = desk.h / 100, mat = topMaterial(desk), y0 = H - T;
  const x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2, surfaces = [], side = desk.side === 'l' ? -1 : 1;
  const metal = finish(new THREE.MeshStandardMaterial({ color: desk.legColor }), { unit: 1000, coat: [0.48, 0.15, 0.8, 0] });
  let feet = [[x0, x1, z0, z1]]; const back = [[x0, x1]];

  if (desk.layout === 'corner') {
    const RD = Math.min(0.75, D), RL = 0.85; // return: depth across x, length along +z
    const rx0 = side > 0 ? x1 - RD : x0, rx1 = side > 0 ? x1 : x0 + RD, zEnd = z1 + RL;
    const s = new THREE.Shape(), c = 0.12, P = side > 0
      ? [[x0, z0], [x0, z1], [rx0 - c, z1], 'c', [rx0, z1 + c], [rx0, zEnd], [x1, zEnd], [x1, z0]]
      : [[x1, z0], [x1, z1], [rx1 + c, z1], 'c', [rx1, z1 + c], [rx1, zEnd], [x0, zEnd], [x0, z0]];
    let curve = 0; P.forEach((p, i) => { if (p === 'c') { curve = 1; return; } if (!i) s.moveTo(p[0], -p[1]); else if (curve) { s.quadraticCurveTo(side > 0 ? rx0 : rx1, -z1, p[0], -p[1]); curve = 0; } else s.lineTo(p[0], -p[1]); });
    g.add(slab(s, mat, H));
    surfaces.push({ y: H, rects: [[x0, x1, z0, z1], [rx0, rx1, z0, zEnd]] });
    feet = [[side > 0 ? x0 : x0 + 0.02, side > 0 ? x1 - 0.02 : x1, z0, z1], [rx0, rx1, z1 + 0.1, zEnd]];
  } else {
    g.add(slab(rrect(x0, z0, x1, z1), mat, H));
    surfaces.push({ y: H, rects: [[x0, x1, z0, z1]] });
  }
  if (desk.layout === 'tier') {
    const sd = 0.3, sh = desk.shelf / 100, sy = H + sh, zf = z0 + sd;
    g.add(slab(rrect(x0, z0, x1, zf), mat, sy, 0.022));
    for (const x of [x0 + 0.05, x1 - 0.05]) { g.add(bar([x, H, z0 + 0.04], [x, sy - 0.022, z0 + 0.04], 0.012, metal, 1), bar([x, H, zf - 0.04], [x, sy - 0.022, zf - 0.04], 0.012, metal, 1)); }
    if (W > 1.7) g.add(bar([0, H, z0 + 0.04], [0, sy - 0.022, z0 + 0.04], 0.012, metal, 1));
    surfaces[0].low = [[x0, x1, z0, zf, sh - 0.024]];
    surfaces.push({ y: sy, rects: [[x0, x1, z0, zf]] });
  }

  // legs
  feet.forEach(([a, b, c, d], n) => {
    const L = a + 0.09, Rr = b - 0.09, B = c + 0.07, F = d - 0.07, solo = n > 0;
    const xs = solo ? [L, Rr] : [L, Rr];
    if (desk.legs === 'square') {
      if (solo) { for (const x of xs) g.add(bar([x, 0, F], [x, y0, F], 0.02, metal, 1)); g.add(bar([L, 0.02, F], [Rr, 0.02, F], 0.02, metal, 1), bar([L, y0 - 0.02, F], [Rr, y0 - 0.02, F], 0.02, metal, 1)); }
      else { for (const x of xs) { for (const z of [B, F]) g.add(bar([x, 0, z], [x, y0, z], 0.02, metal, 1)); for (const y of [0.02, y0 - 0.02]) g.add(bar([x, y, B], [x, y, F], 0.02, metal, 1)); } g.add(bar([L, y0 - 0.02, B], [Rr, y0 - 0.02, B], 0.02, metal, 1)); }
    } else if (desk.legs === 'hairpin') {
      for (const x of xs) for (const z of solo ? [F] : [B, F]) { const sx = x === L ? -1 : 1, sz = z === F ? 1 : -1; g.add(bar([x + sx * 0.03, 0, z + sz * 0.03], [x - sx * 0.05, y0, z], 0.006, metal), bar([x + sx * 0.03, 0, z + sz * 0.03], [x, y0, z - sz * 0.05], 0.006, metal), bar([x + sx * 0.03, 0, z + sz * 0.03], [x, y0, z], 0.006, metal)); const p = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.004, 0.13), metal); p.position.set(x - sx * 0.02, y0 - 0.002, z - sz * 0.02); g.add(p); }
    } else if (desk.legs === 'trestle') {
      const wm = finish(new THREE.MeshStandardMaterial({ color: desk.legColor }), { unit: 1000, coat: [0.62, 0, 0.4, 0] });
      const list = solo ? [(a + b) / 2] : [L + 0.12, Rr - 0.12];
      for (const x of list) { const zb = solo ? F - 0.45 : B; for (const z of [zb + 0.04, F - 0.04]) for (const s of [-1, 1]) g.add(bar([x + s * 0.16, 0, z], [x + s * 0.025, y0, z], 0.016, wm, 1)); g.add(bar([x, y0 - 0.03, zb], [x, y0 - 0.03, F], 0.024, wm, 1)); for (const s of [-1, 1]) g.add(bar([x + s * 0.115, 0.25, zb + 0.04], [x + s * 0.115, 0.25, F - 0.04], 0.012, wm, 1)); }
    } else if (desk.legs === 'stand') {
      const list = solo ? [(a + b) / 2] : [L + 0.12, Rr - 0.12];
      for (const x of list) { const zc = solo ? F - 0.25 : (B + F) / 2; g.add(bar([x, 0.03, zc], [x, y0 * 0.55, zc], 0.04, metal, 1), bar([x, y0 * 0.5, zc], [x, y0, zc], 0.031, metal, 1), bar([x, 0.018, zc - 0.32], [x, 0.018, zc + 0.32], 0.018, metal, 1)); g.add(bar([x, y0 - 0.015, zc - 0.26], [x, y0 - 0.015, zc + 0.26], 0.014, metal, 1)); }
      if (!solo) g.add(bar([L + 0.12, y0 - 0.03, (B + F) / 2], [Rr - 0.12, y0 - 0.03, (B + F) / 2], 0.022, metal, 1));
    } else {
      const pm = mat; const add = (x, z, w, dd) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, y0, dd), pm); m.position.set(x, y0 / 2, z); m.castShadow = m.receiveShadow = true; g.add(m); };
      if (solo) add((a + b) / 2, d - 0.03, b - a - 0.02, 0.024); else { add(a + 0.03, (c + d) / 2, 0.024, d - c - 0.02); add(b - 0.03, (c + d) / 2, 0.024, d - c - 0.02); const m = new THREE.Mesh(new THREE.BoxGeometry(b - a - 0.08, 0.3, 0.018), pm); m.position.set((a + b) / 2, y0 - 0.16, c + 0.05); m.castShadow = true; g.add(m); }
    }
  });
  return { group: g, surfaces, W, D, H, back, zBack: z0, y0, under: desk.legs === 'panel' ? 0.345 : 0.062 };
}
