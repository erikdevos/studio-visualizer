// The setup check: counts what the setup needs and compares it with what there is. No drawing here, only counting.
// Status: 'ok' = fits, 'short' = not enough, 'note' = fits with a remark, 'ask' = a number is missing, 'none' = nothing to check.
import { REG, outsOf } from '../registry.js';
import { audioOut, isHub, isMixer, midiIn, powerType } from '../scene/cables.js';

const WORST = ['short', 'note', 'ask', 'ok', 'none'];
const worst = (list) => WORST.find((s) => list.includes(s)) || 'none';
const midi = (it) => REG.get(it.t).info?.midi || '', isDevice = (it) => REG.get(it.t).cat === 'device';
const stereo = (it) => /L\/R|stereo/.test(REG.get(it.t).info?.audio || '');

/** sockets per desk. `strips`: [desk, the desk its strip is plugged into]; `deskOf` gives the desk an item gets its power from */
function power(state, deskOf, strips) {
  const rows = [state.desk, ...state.desks].map((d, n) => ({ n, have: d.sockets, kinds: { wall: 0, iec: 0, usb: 0, lamp: 0 }, plugs: 0, strips: strips.filter(([, to]) => to === n).map(([a]) => a), into: strips.find(([a]) => a === n)?.[1] ?? -1 })), battery = [];
  for (const it of state.items) { const t = powerType(it); if (t) { const r = rows[deskOf(it)]; r.plugs++; r.kinds[t]++; } else if (isDevice(it)) battery.push(it); }
  for (const r of rows) { r.need = r.plugs + r.strips.length; r.status = !r.need ? 'none' : !r.have ? 'ask' : r.need > r.have ? 'short' : 'ok'; }
  const chained = rows.filter((r) => r.into >= 0), st = worst(rows.map((r) => r.status));
  return { status: chained.length && st !== 'short' ? 'note' : st, need: rows.reduce((n, r) => n + r.need, 0), short: rows.reduce((n, r) => n + (r.have ? Math.max(0, r.need - r.have) : 0), 0), rows, battery, chained };
}

/** channels per mixer; everything that makes sound has to end up somewhere */
function mixer(items, links) {
  const by = new Map(items.map((x) => [x.i, x])), audio = links.filter((l) => l.kind === 'audio'), makers = items.filter(audioOut);
  const rows = items.filter(isMixer).map((m) => {
    const list = audio.flatMap((l) => { const o = by.get(l.a === m.i ? l.b : l.b === m.i ? l.a : 0); return o && isDevice(o) && (!isMixer(o) || l.b === m.i) ? [o] : []; }); // another mixer counts when it plays into this one
    const need = list.length, most = need + list.filter((o) => stereo(o) || isMixer(o)).length, have = m.o.ch;
    return { it: m, list, need, most, have, status: !need ? 'none' : need > have ? 'short' : most > have ? 'note' : 'ok' };
  });
  // follow the cables from everything you can hear or record
  const heard = new Set(items.filter((x) => isMixer(x) || !isDevice(x)).map((x) => x.i)); for (let grew = true; grew;) { grew = false; for (const { a, b } of audio) if (heard.has(a) !== heard.has(b)) { heard.add(a); heard.add(b); grew = true; } }
  const loose = makers.filter((x) => !heard.has(x.i)), none = !rows.length && loose.length > 0;
  return { status: none ? (loose.length > 1 ? 'short' : 'note') : loose.length && !rows.some((r) => r.status === 'short') ? 'note' : worst(rows.map((r) => r.status)), short: none ? loose.length : rows.reduce((n, r) => n + Math.max(0, r.need - r.have), 0), rows, loose, makers: makers.length };
}

/** MIDI outputs per sequencer or laptop, and for synths that pass MIDI on */
function midiOut(items, links) {
  const by = new Map(items.map((x) => [x.i, x])), from = new Map(), fed = new Set(), sends = (it) => isHub(it) || it.t === 'laptop';
  for (const l of links) { if (l.kind !== 'midi') continue; let a = by.get(l.a), b = by.get(l.b); if (!a || !b) continue; if (!sends(a) && sends(b)) [a, b] = [b, a]; from.has(a) || from.set(a, []); from.get(a).push(b); fed.add(b.i); }
  const rows = [...from].map(([it, list]) => {
    const pc = it.t === 'laptop', usb = pc ? list.filter((x) => REG.get(x.t).info?.usb) : [], wired = list.filter((x) => !usb.includes(x)), ends = wired.filter((x) => !/Thru/.test(midi(x)));
    const have = sends(it) ? it.o.outs : outsOf(midi(it)) + (/Thru/.test(midi(it)) ? 1 : 0), need = wired.length, fits = need <= have, chain = !fits && have > 0 && ends.length <= have;
    // a thru box takes one output; the others stay free for a synth each
    return { it, pc, list, usb, need, have, set: sends(it), chain, box: need - Math.max(0, have - 1), status: fits ? 'ok' : chain ? 'note' : 'short' };
  });
  const loose = items.filter((x) => midiIn(x) && !fed.has(x.i) && !from.has(x));
  return { status: rows.length ? worst(rows.map((r) => r.status)) : loose.length > 1 ? 'note' : 'none', short: rows.reduce((n, r) => n + (r.status === 'short' ? r.need - r.have : 0), 0), rows, loose };
}
export const checkSetup = (state, links, deskOf, strips) => ({ power: power(state, deskOf, strips), mixer: mixer(state.items, links), midi: midiOut(state.items, links) });
