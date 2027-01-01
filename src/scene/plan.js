// Where the desks stand in the room. A desk has a spot (x, z) and a turn (r); r = 0 has its back to the wall.
// Metres and radians. Everything on a desk uses the desk's own coordinates, so it moves and turns along.
export const MAX_DESKS = 6;
/** surface ids: tens = which desk, units = which level of that desk; -1 is the floor */
export const PER = 10;
/** room to walk behind desks that stand in the middle */
export const AROUND = 1.6;
export const ARRANGE = {
  side: { name: 'Side by side', n: 2 }, facing: { name: 'Facing, you between', n: 2 }, back: { name: 'Back to back', n: 2 },
  u: { name: 'U shape', n: 3 }, square: { name: 'Square', n: 4 },
};
const RETURN = 0.85, CABLES = 0.04; // length of a corner desk's side part; room kept free for cables behind a desk
const HALF = Math.PI / 2, rd = (v) => Math.round(v * 1e4) / 1e4;

/** top of a desk in its own coordinates: [x0, x1, z0, z1] */
export function rectsOf(d) {
  const x = d.w / 200, z = d.d / 200, out = [[-x, x, -z, z]];
  if (d.layout === 'corner') { const k = Math.min(0.75, z * 2); out.push(d.side === 'l' ? [-x, k - x, -z, z + RETURN] : [x - k, x, -z, z + RETURN]); }
  return out;
}
export const toRoom = (d, x, z) => { const c = Math.cos(d.r), s = Math.sin(d.r); return [d.x + x * c + z * s, d.z - x * s + z * c]; };
export const toDesk = (d, x, z) => { const c = Math.cos(d.r), s = Math.sin(d.r), a = x - d.x, b = z - d.z; return [a * c - b * s, a * s + b * c]; };
const quad = (d, [a, b, e, f]) => [[a, e], [b, e], [b, f], [a, f]].map(([x, z]) => toRoom(d, x, z));
/** outlines of a desk on the floor, with some space for cables behind it */
export const quads = (d, back = 0) => rectsOf(d).map(([a, b, e, f]) => quad(d, [a, b, e - back, f]));

/** do two convex outlines overlap? touching is fine */
export function overlap(A, B) {
  for (const P of [A, B]) for (let i = 0; i < 2; i++) {
    const n = [P[i + 1][1] - P[i][1], P[i][0] - P[i + 1][0]], l = Math.hypot(...n), pr = (Q) => { let a = 1e9, b = -1e9; for (const q of Q) { const t = (q[0] * n[0] + q[1] * n[1]) / l; a = Math.min(a, t); b = Math.max(b, t); } return [a, b]; };
    const [a0, a1] = pr(A), [b0, b1] = pr(B); if (a1 <= b0 + 0.0005 || b1 <= a0 + 0.0005) return false;
  } return true;
}
/** does desk n stand in another one? */
export const blocked = (list, n) => { const A = quads(list[n], CABLES); return list.some((d, i) => i !== n && quads(d, CABLES).some((q) => A.some((a) => overlap(a, q)))); };

/** the space all desks take up together */
export function extent(list, back = 0) {
  const P = list.flatMap((d) => quads(d, back).flat()), X = P.map((p) => p[0]), Z = P.map((p) => p[1]);
  return { x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z) };
}
/** the line the wall stands behind: close to a desk's back, but with room to sit where a desk faces the wall */
export const wallLine = (list) => Math.min(...list.map((d) => extent([d]).z0 - (Math.cos(d.r) < -0.5 ? 1 : 0)));

/** closest free spot for desk n */
export function separate(list, n) {
  if (!blocked(list, n)) return true; const d = list[n], { x, z } = d;
  for (let q = 0.02; q < 6; q += 0.02) for (let k = 0; k < 32; k++) { const t = (k / 32) * Math.PI * 2; d.x = rd(x + Math.cos(t) * q); d.z = rd(z + Math.sin(t) * q); if (Math.abs(d.x) <= 6 && Math.abs(d.z) <= 6 && !blocked(list, n)) return true; }
  Object.assign(d, { x, z }); return false;
}
/** while dragging: line edges up with those of the desks nearby */
export function snap(list, n) {
  const d = list[n], a = extent([d], CABLES); let bx = 0.05, bz = 0.05, dx = 0, dz = 0;
  list.forEach((o, i) => {
    if (i === n) return; const b = extent([o], CABLES);
    for (const p of [a.x0, a.x1]) for (const q of [b.x0, b.x1]) if (Math.abs(q - p) < Math.abs(bx)) { bx = Math.abs(q - p); dx = q - p; }
    for (const p of [a.z0, a.z1]) for (const q of [b.z0, b.z1]) if (Math.abs(q - p) < Math.abs(bz)) { bz = Math.abs(q - p); dz = q - p; }
  }); d.x = rd(d.x + dx); d.z = rd(d.z + dz);
}

/** put the desks in a set shape around the first one; more desks than the shape needs stand in a row next to it */
export function arrange(kind, list) {
  const A = list[0], W = (d) => d.w / 100, D = (d) => d.d / 100, F = (d) => rectsOf(d)[rectsOf(d).length - 1][3], put = (d, x, z, r) => d && Object.assign(d, { x: rd(x), z: rd(z), r });
  put(A, 0, 0, 0); const [, B, C, E] = list, back = -D(A) / 2, use = kind === 'side' ? 1 : ARRANGE[kind].n;
  if (kind === 'facing') put(B, 0, F(A) + 1.3 + F(B), Math.PI);
  if (kind === 'back') put(B, 0, back - D(B) / 2 - CABLES * 2, Math.PI);
  if (kind === 'u' || kind === 'square') {
    const w = Math.max(1.2, W(A)) / 2, sides = [[B, -1], [C, 1]], deep = 1.3; // space in the middle
    for (const [d, s] of sides) put(d, s * (w + F(d)), kind === 'u' ? back + W(d) / 2 : F(A) + deep / 2, -s * HALF);
    if (kind === 'square') put(E, 0, F(A) + deep + F(E), Math.PI);
  }
  for (let i = use; i < list.length; i++) { const x = extent(list.slice(0, i)).x1 + (i === use && kind !== 'side' ? 0.3 : 0); put(list[i], x + W(list[i]) / 2, back + D(list[i]) / 2, 0); }
  for (let i = 1; i < list.length; i++) separate(list, i);
}
