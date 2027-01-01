// First-run setup, built from the gear in the collection.
import { empty } from './store.js';
import { REG } from './registry.js';

export function example() {
  const s = empty(); let n = 0;
  const put = (t, x, z, { p = 0, on = 0, r = 0, o } = {}) => { s.items.push({ i: ++n, t, p, s: on, x, z, r, o: { ...REG.get(t).opt, ...o } }); return n; };
  s.desk.strip = true; s.room.light = 0.4;
  const st = put('stand-2', 0, -0.21, { o: { w: 720, tilt: 22 } });
  put('behringer-crave', -0.18, 0, { p: st, on: 1 }); put('behringer-grind', 0.18, 0, { p: st, on: 1 });
  put('behringer-model-d', -0.166, 0, { p: st, on: 0 }); put('behringer-edge', 0.193, 0, { p: st, on: 0 });
  put('monitor-5', -0.62, -0.24, { r: 0.3 }); put('monitor-5', 0.62, -0.24, { r: -0.3 });
  put('korg-volca-sample', -0.31, 0.08); put('korg-volca-drum', -0.105, 0.08); put('korg-volca-kick', 0.1, 0.08); put('roland-aira-s-1', 0.31, 0.08);
  put('korg-sq-64', -0.05, 0.25); put('behringer-jt-4000m-micro', 0.22, 0.25);
  put('alesis-multimix-8-usb', 0.6, 0.12); put('lamp-arm', -0.66, 0.06, { r: 0.9, o: { reach: 300 } });
  return s;
}
