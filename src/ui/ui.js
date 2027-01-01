import { seriesOf } from '../data/series.js';
import { where } from '../scene/highlight.js';
import { REG, MINE, devices, props } from '../registry.js';
import { LAYOUTS, TOPS, LEGS } from '../scene/desk.js';
import { FLOORS } from '../scene/stage.js';
import { WALLS, COVERS, SIDES, MOODS } from '../scene/walls.js';
import { ARRANGE, MAX_DESKS } from '../scene/plan.js';
import * as store from '../store.js';
import { BPM } from '../scene/clock.js';
import { thumb } from './thumbs.js';
import { KINDS, MIDI_COLORS, AUDIO_COLORS, linksOf, powerType } from '../scene/cables.js';
import { SIZES } from '../models/rugs.js';
import { BOX, PANELS as BOXES, TEMPS, kelvin } from '../scene/softbox.js';

const h = (tag, p = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); } e.append(...kids.flat().filter((x) => x != null && x !== false)); return e; };
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { undo: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'), redo: svg('<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'), dup: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'), del: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'), eye: svg('<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M11 8.5v5M8.5 11h5"/>'), star: svg('<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9L3.5 9.7l5.9-.8z"/>'), turn: svg('<path d="M20 12c0 2.2-3.6 4-8 4s-8-1.8-8-4 3.6-4 8-4c1.9 0 3.7.3 5 .9"/><path d="m18.6 5.2-.9 4-4-.8"/><path d="M12 4v16" stroke-dasharray="1.5 3"/>'), pan: svg('<path d="M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), minus: svg('<path d="M5 12h14"/>'), fit: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), help: svg('<path d="M9 9.2a3 3 0 1 1 4.3 2.7c-.9.4-1.3 1-1.3 2"/><path d="M12 17.4v.1"/>'), moon: svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'), sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>') };
const SHAPES = { side: '<path d="M3 8h19v10H3zM24 8h19v10H24z"/>', facing: '<path d="M12 2h22v6H12zM12 18h22v6H12z"/><circle cx="23" cy="13" r="1.6" fill="currentColor" stroke="none"/>', back: '<path d="M12 6h22v6H12zM12 14h22v6H12z"/><circle cx="23" cy="2" r="1.6" fill="currentColor" stroke="none"/><circle cx="23" cy="24" r="1.6" fill="currentColor" stroke="none"/>', u: '<path d="M14 3h18v6H14zM7 3h6v20H7zM33 3h6v20h-6z"/><circle cx="23" cy="16" r="1.6" fill="currentColor" stroke="none"/>', square: '<path d="M14 1.5h18v6H14zM14 18.5h18v6H14zM7 5h6v16H7zM33 5h6v16h-6z"/><circle cx="23" cy="13" r="1.6" fill="currentColor" stroke="none"/>' };
const LAY = { small: '<rect x="13" y="6" width="20" height="13" rx="1"/>', wide: '<rect x="4" y="6" width="38" height="13" rx="1"/>', tier: '<rect x="5" y="4" width="36" height="17" rx="1"/><path d="M5 10h36"/>', corner: '<path d="M4 3h38v20H29V13H4z"/>' };

const slider = (label, [min, max], val, unit, onLive, onDone, step = 1) => { const f = (v) => (typeof unit === 'function' ? unit(v) : `${Math.round(v)}${unit}`), out = h('output', {}, f(val)); return h('label', { className: 'row' }, h('span', {}, label), out, h('input', { type: 'range', min, max, step, value: val, oninput: (e) => { out.textContent = f(+e.target.value); onLive(+e.target.value); }, onchange: onDone })); };
const CN = { '#1d1e20': 'Black', '#1e1f21': 'Black', '#26282b': 'Black', '#e9e8e3': 'White', '#eceae4': 'White', oak: 'Oak', walnut: 'Walnut', '#8d9092': 'Grey', '#7d8286': 'Grey', '#b9bcbf': 'Silver', '#c8402f': 'Red', '#3f6b57': 'Green', '#d9a441': 'Brass', '#e6b72e': 'Yellow', '#b8673a': 'Copper', '#ffc58a': 'Warm white', '#fff1dc': 'Neutral white', '#ff7a3d': 'Orange', '#ff3f6e': 'Pink', '#7a5cff': 'Violet', '#2fb8ff': 'Blue', '#3ee6a0': 'Mint' };
const paint = { oak: '#c9a26d', walnut: '#6b4530' };
const swatches = (label, list, val, set, custom = true, names) => { const nm = (c, n) => names?.[n] || CN[c] || c; const w = h('div', { className: 'swatches', role: 'group', 'aria-label': label }); const draw = (v) => { w.replaceChildren(...list.map((c, n) => h('button', { type: 'button', title: nm(c, n), 'aria-label': `${label}: ${nm(c, n)}`, 'aria-pressed': String(c === v), style: `background:${paint[c] || c}`, onclick: () => { draw(c); set(c, true); } })), custom ? h('label', { title: 'Pick your own colour', className: list.includes(v) ? '' : 'on' }, h('input', { type: 'color', 'aria-label': `${label}: own colour`, value: v?.[0] === '#' ? v : '#888888', oninput: (e) => set(e.target.value, false), onchange: (e) => { draw(e.target.value); set(e.target.value, true); } })) : ''); }; draw(val); return w; };

/** two-tone sample of a colour version: body and accent */
const dot = (c) => { const [a, b] = c.sw || [c.body, c.body]; return h('span', { className: 'sw', style: `background:linear-gradient(135deg, ${a} 50%, ${b} 50%)` }); };

export function mountUI(studio, history, actions, clock) {
  const S = () => studio.state, D = () => studio.desk.plan, body = h('div', { className: 'body', role: 'tabpanel', id: 'panel' }), count = h('span');
  let tab = 'gear', roomOn = true, q = '', side = 'back', filter = 'mine', brand = '', series = '', mine = new Set(MINE);
  try { const m = JSON.parse(localStorage.getItem('studio-planner.mine')); if (Array.isArray(m)) mine = new Set(m); } catch { /* keep the default list */ }
  const commit = () => studio.commit();
  const liveDesk = () => { studio.rebuildDesk(true); if (studio.crowded) toast(`${studio.crowded} ${studio.crowded > 1 ? 'items don\'t' : 'item doesn\'t'} fit on the desk any more. Go bigger, or remove something.`); else document.querySelector('.toast')?.remove(); };

  // ---- toast
  let tt; const toast = (msg) => { document.querySelector('.toast')?.remove(); const t = h('div', { className: 'toast', role: 'status' }, msg); document.body.append(t); clearTimeout(tt); tt = setTimeout(() => t.remove(), 3200); };

  // ---- catalogue cards, click to place or drag into the scene
  const card = (reg) => {
    const dv = reg.cat === 'device', [w, d] = reg.size(reg.opt), used = S().items.some((x) => x.t === reg.id), t = thumb(reg.id);
    const b = h('button', { type: 'button', title: 'Click to place, or drag onto the desk', 'aria-label': `Place ${dv ? reg.brand + ' ' : ''}${reg.name}` }, t, h('div', {}, h('strong', {}, reg.name), h('small', {}, dv ? reg.brand : reg.note), h('small', {}, `${dv && !reg.verified ? '≈ ' : ''}${Math.round(w)} × ${Math.round(d)} mm`), reg.variants && h('small', { className: 'looks', title: Object.keys(reg.variants).join(', ') }, Object.values(reg.variants).map(dot), `${Object.keys(reg.variants).length} versions`)));
    let dragged = false;
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return; dragged = false; let ghost; const x0 = e.clientX, y0 = e.clientY;
      const mv = (m) => {
        if (!ghost) { if (Math.hypot(m.clientX - x0, m.clientY - y0) < 7) return; const c = document.createElement('canvas'); c.width = t.width; c.height = t.height; c.getContext('2d').drawImage(t, 0, 0); ghost = h('div', { className: 'ghost' }, c); document.body.append(ghost); document.body.classList.add('dragging'); dragged = true; if (b.hasPointerCapture(m.pointerId)) b.releasePointerCapture(m.pointerId); }
        ghost.style.left = m.clientX + 'px'; ghost.style.top = m.clientY + 'px';
        if (!studio.isOut(m.clientX, m.clientY)) { stop(); studio.dragNew(reg.id, m); document.body.classList.add('dragging'); }
      };
      const stop = () => { ghost?.remove(); document.body.classList.remove('dragging'); removeEventListener('pointermove', mv); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); };
      addEventListener('pointermove', mv); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
    });
    b.addEventListener('dragstart', (e) => e.preventDefault());
    b.addEventListener('click', () => { if (dragged) { dragged = false; return; } if (!studio.add(reg.id)) toast(reg.cat === 'stand' ? 'No free spot for this one. Remove another stand first, or try a bigger desk.' : 'No free spot left. Try a bigger desk or a stand.'); });
    const star = dv && h('button', { type: 'button', className: 'star', html: IC.star, title: 'In my collection', 'aria-label': `${reg.name} is in my collection`, 'aria-pressed': String(mine.has(reg.id)), onclick: (e) => { mine.has(reg.id) ? mine.delete(reg.id) : mine.add(reg.id); try { localStorage.setItem('studio-planner.mine', JSON.stringify([...mine])); } catch { /* private mode */ } e.currentTarget.setAttribute('aria-pressed', String(mine.has(reg.id))); } });
    return h('div', { className: 'card' }, b, used && h('span', { className: 'lit', title: 'In your setup' }), star);
  };
  const cards = (list) => h('div', { className: 'cards' }, list.map(card));

  // ---- several desks
  const many = () => studio.desks.length > 1;
  /** which desk is being worked on; new gear lands there */
  const deskPick = (title) => (many() ? [h('h2', {}, title), h('div', { className: 'opts desks', role: 'radiogroup', 'aria-label': title }, studio.desks.map((_, n) => h('button', { type: 'button', role: 'radio', className: 'opt', 'aria-checked': String(n === studio.at), onclick: () => studio.setAt(n) }, String(n + 1))))] : []);
  const seeAll = () => actions.view(many() ? 'angle' : 'front');
  const deskSet = () => {
    const n = studio.desks.length, icon = (k) => `<svg viewBox="0 0 46 26" fill="none" stroke="currentColor" stroke-width="1.6">${SHAPES[k]}</svg>`;
    const out = [h('h2', {}, 'Desks'), h('button', { type: 'button', className: 'opt', style: 'width:100%', disabled: n >= MAX_DESKS, onclick: () => { studio.addDesk(); seeAll(); } }, n >= MAX_DESKS ? `${MAX_DESKS} desks is the most` : 'Add a desk next to it'),
      h('h2', {}, 'Or stand them like this'), h('div', { className: 'opts c2 lays' }, Object.entries(ARRANGE).map(([k, v]) => { const b = h('button', { type: 'button', className: 'opt lay', 'aria-pressed': String(n > 1 && S().shape === k), onclick: () => { const extra = studio.shape(k); seeAll(); if (extra > 0 && k !== 'side') toast(`${extra} more ${extra > 1 ? 'desks have' : 'desk has'} gear on ${extra > 1 ? 'them' : 'it'} and now ${extra > 1 ? 'stand' : 'stands'} on the right.`); } }); b.innerHTML = icon(k); b.append(v.name); return b; }))];
    if (n < 2) return out;
    const act = (l, f) => h('button', { type: 'button', className: 'opt', onclick: f }, l), q = Math.PI / 12;
    return [...out, ...deskPick('Desk you are working on'), h('p', { className: 'hint', style: 'margin:10px 0' }, 'Drag a desk by its top to move it, with everything on it.'),
      h('div', { className: 'opts c3' }, act('Turn left', () => studio.turnDesk(q)), act('Turn right', () => studio.turnDesk(-q)), act('Turn 90°', () => studio.turnDesk(Math.PI / 2))),
      h('div', { className: 'opts c2', style: 'margin-top:7px' }, act('Same look for all', () => { studio.sameLook(); toast('All desks have the same colours, legs and height now.'); }), act('Remove this desk', () => { const lost = studio.removeDesk(); seeAll(); toast(lost ? `Desk removed. ${lost} ${lost > 1 ? 'items' : 'item'} had no room on the other desks. Undo brings everything back.` : 'Desk removed. Undo brings it back.'); }))];
  };

  // ---- the steps
  const seg = (cls, opts, cur, set) => { const w = h('div', { className: `opts ${cls}`, role: 'radiogroup' }); const draw = (v) => w.replaceChildren(...opts.map(([k, label, pre]) => { const b = h('button', { type: 'button', role: 'radio', className: 'opt' + (cls.includes('lays') ? ' lay' : ''), 'aria-checked': String(k === v), onclick: () => { draw(k); set(k); } }); if (pre) b.innerHTML = pre; b.append(label); return b; })); draw(cur); return w; };
  const FILTERS = [['mine', 'My gear'], ['all', 'Everything'], ['synth', 'Synths'], ['drum', 'Drums'], ['sequencer', 'Sequencers'], ['pedal', 'Pedals'], ['other', 'Samplers, FX']];
  /** softboxes above the desks */
  const ceiling = () => {
    const b = S().room.box, live = () => studio.setRoom(), pct = (v) => `${Math.round(v * 100)}%`, on = h('div'), temps = h('div');
    const white = () => temps.replaceChildren(seg('c3', Object.entries(TEMPS).map(([k, l]) => [+k, l, `<span class="sw" style="background:#${kelvin(+k).getHexString()}"></span>`]), b.temp, (k) => { b.temp = k; live(); commit(); draw(); }));
    const draw = () => {
      on.replaceChildren(); if (!b.on) return; white();
      on.append(h('div', { style: 'margin-top:12px' }, h('p', { className: 'hint', style: 'margin:0 0 7px' }, 'Panels'), seg('c4', BOXES.map((n) => [n, String(n)]), b.n, (n) => { b.n = n; live(); commit(); })),
        slider('Hard to soft shadows', BOX.soft, b.soft, (v) => (v < 0.2 ? 'Hard' : v < 0.5 ? 'Medium' : v < 0.8 ? 'Soft' : 'Very soft'), (v) => { b.soft = v; live(); }, commit, 0.05),
        slider('Brightness', BOX.power, b.power, pct, (v) => { b.power = v; live(); }, commit, 0.05), temps,
        slider('Colour of the light', BOX.temp, b.temp, (v) => `${v} K`, (v) => { b.temp = v; live(); }, () => { white(); commit(); }, 100),
        slider('Panel size', BOX.size, b.size, (v) => `${v} × ${v} cm`, (v) => { b.size = v; live(); }, commit, 10), slider('Height above the floor', BOX.height, b.height, ' cm', (v) => { b.height = v; live(); }, commit, 5));
    };
    draw(); return [h('h2', {}, 'Softbox on the ceiling'), seg('c2', [[false, 'Off'], [true, 'On']], b.on, (v) => { b.on = v; live(); commit(); draw(); }), on];
  };
  const onDesk = () => (many() ? [h('div', { className: 'ondesk' }, h('span', {}, 'Goes on desk'), ...deskPick('Goes on desk').slice(1))] : []);
  /** a ready-made look; undo brings the old one back */
  const mood = (m) => {
    const r = S().room; r.light = m.light; r.floor = m.floor; Object.keys(SIDES).forEach((k, n) => { r.walls[k] = { ...m.walls[n] }; }); Object.assign(r.box, { on: !!m.box }, m.box);
    for (const d of studio.plans) { d.strip = !!m.strip; if (m.strip) [d.stripColor, d.stripPower] = m.strip; }
    S().view.room = true; studio.showView(); studio.rebuildDesk(true); commit(); sync(); show(); toast(`${m.name}. Undo brings your own look back.`);
  };
  const PANELS = {
    desk: () => {
      const d = D(), L = LAYOUTS[d.layout], out = [];
      out.push(...deskSet(), h('h2', {}, many() ? `Desk ${studio.at + 1}` : 'Layout'), seg('c2 lays', Object.entries(LAYOUTS).map(([k, v]) => [k, v.name, `<svg viewBox="0 0 46 26" fill="none" stroke="currentColor" stroke-width="1.6">${LAY[k]}</svg>`]), d.layout, (k) => { Object.assign(d, { layout: k, w: LAYOUTS[k].w, d: LAYOUTS[k].d }); liveDesk(); commit(); show(); seeAll(); }));
      if (d.layout === 'corner') out.push(h('h2', {}, 'Corner on the'), seg('c2', [['l', 'Left'], ['r', 'Right']], d.side, (k) => { d.side = k; liveDesk(); commit(); }));
      out.push(slider('Width', [L.min[0], L.max[0]], d.w, ' cm', (v) => { d.w = v; liveDesk(); }, commit), slider('Depth', [L.min[1], L.max[1]], d.d, ' cm', (v) => { d.d = v; liveDesk(); }, commit), slider('Height', [60, 120], d.h, ' cm', (v) => { d.h = v; liveDesk(); }, commit));
      if (d.layout === 'tier') out.push(slider('Shelf height', [10, 40], d.shelf, ' cm', (v) => { d.shelf = v; liveDesk(); }, commit));
      const tops = () => Object.entries(TOPS).map(([k, v]) => [k, v.name, `<span class="sw" style="background:${v.sw || d.color}"></span>`]);
      out.push(h('h2', {}, 'Top'), seg('c2', tops(), d.mat, (k) => { d.mat = k; liveDesk(); commit(); show(); }));
      if (d.mat === 'paint') out.push(h('div', { style: 'margin-top:12px' }, swatches('Top colour', ['#3f5a50', '#b5432f', '#d9a441', '#34445c', '#cfcac0', '#8d9092'], d.color, (c, end) => { d.color = c; liveDesk(); end && commit(); })));
      out.push(h('h2', {}, 'Legs'), seg('c2', Object.entries(LEGS), d.legs, (k) => { d.legs = k; liveDesk(); commit(); show(); }));
      if (d.legs !== 'panel') out.push(h('div', { style: 'margin-top:12px' }, swatches('Leg colour', ['#1d1e20', '#e9e8e3', '#8d9092', '#c9a26d', '#c8402f'], d.legColor, (c, end) => { d.legColor = c; liveDesk(); end && commit(); })));
      return out;
    },
    room: () => {
      const r = S().room, live = () => studio.setRoom(), out = [];
      roomOn = S().view.room; if (!roomOn) out.push(h('div', { className: 'hint', style: 'margin-top:18px' }, 'The walls and floor are hidden at the moment.', h('button', { type: 'button', className: 'opt', style: 'width:100%;margin-top:7px', onclick: () => studio.setView('room', true) }, 'Show walls and floor')));
      out.push(h('h2', {}, 'Mood'), h('p', { className: 'hint' }, 'Sets the daylight, walls, floor, LED strip and softbox together. Your gear and lamps stay as they are.'), h('div', { className: 'opts c2' }, Object.values(MOODS).map((m) => h('button', { type: 'button', className: 'opt mood', onclick: () => mood(m) }, h('span', { className: 'sw', style: `background:linear-gradient(135deg, ${m.sw[0]} 50%, ${m.sw[1]} 50%)` }), m.name))));
      const on = h('div'), walls = r.walls, draw = () => {
        const w = walls[side], T = WALLS[w.t], K = COVERS[w.k]; on.replaceChildren(h('div', { className: 'gap' }, seg('c2', [...(side === 'back' ? [] : [['open', 'No wall']]), ...Object.entries(WALLS).map(([k, v]) => [k, v.name, `<span class="sw" style="background:${v.colors[0]}"></span>`])], w.t, (k) => { w.t = k; if (WALLS[k]) w.c = WALLS[k].colors[0]; live(); commit(); draw(); })));
        if (!T) return; on.append(h('div', { className: 'gap' }, swatches('Wall colour', T.colors, w.c, (c, end) => { w.c = c; live(); end && commit(); }, true, T.names)),
          h('h2', {}, 'On this wall'), seg('c2', Object.entries(COVERS).map(([k, v]) => [k, v.name]), w.k, (k) => { w.k = k; w.kc = COVERS[k].colors[0]; live(); commit(); draw(); }));
        if (w.k !== 'none') on.append(h('div', { className: 'gap' }, swatches(`${K.name} colour`, K.colors, w.kc, (c, end) => { w.kc = c; live(); end && commit(); }, true, K.names)));
        const same = Object.keys(SIDES).every((k) => JSON.stringify(walls[k]) === JSON.stringify(w)); if (!same) on.append(h('button', { type: 'button', className: 'opt', style: 'width:100%;margin-top:12px', onclick: () => { for (const k in SIDES) Object.assign(walls[k], w); live(); commit(); draw(); } }, 'Make all four walls like this'));
      };
      draw(); out.push(h('h2', {}, 'Walls'), seg('c4', Object.entries(SIDES), side, (k) => { side = k; draw(); }), on, h('h2', {}, 'Floor'), seg('c3', Object.entries(FLOORS).map(([k, v]) => [k, { oak: 'Oak', grey: 'Grey', dark: 'Dark' }[k], `<span class="sw" style="background:${v[0]}"></span>`]), r.floor, (k) => { r.floor = k; live(); commit(); }), h('h2', {}, 'Carpets'), h('p', { className: 'hint' }, 'Click one to lay it under the desk. Click a carpet in the room to select it, then drag it where you like.'), cards(props('rug')));
      return out;
    },
    gear: () => {
      const list = h('div'), words = () => q.toLowerCase().split(/\s+/).filter(Boolean), flat = (t) => t.replace(/[^a-z0-9]/g, '');
      const ofType = (x) => { const c = x.info.category; return filter === 'all' || (filter === 'mine' ? mine.has(x.id) : filter === 'other' ? !['synth', 'drum', 'sequencer', 'pedal'].includes(c) : c === filter); };
      const found = (x, w) => { const n = `${x.brand} ${x.name} ${x.info.type} ${x.info.family || ''} ${seriesOf(x.info)}`.toLowerCase(); return w.every((t) => n.includes(t) || flat(n).includes(flat(t) || t)); };
      const menu = (label, all, set) => h('select', { className: 'pickone', 'aria-label': label, 'data-all': all, onchange: (e) => { set(e.target.value); draw(); body.scrollTop = 0; } });
      const mBrand = menu('Brand', 'All brands', (v) => { brand = v; series = ''; }), mSeries = menu('Series', 'All series', (v) => { series = v; });
      const fill = (m, cur, pool, key) => { const n = new Map(); for (const x of pool) n.set(key(x), (n.get(key(x)) || 0) + 1); m.replaceChildren(h('option', { value: '' }, m.dataset.all), ...[...n].sort((a, b) => a[0].localeCompare(b[0])).map(([k, c]) => h('option', { value: k }, `${k} (${c})`))); m.value = cur; m.classList.toggle('on', !!cur); };
      const draw = () => {
        const w = words(), ser = (x) => seriesOf(x.info), pool = devices.filter((x) => (w.length || ofType(x)) && found(x, w)); // a search looks through everything
        if (brand && !pool.some((x) => x.brand === brand)) brand = series = '';
        const own = pool.filter((x) => !brand || x.brand === brand); if (series && !own.some((x) => ser(x) === series)) series = '';
        fill(mBrand, brand, pool, (x) => x.brand); fill(mSeries, series, own, ser);
        const res = own.filter((x) => !series || ser(x) === series), groups = new Map(); for (const x of res) groups.set(ser(x), [...(groups.get(ser(x)) || []), x]);
        const order = [...groups].sort(([a, x], [b, y]) => x[0].brand.localeCompare(y[0].brand) || a.startsWith('Other') - b.startsWith('Other') || a.localeCompare(b));
        list.replaceChildren(...(res.length ? order.flatMap(([n, l]) => [h('h2', { className: 'series' }, n, h('span', {}, String(l.length))), cards(l)]) : [h('p', { className: 'hint' }, w.length ? `Nothing matches “${q}”. Try a brand or part of the name.` : 'Tap the star on a device to add it to your collection.')]));
      };
      const chips = h('div', { className: 'chips' }), dc = () => chips.replaceChildren(...FILTERS.map(([k, l]) => h('button', { type: 'button', className: 'opt', 'aria-pressed': String(k === filter && !q), onclick: () => { filter = k; q = ''; inp.value = ''; dc(); draw(); body.scrollTop = 0; } }, l)));
      const inp = h('input', { className: 'find', type: 'search', placeholder: `Search ${devices.length} devices`, value: q, 'aria-label': 'Search devices', oninput: (e) => { q = e.target.value; dc(); draw(); } });
      dc(); draw(); return [inp, chips, h('div', { className: 'menus' }, mBrand, mSeries), ...onDesk(), list];
    },
    stands: () => [h('p', { className: 'hint' }, 'Put a stand on the desk, then drop gear on its shelves. With an upright rack selected, the gear you click is mounted in it.'), ...onDesk(), cards(props('stand'))],
    lights: () => {
      const d = D(), on = h('div'), draw = () => { on.replaceChildren(...(d.strip ? [h('div', { style: 'margin-top:12px' }, swatches('Strip colour', ['#ffc58a', '#ff7a3d', '#ff3f6e', '#7a5cff', '#2fb8ff', '#3ee6a0'], d.stripColor, (c, end) => { d.stripColor = c; liveDesk(); end && commit(); })), slider('Brightness', [0.05, 1], d.stripPower, (v) => `${Math.round(v * 100)}%`, (v) => { d.stripPower = v; liveDesk(); }, commit, 0.05)] : [])); };
      draw(); return [...ceiling(), h('h2', {}, 'Lamps'), h('p', { className: 'hint' }, 'Lamps show best with the daylight turned down.'), ...onDesk(), cards(props('lamp')), h('h2', {}, many() ? `LED strip behind desk ${studio.at + 1}` : 'LED strip behind the desk'), seg('c2', [[false, 'Off'], [true, 'On']], d.strip, (v) => { d.strip = v; liveDesk(); commit(); draw(); }), on];
    },
    sound: () => [h('p', { className: 'hint' }, 'Click a monitor to place a left and right pair.'), ...onDesk(), cards(props('speaker')), h('h2', {}, 'Also on the desk'), cards(props('extra'))],
    cables: () => {
      const c = S().cables, live = () => { studio.wires.mark(); commit(); show(); }, all = linksOf({ ...S(), cables: { ...c, power: true, audio: true, midi: true } }), n = (k) => all.links.filter((l) => l.kind === k).length, nm = (it) => REG.get(it.t).name;
      const plural = (k, one) => `${k} ${one}${k === 1 ? '' : 's'}`, changed = c.add.length + c.cut.length + Object.keys(c.tint).length + Object.keys(c.via).length;
      const say = [n('power') ? `Power: ${plural(n('power'), 'plug')} in ${many() ? 'strips under the desks' : 'a strip under the desk'}.` : 'Power: nothing to plug in yet.', !c.auto ? null : all.mixer ? (many() ? `Audio: runs to the mixer on the same desk, or else to your ${nm(all.mixer)}.` : `Audio: everything runs to your ${nm(all.mixer)}.`) : 'Audio: add a mixer and everything connects to it.', !c.auto ? null : all.hub ? `MIDI: runs from your ${nm(all.hub)}.` : 'MIDI: add a sequencer or laptop and it connects your synths.'];
      return [S().view.cables ? null : h('div', { className: 'hint', style: 'margin-bottom:14px' }, 'All cables are hidden at the moment.', h('button', { type: 'button', className: 'opt', style: 'width:100%;margin-top:7px', onclick: () => studio.setView('cables', true) }, 'Show cables')), h('p', { className: 'hint' }, 'Cables follow your gear when you move it. Drag a cable to lay it somewhere else, or click it to recolour or remove it.'),
        h('h2', {}, 'Show'), h('div', { className: 'opts c3' }, Object.entries(KINDS).map(([k, l]) => h('button', { type: 'button', className: 'opt', 'aria-pressed': String(c[k]), onclick: () => { c[k] = !c[k]; live(); } }, l))),
        h('div', { className: 'hint', style: 'margin-top:12px' }, say.filter(Boolean).map((t) => h('div', { style: 'margin-top:4px' }, t))),
        h('h2', {}, 'Connect by hand'), h('div', { className: 'opts c2' }, [['midi', 'Draw MIDI'], ['audio', 'Draw audio']].map(([k, l]) => h('button', { type: 'button', className: 'opt', onclick: () => studio.connect(k) }, l))),
        h('h2', {}, 'Wire audio and MIDI automatically'), seg('c2', [[true, 'On'], [false, 'Off']], c.auto, (v) => { c.auto = v; live(); }),
        changed ? h('button', { type: 'button', className: 'opt', style: 'width:100%;margin-top:9px', onclick: () => { actions.resetCables(); show(); toast('All cables are automatic again. Undo brings your changes back.'); } }, 'Undo my cable changes') : null,
        h('h2', {}, 'Audio colour'), swatches('Audio colour', AUDIO_COLORS, c.audioColor, (v, end) => { c.audioColor = v; studio.wires.mark(); studio.stage.touch(); end && commit(); }),
        h('h2', {}, 'Look around'), h('div', { className: 'opts c2' }, h('button', { type: 'button', className: 'opt', onclick: () => actions.view('under') }, 'Under the desk'), h('button', { type: 'button', className: 'opt', onclick: () => actions.view('angle') }, 'Back to the desk'))].filter(Boolean);
    },
  };
  const STEPS = [['desk', 'Desk', '#dc4a35'], ['gear', 'Gear', '#e87a33'], ['stands', 'Stands', '#eda43a'], ['lights', 'Lights', '#ecd05a'], ['sound', 'Sound', '#f3efdf'], ['cables', 'Cables', '#8fbab4'], ['room', 'Room', '#7f95b8']];
  const steps = h('div', { className: 'steps', role: 'tablist', 'aria-label': 'Build your studio' }, STEPS.map(([k, l, c], i) => h('button', { type: 'button', role: 'tab', id: 't-' + k, 'aria-controls': 'panel', style: `--c:${c}`, onclick: () => { studio.connect(null); tab = k; show(true); } }, h('i'), h('b', {}, String(i + 1)), h('span', {}, l))));
  function show(top) { const y = body.scrollTop; studio.setDeskMode(tab === 'desk'); for (const b of steps.children) b.setAttribute('aria-selected', String(b.id === 't-' + tab)); body.setAttribute('aria-labelledby', 't-' + tab); body.replaceChildren(...PANELS[tab]()); body.scrollTop = top ? 0 : y; }
  const dock = h('aside', { className: 'dock', 'aria-label': 'Planner' }, h('header', {}, h('h1', {}, 'Studio Planner'), count), steps, body);

  // ---- top bar
  const undo = h('button', { type: 'button', html: IC.undo, title: 'Undo (Ctrl/Cmd+Z)', 'aria-label': 'Undo', onclick: () => actions.undo() }), redo = h('button', { type: 'button', html: IC.redo, title: 'Redo (Ctrl/Cmd+Shift+Z)', 'aria-label': 'Redo', onclick: () => actions.redo() });
  const day = h('input', { type: 'range', min: 0, max: 1, step: 0.01, 'aria-label': 'Daylight', oninput: (e) => { S().room.light = +e.target.value; studio.setRoom(); }, onchange: commit });
  // ---- tempo of the whole desk
  const PLAY = svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'), STOP = svg('<rect x="7" y="7" width="10" height="10" rx="1" fill="currentColor"/>');
  const setBpm = (v, end = true) => { const n = Math.min(BPM[1], Math.max(BPM[0], Math.round(+v) || S().tempo.bpm)); S().tempo.bpm = n; if (end) commit(); bpm.value = n; };
  const lamp = h('i', { className: 'beat', 'aria-hidden': 'true' }), play = h('button', { type: 'button', onclick: () => actions.play() }, lamp);
  const bpm = h('input', { type: 'number', min: BPM[0], max: BPM[1], step: 1, inputMode: 'numeric', 'aria-label': 'Tempo in BPM', title: 'Tempo for the whole desk', onfocus: (e) => e.target.select(), onchange: (e) => setBpm(e.target.value), onkeydown: (e) => { if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); } });
  const icon = h('span', { style: 'display:grid' }); play.prepend(icon); play.className = 'play';
  const tempo = h('div', { className: 'grp tempo', role: 'group', 'aria-label': 'Tempo' }, play, h('button', { type: 'button', 'aria-label': 'Slower', onclick: () => setBpm(S().tempo.bpm - 1) }, '−'), bpm, h('span', {}, 'BPM'), h('button', { type: 'button', 'aria-label': 'Faster', onclick: () => setBpm(S().tempo.bpm + 1) }, '+'));
  let was = null; const beat = (pos) => { const on = pos >= 0 && pos % 4 < 1.4; if (on !== was) { was = on; lamp.classList.toggle('on', on); } };
  const showTempo = () => { const on = clock.playing, t = on ? 'Stop the lights (space)' : 'Start the lights (space)'; if (play.title !== t) { play.title = t; play.setAttribute('aria-label', on ? 'Stop' : 'Play'); icon.innerHTML = on ? STOP : PLAY; } if (document.activeElement !== bpm) bpm.value = S().tempo.bpm; };
  // ---- what is shown
  const eye = [['cables', 'Cables', 'C'], ['patch', 'Patch cables', 'P'], ['lit', 'LEDs & screens', 'L'], ['tags', 'Name tags', 'T'], ['room', 'Walls & floor', 'W'], ['contact', 'Contact shadows', 'S']].map(([k, l, key]) => { const b = h('button', { type: 'button', role: 'switch', onclick: () => studio.setView(k) }, h('span', {}, l), h('kbd', { title: `Shortcut: ${key}`, 'aria-hidden': 'true' }, key), h('i', { 'aria-hidden': 'true' })); b.show = () => { b.setAttribute('aria-checked', String(S().view[k])); return !S().view[k]; }; return b; });
  const eyeBtn = h('button', { type: 'button', className: 'eyebtn', title: 'Choose what is shown', 'aria-expanded': 'false', onclick: () => display(!eyes.isConnected) }, 'Display');
  const eyes = h('div', { className: 'menu eye', role: 'group', 'aria-label': 'Display' }, h('h2', {}, 'Show'), eye);
  function display(open) { if (open) { menu(false); const r = eyeBtn.getBoundingClientRect(); document.body.append(eyes); eyes.style.top = `${r.bottom + 8}px`; eyes.style.left = `${Math.max(10, Math.min(r.left, innerWidth - eyes.offsetWidth - 10))}px`; } else eyes.remove(); eyeBtn.setAttribute('aria-expanded', String(open)); }
  const showEyes = () => { const n = eye.filter((b) => b.show()).length; const t = n ? `Choose what is shown (${n} switched off)` : 'Choose what is shown'; eyeBtn.classList.toggle('some', n > 0); eyeBtn.title = t; };
  const menuBtn = h('button', { type: 'button', 'aria-expanded': 'false', onclick: () => menu(!document.querySelector('.menu.save')) }, 'Save & share');
  const bar = h('div', { className: 'bar' }, h('div', { className: 'grp' }, undo, redo), tempo, h('div', { className: 'grp' }, eyeBtn), h('div', { className: 'grp day' }, h('span', { html: IC.moon, style: 'display:grid' }), day, h('span', { html: IC.sun, style: 'display:grid' })), h('div', { className: 'grp', role: 'group', 'aria-label': 'Camera' }, [['angle', 'Angle'], ['front', 'Front'], ['top', 'Top'], ['seat', 'Seat']].map(([k, l]) => h('button', { type: 'button', onclick: () => actions.view(k) }, l))), h('div', { className: 'grp' }, menuBtn));

  // ---- save & share
  function menu(open) {
    document.querySelector('.menu.save')?.remove(); display(false); menuBtn.setAttribute('aria-expanded', String(open)); if (!open) return;
    const ul = h('ul'), inp = h('input', { className: 'find', placeholder: 'Name this setup', 'aria-label': 'Setup name', maxLength: 60 });
    const draw = () => ul.replaceChildren(...store.savedList().map((s) => h('li', {}, h('button', { type: 'button', className: 'opt', title: 'Open this setup', onclick: () => { actions.open(s.state); menu(false); toast(`Opened “${s.name}”`); } }, s.name), h('button', { type: 'button', className: 'opt', 'aria-label': `Delete ${s.name}`, title: 'Delete', onclick: () => { store.removeSaved(s.name); draw(); } }, '×')))); draw();
    const m = h('div', { className: 'menu save', role: 'dialog', 'aria-label': 'Save and share' }, h('h2', {}, 'Saved in this browser'), h('form', { onsubmit: (e) => { e.preventDefault(); const n = inp.value.trim(); if (!n) return inp.focus(); if (store.saveAs(n, S())) { inp.value = ''; draw(); toast(`Saved “${n}”`); } else toast('This browser blocks local storage, so the setup was not saved.'); } }, inp, h('button', { className: 'opt' }, 'Save')), ul,
      h('h2', {}, 'Share'), h('div', { className: 'opts c2' }, h('button', { type: 'button', className: 'opt', onclick: async () => { const l = await store.toLink(S()); try { await navigator.clipboard.writeText(l); toast('Link copied. It contains the whole setup.'); } catch { link.hidden = false; link.value = l; link.select(); } } }, 'Copy link'), h('button', { type: 'button', className: 'opt', onclick: () => actions.picture() }, 'Save picture')));
    const link = h('input', { className: 'find', readOnly: true, hidden: true, 'aria-label': 'Share link', style: 'margin-top:8px;width:100%' }); m.append(link, h('h2', {}, 'Start over'), h('div', { className: 'opts c2' }, h('button', { type: 'button', className: 'opt', onclick: () => { actions.clear(); menu(false); toast('Desk cleared. Undo brings it back.'); } }, 'Clear the desk'), h('button', { type: 'button', className: 'opt', onclick: () => { actions.example(); menu(false); } }, 'Example setup')));
    document.body.append(m); inp.focus();
  }
  addEventListener('pointerdown', (e) => { const m = document.querySelector('.menu'); if (m && !m.contains(e.target) && !menuBtn.contains(e.target) && !eyeBtn.contains(e.target)) menu(false); });
  addEventListener('resize', () => display(false));

  // ---- inspector for the selected item
  const insp = h('div', { className: 'insp' });
  const LBL = { w: 'Width', h: 'Height', tilt: 'Angle', reach: 'Reach' };
  /** panel for a selected cable, or the instructions while cables are being drawn */
  function wirePanel(l) {
    const nm = (i) => (i ? REG.get(studio.item(i).t).name : 'the power strip'), L = studio.link, top = (t, s, ...acts) => h('div', { className: 'top' }, h('div', {}, h('strong', {}, t), h('small', { role: 'status' }, s)), h('div', { className: 'acts' }, acts));
    if (L) return insp.replaceChildren(h('div', {}, top(`Drawing ${L.kind === 'midi' ? 'MIDI' : L.kind} cables`, L.a ? `From ${nm(L.a)}. Now click the device it goes to.` : 'Click two devices, or drag from one to the other.', h('button', { type: 'button', className: 'opt', style: 'width:auto', onclick: () => studio.connect(null) }, 'Done'))));
    if (!l) return inspect(studio.item(studio.sel));
    insp.replaceChildren(h('div', {}, top(`${KINDS[l.kind]} cable`, `${nm(l.a)} to ${nm(l.b)}. Drag it to move it.`, h('button', { type: 'button', html: IC.del, title: 'Remove cable', 'aria-label': 'Remove cable', onclick: () => studio.removeWire() })),
      h('div', { className: 'ctl' }, h('div', { className: 'fld' }, 'Colour', swatches('Cable colour', l.kind === 'midi' ? MIDI_COLORS : l.kind === 'audio' ? AUDIO_COLORS : ['#141516', '#e9e8e3', '#8d9092'], l.color, (c, end) => { S().cables.tint[l.key] = c; studio.wires.mark(); studio.stage.touch(); end && commit(); })),
        S().cables.via[l.key] ? h('div', { className: 'fld' }, 'Placed by hand', h('button', { type: 'button', className: 'opt', style: 'margin-top:6px;width:100%', onclick: () => studio.freeWire() }, 'Put it back')) : null)));
  }
  /** stands and racks for the selected device: click one and it goes straight in */
  let look = 0;
  function standChoice(it) {
    const { here, fresh } = studio.standsFor(it), me = REG.get(it.t).name, strip = h('div', { className: 'stands' }), turn = ++look, note = (r, o) => (r.upright ? `${o.u}U` : '');
    const pick = (reg, small, label, fn) => { const s = h('small', {}, small), b = h('button', { type: 'button', className: 'opt', title: label, 'aria-label': label, onclick: fn }, reg ? thumb(reg.id) : null, h('span', {}, h('strong', {}, reg ? reg.name : 'On the desk'), s)); b.say = (t) => { s.textContent = t; }; strip.append(b); return b; };
    if (it.p) pick(null, 'Take it out', `Take the ${me} out and put it on the desk`, () => { if (!studio.takeOut(it.i)) toast('No free spot on the desk for it.'); });
    for (const s of here) { const reg = REG.get(s.t); pick(reg, 'In your setup', `Put the ${me} in the ${reg.name} that is already in your setup`, () => { if (studio.putIn(it.i, s.i)) toast(`${me} moved. ${where(reg.name)}.`); }); }
    const later = [];
    for (const { reg, o, made } of fresh) {
      const b = pick(reg, ['New', made ? 'made for it' : note(reg, o)].filter(Boolean).join(', '), `Add a ${reg.name} and put the ${me} in it`, () => { const s = studio.putIn(it.i, reg.id, o); if (!s) return toast('No free spot for that stand.'); const now = `${me} is ${/rack/i.test(reg.name) ? 'in' : 'on'} its new ${/^\d/.test(reg.name) ? reg.name : (/^(Angled|Desk|Key)/.test(reg.name) ? reg.name[0].toLowerCase() + reg.name.slice(1) : reg.name)}.`; toast(reg.opt.tiers && s.o.tiers < reg.opt.tiers ? `${now} There was room for ${s.o.tiers} ${s.o.tiers > 1 ? 'tiers' : 'tier'}.` : now); });
      later.push(() => { if (!studio.spotFor(it, reg.id, o)) { b.disabled = true; b.say('No room on the desk now'); strip.append(b); } });
    }
    const step = () => { if (turn !== look || !strip.isConnected || studio.drag) return; later.shift()?.(); if (later.length) setTimeout(step, 0); }; setTimeout(step, 30); // checking for room takes a moment, so it follows after the panel is there
    if (!strip.children.length) return null; return h('div', { className: 'fld wide first' }, 'Stands and racks that fit', strip);
  }
  /** where in the stand: a small map of its places */
  function placeChoice(it) {
    if (studio.surface(it.p, it.s).rack) return h('div', { className: 'fld' }, 'Place in the rack', h('div', { className: 'opts c2', style: 'margin-top:6px' }, [['Up', -1], ['Down', 1]].map(([l, d]) => h('button', { type: 'button', className: 'opt', onclick: () => { if (!studio.hop(it.i, d)) toast(`No free place further ${l.toLowerCase()}.`); } }, l))));
    const rows = it.p && studio.places(it); if (!rows) return null; const n = Math.max(...rows.map((r) => r.length));
    return h('div', { className: `fld${n > 1 ? ' wide' : ''}` }, `Place ${where(REG.get(studio.item(it.p).t).name).startsWith('In') ? 'in the rack' : 'on the stand'}`, h('div', { className: 'opts map', style: `margin-top:6px;grid-template-columns:repeat(${n},minmax(0,1fr))` }, rows.flat().map((c) => { const me = c.who.some((k) => k.i === it.i), txt = c.who.map((k) => REG.get(k.t).name).join(' + ') || 'Free'; return h('button', { type: 'button', className: `opt${c.who.length ? '' : ' free'}`, 'aria-pressed': String(me), 'aria-label': `Tier ${c.tier}${n > 1 ? `, column ${c.col}` : ''}: ${txt}`, onclick: () => { if (!me && !studio.toPlace(it.i, c.id)) toast('It doesn\'t fit there.'); } }, h('span', {}, txt)); })));
  }
  function inspect(it) {
    if (studio.link) return wirePanel(); if (!it && studio.wire) return wirePanel(studio.wireOf(studio.wire));
    insp.replaceChildren(); if (!it) return; const reg = REG.get(it.t), [w, d, hh] = reg.size(it.o), set = (k) => (v, end = true) => { studio.setOpt(k, v); end && commit(); }, ctl = h('div', { className: 'ctl' });
    const act = (ic, l, fn) => h('button', { type: 'button', html: IC[ic], title: l, 'aria-label': l, onclick: fn }), fld = (l, el) => h('div', { className: 'fld' }, l, el);
    if (reg.cat === 'device') ctl.append(...[standChoice(it), placeChoice(it)].filter(Boolean));
    if (!studio.surface(it.p, it.s).rack) ctl.append(slider('Rotation', [-180, 180], Math.round((it.r * 180) / Math.PI), '°', (v) => studio.rotate((v * Math.PI) / 180), () => { commit(); inspect(it); }, 5));
    if (it.p) ctl.append(fld(where(REG.get(studio.item(it.p).t).name), h('button', { type: 'button', className: 'opt', style: 'margin-top:6px;width:100%', onclick: () => studio.select(it.p) }, /rack/i.test(REG.get(studio.item(it.p).t).name) ? 'Select the rack instead' : 'Select the stand instead')));
    for (const [k, r] of Object.entries(reg.ranges || {})) ctl.append(slider(LBL[k], r, it.o[k], k === 'tilt' ? '°' : ' mm', (v) => studio.setOpt(k, v), commit, k === 'tilt' ? 1 : 10));
    for (const [k, r] of Object.entries(reg.choices || {})) ctl.append(fld({ cols: 'Side by side', tiers: 'Tiers', hp: 'Fits', u: 'Height in rack units', len: 'Size in cm' }[k], h('div', { style: 'margin-top:6px' }, seg(k === 'len' ? 'c2' : 'c' + r.length, r.map((n) => [n, k === 'hp' ? (n === 80 ? '70 + 80 HP' : '70 HP only') : k === 'len' ? `${SIZES[n]} × ${n}` : k === 'u' ? `${n}U` : String(n)]), it.o[k], set(k)))));
    if (reg.cat === 'lamp') ctl.append(slider('Brightness', [0.05, 1], it.o.power, (v) => `${Math.round(v * 100)}%`, (v) => studio.setOpt('power', v), commit, 0.05), fld('Light', swatches('Light', reg.lights, it.o.light, set('light'))), fld('Lamp', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.on, set('on')))));
    if (reg.variants) { const all = Object.entries(reg.variants), f = fld('Version', h('div', { style: 'margin-top:6px' }, seg(all.length > 7 ? 'looks c4' : 'looks', all.map(([k, c]) => [k, k, dot(c).outerHTML]), it.o.variant, set('variant')))); if (all.length > 7) f.classList.add('wide'); ctl.append(f); }
    if (reg.colors) ctl.append(fld('Colour', swatches('Colour', reg.colors, it.o.color, set('color'))));
    if ('spacers' in reg.opt) ctl.append(fld('Spacers', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.spacers, set('spacers')))));
    if ('blanks' in reg.opt) ctl.append(fld('Blank panels', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.blanks, set('blanks')))));
    if (reg.gear) ctl.append(fld('Gear', h('button', { type: 'button', className: 'opt', style: 'margin-top:6px;width:100%', onclick: () => { const n = studio.gather(it.i); toast(n ? `Moved ${n} ${reg.gear[n > 1 ? 1 : 0]} into the rack.` : `No loose ${reg.gear[1]}, or no empty bays left.`); } }, `Move my ${reg.gear[1]} in`)));
    if (REG.get(it.t).info?.category === 'sequencer') ctl.append(slider('Tempo of the whole desk', BPM, S().tempo.bpm, ' BPM', (v) => setBpm(v, false), commit));
    if (powerType(it) && S().cables.power) { const c = S().cables, key = `power:${it.i}:0`; ctl.append(fld('Power cable', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], !c.cut.includes(key), (v) => { c.cut = c.cut.filter((k) => k !== key); if (!v) c.cut.push(key); studio.wires.mark(); commit(); })))); }
    if ('patch' in reg.opt) ctl.append(fld('Patch cables', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.patch, set('patch'))), S().view.patch ? null : h('small', {}, 'Hidden for all synths under Display')));
    if (reg.cones) ctl.append(fld('Cone', swatches('Cone', reg.cones, it.o.cone, set('cone'))));
    insp.append(h('div', {}, h('div', { className: 'top' }, h('div', {}, h('strong', {}, reg.brand && reg.brand !== 'Generic' ? `${reg.brand} ${reg.name}` : reg.name), h('small', {}, `${reg.cat === 'device' && !reg.verified ? 'About ' : ''}${Math.round(w)} × ${Math.round(d)} × ${Math.round(reg.tall || reg.h || hh)} mm`)), h('div', { className: 'acts' }, act('eye', 'Look closer', () => studio.focus()), act('dup', 'Duplicate', () => studio.duplicate() || toast('No free spot left for a copy.')), act('del', 'Remove', () => studio.remove()))), ctl));
  }

  // ---- moving around: drag the first two buttons, or click one to use it with every drag
  const C = studio.stage.controls, tools = [['turn', 'Turn', 'Turn the view: drag this button, or click it and drag anywhere'], ['pan', 'Move', 'Move the view: drag this button, or click it and drag anywhere']].map(([k, l, title]) => {
    let far = false; const b = h('button', { type: 'button', html: IC[k], title, 'aria-label': `${l} the view`, onclick: () => { if (!far) C.setTool(k); far = false; } });
    b.addEventListener('pointerdown', (e) => { if (e.button) return; far = false; C.begin(k, e, true); }); b.addEventListener('pointermove', () => { if (C.moved && C.g) far = true; }); b.tool = k; return b;
  });
  const hold = (label, icon, v) => h('button', { type: 'button', html: IC[icon], title: `${label} (${v < 0 ? '+' : '−'})`, 'aria-label': label, onclick: () => C.zoomBy(v) }), helpBtn = h('button', { type: 'button', html: IC.help, title: 'How to move around (?)', 'aria-label': 'How to move around', 'aria-expanded': 'false', onclick: () => help(!guide.isConnected) });
  const nav = h('div', { className: 'nav', role: 'group', 'aria-label': 'Move around' }, h('div', { className: 'grp' }, tools), h('div', { className: 'grp' }, hold('Zoom in', 'plus', -0.32), hold('Zoom out', 'minus', 0.32), h('button', { type: 'button', html: IC.fit, title: 'Fit in view (F)', 'aria-label': 'Fit in view', onclick: () => actions.fit() })), h('div', { className: 'grp' }, helpBtn));
  const pivot = h('i', { className: 'pivot', hidden: true, 'aria-hidden': 'true' }), mac = /Mac|iP/.test(navigator.platform), alt = mac ? 'Option' : 'Alt';
  C.onMode = (m) => { for (const b of tools) { b.setAttribute('aria-pressed', String(C.tool === b.tool)); b.classList.toggle('busy', m === b.tool); } document.body.classList.toggle('moving', !!m); if (m !== 'turn') pivot.hidden = true; }; C.onMode(null);
  C.onPivot = (p) => { if (!p) return; const v = p.clone().project(studio.stage.camera), r = C.el.getBoundingClientRect(); pivot.hidden = v.z > 1; pivot.style.transform = `translate(${r.left + ((v.x + 1) / 2) * r.width}px, ${r.top + ((1 - v.y) / 2) * r.height}px)`; };
  const KEY = 'studio-planner.scroll'; try { if (localStorage.getItem(KEY) === 'move') C.scroll = 'move'; } catch { /* zoom is the default */ }
  const line = (a, ...b) => h('div', {}, h('dt', {}, a), h('dd', {}, ...b.flatMap((x, i) => (i ? [h('br'), x] : [x]))));
  const guide = h('div', { className: 'menu guide', role: 'dialog', 'aria-label': 'How to move around' }, h('h2', {}, 'Move around'), h('dl', {},
    line('Turn', 'Drag an empty spot', `${alt} + drag, or drag with the middle button: also on top of gear`), line('Move', 'Drag with the right button', 'Shift + drag'), line('Zoom', 'Scroll or pinch. It zooms to your pointer'), line('Close-up', 'Double-click a device'), line('Overview', 'Double-click an empty spot, or press F'), line('Desks', 'On the Desk tab, drag a desk by its top', 'R turns it. Hold '+alt+' to place it without snapping'), line('Keys', 'Arrows move, Shift + arrows turn, + and − zoom. With something selected, the arrows move that instead'), line('Touch', 'One finger on an empty spot turns. Two fingers move, zoom and twist')),
    h('h2', {}, 'Two fingers on a trackpad'), (() => { const w = h('div', { className: 'opts c2' }), draw = () => w.replaceChildren(...[['zoom', 'Zoom'], ['move', 'Move']].map(([k, l]) => h('button', { type: 'button', className: 'opt', 'aria-pressed': String(C.scroll === k), onclick: () => { C.scroll = k; try { localStorage.setItem(KEY, k); } catch { /* only for this visit */ } draw(); } }, l))); draw(); return w; })());
  function help(open) { if (open) { menu(false); document.body.append(guide); } else guide.remove(); helpBtn.setAttribute('aria-expanded', String(open)); }
  document.body.append(dock, bar, nav, pivot, insp);
  studio.isOut = (x, y) => { const el = document.elementFromPoint(x, y); return !!el?.closest('.dock'); };
  const inset = () => { const r = dock.getBoundingClientRect(), side = innerWidth > 700; studio.stage.inset = side ? { l: r.width, b: 0 } : { l: 0, b: r.height }; studio.stage.applyInset(); studio.stage.touch(); };
  addEventListener('resize', inset); inset();
  studio.on.select = inspect; studio.on.desk = () => { if (tab !== 'cables') show(); }; studio.on.wire = wirePanel; studio.on.link = () => wirePanel(); studio.on.linked = (ok) => { if (!ok) toast('Those two are already connected.'); if (tab === 'cables') show(); }; studio.on.nolink = () => toast('Cables go between devices, speakers, a laptop or headphones.'); studio.on.drag = (v) => { document.body.classList.toggle('dragging', v); if (!v) inspect(studio.item(studio.sel)); }; studio.on.tight = (n) => toast(`${n} ${n > 1 ? 'devices have' : 'device has'} no free spot on the desk now. Undo brings the rack back.`); studio.on.full = () => toast('No room there, so it went back.');
  const sync = () => { undo.disabled = !history.undoStack.length; redo.disabled = !history.redoStack.length; const n = S().items.filter((x) => REG.get(x.t).cat === 'device').length; count.textContent = `${n} ${n === 1 ? 'device' : 'devices'}`; day.value = S().room.light; showTempo(); showEyes(); };
  return { sync, beat, show, toast, menu, help, refreshCards: () => { if (tab === 'cables' || (tab === 'room' && roomOn !== S().view.room)) show(); else if (tab !== 'desk' && tab !== 'room') for (const c of body.querySelectorAll('.card')) { const id = c.querySelector('canvas').dataset.id, on = S().items.some((x) => x.t === id), l = c.querySelector('.lit'); if (on && !l) c.append(h('span', { className: 'lit', title: 'In your setup' })); if (!on) l?.remove(); } }, inspect: () => inspect(studio.item(studio.sel)) };
}
