// Power outlets: where they are in the room, and the way a lead takes over the floor to reach one.
// An outlet is { i, w, a, b }: w = the wall it is on, a = metres along that wall, b = its height. On the floor a and b are x and z.
import * as THREE from 'three';
import { rectsOf, toDesk, toRoom } from './plan.js';

export const OUTLET_ON = { back: 'Back wall', left: 'Left wall', right: 'Right wall', front: 'Front wall', floor: 'Floor' };
export const MAX_OUTLETS = 8;
/** lowest and highest outlet on a wall, in metres */
export const OUTLET_Y = [0.15, 1.2];
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(Math.max(a, b), Math.max(a, v));
const NORMAL = { back: [0, 0, 1], left: [1, 0, 0], right: [-1, 0, 0], front: [0, 0, -1], floor: [0, 1, 0] };

/** lowest and highest value of a and b in this room */
export const limits = (w, R) => (w === 'floor' ? [[R.l + 0.15, R.r - 0.15], [R.b + 0.15, R.f - 0.15]] : [w === 'back' || w === 'front' ? [R.l + 0.1, R.r - 0.1] : [R.b + 0.1, R.f - 0.1], [OUTLET_Y[0], R.panels[w] ? 0.8 : OUTLET_Y[1]]]);
/** the outlet in the room: its place and the direction it faces; null when that wall is not there */
export function locate(o, R) {
  if (o.w !== 'floor' && !R.on[o.w]) return null; const [A, B] = limits(o.w, R), a = clamp(o.a, ...A), b = clamp(o.b, ...B), e = 0.004;
  return { i: o.i, w: o.w, a, b, n: V(...NORMAL[o.w]), p: { back: V(a, b, R.b + e), front: V(a, b, R.f - e), left: V(R.l + e, b, a), right: V(R.r - e, b, a), floor: V(a, e, b) }[o.w] };
}
/** the place on a wall or the floor that a ray points at */
export function aim(ray, R) {
  let best = null; const hit = V(0, 0, 0);
  for (const w in NORMAL) {
    if (w !== 'floor' && !R.on[w]) continue; const n = V(...NORMAL[w]); if (ray.direction.dot(n) >= 0) continue;
    const at = { back: V(0, 0, R.b), front: V(0, 0, R.f), left: V(R.l, 0, 0), right: V(R.r, 0, 0), floor: V(0, 0, 0) }[w]; if (!ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, at), hit)) continue;
    const side = w === 'left' || w === 'right', a = side ? hit.z : hit.x, b = w === 'floor' ? hit.z : hit.y, [A, B] = limits(w, R), t = ray.origin.distanceTo(hit), off = Math.max(0, A[0] - a, a - A[1]) + (w === 'floor' ? Math.max(0, B[0] - b, b - B[1]) : Math.max(0, -b, b - 4.5)), score = t + off * 50;
    if (!best || score < best.score) best = { score, w, a: clamp(a, ...A), b: clamp(b, ...B) };
  } return best && { w: best.w, a: Math.round(best.a * 100) / 100, b: Math.round(best.b * 100) / 100 };
}

/** the shortest way over the floor between two points that goes around the desks, not underneath them */
export function floorWays(plans, R) {
  const M = 0.1, boxes = plans.flatMap((d) => rectsOf(d).map((r) => ({ d, r }))), e = 0.02;
  const inside = (p, { d, r: [a, b, c, f] }) => { const [x, z] = toDesk(d, ...p); return x > a + e && x < b - e && z > c + e && z < f - e; };
  const crosses = (p, q, { d, r: [a, b, c, f] }) => {
    const P = toDesk(d, ...p), Q = toDesk(d, ...q); let t0 = 0, t1 = 1;
    for (const [k, lo, hi] of [[0, a + e, b - e], [1, c + e, f - e]]) { const v = Q[k] - P[k]; if (Math.abs(v) < 1e-9) { if (P[k] <= lo || P[k] >= hi) return false; continue; } const u = (lo - P[k]) / v, w = (hi - P[k]) / v; t0 = Math.max(t0, Math.min(u, w)); t1 = Math.min(t1, Math.max(u, w)); } return t0 < t1;
  };
  const nodes = boxes.flatMap(({ d, r: [a, b, c, f] }) => [[a - M, c - M], [b + M, c - M], [b + M, f + M], [a - M, f + M]].map((p) => { const [x, z] = toRoom(d, ...p); return [clamp(x, R.l + 0.05, R.r - 0.05), clamp(z, R.b + 0.035, R.f - 0.05)]; })).filter((p) => !boxes.some((b) => inside(p, b)));
  const free = (p, q, skip) => !boxes.some((b) => !skip.has(b) && crosses(p, q, b)), none = new Set(), seen = new Map();
  return (a, b) => {
    const N = [a, ...nodes, b], end = N.length - 1, out = [a, b].map((p) => new Set(boxes.filter((x) => inside(p, x)))), open = (i, j) => { if (i && j && i !== end && j !== end) { const k = Math.min(i, j) * 99 + Math.max(i, j); if (!seen.has(k)) seen.set(k, free(N[i], N[j], none)); return seen.get(k); } return free(N[i], N[j], new Set([...(i && j ? [] : out[0]), ...(i === end || j === end ? out[1] : [])])); };
    const D = N.map(() => 1e9), from = N.map(() => 0), done = N.map(() => false); D[0] = 0;
    for (;;) { let i = -1; for (let k = 0; k <= end; k++) if (!done[k] && D[k] < 1e9 && (i < 0 || D[k] < D[i])) i = k; if (i < 0) return { pts: [a, b], len: Math.hypot(a[0] - b[0], a[1] - b[1]) + 5 }; if (i === end) break; done[i] = true; for (let k = 1; k <= end; k++) { const l = Math.hypot(N[k][0] - N[i][0], N[k][1] - N[i][1]); if (!done[k] && D[i] + l < D[k] - 1e-6 && open(i, k)) { D[k] = D[i] + l; from[k] = i; } } }
    const pts = []; for (let i = end; i; i = from[i]) pts.unshift(N[i]); return { pts: [a, ...pts], len: D[end] };
  };
}

/** the last stretch of a lead, up to the plug; `hang` = the height it comes down from behind a desk, otherwise it comes over the floor */
export function plugIn(o, r, hang) {
  const { p, n } = o, H = p.y, at = (y, d) => V(p.x + n.x * d, y, p.z + n.z * d);
  if (hang !== undefined) return [H + 0.1 < hang - 0.08 ? at(H + 0.1, 0.05).add(V(0.01, 0, 0)) : at(Math.min(hang, H - 0.14), 0.04), at(H - 0.06, 0.045), at(H - 0.017, 0.022)];
  return [at(r * 2, 0.16), at(Math.min(0.08, H * 0.3), 0.05), at(Math.max(H * 0.5, H - 0.1), 0.045), at(H - 0.017, 0.022)];
}
/** the same for an outlet in the floor: over the plug, then straight down; (x, z) is where the lead comes from */
export const plugDown = ({ p }, r, x, z) => { const d = V(x - p.x, 0, z - p.z); d.lengthSq() > 1e-6 ? d.normalize() : d.set(1, 0, 0); const at = (k, y) => V(p.x + d.x * k, y, p.z + d.z * k); return [at(0.2, r * 2), at(0.11, 0.045), at(0.035, 0.088), at(0, 0.07), at(0, 0.04)]; };

const badges = new Map();
/** round number that floats at an outlet while you work on the cables */
export function badge(text, on) {
  const k = `${text}:${on}`; if (!badges.has(k)) {
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.beginPath(); g.arc(48, 48, 42, 0, 7); g.fillStyle = on ? '#ffb347' : '#f4f5f4'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#1c1f21'; g.stroke(); g.fillStyle = '#1c1f21'; g.font = '800 52px "Archivo Variable", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 48, 51);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; badges.set(k, new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, sizeAttenuation: false }));
  }
  const s = new THREE.Sprite(badges.get(k)); s.scale.setScalar(0.024); s.renderOrder = 9; return s;
}
