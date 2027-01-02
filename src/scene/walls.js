// The walls of the room: what they are made of, and the curtains and acoustic panels on them.
// Every wall is a group that stands on the floor and looks into the room along its own z axis.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const SIDES = { back: 'Back', left: 'Left', right: 'Right', front: 'Front' };
/** what a wall is made of, with its colours (the first is the one you start with) and the size of one tile in metres */
export const WALLS = {
  plaster: { name: 'Plaster', colors: ['#7f8d86', '#d9d6cd', '#51606e', '#a9745a', '#3a3f43', '#c2a9a1'], tile: [2.4, 2.4] },
  brick: { name: 'Brick', colors: ['#96503a', '#e6e2da', '#4a4543', '#b98d5f'], tile: [1.76, 1], names: ['Red brick', 'Painted white', 'Dark brick', 'Yellow brick'] },
  concrete: { name: 'Concrete', colors: ['#9b9a96', '#c9c7c1', '#5b5c5e'], tile: [2.4, 2.4], names: ['Grey', 'Light grey', 'Dark grey'] },
  slats: { name: 'Wood slats', colors: ['#b98b5a', '#6e472f', '#2b2624'], tile: [0.64, 2.4], names: ['Oak', 'Walnut', 'Black'] },
};
/** what hangs on a wall, and how much room it needs in metres */
export const COVERS = {
  none: { name: 'Nothing', colors: ['#1c1c1e'], deep: 0 },
  curtain: { name: 'Curtain', colors: ['#1c1c1e', '#4b4e52', '#6e1f24', '#22304a', '#e0dace'], deep: 0.15, names: ['Black', 'Grey', 'Dark red', 'Navy', 'Cream'] },
  foam: { name: 'Foam tiles', colors: ['#2b2c2f', '#5d6166', '#8d2f2b', '#2f5573'], deep: 0.07, names: ['Black', 'Grey', 'Red', 'Blue'] },
  fabric: { name: 'Fabric panels', colors: ['#50565c', '#b9b1a1', '#2c2d30', '#8a4a35', '#3f5a50'], deep: 0.07, names: ['Grey', 'Sand', 'Black', 'Rust', 'Green'] },
  diffuser: { name: 'Wood diffusers', colors: ['#b98b5a', '#6e472f', '#2b2624'], deep: 0.14, names: ['Oak', 'Walnut', 'Black'] },
};
const plain = (t = 'plaster', c = WALLS.plaster.colors[0], k = 'none', kc = COVERS.none.colors[0]) => ({ t, c, k, kc });
/** back, left, right, front; t: 'open' = no wall there */
export const defaultWalls = () => ({ back: plain(), left: plain('open'), right: plain('open'), front: plain('open') });

// ---- textures: colour, a mask (0 = mortar) and a height map turned into a normal map. All of them repeat without a seam.
const hash = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
/** smooth noise that repeats after px by py cells */
const noise = (x, y, px, py, s) => {
  const xi = Math.floor(x), yi = Math.floor(y), f = x - xi, g = y - yi, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), X = (n) => ((n % px) + px) % px, Y = (n) => ((n % py) + py) % py;
  const a = hash(X(xi), Y(yi), s), b = hash(X(xi + 1), Y(yi), s), c = hash(X(xi), Y(yi + 1), s), d = hash(X(xi + 1), Y(yi + 1), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const DRAW = {
  plaster: { px: [512, 512], deep: 0.0012, fn: (u, v) => { const n = noise(u * 14, v * 14, 14, 14, 1) * 0.6 + noise(u * 47, v * 47, 47, 47, 2) * 0.4; return [0.97 + 0.05 * noise(u * 4, v * 4, 4, 4, 3), 1, n]; } },
  // 210 x 50 mm bricks with 10 mm joints, every other row shifted by half a brick
  brick: { px: [1408, 800], deep: 0.007, fn: (u, v) => {
    const row = Math.floor(v * 16), q = u * 8 + (row % 2) * 0.5, col = Math.floor(q) % 8, id = hash(col, row, 4), w = (noise(u * 90, v * 50, 90, 50, 5) - 0.5) * 0.006;
    const dx = Math.min(q - Math.floor(q), 1 - (q - Math.floor(q))) * 0.22 + w, dy = Math.min(v * 16 - row, 1 - (v * 16 - row)) * 0.0625 + w, face = step(0.004, 0.0075, Math.min(dx, dy));
    const rough = noise(u * 220, v * 125, 220, 125, 6), blot = noise(u * 30, v * 20, 30, 20, 7), pit = rough > 0.86 ? 0.35 : 0;
    return [face ? 0.72 + id * 0.42 + (blot - 0.5) * 0.3 + (rough - 0.5) * 0.14 - pit * 0.3 : 0.86 + rough * 0.24, face, face * (0.72 + id * 0.16 + blot * 0.1 - pit) + rough * 0.07];
  } },
  // cast panels of 1.2 x 2.4 m with the holes of the formwork
  concrete: { px: [1024, 1024], deep: 0.004, fn: (u, v) => {
    const q = (u * 2) % 1, e = Math.min(Math.min(q, 1 - q) * 1.2, Math.min(v, 1 - v) * 2.4), seam = 1 - step(0.002, 0.005, e), hx = Math.abs(Math.abs(q - 0.5) - 0.3) * 1.2, hy = Math.abs(Math.abs(v - 0.5) - 0.25) * 2.4, hole = 1 - step(0.011, 0.016, Math.hypot(hx, hy));
    const cloud = noise(u * 5, v * 5, 5, 5, 8) * 0.55 + noise(u * 17, v * 12, 17, 12, 9) * 0.3 + noise(u * 60, v * 60, 60, 60, 10) * 0.15, grit = noise(u * 300, v * 300, 300, 300, 11), pore = noise(u * 120, v * 120, 120, 120, 12) > 0.93 ? 1 : 0;
    return [0.8 + cloud * 0.34 + (grit - 0.5) * 0.07 + Math.floor(u * 2) * 0.035 - seam * 0.35 - hole * 0.5 - pore * 0.1, 1, 0.8 + cloud * 0.08 + grit * 0.02 - seam * 0.5 - hole * 0.8 - pore * 0.12];
  } },
  // 28 mm slats with 12 mm of black felt in between
  slats: { px: [768, 1024], deep: 0.012, fn: (u, v) => {
    const n = Math.floor(u * 16), q = (u * 16 - n) * 0.04, x = Math.abs(q - 0.02), id = hash(n, 0, 13), face = 1 - step(0.0135, 0.0145, x);
    const grain = noise(u * 420, v * 14 + id * 40, 420, 14, 14) * 0.6 + noise(u * 130, v * 5, 130, 5, 15) * 0.4;
    return [face ? 0.74 + id * 0.24 + grain * 0.3 : 0.045, 1, face * (1 - 0.12 * step(0.01, 0.0145, x))];
  } },
};
const made = new Map();
function texture(t) {
  if (made.has(t)) return made.get(t);
  const { px: [w, h], deep, fn } = DRAW[t], [tw, th] = WALLS[t].tile, H = new Float32Array(w * h), C = new Uint8Array(w * h * 4), N = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, [l, m, z] = fn((x + 0.5) / w, (y + 0.5) / h); H[i] = z * deep; C[i * 4] = C[i * 4 + 1] = C[i * 4 + 2] = Math.min(255, Math.max(0, l * 205)); C[i * 4 + 3] = m * 255; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, dx = ((H[y * w + ((x + 1) % w)] - H[y * w + ((x + w - 1) % w)]) * w) / (2 * tw), dy = ((H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x]) * h) / (2 * th), k = 127 / Math.hypot(dx, dy, 1);
    N[i * 4] = 128 - dx * k; N[i * 4 + 1] = 128 - dy * k; N[i * 4 + 2] = 128 + k; N[i * 4 + 3] = 255;
  }
  const tex = (data, space) => { const q = new THREE.DataTexture(data, w, h); q.colorSpace = space; q.wrapS = q.wrapT = THREE.RepeatWrapping; q.minFilter = THREE.LinearMipmapLinearFilter; q.magFilter = THREE.LinearFilter; q.generateMipmaps = true; q.anisotropy = 8; q.repeat.set(1 / tw, 1 / th); q.needsUpdate = true; return q; };
  const o = { map: tex(C, THREE.NoColorSpace), normalMap: tex(N, THREE.NoColorSpace) }; made.set(t, o); return o;
}
/** the map only says how light or dark the wall is there; 205 = just the colour itself */
const wallMat = () => {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.95 }); m.userData.mortar = { value: new THREE.Color() };
  m.onBeforeCompile = (s) => { s.uniforms.mortar = m.userData.mortar; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 mortar;').replace('#include <map_fragment>', 'vec4 wl = texture2D(map, vMapUv); diffuseColor.rgb = mix(mortar, diffuseColor.rgb, wl.a) * pow(wl.r * 1.2439, 1.5);'); };
  m.customProgramCacheKey = () => 'wall'; return m;
};

// ---- what hangs on the walls
/** height of the walls when there is no ceiling */
export const TALL = 4.52;
/** how high the curtain rail hangs: below the ceiling, whatever its height */
const railAt = (h) => (h === TALL ? 2.85 : h >= 3.3 ? h - 0.45 : Math.min(2.85, h - 0.05));
function curtain(w, color, g, H) {
  const RAIL = railAt(H);
  const nx = Math.ceil(w / 0.0115), ny = 12, P = [], C = [], I = [], at = (x, y) => {
    const ph = (x / 0.135 + 0.55 * Math.sin(x * 2.3 + 1) + 0.35 * Math.sin(x * 5.9)) * Math.PI * 2 + 0.35 * Math.sin(x * 3.1 + y * 1.4), top = step(RAIL - 0.3, RAIL, y), a = (0.05 + 0.014 * Math.sin(x * 4.7 + 2)) * (1 - 0.45 * top), f = 0.5 + 0.5 * Math.sin(ph);
    return [0.07 + (Math.pow(f, 0.8) - 0.5) * a * 1.6 + 0.006 * Math.sin(y * 2.1 + x * 7), f];
  };
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * w, y = 0.012 + (j / ny) * (RAIL - 0.012), [z, f] = at(x, y), s = 0.16 + 0.84 * Math.pow(f, 1.1); P.push(x, y, z); C.push(s, s, s); if (i < nx && j < ny) { const k = j * (nx + 1) + i; I.push(k, k + 1, k + nx + 2, k, k + nx + 2, k + nx + 1); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals();
  const c = new THREE.Color(color), m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: c, vertexColors: true, roughness: 1, envMapIntensity: 0.7, sheen: 1, sheenRoughness: 0.55, sheenColor: c.clone().lerp(new THREE.Color('#fff'), 0.12).multiplyScalar(0.55) })); m.receiveShadow = true;
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, w, 14).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#17181a', metalness: 0.5, roughness: 0.45 })); rail.position.set(0, RAIL + 0.012, 0.07); g.add(m, rail);
}
const instances = (geo, mat, list, g) => { const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), one = new THREE.Vector3(1, 1, 1); list.forEach(([x, y, z, r = 0], i) => m.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(Z, r), one))); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
/** wedge foam in tiles of 50 cm, every other one turned a quarter */
function foam(w, color, g) {
  const s = new THREE.Shape(), T = 0.498, n = 7; s.moveTo(-T / 2, 0); s.lineTo(-T / 2, 0.018); for (let i = 0; i < n; i++) { const a = -T / 2 + (i * T) / n; s.lineTo(a + (T / n) * 0.42, 0.055); s.lineTo(a + (T / n) * 0.58, 0.055); s.lineTo(a + T / n, 0.018); } s.lineTo(T / 2, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false }); geo.translate(0, 0, -T / 2); geo.rotateX(Math.PI / 2); geo.scale(1, 1, 1);
  const cols = Math.max(2, Math.round(w / 0.5)), L = []; for (let i = 0; i < cols; i++) for (let j = 0; j < 3; j++) L.push([(i - (cols - 1) / 2) * 0.5, 1.15 + j * 0.5, 0, (i + j) % 2 ? Math.PI / 2 : 0]);
  instances(geo, new THREE.MeshStandardMaterial({ color, roughness: 1, envMapIntensity: 0.6 }), L, g);
}
const row = (w, pitch) => { const n = Math.max(1, Math.round(w / pitch)); return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch); };
function fabric(w, color, g) { instances(new RoundedBoxGeometry(0.6, 1.2, 0.05, 3, 0.012), new THREE.MeshStandardMaterial({ color, roughness: 1, envMapIntensity: 0.6 }), row(w, 0.72).map((x) => [x, 1.66, 0.032]), g); }
/** quadratic residue diffuser: wells whose depths follow n² mod 7 */
function diffuser(w, color, g) {
  const W = 0.6, H = 1.2, D = 0.12, n = 14, b = (a, h, d, x, y, z) => new THREE.BoxGeometry(a, h, d).translate(x, y, z), cell = (W - 0.03) / n, L = [b(W, 0.015, D, 0, H / 2 - 0.0075, D / 2), b(W, 0.015, D, 0, -H / 2 + 0.0075, D / 2), b(0.015, H, D, -W / 2 + 0.0075, 0, D / 2), b(0.015, H, D, W / 2 - 0.0075, 0, D / 2)];
  for (let i = 0; i < n; i++) { const x = -W / 2 + 0.015 + (i + 0.5) * cell, d = 0.015 + ((((i + 1) ** 2) % 7) / 4) * 0.08; L.push(b(cell, H - 0.03, d, x, 0, d / 2)); if (i) L.push(b(0.004, H - 0.03, D - 0.004, x - cell / 2, 0, (D - 0.004) / 2)); }
  instances(mergeGeometries(L), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }), row(w, 0.74).map((x) => [x, 1.66, 0.004]), g); for (const q of L) q.dispose();
}
const HANG = { curtain, foam, fabric, diffuser };
/** how far a wall moves back, so its curtain or panels don't end up in the gear */
export const depthOf = (w) => (w.t === 'open' ? 0 : COVERS[w.k].deep);

/** which way you go along a wall, seen from inside the room: 1 = towards larger x or z */
export const ALONG = { back: 1, left: -1, right: 1, front: -1 };

export class Walls {
  constructor(scene) {
    this.group = new THREE.Group(); scene.add(this.group); const white = new THREE.MeshStandardMaterial({ color: '#e8e6df', roughness: 0.6 }); this.w = {};
    for (const k in SIDES) { const g = new THREE.Group(), wall = new THREE.Mesh(new THREE.BufferGeometry(), wallMat()), skirt = new THREE.Mesh(new THREE.BoxGeometry(1, 0.09, 0.016), white), hang = new THREE.Group(); wall.receiveShadow = skirt.receiveShadow = true; const face = new THREE.Group(); face.rotation.x = Math.PI / 2; /* a surface like a desk, tipped up: x along the wall, z down, y into the room */ g.add(wall, skirt, hang, face); g.rotation.y = { back: 0, left: Math.PI / 2, right: -Math.PI / 2, front: Math.PI }[k]; this.group.add(g); this.w[k] = { g, wall, skirt, hang, face, on: false }; }
  }
  /** one wall: its settings, whether it is there, its middle on the floor, its width and height, and where the desks are in front of it (middle, width) */
  set(k, o, on, x, z, width, high, mid, span) {
    const q = this.w[k]; q.on = on && o.t !== 'open'; q.panel = null; if (!q.on) { q.g.visible = false; return; } q.g.position.set(x, 0, z); q.face.position.x = -ALONG[k] * (k === 'back' || k === 'front' ? x : z);
    if (q.width !== width || q.high !== high) { q.width = width; q.high = high; const geo = new THREE.PlaneGeometry(width, high).translate(0, high / 2, 0), P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, P.getX(i), P.getY(i)); q.wall.geometry.dispose(); q.wall.geometry = geo; q.skirt.scale.x = width; q.skirt.position.set(0, 0.045, 0.008); }
    if (q.t !== o.t) { q.t = o.t; Object.assign(q.wall.material, texture(o.t)); q.wall.material.roughness = o.t === 'slats' ? 0.6 : o.t === 'concrete' ? 0.8 : 0.95; q.wall.material.needsUpdate = true; } q.skirt.visible = o.t === 'plaster';
    const c = q.wall.material.color.set(o.c), l = new THREE.Color(o.c).getHSL({}).l, M = q.wall.material.userData.mortar.value.set('#a89f94').multiplyScalar(Math.min(1, 0.3 + l * 1.6)); M.lerp(c, step(0.68, 0.82, l)); // a light wall is painted, joints and all
    const wide = o.k === 'curtain' ? width : Math.min(width - 0.2, span), size = `${wide.toFixed(2)}x${o.k === 'curtain' ? railAt(high).toFixed(2) : 0}`, key = [o.k, o.kc, size].join(); q.hang.position.set(o.k === 'curtain' ? 0 : Math.max((wide - width) / 2, Math.min((width - wide) / 2, mid)), o.k === 'curtain' ? 0 : Math.min(0, high - 2.45), 0);
    if (o.k !== 'none' && o.k !== 'curtain') { const p = q.hang.position; q.panel = [p.x - wide / 2, p.x + wide / 2, 0.88 + p.y, 2.42 + p.y]; }
    if (q.key !== key) {
      const same = q.hang.children[0] && q.key.split(',')[0] === o.k && q.key.split(',')[2] === size; q.key = key;
      if (same && o.k !== 'curtain') q.hang.children[0].material.color.set(o.kc);
      else if (same) { const m = q.hang.children[0].material; m.color.set(o.kc); m.sheenColor.set(o.kc).lerp(new THREE.Color('#fff'), 0.12).multiplyScalar(0.55); }
      else { for (const m of [...q.hang.children]) { m.geometry.dispose(); m.material.dispose(); m.dispose?.(); m.removeFromParent(); } HANG[o.k]?.(wide, o.kc, q.hang, high); if (k !== 'back') q.hang.traverse((m) => { m.castShadow = false; }); }
    }
  }
  /** is this wall drawn now? */
  seen(k) { return this.group.visible && this.w[k].g.visible; }
  /** a wall you look at from behind is left out, so it never hides the room; true when that changed */
  see(camera) {
    let n = false; for (const k in this.w) { const q = this.w[k], p = q.g.position, c = camera.position, on = q.on && { back: c.z > p.z, front: c.z < p.z, left: c.x > p.x, right: c.x < p.x }[k]; if (q.g.visible !== on) { q.g.visible = on; n = true; } } return n;
  }
}

/** ready-made looks: daylight and what it shines through (WINDOWS in daylight.js), walls, floor, LED strip ([colour, brightness] or null) and the softbox ({ ... } or null) */
const W = (t, i = 0, k = 'none', j = 0) => ({ t, c: WALLS[t]?.colors[i] || WALLS.plaster.colors[0], k, kc: COVERS[k].colors[j] }), OPEN = W('open');
export const MOODS = {
  day: { name: 'Daylight', sw: ['#d9d6cd', '#b08a5e'], light: 0.9, win: 'panes', floor: 'oak', walls: [W('plaster', 1), OPEN, OPEN, OPEN], strip: null, box: null },
  night: { name: 'Late-night session', sw: ['#7a3f2d', '#ff7a3d'], light: 0.11, win: 'blinds', floor: 'dark', walls: [W('brick', 0), W('plaster', 4, 'curtain', 0), W('plaster', 4, 'curtain', 0), OPEN], strip: ['#ff7a3d', 0.8], box: null },
  neon: { name: 'Neon', sw: ['#3a2a66', '#ff3f6e'], light: 0.07, win: 'none', floor: 'dark', walls: [W('concrete', 2, 'foam', 0), W('concrete', 2), W('concrete', 2), OPEN], strip: ['#ff3f6e', 1], box: null },
  control: { name: 'Control room', sw: ['#6e472f', '#50565c'], light: 0.42, win: 'leaves', floor: 'oak', walls: [W('slats', 1, 'fabric', 0), W('plaster', 4, 'diffuser', 1), W('plaster', 4, 'diffuser', 1), OPEN], strip: ['#ffc58a', 0.6], box: null },
  blackbox: { name: 'Black box', sw: ['#1c1c1e', '#4b4e52'], light: 0.08, win: 'none', floor: 'grey', walls: ['back', 'left', 'right', 'front'].map(() => W('plaster', 4, 'curtain', 0)), strip: null, box: { n: 1, power: 0.55, temp: 4300, soft: 0.8 } },
  product: { name: 'Product shoot', sw: ['#e6e2da', '#ffffff'], light: 0.42, win: 'none', floor: 'grey', walls: [W('brick', 1), OPEN, OPEN, OPEN], strip: null, box: { n: 2, power: 0.5, temp: 5600, soft: 1 } },
  space: { name: 'Outer space', sw: ['#2a1a66', '#e0489f'], light: 0.5, room: { size: 'space', sky: 'nebula' }, strip: ['#a25bff', 0.9], box: null },
  hole: { name: 'Black hole', sw: ['#08060c', '#ff6a2a'], light: 0.34, room: { size: 'space', sky: 'hole' }, strip: ['#ff5a1f', 0.7], box: null },
};
