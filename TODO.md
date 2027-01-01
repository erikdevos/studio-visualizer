# Planned for later

Features that are decided on but not built yet. Models that still need work are in `MODELS.md`.

## Photo mode

Make pictures of a setup that are good enough to share or print. Now "Save picture" saves exactly what is on the screen, at the size of the window.

### What it should do

- **Own mode**, like walk mode: a button and a key, panels out of the way, Esc brings the earlier view back. Outlines, name tags and outlet numbers are never in the picture.
- **Size:** the window, 4K (3840 × 2160), square (2160 × 2160) and portrait (2160 × 2700), with a frame that shows what will be in the picture.
- **Lens:** wide (24 mm), normal (50 mm) and close-up (85 mm). The camera moves along, so the subject stays the same size.
- **Background blur:** click what should be sharp, and a slider for how strong the blur is.
- **Finish:** exposure, and smoother shadows and reflections than while you are planning.
- **Turntable:** one slow turn around the desk as a short video. Nice to have, after the pictures work.

### Separate from photo mode, same theme

- **Quality setting** under Display: Fast, Normal or High, for shadow detail, contact shadows and sharpness while moving. Saved per device, not in the setup or the share link.

### How it could be built

- `picture()` in `src/main.js` saves the canvas now. Draw into a separate render target of the chosen size, in tiles when the graphics card can't do it in one go (`renderer.capabilities.maxTextureSize`), and check that bloom and contact shadows don't show seams between tiles.
- Smoother edges and shadows: average some 16 to 64 pictures, each with the camera and the sun shifted a little. The same loop can do the background blur, by moving the camera over the lens opening while it keeps aiming at the sharp point. That needs no extra effect pass.
- `camera.setViewOffset` is already used in `applyInset()` in `src/scene/stage.js` to keep the desk beside the panel; switch that off while taking a picture.
- Running lights: hold the clock still while the pictures are averaged, or the steps smear.
- Video: `canvas.captureStream()` with `MediaRecorder`; file types differ per browser.

### Done when

- A 4K picture of a heavy setup (about 50 items, several desks) is saved without errors, with progress shown while it works.
- The picture matches the preview: same framing, colours and lights.
- It also works in an open space, with the walls and floor hidden, and on a phone (at a smaller size when needed).
