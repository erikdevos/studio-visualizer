// The window of the showroom. The hall itself is in scene/showroom.js.
import { LAYOUTS, Showroom } from '../scene/showroom.js';

/** h: helper of ui.js; viewer: the device viewer; tempo(): beats per minute; add(id, o): puts it in the studio, says whether there was room */
export function showroom({ h, icons, viewer, stage, tempo, add, toast }) {
  const host = h('div', { className: 'hall' }), tip = h('div', { className: 'pointed', hidden: true }), touch = matchMedia('(pointer: coarse)').matches; let kind = 'series', slept = false, quiet = 0;
  const hall = new Showroom(host, {
    open(id, o) { tip.hidden = true; hall.pause(true); viewer.open(id, o, null, { closed: () => hall.on && hall.pause(false), place: (t, v) => toast(add(t, v) ? 'Placed in your studio.' : 'No free spot left in your studio. Try a bigger desk or a stand.') }); },
    leave: () => close(), hover(i) { tip.hidden = !i; if (i) tip.replaceChildren(h('strong', {}, `${i.reg.brand} ${i.name}`), ` ${i.note}`); }, near(n) { go.value = String(n); },
  });
  const go = h('select', { 'aria-label': 'Go to', onchange: () => { hall.visit(+go.value); hall.walk.pad.focus({ preventScroll: true }); } }); go.addEventListener('keydown', (e) => e.stopPropagation()); // arrows choose here, they don't walk
  const tabs = h('div', { className: 'grp', role: 'radiogroup', 'aria-label': 'Arrange the showroom' }, Object.entries(LAYOUTS).map(([k, [l]]) => { const b = h('button', { type: 'button', role: 'radio', onclick: () => { if (kind === k) return; kind = k; hall.arrange(k); fill(); hall.walk.pad.focus({ preventScroll: true }); } }, l); b.kind = k; return b; }));
  const fill = () => { for (const b of tabs.children) b.setAttribute('aria-checked', String(b.kind === kind)); go.replaceChildren(h('option', { value: '-1' }, kind === 'years' ? 'Go to a year' : 'Go to a table'), ...hall.plan.stops.map((s, n) => h('option', { value: String(n) }, s.name))); go.value = '-1'; hall.stop_ = undefined; };
  const key = (k, l) => h('span', {}, h('kbd', {}, k), l), hint = h('div', { className: 'walkhud' }, touch ? h('span', {}, 'Left thumb walks, right thumb looks. Tap a device to see it up close.') : [key('W A S D', 'walk'), key('Drag', 'look'), key('Click', 'a device to see it up close')]);
  const box = h('dialog', { className: 'showroom', 'aria-label': 'Showroom' }, host, h('div', { className: 'top' }, tabs, go, h('button', { type: 'button', className: 'out', onclick: () => close() }, h('span', { html: icons.close }), h('span', {}, 'Back to my studio'))), tip, hint);
  const close = () => { if (!box.isConnected) return; hall.stop(); box.close(); box.remove(); stage.asleep = slept; stage.touch(); };
  box.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  return {
    hall, get on() { return box.open; }, close,
    open(k = kind) { if (box.open) return; kind = k; slept = !!stage.asleep; stage.asleep = true; document.body.append(box); box.showModal(); hall.bpm = tempo(); hall.start(kind); fill(); hint.hidden = false; clearTimeout(quiet); quiet = setTimeout(() => { hint.hidden = true; }, 12000); },
    key(e) { if (e.key === ' ' && !e.repeat && !e.target.matches('button, select')) { e.preventDefault(); hall.play = !hall.play; hall.touch(); } },
  };
}
