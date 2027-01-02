// State shape, validation, undo history, local saving and share links.
import { REG, RENAMED } from './registry.js';
import { LAYOUTS, TOPS, LEGS } from './scene/desk.js';
import { FLOORS } from './scene/stage.js';
import { BPM } from './scene/clock.js';
import { KINDS, defaultCables } from './scene/cables.js';
import { ARRANGE, MAX_DESKS } from './scene/plan.js';
import { BOX, PANELS, defaultBox } from './scene/softbox.js';
import { WALLS, COVERS, defaultWalls } from './scene/walls.js';
import { ROOM, SIZES } from './scene/room.js';
import { SKIES } from './scene/cosmos.js';
import { FILMS } from './scene/lens.js';
import { WINDOWS } from './scene/daylight.js';
import { MAX_OUTLETS, OUTLET_ON, OUTLET_Y } from './scene/outlets.js';

const KEY = 'studio-planner.current', SAVED = 'studio-planner.saved';
export const defaultDesk = () => ({ x: 0, z: 0, r: 0, layout: 'wide', w: 180, d: 80, h: 74, side: 'r', shelf: 18, mat: 'oak', color: '#3f5a50', legs: 'square', legColor: '#1d1e20', plug: 0, sockets: 0, strip: false, stripColor: '#ff7a3d', stripPower: 0.6 });
export const defaultRoom = () => ({ light: 0.55, win: 'panes', size: 'fit', sky: 'nebula', w: 0, d: 0, x: 0, h: 330, ceil: true, spot: 'wall', outlets: [], walls: defaultWalls(), floor: 'oak', box: defaultBox() });
/** how used everything is, how thick the air is, film and background blur */
export const defaultLook = () => ({ wear: 0.3, air: 0.35, film: 'none', blur: 0 });
export const empty = () => ({ v: 1, desk: defaultDesk(), desks: [], shape: 'side', room: defaultRoom(), look: defaultLook(), tempo: { bpm: 120, on: true }, cables: defaultCables(), view: { cables: true, patch: true, lit: true, tags: true, room: true, contact: true }, items: [] });

const num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const hexc = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
/** the ceiling light */
const boxOf = (b) => { const d = defaultBox(), o = { ...d, on: b?.on === true, n: PANELS.includes(b?.n) ? b.n : d.n }; for (const [k, [lo, hi]] of Object.entries(BOX)) o[k] = num(b?.[k], lo, hi, d[k]); return o; };
/** the four walls; `old` is the one wall colour of setups from before there were more walls */
const wallsOf = (M, old) => { const d = defaultWalls(); d.back.c = hexc(old, d.back.c); for (const [k, w] of Object.entries(d)) { const v = M?.[k]; if (!v || typeof v !== 'object') continue; if (Object.hasOwn(WALLS, v.t) || (v.t === 'open' && k !== 'back')) w.t = v.t; w.c = hexc(v.c, w.c); w.k = one(v.k, COVERS, w.k); w.kc = hexc(v.kc, w.kc); } return d; };
const one = (v, set, d) => (Object.hasOwn(set, v) ? v : d);

/** power outlets with a place of their own; an empty list = one outlet that places itself */
const outletsOf = (L) => { const ids = new Set(); return (Array.isArray(L) ? L : []).slice(0, MAX_OUTLETS).flatMap((o) => { const i = o?.i | 0; if (i < 1 || i > 999 || ids.has(i) || !Object.hasOwn(OUTLET_ON, o.w)) return []; ids.add(i); return [{ i, w: o.w, a: num(o.a, -16, 16, 0), b: o.w === 'floor' ? num(o.b, -16, 16, 0) : num(o.b, ...OUTLET_Y, 0.3) }]; }); };
/** one desk, with every value checked */
function cleanDesk(D) {
  const d = defaultDesk(); if (!D || typeof D !== 'object') D = {};
  d.x = num(D.x, -6, 6, 0); d.z = num(D.z, -6, 6, 0); d.r = num(D.r, -7, 7, 0); d.plug = num(D.plug, 0, 999, 0) | 0; d.sockets = num(D.sockets, 0, 99, 0) | 0; // 0 = not filled in
  d.layout = one(D.layout, LAYOUTS, d.layout); const L = LAYOUTS[d.layout];
  d.w = num(D.w, L.min[0], L.max[0], L.w); d.d = num(D.d, L.min[1], L.max[1], L.d); d.h = num(D.h, 60, 120, d.h); d.shelf = num(D.shelf, 10, 40, d.shelf); d.side = D.side === 'l' ? 'l' : 'r';
  d.mat = one(D.mat, TOPS, d.mat); d.legs = one(D.legs, LEGS, d.legs); d.color = hexc(D.color, d.color); d.legColor = hexc(D.legColor, d.legColor); d.strip = !!D.strip; d.stripColor = hexc(D.stripColor, d.stripColor); d.stripPower = num(D.stripPower, 0, 1, d.stripPower);
  return d;
}
/** Everything loaded from a link, file or storage passes through here. */
export function sanitize(raw) {
  const s = empty(), M = raw?.room || {}; s.desk = cleanDesk(raw?.desk);
  s.desks = (Array.isArray(raw?.desks) ? raw.desks : []).slice(0, MAX_DESKS - 1).map(cleanDesk); s.shape = raw?.shape === 'free' ? 'free' : one(raw?.shape, ARRANGE, 'side');
  s.room = { light: num(M.light, 0, 1, s.room.light), win: one(M.win, WINDOWS, s.room.win), spot: M.spot === 'center' ? 'center' : 'wall', walls: wallsOf(M.walls, M.wall), floor: one(M.floor, FLOORS, s.room.floor), box: boxOf(M.box) };
  const size = (k) => (M[k] ? num(M[k], ...ROOM[k], 0) : 0); Object.assign(s.room, { size: one(M.size, SIZES, 'fit'), sky: one(M.sky, SKIES, 'nebula'), w: size('w'), d: size('d'), x: num(M.x, -600, 600, 0), ceil: M.ceil !== false, h: num(M.h, ...ROOM.h, s.room.box.on ? Math.max(330, s.room.box.height + 38) : 330) }); // w, d = 0: as big as the desks need
  s.room.outlets = outletsOf(M.outlets); for (const d of [s.desk, ...s.desks]) if (!s.room.outlets.some((o) => o.i === d.plug)) d.plug = 0;
  s.tempo = { bpm: Math.round(num(raw?.tempo?.bpm, ...BPM, 120)), on: raw?.tempo?.on !== false };
  for (const k in s.view) s.view[k] = raw?.view?.[k] !== false;
  { const L = raw?.look, d = s.look; s.look = { wear: num(L?.wear, 0, 1, d.wear), air: num(L?.air, 0, 1, d.air), film: one(L?.film, FILMS, d.film), blur: num(L?.blur, 0, 1, d.blur) }; }
  const ids = new Set();
  for (const it of (Array.isArray(raw?.items) ? raw.items : []).slice(0, 200)) {
    const t = RENAMED[it?.t] || it?.t, reg = REG.get(t), i = it?.i | 0; if (!reg || i < 1 || ids.has(i)) continue;
    const o = {};
    for (const [k, dv] of Object.entries(reg.opt)) {
      const v = it.o?.[k];
      if (reg.counts?.[k]) o[k] = Math.round(num(v, ...reg.counts[k], dv));
      else if (reg.texts?.[k]) o[k] = typeof v === 'string' ? v.slice(0, reg.texts[k]) : dv;
      else if (reg.choices?.[k]) o[k] = reg.choices[k].includes(v) ? v : dv;
      else if (typeof dv === 'number') o[k] = k === 'power' ? num(v, 0, 1, dv) : num(v, ...(reg.ranges?.[k] || [dv, dv]), dv);
      else if (typeof dv === 'boolean') o[k] = typeof v === 'boolean' ? v : dv;
      else if (k === 'variant') o[k] = one(v, reg.variants, dv);
      else o[k] = v === 'oak' || v === 'walnut' ? v : hexc(v, dv);
    }
    const hung = reg.on.includes('wall'), at = it.s | 0; // -2 to -5: one of the four walls
    ids.add(i); s.items.push({ i, t, p: hung ? 0 : it.p | 0, s: hung ? (at < -1 && at > -6 ? at : -2) : Math.max(-1, at), x: num(it.x, -16, 16, 0), z: num(it.z, -16, 16, 0), r: num(it.r, -7, 7, 0), o });
  }
  const base = new Map(s.items.map((x) => [x.i, x]));
  for (const it of s.items) { const p = it.p && base.get(it.p); if (it.p && (!p || p.p || p === it)) { it.p = 0; it.s = 0; } }
  const C = raw?.cables || {}, c = s.cables, list = (v) => (Array.isArray(v) ? v.slice(0, 400) : []), ref = (k) => { const m = /^(power|audio|midi):(\d{1,6}):(\d{1,6})$/.exec(k); return !!m && base.has(+m[2]) && (m[3] === '0' || base.has(+m[3])); };
  for (const k of [...Object.keys(KINDS), 'auto']) c[k] = C[k] !== false; c.audioColor = hexc(C.audioColor, c.audioColor);
  c.add = list(C.add).filter((l) => Array.isArray(l) && (l[0] === 'audio' || l[0] === 'midi') && l[1] !== l[2] && base.has(l[1]) && base.has(l[2])).map((l) => l.slice(0, 3)); c.cut = list(C.cut).filter(ref);
  for (const [k, v] of Object.entries(C.tint || {}).slice(0, 400)) if (ref(k) && hexc(v, '')) c.tint[k] = v;
  for (const [k, v] of Object.entries(C.via || {}).slice(0, 400)) { const p = ref(k) ? list(v).slice(0, 6).filter((q) => Array.isArray(q) && [0, 1, 2].every((n) => Number.isFinite(q[n])) && q[2] >= 0).map(([x, z, l]) => [num(x, -16, 16, 0), num(z, -16, 16, 0), l | 0]) : []; if (p.length) c.via[k] = p; }
  return s;
}

// ---- history
export class History {
  constructor() { this.undoStack = []; this.redoStack = []; this.now = null; }
  push(state) { const s = JSON.stringify(state); if (s === this.now) return false; if (this.now) this.undoStack.push(this.now); if (this.undoStack.length > 100) this.undoStack.shift(); this.now = s; this.redoStack = []; return true; }
  undo() { if (!this.undoStack.length) return null; this.redoStack.push(this.now); this.now = this.undoStack.pop(); return JSON.parse(this.now); }
  redo() { if (!this.redoStack.length) return null; this.undoStack.push(this.now); this.now = this.redoStack.pop(); return JSON.parse(this.now); }
}

// ---- local storage
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const loadCurrent = () => { const s = read(KEY); return s ? sanitize(s) : null; };
export const saveCurrent = (s) => write(KEY, s);
export const savedList = () => { const l = read(SAVED); return Array.isArray(l) ? l.filter((x) => x && typeof x.name === 'string' && x.state) : []; };
export const saveAs = (name, state) => write(SAVED, [{ name, at: Date.now(), state }, ...savedList().filter((x) => x.name !== name)]);
export const removeSaved = (name) => write(SAVED, savedList().filter((x) => x.name !== name));

// ---- share links: deflated JSON in the URL hash, so nothing is sent to a server
const pipe = async (bytes, t) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(t)).arrayBuffer());
export async function toLink(state) {
  const b = await pipe(new TextEncoder().encode(JSON.stringify(state)), new CompressionStream('deflate-raw'));
  let s = ''; for (const c of b) s += String.fromCharCode(c);
  return `${location.origin}${location.pathname}#s=${btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
export async function fromHash(hash) {
  const m = /^#s=([\w-]+)$/.exec(hash); if (!m || m[1].length > 40000) return null;
  try { const s = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')); return sanitize(JSON.parse(new TextDecoder().decode(await pipe(Uint8Array.from(s, (c) => c.charCodeAt(0)), new DecompressionStream('deflate-raw'))))); } catch { return null; }
}
