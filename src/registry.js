// One lookup for everything that can be placed.
import catalog from './data/catalog.json';
import { DEVICES, fallback } from './models/devices.js';
import { buildDevice } from './models/kit.js';
import { PROPS } from './models/props.js';
import './models/rugs.js';
import { hasPatch } from './scene/patch.js';

export const REG = new Map();
export const MINE = ['behringer-grind', 'behringer-edge', 'behringer-crave', 'behringer-model-d', 'behringer-jt-4000m-micro', 'roland-aira-s-1', 'korg-volca-sample', 'korg-volca-drum', 'korg-volca-kick', 'korg-sq-64', 'generic-mixer-6fx'];
const cache = new Map();

const device = (info) => {
  const def = DEVICES[info.id] || fallback(info), [w, d, , hr] = def.size, colors = def.colors;
  const pick = (o) => { const c = colors?.[o.variant]; return c ? { size: def.size, opt: { ...def.opt, ...c.opt, body: c.body }, draw: def.make(c.a) } : def; };
  return {
    id: info.id, cat: 'device', on: ['desk'], info, name: info.name, brand: info.brand, verified: !!def.verified, mount: !!def.mount, tall: def.tall, h: hr, front: def.size[2],
    opt: { ...(colors && { variant: Object.keys(colors)[0] }), ...(hasPatch(info.id) && { patch: true }) }, variants: colors, size: () => [w, d, hr + 14],
    build: (o) => { const key = info.id + (o.variant || ''); if (!cache.has(key)) cache.set(key, buildDevice(pick(o))); const g = cache.get(key); return { group: g.clone(), jacks: g.userData.jacks, shared: true }; },
    preview: (o) => { const g = buildDevice(pick(o), 1.7); return { group: g, dispose: g.userData.dispose }; },
  };
};
for (const info of catalog) REG.set(info.id, device(info));
REG.set('generic-mixer-6fx', device({ id: 'generic-mixer-6fx', brand: 'Generic', name: '6-channel mixer with FX', category: 'mixer', type: 'Mixer' }));
for (const p of Object.values(PROPS)) REG.set(p.id, p);

export const devices = [...REG.values()].filter((x) => x.cat === 'device');
export const props = (cat) => [...REG.values()].filter((x) => x.cat === cat);
