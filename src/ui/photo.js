// The bar and the frame of photo mode. What it does is in scene/photo.js.
import { SIZES, LENSES, videoType } from '../scene/photo.js';

/** h: the helper of ui.js; place(): makes room for the bar; returns { room }, the height the bar takes */
export function photoBar({ h, photo, toast, place }) {
  const touch = matchMedia('(pointer: coarse)').matches, still = [];
  const shutter = h('div', { className: 'shutter', 'aria-hidden': 'true' }), ring = h('i', { className: 'focusring', 'aria-hidden': 'true' });
  const pick = (label, list, key) => { const g = h('div', { className: 'pick', role: 'radiogroup', 'aria-label': label }); g.draw = () => g.replaceChildren(...list.map(([k, l, title]) => h('button', { type: 'button', role: 'radio', title, 'aria-label': title, 'aria-checked': String(photo[key] === k), onclick: () => { photo.set(key, k); g.draw(); [...g.children].find((b) => b.getAttribute('aria-checked') === 'true').focus({ preventScroll: true }); } }, l))); still.push(g); return g; };
  const range = (label, key, min, max, title) => { const i = h('input', { type: 'range', min, max, step: 0.02, value: photo[key], 'aria-label': title, oninput: () => photo.set(key, +i.value), ondblclick: () => { i.value = 0; photo.set(key, 0); } }); still.push({ draw: () => { i.value = photo[key]; } }); return h('label', { className: 'rng', title: `${title}. Double-click for none` }, h('span', {}, label), i); };
  const px = h('small'), sizes = pick('Size', Object.entries(SIZES).map(([k, [l, w, hh]]) => [k, l, w ? `${l}, ${w} × ${hh} pixels` : 'The shape of your screen']), 'size'), lens = pick('Lens', Object.entries(LENSES).map(([f, l]) => [+f, f, `${l} (${f} mm)`]), 'lens');
  const shot = h('button', { type: 'button', className: 'go', onclick: async () => { try { const d = await photo.shoot(); if (d) toast(`Picture saved, ${d[0]} × ${d[1]} pixels.`); } catch { toast('This picture is too large for your graphics card. Try a smaller size.'); } } }, 'Take picture');
  const turn = h('button', { type: 'button', title: videoType() ? 'A video of one turn around the desk, 12 seconds' : 'This browser can’t record video', disabled: !videoType(), onclick: async () => { const t = await photo.turntable(); if (t) toast(`Video saved as ${t.toUpperCase()}.`); } }, 'Video');
  const leave = h('button', { type: 'button', onclick: () => (photo.busy || photo.film ? photo.cancel() : photo.stop()) }), bar = h('i'), told = h('span', { className: 'told', role: 'status' });
  const hud = h('div', { className: 'shoot', role: 'group', 'aria-label': 'Photo mode' }, h('div', { className: 'set' }, sizes, h('div', { className: 'lens' }, h('span', {}, 'Lens'), lens), range('Blur', 'blur', 0, 1, 'Background blur'), range('Light', 'light', -1.5, 1.5, 'Lighter or darker')), h('div', { className: 'end' }, h('span', { className: 'info' }, px, told), turn, shot, leave), h('div', { className: 'bar2' }, bar));
  const idle = (on) => { hud.classList.toggle('busy', !on); leave.textContent = on ? (touch ? 'Done' : 'Done (Esc)') : 'Cancel'; for (const b of hud.querySelectorAll('.set button, .set input')) b.disabled = !on; shot.disabled = !on; turn.disabled = !on || !videoType(); if (on) { told.textContent = ''; bar.style.width = '0'; } }; idle(true);

  photo.onFrame = ({ x, y, w, h: t }) => { Object.assign(shutter.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${t}px` }); px.textContent = photo.pixels.join(' × '); };
  photo.onFocus = (x, y) => { ring.remove(); Object.assign(ring.style, { left: `${x}px`, top: `${y}px` }); document.body.append(ring); };
  photo.onWork = (k) => { if (k === null) return idle(true); if (!hud.classList.contains('busy')) idle(false); const t = `${photo.film ? 'Filming' : 'Developing'} ${Math.round(k * 20) * 5}%`; if (told.textContent !== t) told.textContent = t; bar.style.width = `${k * 100}%`; };
  photo.onToggle = (on) => {
    document.body.classList.toggle('shooting', on); if (on) { for (const g of still) g.draw(); document.body.append(shutter, hud); } else { shutter.remove(); hud.remove(); ring.remove(); } place(on);
    if (on) { shot.focus({ preventScroll: true }); toast(`Drag to turn the view. ${touch ? 'Tap' : 'Click'} what should be sharp, then add some blur.`); }
  };
  return { get room() { return hud.offsetHeight + (innerWidth > 700 ? 14 : 8); } };
}
