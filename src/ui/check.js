// The setup check in the Cables tab: power, mixer and MIDI, each with what it needs, what you have and what to do about it.
import { REG } from '../registry.js';
import { checkSetup } from '../data/check.js';

const WORD = { short: 'Too few', note: 'Check', ask: 'Fill in', ok: 'Fits', none: 'Nothing yet' };
const s = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`, name = (it) => REG.get(it.t).name;
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
/** names, with a count for the ones you have more of */
const names = (items) => { const n = new Map(); for (const x of items) n.set(name(x), (n.get(name(x)) || 0) + 1); return list([...n].map(([k, v]) => (v > 1 ? `${v}× ${k}` : k))); };

/** `state`, `all` = every cable, also the kinds that are not drawn, `studio`; `done` saves and shows the panel again */
export function setupCheck({ h, studio, all, done }) {
  const S = studio.state, many = studio.plans.length > 1, desk = (n) => (many ? `Desk ${n + 1}` : 'The desk');
  const deskOf = (it) => { const n = studio.deskOf(it); if (n >= 0) return n; const root = it.p ? studio.item(it.p) : it; return studio.nearDesk(root.x, root.z); };
  const strips = S.room.size === 'space' ? [] : [...(studio.wires.plugged?.values() || [])].flatMap((p) => p.desks.filter((n) => n !== p.root).map((n) => [n, p.root]));
  const C = checkSetup(S, all.links, deskOf, strips);
  /** a number you can fill in; saved when you leave the field or press Enter */
  const ask = (id, label, value, set, none) => h('label', { className: 'have' }, h('span', {}, label), h('input', { type: 'number', id, min: 0, max: 99, step: 1, inputMode: 'numeric', value: value || !none ? String(value) : '', placeholder: none ? '?' : '', onchange: (e) => { const v = Math.min(99, Math.max(0, Math.round(+e.target.value) || 0)); setTimeout(() => { const at = document.activeElement?.id; set(v); done(); if (at) document.getElementById(at)?.focus(); }); } }));
  const p = (...t) => h('p', {}, ...t), b = (t) => h('strong', {}, t);
  const card = (k, title, r, head, body) => h('details', { className: 'chk', open: studio.checked?.has(k) || false, ontoggle: (e) => { const o = (studio.checked ||= new Set()); e.target.open ? o.add(k) : o.delete(k); } },
    h('summary', { id: `chk-${k}` }, h('b', {}, title), h('span', {}, head), h('i', { className: r.status }, r.status === 'short' && r.short ? `${r.short} short` : WORD[r.status])), h('div', {}, body));

  const P = C.power, rows = P.rows.filter((r) => r.need), usb = rows.reduce((n, r) => n + r.kinds.usb, 0);
  const powerBody = !rows.length ? [p('Nothing to plug in yet.')] : [
    ...rows.map((r) => [p(b(`${desk(r.n)} needs ${s(r.need, 'socket')}`), `: ${list([r.kinds.wall && s(r.kinds.wall, 'power adapter'), r.kinds.iec && s(r.kinds.iec, 'mains cable'), r.kinds.usb && s(r.kinds.usb, 'USB charger'), r.kinds.lamp && s(r.kinds.lamp, 'lamp'), r.strips.length && `the ${r.strips.length > 1 ? 'strips of desks' : 'strip of desk'} ${list(r.strips.map((n) => n + 1))}`].filter(Boolean))}.`, r.status === 'short' ? ` You are ${r.need - r.have} short.` : ''),
      ask(`have-strip-${r.n}`, many ? `Sockets you have at desk ${r.n + 1}` : 'Sockets you have at the desk', r.have, (v) => { studio.plans[r.n].sockets = v; }, true)]).flat(),
    P.chained.length ? p(b('One strip is plugged into another. '), `Fire safety offices advise against that. Give ${list(P.chained.map((r) => `desk ${r.n + 1}`))} ${P.chained.length > 1 ? 'their own outlets' : 'its own outlet'}, under “Power outlets” below.`) : null,
    usb > 1 ? p(`A USB charger with more ports saves sockets: ${usb} devices here run on USB.`) : null,
    P.battery.length ? p(`On batteries, so no socket: ${names(P.battery)}.`) : null,
    p('Wide adapters can cover the socket next to them, and this counts sockets, not watts. Check what your strip and outlet can carry.')];

  const M = C.mixer, one = M.rows.length === 1, need = M.rows.reduce((n, r) => n + r.need, 0), have = M.rows.reduce((n, r) => n + r.have, 0);
  const mixBody = [
    ...M.rows.map((r, n) => [p(b(`${name(r.it)}${one ? '' : ` ${n + 1}`}: ${s(r.need, 'channel')} needed`), r.need ? `. Connected: ${names(r.list)}.` : '. Nothing connected yet.'),
      r.status === 'short' ? p(`You are ${s(r.need - r.have, 'channel')} short. Use a mixer with at least ${r.need} channels, or add a second one for the rest.`) : null,
      r.most > r.need ? p(`${s(r.most - r.need, 'of these has', 'of these have')} a left and a right output. On mono channels those take two each, so up to ${s(r.most, 'channel')} in all.`) : null,
      ask(`have-mix-${r.it.i}`, 'Channels this mixer has', r.have, (v) => { r.it.o.ch = v; })]).flat(),
    !M.rows.length && M.loose.length ? p(b('There is no mixer yet. '), M.loose.length > 1 ? `You need one with at least ${M.loose.length} channels for ${names(M.loose)}.` : `${names(M.loose)} can also go straight into your speakers.`) : null,
    M.rows.length && M.loose.length ? p(b('Not connected to a mixer or speaker: '), `${names(M.loose)}.`) : null,
    !M.rows.length && !M.loose.length ? p(M.makers ? 'Everything that makes sound is connected, without a mixer.' : 'Nothing that makes sound yet.') : null];

  const D = C.midi, sum = (k) => D.rows.reduce((n, r) => n + r[k], 0), out = (r) => s(r.have, 'output');
  const midiBody = [
    ...D.rows.map((r) => [p(b(`${name(r.it)} sends MIDI to ${s(r.list.length, 'device')}`), `: ${names(r.list)}.`),
      r.usb.length ? p(`${s(r.usb.length, 'device has', 'devices have')} a USB port and can go straight to the laptop, with a USB hub if it has too few ports.`) : null,
      !r.set && !r.have ? p(`The ${name(r.it)} has no MIDI output or Thru, so this cable won't work.`) : null,
      r.set && r.status === 'short' ? p(r.pc ? `${r.usb.length ? 'The others need' : 'They need'} a MIDI interface with ${s(r.box, 'output')}.` : `It has ${out(r)}. ${r.box > 8 ? `You need several MIDI thru boxes, with at least ${r.need} outputs together` : `A MIDI thru box with at least ${s(r.box, 'output')} on one of them reaches everything`}.`) : null,
      r.status === 'note' ? p(`It has ${out(r)}. This works if you chain synths through their Thru sockets. A long chain adds a little delay; a thru box with ${s(r.box, 'output')} avoids that.`) : null,
      r.set ? ask(`have-midi-${r.it.i}`, r.pc ? 'Outputs on your MIDI interface' : 'MIDI outputs you have, thru box included', r.have, (v) => { r.it.o.outs = v; }) : null]).flat(),
    !D.rows.length && D.loose.length ? p(b('Nothing sends MIDI yet. '), D.loose.length > 1 ? `Add a sequencer or a laptop to play ${names(D.loose)} together.` : `${names(D.loose)} can play along with a sequencer or a laptop.`) : null,
    D.rows.length && D.loose.length ? p(b('No MIDI cable: '), `${names(D.loose)}.`) : null,
    !D.rows.length && !D.loose.length ? p('Nothing with MIDI yet.') : null];

  return [h('h2', {}, 'Setup check'), h('div', { className: 'chks' },
    card('power', 'Power', P, P.need ? s(P.need, 'socket') : '', powerBody),
    card('mixer', 'Mixer', M, M.rows.length ? `${need} of ${s(have, 'channel')}` : M.loose.length ? s(M.loose.length, 'channel') : '', mixBody),
    card('midi', 'MIDI', D, D.rows.length ? `${sum('need')} of ${s(sum('have'), 'output')}` : '', midiBody))];
}
