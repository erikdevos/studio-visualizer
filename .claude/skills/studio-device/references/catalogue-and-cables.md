# Catalogue entry, gear list and cables

Contents: [the entry](#the-entry) · [words the app reads](#words-the-app-reads) · [section in the gear list](#section-in-the-gear-list) · [cables](#cables) · [ids and saved setups](#ids-and-saved-setups)

## The entry

`device.mjs put <file>` takes one entry or a list. A new id is added; for a known id only the fields in the file change.

```json
{
  "id": "roland-juno-60", "brand": "Roland", "name": "JUNO-60", "family": "Juno", "form": "keyboard",
  "type": "Analog (DCO)", "voices": 6, "polyphony": "Poly 6", "keys": "61 full-size",
  "seq": "None", "arp": true, "fx": "Chorus", "midi": "None", "usb": false, "cv": "DCB, arpeggio clock in",
  "audio": "6.3mm L/R out, headphone", "power": "Internal PSU", "presets": 56, "multitimbral": false,
  "year": 1982, "url": "https://…", "category": "synth"
}
```

- `id`: brand-name in lower case with hyphens. It is stored in people's setups, so choose it once.
- `form`: keyboard, desktop, mini, micro or portable.
- `category`: synth, drum, sequencer, sampler, fx, pedal or mixer. This is the "Any kind" filter; samplers and effects
  share one button there.
- `family`: together with the brand it decides the heading, and it is searched.
- Optional: `year`, `url` (https, a page that exists), `price_eur` (only a price you found), and `channels` for mixers.
- Look up a similar device first (`device.mjs find volca`) and follow its wording.

## Words the app reads

| Field | What the app does with it |
| --- | --- |
| `midi` | the word `In` = can receive MIDI; each `Out` (or `Out1/Out2`) is an output; `Thru` passes on; `None` = no MIDI cable |
| `audio` | `None` = gets no audio cable; `L/R` or `stereo` = counts as two mixer channels |
| `power` | `Internal PSU` = mains lead; starts with `USB` or ends in `USB-C`, without PSU = USB; `2xAAA` or `Internal battery` = no cable; anything else = adapter |
| `category` | `sequencer` with a MIDI out becomes the centre of the MIDI cables; `mixer` receives the audio |
| `"None"` in `keys`, `seq`, `fx`, `midi`, `cv` | listed as "Doesn't have" in the viewer; `"n/a"` hides the line |

`device.mjs check` prints how the app reads them. Compare that with the real device.

## Section in the gear list

The list groups by `seriesOf()` in `src/data/series.js`, sorted by brand, with "Other …" last. Add a line to `FAMILY`
(`'Brand|family': 'Heading'`), or to `IDS` for Behringer. Join an existing heading when the device belongs there
(JUNO-60 and JUPITER-8 share "Roland vintage"). A heading for a single device is fine when the family is well known.
Without a line it ends up under "Other Roland" or under the brand name.

If the device fits a stand or rack that is made for its series, look at `holds` and `take` in `src/models/props.js`.

## Cables

Cables must leave from the sockets you drew. In `src/scene/cables.js`:

- **Back** (most gear): add the id to `BACK`: `{ power, midi, audio }`, each a part of the width from the middle, seen
  from the front: -0.5 is far left, 0.5 far right. Optional `y`: height of the sockets in metres, for gear on legs or
  with a high case. Optional `step`: how far the sockets lie in from the rearmost edge, for a case with a step. A socket drawn at `x`% with `sockets()` belongs at `x / 100 - 0.5`. With side pieces (`cheeks`, wooden ends) the back is
  narrower than the device: then it is `(x / 100 - 0.5) * back width / device width`. Forgetting this puts plugs beside
  their sockets; it happened with five devices.
- **MIDI on the panel, rest at the back**: `PANEL_MIDI`, in % of width and depth.
- **Everything on top**: see how `DESK`, `MINI` and `MICRO` are used in `exit()`.
- **Mixer**: `MIX_PORTS[id]` in the model file: `ins`, `main`, `phones`, `send` as `[x, y, z, rear]` in mm from the middle,
  and `power`.
- **Pedal**: `PEDAL_PORTS()` in `pedals.js`, sockets at the sides.

Some rules go by the start of the id. `korg-volca-…` gets the Volca sockets, for example, which was wrong for the volca
mix. Check for such rules when a new device joins a family but is built differently.

Semi-modular synths also get an entry in `src/models/patches.js`. It uses the labels given to `p.j()`.

## Ids and saved setups

Setups in the browser and in share links contain the id and the name of the version.

- Another id: add the old one to `RENAMED` in `src/registry.js`.
- Another name for a version: setups that use it silently fall back to the first version. So keep existing names.
- The first version is the default. Keep it first and add new ones after it.
