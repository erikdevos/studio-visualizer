// Detailed models of the gear in the owner's collection.
// Sizes: [width, depth, front height, rear height] in mm, from manufacturer / retailer spec sheets.
import { R, meter } from './kit.js';

export const OWNED = {};
const def = (id, size, opt, draw) => { OWNED[id] = { size, opt, draw, verified: true }; };

