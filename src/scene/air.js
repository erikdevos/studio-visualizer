// The air in the room. Where the sun comes through a window you see its beams, cut into stripes by the blinds and by whatever
// stands in the way; neon, lamps and LEDs get a haze around them; and dust floats through the light. The beams are followed
// step by step through the shadows of the sun, when the room itself is drawn. The haze is a plain sum per lamp, so it can
// keep up with the lights of the gear.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { LAMP_LAYER } from './clock.js';
import { THROUGH, sunlit } from './daylight.js';

const vertexShader = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const VIEW = `uniform highp sampler2D depth; uniform mat4 back; uniform vec2 px; varying vec2 v;
vec3 at(vec2 p) { p = (floor(p / px) + .5) * px; vec4 q = back * vec4(vec3(p, texture2D(depth, p).r) * 2. - 1., 1.); return q.xyz / q.w; }`;
const SHADE = 'uniform highp sampler2DShadow shadows; uniform mat4 sunMap; float sunny(vec3 p) { float s = sunThrough(p); if (s <= 0.) return 0.; vec4 q = sunMap * vec4(p, 1.); vec3 c = q.xyz / q.w; if (c.x <= 0. || c.y <= 0. || c.x >= 1. || c.y >= 1. || c.z >= 1.) return s; return s * texture(shadows, vec3(c.xy, c.z - .0008)); }';
const quad = (fragmentShader, uniforms) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending }));
const target = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const SPOTS = 4, LAMPS = 128;
/** what the beams and the dust need to know about the sun */
const sunFacts = () => ({ ...sunlit, shadows: { value: null }, sunMap: { value: new THREE.Matrix4() }, sunColor: { value: new THREE.Vector3() } });
const aim = (u, sun, camera) => { u.shadows.value = sun.shadow.map?.depthTexture || null; u.sunMap.value.multiplyMatrices(sun.shadow.matrix, camera.matrixWorld); u.sunColor.value.set(sun.color.r, sun.color.g, sun.color.b).multiplyScalar(sun.intensity); return !!u.shadows.value; };

export class Air {
  constructor() {
    this.px = new THREE.Vector2(); this.small = new THREE.Vector2(); this.raw = target(); this.beam = target(); this.thin = target(); this.haze = target(); this.lit = this.hazy = false;
    const view = () => ({ depth: { value: null }, back: { value: new THREE.Matrix4() }, px: { value: this.px } });
    this.march = quad(`${VIEW} ${THROUGH} ${SHADE} uniform vec3 sunColor, sunAt; uniform float much, spin;
      void main() {
        vec3 end = at(v), d = normalize(end); float len = min(length(end), 9.), j = fract(spin + 52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), sum = 0.;
        for (int i = 0; i < 36; i++) { vec3 p = d * len * (float(i) + j) / 36.; if ((sunFrame * vec4(p, 1.)).z < 0.) continue; /* still outside */ sum += sunny(p); }
        float c = dot(d, sunAt), g = .6, phase = .35 + (1. - g * g) / pow(1. + g * g - 2. * g * c, 1.5) * .5; // brightest when you look towards the sun
        gl_FragColor = vec4(sunColor * sum * len / 36. * phase * much * .042, 1.); }`, { ...view(), ...sunFacts(), sunAt: { value: new THREE.Vector3() }, much: { value: 0 }, spin: { value: 0 } });
    this.fog = quad(`${VIEW} uniform int n, spots; uniform vec4 lamp[${LAMPS}]; uniform vec3 col[${LAMPS}]; uniform vec4 from[${SPOTS}], to[${SPOTS}]; uniform vec3 tint[${SPOTS}]; uniform float much, gear;
      void main() {
        vec3 end = at(v), d = normalize(end), sum = vec3(0.); float len = min(length(end), 9.), j = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        for (int i = 0; i < ${LAMPS}; i++) { if (i >= n) break; float b = dot(lamp[i].xyz, d), h = sqrt(max(0., dot(lamp[i].xyz, lamp[i].xyz) - b * b) + .0009); sum += col[i] * gear * (atan((len - b) / h) + atan(b / h)) / h * .0042; }
        for (int i = 0; i < ${SPOTS}; i++) { if (i >= spots) break; float s = 0.; // the cone of light under a desk lamp, or all around a bulb
          for (int k = 0; k < 20; k++) { float t = len * (float(k) + j) / 20.; vec3 l = d * t - from[i].xyz; float r = length(l); s += smoothstep(to[i].w, mix(to[i].w, 1., .45), dot(l / r, to[i].xyz)) / (r * r + .004) * max(0., 1. - r / from[i].w); } sum += tint[i] * s * len / 20. * .0065; }
        gl_FragColor = vec4(sum * much, 1.); }`, { ...view(), n: { value: 0 }, spots: { value: 0 }, lamp: { value: null }, col: { value: null }, from: { value: Array.from({ length: SPOTS }, () => new THREE.Vector4()) }, to: { value: Array.from({ length: SPOTS }, () => new THREE.Vector4()) }, tint: { value: Array.from({ length: SPOTS }, () => new THREE.Vector3()) }, much: { value: 0 }, gear: { value: 1 } });
    // back to full size: smooth, but not over the edge of what stands in front
    this.grow = quad(`${VIEW} uniform sampler2D t; uniform vec2 small;
      void main() { float z = -at(v).z, n = 1e-5; vec4 s = vec4(0.); vec2 g = v / small - .5, f = fract(g); g = floor(g);
        for (int i = 0; i < 36; i++) { vec2 o = vec2(i % 6, i / 6) - 2., a = (g + o + .5) * small, k = o - f; float w = exp(-dot(k, k) * .3) * max(.002, 1. - abs(-at(a + px * .1).z - z) / (.06 * z + .01)); s += texture2D(t, a) * w; n += w; }
        gl_FragColor = s / n; }`, { ...view(), t: { value: null }, small: { value: this.small } });
  }
  setSize(w, h) { const k = Math.max(2, Math.sqrt((w * h) / 320000)), a = Math.max(1, Math.round(w / k)), b = Math.max(1, Math.round(h / k)); this.raw.setSize(a, b); this.thin.setSize(a, b); this.beam.setSize(w, h); this.haze.setSize(w, h); this.px.set(1 / w, 1 / h); this.small.set(1 / a, 1 / b); }
  dispose() { for (const t of [this.raw, this.beam, this.thin, this.haze]) t.dispose(); for (const q of [this.march, this.fog, this.grow]) q.material.dispose(); }
  spin(k) { this.march.material.uniforms.spin.value = k % 1; }
  run(r, q, half, full, depth, camera) { for (const m of [q.material, this.grow.material]) { m.uniforms.depth.value = depth; m.uniforms.back.value.copy(camera.projectionMatrixInverse); } r.setRenderTarget(half); q.render(r); this.grow.material.uniforms.t.value = half.texture; r.setRenderTarget(full); this.grow.render(r); }
  /** the beams of the sun; much: how thick the air is, 0 to 1 */
  beams(r, depth, camera, stage, much) {
    const u = this.march.material.uniforms, sun = stage.sun; this.lit = much > 0 && stage.win !== 'none' && sun.intensity > 0.02 && aim(u, sun, camera); if (!this.lit) return;
    u.much.value = much; u.sunAt.value.copy(sun.position).sub(sun.target.position).transformDirection(camera.matrixWorldInverse); stage.daylight.open(); this.run(r, this.march, this.raw, this.beam, depth, camera); stage.daylight.close();
  }
  /** the haze around every lamp. spill: where the lamps of the gear are at this moment; lights: the desk lamps */
  mist(r, depth, camera, spill, lights, gear, much) {
    const u = this.fog.material.uniforms, s = spill.find.material.uniforms, L = lights.slice(0, SPOTS), V = camera.matrixWorldInverse, p = new THREE.Vector3(), q = new THREE.Vector3(); u.n.value = spill.on ? s.n.value : 0; u.spots.value = L.length; this.hazy = much > 0 && u.n.value + L.length > 0; if (!this.hazy) return;
    u.lamp.value = s.lamp.value; u.col.value = s.col.value; u.much.value = much; u.gear.value = gear;
    L.forEach((l, i) => { p.setFromMatrixPosition(l.matrixWorld); if (l.target) q.setFromMatrixPosition(l.target.matrixWorld).sub(p).transformDirection(V); else q.set(0, 0, 1); p.applyMatrix4(V); u.from.value[i].set(p.x, p.y, p.z, l.distance || 4); u.to.value[i].set(q.x, q.y, q.z, l.target ? Math.cos(l.angle) : -1.9); u.tint.value[i].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity); });
    this.run(r, this.fog, this.thin, this.haze, depth, camera);
  }
}

/** dust that floats through the sunlight, in a box around the desks */
export class Motes {
  constructor(scene) {
    const n = 1400, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), k = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { p[i] = Math.random(); k[i] = Math.random(); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('way', new THREE.BufferAttribute(k, 3));
    this.u = { ...sunFacts(), time: { value: 0 }, box: { value: new THREE.Vector4(0, 0, 4, 3) }, high: { value: 2.4 }, size: { value: 900 }, much: { value: 0 } };
    this.dots = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec3 way; uniform float time, high, size, much; uniform vec4 box; uniform vec3 sunColor; varying vec3 c; ${THROUGH} ${SHADE}
      void main() {
        vec3 p = fract(position + vec3(.0011, -.0016, .0009) * time * (way - vec3(.5, .1, .5)) * 2.); p = vec3((p.x - .5) * box.z + box.x, p.y * high, (p.z - .5) * box.w + box.y) + .035 * sin(time * (.11 + .22 * way) + way.zxy * 40.);
        vec4 q = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; float s = much > 0. ? sunny(q.xyz) : 0., big = (.0011 + .002 * way.x * way.x * way.x) * size / -q.z; // never smaller than a pixel, but then fainter
        gl_PointSize = s > .01 ? clamp(big, 1.5, 9.) : 0.; if (s <= .01) gl_Position = vec4(2., 2., 2., 1.); float turn = .55 + .45 * sin(time * (.6 + 1.7 * way.y) + way.z * 50.); // it glints as it turns
        c = sunColor * s * turn * min(1., big * big / 2.25) * (.3 + .7 * smoothstep(.15, .5, -q.z)) * (.8 + 1. * much); }`,
    fragmentShader: 'varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * smoothstep(1., .2, d), 1.); }' }));
    this.dots.frustumCulled = false; this.dots.layers.set(LAMP_LAYER); this.dots.raycast = () => {}; this.dots.visible = false; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.last = 0; this.on = false; scene.add(this.dots);
  }
  /** rect: the floor of the room, high: its ceiling */
  fit({ l, r, b, f }, x, z, high) { const w = Math.min(5.5, r - l), d = Math.min(5, f - b); this.u.box.value.set(Math.min(r - w / 2, Math.max(l + w / 2, x)), Math.min(f - d / 2, Math.max(b + d / 2, z + 0.5)), w, d); this.u.high.value = Math.min(2.8, high); }
  /** before every picture */
  aim(stage, camera, height) { this.u.size.value = camera.projectionMatrix.elements[5] * height * 0.5; aim(this.u, stage.sun, camera); }
  /** much: how thick the air is; returns whether something moves */
  tick(now, stage, much) { this.on = much > 0 && stage.win !== 'none' && stage.sun.intensity > 0.05 && !!stage.sun.shadow.map; this.dots.visible = this.on; this.u.much.value = much; const dt = Math.min(100, now - this.last) / 1000; this.last = now; if (this.calm || !this.on || stage.photo) return false; this.u.time.value += dt; return true; }
}
