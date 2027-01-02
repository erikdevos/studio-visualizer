import '@fontsource-variable/archivo/wdth.css';
import './ui/style.css';
import { Box3, Vector3 } from 'three';
import { Stage } from './scene/stage.js';
import { Studio } from './studio.js';
import { mountUI } from './ui/ui.js';
import { Clock } from './scene/clock.js';
import { Photo } from './scene/photo.js';
import * as store from './store.js';
import { example } from './example.js';

// panel lettering is drawn on canvases, so the font has to be there first
await Promise.all(['600', '700', '800'].map((w) => document.fonts.load(`${w} 12px "Archivo Variable"`))).catch(() => {});

const stage = new Stage(document.getElementById('stage')), studio = new Studio(stage), history = new store.History(), clock = new Clock(studio); studio.photo = new Photo(studio, clock);
const save = () => store.saveCurrent(studio.state);
const load = (state) => { studio.load(state); ui.sync(); ui.show(); ui.refreshCards(); };
const open = (raw) => { load(store.sanitize(structuredClone(raw))); history.push(studio.state); save(); ui.sync(); actions.view('angle'); };

const actions = {
  undo() { const s = history.undo(); if (s) { load(s); save(); } },
  redo() { const s = history.redo(); if (s) { load(s); save(); } },
  view: (v) => stage.view(v, studio.desk, studio.desks.length > 1 ? studio.bounds() : null),
  /** the whole room, from a corner above it */
  room() { const { l, r, b, f } = stage.rect; studio.select(0); stage.overview(new Box3(new Vector3(l, 0, b), new Vector3(r, stage.ceiling.position.y * 0.7, f)), [-0.5, 0.85, 1]); },
  /** what is selected fills the view, or else the whole desk */
  fit: () => (studio.team.on ? studio.team.focus() : studio.sel ? studio.focus() : stage.overview(studio.bounds())),
  resetCables() { Object.assign(studio.state.cables, { add: [], cut: [], tint: {}, via: {}, auto: true }); studio.wires.mark(); studio.commit(); },
  play() { clock.toggle(); studio.commit(); },
  open, example: () => open(example()),
  clear() { studio.load(store.sanitize({ ...studio.state, items: [] })); studio.commit(); },
  photo() { ui.help(false); ui.menu(false); studio.photo.start(); },
};
const ui = mountUI(studio, history, actions, clock);
studio.on.change = () => { history.push(studio.state); save(); ui.sync(); ui.refreshCards(); };

const fromLink = async () => {
  const s = await store.fromHash(location.hash); if (!s) { if (location.hash.startsWith('#s=')) ui.toast('This share link is damaged, so it could not be opened.'); return false; }
  const cur = store.loadCurrent(); if (cur?.items.length && JSON.stringify(cur) !== JSON.stringify(s)) store.saveAs('My setup before the shared link', cur);
  window.history.replaceState(null, '', location.pathname); open(s); return true;
};
if (!(await fromLink())) open(store.loadCurrent() || example());
addEventListener('hashchange', fromLink);
stage.start((now) => { studio.wires.tick(now); if (stage.dirty > 0) studio.glow.place(); const on = clock.tick(now); ui.beat(on ? clock.pos : -1); return on && studio.state.view.lit; });
setInterval(() => { if (studio.state.items.some((it) => it.t === 'wall-clock')) stage.renew(); }, 20000); // the clock on the wall keeps time
if (import.meta.env.DEV) window.app = { stage, studio, store, history, clock, ui };

const VIEW_KEYS = { c: 'cables', p: 'patch', l: 'lit', t: 'tags', w: 'room', s: 'contact' };
addEventListener('keydown', (e) => {
  if (e.target.matches('input:not([type=range]), select, textarea')) return;
  if (ui.viewer.on) return ui.viewer.key(e);
  if (ui.hall.on) return ui.hall.key(e);
  if (studio.walk.on) { if (e.key === ' ' && !e.repeat) { e.preventDefault(); actions.play(); } return; }
  if (studio.photo.on) {
    const C = stage.controls, k = e.key; if (k === 'Escape') { e.preventDefault(); studio.photo.stop(); } else if (!C.enabled || e.metaKey || e.ctrlKey) return;
    else if (k.startsWith('Arrow') && !e.target.matches('input')) { e.preventDefault(); C.press(e); } else if ('+='.includes(k)) C.zoomBy(-0.22); else if ('-_'.includes(k)) C.zoomBy(0.22); return;
  }
  const team = studio.team, many = team.on, cmd = e.metaKey || e.ctrlKey, k = e.key.toLowerCase(), it = studio.item(studio.sel), step = e.shiftKey ? 0.05 : 0.01, turn = Math.PI / 12, range = e.target.matches('input[type=range]'), nav = !cmd && !e.altKey;
  if (k === ' ' && !cmd && !e.repeat && !e.target.matches('button, summary, a')) { e.preventDefault(); actions.play(); }
  else if (VIEW_KEYS[k] && !cmd && !e.altKey && !e.repeat) studio.setView(VIEW_KEYS[k]);
  else if (cmd && k === 'z') { e.preventDefault(); e.shiftKey ? actions.redo() : actions.undo(); }
  else if (cmd && k === 'a' && !studio.link) { e.preventDefault(); if (!team.busy) team.all(); }
  else if (cmd && k === 'd' && many) { e.preventDefault(); ui.group.copy(); }
  else if (cmd && k === 'd' && it) { e.preventDefault(); studio.duplicate(); }
  else if (nav && (k === '+' || k === '=')) stage.controls.zoomBy(-0.22);
  else if (nav && (k === '-' || k === '_')) stage.controls.zoomBy(0.22);
  else if (nav && k === 'f' && !e.repeat) actions.fit();
  else if (nav && k === 'g' && !e.repeat && !studio.drag && !studio.pull && !studio.haul && !studio.tug && !team.busy) { e.preventDefault(); studio.walk.start(); }
  else if (nav && k === 'i' && !e.repeat && !studio.drag && !studio.pull && !studio.haul && !studio.tug && !team.busy) { e.preventDefault(); actions.photo(); }
  else if (nav && k === 'v' && it && !e.repeat && !studio.link && !studio.drag && !studio.pull && !studio.haul && !studio.tug && !team.busy) { e.preventDefault(); ui.viewer.open(it.t, it.o, it); }
  else if (nav && k === 'o' && !e.repeat && !studio.link && !studio.drag && !studio.pull && !studio.haul && !studio.tug && !team.busy) { e.preventDefault(); ui.help(false); ui.menu(false); ui.hall.open(); }
  else if (nav && k === 'b' && !e.repeat && !studio.link) ui.group.tool();
  else if (nav && k === 'h' && !e.repeat) ui.tuck();
  else if (nav && k === '?') ui.help(true);
  else if (nav && !range && k.startsWith('arrow') && ((!it && !many) || studio.link) && !e.target.matches('[role=tab]')) { e.preventDefault(); stage.controls.press(e); }
  else if (k === 'escape') { if (team.busy) team.end(true); else if (stage.controls.tool) stage.controls.setTool(null); else if (studio.link) studio.connect(null); else if (studio.haul) studio.haulEnd(true); else if (studio.pull) studio.pullEnd(true); else if (studio.tug) studio.tugEnd(true); else if (studio.drag) studio.end(e, true); else studio.select(0); ui.menu(false); ui.help(false); }
  else if (studio.outlet() && !cmd && (k === 'delete' || k === 'backspace')) { e.preventDefault(); studio.removeOutlet(); }
  else if (studio.wire && !cmd && (k === 'delete' || k === 'backspace')) { e.preventDefault(); studio.removeWire(); }
  else if (many && !cmd && !studio.link && (k === 'delete' || k === 'backspace')) { e.preventDefault(); ui.group.remove(); }
  else if (many && nav && !studio.link && (k === 'r' || k === '[' || k === ']')) ui.group.turn(k === ']' || (k === 'r' && e.shiftKey) ? -1 : 1);
  else if (many && nav && !studio.link && !range && k.startsWith('arrow')) { e.preventDefault(); team.nudge(k === 'arrowleft' ? -step : k === 'arrowright' ? step : 0, k === 'arrowup' ? -step : k === 'arrowdown' ? step : 0); }
  else if (!it && nav && studio.deskMode && !studio.haul && (k === 'r' || k === '[' || k === ']')) studio.turnDesk(k === ']' || (k === 'r' && e.shiftKey) ? -turn : turn);
  else if (!it || cmd || studio.link) return;
  else if (k === 'delete' || k === 'backspace') { e.preventDefault(); studio.remove(); }
  else if (k === 'r' || k === '[' || k === ']') { const by = studio.turnStep(it); studio.rotate(it.r + (k === ']' || (k === 'r' && e.shiftKey) ? -by : by)); if (!studio.drag) studio.commit(); ui.inspect(); }
  else if (!range && k.startsWith('arrow')) { e.preventDefault(); studio.nudge(k === 'arrowleft' ? -step : k === 'arrowright' ? step : 0, k === 'arrowup' ? -step : k === 'arrowdown' ? step : 0); }
});
