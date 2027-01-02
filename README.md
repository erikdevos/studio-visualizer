# Studio Planner

Plan a synth studio on a virtual desk, in 3D, in the browser. Pick your desks, put your gear on them, see which cables and sockets you need, and walk around in the result before you move a single table.

**Demo: https://erikdevos.github.io/studio-visualizer/**

No account needed. Your setup stays in your own browser. Built with Three.js and Vite.

## Contents

**Using the app:** [Getting started](#getting-started) · [Desks](#desks) · [Gear](#gear) · [Device viewer](#device-viewer) · [Showroom](#showroom) · [Stands and racks](#stands-and-racks) · [Arranging your gear](#arranging-your-gear) · [Cables and power](#cables-and-power) · [Setup check](#setup-check) · [Lamps, speakers and extras](#lamps-speakers-and-extras) · [Room and light](#room-and-light) · [Furniture and decoration](#furniture-and-decoration) · [Tempo and lights](#tempo-and-lights) · [Looking around](#looking-around) · [Photo mode](#photo-mode) · [Saving and sharing](#saving-and-sharing) · [Display settings](#display-settings) · [Keyboard shortcuts](#keyboard-shortcuts)

**About the project:** [Good to know](#good-to-know) · [Development](#development) · [Where things live](#where-things-live)

## Getting started

The sidebar has two halves. **Desk & gear** holds the desk, gear, stands, lamps, sound and cables. **Room & light** holds the mood, size, light, walls, floor, furniture and look.

1. Choose a desk under **Desk**.
2. Click a device under **Gear** to place it on a free spot, or drag it to where you want it.
3. Click anything in the studio to select it. A bar at the bottom shows what you can do with it.

Everything can be undone. To begin again, the save icon at the top has "Clear the desk" and "Example setup". The app also works on a phone, with the sidebar at the bottom of the screen.

## Desks

- **Four layouts:** small, wide, 2-tier with a shelf, and corner (left or right). Width, depth, height and shelf height are adjustable.
- **Looks:** tops in oak, walnut, birch, black oak, white or any paint colour. Legs as a steel frame, hairpin, trestle, sit-stand or side panels.
- **Up to six desks:** side by side, facing each other, back to back, in a U or in a square, or wherever you drag them. Everything on a desk moves along.
- **Same look for all** gives every desk the colours, legs and height of the one you are working on.

## Gear

There are 174 devices from 18 brands: synths, drum machines, samplers, sequencers, effects, pedals and mixers. Many come in several versions or colours.

- **Find it:** search by name, brand or series, or filter by kind, brand and series.
- **My gear:** tap the star on what you own, and the list shows only that.
- **List or cards:** compact rows, or larger pictures.

All models are drawn in code. Many are detailed and based on product photos, others are still simpler; `MODELS.md` lists the ones to be redrawn.

## Device viewer

Look at anything in the list on its own before you place it. Click the cube icon in the list, or select something in your studio and press V.

- Turn it around and zoom in, or jump to the angle, front, top or back.
- Switch between versions and colours, and show or hide patch cables on semi-modular synths.
- Read the specs of a device: sound, polyphony, keys, sequencer, effects, connections, power, year and a rough price, where known.
- Place it in your studio in the version you picked.

## Showroom

Press O, or the display table in the buttons on the right, to walk into a bright hall full of gear. Your own studio stays as it is.

- **By series:** fourteen tables, such as Moog, Korg Volca, Electribe, the microKORG in every colour, and originals next to their remakes.
- **Timeline:** everything with a known year along one long aisle, from 1978 to now. The years are on the floor.
- **Look closer:** click a device to open it in the device viewer, and place it in your studio from there.
- **Move:** W A S D to walk, drag to look, scroll to step forward or back, or click the floor to go there. The menu at the top takes you to a table or a year. On a phone your left thumb walks and your right thumb looks.

## Stands and racks

- **Stands:** angled, 2-tier and 3-tier stands, a desk riser and a keyboard bridge.
- **Racks for one series:** Korg Volca, Behringer Mini, Behringer desktop and Eurorack format.
- **19-inch racks:** slim, desktop and floor-standing.

Select a device to see which stands it fits in, or a stand to see which gear still fits. A stand keeps to the width of its gear, and a rack shows how much room is left.

## Arranging your gear

- **Drag** to move. Things don't overlap: without room, an item goes back to where it was.
- **Swap** two devices by dropping one on the other.
- **Turn, duplicate or remove** with the bar at the bottom or the keyboard.
- **Several at once:** Shift + click, or Cmd/Ctrl + drag a box. Move, turn, copy or remove them together.

## Cables and power

Cables find their own way around the gear and follow when you move something.

- **Automatic:** power runs to a strip under the desk, audio to your mixer, and MIDI from your sequencer or laptop.
- **By hand:** draw your own MIDI and audio cables. Drag a cable to lay it somewhere else, or click it to recolour or remove it.
- **Power outlets:** place up to eight outlets on the walls or in the floor, where yours really are. You see how many metres of cable each one needs, and choose which desk uses which outlet.
- **Patch cables** on semi-modular synths, for show.

## Setup check

Under **Cables**, the app counts what your setup needs and compares it with what you have:

- **Power:** sockets per desk, with a warning when one power strip is plugged into another.
- **Mixer:** channels for everything that makes sound.
- **MIDI:** outputs of your sequencer or laptop, and whether you need a thru box.

Fill in your own numbers, such as the sockets on your power strip. It counts sockets, not watts.

## Lamps, speakers and extras

- **Lamps:** a desk lamp, globe lamp, LED tube and floor lamp, each with its own brightness and light colour. Every desk can have an LED strip behind it.
- **Speakers:** monitors in four sizes, placed as a left and right pair, and a subwoofer. Put them on the desk, on risers or on floor stands.
- **Extras:** a monitor screen, a laptop and headphones on a stand.

## Room and light

- **Moods:** eight ready-made looks that set the daylight, walls, floor, LED strip and softbox in one click. Your gear stays as it is.
- **Floors:** oak, grey and dark planks, herringbone in two shades, concrete, terrazzo, checkered tiles and terracotta, all with relief and a soft sheen. In High quality and in photo mode you see the room reflected in them.
- **Light from the room:** walls and floor give off light in their own colour, so a red wall makes the things next to it a little red. Leaves let the sun through.
- **Sharper when still:** once you stop moving, the picture gets smoother edges and softer shadows within a second or so, also while the lights run. Not in Fast quality.
- **Size:** a room that fits your desks, your own size from 2 to 12 metres, or an open space without walls. The ceiling is 2.1 to 5 metres high, or left out.
- **Walls:** each of the four walls in plaster, brick, concrete or wood slats, in any colour, with curtains, foam tiles, fabric panels or wood diffusers on them.
- **Light:** daylight from night to full sun, straight in or through a window, blinds or leaves (or through the window you hang on a wall), and softboxes on the ceiling with adjustable size, height, colour and softness. LEDs and screens shine on the gear around them, the desk and the wall, and light bounces off whatever stands next to it. Knobs, cables and stands throw shadows in the light of LEDs, screens, neon, string lights and LED strips, and those shadows move with the running lights.
- **Look:** four things that change the whole picture. They are saved with your setup and go along in share links.
  - **Wear:** from brand new to years on the road, with dust, fingerprints, scratches and worn edges.
  - **Air:** beams of sunlight, dust that floats in them, and a glow around lamps and neon.
  - **Background blur:** what you select stays sharp, or else the middle of the view.
  - **Film:** warm, cinema, faded, night, or black and white. Also in photos and videos.
- **Outer space:** the desk floats between a planet, drifting rocks and stars, under one of three skies, or next to a black hole.

## Furniture and decoration

Under **Furnish**, in the **Room & light** half.

- **Furniture:** a studio chair, sofa, armchair, sideboard, record cabinet, bookcase, side table, electric guitar, guitar amp and flight cases, in several colours and often in any size. New furniture goes against a wall, as close to the desk as it can. The chair slides under the desk until its back touches the edge.
- **Cabinets and shelves:** drag gear, plants and small things onto a sideboard, record cabinet, side table, flight case or a free shelf of the bookcase. They move along with it, and cables find their way down. Stands and racks don't fit on furniture.
- **Plants:** monstera, snake plant, rubber plant and palm for the floor; succulent, cactus and pothos for a desk or shelf. Choose the height and the pot. A pothos can hang over the front edge of a shelf.
- **Small things:** a mug, books, a notebook, cassettes and a record player. With a cabinet or bookcase selected, a click puts them there instead of on the desk.
- **On the wall:** framed posters in ten designs, a shelf, a clock with the real time, record covers, a guitar, string lights and a neon sign with your own text (`<3` becomes a heart). Drag them along all four walls. They line up with each other, with the desk and at a fitting height; hold Alt to place them freely. Plants, small things and gear can stand on the shelf; cables run down along the wall.
- **Window:** hills, a city, the sea or a garden, by day and by night, with or without blinds. The sun shines in through it: move the window and the light in the room moves along. With more windows in one wall, it shines through up to four of them. Small plants fit on the sill.
- **Carpets:** five kinds, to lay under the desk.

What hangs on a wall needs that wall: without it, or behind a curtain, you don't see it, and it is back when the wall is.

## Tempo and lights

One tempo, from 40 to 240 BPM, drives the whole studio: steps, LEDs and level meters run along with the beat. Start and stop it in the top bar or with the space bar.

## Looking around

- **Mouse:** drag an empty spot to turn, drag with the right button to move, scroll to zoom. Double-click a device for a close-up.
- **Touch:** one finger turns, two fingers move, zoom and twist.
- **Fixed views:** angle, front, top and seat at the top, and under the desk in the **Cables** tab.
- **Walk mode (G):** walk through your studio at eye height, or float around in outer space.
- **Hide the sidebar (H)** to see more of the studio.

The question mark on the right explains all of this in the app, and sets whether two fingers on a trackpad zoom or move.

## Photo mode

Press I or click the camera.

- **Pictures up to 4K** in 16:9, square, portrait or the shape of your screen. What your graphics card or phone can't handle is made smaller.
- **Three lenses:** wide, normal and close-up.
- **Background blur:** click what should be sharp.
- **Lighter or darker** with one slider.
- **Turntable video:** one turn around the desk in 12 seconds, in browsers that can record video.

## Saving and sharing

- **Automatic:** the app remembers your current setup in this browser.
- **Save icon:** keep several setups under their own names and open them later. They are in this browser only, so clearing its data removes them.
- **Share icon:** copy a link that holds the whole setup, or take a picture. The setup is in the part of the link after `#`, which browsers don't send to the server.

## Display settings

The gear icon in the top bar shows or hides cables, patch cables, LEDs and screens, name tags, walls and floor, and contact shadows. **Quality** sets how sharp the studio is drawn: Fast for a slower computer, High for a strong graphics card.

On a phone, this menu also holds the views, daylight and tempo.

## Keyboard shortcuts

| Key | What it does |
|---|---|
| Space | Start or stop the lights |
| Cmd/Ctrl + Z, with Shift | Undo, redo |
| Cmd/Ctrl + A | Select everything |
| Cmd/Ctrl + D | Duplicate what is selected |
| R, Shift + R, or [ and ] | Turn left or right |
| Arrows, with Shift for bigger steps | Move what is selected |
| Delete or Backspace | Remove what is selected |
| V | Look at the selected item on its own |
| B | Select several items |
| Arrows, Shift + arrows (nothing selected) | Move or turn the view |
| + and − | Zoom |
| F | Fit everything in view |
| G | Walk mode: W A S D to walk, Shift for faster, C to crouch |
| I | Photo mode |
| O | Showroom |
| H | Hide or show the sidebar |
| C, P, L, T, W, S | Show or hide cables, patch cables, LEDs, name tags, walls and floor, contact shadows |
| ? | Help |
| Esc | Close, cancel or deselect |

## Good to know

A hobby project, not connected to any of the brands shown. Product names belong to their owners.

Models are recognisable, not exact. Sizes marked ≈ or "About" in the app are estimates, and specs and prices come from the app's own catalogue. Measure and check before you buy or build anything.

## Development

Needs Node 20.19+ or 22.12+.

```bash
npm install
npm run dev      # development
npm run build    # static site in dist/
```

Every push to `main` builds the site and publishes it on GitHub Pages (`.github/workflows/pages.yml`).

- `TODO.md`: features planned for later.
- `MODELS.md`: checklist of the models that are still rough.
- `.claude/skills/studio-device/`: a skill for Claude Code that adds or redraws a device, from research to gear list. Ask for example "Add the Roland 303 synthesizer". Its helper also works on its own: `node .claude/skills/studio-device/scripts/device.mjs check` tests the whole gear list.

## Where things live

### App and data

- `src/main.js`: starts the app, and handles the keyboard shortcuts.
- `src/registry.js`: everything you can place, with its size, options and model. `RENAMED` keeps old setups working when an item gets another id.
- `src/ui/ui.js`, `src/ui/style.css`: the sidebar, top bar, device bar and help. `src/ui/thumbs.js` draws the small pictures in the lists.
- `src/example.js`: the example setup.
- `src/studio.js`: placing, dragging, collisions. `snug()` and `squeeze()` keep a stand as wide as its gear needs, `swap()` trades two devices, `fitting()` lists what still fits in a stand, and `space()` gives the room around the desks, against the wall or in the middle (`state.room.spot`).
- `src/store.js`: saving, undo, share links.
- `src/team.js`: several items selected at once (`studio.many`): the box, and moving, turning, copying and removing them as one arrangement.
- `src/data/catalog.json`: device catalogue. A new entry without its own model gets a generated one.
- `src/data/series.js`: the series a device belongs to, for the headings and filters of the gear list.
- `src/data/specs.js`: turns a catalogue entry into the specs in the device viewer.
- `src/data/check.js`, `src/ui/check.js`: the setup check. It counts from the same connections as the cables. What you have is stored with the setup: `sockets` per desk, `ch` per mixer, `outs` per sequencer or laptop.
- Display switches behind the gear in the top bar (`state.view`, `setView()` in `studio.js`): `cables` hides the cables without changing them, `patch` hides the patch cables on semi-modular synths, `lit` turns off everything that glows on gear, `tags` hides the name tags, `room` the walls and floor, and `contact` the contact shadows. A material joins in through `follow()` in `clock.js`.

### Scene

- `src/scene/stage.js`: renderer, room and daylight. `touch()` redraws after a change, `look()` when only the camera moved (shadows are kept). Heavy setups are drawn less sharply while the view moves.
- `src/scene/desk.js`: the desks: layouts, tops and legs. Wooden tops get their grain and relief from `boardMaps()` in `floors.js`, with a layer of varnish.
- `src/scene/textures.js`: wood and other surfaces, drawn in code.
- `src/scene/plan.js`: several desks in one room (at most six): the ready-made shapes, snapping, and no desk inside another. The first desk is `state.desk`, the others are in `state.desks`. The surface number of an item is `desk * 10 + level`, its position is measured on that desk; -1 is the floor, and -2 to -5 are the back, left, right and front wall.
- `src/scene/floors.js`: the floors. Each is a few rules in a shader (`at()`), drawn once into a colour and a relief picture that repeat without a seam. A new floor is one line in `FLOORS`, and a new way of laying it one `KIND`.
- `src/scene/gloss.js`: the reflection in the floor: the room drawn once more from below it. Blurs more the further away something is.
- `src/scene/bounce.js`: the daylight that comes back from walls, floor and ceiling, added to every material. `reply()` in `stage.js` says how much. Like the window light it only counts while the studio itself is drawn (`openBounce()`, `closeBounce()`).
- `src/scene/still.js`: the average of many pictures once the view stands still, without the lights of the gear. `stage.look()` starts it again; `stage.renew()` does so without losing the sharp picture, for small changes.
- `src/scene/navigate.js`: camera control for mouse, trackpad, touch, keys and the buttons on the right. You move and zoom from the point you grab, and turn around it. `hit()` tells it what is under the pointer; the limits follow the desk size (`setRoom()` in `studio.js`).
- `src/scene/walk.js`: walking through the studio at eye height, with collisions.
- `src/scene/highlight.js`: outline and name tag (yellow: one device, blue: stand or rack with its contents, red: no room).
- `src/scene/clock.js`: one tempo for the whole desk; running lights, beat blinks and level meters are patterns in a shader. In a panel description, give a light its pattern with `chase`, `beat`, `lfo`, `meter` or `steady` (from `kit.js`). `ScenePass` in `stage.js` keeps the drawn scene, so while the clock runs only the lights are redrawn.
- `src/scene/cables.js`: automatic and hand-drawn cables, and how they find their way around the gear. Points placed by dragging a cable are kept per cable in `cables.via`.
- `src/scene/patch.js`: patch cables on semi-modular synths, for show only. `src/models/patches.js` lists which sockets are connected, by socket label; a synth in that list gets its own "Patch cables" switch.
- `src/scene/outlets.js`: power outlets on the walls or in the floor (`state.room.outlets`; empty = one that places itself), and the shortest way for a lead around the desks. `desk.plug` is the outlet chosen for a desk, 0 = the nearest. Desks on the same outlet share it through the strip of the closest desk.
- `src/scene/room.js`: `space()` works out the room from `state.room` (`size`: fit, own, open or space; `w`, `d` and `h` in cm, 0 = as big as the desks need; `x` = desks left or right of the middle; `ceil`) and the desks in it. An open space fades into the backdrop (`fading()` in `stage.js`).
- `src/scene/walls.js`: the walls (`state.room.walls`), what hangs on them, and the moods. Colours are free: a texture only says how light or dark the wall is, where the mortar is and how the surface bends the light. A wall you look at from behind is left out.
- `src/scene/daylight.js`: what the sun shines through (`state.room.win`). A few lines in the shader of every material follow the sunlight back to a window that isn't drawn, so its pattern stays sharp in a room of any size. It only counts while the studio is drawn, not in the device viewer or the showroom. With a real window on a wall, `through()` follows it back to that one and `sunFor()` says where the sun has to be; `openings()` in `studio.js` tells the stage which windows there are.
- `src/scene/lines.js`: LED strips as one line of light instead of a row of bulbs. It uses the area lights of Three.js with a sum of its own. Shadows come from simple boxes around desks and gear (`blocks()` in `studio.js`, at most 20).
- `src/scene/mirror.js`: what the gear reflects: a small, simple copy of the room with its colours, window, softboxes and strips, drawn again when one of those changes.
- `src/scene/softbox.js`: the square softboxes on the ceiling (`state.room.box`). Each panel is one or two spotlights; the hard to soft slider spreads and blurs them. Seen from above the panels are left out, their light stays.
- `src/scene/contact.js`: contact shadows where things meet, and the light that bounces off what is next to it, both worked out from the finished picture (`state.view.contact`).
- `src/scene/spill.js`: the light of the gear itself. Lamps and screens are added up into at most 128 lights, which follow the clock, and are laid over the finished picture, so the room isn't drawn again for them. `gear` in `stage.js` sets how strong it is. For shadows, `clear()` walks through the finished picture from each spot to the lamp, so only what is on screen throws one. The same pass gives sunlight behind a see-through case its colour (at most four cases).
- `src/scene/air.js`: sunbeams, the haze around lamps and floating dust (`state.look.air`). The beams are followed through the shadows of the sun when the room is drawn; the haze is a sum per lamp, so it keeps up with the lights. There is no air in outer space.
- `src/scene/lens.js`: background blur while you look around, and the films (`state.look.blur`, `state.look.film`). A new film is one line in `FILMS`. Photo mode has a blur of its own.
- `src/scene/finish.js`: what things are made of: moulded plastic, rubber, gloss, brushed metal, painted steel, wood, and clear or smoked plastic you can see through. `FINISH` holds roughness, metal and texture per material; grain, scratches and wear are drawn in the shader. `WEAR` says how used everything is (`state.look.wear`). Clear plastic leads light to its edges, so its sides glow.
- `src/scene/cosmos.js`: outer space, drawn as a picture of its own behind the desk, so it can move without drawing the gear again.
- `src/scene/hole.js`: the black hole. For every pixel it follows the light backwards while gravity bends it, which gives the disc its shape.
- `src/scene/photo.js`, `src/ui/photo.js`: photo mode. A picture is the average of 40 to 160 drawings with the camera, sun and lens moved a little; the turntable video is recorded from the screen.
- `src/scene/showroom.js`, `src/ui/showroom.js`: the showroom. It works out where the tables stand, and builds models while you walk: what is close by is built, what is far away is thrown away again and stands there as a plain box. `src/data/showroom.js` says what is on which table.
- `src/scene/viewer.js`, `src/ui/viewer.js`: the device viewer. It has a renderer and a scene of its own and builds its own copy of the model, which is thrown away afterwards. The studio is not drawn while it is open (`stage.asleep`).

### Models

A device gets versions through `colors` + `make`; `opt` inside a version can change the housing or keys too.

- `src/models/kit.js`: the building blocks every device model uses: case, knobs, keys, displays and lights. They pick a finish from `finish.js` by themselves; `clear` in the options of a version gives it a see-through case with circuit boards inside, which fade the deeper they lie (`haze()`), and lets its LEDs light up the plastic (`plasticGlow()`).
- `src/models/props.js`: stands, racks made for one series (Volca, Behringer Mini, Behringer desktop, Eurorack format) with spacers, upright 19-inch racks, speakers, lamps, extras. Each stand says which gear it holds (`holds`, `take`); `standsFor()` and `putIn()` in `studio.js` use that for the choices in a device's panel. Gear with `mount: true` (the 2600) has its own rack plate.
- `src/models/rugs.js`: carpets. Patterns are drawn one pixel per knot and turned into wool in `wool()`. A carpet is an item on the floor that nothing collides with; the newest lies on top.
- `src/models/craft.js`: what furniture is made with: cushions, boards with the grain the right way, and `pack()`, which joins all parts of one material.
- `src/models/furniture.js`, `src/models/plants.js`, `src/models/things.js`: furniture for on the floor, plants and small things. Things can stand on what returns `surfaces`; `max` is the free height above a shelf. `alongWall()` in `studio.js` picks the place for new furniture.
- `src/models/furnish.js`: furniture and what hangs on the walls. A wall is a surface like a desk, tipped up: `x` runs along the wall and `z` is minus the height (`sides`, `hang()` and `neat()` in `studio.js`). `parts` says which part of a chair fits under a desk.
- `src/models/hangings.js`: shelf, clock, record covers, guitar and string lights. `level` = can't be turned, `at` = the height it goes to by itself. What shines is made with `shining()` in `craft.js`.
- `src/models/neon.js`: the neon sign. Every letter is a list of corners with a rounding, so a new sign is one line in `ABC`.
- `src/models/window.js`: the window and its views, each drawn once for the day and once for the night. The part you see depends on the direction you look in. `glass()` tells the sun how big the opening is.
- `src/models/devices.js`: brings all device models together, and holds the simpler ones with approximate sizes.
- `src/models/sq64.js`: Korg SQ-64.
- `src/models/airas.js`: Roland AIRA Compact S-1, J-6 and T-8, which share one case.
- `src/models/micros.js`: Behringer JT-4000M, JT-4000 and UB-1 Micro.
- `src/models/controllers.js`: Behringer Swing, MS-1 MKII and BCR32.
- `src/models/pedals.js`: Zoom MultiStomp and Behringer compact pedals; a housing of its own goes in `opt.solid`, the main panel in `opt.deck` and extra sloping faces in `opt.faces`, and `PEDAL_PORTS()` tells the cables where the sockets are.
- `src/models/replicas.js`: the Eurorack-format Behringers (Model D, K-2, Pro-800, Pro-1, Neutron, Toro, Wasp Deluxe), drawn from product photos; `plan()` lets you use photo coordinates directly.
- `src/models/desktops.js`: Behringer Crave, Edge, Grind and Spice, which share one flat case with wooden ends (`opt.block`).
- `src/models/arturia.js`: KeyStep, KeyStep 37, KeyStep Pro and BeatStep Pro.
- `src/models/minis.js`: the seven Behringer Minis, which share one housing (`opt.shell` in `kit.js`).
- `src/models/volcas.js`: the eleven Korg Volcas, which share one case with a sunken touch strip (`opt.tray`).
- `src/models/freaks.js`: Arturia MicroFreak and MiniFreak in three editions.
- `src/models/fm1.js`: M-VAVE FM-1 in seven colours.
- `src/models/korgs.js`: MS-20 mini, MS-20 FS, MS-10, SQ-1 and the Kaoss Pads.
- `src/models/circuits.js`: Novation Circuit Tracks and Rhythm.
- `src/models/nts.js`: Korg NTS-1, NTS-1 mkII and NTS-3.
- `src/models/monotrons.js`: Korg monotron, monotron DELAY and monotron DUO, which share one case, and the monotribe.
- `src/models/electribes.js`: eight Korg Electribes: the EA-1, ER-1, ES-1 and EM-1 share one case, as do the EMX-1 and ESX-1, and the electribe and electribe sampler. It also holds helpers for panels measured in a photo (`tools()`) and for sockets at the back (`sockets()`).
- `src/models/microkorgs.js`: Korg microKORG in seven versions (with the limited editions), microKORG S and microKORG2.
- `src/models/microkorgxl.js`: Korg microKORG XL (also red and beige) and XL+ (also Black & Black and Black & Red). They share one stepped case on a wider tray.
- `src/models/volcamix.js`: Korg volca mix. Unlike the other Volcas it is flat, and every socket sits on top.
- `src/models/vintage.js`: Roland JUNO-60 and JUPITER-8.
- `src/models/tb303.js`: Roland TB-303 Bass Line, and the case, knobs and buttons it shares with the TR-606.
- `src/models/tr606.js`: Roland TR-606 Drumatix.
- `src/models/sh101.js`: Roland SH-101 in grey, red and blue. Its sockets lie on a ledge at the back and point up.
- `src/models/juno106.js`: Roland JUNO-106, with its hollow side arms, the level part with the bender and a back in two halves.
- `src/models/tr808.js`: Roland TR-808 Rhythm Composer, with side pieces of its own and all 18 jacks on the back. The round lettering comes from `boutiques.js`.
- `src/models/tr909.js`: Roland TR-909 Rhythm Composer, with the hollow side pieces, the back that leans forward and all its sockets.
- `src/models/boutiques.js`: Roland TR-08, with the case, dock and back that the Roland Boutiques share. The published depth of 130 mm includes the volume knob at the back.
- `src/models/euros.js`: Behringer Proton, CAT and JT-2.
- `src/models/lmdrum.js`: Behringer LM Drum.
- `src/models/moogs.js`: Moog Mother-32, DFAM and Subharmonicon, which share the 60 HP case with wooden ends and a step at the back.
- `src/models/matriarch.js`: Moog Matriarch, in colour and as Matriarch Dark.
- `src/models/theremins.js`: Moog Etherwave Theremin and Theremini. The size on the desk includes the volume antenna on the left.
- `src/models/logues.js`: Korg monologue and minilogue series.
- `src/models/drums.js`: Behringer TD-3, TD-3-MO, RD-6, RD-8, RD-8 MKII and RD-9; `TEN()` holds the ten colours the TD-3 and RD-6 share, `tdCase()` is the case of the TD-3, TD-3-MO and RD-6, solid or see-through.
- `src/models/b2600.js`: Behringer 2600 in three versions.
- `src/models/polys.js`: Behringer Poly D, DeepMind 12 and DeepMind 12D.
- `src/models/mixers.js`: Alesis MultiMix 8 USB and the Behringer XENYX mixers. They share one stepped case; `MIX_PORTS` says where the cables go. The number of channels is `channels` in the catalogue.
- `src/models/digis.js`: Elektron Digitakt, Digitakt II, Digitone, Digitone II and Syntakt, which share one case.
- `src/models/grooves.js`: Roland TR-8S and SP-404MKII, and the rubber keys that the Elektrons and Teenage Engineerings use too.
- `src/models/teenage.js`: Teenage Engineering OP-1 field and PO-33 K.O!.
