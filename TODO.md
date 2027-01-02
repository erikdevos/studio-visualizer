# Planned for later

Features that are decided on but not built yet. Models that still need work are in `MODELS.md`.

## Setup check, possible extras

The check itself is built (`src/data/check.js`).

- Power use in watts per outlet. The gear list has no wattages yet.
- Separate outputs of drum machines, and effect sends of the mixer.
- A shopping list: cables by type and length, thru box, power strips.

## Rendering, possible extras

Shadows from every lamp, wear, air, background blur and films are built (`src/scene/spill.js`, `finish.js`, `air.js`, `lens.js`).

- Shadows from things outside the picture. Small lamps now only see what is on screen.
- The new wood grain on furniture and in the showroom. Only the desks and floors have it.
- Performance settings, to switch off the heavy parts one by one. Speed hasn't been measured since these were added.

Ideas, not decided yet:

- Real light in photo mode (path tracing).
- A day that passes: the sun moves, dusk falls, lamps come on, rain on the window.
- Gear that reacts: step lights, screens, meters and speaker cones follow a pattern you program.
- Camera films: a smooth move along a few camera positions, with focus that shifts.

## Photo mode, possible extras

Photo mode itself is built (`src/scene/photo.js`).

- Pictures larger than the graphics card can draw at once, in tiles.
- Background blur in the turntable video.
- A video that is drawn frame by frame, so it is also smooth on a slow computer. It is now recorded live.
