#!/usr/bin/env node
// The gear list from the command line.
//   node device.mjs start <words>    find, and start the clock for a new device
//   node device.mjs clock            time and context used since start, against the budget (the other commands print it too)
//   node device.mjs find <words>     which devices match, and how good their model is
//   node device.mjs put <file.json>  add entries to catalog.json, or change fields of existing ones
//   node device.mjs check [<id> …]   what the app makes of an entry, and what is missing (no id: the whole list)
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../..'), FILE = join(ROOT, 'src/data/catalog.json'), read = (f) => readFileSync(join(ROOT, f), 'utf8');
const list = JSON.parse(readFileSync(FILE, 'utf8')), [cmd, ...args] = process.argv.slice(2);
const MUST = ['id', 'brand', 'name', 'family', 'form', 'type', 'voices', 'polyphony', 'keys', 'seq', 'arp', 'fx', 'midi', 'usb', 'cv', 'audio', 'power', 'presets', 'multitimbral', 'category'], MAY = ['year', 'price_eur', 'url', 'image', 'channels'];
const ONE_OF = { form: ['mini', 'keyboard', 'desktop', 'micro', 'portable'], category: ['synth', 'drum', 'sequencer', 'sampler', 'fx', 'effects', 'pedal', 'mixer'] }, BOOL = ['arp', 'usb', 'multitimbral'];

const faults = (x) => [
  ...MUST.filter((k) => x[k] === undefined || x[k] === '').map((k) => `"${k}" is missing`), ...Object.keys(x).filter((k) => !MUST.includes(k) && !MAY.includes(k)).map((k) => `unknown field "${k}"`),
  ...Object.entries(ONE_OF).filter(([k, v]) => x[k] && !v.includes(x[k])).map(([k, v]) => `${k} "${x[k]}" should be one of: ${v.join(', ')}`), ...BOOL.filter((k) => k in x && typeof x[k] !== 'boolean').map((k) => `${k} should be true or false`),
  ...(/^[a-z0-9]+(-[a-z0-9]+)+$/.test(x.id || '') ? [] : ['the id should look like brand-name']), ...(x.url && !x.url.startsWith('https://') ? ['url should start with https://'] : []), ...(x.category === 'mixer' && !(x.channels > 0) ? ['a mixer needs "channels"'] : []),
];
/** the same layout as the file already has, so a change shows up as small as possible */
const text = (v) => (Array.isArray(v) ? `[${v.map(text).join(', ')}]` : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, q]) => `${text(k)}: ${text(q)}`).join(', ')}}` : JSON.stringify(v).replace(/[\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`));

// The budget for one device. The JUNO-106 took 16 minutes and 284k of context, which was far too much.
const TIME = 10, ROOM = 100, SESSION = process.env.CLAUDE_CODE_SESSION_ID || '', CLOCK = join(tmpdir(), `studio-device-${SESSION || 'clock'}.json`);
/** size of the conversation in thousands of tokens, from the log Claude Code keeps; null when it can't be read */
const context = () => {
  try {
    const dir = join(homedir(), '.claude/projects'), log = SESSION && readdirSync(dir).map((d) => join(dir, d, `${SESSION}.jsonl`)).find((p) => existsSync(p)); if (!log) return null;
    for (const line of readFileSync(log, 'utf8').split('\n').reverse()) { if (!line.includes('"usage"')) continue; const x = JSON.parse(line), u = !x.isSidechain && x.message?.usage, n = u && (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0); if (n) return Math.round(n / 1000); }
  } catch { /* another version may keep its log elsewhere: then only the time counts */ } return null;
};
const meter = () => {
  if (!existsSync(CLOCK)) return console.log('\nClock: not running (device.mjs start <words>)'); const was = JSON.parse(readFileSync(CLOCK, 'utf8')), min = (Date.now() - was.at) / 60000, now = context(), more = now === null || was.context === null ? null : now - was.context;
  const used = Math.max(min / TIME, more === null ? 0 : more / ROOM), say = used >= 1 ? 'STOP: no new research or refinements. Fix only what breaks the app or the silhouette, then finish' : used >= 0.7 ? 'nearly used up: start finishing' : 'on track';
  console.log(`\nClock: ${min.toFixed(1)} of ${TIME} min${more === null ? '' : more < 0 ? ` · context ${now}k (compacted since start)` : ` · context +${more}k of ${ROOM}k (now ${now}k)`} · ${say}`);
};
if (cmd === 'start') writeFileSync(CLOCK, JSON.stringify({ at: Date.now(), context: context() }));

if (cmd === 'clock') meter();
else if (cmd === 'put') {
  const fresh = [JSON.parse(readFileSync(args[0], 'utf8'))].flat(), bad = [];
  for (const x of fresh) { const i = list.findIndex((y) => y.id === x.id), q = { ...list[i], ...x }, f = faults(q); if (f.length) { bad.push(`${x.id}: ${f.join('; ')}`); continue; } if (i >= 0) { list[i] = q; console.log(`changed  ${x.id}`); } else { const last = list.findLastIndex((y) => y.brand === x.brand && y.family === x.family); list.splice(last < 0 ? list.length : last + 1, 0, q); console.log(`added    ${x.id}`); } }
  if (bad.length) { console.error(`Nothing written:\n  ${bad.join('\n  ')}`); process.exit(1); } writeFileSync(FILE, `${text(list)}\n`); meter();
} else if (cmd === 'start' || cmd === 'find' || cmd === 'check') {
  // the app's own code is loaded through Vite, so this always tells what the app really does
  const { createServer } = await import('vite'), server = await createServer({ root: ROOT, server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
  let wrong = 0;
  try {
    const load = (f) => server.ssrLoadModule(f), { DEVICES } = await load('/src/models/devices.js'), { seriesOf } = await load('/src/data/series.js'), rough = read('src/models/devices.js');
    const model = ({ id }) => (!DEVICES[id] ? 'generated' : new RegExp(`\\((\\s*)'${id}'`).test(rough) ? 'rough' : 'detailed');
    if (cmd !== 'check') {
      const flat = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''), hits = list.filter((x) => args.every((a) => flat(`${x.brand} ${x.name} ${x.id} ${x.type} ${x.family} ${seriesOf(x)}`).includes(flat(a))));
      for (const x of hits) console.log(`${x.id}\n    ${x.brand} ${x.name} · ${x.category} · heading "${seriesOf(x)}" · model: ${model(x)} · versions: ${Object.keys(DEVICES[x.id]?.colors || {}).join(', ') || 'one'}`);
      if (!hits.length) console.log('Nothing found: it is not in the list yet.');
    } else {
      const { REG, outsOf } = await load('/src/registry.js'), C = await load('/src/scene/cables.js'), cables = read('src/scene/cables.js'), sources = readdirSync(join(ROOT, 'src/models')).map((f) => read(`src/models/${f}`)).join('\n'), ids = args.length ? args : list.map((x) => x.id);
      for (const id of ids) {
        const x = list.find((y) => y.id === id), d = DEVICES[id], no = [], note = []; if (!x) { console.log(`${id}\n  ✗ not in catalog.json`); wrong++; continue; }
        no.push(...faults(x)); if (list.filter((y) => y.id === id).length > 1) no.push('is in the catalogue twice');
        const it = { t: id, o: {} }, say = { plug: C.powerType(it) || 'none (battery)', midi: `${C.midiIn(it) ? 'in' : 'no in'}, ${outsOf(x.midi)} out`, audio: C.isMixer(it) ? `mixer, ${x.channels} channels` : !C.audioOut(it) ? 'no cable' : /L\/R|stereo/.test(x.audio) ? 'stereo' : 'mono', heading: seriesOf(x) };
        if (!d) no.push('has no model yet, the app shows a generated one');
        else {
          const [w, dd, hf, hr] = d.size; if (d.size.length !== 4 || d.size.some((n) => !(n > 0))) no.push(`size should be [width, depth, front, rear]: ${d.size}`); if (hf > hr + 1) note.push(`front edge (${hf}) is higher than the rear (${hr})`); if (d.tall && d.tall < hr) no.push(`total height ${d.tall} is lower than the case (${hr})`);
          say.size = `${w} × ${dd} × ${d.tall || hr + 14} mm, ${d.verified ? 'published' : 'estimate'}`; say.versions = d.colors ? Object.keys(d.colors).join(', ') : 'one'; say.model = model(x);
          if (d.colors) { if (!d.make) no.push('has colors but no make()'); for (const [k, c] of Object.entries(d.colors)) if (!c.body || c.sw?.length !== 2) no.push(`version "${k}" needs body and sw: [colour, colour]`); } else if (!d.draw) no.push('has no draw()');
          if (d.opt?.keys && x.keys && parseInt(x.keys, 10) !== d.opt.keys) note.push(`model has ${d.opt.keys} keys, the catalogue says "${x.keys}"`); if (!d.opt?.rear && !d.opt?.backs && x.category !== 'pedal') note.push('nothing drawn on the back: right only when all sockets are elsewhere');
        }
        const short = id.replace(/^[a-z]+-/, ''), named = [id, short].some((q) => cables.includes(`'${q}'`)) || (C.isMixer(it) ? sources.includes(`'${id}'`) : x.category === 'pedal'); if (!named && model(x) === 'detailed') note.push('not named in cables.js: cables use a general position, or a rule for its family');
        if (say.heading.startsWith('Other') || say.heading === x.brand) note.push(`no heading of its own in series.js, it is listed under "${say.heading}"`);
        if (args.length || no.length) { console.log(`${id}`); if (args.length) for (const [k, v] of Object.entries(say)) console.log(`    ${k.padEnd(9)}${v}`); for (const s of no) console.log(`  ✗ ${s}`); if (args.length) for (const s of note) console.log(`  ! ${s}`); } wrong += no.length;
      }
      const readme = read('README.md'), brands = new Set(list.map((x) => x.brand)).size, m = /There are (\d+) devices from (\d+) brands/.exec(readme), docs = [];
      if (!m || +m[1] !== list.length || +m[2] !== brands) docs.push(`README.md should say ${list.length} devices from ${brands} brands`); for (const f of readdirSync(join(ROOT, 'src/models'))) if (!readme.includes(`src/models/${f}`)) docs.push(`README.md has no line for src/models/${f}`);
      for (const s of docs) console.log(`✗ ${s}`); wrong += docs.length; console.log(wrong ? `\n${wrong} to fix` : `\nAll good (${ids.length} checked)`);
    }
  } finally { await server.close(); }
  meter();
  process.exit(wrong ? 1 : 0);
} else { console.log('Use: device.mjs start <words> | clock | find <words> | put <file.json> | check [<id> …]'); process.exit(1); }
