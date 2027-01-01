# Planned for later

Features that are decided on but not built yet. Models that still need work are in `MODELS.md`.

## Setup check

Count what a setup needs and warn when something runs short.

- **Power:** sockets needed per desk and per outlet.
- **Mixer:** channels needed for everything that makes sound, against the channels the mixer has.
- **MIDI:** connections needed, against the outputs of the sequencer.

## Photo mode, possible extras

Photo mode itself is built (`src/scene/photo.js`).

- Pictures larger than the graphics card can draw at once, in tiles.
- Background blur in the turntable video.
- A video that is drawn frame by frame, so it is also smooth on a slow computer. It is now recorded live.
