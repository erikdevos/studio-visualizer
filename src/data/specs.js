// The specs of a device, from the catalogue, as the device viewer shows them.
import { seriesOf } from './series.js';

const LINES = [['Sound', 'type'], ['Polyphony', 'polyphony'], ['Keys and pads', 'keys'], ['Sequencer', 'seq'], ['Effects', 'fx'], ['Presets', 'presets'], ['Channels', 'channels'], ['Audio', 'audio'], ['MIDI', 'midi'], ['CV and sync', 'cv'], ['Power', 'power'], ['Released', 'year']];
/** other names where the usual one makes no sense */
const NAMES = { pedal: { type: 'Kind', keys: 'Controls' }, mixer: { type: 'Kind' }, sequencer: { type: 'Kind', polyphony: 'Tracks' }, fx: { type: 'Kind', polyphony: 'Parts', keys: 'Controls' } };
/** what a synth or drum machine may be expected to have: worth a word when it is missing */
const LACKS = { keys: 'keys or pads', seq: 'sequencer', fx: 'effects', midi: 'MIDI', cv: 'CV or sync' };

/** { rows: [[name, value]], lacks: [names], url }, or null for what isn't in the catalogue */
export function specsOf(info) {
  if (!info) return null; const plain = ['pedal', 'mixer'].includes(info.category), rows = [], lacks = [];
  for (const [name, k] of LINES) {
    const v = info[k]; if (v === 'None') { if (!plain && LACKS[k]) lacks.push(LACKS[k]); continue; } if (!v || v === 'n/a' || v === 'unknown' || (k === 'fx' && v === info.type)) continue; // 0 presets can also mean that nobody looked it up
    rows.push([NAMES[info.category]?.[k] || name, k === 'polyphony' && info.multitimbral ? `${v}, multitimbral` : String(v)]);
    if (k === 'seq' && info.arp && !/arp/i.test(v)) rows.push(['Arpeggiator', 'Yes']);
  }
  if (info.arp && info.seq === 'None') rows.push(['Arpeggiator', 'Yes']);
  const at = rows.findIndex(([n]) => n === 'Power'); rows.splice(at < 0 ? rows.length : at, 0, ['USB', info.usb ? 'Yes' : 'No']);
  const s = seriesOf(info); if (s !== info.brand && !s.startsWith('Other')) rows.push(['Series', s]);
  if (info.price_eur) rows.push(['Price', `About €${info.price_eur}`]);
  return { rows, lacks, url: /^https:\/\//.test(info.url || '') ? info.url : '' };
}
