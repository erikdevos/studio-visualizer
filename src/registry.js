// One lookup for everything that can be placed.
import catalog from './data/catalog.json';
import { DEVICES, fallback } from './models/devices.js';
import { buildDevice } from './models/kit.js';
import { PROPS } from './models/props.js';
import './models/rugs.js';
import './models/furnish.js';
import './models/furniture.js';
import './models/plants.js';
import './models/things.js';
import './models/hangings.js';
import './models/neon.js';
import './models/window.js';
import { hasPatch } from './scene/patch.js';

export const REG = new Map();
export const MINE = ['behringer-grind', 'behringer-edge', 'behringer-crave', 'behringer-model-d', 'behringer-jt-4000m-micro', 'roland-aira-s-1', 'korg-volca-sample', 'korg-volca-drum', 'korg-volca-kick', 'korg-sq-64', 'alesis-multimix-8-usb'];
/** devices that got a new id; older setups and links still use the old one */
export const RENAMED = { 'generic-mixer-6fx': 'alesis-multimix-8-usb' };
const cache = new Map();

const device = (info) => {
  const def = DEVICES[info.id] || fallback(info), [w, d, , hr] = def.size, colors = def.colors;
  const pick = (o) => { const c = colors?.[o.variant]; return c ? { size: def.size, opt: { ...def.opt, ...c.opt, body: c.body }, draw: def.make(c.a) } : def; };
  return {
    id: info.id, cat: 'device', on: ['desk'], info, name: info.name, brand: info.brand, verified: !!def.verified, mount: !!def.mount, tall: def.tall, h: hr, front: def.size[2],
    opt: { ...(colors && { variant: Object.keys(colors)[0] }), ...(hasPatch(info.id) && { patch: true }) }, variants: colors, size: () => [w, d, hr + 14],
    build: (o) => { const key = info.id + (o.variant || ''); if (!cache.has(key)) cache.set(key, buildDevice(pick(o))); const g = cache.get(key); return { group: g.clone(), jacks: g.userData.jacks, shared: true }; },
    /** a copy of its own, to throw away after use; full: as sharp as on the desk, with running lights; ppm: how sharp otherwise, in pixels per mm */
    preview: (o, full, ppm = 1.7) => { const g = buildDevice(pick(o), full ? undefined : ppm); return { group: g, jacks: g.userData.jacks, dispose: g.userData.dispose }; },
  };
};
for (const info of catalog) REG.set(info.id, device(info));
for (const p of Object.values(PROPS)) REG.set(p.id, p);
// numbers for the setup check that depend on what you really have: mixer channels, and MIDI outputs with a thru box or interface included
/** how many MIDI outputs a device has, from its description */
export const outsOf = (s = '') => (s.match(/Out\d/g) || s.match(/\bOut\b/g) || []).length;
const count = (r, k, v) => { r.opt = { ...r.opt, [k]: v }; r.counts = { [k]: [0, 99] }; };
for (const r of REG.values()) { if (r.info?.category === 'mixer') count(r, 'ch', r.info.channels); if (r.info?.category === 'sequencer' && outsOf(r.info.midi)) count(r, 'outs', outsOf(r.info.midi)); }
count(REG.get('laptop'), 'outs', 0);

export const devices = [...REG.values()].filter((x) => x.cat === 'device');
export const props = (cat) => [...REG.values()].filter((x) => x.cat === cat);
