// Looking at a device while you work on it. Import it in the browser tab of the dev server; take a screenshot after each call.
//   const s = await import('/.claude/skills/studio-device/scripts/look.js')
//   await s.look('korg-microkorg', 'top', { variant: 'Gold' }, { zoom: 2, x: 100, y: -20 })   views: angle, front, top, back
//   await s.sheet('korg-microkorg')   top, angle, front and back in one picture; s.sheet(id, 'versions') shows every version
//   await s.desk('korg-microkorg', { variant: 'Gold' }, 'back')   on a desk with a mixer, a sequencer and power
//   s.done()
import { Viewer } from '/src/scene/viewer.js';
import { REG } from '/src/registry.js';

const KEY = 'studio-planner.current', before = localStorage.getItem(KEY), wait = (ms) => new Promise((r) => setTimeout(r, ms));
let host, view, grid = [];
const info = (reg, o) => { const [w, d] = reg.size(o); return { name: `${reg.brand} ${reg.name}`, size: [w, d, reg.tall || reg.h + 14], official: reg.verified, versions: reg.variants ? Object.keys(reg.variants) : 1 }; };
const known = (id, o) => { const reg = REG.get(id); if (!reg) throw new Error(`No device "${id}"`); if (o.variant && !reg.variants?.[o.variant]) throw new Error(`${id} has no version "${o.variant}", only: ${Object.keys(reg.variants || {}).join(', ') || 'one'}`); return reg; };

/** one device on its own. zoom 1 = just in view; x, y: move the middle, in mm to the right and towards the front; play: lights run */
export async function look(id, from = 'angle', o = {}, { zoom = 1, x = 0, y = 0, play = false } = {}) {
  const reg = known(id, o), all = { ...reg.opt, ...o }; clear();
  if (!host) { host = document.createElement('div'); host.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#ccc'; document.body.append(host); view = new Viewer(host); view.start(); }
  host.hidden = false; host.style.display = ''; view.resize(); view.show(id, all); view.go(from, true); view.play = play;
  const c = view.camera, t = view.nav.target, side = from === 'back' ? -1 : 1; c.position.sub(t).multiplyScalar(0.85 / zoom).add(t); for (const q of [c.position, t]) { q.x += (x * side) / 1000; q.z += y / 1000; } c.lookAt(t); view.touch();
  await wait(700); return info(reg, all);
}

/** several views in one picture, so one screenshot does. what: a list of views, or 'versions' for every version from the same side */
export async function sheet(id, what = ['top', 'angle', 'front', 'back'], o = {}, from = 'angle') {
  const reg = known(id, o), cells = what === 'versions' ? Object.keys(reg.variants || { One: 0 }).map((v) => [from, reg.variants ? { ...o, variant: v } : o, v]) : what.map((v) => [v, o, v]); if (cells.length > 9) throw new Error('At most 9 in one picture');
  clear(); const box = document.createElement('div'), cols = cells.length < 3 ? 1 : cells.length < 5 ? 2 : 3; box.style.cssText = `position:fixed;inset:0;z-index:99999;background:#888;display:grid;gap:2px;grid-template-columns:repeat(${cols},1fr);grid-auto-rows:1fr`; document.body.append(box); grid = [box];
  const els = cells.map(() => { const el = document.createElement('div'); el.style.cssText = 'position:relative;overflow:hidden;min-width:0;min-height:0;background:#ccc'; box.append(el); return el; }); // all of them first: the camera is fitted to the size of its cell
  for (const [i, [v, q, name]] of cells.entries()) {
    const el = els[i], w = new Viewer(el); w.start(); w.resize(); w.show(id, { ...reg.opt, ...q }); w.go(v, true); w.play = false;
    const c = w.camera, t = w.nav.target; c.position.sub(t).multiplyScalar(0.85).add(t); c.lookAt(t); w.touch(); const tag = document.createElement('b'); tag.textContent = name; tag.style.cssText = 'position:absolute;left:6px;top:4px;font:600 12px sans-serif;color:#000'; el.append(tag); grid.push(w);
  }
  await wait(900); return info(reg, { ...reg.opt, ...o });
}
/** the pictures of sheet() away again, with their drawing contexts, of which a browser allows only a few */
function clear() { const [box, ...all] = grid; for (const w of all) { w.stop(); w.renderer.dispose(); w.renderer.forceContextLoss(); } box?.remove(); grid = []; }

/** the device on a test desk in the studio itself, with cables. from: front, back or top. Nothing is saved */
export async function desk(id, o = {}, from = 'back') {
  const reg = known(id, o), { studio, store, stage, ui } = window.app; clear(); if (host) host.style.display = 'none';
  const s = store.empty(); s.desk.strip = true; s.room.light = 0.9; if (from === 'back') s.view.room = false; /* or the wall is in the way; setView() would save */ let n = 0; const put = (t, x, z, q) => { const r = REG.get(t); if (r) s.items.push({ i: ++n, t, p: 0, s: 0, x, z, r: 0, o: { ...r.opt, ...q } }); };
  const w = reg.size({ ...reg.opt, ...o })[0] / 1000; put(id, 0, 0, o); if (reg.info?.category !== 'mixer') put('alesis-multimix-8-usb', w / 2 + 0.2, 0); else put('korg-volca-keys', w / 2 + 0.2, 0); if (reg.info?.category !== 'sequencer') put('korg-sq-64', -w / 2 - 0.25, 0);
  studio.load(store.sanitize(s)); ui.sync?.(); await wait(400);
  const c = stage.camera, obj = studio.objs.get(1).group, p = obj.getWorldPosition(c.position.clone()), far = Math.max(0.75, w * 1.5), at = { back: [0.15, 0.75, -0.9], front: [0, 0.7, 1], top: [0, 1.3, 0.01] }[from];
  if (stage.nav?.target) stage.nav.target.copy(p); c.position.set(p.x + at[0] * far, p.y + at[1] * far, p.z + at[2] * far); c.lookAt(p); stage.touch(); await wait(900);
  return { ...info(reg, { ...reg.opt, ...o }), items: studio.state.items.map((i) => i.t), saved: localStorage.getItem(KEY) === before ? 'setup of the user unchanged' : 'CHANGED, run done() now' };
}

/** takes the test view away and puts the page back as it was */
export function done() {
  const same = localStorage.getItem(KEY) === before; if (!same) before === null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, before);
  clear(); view?.stop(); host?.remove(); host = view = null; setTimeout(() => location.reload(), 50); return same ? 'Saved setup unchanged' : 'Saved setup had changed and was put back';
}
