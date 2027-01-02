import { seriesOf } from '../data/series.js';
import { where } from '../scene/highlight.js';
import { REG, MINE, RENAMED, devices, props } from '../registry.js';
import { LAYOUTS, TOPS, LEGS } from '../scene/desk.js';
import { FLOORS, QUALITY } from '../scene/stage.js';
import { photoBar } from './photo.js';
import { deviceViewer } from './viewer.js';
import { showroom } from './showroom.js';
import { WALLS, COVERS, SIDES, MOODS } from '../scene/walls.js';
import { WINDOWS } from '../scene/daylight.js';
import { FILMS } from '../scene/lens.js';
import { ARRANGE, MAX_DESKS } from '../scene/plan.js';
import * as store from '../store.js';
import { BPM } from '../scene/clock.js';
import { thumb } from './thumbs.js';
import { KINDS, MIDI_COLORS, AUDIO_COLORS, linksOf, powerType } from '../scene/cables.js';
import { MAX_OUTLETS, OUTLET_ON, limits } from '../scene/outlets.js';
import { SIZES } from '../models/rugs.js';
import { SIZES as ROOMS, ROOM, WIDE } from '../scene/room.js';
import { SKIES } from '../scene/cosmos.js';
import { setupCheck } from './check.js';
import { BOX, LOW, PANELS as BOXES, TEMPS, kelvin } from '../scene/softbox.js';

const h = (tag, p = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); } e.append(...kids.flat().filter((x) => x != null && x !== false)); return e; };
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { hall: svg('<path d="M3 9.500h18M5 9.500v9M19 9.500v9M6.500 9.500v-3h4.500v3M13.500 9.500v-4.500h4v4.500"/>'), gear: svg('<path d="M10.3 5.6L10.6 2.9L13.4 2.9L13.7 5.6L15.3 6.3L17.4 4.6L19.4 6.6L17.7 8.7L18.4 10.3L21.1 10.6L21.1 13.4L18.4 13.7L17.7 15.3L19.4 17.4L17.4 19.4L15.3 17.7L13.7 18.4L13.4 21.1L10.6 21.1L10.3 18.4L8.7 17.7L6.6 19.4L4.6 17.4L6.3 15.3L5.6 13.7L2.9 13.4L2.9 10.6L5.6 10.3L6.3 8.7L4.6 6.6L6.6 4.6L8.7 6.3z"/><circle cx="12" cy="12" r="2.9"/>'), save: svg('<path d="M5.500 4h10.700L20 7.800V18.500A1.500 1.500 0 0 1 18.500 20h-13A1.500 1.500 0 0 1 4 18.500v-13A1.500 1.500 0 0 1 5.500 4zM8 4v5h7V4M7.500 20v-6.500h9V20"/>'), share: svg('<circle cx="17.500" cy="5.500" r="2.700"/><circle cx="6.500" cy="12" r="2.700"/><circle cx="17.500" cy="18.500" r="2.700"/><path d="m8.900 10.600 6.200-3.700M8.900 13.400l6.200 3.700"/>'), photo: svg('<path d="M4 7.5h3.6L9.2 5h5.6l1.6 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/>'), pick: svg('<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M12 4h1.5M17 4h1.5A1.5 1.5 0 0 1 20 5.5V7M4 12v1.5M4 17.5v1A1.5 1.5 0 0 0 5.5 20H8"/><path d="m11 10 9.5 3.6-4.2 1.7-1.7 4.2z"/>'), left: svg('<path d="M4 4.5v5h5"/><path d="M4.7 9.5A8 8 0 1 1 4 13.5"/>'), right: svg('<path d="M20 4.5v5h-5"/><path d="M19.3 9.5A8 8 0 1 0 20 13.5"/>'), set: svg('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>'), shelf: svg('<path d="M5 4v16M19 4v16M5 10h14M5 17h14"/>'), add: svg('<path d="M12 5v14M5 12h14"/>'), rows: svg('<path d="M4 6h16M4 12h16M4 18h16"/>'), cards: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>'), filter: svg('<path d="M4 7h16M7 12h10M10 17h4"/>'), tuck: svg('<path d="m14.5 5-7 7 7 7"/>'), walk: svg('<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6-2-3 1.5-4.5L8 9.5 7 13M11 7.5l3 1.2L16 12l2.5 1M9.5 12l4.5 3 1 6"/>'), undo: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'), redo: svg('<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'), dup: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'), del: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'), eye: svg('<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M11 8.5v5M8.5 11h5"/>'), cube: svg('<path d="m12 3 8 4.4v9.2L12 21l-8-4.4V7.4z"/><path d="m4 7.4 8 4.4 8-4.4M12 11.8V21"/>'), close: svg('<path d="m6 6 12 12M18 6 6 18"/>'), star: svg('<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9L3.5 9.7l5.9-.8z"/>'), turn: svg('<path d="M20 12c0 2.2-3.6 4-8 4s-8-1.8-8-4 3.6-4 8-4c1.9 0 3.7.3 5 .9"/><path d="m18.6 5.2-.9 4-4-.8"/><path d="M12 4v16" stroke-dasharray="1.5 3"/>'), pan: svg('<path d="M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), minus: svg('<path d="M5 12h14"/>'), fit: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), help: svg('<path d="M9 9.2a3 3 0 1 1 4.3 2.7c-.9.4-1.3 1-1.3 2"/><path d="M12 17.4v.1"/>'), moon: svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'), sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>') };
/** one icon for every tab */
const TAB = {
  desk: svg('<path d="M3 7h18v3.2H3zM5.5 10.2V19M18.5 10.2V19"/>'),
  gear: svg('<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 11.5h18M7.5 11.5V19M12 11.5V19M16.5 11.5V19M7 8.2h.01M11 8.2h.01M15 8.2h2.5"/>'),
  stands: IC.shelf,
  lights: svg('<path d="M8.2 4h7.6l3.2 8H5zM12 12v8M8 20h8"/>'),
  sound: svg('<rect x="6" y="3" width="12" height="18" rx="1.5"/><circle cx="12" cy="14.8" r="3.2"/><path d="M12 7.3h.01"/>'),
  cables: svg('<path d="M6 3.5v4M10 3.5v4M4.3 7.5h7.4v3a3.7 3.7 0 0 1-7.4 0zM8 14.2V17a3.5 3.5 0 0 0 7 0V9a2.5 2.5 0 0 1 5 0v11.5"/>'),
  mood: svg('<path d="m12 3.5 2.1 6.4 6.4 2.1-6.4 2.1L12 20.5l-2.1-6.4L3.5 12l6.4-2.1z"/>'),
  size: svg('<path d="M4 9.500V4h5.500M20 14.500V20h-5.500M4 4l6.3 6.300M20 20l-6.3-6.3"/>'),
  light: IC.sun,
  walls: svg('<path d="M3 5h18v14H3zM3 9.700h18M3 14.300h18M9.5 5v4.700M15 9.700v4.600M9.5 14.300V19"/>'),
  furnish: svg('<path d="M7 11V5.500A1.500 1.500 0 0 1 8.500 4h7A1.500 1.500 0 0 1 17 5.500V11M5 11.500a1.800 1.800 0 0 1 1.800 1.800V15h10.400v-1.700A1.800 1.800 0 0 1 19 11.500a1.800 1.800 0 0 1 0 3.600V18H5v-2.900a1.800 1.800 0 0 1 0-3.600zM7 18v2M17 18v2"/>'),
  look: svg('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.600"/><path d="M14.300 9.200l4.300-3.800M15.500 13l4.500 2M9.700 14.800l-4.300 3.800M8.500 11L4 9"/>'),
  floor: svg('<path d="M7.5 6h9L21 18H3zM10.7 6 9.2 18M13.3 6l1.5 12"/>'),
};
const SHAPES = { side: '<path d="M3 8h19v10H3zM24 8h19v10H24z"/>', facing: '<path d="M12 2h22v6H12zM12 18h22v6H12z"/><circle cx="23" cy="13" r="1.6" fill="currentColor" stroke="none"/>', back: '<path d="M12 6h22v6H12zM12 14h22v6H12z"/><circle cx="23" cy="2" r="1.6" fill="currentColor" stroke="none"/><circle cx="23" cy="24" r="1.6" fill="currentColor" stroke="none"/>', u: '<path d="M14 3h18v6H14zM7 3h6v20H7zM33 3h6v20h-6z"/><circle cx="23" cy="16" r="1.6" fill="currentColor" stroke="none"/>', square: '<path d="M14 1.5h18v6H14zM14 18.5h18v6H14zM7 5h6v16H7zM33 5h6v16h-6z"/><circle cx="23" cy="13" r="1.6" fill="currentColor" stroke="none"/>' };
const SPOT = Object.fromEntries(Object.entries({ wall: '<path d="M3 3h40" stroke-width="3"/><path d="M10 7h26v8H10z"/>', center: '<path d="M3 2h40v22H3z" stroke-width="2.4"/><path d="M13 9.5h20v7H13z"/>' }).map(([k, v]) => [k, `<svg viewBox="0 0 46 26" fill="none" stroke="currentColor" stroke-width="1.6">${v}</svg>`]));
const LAY = { small: '<rect x="13" y="6" width="20" height="13" rx="1"/>', wide: '<rect x="4" y="6" width="38" height="13" rx="1"/>', tier: '<rect x="5" y="4" width="36" height="17" rx="1"/><path d="M5 10h36"/>', corner: '<path d="M4 3h38v20H29V13H4z"/>' };

const slider = (label, [min, max], val, unit, onLive, onDone, step = 1) => { const f = (v) => (typeof unit === 'function' ? unit(v) : `${Math.round(v)}${unit}`), out = h('output', {}, f(val)); return h('label', { className: 'row' }, h('span', {}, label), out, h('input', { type: 'range', min, max, step, value: val, oninput: (e) => { const k = onLive(+e.target.value); if (typeof k === 'number') e.target.value = k; /* it may stop or snap */ out.textContent = f(typeof k === 'number' ? k : +e.target.value); }, onchange: onDone })); };
const CN = { '#1d1e20': 'Black', '#1e1f21': 'Black', '#26282b': 'Black', '#e9e8e3': 'White', '#eceae4': 'White', oak: 'Oak', walnut: 'Walnut', '#8d9092': 'Grey', '#7d8286': 'Grey', '#b9bcbf': 'Silver', '#c8402f': 'Red', '#3f6b57': 'Green', '#d9a441': 'Brass', '#e6b72e': 'Yellow', '#b8673a': 'Copper', '#ffc58a': 'Warm white', '#fff1dc': 'Neutral white', '#ff7a3d': 'Orange', '#ff3f6e': 'Pink', '#7a5cff': 'Violet', '#2fb8ff': 'Blue', '#3ee6a0': 'Mint' };
const paint = { oak: '#c9a26d', walnut: '#6b4530' };
const swatches = (label, list, val, set, custom = true, names) => { const nm = (c, n) => names?.[n] || CN[c] || c; const w = h('div', { className: 'swatches', role: 'group', 'aria-label': label }); const draw = (v) => { w.replaceChildren(...list.map((c, n) => h('button', { type: 'button', title: nm(c, n), 'aria-label': `${label}: ${nm(c, n)}`, 'aria-pressed': String(c === v), style: `background:${paint[c] || c}`, onclick: () => { draw(c); set(c, true); } })), custom ? h('label', { title: 'Pick your own colour', className: list.includes(v) ? '' : 'on' }, h('input', { type: 'color', 'aria-label': `${label}: own colour`, value: v?.[0] === '#' ? v : '#888888', oninput: (e) => set(e.target.value, false), onchange: (e) => { draw(e.target.value); set(e.target.value, true); } })) : ''); }; draw(val); return w; };

/** two-tone sample of a colour version: body and accent */
const dot = (c) => { const [a, b] = c.sw || [c.body, c.body]; return h('span', { className: 'sw', style: `background:linear-gradient(135deg, ${a} 50%, ${b} 50%)` }); };

export function mountUI(studio, history, actions, clock) {
  const S = () => studio.state, D = () => studio.desk.plan, body = h('div', { className: 'body', role: 'tabpanel', id: 'panel' }), count = h('span');
  let tab = 'gear', fit = 0 /* the stand the gear list is narrowed down to */, roomOn = true, lightAt = 0, q = '', side = 'back', scope = 'mine', kind = '', filtering = false, listed = 'rows', furn = 'furniture' /* the group in the Furnish tab */, brand = '', series = '', mine = new Set(MINE);
  try { const m = JSON.parse(localStorage.getItem('studio-planner.mine')); if (Array.isArray(m)) mine = new Set(m.map((id) => RENAMED[id] || id)); } catch { /* keep the default list */ }
  const commit = () => studio.commit();
  const liveDesk = (on = 'on the desk') => { studio.rebuildDesk(true); if (studio.crowded) toast(`${studio.crowded} ${studio.crowded > 1 ? 'items don\'t' : 'item doesn\'t'} fit ${on} any more. Go bigger, or remove something.`); else document.querySelector('.toast')?.remove(); };

  // ---- toast
  let tt; const toast = (msg) => { document.querySelector('.toast')?.remove(); const t = h('div', { className: 'toast', role: 'status' }, msg); ([...document.querySelectorAll('dialog[open]')].at(-1) || document.body).append(t); clearTimeout(tt); tt = setTimeout(() => t.remove(), 3200); };

  try { if (localStorage.getItem('studio-planner.list') === 'cards') listed = 'cards'; } catch { /* a list is the default */ }
  // ---- one device on its own
  /** name and size of something in the list */
  const about = (reg, o) => { const [w, d, hh] = reg.size(o); return [reg.brand && reg.brand !== 'Generic' ? `${reg.brand} ${reg.name}` : reg.name, `${reg.cat === 'device' && !reg.verified ? 'About ' : ''}${Math.round(w)} × ${Math.round(d)} × ${Math.round(reg.tall || reg.h || hh)} mm`]; };
  const viewer = deviceViewer({ h, icons: IC, dot, swatches, about, stage: studio.stage, tempo: () => ({ on: clock.playing, bpm: S().tempo.bpm }), place: (id, o) => put(REG.get(id), o), use: (it, o) => { for (const [k, v] of Object.entries(o)) if (it.o[k] !== v) studio.setOpt(k, v, it.i); commit(); inspect(studio.item(studio.sel)); } });
  /** into the rack the list is narrowed down to, or else to a free spot */
  const hall = showroom({ h, icons: IC, viewer, stage: studio.stage, tempo: () => S().tempo.bpm, add: (id, o) => studio.add(id, o), toast });
  const noRoom = (reg) => (reg.cat === 'wall' ? 'No free spot on a wall. Put up another wall, or take a curtain down.' : reg.on.includes('floor') ? 'No free spot on the floor. Make the room bigger first.' : '');
  const put = (reg, o) => { if (fit && reg.cat === 'device') return intoRack(reg.id, fit, o); if (!studio.add(reg.id, o)) toast(noRoom(reg) || (reg.cat === 'stand' ? 'No free spot for this one. Remove another stand first, or try a bigger desk.' : 'No free spot left. Try a bigger desk or a stand.')); };

  // ---- catalogue cards, click to place or drag into the scene
  const card = (reg) => {
    const dv = reg.cat === 'device', [w, d] = reg.size(reg.opt), used = S().items.some((x) => x.t === reg.id), t = thumb(reg.id);
    const b = h('button', { type: 'button', title: `Click to place, or drag ${reg.on.includes('desk') ? 'onto the desk' : 'into the room'}`, 'aria-label': `Place ${dv ? reg.brand + ' ' : ''}${reg.name}` }, t, h('div', {}, h('strong', {}, reg.name), h('small', {}, dv ? reg.brand : reg.note), h('small', {}, `${dv && !reg.verified ? '≈ ' : ''}${Math.round(w)} × ${Math.round(d)} mm`), reg.variants && h('small', { className: 'looks', title: Object.keys(reg.variants).join(', ') }, Object.values(reg.variants).slice(0, 7).map(dot), h('span', {}, `${Object.keys(reg.variants).length} versions`))));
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
    b.addEventListener('click', () => { if (dragged) { dragged = false; return; } put(reg); });
    const see = h('button', { type: 'button', className: 'see', html: IC.cube, title: 'Look at it in 3D', 'aria-label': `Look at ${reg.name} in 3D`, onclick: () => viewer.open(reg.id) });
    const star = dv && h('button', { type: 'button', className: 'star', html: IC.star, title: 'In my collection', 'aria-label': `${reg.name} is in my collection`, 'aria-pressed': String(mine.has(reg.id)), onclick: (e) => { mine.has(reg.id) ? mine.delete(reg.id) : mine.add(reg.id); try { localStorage.setItem('studio-planner.mine', JSON.stringify([...mine])); } catch { /* private mode */ } e.currentTarget.setAttribute('aria-pressed', String(mine.has(reg.id))); } });
    return h('div', { className: 'card' }, b, used && h('span', { className: 'lit', title: 'In your setup' }), see, star);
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
  const seg = (cls, opts, cur, set) => { const w = h('div', { className: `opts ${cls}`, role: 'radiogroup' }); const draw = (v) => w.replaceChildren(...opts.map(([k, label, pre, off]) => { const b = h('button', { type: 'button', role: 'radio', disabled: !!off, title: off || '', className: 'opt' + (cls.includes('lays') ? ' lay' : ''), 'aria-checked': String(k === v), onclick: () => { draw(k); set(k); } }); if (pre) b.innerHTML = pre; b.append(label); return b; })); draw(cur); return w; };
  const SORTS = [['', 'Any kind'], ['synth', 'Synths'], ['drum', 'Drums'], ['sequencer', 'Sequencers'], ['pedal', 'Pedals'], ['mixer', 'Mixers'], ['other', 'Samplers, FX']];
  const WIN = { none: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>', panes: '<rect x="4.5" y="3.5" width="15" height="17" rx="1"/><path d="M12 3.5v17M4.5 12h15"/>', blinds: '<path d="M4 4h16M5 8h14M5 11.5h14M5 15h14M5 18.5h14"/>', leaves: '<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14zM5 19l8-8"/>' };
  /** softboxes above the desks */
  const ceiling = () => {
    const b = S().room.box, live = () => studio.setRoom(), pct = (v) => `${Math.round(v * 100)}%`, on = h('div'), temps = h('div'), r = S().room, top = r.ceil ? Math.min(BOX.height[1], Math.floor((r.h / 100 - LOW) * 20 + 1e-6) * 5) : BOX.height[1];
    const white = () => temps.replaceChildren(seg('c3', Object.entries(TEMPS).map(([k, l]) => [+k, l, `<span class="sw" style="background:#${kelvin(+k).getHexString()}"></span>`]), b.temp, (k) => { b.temp = k; live(); commit(); draw(); }));
    const draw = () => {
      on.replaceChildren(); if (!b.on) return; white();
      on.append(h('div', { style: 'margin-top:12px' }, h('p', { className: 'hint', style: 'margin:0 0 7px' }, 'Panels'), seg('c4', BOXES.map((n) => [n, String(n)]), b.n, (n) => { b.n = n; live(); commit(); })),
        slider('Hard to soft shadows', BOX.soft, b.soft, (v) => (v < 0.2 ? 'Hard' : v < 0.5 ? 'Medium' : v < 0.8 ? 'Soft' : 'Very soft'), (v) => { b.soft = v; live(); }, commit, 0.05),
        slider('Brightness', BOX.power, b.power, pct, (v) => { b.power = v; live(); }, commit, 0.05), temps,
        slider('Colour of the light', BOX.temp, b.temp, (v) => `${v} K`, (v) => { b.temp = v; live(); }, () => { white(); commit(); }, 100),
        slider('Panel size', BOX.size, b.size, (v) => `${v} × ${v} cm`, (v) => { b.size = v; live(); }, commit, 10), top > BOX.height[0] ? slider('Height above the floor', [BOX.height[0], top], Math.min(top, b.height), ' cm', (v) => { b.height = v; live(); }, commit, 5) : h('p', { className: 'hint', style: 'margin:14px 0 0' }, `Hangs at ${top} cm, as high as this ceiling allows.`));
    };
    draw(); return [h('h2', {}, 'Softbox on the ceiling'), seg('c2', [[false, 'Off'], [true, 'On']], b.on, (v) => { b.on = v; live(); commit(); draw(); }), on];
  };
  const onDesk = () => (many() ? [h('div', { className: 'ondesk' }, h('span', {}, 'Goes on desk'), ...deskPick('Goes on desk').slice(1))] : []);
  /** a way back when the walls and floor are switched off */
  const hidden = () => ((roomOn = S().view.room) ? [] : [h('div', { className: 'hint', style: 'margin-bottom:14px' }, 'The walls and floor are hidden at the moment.', h('button', { type: 'button', className: 'opt', style: 'width:100%;margin-top:7px', onclick: () => studio.setView('room', true) }, 'Show walls and floor'))]);
  /** a ready-made look; undo brings the old one back */
  const mood = (m) => {
    const r = S().room, was = r.size, sky = r.sky; r.light = m.light; if (m.win) r.win = m.win; if (m.walls) { r.floor = m.floor; Object.keys(SIDES).forEach((k, n) => { r.walls[k] = { ...m.walls[n] }; }); } Object.assign(r.box, { on: !!m.box }, m.box);
    for (const d of studio.plans) { d.strip = !!m.strip; if (m.strip) [d.stripColor, d.stripPower] = m.strip; }
    if (m.room) Object.assign(r, m.room); else if (WIDE.includes(r.size)) r.size = 'fit'; S().view.room = true; studio.showView(); studio.rebuildDesk(true); commit(); sync(); show(); toast(`${m.name}. Undo brings your own look back.`); if ((was !== r.size && (m.room || was === 'space')) || (m.room && sky !== r.sky)) actions.view('angle');
  };
  const PANELS = {
    desk: () => {
      const d = D(), L = LAYOUTS[d.layout], out = [];
      out.push(...deskSet(), ...(WIDE.includes(S().room.size) ? [] : [h('h2', {}, many() ? 'Desks in the room' : 'Place in the room'), seg('c2 lays', [['wall', 'Against the wall', SPOT.wall], ['center', 'Centred in the room', SPOT.center]], S().room.spot, (k) => { S().room.spot = k; liveDesk(); commit(); S().room.size === 'own' ? actions.room() : actions.view('angle'); })]), h('h2', {}, many() ? `Desk ${studio.at + 1}` : 'Layout'), seg('c2 lays', Object.entries(LAYOUTS).map(([k, v]) => [k, v.name, `<svg viewBox="0 0 46 26" fill="none" stroke="currentColor" stroke-width="1.6">${LAY[k]}</svg>`]), d.layout, (k) => { Object.assign(d, { layout: k, w: LAYOUTS[k].w, d: LAYOUTS[k].d }); liveDesk(); commit(); show(); seeAll(); }));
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
    // ---- the room
    mood: () => {
      return [h('p', { className: 'hint' }, WIDE.includes(S().room.size) ? `You are in ${S().room.size === 'space' ? 'outer' : 'an open'} space now. The other moods bring the walls back. ` : '', 'Sets the daylight, walls, floor, LED strip and softbox together. Your gear and lamps stay as they are.'), h('div', { className: 'opts c2' }, Object.values(MOODS).map((m) => h('button', { type: 'button', className: 'opt mood', onclick: () => mood(m) }, h('span', { className: 'sw', style: `background:linear-gradient(135deg, ${m.sw[0]} 50%, ${m.sw[1]} 50%)` }), m.name)))];
    },
    size: () => {
      const r = S().room, out = hidden(), sp = studio.space(), cm = (v) => Math.round(v * 100), m = (v) => `${(v / 100).toFixed(1)} m`, live = () => liveDesk('in the room'), done = () => { commit(); show(); };
      out.push(h('h2', {}, 'Size of the room'), seg('c1', Object.entries(ROOMS), r.size, (k) => { if (k === 'own' && !r.w) { const q = studio.space(); r.w = Math.round(cm(q.W ?? 5) / 10) * 10; r.d = Math.round(cm(q.D ?? 4) / 10) * 10; } r.size = k; live(); done(); k === 'own' ? actions.room() : seeAll(); }));
      if (sp.size === 'space') {
        const sky = (k, s) => `<span class="sw" style="background:${s.hole ? `radial-gradient(circle, #000 34%, #ffe9dc 40%, ${s.rim} 58%, #0a0610 88%)` : `linear-gradient(135deg, ${s.clouds[1]}, ${s.clouds[0]} 55%, ${s.clouds[2]})`}"></span>`;
        return [...out, h('p', { className: 'hint', style: 'margin-top:12px' }, 'No floor, no walls, no power outlets: your desk just floats. Your room is kept for when you come back.'), h('h2', {}, 'Sky'), seg('c2', Object.entries(SKIES).map(([k, s]) => [k, s.name, sky(k, s)]), r.sky, (k) => { r.sky = k; studio.setRoom(); commit(); }),
          slider('Starlight on your desk', [0, 1], r.light, (v) => `${Math.round(v * 100)}%`, (v) => { r.light = lightAt = v; day.value = v; studio.setRoom(); }, commit, 0.01), h('p', { className: 'hint', style: 'margin:14px 0 7px' }, 'Turn the view to look all around, also from below.'), h('button', { type: 'button', className: 'opt', style: 'width:100%', onclick: () => studio.walk.start() }, 'Float around (G)')];
      }
      if (sp.size === 'open') out.push(h('p', { className: 'hint', style: 'margin-top:12px' }, 'A floor without an end and no walls. Your wall colours are kept for when you go back.'));
      if (sp.size === 'fit') out.push(h('p', { className: 'hint', style: 'margin-top:12px' }, `The walls stand around your desks and move along with them. Now ${sp.W.toFixed(1)} × ${sp.D.toFixed(1)} m.`));
      if (sp.size === 'own') {
        const area = h('p', { className: 'hint', style: 'margin:12px 0 0' }), say = () => { const q = studio.space(); area.textContent = `${q.W.toFixed(1)} × ${q.D.toFixed(1)} m is ${(q.W * q.D).toFixed(1)} m². It can't get smaller than your desks need.`; }, lo = sp.min.map((v) => Math.min(1200, Math.ceil(cm(v) / 10 - 1e-6) * 10)), side = (n, k) => slider(n, [Math.max(ROOM[k][0], lo[k === 'w' ? 0 : 1]), ROOM[k][1]], cm(k === 'w' ? sp.W : sp.D), m, (v) => { r[k] = v; live(); say(); }, done, 10);
        say(); out.push(side('Width', 'w'), side('Depth', 'd'), area); const [a, b] = sp.slack.map(cm), off = cm(sp.off);
        if (b - a >= 10) out.push(slider('Desks sideways', [a, b], off, (v) => (Math.abs(v) < 3 ? 'In the middle' : `${Math.abs(Math.round(v))} cm ${v < 0 ? 'left' : 'right'}`), (v) => { r.x = Math.abs(v) < 3 ? 0 : v; live(); return r.x; }, done));
        const gone = Object.keys(SIDES).filter((k) => r.walls[k].t === 'open'), names = gone.map((k) => SIDES[k].toLowerCase());
        if (gone.length) out.push(h('p', { className: 'hint', style: 'margin:14px 0 7px' }, `No wall yet on the ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]} side.`), h('button', { type: 'button', className: 'opt', style: 'width:100%', onclick: () => { for (const k of gone) Object.assign(r.walls[k], r.walls.back); live(); done(); } }, 'Add the missing walls'));
        out.push(h('button', { type: 'button', className: 'opt', style: 'width:100%;margin-top:7px', onclick: () => actions.room() }, 'See the whole room'));
      }
      out.push(h('h2', {}, 'Ceiling'), seg('c2', [[true, 'Ceiling'], [false, 'No ceiling']], r.ceil, (v) => { r.ceil = v; studio.setRoom(); done(); }));
      if (r.ceil) out.push(slider('Ceiling height', ROOM.h, r.h, m, (v) => { r.h = v; studio.setRoom(); }, commit, 5)); out.push(h('p', { className: 'hint', style: 'margin:12px 0 0' }, r.ceil ? 'You see the ceiling from below. Press G to walk around under it.' : 'Nothing above you, also when you walk around.'));
      return out;
    },
    light: () => {
      const r = S().room; lightAt = r.light;
      return [h('h2', {}, r.size === 'space' ? 'Starlight' : 'Daylight'), slider('Brightness', [0, 1], r.light, (v) => (v < 0.05 ? 'Night' : `${Math.round(v * 100)}%`), (v) => { r.light = lightAt = v; day.value = v; studio.setRoom(); }, commit, 0.01),
        ...(r.size === 'space' ? [] : [h('p', { className: 'hint', style: 'margin:14px 0 7px' }, 'The sun shines through'), studio.stage.panes?.length ? h('p', { className: 'hint' }, 'The window on your wall. Drag it somewhere else and the sun follows.') : seg('c2 lays', Object.entries(WINDOWS).map(([k, l]) => [k, l, `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${WIN[k]}</svg>`]), r.win, (k) => { r.win = k; studio.setRoom(); commit(); })]), ...ceiling(), h('p', { className: 'hint', style: 'margin:22px 0 0' }, 'Lamps and the LED strip belong to a desk. You find them under Desk & gear.')];
    },
    walls: () => {
      const r = S().room, live = () => studio.setRoom(), out = hidden(); if (WIDE.includes(r.size)) return [...out, h('p', { className: 'hint' }, `You are in ${r.size === 'space' ? 'outer' : 'an open'} space, which has no walls.`), h('button', { type: 'button', className: 'opt', style: 'width:100%', onclick: () => { r.size = 'fit'; liveDesk('in the room'); commit(); show(); } }, 'Put the walls back')];
      const on = h('div'), walls = r.walls, draw = () => {
        const w = walls[side], T = WALLS[w.t], K = COVERS[w.k]; on.replaceChildren(h('div', { className: 'gap' }, seg('c2', [...(side === 'back' ? [] : [['open', 'No wall']]), ...Object.entries(WALLS).map(([k, v]) => [k, v.name, `<span class="sw" style="background:${v.colors[0]}"></span>`])], w.t, (k) => { w.t = k; if (WALLS[k]) w.c = WALLS[k].colors[0]; live(); commit(); draw(); })));
        if (!T) return; on.append(h('div', { className: 'gap' }, swatches('Wall colour', T.colors, w.c, (c, end) => { w.c = c; live(); end && commit(); }, true, T.names)),
          h('h2', {}, 'On this wall'), seg('c2', Object.entries(COVERS).map(([k, v]) => [k, v.name]), w.k, (k) => { w.k = k; w.kc = COVERS[k].colors[0]; live(); const moved = studio.shifted, s = -2 - Object.keys(SIDES).indexOf(side), behind = k === 'curtain' && S().items.some((x) => x.s === s); commit(); draw(); if (moved || behind) toast(behind ? 'What hangs on this wall is behind the curtain now.' : `Moved ${moved} ${moved > 1 ? 'things' : 'thing'} on this wall to make room. Undo puts ${moved > 1 ? 'them' : 'it'} back.`); }));
        if (w.k !== 'none') on.append(h('div', { className: 'gap' }, swatches(`${K.name} colour`, K.colors, w.kc, (c, end) => { w.kc = c; live(); end && commit(); }, true, K.names)));
        const same = Object.keys(SIDES).every((k) => JSON.stringify(walls[k]) === JSON.stringify(w)); if (!same) on.append(h('button', { type: 'button', className: 'opt', style: 'width:100%;margin-top:12px', onclick: () => { for (const k in SIDES) Object.assign(walls[k], w); live(); commit(); draw(); } }, 'Make all four walls like this'));
      };
      draw(); out.push(seg('c4', Object.entries(SIDES), side, (k) => { side = k; draw(); }), on);
      return out;
    },
    floor: () => { const r = S().room; return [...hidden(), h('h2', {}, 'Floor'), r.size === 'space' ? h('p', { className: 'hint' }, 'There is no floor in outer space. Carpets do fly, though.') : seg('c2', Object.entries(FLOORS).map(([k, v]) => [k, v.name, `<span class="sw" style="background:${v.sw}"></span>`]), r.floor, (k) => { r.floor = k; studio.setRoom(); commit(); }), h('p', { className: 'hint', style: 'margin:16px 0 7px' }, 'Carpets are with the furniture now.'), h('button', { type: 'button', className: 'opt', style: 'width:100%', onclick: () => { furn = 'rug'; open('furnish'); } }, 'Choose a carpet')]; },
    look: () => {
      const L = S().look, live = () => studio.setLook(), pct = (none) => (v) => (v < 0.01 ? none : `${Math.round(v * 100)}%`), set = (k) => (v) => { L[k] = v; live(); }, hint = (t) => h('p', { className: 'hint', style: 'margin:10px 0 0' }, t), sun = studio.stage.win !== 'none';
      return [h('h2', {}, 'Wear'), slider('New to well used', [0, 1], L.wear, (v) => (v < 0.01 ? 'Brand new' : v < 0.25 ? 'Hardly used' : v < 0.55 ? 'Used' : v < 0.8 ? 'Well used' : 'Years on the road'), set('wear'), commit, 0.01), hint('Dust, fingerprints, scratches and worn edges, on your gear, desk and furniture. Come close to see it.'),
        h('h2', {}, 'Air'), slider('Haze and dust', [0, 1], L.air, pct('Clear'), set('air'), commit, 0.01), hint(S().room.size === 'space' ? 'There is no air in outer space, so you see nothing of it here.' : sun ? 'Shows the beams of the sun, dust that floats in them and a glow around lamps and neon.' : 'Shows a glow around lamps and neon. For sunbeams, choose what the sun shines through under Light, or hang up a window.'),
        h('h2', {}, 'Background blur'), slider('Strength', [0, 1], L.blur, pct('Off'), set('blur'), commit, 0.01), hint('What you select stays sharp, or else the middle of the view. Photo mode has its own blur.'),
        h('h2', {}, 'Film'), seg('c2', Object.entries(FILMS).map(([k, f]) => [k, f.name, `<span class="sw" style="background:${f.sw || 'var(--face)'}"></span>`]), L.film, (k) => { L.film = k; live(); commit(); }), hint('Also in the photos and videos you make.')];
    },
    furnish: () => {
      const G = { furniture: ['Furniture', 'Stands on the floor. Drag a chair to the desk and it slides under it, or drag gear and plants onto a cabinet or shelf.'], plant: ['Plants', 'The big ones stand on the floor, the small ones on a desk or shelf. Every plant comes in the pot you like.'], small: ['Small things', 'For on the desk. Select a cabinet, bookcase or wall shelf first and they go there.'], wall: ['On the wall', WIDE.includes(S().room.size) ? 'There are no walls here. Choose another size for the room first.' : 'Click one to hang it up, then drag it along the walls. It lines up with what hangs next to it; hold Alt to place it freely. Select a shelf or window first and plants and small things go there.'], rug: ['Carpets', 'Click one to lay it under the desk. Click a carpet in the room to select it, then drag it where you like.'] };
      const list = h('div'), draw = () => list.replaceChildren(h('p', { className: 'hint', style: 'margin:14px 0' }, G[furn][1]), cards(props(furn))); draw();
      return [seg('c3', Object.entries(G).map(([k, [l]]) => [k, l]), furn, (k) => { furn = k; draw(); }), list];
    },
    // ---- the desk
    gear: () => {
      const S0 = fit && studio.item(fit), only = S0 ? studio.fitting(fit)?.types : null; if (!only) fit = 0;
      const list = h('div'), words = () => q.toLowerCase().split(/\s+/).filter(Boolean), flat = (t) => t.replace(/[^a-z0-9]/g, '');
      const ofKind = (x) => { const c = x.info.category; return !kind || (kind === 'other' ? !['synth', 'drum', 'sequencer', 'pedal', 'mixer'].includes(c) : c === kind); }, ofMine = (x) => scope === 'all' || mine.has(x.id);
      const found = (x, w) => { const n = `${x.brand} ${x.name} ${x.info.type} ${x.info.family || ''} ${seriesOf(x.info)}`.toLowerCase(); return w.every((t) => n.includes(t) || flat(n).includes(flat(t) || t)); };
      const menu = (label, all, set) => h('select', { className: 'pickone', 'aria-label': label, 'data-all': all, onchange: (e) => { set(e.target.value); draw(); body.scrollTop = 0; } });
      const mBrand = menu('Brand', 'All brands', (v) => { brand = v; series = ''; }), mSeries = menu('Series', 'All series', (v) => { series = v; });
      const fill = (m, cur, pool, key) => { const n = new Map(); for (const x of pool) n.set(key(x), (n.get(key(x)) || 0) + 1); m.replaceChildren(h('option', { value: '' }, m.dataset.all), ...[...n].sort((a, b) => a[0].localeCompare(b[0])).map(([k, c]) => h('option', { value: k }, `${k} (${c})`))); m.value = cur; m.classList.toggle('on', !!cur); };
      const draw = () => {
        const w = words(), ser = (x) => seriesOf(x.info), pool = devices.filter((x) => (!only || only.has(x.id)) && (w.length || ofMine(x)) && ofKind(x) && found(x, w)); // a search looks beyond your own gear
        if (brand && !pool.some((x) => x.brand === brand)) brand = series = '';
        const ofBrand = pool.filter((x) => !brand || x.brand === brand); if (series && !ofBrand.some((x) => ser(x) === series)) series = '';
        fill(mBrand, brand, pool, (x) => x.brand); fill(mSeries, series, ofBrand, ser);
        const res = ofBrand.filter((x) => !series || ser(x) === series), groups = new Map(); for (const x of res) groups.set(ser(x), [...(groups.get(ser(x)) || []), x]);
        const made = (l) => (only && l.some((x) => REG.get(S0.t).fits?.(x.id, S0.o)) ? 1 : 0), order = [...groups].sort(([a, x], [b, y]) => made(y) - made(x) || x[0].brand.localeCompare(y[0].brand) || a.startsWith('Other') - b.startsWith('Other') || a.localeCompare(b));
        const heads = res.length > 24 && order.length > 1; // a short list is easier to scan without headings
        list.replaceChildren(...(heads ? order.flatMap(([n, l]) => [h('h2', { className: 'series' }, n, h('span', {}, String(l.length))), gearList(l)]) : res.length ? [gearList(order.flatMap(([, l]) => l))] : nothing(w.length))); marks();
      };
      const nothing = (searching) => [h('p', { className: 'hint' }, only && !only.size ? 'Nothing more fits in it.' : searching ? `Nothing matches “${q}”. Try a brand or part of the name.` : active().length ? 'Nothing here with these filters.' : only ? 'None of your own gear fits. Try “All gear”.' : 'Tap the star on a device to add it to your collection.'), active().length ? h('button', { type: 'button', className: 'opt', onclick: clear }, 'Clear the filters') : null].filter(Boolean);
      const gearList = (l) => { const c = cards(l); c.classList.toggle('rows', listed === 'rows'); return c; };
      const redo = () => { draw(); body.scrollTop = 0; }, clear = () => { kind = brand = series = ''; redo(); };
      /** the filters that are on, as [label, how to switch it off] */
      const active = () => [kind && [SORTS.find(([k]) => k === kind)[1], () => { kind = ''; }], brand && !series && [brand, () => { brand = ''; }], series && [series, () => { series = ''; }]].filter(Boolean);
      const pick = (list, cls, label, on, set) => { const g = h('div', { className: cls, role: 'group', 'aria-label': label }, list.map(([k, l, icon]) => h('button', { type: 'button', ...(icon ? { html: icon, title: l, 'aria-label': l } : {}), onclick: () => { set(k); redo(); } }, icon ? [] : l))); g.mark = () => [...g.children].forEach((b, n) => b.setAttribute('aria-pressed', String(on() === list[n][0]))); return g; };
      const inp = h('input', { className: 'find', type: 'search', placeholder: `Search ${devices.length} devices`, value: q, 'aria-label': 'Search devices', oninput: (e) => { q = e.target.value; draw(); } });
      const own = pick([['mine', 'My gear'], ['all', 'All gear']], 'pair', 'Whose gear', () => (q.trim() ? 'all' : scope), (k) => { scope = k; q = inp.value = ''; });
      const looks = pick([['rows', 'Show as a list', IC.rows], ['cards', 'Show as cards', IC.cards]], 'pair icons', 'How the gear is shown', () => listed, (k) => { listed = k; try { localStorage.setItem('studio-planner.list', k); } catch { /* only for this visit */ } });
      const kinds = pick(SORTS, 'chips', 'Kind of device', () => kind, (k) => { kind = k; }); for (const b of kinds.children) b.className = 'opt';
      const more = h('div', { className: 'filters', id: 'filters', hidden: !filtering }, kinds, h('div', { className: 'menus' }, mBrand, mSeries)), badge = h('i'), tags = h('div', { className: 'chips on' });
      const filterBtn = h('button', { type: 'button', className: 'opt filter', 'aria-controls': 'filters', onclick: () => { filtering = !filtering; more.hidden = !filtering; marks(); } }, h('span', { html: IC.filter }), 'Filter', badge);
      function marks() {
        const on = active(); for (const g of [own, looks, kinds]) g.mark(); filterBtn.setAttribute('aria-expanded', String(filtering)); badge.textContent = on.length || ''; badge.hidden = !on.length;
        tags.hidden = filtering || !on.length; tags.replaceChildren(...on.map(([l, off]) => h('button', { type: 'button', className: 'opt', 'aria-label': `Remove filter ${l}`, onclick: () => { off(); redo(); } }, l, h('span', { 'aria-hidden': 'true' }, '×'))));
      }
      draw(); const left = only && studio.left(S0);
      const bar = only && h('div', { className: 'fitbar' }, h('span', {}, h('strong', {}, `Fits in your ${REG.get(S0.t).name}`), h('small', {}, left === null ? 'It is full now' : [left, 'click one to add it'].filter(Boolean).join(', '))), h('button', { type: 'button', className: 'opt', onclick: () => { fit = 0; show(true); } }, 'Show everything'));
      return [bar, h('div', { className: 'seek' }, inp, filterBtn), more, h('div', { className: 'seek' }, own, looks), tags, ...(only ? [] : onDesk()), list].filter(Boolean);
    },
    stands: () => [h('p', { className: 'hint' }, 'Put a stand on the desk, then drop gear on its shelves. With an upright rack selected, the gear you click is mounted in it.'), ...onDesk(), cards(props('stand'))],
    lights: () => {
      const d = D(), on = h('div'), draw = () => { on.replaceChildren(...(d.strip ? [h('div', { style: 'margin-top:12px' }, swatches('Strip colour', ['#ffc58a', '#ff7a3d', '#ff3f6e', '#7a5cff', '#2fb8ff', '#3ee6a0'], d.stripColor, (c, end) => { d.stripColor = c; liveDesk(); end && commit(); })), slider('Brightness', [0.05, 1], d.stripPower, (v) => `${Math.round(v * 100)}%`, (v) => { d.stripPower = v; liveDesk(); }, commit, 0.05)] : [])); };
      draw(); return [h('p', { className: 'hint' }, 'Lamps show best with the daylight turned down. Daylight and the softbox are under Room & light.'), ...onDesk(), cards(props('lamp')), h('h2', {}, many() ? `LED strip behind desk ${studio.at + 1}` : 'LED strip behind the desk'), seg('c2', [[false, 'Off'], [true, 'On']], d.strip, (v) => { d.strip = v; liveDesk(); commit(); draw(); }), on];
    },
    sound: () => [h('p', { className: 'hint' }, 'Click a monitor to place a left and right pair.'), ...onDesk(), cards(props('speaker')), h('h2', {}, 'Also on the desk'), cards(props('extra'))],
    cables: () => {
      const c = S().cables, live = () => { studio.wires.mark(); commit(); show(); }, all = linksOf({ ...S(), cables: { ...c, power: true, audio: true, midi: true } }), n = (k) => all.links.filter((l) => l.kind === k).length, nm = (it) => REG.get(it.t).name;
      const plural = (k, one) => `${k} ${one}${k === 1 ? '' : 's'}`, changed = c.add.length + c.cut.length + Object.keys(c.tint).length + Object.keys(c.via).length;
      const say = [n('power') ? `Power: ${plural(n('power'), 'plug')} in ${many() ? 'strips under the desks' : 'a strip under the desk'}.` : 'Power: nothing to plug in yet.', !c.auto ? null : all.mixer ? (many() ? `Audio: runs to the mixer on the same desk, or else to your ${nm(all.mixer)}.` : `Audio: everything runs to your ${nm(all.mixer)}.`) : 'Audio: add a mixer and everything connects to it.', !c.auto ? null : all.hub ? `MIDI: runs from your ${nm(all.hub)}.` : 'MIDI: add a sequencer or laptop and it connects your synths.'];
      return [S().view.cables ? null : h('div', { className: 'hint', style: 'margin-bottom:14px' }, 'All cables are hidden at the moment.', h('button', { type: 'button', className: 'opt', style: 'width:100%;margin-top:7px', onclick: () => studio.setView('cables', true) }, 'Show cables')), h('p', { className: 'hint' }, 'Cables follow your gear when you move it. Drag a cable to lay it somewhere else, or click it to recolour or remove it.'),
        ...(plugged(0), setupCheck({ h, studio, all, done: () => { commit(); show(); } })),
        h('h2', {}, 'Show'), h('div', { className: 'opts c3' }, Object.entries(KINDS).map(([k, l]) => h('button', { type: 'button', className: 'opt', 'aria-pressed': String(c[k]), onclick: () => { c[k] = !c[k]; live(); } }, l))),
        h('div', { className: 'hint', style: 'margin-top:12px' }, say.filter(Boolean).map((t) => h('div', { style: 'margin-top:4px' }, t))),
        ...outletList(),
        h('h2', {}, 'Connect by hand'), h('div', { className: 'opts c2' }, [['midi', 'Draw MIDI'], ['audio', 'Draw audio']].map(([k, l]) => h('button', { type: 'button', className: 'opt', onclick: () => studio.connect(k) }, l))),
        h('h2', {}, 'Wire audio and MIDI automatically'), seg('c2', [[true, 'On'], [false, 'Off']], c.auto, (v) => { c.auto = v; live(); }),
        changed ? h('button', { type: 'button', className: 'opt', style: 'width:100%;margin-top:9px', onclick: () => { actions.resetCables(); show(); toast('All cables are automatic again. Undo brings your changes back.'); } }, 'Undo my cable changes') : null,
        h('h2', {}, 'Audio colour'), swatches('Audio colour', AUDIO_COLORS, c.audioColor, (v, end) => { c.audioColor = v; studio.wires.mark(); studio.stage.touch(); end && commit(); }),
        h('h2', {}, 'Look around'), h('div', { className: 'opts c2' }, h('button', { type: 'button', className: 'opt', onclick: () => actions.view('under') }, 'Under the desk'), h('button', { type: 'button', className: 'opt', onclick: () => actions.view('angle') }, 'Back to the desk'))].filter(Boolean);
    },
  };
  // ---- power outlets
  /** what is plugged in where, once the cables are up to date */
  const plugged = (i) => { if (studio.wires.dirty && studio.desk) studio.wires.update(); return studio.wires.plugged?.get(i); };
  const whatOn = (i) => { const p = plugged(i); if (!p) return 'Nothing plugged in'; const d = p.desks.map((n) => n + 1); return `${many() ? `Desk ${d.length > 1 ? `${d.slice(0, -1).join(', ')} and ${d.at(-1)}` : d[0]}, ` : ''}${p.plugs} plug${p.plugs === 1 ? '' : 's'}, ${p.len.toFixed(1)} m of cable${p.link ? `, and ${p.link.toFixed(1)} m between the desks` : ''}`; };
  const whereIs = (o) => (o.w !== 'floor' && !studio.stage.rect.on[o.w] ? `${OUTLET_ON[o.w]}: no wall there now` : o.w === 'floor' ? 'In the floor' : `${OUTLET_ON[o.w]}, ${Math.round((studio.wires.sockets?.find((x) => x.i === o.i)?.b ?? o.b) * 100)} cm high`);
  const outletList = () => {
    const L = S().room.outlets, full = L.length >= MAX_OUTLETS, out = [h('h2', {}, 'Power outlets')], btn = (l, f, off) => h('button', { type: 'button', className: 'opt', disabled: !!off, onclick: f }, l);
    if (!S().cables.power) return [...out, h('p', { className: 'hint' }, 'Turn on Power above to place outlets.')]; if (!S().view.room) return [...out, h('p', { className: 'hint' }, 'Outlets belong to the room, which is hidden now.'), btn('Show the room', () => studio.setView('room', true))]; if (S().room.size === 'space') return [...out, h('p', { className: 'hint' }, 'Nothing to plug into in outer space: the power lead of each desk just drifts off. Your outlets are kept for when you come back to a room.')];
    plugged(0); out.push(h('p', { className: 'hint' }, L.length ? 'Drag a numbered outlet along the walls or over the floor.' : `One outlet places itself ${studio.stage.rect.on.back ? 'behind' : 'under'} the desk. Drag number 1 to where yours is, or add more.`));
    const rows = L.length ? L : (studio.wires.sockets || []).map((o) => ({ ...o, i: 0 }));
    out.push(h('div', { className: 'outlets' }, rows.map((o) => h('button', { type: 'button', className: 'opt', 'aria-pressed': String(studio.sock === (o.i || -1)), onclick: () => studio.pickSock(o.i || -1) }, h('b', {}, String(o.i || 1)), h('span', {}, whereIs(o), h('small', {}, whatOn(o.i)))))));
    out.push(h('div', { className: 'opts c2', style: 'margin-top:7px' }, btn(full ? `${MAX_OUTLETS} is the most` : 'Add an outlet', () => { studio.addOutlet(); show(); }, full), btn('Place automatically', () => { for (const d of studio.plans) d.plug = 0; S().room.outlets = []; studio.sock = 0; studio.wires.mark(); studio.stage.touch(); commit(); inspect(null); }, !L.length)));
    if (L.length > 1) { const pick = (d, n) => h('label', { className: 'plugrow' }, h('span', {}, many() ? `Desk ${n + 1}` : 'The desk'), h('select', { className: 'pickone', onchange: (e) => { d.plug = +e.target.value; studio.wires.mark(); studio.stage.touch(); commit(); } }, [[0, 'Nearest outlet'], ...L.map((o) => [o.i, `Outlet ${o.i}`])].map(([v, l]) => h('option', { value: String(v), selected: v === d.plug }, l)))); out.push(h('h2', {}, many() ? 'Which desk uses which outlet' : 'Outlet to use'), ...studio.plans.map(pick)); }
    return out;
  };
  /** the panel of the selected outlet */
  function sockPanel() {
    const auto = studio.sock === -1, o = auto ? { ...studio.wires.sockets?.[0], i: 0 } : studio.outlet(); insp.replaceChildren(); if (!o?.w) return; const info = h('small', {}, whatOn(o.i)), ctl = h('div', { className: 'ctl' }), fld = (l, el) => h('div', { className: 'fld' }, l, el), R = studio.stage.rect, [A, B] = limits(o.w, R), d = S().desk;
    const own = () => { if (!studio.outlet()) { studio.ownOutlets(); studio.sock = studio.state.room.outlets[0].i; } return studio.outlet(); }, live = () => { studio.wires.mark(); studio.stage.touch(); }, done = () => { commit(); sockPanel(); }, cm = (v) => Math.round(v * 100);
    const slide = (label, [lo, hi], k, from, words) => slider(label, [cm(lo - from), cm(hi - from)], cm(o[k] - from), (v) => (words ? (Math.round(v) === 0 ? 'Level with desk 1' : `${Math.abs(Math.round(v))} cm ${v < 0 ? words[0] : words[1]}`) : `${Math.round(v)} cm`), (v) => { own()[k] = Math.round((v / 100 + from) * 100) / 100; live(); }, done);
    ctl.append(fld('Place', h('div', { style: 'margin-top:6px' }, seg('c5', Object.entries(OUTLET_ON).map(([k, l]) => [k, l.replace(' wall', ''), null, k === 'floor' || R.on[k] ? '' : 'There is no wall on this side']), o.w, (k) => { const q = own(), [X, Y] = limits(k, R), mid = (v) => Math.round(((v[0] + v[1]) / 2) * 100) / 100; q.w = k; if (k === 'floor') { q.a = Math.round(d.x * 100) / 100; q.b = Math.round((d.z + d.d / 200 + 0.5) * 100) / 100; } else { q.a = k === 'back' || k === 'front' ? Math.round(d.x * 100) / 100 : mid(X); q.b = 0.3; } live(); done(); }))));
    ctl.firstChild.classList.add('wide', 'first'); const side = o.w === 'left' || o.w === 'right'; ctl.append(side ? slide('Along the wall', A, 'a', d.z, ['behind', 'in front']) : slide(o.w === 'floor' ? 'Sideways' : 'Along the wall', A, 'a', d.x, ['left', 'right']), o.w === 'floor' ? slide('Depth', B, 'b', d.z, ['behind', 'in front']) : slide('Height', B, 'b', 0));
    insp.append(h('div', {}, h('div', { className: 'top' }, h('div', {}, h('strong', {}, `Power outlet ${o.i || 1}`), info), h('div', { className: 'acts' }, auto ? [] : [h('button', { type: 'button', html: IC.del, title: 'Remove outlet', 'aria-label': 'Remove outlet', onclick: () => studio.removeOutlet() })])), ctl));
  }
  const SECTIONS = {
    desk: ['Desk & gear', [['desk', 'Desk', '#dc4a35'], ['gear', 'Gear', '#e87a33'], ['stands', 'Stands', '#eda43a'], ['lights', 'Lamps', '#ecd05a'], ['sound', 'Sound', '#f3efdf'], ['cables', 'Cables', '#8fbab4']]],
    room: ['Room & light', [['mood', 'Mood', '#c98a9b'], ['size', 'Size', '#9db07a'], ['light', 'Light', '#ecd05a'], ['walls', 'Walls', '#b9805f'], ['floor', 'Floor', '#8f9fb8'], ['furnish', 'Furnish', '#8fbab4'], ['look', 'Look', '#b7a3d0']]],
  };
  const last = { desk: 'gear', room: 'mood' }, steps = h('div', { className: 'steps', role: 'tablist' }); let section = '';
  const open = (k) => { studio.connect(null); tab = k; show(true); if (tucked) tuck(false); };
  const halves = h('div', { className: 'halves', role: 'group', 'aria-label': 'What to change' }, Object.entries(SECTIONS).map(([k, [l]]) => h('button', { type: 'button', id: 's-' + k, onclick: () => open(last[k]) }, l)));
  function show(top) {
    const y = body.scrollTop, now = Object.keys(SECTIONS).find((k) => SECTIONS[k][1].some(([t]) => t === tab)); last[now] = tab; studio.setDeskMode(tab === 'desk'); studio.wires.number(tab === 'cables');
    if (now !== section) { section = now; steps.setAttribute('aria-label', SECTIONS[now][0]); steps.style.setProperty('--n', SECTIONS[now][1].length); steps.replaceChildren(...SECTIONS[now][1].map(([k, l, c]) => h('button', { type: 'button', role: 'tab', id: 't-' + k, 'aria-controls': 'panel', style: `--c:${c}`, onclick: () => open(k) }, h('i'), h('b', { html: TAB[k] }), h('span', {}, l)))); for (const b of halves.children) b.setAttribute('aria-pressed', String(b.id === 's-' + now)); }
    for (const b of steps.children) b.setAttribute('aria-selected', String(b.id === 't-' + tab)); body.setAttribute('aria-labelledby', 't-' + tab); body.replaceChildren(...PANELS[tab]()); body.scrollTop = top ? 0 : y;
  }
  const dock = h('aside', { className: 'dock', 'aria-label': 'Planner' }, h('header', {}, h('h1', {}, 'Studio Planner'), count), halves, steps, body);

  // ---- the arrow on its edge hides the sidebar; remembered in this browser, not in the setup
  const SIDE = 'studio-planner.sidebar'; let tucked = false, slide = 0; try { tucked = localStorage.getItem(SIDE) === 'hidden'; } catch { /* open is the default */ }
  const flap = h('button', { type: 'button', className: 'tuck', html: IC.tuck, onclick: () => tuck() });
  function tuckState() { const t = `${tucked ? 'Show' : 'Hide'} the sidebar`; document.body.classList.toggle('tucked', tucked); flap.title = `${t} (H)`; flap.setAttribute('aria-label', t); flap.setAttribute('aria-expanded', String(!tucked)); }
  function tuck(v = !tucked) { if (v === tucked) return; tucked = v; menu(false); display(false); if (v && dock.contains(document.activeElement)) flap.focus({ preventScroll: true }); tuckState(); try { localStorage.setItem(SIDE, v ? 'hidden' : 'open'); } catch { /* only for this visit */ } inset(true); }

  // ---- top bar
  const undo = h('button', { type: 'button', html: IC.undo, title: 'Undo (Ctrl/Cmd+Z)', 'aria-label': 'Undo', onclick: () => actions.undo() }), redo = h('button', { type: 'button', html: IC.redo, title: 'Redo (Ctrl/Cmd+Shift+Z)', 'aria-label': 'Redo', onclick: () => actions.redo() });
  const day = h('input', { type: 'range', min: 0, max: 1, step: 0.01, 'aria-label': 'Daylight', oninput: (e) => { S().room.light = +e.target.value; studio.setRoom(); }, onchange: commit });
  // ---- tempo of the whole desk
  const PLAY = svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'), STOP = svg('<rect x="7" y="7" width="10" height="10" rx="1" fill="currentColor"/>');
  const setBpm = (v, end = true) => { const n = Math.min(BPM[1], Math.max(BPM[0], Math.round(+v) || S().tempo.bpm)); S().tempo.bpm = n; if (end) commit(); bpm.value = n; };
  const lamp = h('i', { className: 'beat', 'aria-hidden': 'true' }), play = h('button', { type: 'button', onclick: () => actions.play() }, lamp);
  const bpm = h('input', { type: 'number', min: BPM[0], max: BPM[1], step: 1, inputMode: 'numeric', 'aria-label': 'Tempo in BPM', title: 'Tempo for the whole desk', onfocus: (e) => e.target.select(), onchange: (e) => setBpm(e.target.value), onkeydown: (e) => { if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); } });
  const icon = h('span', { style: 'display:grid' }); play.prepend(icon); play.className = 'play';
  const pace = h('div', { className: 'pace' }, h('button', { type: 'button', 'aria-label': 'Slower', onclick: () => setBpm(S().tempo.bpm - 1) }, '−'), bpm, h('span', {}, 'BPM'), h('button', { type: 'button', 'aria-label': 'Faster', onclick: () => setBpm(S().tempo.bpm + 1) }, '+')), tempo = h('div', { className: 'grp tempo', role: 'group', 'aria-label': 'Tempo' }, play, pace);
  let was = null; const beat = (pos) => { const on = pos >= 0 && pos % 4 < 1.4; if (on !== was) { was = on; lamp.classList.toggle('on', on); } };
  const showTempo = () => { const on = clock.playing, t = on ? 'Stop the lights (space)' : 'Start the lights (space)'; if (play.title !== t) { play.title = t; play.setAttribute('aria-label', on ? 'Stop' : 'Play'); icon.innerHTML = on ? STOP : PLAY; } if (document.activeElement !== bpm) bpm.value = S().tempo.bpm; };
  // ---- what is shown
  const eye = [['cables', 'Cables', 'C'], ['patch', 'Patch cables', 'P'], ['lit', 'LEDs & screens', 'L'], ['tags', 'Name tags', 'T'], ['room', 'Walls & floor', 'W'], ['contact', 'Contact shadows', 'S']].map(([k, l, key]) => { const b = h('button', { type: 'button', role: 'switch', onclick: () => studio.setView(k) }, h('span', {}, l), h('kbd', { title: `Shortcut: ${key}`, 'aria-hidden': 'true' }, key), h('i', { 'aria-hidden': 'true' })); b.show = () => { b.setAttribute('aria-checked', String(S().view[k])); return !S().view[k]; }; return b; });
  const eyeBtn = h('button', { type: 'button', className: 'eyebtn', html: IC.gear, 'aria-haspopup': 'true', 'aria-expanded': 'false', onclick: () => display(!eyes.isConnected) });
  const eyes = h('div', { className: 'menu eye', role: 'group' }), phone = matchMedia('(max-width: 700px)');
  function display(open) { if (open) { menu(false); const r = eyeBtn.getBoundingClientRect(); document.body.append(eyes); eyes.style.top = `${r.bottom + 8}px`; eyes.style.left = phone.matches ? '' : `${Math.max(10, Math.min(r.left, innerWidth - eyes.offsetWidth - 10))}px`; } else eyes.remove(); eyeBtn.setAttribute('aria-expanded', String(open)); }
  const showEyes = () => { const n = eye.filter((b) => b.show()).length; const t = `Display settings${n ? ` (${n} switched off)` : ''}`; eyeBtn.classList.toggle('some', n > 0); eyeBtn.title = t; eyeBtn.setAttribute('aria-label', t); };
  const keepers = Object.fromEntries([['save', 'Save or open a setup'], ['share', 'Share this setup']].map(([k, l]) => [k, h('button', { type: 'button', html: IC[k], title: l, 'aria-label': l, 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: () => menu(!document.querySelector(`.menu.${k}`) && k) })]));
  const sunny = h('div', { className: 'grp day' }, h('span', { html: IC.moon, style: 'display:grid' }), day, h('span', { html: IC.sun, style: 'display:grid' })), cams = h('div', { className: 'grp cams', role: 'group', 'aria-label': 'Camera' }, [['angle', 'Angle'], ['front', 'Front'], ['top', 'Top'], ['seat', 'Seat']].map(([k, l]) => h('button', { type: 'button', onclick: () => { actions.view(k); if (phone.matches) display(false); } }, l)));
  const bar = h('div', { className: 'bar' }), past = h('div', { className: 'grp' }, undo, redo), looks = h('div', { className: 'grp' }, eyeBtn), keep = h('div', { className: 'grp' }, keepers.save, keepers.share);
  // how much is asked of the graphics card: belongs to this computer, not to the setup
  const QKEY = 'studio-planner.quality'; try { studio.stage.setQuality(localStorage.getItem(QKEY)); } catch { /* normal is the default */ }
  const qual = h('div', { className: 'qual', role: 'radiogroup', 'aria-label': 'Picture quality on screen' }); const drawQual = () => qual.replaceChildren(h('span', {}, 'Quality'), ...Object.entries(QUALITY).map(([k, [l]]) => h('button', { type: 'button', role: 'radio', title: { fast: 'Smoother on a slow computer', normal: 'A good balance', high: 'The sharpest, for a strong graphics card' }[k], 'aria-checked': String(studio.stage.quality === k), onclick: () => { studio.stage.setQuality(k); try { localStorage.setItem(QKEY, k); } catch { /* only for this visit */ } drawQual(); } }, l))); drawQual();
  /** a phone has room for one row: camera, daylight and tempo move into the menu with the switches */
  function fold() {
    const p = phone.matches; display(false); eyes.setAttribute('aria-label', 'Display settings');
    if (p) { bar.replaceChildren(past, tempo, looks, keep); eyes.replaceChildren(cams, h('div', { className: 'pair2' }, sunny, h('div', { className: 'grp tempo' }, pace)), h('div', { className: 'switches' }, eye), qual); }
    else { tempo.append(pace); bar.replaceChildren(past, tempo, looks, sunny, cams, keep); eyes.replaceChildren(h('h2', {}, 'Show'), ...eye, qual); }
  }
  // dragging the daylight in that menu: the rest steps aside, so you see what it does
  day.addEventListener('pointerdown', () => { if (phone.matches) eyes.classList.add('peek'); }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => eyes.classList.remove('peek'));

  // ---- save, and share: one panel each, in the same place
  function menu(k) {
    document.querySelector('.menu.keep')?.remove(); display(false); for (const [n, b] of Object.entries(keepers)) b.setAttribute('aria-expanded', String(n === k)); if (!k) return;
    const m = h('div', { className: `menu keep ${k}`, role: 'dialog', 'aria-label': keepers[k].title }, k === 'save' ? savePanel() : sharePanel()); document.body.append(m); m.querySelector('input, button').focus();
  }
  const act = (label, fn) => h('button', { type: 'button', className: 'opt', onclick: fn }, label);
  function savePanel() {
    const ul = h('ul'), inp = h('input', { className: 'find', placeholder: 'Name this setup', 'aria-label': 'Setup name', maxLength: 60 });
    const draw = () => ul.replaceChildren(...store.savedList().map((s) => h('li', {}, h('button', { type: 'button', className: 'opt', title: 'Open this setup', onclick: () => { actions.open(s.state); menu(false); toast(`Opened “${s.name}”`); } }, s.name), h('button', { type: 'button', className: 'opt', 'aria-label': `Delete ${s.name}`, title: 'Delete', onclick: () => { store.removeSaved(s.name); draw(); } }, '×')))); draw();
    return [h('h2', {}, 'Saved in this browser'), h('form', { onsubmit: (e) => { e.preventDefault(); const n = inp.value.trim(); if (!n) return inp.focus(); if (store.saveAs(n, S())) { inp.value = ''; draw(); toast(`Saved “${n}”`); } else toast('This browser blocks local storage, so the setup was not saved.'); } }, inp, h('button', { className: 'opt' }, 'Save')), ul,
      h('h2', {}, 'Start over'), h('div', { className: 'opts c2' }, act('Clear the desk', () => { actions.clear(); menu(false); toast('Desk cleared. Undo brings it back.'); }), act('Example setup', () => { actions.example(); menu(false); }))];
  }
  function sharePanel() {
    const link = h('input', { className: 'find', readOnly: true, hidden: true, 'aria-label': 'Share link', style: 'margin-top:8px;width:100%' });
    return [h('h2', {}, 'Share'), h('div', { className: 'opts c2' }, act('Copy link', async () => { const l = await store.toLink(S()); try { await navigator.clipboard.writeText(l); toast('Link copied. It contains the whole setup.'); } catch { link.hidden = false; link.value = l; link.select(); } }), act('Take a picture', () => actions.photo())), link];
  }
  addEventListener('pointerdown', (e) => { const m = document.querySelector('.menu'); if (m && !m.contains(e.target) && !keep.contains(e.target) && !eyeBtn.contains(e.target)) menu(false); });
  addEventListener('resize', () => display(false)); phone.addEventListener('change', fold); fold();

  // ---- inspector for the selected item
  const insp = h('div', { className: 'insp' });
  const LBL = { w: 'Width', h: 'Height', tilt: 'Angle', reach: 'Reach', trail: 'Hangs down', d: 'Depth', dia: 'Size', sag: 'How far it hangs down' };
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
  /** put a device from the list in a rack that stays selected */
  function intoRack(id, i, o) {
    const S0 = studio.item(i); if (!S0 || !studio.addInto(id, i, o)) return toast('There is no room for it in there any more.'); const left = studio.left(S0);
    toast(`${REG.get(id).name} added. ${left === null ? 'The rack is full now.' : left ? `${left[0].toUpperCase() + left.slice(1)}.` : ''}`.trim()); if (studio.sel === i) inspect(S0);
  }
  /** what still fits in the selected stand: loose gear from the setup first, then the best matches from the list */
  function gearChoice(it) {
    const reg = REG.get(it.t); if (!reg.holds) return null; const left = studio.left(it), box = h('div', { className: 'fld wide first' }, left === null ? `This ${/rack/i.test(reg.name) ? 'rack' : 'stand'} is full` : `Add gear${left ? `: ${left}` : ''}`); if (left === null) return box;
    const turn = ++look, strip = h('div', { className: 'stands' }); box.append(strip);
    setTimeout(() => { // looking through the whole list takes a moment, so the panel comes first
      if (turn !== look || !strip.isConnected || studio.drag) return; const f = studio.fitting(it.i); if (!f.types.size) { box.replaceChildren('No room left for more gear'); return; }
      const made = (t) => !!reg.fits?.(t, it.o), used = new Set(S().items.map((x) => x.t)), add = (t, small, label, fn) => strip.append(h('button', { type: 'button', className: 'opt', title: label, 'aria-label': label, onclick: fn }, thumb(t), h('span', {}, h('strong', {}, REG.get(t).name), h('small', {}, small))));
      const loose = f.loose.filter((k) => reg.fits ? made(k.t) : true).slice(0, 6); for (const k of loose) add(k.t, 'Move it in', `Move the ${REG.get(k.t).name} from the desk into the ${reg.name}`, () => { const me = it.i; if (!studio.putIn(k.i, me)) return toast('There is no room for it in there any more.'); studio.select(me); });
      const rank = (d) => (made(d.id) ? 0 : 4) + (mine.has(d.id) ? 0 : 1) + (used.has(d.id) ? 8 : 0), best = devices.filter((d) => f.types.has(d.id)).sort((a, b) => rank(a) - rank(b) || b.size({})[0] - a.size({})[0]);
      for (const d of best.slice(0, Math.max(4, 10 - loose.length))) add(d.id, [d.brand, used.has(d.id) ? 'one more' : ''].filter(Boolean).join(', '), `Add a ${d.name} to the ${reg.name}`, () => intoRack(d.id, it.i));
      strip.append(h('button', { type: 'button', className: 'opt all', onclick: () => { fit = it.i; scope = 'all'; q = kind = brand = series = ''; open('gear'); } }, `All ${best.length} that fit`));
    }, 20);
    return box;
  }
  /** the bar for several items together, and the same actions for the keys */
  const group = {
    turn(d) { if (!studio.team.loose().length) toast('Gear in a stand can\'t turn.'); else if (!studio.team.turn((d * Math.PI) / 12)) toast('No room to turn them together.'); },
    copy() { if (!studio.team.copy()) toast('No room for a copy of all of them.'); },
    remove() { const n = studio.team.remove(); toast(`Removed ${n} items. Undo brings them back.`); },
    tool() { const c = studio.stage.controls; c.setTool('pick'); if (c.tool === 'pick') { studio.connect(null); toast(`${matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click'} items, or drag a box around them.`); } },
  };
  function manyPanel() {
    const T = studio.team, n = studio.many.length, kids = T.inside().length, names = studio.many.map((i) => REG.get(studio.item(i).t).name), act = (ic, l, fn) => h('button', { type: 'button', html: IC[ic], title: l, 'aria-label': l, onclick: fn });
    insp.replaceChildren(h('div', { className: 'slim' }, h('div', { className: 'top' }, h('div', { className: 'who' }, h('strong', { role: 'status' }, `${n} items selected`), h('small', { title: names.join(', ') }, kids ? `With ${kids} more in the stands` : names.join(', '))),
      h('div', { className: 'acts' }, T.loose().length ? [act('left', 'Turn left together', () => group.turn(1)), act('right', 'Turn right together', () => group.turn(-1))] : [], act('eye', 'Look closer', () => T.focus()), act('dup', 'Duplicate all', () => group.copy()), act('del', kids ? 'Remove all, with what is in the stands' : 'Remove all', () => group.remove()), h('button', { type: 'button', className: 'opt', onclick: () => studio.select(0) }, 'Done')))));
  }
  /** which part of the panel is open above the bar: '' (only the bar), 'place' or 'set'. Remembered in this browser */
  const PANE = 'studio-planner.panel'; let pane = ''; try { const v = localStorage.getItem(PANE); if (v === 'place' || v === 'set') pane = v; } catch { /* closed is the default */ }
  function inspect(it) {
    if (studio.link) return wirePanel(); if (!it && studio.wire) return wirePanel(studio.wireOf(studio.wire));
    if (!it && studio.team.on) return manyPanel(); insp.replaceChildren(); if (!it) { if (studio.sock) sockPanel(); return; } const reg = REG.get(it.t), set = (k) => (v, end = true) => { studio.setOpt(k, v); end && commit(); }, ctl = h('div', { className: 'ctl' });
    const act = (ic, l, fn) => h('button', { type: 'button', html: IC[ic], title: l, 'aria-label': l, onclick: fn }), fld = (l, el) => h('div', { className: 'fld' }, l, el);
    const spot = reg.cat === 'device' ? 'Stands' : reg.cat === 'stand' && reg.holds ? 'Add gear' : '', now = pane === 'place' && !spot ? '' : pane, racked = studio.surface(it.p, it.s).rack, tier = h('div', { className: 'ctl' }); look++;
    const turnBy = (v) => { studio.rotate(it.r + (v * Math.PI) / 180); commit(); if (now === 'set') { inspect(it); insp.querySelector(`[data-k="${v}"]`)?.focus({ preventScroll: true }); } };
    const tog = (k, icon, label) => h('button', { type: 'button', className: 'opt', 'data-k': k, 'aria-expanded': String(now === k), html: IC[icon], onclick: () => { pane = now === k ? '' : k; try { localStorage.setItem(PANE, pane); } catch { /* only for this visit */ } inspect(it); insp.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); } }, h('span', {}, label));
    const quarter = reg.cat === 'wall' ? 90 : 15, turns = racked || reg.level ? [] : [['left', quarter, 'Turn left'], ['right', -quarter, 'Turn right']].map(([ic, v, l]) => { const b = act(ic, `${l} (${v > 0 ? 'R' : 'Shift + R'})`, () => turnBy(v)); b.setAttribute('aria-label', l); b.dataset.k = v; return b; });
    if (now === 'place') tier.append(...(reg.cat === 'device' ? [standChoice(it), placeChoice(it)] : [gearChoice(it)]).filter(Boolean));
    if (!racked && !reg.level) ctl.append(slider('Rotation', [-180, 180], Math.round((it.r * 180) / Math.PI), '°', (v) => studio.rotate((v * Math.PI) / 180), () => { commit(); inspect(it); }, 5));
    if (it.p) ctl.append(fld(where(REG.get(studio.item(it.p).t).name), h('button', { type: 'button', className: 'opt', style: 'margin-top:6px;width:100%', onclick: () => studio.select(it.p) }, `Select the ${['furniture', 'wall'].includes(REG.get(studio.item(it.p).t).cat) ? REG.get(studio.item(it.p).t).name.toLowerCase() : /rack/i.test(REG.get(studio.item(it.p).t).name) ? 'rack' : 'stand'} instead`)));
    const need = studio.snug(it), full = studio.children(it.i).length > 0;
    if (need) { // the width sticks to the gear and never gets smaller than that
      const b = h('button', { type: 'button', className: 'opt', style: 'margin-top:6px;width:100%', disabled: it.o.w === need, onclick: () => { studio.setOpt('w', need); commit(); inspect(it); } }, 'Fit to the gear');
      ctl.append(slider('Width', reg.ranges.w, it.o.w, (v) => `${v} mm${v === need ? ', fits the gear' : ''}`, (v) => { const was = it.o.w, n = v < need ? need : v < need + 12 ? (was === need && v === need + 1 ? need + 12 : need) : v; if (n !== was) studio.setOpt('w', n); b.disabled = n === need; return n; }, commit, 1), fld('Stand around the gear', b));
    }
    for (const [k, r] of Object.entries(reg.ranges || {})) if (k !== 'w' || !need) ctl.append(slider(reg.seat && k === 'h' ? 'Seat height' : LBL[k], r, it.o[k], k === 'tilt' ? '°' : ' mm', (v) => studio.setOpt(k, v), commit, k === 'tilt' ? 1 : 10));
    for (const [k, r] of Object.entries(reg.choices || {})) ctl.append(fld({ cols: 'Side by side', tiers: ['furniture', 'wall'].includes(reg.cat) ? 'On top of each other' : 'Tiers', mix: 'Selection', n: 'How many', hp: 'Fits', u: 'Height in rack units', len: 'Size in cm', format: 'Size in cm' }[k], h('div', { style: 'margin-top:6px' }, seg(k === 'len' ? 'c2' : 'c' + r.length, r.map((n) => [n, k === 'hp' ? (n === 80 ? '70 + 80 HP' : '70 HP only') : k === 'len' ? `${SIZES[n]} × ${n}` : k === 'format' ? `${n} × ${reg.formats[n]}` : k === 'u' ? `${n}U` : String(n), null, studio.allows(it, k, n) ? '' : 'Too small for what is in it now']), it.o[k], (v) => { set(k)(v); if (full) inspect(it); }))));
    if (reg.texts) ctl.append(fld('Text', h('input', { className: 'find', style: 'margin-top:6px;width:100%', type: 'text', maxlength: reg.texts.text, value: it.o.text, 'aria-label': 'Text', title: 'Letters, numbers and a few signs. <3 becomes a heart.', oninput: (e) => studio.setOpt('text', e.target.value), onchange: commit })));
    if (reg.lights) ctl.append(slider('Brightness', [0.05, 1], it.o.power, (v) => `${Math.round(v * 100)}%`, (v) => studio.setOpt('power', v), commit, 0.05), fld('Light', swatches('Light', reg.lights, it.o.light, set('light'))), fld(reg.cat === 'lamp' ? 'Lamp' : 'Switched', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.on, set('on')))));
    if (reg.variants) { const all = Object.entries(reg.variants), f = fld(reg.variantLabel || 'Version', h('div', { style: 'margin-top:6px' }, seg(all.length > 7 ? 'looks c4' : 'looks', all.map(([k, c]) => [k, k, dot(c).outerHTML]), it.o.variant, set('variant')))); if (all.length > 7) f.classList.add('wide'); ctl.append(f); }
    if (reg.colors) ctl.append(fld(reg.colorLabel || 'Colour', swatches(reg.colorLabel || 'Colour', reg.colors, it.o.color, set('color'), true, reg.colorNames)));
    if ('arms' in reg.opt) ctl.append(fld('Armrests', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.arms, set('arms')))));
    if ('blinds' in reg.opt) ctl.append(fld('Blinds', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'Down'], [false, 'None']], it.o.blinds, set('blinds')))));
    if ('books' in reg.opt) ctl.append(fld('Books', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.books, set('books')))));
    if ('spacers' in reg.opt) ctl.append(fld('Spacers', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.spacers, set('spacers')))));
    if ('blanks' in reg.opt) ctl.append(fld('Blank panels', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.blanks, set('blanks')))));
    if (reg.gear) ctl.append(fld('Gear', h('button', { type: 'button', className: 'opt', style: 'margin-top:6px;width:100%', onclick: () => { const n = studio.gather(it.i); toast(n ? `Moved ${n} ${reg.gear[n > 1 ? 1 : 0]} into the rack.` : `No loose ${reg.gear[1]}, or no empty bays left.`); } }, `Move my ${reg.gear[1]} in`)));
    if (REG.get(it.t).info?.category === 'sequencer') ctl.append(slider('Tempo of the whole desk', BPM, S().tempo.bpm, ' BPM', (v) => setBpm(v, false), commit));
    if (powerType(it) && S().cables.power) { const c = S().cables, key = `power:${it.i}:0`; ctl.append(fld('Power cable', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], !c.cut.includes(key), (v) => { c.cut = c.cut.filter((k) => k !== key); if (!v) c.cut.push(key); studio.wires.mark(); commit(); })))); }
    if ('patch' in reg.opt) ctl.append(fld('Patch cables', h('div', { style: 'margin-top:6px' }, seg('c2', [[true, 'On'], [false, 'Off']], it.o.patch, set('patch'))), S().view.patch ? null : h('small', {}, 'Hidden for all synths in the display settings (gear icon)')));
    if (reg.cones) ctl.append(fld('Cone', swatches('Cone', reg.cones, it.o.cone, set('cone'))));
    const [title, size] = about(reg, it.o);
    insp.append(h('div', { className: 'slim' }, now && h('div', { className: 'pane' }, now === 'set' ? ctl : tier), h('div', { className: 'top' }, h('div', { className: 'who' }, h('strong', { title: title }, title), h('small', {}, size)),
      h('div', { className: 'acts' }, spot && tog('place', reg.cat === 'stand' ? 'add' : 'shelf', spot), tog('set', 'set', 'Settings'), turns, act('eye', 'Look closer', () => studio.focus()), act('cube', 'View on its own (V)', () => viewer.open(it.t, it.o, it)), act('dup', 'Duplicate', () => studio.duplicate() || toast('No free spot left for a copy.')), act('del', 'Remove', () => studio.remove())))));
  }

  // ---- moving around: drag the first two buttons, or click one to use it with every drag
  const C = studio.stage.controls, tools = [['turn', 'Turn', 'Turn the view: drag this button, or click it and drag anywhere'], ['pan', 'Move', 'Move the view: drag this button, or click it and drag anywhere']].map(([k, l, title]) => {
    let far = false; const b = h('button', { type: 'button', html: IC[k], title, 'aria-label': `${l} the view`, onclick: () => { if (!far) C.setTool(k); far = false; } });
    b.addEventListener('pointerdown', (e) => { if (e.button) return; far = false; C.begin(k, e, true); }); b.addEventListener('pointermove', () => { if (C.moved && C.g) far = true; }); b.tool = k; return b;
  });
  const pickBtn = h('button', { type: 'button', html: IC.pick, title: 'Select several items (B)', 'aria-label': 'Select several items', onclick: () => group.tool() }); pickBtn.tool = 'pick'; tools.push(pickBtn);
  const hold = (label, icon, v) => h('button', { type: 'button', html: IC[icon], title: `${label} (${v < 0 ? '+' : '−'})`, 'aria-label': label, onclick: () => C.zoomBy(v) }), helpBtn = h('button', { type: 'button', html: IC.help, title: 'How to move around (?)', 'aria-label': 'How to move around', 'aria-expanded': 'false', onclick: () => help(!guide.isConnected) });
  const nav = h('div', { className: 'nav', role: 'group', 'aria-label': 'Move around' }, h('div', { className: 'grp' }, tools), h('div', { className: 'grp' }, hold('Zoom in', 'plus', -0.32), hold('Zoom out', 'minus', 0.32), h('button', { type: 'button', html: IC.fit, title: 'Fit in view (F)', 'aria-label': 'Fit in view', onclick: () => actions.fit() })), h('div', { className: 'grp' }, h('button', { type: 'button', html: IC.walk, title: 'Walk through the studio (G)', 'aria-label': 'Walk through the studio', onclick: () => { help(false); menu(false); studio.walk.start(); } }), h('button', { type: 'button', html: IC.photo, title: 'Take a picture (I)', 'aria-label': 'Take a picture', onclick: () => actions.photo() }), h('button', { type: 'button', html: IC.hall, title: 'Visit the showroom (O)', 'aria-label': 'Visit the showroom', onclick: () => { help(false); menu(false); hall.open(); } }), helpBtn));
  const pivot = h('i', { className: 'pivot', hidden: true, 'aria-hidden': 'true' }), mac = /Mac|iP/.test(navigator.platform), alt = mac ? 'Option' : 'Alt';
  C.onMode = (m) => { for (const b of tools) { b.setAttribute('aria-pressed', String(C.tool === b.tool)); b.classList.toggle('busy', m === b.tool); } document.body.classList.toggle('moving', !!m); if (m !== 'turn') pivot.hidden = true; }; C.onMode(null);
  C.onPivot = (p) => { if (!p) return; const v = p.clone().project(studio.stage.camera), r = C.el.getBoundingClientRect(); pivot.hidden = v.z > 1; pivot.style.transform = `translate(${r.left + ((v.x + 1) / 2) * r.width}px, ${r.top + ((1 - v.y) / 2) * r.height}px)`; };
  const KEY = 'studio-planner.scroll'; try { if (localStorage.getItem(KEY) === 'move') C.scroll = 'move'; } catch { /* zoom is the default */ }
  const line = (a, ...b) => h('div', {}, h('dt', {}, a), h('dd', {}, ...b.flatMap((x, i) => (i ? [h('br'), x] : [x]))));
  const guide = h('div', { className: 'menu guide', role: 'dialog', 'aria-label': 'How to move around' }, h('h2', {}, 'Move around'), h('dl', {},
    line('Turn', 'Drag an empty spot', `${alt} + drag, or drag with the middle button: also on top of gear`), line('Move', 'Drag with the right button', 'Shift + drag'), line('Zoom', 'Scroll or pinch. It zooms to your pointer'), line('Close-up', 'Double-click a device', 'Press V to see the selected one on its own'), line('Several', `Shift + click items, or ${mac ? 'Cmd' : 'Ctrl'} + drag a box around them`, 'Drag one of them and all move along'), line('Walk', 'Press G or the walking figure, and walk around at eye height'), line('Picture', 'Press I or the camera'), line('Showroom', 'Press O or the display table', 'All gear by series, or along a timeline'), line('Overview', 'Double-click an empty spot, or press F'), line('Desks', 'On the Desk tab, drag a desk by its top', 'R turns it. Hold '+alt+' to place it without snapping'), line('Sidebar', 'Press H or the arrow on its edge to hide it or bring it back'), line('Keys', 'Arrows move, Shift + arrows turn, + and − zoom. With something selected, the arrows move that instead'), line('Touch', 'One finger on an empty spot turns. Two fingers move, zoom and twist')),
    h('h2', {}, 'Two fingers on a trackpad'), (() => { const w = h('div', { className: 'opts c2' }), draw = () => w.replaceChildren(...[['zoom', 'Zoom'], ['move', 'Move']].map(([k, l]) => h('button', { type: 'button', className: 'opt', 'aria-pressed': String(C.scroll === k), onclick: () => { C.scroll = k; try { localStorage.setItem(KEY, k); } catch { /* only for this visit */ } draw(); } }, l))); draw(); return w; })());
  function help(open) { if (open) { menu(false); document.body.append(guide); } else guide.remove(); helpBtn.setAttribute('aria-expanded', String(open)); }
  tuckState(); document.body.append(dock, flap, bar, nav, pivot, insp);
  studio.isOut = (x, y) => { const el = document.elementFromPoint(x, y); return !!el?.closest('.dock'); };
  /** the part of the picture under the sidebar; glide: the view moves along while the sidebar slides */
  const inset = (glide) => {
    const r = dock.getBoundingClientRect(), side = innerWidth > 700, to = studio.photo.on ? { l: 0, b: cam.room } : studio.walk.on || tucked ? { l: 0, b: 0 } : side ? { l: r.width, b: 0 } : { l: 0, b: r.height }, st = studio.stage, from = st.inset, t0 = performance.now(), T = glide && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 280 : 0;
    const c = st.camera.position, aim = st.controls.target, grow = glide && !st.flight; // the desk grows along with the free width, and shrinks back the same way
    cancelAnimationFrame(slide); const step = () => { const k = T ? Math.min(1, (performance.now() - t0) / T) : 1, e = 1 - (1 - k) ** 3; const had = st.inset.l; st.inset = { l: from.l + (to.l - from.l) * e, b: from.b + (to.b - from.b) * e }; if (grow && had !== st.inset.l) { const v = c.clone().sub(aim); c.copy(aim).addScaledVector(v, Math.min(((innerWidth - had) / (innerWidth - st.inset.l)) ** 0.7, Math.max(1, st.controls.far / v.length()))); st.controls.dirty = true; } st.applyInset(); st.touch(); if (k < 1) slide = requestAnimationFrame(step); }; step();
  };
  const cam = photoBar({ h, photo: studio.photo, toast, place: (on) => { studio.wires.number(!on && tab === 'cables'); cancelAnimationFrame(slide); inset(); } });
  addEventListener('resize', () => { inset(); studio.photo.layout(); }); inset();
  const touch = matchMedia('(pointer: coarse)').matches, keyHint = (k, l) => h('span', {}, h('kbd', {}, k), l);
  const hud = h('div', { className: 'walkhud' }, touch ? [h('span', {}, 'Left thumb walks, right thumb looks')] : [keyHint('W A S D', 'walk'), keyHint('Drag', 'look'), keyHint('Shift', 'faster'), keyHint('C', 'crouch')], h('button', { type: 'button', onclick: () => studio.walk.stop() }, touch ? 'Stop' : 'Stop (Esc)'));
  studio.walk.onLock = (on) => { const k = hud.querySelectorAll('kbd')[1]; if (k) k.textContent = on ? 'Mouse' : 'Drag'; }; // some browsers don't hand over the mouse
  studio.walk.onToggle = (on) => { if (on) { const f = studio.walk.fly; hud.classList.toggle('fly', f); const w = hud.querySelector('span'); if (touch) w.textContent = f ? 'Left thumb floats, right thumb looks' : 'Left thumb walks, right thumb looks'; else w.lastChild.textContent = f ? 'float where you look' : 'walk'; } document.body.classList.toggle('walking', on); studio.wires.number(!on && tab === 'cables'); on ? document.body.append(hud) : hud.remove(); inset(); };
  studio.on.select = inspect; studio.on.desk = () => { if (section === 'desk' && tab !== 'cables') show(); }; studio.on.wire = wirePanel; studio.on.link = () => wirePanel(); studio.on.linked = (ok) => { if (!ok) toast('Those two are already connected.'); if (tab === 'cables') show(); }; studio.on.nolink = () => toast('Cables go between devices, speakers, a laptop or headphones.'); studio.on.drag = (v) => { document.body.classList.toggle('dragging', v); if (!v) inspect(studio.item(studio.sel)); }; studio.on.tight = (n) => toast(`${n} ${n > 1 ? 'devices have' : 'device has'} no free spot on the desk now. Undo puts everything back.`); studio.on.full = () => toast(`No room there, so ${studio.team.on ? 'they' : 'it'} went back.`);
  const sync = () => { undo.disabled = !history.undoStack.length; redo.disabled = !history.redoStack.length; const n = S().items.filter((x) => REG.get(x.t).cat === 'device').length; count.textContent = `${n} ${n === 1 ? 'device' : 'devices'}`; day.value = S().room.light; showTempo(); showEyes(); };
  return { viewer, hall, group, sync, beat, show, tuck, toast, menu, help, refreshCards: () => { if (tab === 'cables' || (tab === 'gear' && fit) || ((tab === 'walls' || tab === 'floor') && roomOn !== S().view.room) || (tab === 'size' && roomOn !== S().view.room) || (tab === 'light' && lightAt !== S().room.light)) show(); else if (tab !== 'desk') for (const c of body.querySelectorAll('.card')) { const id = c.querySelector('canvas').dataset.id, on = S().items.some((x) => x.t === id), l = c.querySelector('.lit'); if (on && !l) c.append(h('span', { className: 'lit', title: 'In your setup' })); if (!on) l?.remove(); } }, inspect: () => inspect(studio.item(studio.sel)) };
}
