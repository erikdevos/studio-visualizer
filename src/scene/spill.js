// Light from the gear itself. Every LED, lit button and screen shines on whatever is around it: the knob next to it, the
// synth behind it, the desk and the wall, in its own colour and in time with the clock. Hundreds of lamps are added up into
// a few dozen, placed where they are brightest at that moment, so a running light really moves over its surroundings.
// It is worked out on the finished picture from its depth, at half size or less: the room itself is not drawn again for it.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { LIT, TIME, level } from './clock.js';
import { THROUGH, sunlit } from './daylight.js';

/** most lamps at once, size of the patches they are added up in (mm), and how far they reach in metres */
const MOST = 128, PATCH = 48, REACH = 1.5, CASES = 4; // and for how many see-through cases the sun gets their colour

// How light or dark a surface is can't be told from a picture of a dark room, so every solid surface leaves that behind in
// the alpha of the picture: 1 = solid, and what is above that is a quarter of its lightness.
const C = THREE.ShaderChunk, was = 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );';
if (!C.opaque_fragment.includes(was)) console.warn('The light of the gear needs another look: this version of three.js writes its pictures in another way.');
C.opaque_fragment = C.opaque_fragment.replace(was, `${was}
#if defined( STANDARD ) && defined( OPAQUE )
gl_FragColor.a = 1. + .25 * dot( diffuseColor.rgb, vec3( .2126, .7152, .0722 ) );
#endif`);

/** lamps of one device; own = not gear but a light of its own, so it stays on when the lights of the gear are off. add: middle [x, y, z], direction (all zero = all around), colour, power in square metres of light, and what it does on the clock */
export class Shine {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.beat = []; this.cell = []; this.cells = new Map(); }
  get n() { return this.beat.length / 5; }
  add(p, n, c, power, m = {}) {
    const key = p.map((v) => Math.round(v / PATCH)).join(); if (!this.cells.has(key)) this.cells.set(key, this.cells.size); this.cell.push(this.cells.get(key));
    this.pos.push(...p); this.nor.push(...n); this.col.push(c[0] * power, c[1] * power, c[2] * power); this.beat.push(m.k || 0, m.a || 0, m.b || 1, m.rest ?? 0, m.c || 0);
  }
}

const vertexShader = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const VIEW = `uniform highp sampler2D depth; uniform mat4 back; uniform vec2 px; varying vec2 v;
vec3 at(vec2 p) { p = (floor(p / px) + .5) * px; vec4 q = back * vec4(vec3(p, texture2D(depth, p).r) * 2. - 1., 1.); return q.xyz / q.w; }`;
// Is there something between a spot and a lamp? Followed step by step through the depth of the picture, close to the spot in
// small steps and further on in large ones. What stands in the way is taken to be about as thick as it is far from the spot.
const CLEAR = `uniform mat4 proj; uniform sampler2D room; // the picture itself: what glows, such as a neon tube, has no surface colour in its alpha and throws no shadow
float clear(vec3 p, vec3 to, float j) {
  vec3 d = to - p; float len = length(d), end = 1. - min(.5, .014 / len), shut = 0., slack = .0007 + .0014 * -p.z; vec4 a = proj * vec4(p, 1.), b = proj * vec4(to, 1.);
  for (int i = 0; i < STEPS; i++) {
    float t = (float(i) + j) / float(STEPS); t *= (.3 + .7 * t) * end; vec4 c = mix(a, b, t); if (c.w < .02) break; vec2 q = c.xy / c.w * .5 + .5; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) break;
    float over = c.w - 1. / (back[2][3] * (texture2D(depth, q).r * 2. - 1.) + back[3][3]), thick = .03 + .5 * t * len;
    float s = smoothstep(slack, slack * 2.2, over) * (1. - smoothstep(thick * .6, thick, over)); if (s > shut && texture2D(room, q).a > 1.0004) shut = s; if (shut > .98) break;
  }
  return 1. - shut;
}`;
const quad = (fragmentShader, uniforms) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending }));
const vecs = (n, T) => Array.from({ length: n }, () => new T());

export class Spill {
  constructor() {
    const t = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.half = t(); this.out = t(); this.px = new THREE.Vector2(); this.small = new THREE.Vector2(); this.list = []; this.cases = []; this.on = false; this.tone = new THREE.Color('#fff'); // the colour of the walls
    const view = () => ({ depth: { value: null }, back: { value: new THREE.Matrix4() }, px: { value: this.px } });
    this.find = quad(`${VIEW} ${CLEAR} ${THROUGH} uniform int n, cases; uniform mat4 into[${CASES}]; uniform vec3 tint[${CASES}], sunAt, sunColor;
      uniform vec4 lamp[${MOST}]; uniform vec3 aim[${MOST}], col[${MOST}], air;
      void main() { // rgb: light that falls on the surface, a: how much of it shines back at you
        gl_FragColor = vec4(0.); if (texture2D(depth, v).r >= 1.) return;
        vec2 m = v + px * .1, q = px * 4.; vec3 p = at(m), l = p - at(m - vec2(q.x, 0.)), r = at(m + vec2(q.x, 0.)) - p, d = p - at(m - vec2(0., q.y)), u = at(m + vec2(0., q.y)) - p;
        // which way it faces: looked at a few pixels wide and from both sides, or you would see the flat sides of every cable. The side that runs over an edge hardly counts.
        vec4 k4 = vec4(l.z, r.z, d.z, u.z); k4 = 1. / (k4 * k4 + 1e-7 * p.z * p.z + 1e-9);
        vec3 N = normalize(cross(l * k4.x + r * k4.y, d * k4.z + u * k4.w)), V = normalize(-p), sum = air, from = p + N * (.0008 + .001 * -p.z); float shine = 0., j = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); int rays = 0;
        for (int i = 0; i < ${MOST}; i++) { if (i >= n) break;
          vec3 L = lamp[i].xyz - p; float dd = dot(L, L); if (dd > ${(REACH * REACH).toFixed(2)}) continue; L /= sqrt(dd + 1e-8);
          float side = (dot(N, L) + .22) / 1.22; if (side <= 0.) continue; /* a little around the corner: a lamp is a group of lamps */ float open = dot(-L, aim[i]); if (open <= -.3) continue;
          float fade = 1. - dd / ${(REACH * REACH).toFixed(2)}, e = (.36 + .64 * max(0., open)) * smoothstep(-.3, .12, open) * fade * fade / (dd + lamp[i].w), much = dot(col[i], vec3(.3, .5, .2)) * e * side;
          if (rays < RAYS && much > .035 * dot(sum, vec3(.3, .5, .2))) { rays++; e *= clear(from, lamp[i].xyz - aim[i] * .006, j); } // the weakest lamps do without: nobody sees their shadows
          sum += col[i] * e * side; if (dot(N, L) <= 0.) continue;
          vec3 H = normalize(L + V); float nh = dot(N, H), k = nh * nh * -.93 + 1.; shine += dot(col[i], vec3(.3, .5, .2)) * e * side * .07 / (k * k) * (.04 + .96 * pow(1. - max(0., dot(L, H)), 5.)) * .55;
        }
        // sunlight that has come through coloured plastic: follow it back to the sun and see whether it passes a case
        float high = dot(N, sunAt); if (cases > 0 && high > 0.) for (int i = 0; i < ${CASES}; i++) { if (i >= cases) break;
          vec3 o = (into[i] * vec4(p, 1.)).xyz, w = (into[i] * vec4(sunAt, 0.)).xyz + 1e-6; if (max(abs(o.x), abs(o.z)) < .52 && o.y < .53) continue; /* in or under the case itself */
          vec3 a = (-.5 - o) / w, b = (.5 - o) / w, lo = min(a, b), hi = max(a, b); float len = min(min(hi.x, hi.y), hi.z) - max(0., max(max(lo.x, lo.y), lo.z)); if (len > 0.) sum += sunColor * tint[i] * high * smoothstep(0., .035, len) * sunThrough(p);
        }
        gl_FragColor = vec4(sum, shine); }`, { ...view(), ...sunlit, cases: { value: 0 }, into: { value: vecs(CASES, THREE.Matrix4) }, tint: { value: vecs(CASES, THREE.Vector3) }, sunAt: { value: new THREE.Vector3() }, sunColor: { value: new THREE.Vector3() }, n: { value: 0 }, lamp: { value: vecs(MOST, THREE.Vector4) }, aim: { value: vecs(MOST, THREE.Vector3) }, col: { value: vecs(MOST, THREE.Vector3) }, air: { value: new THREE.Vector3() }, proj: { value: new THREE.Matrix4() }, room: { value: null } }); this.find.material.defines = { STEPS: 14, RAYS: 28 };
    // back to full size, without light running over the edges of things
    this.grow = quad(`${VIEW} uniform sampler2D t; uniform vec2 small;
      void main() { float z = -at(v).z, n = 1e-5; vec4 s = vec4(0.); vec2 g = v / small - .5, f = fract(g); g = floor(g);
        for (int i = 0; i < 16; i++) { vec2 o = vec2(i & 3, i >> 2) - 1., a = (g + o + .5) * small, k = o - f; float w = exp(-dot(k, k) * .8) * max(.0005, 1. - abs(-at(a + px * .1).z - z) / (.01 * z + .002)); /* wide enough to smooth the grain of the shadows */ s += texture2D(t, a) * w; n += w; }
        gl_FragColor = s / n; }`, { ...view(), t: { value: null }, small: { value: this.small } });
  }
  setSize(w, h) { const k = Math.max(1.5, Math.sqrt((w * h) / 720000)), a = Math.max(1, Math.round(w / k)), b = Math.max(1, Math.round(h / k)); /* soft light needs no more pixels than this, however sharp the screen is */ this.half.setSize(a, b); this.out.setSize(w, h); this.px.set(1 / w, 1 / h); this.small.set(1 / a, 1 / b); }
  dispose() { this.half.dispose(); this.out.dispose(); this.find.material.dispose(); this.grow.material.dispose(); }
  /** which lamps there are, and where; only needed when something else than the lights changed */
  gather(scene) {
    this.list = []; this.cases = []; scene.traverseVisible((o) => { const s = o.geometry?.shine; if (s?.n) this.list.push([s, o.matrixWorld]); if (o.isHull && this.cases.length < CASES) this.cases.push(o); });
  }
  /** the sun as it shines through see-through cases; g: how much stronger the rest of this light is drawn. About four times as strong as in reality, as wood hardly reflects blue and you would not see it. */
  sunny(sun, camera, g) {
    const u = this.find.material.uniforms, V = camera.matrixWorldInverse, M = new THREE.Matrix4(), B = new THREE.Matrix4(), c = new THREE.Vector3(), q = new THREE.Vector3(); u.cases.value = sun.intensity > 0.02 ? this.cases.length : 0; if (!u.cases.value) return false;
    this.cases.forEach((o, i) => {
      const a = o.geometry, b = a.boundingBox || (a.computeBoundingBox(), a.boundingBox), k = a.attributes.color.array; b.getCenter(c); b.getSize(q); u.into.value[i].copy(M.multiplyMatrices(V, o.matrixWorld).multiply(B.makeScale(q.x, q.y, q.z).setPosition(c))).invert(); u.tint.value[i].set(k[0], k[1], k[2]).divideScalar(Math.max(k[0], k[1], k[2], 0.05));
    });
    u.sunAt.value.copy(sun.position).sub(sun.target.position).transformDirection(V); u.sunColor.value.set(sun.color.r, sun.color.g, sun.color.b).multiplyScalar((sun.intensity * 2.4) / Math.PI / g); return true;
  }
  /** add the lamps up as they are at this moment */
  sum(camera) {
    const t = TIME.uT.value, run = TIME.uPlay.value, all = [], P = new THREE.Vector3(), N = new THREE.Vector3();
    for (const [s, M] of this.list) {
      const L = s.own ? 1 : LIT.value; if (!L) continue;
      const sums = new Float64Array(s.cells.size * 10); // colour, weight, place, direction
      for (let i = 0, n = s.n; i < n; i++) {
        const b = s.beat, q = i * 5, v = b[q + 3] + (level(b[q], b[q + 1], b[q + 2], b[q + 3], b[q + 4], t) - b[q + 3]) * run; if (v < 0.01) continue;
        const o = s.cell[i] * 10, j = i * 3, r = s.col[j] * v * L, g = s.col[j + 1] * v * L, l = s.col[j + 2] * v * L, w = r + g + l; sums[o] += r; sums[o + 1] += g; sums[o + 2] += l; sums[o + 3] += w; for (let a = 0; a < 3; a++) { sums[o + 4 + a] += s.pos[j + a] * w; sums[o + 7 + a] += s.nor[j + a] * w; }
      }
      for (let o = 0; o < sums.length; o += 10) { const w = sums[o + 3]; if (w < 1e-7) continue; P.set(sums[o + 4] / w, sums[o + 5] / w, sums[o + 6] / w).applyMatrix4(M); N.set(sums[o + 7], sums[o + 8], sums[o + 9]).transformDirection(M); all.push([w, P.addScaledVector(N, 0.011).clone(), N.clone(), sums[o], sums[o + 1], sums[o + 2]]); }
    }
    all.sort((a, b) => b[0] - a[0]); const u = this.find.material.uniforms, air = u.air.value.set(0, 0, 0), V = camera.matrixWorldInverse; u.n.value = Math.min(MOST, all.length);
    all.forEach(([, p, n, r, g, b], i) => { air.x += r; air.y += g; air.z += b; if (i >= MOST) return; p.applyMatrix4(V); u.lamp.value[i].set(p.x, p.y, p.z, 0.002); u.aim.value[i].copy(n.transformDirection(V)); u.col.value[i].set(r, g, b); });
    air.multiplyScalar(0.11); air.x *= this.tone.r; air.y *= this.tone.g; air.z *= this.tone.b; return (this.on = all.length > 0); // what comes back from the walls and the ceiling
  }
  /** room: the picture without these lights */
  render(r, depth, camera, room) {
    for (const q of [this.find, this.grow]) { q.material.uniforms.depth.value = depth; q.material.uniforms.back.value.copy(camera.projectionMatrixInverse); } this.find.material.uniforms.proj.value.copy(camera.projectionMatrix); this.find.material.uniforms.room.value = room;
    r.setRenderTarget(this.half); this.find.render(r); this.grow.material.uniforms.t.value = this.half.texture; r.setRenderTarget(this.out); this.grow.render(r);
  }
}
