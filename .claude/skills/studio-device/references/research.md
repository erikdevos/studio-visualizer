# Research: variants, sizes, sockets and photos

## Where to look

Best first, and stop at the first good one. Look for a second source only when a size can't be right.

| Needed | Good sources |
| --- | --- |
| Size, specs, sockets | maker's product or support page, owner's manual (specifications and "rear panel" pages), service manual for vintage gear |
| Straight photo from above | maker's product page, press pictures, Sweetwater, Thomann, Guitar Center (often still has discontinued gear, up to 2000 px), retailers' galleries |
| Back | manual drawing, retailer gallery, Reverb listings |
| Vintage gear | scans of the owner's manual and service notes on archive.org, Wikimedia Commons (straight front photos), soundgas.com (large photos from every side, the back included), then vintagesynth.com, Audiofanzine, Reverb |
| Limited editions | matrixsynth.com and synthtopia.com news posts from the release year |

Send several searches at once, for example size, back panel, and limited editions. One round is normally enough. Use extended search only for the second and last round.

- Manuals and retailers sometimes swap depth and height, or give the size of the box. Check against a photo: width ÷
  depth in millimetres should match the panel in a straight photo.
- On archive.org the text of a manual is at `archive.org/stream/<item>/<file>_djvu.txt` (specifications, what the lights
  do) and a page as a picture at `archive.org/download/<item>/page/n0_w1800.jpg`. Service notes often draw the back.
- Old gear often has the names of the rear sockets printed on top, along the rear edge. Their positions in the straight
  photo are the positions of the sockets.
- Some retailers ask for a bot check. Leave those pages and use another source.
- Look at photos in the browser. Downloading a file needs the user's OK, and it isn't necessary.

## Variants people forget

Search for the name together with: limited edition, anniversary, special edition, colour names (gold, white, black, red,
platinum), reverse keys, MK2 / mkII, S / XL / mini, module or desktop version, and reissue. Then sort what you find:

- **Only colours differ**: a version of the same device. Look at everything that changes: case, panel, print, title
  strips, knobs and caps, buttons, side pieces, wheels, white *and* black keys, and the logo. For the gold microKORG
  that was all of these, not just the panel.
- **Controls, sockets or size differ**: a device of its own.
- **Remake or clone**: another product. Mention it, don't add it unasked.

If you find one the user didn't name but which clearly belongs (Black & Black came out together with Black & Red), add
it and say so.

## Sizes

- The published depth of a case with a sloping panel can be the length of that panel, not the space it takes on the desk
  (Moog Mother-32 and DFAM: 133 mm published, 141 mm measured). Check it in a side photo.
- Official height usually includes feet and knobs. The model needs the case itself: front edge and rear edge. Read those
  from a side photo, with the known depth as the ruler. No side photo at hand? Judge them by eye from an angled one and call
  it an estimate; don't search on or calculate it.
- No official size: measure from a straight photo against something known, such as a 6.3 mm socket, a DIN socket (about
  15 mm), full-size keys (one octave is about 165 mm) or a relative with the same case. Leave `verified` out, so the app
  says "About".
- `verified: true` is for a published figure only.

## Measuring in a photo

Choose the largest straight-on photo. Open the picture itself in a browser tab, paste in the contents of
`scripts/photo-ruler.js` with the JavaScript tool, and then:

- `ruler(zoom, x, y)`: shows the photo enlarged from that point, with a grid numbered in photo pixels. Take a screenshot
  and read positions straight from the grid.
- Go over the panel in at most four parts, all in one `browser_batch`. Note the corners of the panel first, then rows of controls: rows nearly always
  share one y, so read it once.
- mm per pixel = real width ÷ width in pixels. Check it with the depth. If the two differ by more than about 2%, the
  photo is not straight; find another one or correct for it per axis.

Photos also tell where the light came from. Take colours from an evenly lit part, never from a highlight.

## Sockets

Write down the order of the sockets as seen from the **front** (left to right, in % of the width). Photos of the back are
mirrored compared with that: a socket on the left of a rear photo is on the right seen from the front. Manuals often
number the sockets, which settles the order when a photo is vague.
