// Moog Etherwave Theremin and Theremini. Both are played without touching them: the antennas are part of the model,
// and the footprint includes the volume loop that sticks out on the left.
import * as THREE from 'three';
import { cached, cham, extrudeProfile, lathe, rgb } from './kit.js';
import { plan } from './replicas.js';
import { hoop, sockets, tools, wide } from './electribes.js';

export const THEREMINS = {};
const ID = new THREE.Matrix4(), up = (x, y, z) => new THREE.Matrix4().set(1, 0, 0, x, 0, 0, 1, y, 0, -1, 0, z, 0, 0, 0, 1), CHROME = '#d9dcde';
/** round rod through points in mm */
const tube = (key, pts, r, closed = false) => cached(`tube-${key}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed, 'centripetal'), 90, r, 12, closed));
/** upright shape: outline in [x, z] seen from above, from y0 to y1 */
const slab = (pts, y0, y1, bevel = 0.8) => { const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); let g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(0, y0 + bevel, 0); if (g.index) g = g.toNonIndexed(); return { pos: g.attributes.position.array, nor: g.attributes.normal.array }; };
const upright = (r, h) => cached(`rod${r},${h}`, () => lathe([[0, 0], [r, 0], [r, h - r * 0.5], [r * 0.7, h - r * 0.12], [0, h]], 20));
/** sockets at the back, x in mm from the middle of the footprint seen from the front */
const back = (list, w, o) => sockets(list.map(([k, x, name]) => [k, 50 + (x / (w - 4)) * 100, name]), o);
const moog = (T, x, y, size, c) => T.t('moog', x, y, size, { c, w: 480, st: 'expanded' });
const capped = (p, [a, b], d, cap, { h = 14, turn = 0, c = '#19191b', line = '#f2f2ef' } = {}) => { p.shade(a, b, d * 0.62); p.solid.add(wide(d / 2, h), p.at(a, b, turn), rgb(c)); p.metal.add(wide(cap / 2, 0.7), p.at(a, b).multiply(p.lift(h)), rgb('#cfd2d4')); p.solid.add(cham((d - cap) / 2, 1.1, 0.4, 0.05), p.at(a, b, turn).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)).multiply(new THREE.Matrix4().makeTranslation((d + cap) / 4, 0, h - 0.1)), rgb(line)); };

// ---------------------------------------------------------------- Etherwave, 0.385 mm per px of a photo from the front
{
  const K = 0.385, W = 681, D = 167, F = D / 2, CX = 122, x = (q) => (q - 611.5) * K + CX, y = (q) => (272 - q) * 0.4, WOOD = '#dcb482', L = x(44), R = x(1179), Z0 = -F, Z1 = F - 8, ZP = Z1 - 8.5;
  THEREMINS['moog-etherwave-theremin'] = {
    size: [W, D, 84, 84], tall: 476, verified: true,
    opt: {
      body: '#151516', ppm: 7, deck: [y(88) - 0.4, ZP + F, y(216) + 0.4, ZP + F, x(935) - x(290), (x(290) + x(935)) / 2],
      faces: [{ deck: [84, 2, 84, D - 8, R - L - 3, CX], draw: (q) => { q.bg(WOOD); const g = q.g; for (let i = 0; i < 260; i++) { const v = q.rnd() * q.l, a = (q.rnd() - 0.5) * 5; g.strokeStyle = `rgba(${q.rnd() > 0.45 ? '150,98,48' : '255,232,196'},${0.05 + q.rnd() * 0.13})`; g.lineWidth = 0.2 + q.rnd() * 0.9; g.beginPath(); g.moveTo(0, v); g.bezierCurveTo(q.w * 0.3, v + a, q.w * 0.7, v - a, q.w, v + a * 0.4); g.stroke(); } } }],
      solid: ({ solid, metal }) => {
        const edge = (o) => [[L - o, Z1 + o], [x(265), Z1 + o], [x(290), ZP + o], [x(935), ZP + o], [x(965), Z1 + o], [R + o, Z1 + o], [R + o, Z0], [L - o, Z0]];
        solid.add(slab(edge(-0.6), y(217), y(87), 0.3), ID, rgb('#151516')); for (const [a, b] of [[y(88), 84], [y(244), y(216)]]) solid.add(slab([[L, Z1], [R, Z1], [R, Z0], [L, Z0]], a, b, 1.4), ID, rgb(WOOD));
        for (const [a, b] of [[155, 250], [942, 1065]]) solid.add(cham(x(b) - x(a), 120, y(244) + 0.5, 1.5), up((x(a) + x(b)) / 2, 0, -4), rgb('#101011'));
        const px = x(1014); metal.add(upright(8.5, 7), up(px, 83.8, -10), rgb('#b9bdc0')); metal.add(upright(4.8, 476 - 84), up(px, 84, -10), rgb(CHROME));
        const v = y(132), l = -W / 2 + 5; metal.add(tube('etherwave', [[L + 8, v, 32], [L - 20, v, 32], [L - 110, v, 34], [l + 50, v, 35], [l + 12, v, 22], [l, v, -10], [l + 12, v, -42], [l + 50, v, -55], [L - 110, v, -54], [L - 42, v, -50], [L - 24, v, -32], [L - 22, v, -12]], 4.8), ID, rgb(CHROME)); metal.add(cached('etherwave-end', () => new THREE.SphereGeometry(4.8, 16, 10)), new THREE.Matrix4().makeTranslation(L - 22, v, -12), rgb(CHROME)); metal.add(hoop(9, 4.5, 6), new THREE.Matrix4().set(0, 0, -1, L + 0.6, 0, 1, 0, v, 1, 0, 0, 32, 0, 0, 0, 1), rgb('#b9bdc0'));
      },
      rearWidth: W, rear: back([['dc', 262, 'POWER'], ['sw', 236, 'ON/OFF'], ['big', 40, 'MUTE SWITCH'], ['big', 8, 'AUDIO OUT']], W, { c: '#e9e7e0', v: 45, lv: 26, size: 3 }),
    },
    draw: (p) => {
      const P = plan(p, 290, 88, 645, 128, { bg: '#151516', ink: '#efeee9' }), T = tools(p, P, K, { ink: '#efeee9', st: 'normal', w: 560 }), { X, Y, at, t, box, light } = T;
      moog(T, 390, 117, 13, '#efeee9'); T.r('POWER', 313, 136, 2.3); T.r('MUTE', 313, 169, 2.3); light(321, 136, true, { c: '#ff3a2c', r: 1.4 }); light(321, 169, false, { c: '#ff3a2c', r: 1.4 }); p.cap(X(361), Y(169), 9.5, 9.5, '', { round: 1, c: '#2a2a2c', edge: '#050506', t: 3 }); t('MUTE', 361, 191, 2.3); p.j(X(418), Y(169), '', { r: 4.6, hex: 1 }); t('PHONES', 418, 191, 2.3);
      [['PHONES VOL', 501, -40], ['VOLUME RANGE', 596, 0], ['PITCH RANGE', 688, 8], ['WAVEFORM', 781, -50], ['BRIGHTNESS', 874, 30]].forEach(([s, a, r]) => { t(s, a, 109, 3); T.arcs(a, 154, 14.4, -140, 140, 0.35); capped(p, at(a, 154), 25, 15.5, { h: 15, turn: r }); });
      box(758, 191, 918, 206, { f: '#dcc9a6', r: 0.4 }); t('ETHERWAVE THEREMIN', 838, 199, 3.9, { w: 640, c: '#1b1a18' });
    },
  };
}

// ---------------------------------------------------------------- Theremini, 0.4957 mm per px from the front; the panel at 0.2255 mm per px
{
  const W = 578, D = 165, F = D / 2, CX = 36, x = (q) => (q - 603) * 0.4957, CY = 62.4, WHITE = '#f1f1ee', k = 0.2255, PX = x(678.5);
  // the slanted front: bottom [z, y] to top [z, y]
  const B = [81.5, 45], A = [52, 94.5], on = (t) => [A[1] + (B[1] - A[1]) * t, A[0] + (B[0] - A[0]) * t + F];
  THEREMINS['moog-theremini'] = {
    size: [W, D, 86, 86], tall: 381, verified: true,
    opt: {
      body: '#121213', ppm: 8, deck: [...on(0.035), ...on(0.965), 251, PX],
      faces: [{ deck: [109.35, F - 15, 109.35, F + 15, 46, PX], clear: 1, draw: (q) => { const g = q.g; g.save(); g.beginPath(); g.ellipse(23, 15, 20.5, 12.6, 0, 0, 7); g.fillStyle = '#1c1c1e'; g.fill(); g.clip(); g.fillStyle = '#8f9193'; for (let a = 1; a < 46; a += 1.9) for (let b = 1; b < 30; b += 1.9) { g.beginPath(); g.arc(a + (Math.round(b / 1.9) % 2) * 0.95, b, 0.42, 0, 7); g.fill(); } g.restore(); q.txt('moog', 50, 51, 9.5, { c: '#f1f1ee', w: 520, st: 'expanded' }); } }],
      solid: ({ solid, metal }) => {
        solid.add(cached('theremini', () => { const g = new THREE.SphereGeometry(1, 72, 40); g.scale(253, 46.4, 61); return g; }), new THREE.Matrix4().makeTranslation(CX, CY, 0), rgb(WHITE));
        solid.add(extrudeProfile([[B[0], 37], [B[0], B[1]], A, [30, 96], [10, 90], [10, 37]], 264, PX - 132, 3), ID, rgb(WHITE)); solid.add(extrudeProfile([[-10, 34], [-10, 88], [-70, 87], [-F, 80], [-F, 34]], 264, PX - 132, 3), ID, rgb(WHITE));
        solid.add(cached('theremini-grille', () => { const g = new THREE.CylinderGeometry(1, 1, 3, 48); g.scale(21.5, 1, 13.6); return g; }), new THREE.Matrix4().makeTranslation(PX, 107.6, 0), rgb('#2a2a2c'));
        for (const q of [400, 960]) { solid.add(cham(64, 104, 24, 4), up(x(q), 3, 0), rgb(WHITE)); solid.add(cham(58, 98, 4, 1), up(x(q), 0, 0), rgb('#232325')); }
        const a = x(1133.5); solid.add(cached('theremini-cone', () => lathe([[0, 0], [13, 0], [11, 5], [6, 16], [5.4, 19], [0, 19]], 28)), up(a, 72, 0), rgb(WHITE)); metal.add(upright(4.5, 381 - 88), up(a, 88, 0), rgb('#a9adb0'));
        const l = -W / 2 + 4.5; solid.add(tube('theremini', [[-140, CY, 36], [-185, CY, 42], [-235, CY, 46], [l + 18, CY, 36], [l, CY, 4], [l + 14, CY, -32], [-240, CY, -46], [-185, CY, -42], [-140, CY, -36]], 4.5), ID, rgb('#c9cccd'));
      },
      rearWidth: W, rear: (q) => {
        const ux = (px) => q.X(50 - (PX / (W - 4)) * 100) + (px - 582) * 0.2381, U = (px) => (ux(px) / q.w) * 100, c = '#efefec'; q.box(U(57), 8, U(1107), 57, { f: '#121213', r: 4 });
        const lab = (s, px, size = 2.6) => q.txt(s, U(px), 18, size, { c, w: 560 }); q.ring(U(103), 36, 3.4, '#c3c7c9', 1.6).dot(U(103), 36, 1.6, '#55585a'); lab('GND', 103); q.dot(U(203), 36, 5, '#050506').ring(U(203), 36, 4.2, '#55585a', 0.7).dot(U(203), 36, 1, '#c3c7c9'); lab('+12V DC', 203); q.dot(U(300), 36, 5.6, '#2c2d2f').ring(U(300), 36, 5.6, '#606366', 0.5); lab('POWER', 300); q.box(U(427) - 0.5, 33, U(427) + 0.5, 39, { f: '#000', s: '#77797b', lw: 0.4 }); q.box(U(527) - 1, 30, U(527) + 1, 42, { f: '#050506', s: '#c3c7c9', lw: 0.8, r: 0.5 }); lab('USB', 527); q.txt('moog', U(497), 50, 9, { c, w: 480, st: 'expanded' });
        for (const [s, px] of [['CV OUT', 720], ['LEFT', 919], ['RIGHT', 1056]]) { q.dot(U(px), 36, 6, '#0b0b0c').ring(U(px), 36, 4.7, '#c3c7c9', 1.4).dot(U(px), 36, 3.4, '#050506'); lab(s, px); }
      },
    },
    draw: (p) => {
      const P = plan(p, 53, 297, 1113, 243, { bg: '#121213', ink: '#f1f1ee' }), T = tools(p, P, k, { ink: '#f1f1ee', st: 'normal', w: 540 }), { X, Y, at, t, box } = T, z = 3;
      [['VOLUME', 178, 30], ['PITCH|CORRECTION', 314, 60], ['AMOUNT', 930, -40], ['PRESETS', 1062, 0]].forEach(([s, a, r]) => { T.arcs(a, 400, 11.2, -140, 140, 0.35); capped(p, at(a, 400), 18.5, 11, { h: 13, turn: r }); t(s, a, 474, z); });
      for (const [s, a, b] of [['SCALE', 460, 358], ['ROOT', 460, 446], ['SETUP', 755, 400], ['EFFECT', 857, 448]]) { p.cap(X(a), Y(b), 11, 7, '', { c: '#d9dadb', edge: '#050506', t: 2.6, round: 0 }); t(s, a, b - 27, z); }
      t('THEREMINI', 609, 322, 5, { w: 560, st: 'expanded' }); box(520, 340, 696, 460, { f: '#050506', r: 1 }); p.scr(X(528), Y(348), X(688), Y(452), { t: ['30 BURNINGCHROME', 'SCALE: Maj Penta', 'ROOT: E', 'FX: Short Delay'], c: '#eaf2ff', bg: '#1f55d8', size: 3.1, a: 'left' }); moog(T, 607, 498, 11, '#f1f1ee');
      p.j(X(100), Y(484), '', { r: 3.2 }); t('PHONES', 100, 515, 2.2);
    },
  };
}
