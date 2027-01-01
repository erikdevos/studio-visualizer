# Building the model

Contents: [shape of an entry](#shape-of-an-entry) · [case](#case) · [panel](#panel) · [controls](#controls) · [lights](#lights) · [back and sides](#back-and-sides) · [versions](#versions) · [unusual shapes](#unusual-shapes) · [traps](#traps)

Everything is in millimetres. `src/models/kit.js` has the building blocks; its comments are the full reference. It is
long: `grep -n` for the function you need and read only those lines.

Good examples. Pick one and read only the entry that looks most like yours:

| For | Read |
| --- | --- |
| Keyboard with many versions | `microkorgs.js` |
| Family that shares a case, photo coordinates, helpers | `electribes.js` |
| Large vintage keyboard with sliders | `juno106.js`, `vintage.js` |
| Flat box with everything on top, mixer sockets | `volcamix.js` |
| No normal case at all | `theremins.js` |
| Patch bay | `replicas.js` |
| Pedals | `pedals.js` |

## Shape of an entry

```js
export const MYGEAR = { 'brand-name': {
  size: [524, 232, 29, 56], // width, depth, height of the front edge, height of the rear edge (case only)
  tall: 70,                 // total height including knobs or antennas, as published
  verified: true,           // the size is a published figure
  opt: { body: '#c3bdae', keys: 37, rear: … },
  draw: (p) => { … },       // the control panel
} };
```

Import it in `src/models/devices.js` and spread it into `DEVICES`. If the device was one of the rough ones in that file,
remove the old `def(...)`: those lines run later and would overwrite yours.

## Case

The normal case is a wedge from front to rear height. `opt` changes it:

- `cheeks: [colour, width]` side pieces; `block` makes them flat wooden ends
- `keys`, `kd` (depth of the key area), `start` (first note, 0 = C, 5 = F), `margin: [left, right]` beside the keys,
  `lip`, `keyColors: [naturals, sharps]`, `side` (drawing of the wheels left of the keys)
- `round` corner radius, `plate` thin front plate over a smaller box, `base` two-colour case, `top` flat part at the rear
- `tray`, `shell`, `apron`: stepped or sunken cases, made for the Volcas and the Behringer Minis
- `ppm`: sharpness of the print. 7 to 10 when there is small text
- `metal`: 0.05 for plastic, about 0.25 for brushed panels

## Panel

`draw(p)` gets a `Panel`. Its own positions are percentages (`u`, `v`), sizes are mm. With a photo you don't want
percentages, so start like this:

```js
const MM = 0.5875; // mm per photo pixel
const P = plan(p, 166.7, 172, 868.3, 238, { bg: BODY, ink: INK }); // x, y, width and height of the panel in the photo
const T = tools(p, P, MM, { ink: INK }), { X, Y, at, t, l, r, box, bar, tag, btn, light, kn, ln } = T;
```

`plan` comes from `replicas.js`, `tools` from `electribes.js`. Now `t('CUTOFF', 739, 211, 2.3)` puts text at that spot in
the photo. The size of text, knobs and lines stays in mm. For anything on `p` itself use `X(x)` and `Y(y)`, as in
`p.k(X(222), Y(238), …)`. `at(x, y)` gives mm, for `p.at()` and for the canvas `p.g`.

The panel is the sloping face without the keys, seen from above. With `cheeks` it is narrower than the case, so measure it
between the side pieces.

Text is drawn in Archivo, which has many widths: `st` from `extra-condensed` to `expanded`, `w` for the weight. Choose the
ones closest to the lettering. Draw a logo as text or simple strokes.

## Controls

- knobs `p.k(u, v, style, label, options)`. Styles are in `KNOBS`: `'blk:12'` is style and diameter. Or give an object:
  `{ d, h, shape, c, cap, line, ticks, turn }`. Shapes: moog, sel, bar, flute, enc, pin, cut, skirt, crown, flare, lobe,
  disc, gem, tap, xen, clear
- buttons `btn()`, `p.cap()` (raised with print on top), `p.b()` (simple)
- sliders `p.s()`, `p.fader()`; switches `p.t()`, `p.tog()`, `p.lever()`, `p.slide()`, `p.rk()`
  For `tog` and `lever`, `dy` 1 leans to the user (down in the photo), -1 to the back, 0 is the middle. In a photo
  from the front, a lever that leans to the back looks long and one that leans to the user looks short. Check a photo
  from straight above or from the back before choosing.
- displays `p.seg7()` (red digits), `p.scr()` (screen)
- sockets on top `p.j()` (3.5 mm), `p.din()`
- anything else: `p.solid.add(geometry, matrix, rgb(colour))`, with `cham` (block), `wide` (round), `hoop` (ring).
  `p.metal` shines, `p.glow` gives light. Put `p.shade()` under it, or it seems to float

`turn` sets the position of a knob. Give knobs different positions; a row that all points the same way looks fake. Without
`turn` it is random, but the same every time.

## Lights

Lights run on the clock of the desk: `m: chase(16)` for steps, `beat()` for tempo, `lfo()`, `meter()`, `steady`. Use what
the real device does. In the small pictures and with the clock stopped, the resting state (`on`) shows, so make that look
switched on as well.

## Back and sides

`opt.rear` draws on the back. `sockets(list, options)` from `electribes.js` takes `[kind, x, label]`, with `x` in % of the
width **seen from the front**, and mirrors it for you. Kinds: `dc`, `sw`, `din`, `big` (6.3 mm), `j` (3.5 mm), and more in
that file. Then use the same numbers for `BACK` in `cables.js`.

## Versions

```js
'brand-name': { size, tall, verified, opt: { keys: 37, … }, make: (q) => (p) => { … },
  colors: {
    Original: { body: '#c3bdae', sw: ['#c3bdae', '#2e2625'], opt: { keyColors: [...] }, a: { panel: '#2e2625', … } },
    Gold: { … },
  } }
```

`body` is the case, `sw` the two colours of the dot in the picker, `a` goes to `make`, and `opt` overrides parts of the
case. Size is shared by all versions. Put everything that can differ in the palette `a` from the start, so the next
edition is one line. Choose `sw` so that the dots can be told apart. Up to seven fit on one row on a phone.

## Unusual shapes

- `opt.solid: ({ solid, metal }) => …` builds the whole case itself; `opt.deck` then says where the main panel lies:
  `[height at the rear, distance from the rear edge, height at the front, distance, width, x]`
- `opt.backs`: drawings on the faces of a back that isn't flat, each `{ at: [y top, z top, y bottom, z bottom], w, draw }`.
  The `u` in it runs as seen from behind; `sockets()` still takes positions from the front. Example: `moogs.js`
- `opt.faces`: more sloping surfaces with a drawing of their own; `opt.rearWidth` when the back is narrower or wider
- Parts that stick out (antennas, a volume loop) belong to the width and depth, or the device will stand inside its
  neighbour on the desk. Say so in the README line.

## Traps

- **Colours turn out lighter than the hex value**, because of the light in the scene. Start mid-tones 10 to 20% darker
  than in the photo and compare. Black and white need nothing.
- **A closed part over a hole hides it**: a nut is a solid disc, so draw the black hole on top of it, not under it.
- Values in `cached(key, …)` are shared by all devices: give every shape its own key, with its sizes in it.
- The rear drawing is mirrored by `sockets()`, but a drawing of your own is not.
- Parts added to `solid` inside an `opt.backs` drawing don't show. Put relief on the back in `opt.solid`.
- White letters disappear on a light version, so let the print colour come from the palette.
- Check text on the real screen size: below about 1.7 mm it turns into a grey line. That is fine for a table of
  parameters, not for a label.
- Keep one look at the rough end: a device with 200 exact labels but the wrong slope still looks wrong.
