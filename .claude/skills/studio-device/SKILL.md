---
name: studio-device
description: Add a new device to the Studio Planner gear list, or re-work an existing one, as an accurate 3D model. Covers finding out which device is meant, all its variants (colours, limited editions, revisions), real sizes and connections, photos from every side, building the model, putting it in the right section of the gear list, wiring the cables and checking it in the browser. Use this whenever the user names gear to add, redraw, fix or extend in this project, such as "Add the Roland 303 synthesizer", "the microKORG also came in gold", "the back of the JUNO-60 is wrong", "do the next one in MODELS.md" or just a list of synths, drum machines, samplers, sequencers, pedals or mixers, even when they don't say "model" or "3D".
---

# Add or re-work a device

A device is good when someone who owns it recognises it at once: the right size next to their other gear, the right
colours, every knob and socket where it belongs, and cables that go into the real sockets. Almost all of that is decided
by the research, so look at photos before writing any drawing code.

A device lives in these places:

| What | Where |
| --- | --- |
| Name, specs, category | `src/data/catalog.json` (one long line, edit it with `scripts/device.mjs`) |
| Heading in the gear list | `src/data/series.js` |
| Model | a file in `src/models/`, joined in `src/models/devices.js` |
| Where cables plug in | `src/scene/cables.js`, or `MIX_PORTS` / `PEDAL_PORTS` for mixers and pedals |
| Patch cables (semi-modular only) | `src/models/patches.js` |
| Docs | `README.md` (number of devices, list of model files), `MODELS.md` (checklist) |

`$S` below is `.claude/skills/studio-device`. Run commands from the project root.

## 1. Which device is it?

Names in a request are short. Work out the exact product before anything else, because a wrong guess wastes all the
rest.

- See what is already there: `node $S/scripts/device.mjs find 303`. It says for each hit whether the model is detailed,
  rough, or generated. Then it is one of three jobs:
  - **not there**: add it.
  - **there, but rough or generated**: re-work the model and keep the id.
  - **there and detailed**: ask yourself what the user is missing. Usually a variant, or a correction. If it is simply
    complete, say so and leave it alone.
- Match the nickname to a product. "Roland 303 synthesizer" is the TB-303 Bass Line (1981). The MC-303 is a groovebox,
  the TB-03 is the small remake, and the Behringer TD-3 in the list is a clone: related, not the same.
- If one reading is clearly the most likely, take it and name it in your report. Ask only when two readings are equally
  likely and lead to different work.
- "The X series" or "various variants" means every model in the family. List them, old and new, before you start, so the
  user can see what you took it to mean.

## 2. Research

Read [references/research.md](references/research.md). It says where sizes and photos can be trusted, how to measure in a
photo, and which variants people forget. Collect this per device, with the source of each fact:

- official width × depth × height, and whether that height includes knobs or antennas
- variants: colours, limited editions, revisions, and what differs (colour only, or also controls, sockets, size)
- photos: straight from above (the most important one), the back, an angled view, and the side for the slope
- sockets: which ones, in which order, on the back, top or side
- specs for the catalogue, and the product page

Something you can't find is a result too. Write it down and tell the user; don't fill the gap with a guess that looks
like a fact.

**One entry or more?** Same case and panel in other colours: one device with versions. Different controls, sockets or
size: a device of its own (microKORG and microKORG S are two; the gold microKORG is a version).

## 3. Model

Read [references/modelling.md](references/modelling.md) for the building blocks. In short:

1. Find the closest relative in `src/models/` and read that file first. Shared cases and knobs are worth reusing, and
   the code style is the one to follow.
2. Lay the panel out in the coordinates of the straight photo with `plan()` and `tools()`. You then type positions as
   you read them off the photo.
3. Case first, then the large shapes, the controls, the print, the back, and last the lights.
4. Add variants as `colors` + `make`.

Draw everything in code. Photos are for looking: don't download them or put them in the project, they belong to someone
else.

## 4. Gear list and cables

Read [references/catalogue-and-cables.md](references/catalogue-and-cables.md). The app reads the spec texts to decide on
plugs, MIDI and audio cables, so their wording matters. Put the entry in a small JSON file in the scratchpad and run
`node $S/scripts/device.mjs put <file>`. Then give it a heading in `series.js` and its sockets in `cables.js`.

New gear shows under **All gear**. "My gear" is the user's own collection (`MINE` in `src/registry.js`): only add to it
when they say they own it.

## 5. Check

```bash
node .claude/skills/studio-device/scripts/device.mjs check <id> [<id> ...]
npm run build
```

`check` tells how the app understands the entry (plug, MIDI, audio, heading, versions) and what is missing. It can't see
whether the model looks right, so go and look, with the dev server running:

```js
const s = await import('/.claude/skills/studio-device/scripts/look.js'); await s.look('korg-microkorg', 'top', { variant: 'Gold' });
```

Take a screenshot after each call and put it next to the photo. Go through this list; each of these has gone wrong before:

- `top`: proportions, spacing, text that runs into a control, colours next to the photo
- `angle` and `front`: slope, side pieces, height of the knobs, nothing floating or sunk
- `back`: sockets and labels, not mirrored
- every version, not only the first
- `await s.desk('<id>')`: on a desk with a mixer, a sequencer and power. Do the plugs end in the drawn sockets?
- the real app: search for it under All gear, open the viewer, click through the versions, also at phone width
- no errors in the console

Finish with `s.done()`. It removes the test view and says whether the user's own saved setup is still the same.

If something is off, fix it and look again. Two or three rounds per device is normal.

## 6. Finish

- `README.md`: the number of devices and brands, and a line for a new model file.
- `MODELS.md`: tick the device off, or add it under "Added later", with what could not be confirmed.
- Tell the user what was added, per device; what you took the request to mean if it was open; which sizes or socket
  positions are estimates; and the sources.
- Once the device is in and step 5 passes (`check`, the build, and a look from every side), commit to `main` and push
  straight away, without asking: the push updates the GitHub Pages app. The user asked for this as the standing rule.
  Look at `git status` first, and name other finished work that goes along. Never force-push. If a check fails or the
  remote has moved on in a way that conflicts, don't push but tell the user.
- Check that the "Deploy to GitHub Pages" run succeeds and say so in the report. `gh` is not installed; the repository
  is public, so ask `https://api.github.com/repos/erikdevos/studio-visualizer/actions/runs?head_sha=<full sha>` with curl
  every few seconds until `status` is `completed` (about half a minute).

## Several devices in one request

Photos and measurements fill the context quickly, so give each device its own session: research, model, check and finish
one before the next is even looked up. Agree the list and the order with the user first. Sessions share `catalog.json`,
`series.js`, `devices.js` and the docs, so run them one after another, not at the same time.

When the user wants to stay in one session, pause after each finished device and say they can run `/compact` (you can't
run it yourself). Say which device is next and what is already known about it.

Start with one device per family. The next one in that family then mostly reuses it.
