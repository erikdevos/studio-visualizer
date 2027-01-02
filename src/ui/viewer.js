// The window of the device viewer. What it shows is drawn in scene/viewer.js.
import { REG } from '../registry.js';
import { specsOf } from '../data/specs.js';
import { Viewer, VIEWS } from '../scene/viewer.js';

/** h, dot, swatches: helpers of ui.js; about(reg, o): [name, size]; tempo(): { on, bpm }; place(id, o): puts it in the setup; use(item, o): changes the one that is there */
export function deviceViewer({ h, icons, dot, swatches, about, stage, tempo, place, use }) {
  const host = h('div', { className: 'scene' }), name = h('h2', { id: 'viewer-name' }), size = h('small'), opts = h('div', { className: 'with' }), go = h('button', { type: 'button', className: 'opt go' }), viewer = new Viewer(host); let id, o, it, start, slept, drop;
  const play = h('button', { type: 'button', className: 'opt', onclick: () => run(!viewer.play) }), run = (on) => { viewer.play = on; viewer.touch(); play.textContent = on ? 'Stop the lights' : 'Run the lights'; };
  // ---- specs: next to the device, or below it on a phone. Open or closed is remembered in this browser
  const KEY = 'studio-planner.specs', facts = h('aside', { className: 'specs', tabIndex: 0, 'aria-label': 'Specs' }), info = h('button', { type: 'button', className: 'opt', onclick: () => { spread(facts.hidden); try { localStorage.setItem(KEY, facts.hidden ? 'closed' : 'open'); } catch { /* only for this visit */ } } }, 'Specs');
  const spread = (on) => { facts.hidden = !on; info.setAttribute('aria-pressed', String(on)); };
  function specs() {
    const s = specsOf(REG.get(id).info); info.hidden = !s; if (!s) return spread(false); let was = null; try { was = localStorage.getItem(KEY); } catch { /* as if it is the first time */ }
    const list = s.lacks.length > 1 ? `${s.lacks.slice(0, -1).join(', ')} and ${s.lacks.at(-1)}` : s.lacks[0];
    facts.replaceChildren(h('h3', {}, 'Specs'), h('dl', {}, s.rows.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))), ...(list ? [h('p', {}, `Doesn’t have: ${list}.`)] : []), ...(s.url ? [h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, `More on ${new URL(s.url).hostname.replace(/^www\./, '')}`)] : []), h('p', { className: 'note' }, 'From the catalogue of this app. Check the details before you buy.'));
    facts.scrollTop = 0; spread(was ? was === 'open' : innerWidth > 700);
  }
  const views = h('div', { className: 'grp views', role: 'group', 'aria-label': 'View from' }, Object.entries(VIEWS).map(([k, [l]]) => h('button', { type: 'button', onclick: () => viewer.go(k) }, l)));
  const shut = h('button', { type: 'button', className: 'shut', html: icons.close, title: 'Close (Esc)', 'aria-label': 'Close', onclick: () => close() });
  const box = h('dialog', { className: 'viewer', 'aria-labelledby': 'viewer-name' }, h('div', { className: 'mid' }, host, facts), views, shut, h('div', { className: 'foot' }, h('div', { className: 'who' }, name, size), opts, h('div', { className: 'do' }, info, play, go)));
  /** tidies up at once: the browser's own close event comes a little later, when it may be open again */
  const close = () => { if (!box.isConnected) return; box.close(); box.remove(); viewer.stop(); stage.asleep = slept; stage.touch(); const f = drop; drop = null; f?.closed?.(); };
  box.addEventListener('pointerdown', (e) => { if (e.target === box) close(); }); // next to the window
  box.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); box.addEventListener('close', () => { if (!box.open) close(); });

  const changed = () => Object.keys(o).some((k) => o[k] !== start[k]), button = () => { go.textContent = it ? 'Use this version' : 'Place in my studio'; go.hidden = !!it && !changed(); };
  const set = (k, v) => { o[k] = v; if (k === 'patch') viewer.patch(v); else viewer.show(id, o, true); button(); };
  function choices() {
    const reg = REG.get(id), out = [];
    if (reg.variants) { const now = h('span', {}, o.variant), all = Object.entries(reg.variants).map(([k, c]) => { const b = h('button', { type: 'button', role: 'radio', title: k, 'aria-label': k, 'aria-checked': String(k === o.variant), onclick: () => { for (const x of row.children) x.setAttribute('aria-checked', String(x === b)); now.textContent = k; set('variant', k); } }, dot(c)); return b; }), row = h('div', { className: 'versions', role: 'radiogroup', 'aria-label': 'Version' }, all); out.push(row, now); }
    if (reg.colors) out.push(swatches(reg.colorLabel || 'Colour', reg.colors, o.color, (c) => set('color', c), true, reg.colorNames));
    if ('patch' in reg.opt) { const b = h('button', { type: 'button', className: 'opt', 'aria-pressed': String(!!o.patch), onclick: () => { set('patch', !o.patch); b.setAttribute('aria-pressed', String(o.patch)); } }, 'Patch cables'); out.push(b); }
    opts.replaceChildren(...out); opts.hidden = !out.length;
  }
  go.addEventListener('click', () => { const now = { ...o }, item = it, to = drop?.place || place; close(); item ? use(item, now) : to(id, now); });

  return {
    scene: viewer, get on() { return box.open; },
    /** item: the one in the setup that is looked at, if any; from: { place, closed } when it is opened from somewhere else, such as the showroom */
    open(type, options, item, from) {
      if (box.open) return; const reg = REG.get(type); id = type; o = { ...reg.opt, ...options }; start = { ...o }; it = item; drop = from; slept = !!stage.asleep; [name.textContent, size.textContent] = about(reg, o);
      const t = tempo(); viewer.bpm = t.bpm; play.hidden = reg.cat !== 'device'; choices(); specs(); button(); document.body.append(box); box.showModal(); shut.focus({ preventScroll: true }); stage.asleep = true; viewer.start(); viewer.show(id, o); run(t.on);
    },
    /** keys while it is open */
    key(e) {
      const k = e.key; if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (k === 'Escape') { e.preventDefault(); close(); } else if (facts.contains(e.target) && (k.startsWith('Arrow') || k === ' ')) return; /* scrolls the specs */ else if (k.startsWith('Arrow')) { e.preventDefault(); viewer.nav.press({ key: k, shiftKey: true }); } else if ('+='.includes(k)) viewer.nav.zoomBy(-0.22); else if ('-_'.includes(k)) viewer.nav.zoomBy(0.22);
      else if (k === 'f') viewer.go(viewer.view); else if (k === 'v' && !e.repeat) close(); else if (k === ' ' && !e.repeat && !play.hidden && !e.target.matches('button')) { e.preventDefault(); run(!viewer.play); }
    },
  };
}
