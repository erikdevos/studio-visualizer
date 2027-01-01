// How big the room is, worked out from the settings and the desks in it. Metres.
import { AROUND } from './plan.js';
import { SIDES, TALL, depthOf } from './walls.js';

/** fit: as big as the desks need; own: the size you set; open: a floor without an end and no walls; space: nothing at all, the desk floats among the stars */
export const SIZES = { fit: 'Fits the desks', own: 'Own size', open: 'Open space', space: 'Outer space' };
/** rooms without walls */
export const WIDE = ['open', 'space'];
/** smallest and largest room in cm */
export const ROOM = { w: [200, 1200], d: [200, 1200], h: [210, 500] };
const SIDE = 0.06, FRONT = 0.6, GAP = 0.07; // room kept free beside the desks, in front of them, and behind for the cables
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** `e` is the space the desks take up, `line` the line a wall behind them stands on.
 *  l, r, zw and f are where the floor and walls end, `rect` is the part you can use, `zBack` the line the back wall starts behind. */
export function space(R, e, line) {
  const W = R.walls, open = WIDE.includes(R.size), ceil = R.ceil && R.size !== 'space', own = R.size === 'own', p = Object.fromEntries(Object.keys(SIDES).map((k) => [k, open ? 0 : depthOf(W[k])])), on = Object.fromEntries(Object.keys(SIDES).map((k) => [k, !open && W[k].t !== 'open']));
  const panels = Object.fromEntries(Object.keys(SIDES).map((k) => [k, on[k] && W[k].k !== 'none' && W[k].k !== 'curtain'])), x = (e.x0 + e.x1) / 2, mid = R.spot === 'center', h = ceil ? R.h / 100 : TALL, near = { l: e.x0 - 4, r: e.x1 + 4, f: e.z1 + 4 };
  const out = (o) => ({ size: R.size, on, panels, h, ceil, x, z: (e.z0 + e.z1) / 2, ...o, zw: o.zBack - GAP - p.back, rect: { on, panels, ...o.rect, b: o.zBack - GAP - p.back } });
  if (open) { const far = Math.hypot(e.x1 - e.x0, e.z1 - e.z0) / 2 + 3, end = far + 10; return out({ zBack: Math.min(line, e.z0 - 4), l: x - end, r: x + end, f: (e.z0 + e.z1) / 2 + end, fade: [far, end], rect: near, free: [near.l, near.r, near.f] }); }
  // as big as the desks need
  const zb = mid ? Math.min(line, e.z0 - AROUND) : line, L = Math.min(-2.6, e.x0 - 1.7), Q = Math.max(2.6, e.x1 + 1.7), F = Math.max(zb + 3, e.z1 + 1.6), l = L - 0.04 - p.left, r = Q + 0.04 + p.right, f = F + 0.04 + p.front, zw = zb - GAP - p.back;
  if (!own) return out({ zBack: zb, l: on.left ? l : x - 11, r: on.right ? r : x + 11, f: on.front ? f : zw + 16, W: r - l, D: f - zw, rect: { l: on.left ? l : near.l, r: on.right ? r : near.r, f: on.front ? f : near.f }, free: [L, Q, F] });
  const min = [e.x1 - e.x0 + 2 * SIDE + p.left + p.right, e.z1 + FRONT + p.front - (line - GAP - p.back)], w = Math.max(min[0], R.w ? R.w / 100 : r - l), d = Math.max(min[1], R.d ? R.d / 100 : f - zw);
  const a = e.x1 + SIDE + p.right - w / 2, b = Math.max(a, e.x0 - SIDE - p.left + w / 2), cx = clamp(x - R.x / 100, a, b), back = mid ? Math.min(line - GAP - p.back, e.z0 - (d - (e.z1 - e.z0)) / 2) : line - GAP - p.back, q = { l: cx - w / 2, r: cx + w / 2, f: back + d };
  return out({ zBack: back + GAP + p.back, ...q, W: w, D: d, min, off: x - cx, slack: [x - b, x - a], rect: q, free: [q.l + p.left + 0.02, q.r - p.right - 0.02, q.f - p.front - 0.02] });
}
