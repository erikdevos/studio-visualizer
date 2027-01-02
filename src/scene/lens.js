// What a camera adds to the picture: a part of the room out of focus, and the colours and grain of a film.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const vertexShader = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const quad = (fragmentShader, uniforms) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending }));

/** background blur while you look around: every spot takes in its neighbours, as far as it is out of focus itself. Lights become round spots. */
export class Blur extends Pass {
  /** depth: gives the depth of the picture, camera: the one it was taken with */
  constructor(depth, camera) {
    super(); this.depth = depth; this.camera = camera; this.enabled = false; this.sharp = 1.5; /* metres away */ this.much = 0; this.px = new THREE.Vector2();
    this.quad = quad(`uniform sampler2D t; uniform highp sampler2D depth; uniform mat4 back; uniform vec2 px; uniform float sharp, most; varying vec2 v;
      float far(vec2 p) { return 1. / (back[2][3] * (texture2D(depth, p).r * 2. - 1.) + back[3][3]); }
      float soft(float z) { float d = z - sharp; return min(most, most * 1.3 * max(0., abs(d) - .03 * sharp) / z); } // around the sharp point nothing is blurred at all
      void main() {
        float z = far(v), own = soft(z), n = 1., r = .8, a = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec3 c = min(texture2D(t, v).rgb, vec3(12.)), sum = c; float step_ = most * most / 190.;
        for (int i = 0; i < 100; i++) { if (r > most) break; vec2 q = v + vec2(cos(a), sin(a)) * r * px; float d = far(q), s = soft(d); if (d > z) s = min(s, own * 2.); // what is behind does not run over what is in front
          float k = smoothstep(r - .6, r + .6, s); sum += mix(sum / n, min(texture2D(t, q).rgb, vec3(12.)), k); n += 1.; a += 2.39996; r += step_ / r; }
        gl_FragColor = vec4(sum / n, 1.); }`, { t: { value: null }, depth: { value: null }, back: { value: new THREE.Matrix4() }, px: { value: this.px }, sharp: { value: 1 }, most: { value: 0 } });
  }
  setSize(w, h) { this.px.set(1 / w, 1 / h); this.high = h; }
  /** k: how much, 0 to 1 */
  set(k) { this.much = k; this.enabled = k > 0.01; }
  render(r, write, read) { const u = this.quad.material.uniforms; u.t.value = read.texture; u.depth.value = this.depth(); u.back.value.copy(this.camera.projectionMatrixInverse); u.sharp.value = this.sharp; u.most.value = Math.max(1, this.much ** 1.3 * 0.026 * this.high); r.setRenderTarget(this.renderToScreen ? null : write); this.quad.render(r); }
}

/** low, high: colour of the shadows and of the lights, black: how light black is, curve: contrast, full: how colourful, grain, edge: darker corners, glow: red around bright light, as on real film */
export const FILMS = {
  none: { name: 'None' },
  warm: { name: 'Warm film', low: [1.02, 0.98, 1.0], high: [1.05, 1.0, 0.9], black: 0.025, curve: 0.25, full: 1.04, grain: 0.045, edge: 0.28, sw: 'linear-gradient(120deg, #4a2f2a, #e9b87c)' },
  cinema: { name: 'Cinema', low: [0.84, 1.02, 1.14], high: [1.09, 1.0, 0.87], black: 0.015, curve: 0.5, full: 1.05, grain: 0.035, edge: 0.38, sw: 'linear-gradient(120deg, #10343d, #f0a35e)' },
  faded: { name: 'Faded', low: [1.0, 1.0, 1.05], high: [1.03, 1.0, 0.92], black: 0.085, curve: -0.05, full: 0.74, grain: 0.05, edge: 0.18, sw: 'linear-gradient(120deg, #6c6a72, #d9cdb6)' },
  night: { name: 'Night', low: [0.84, 0.92, 1.28], high: [0.96, 0.98, 1.08], black: 0.02, curve: 0.3, full: 0.92, grain: 0.06, edge: 0.45, sw: 'linear-gradient(120deg, #0d1434, #8fa5dc)' },
  mono: { name: 'Black & white', low: [1, 1, 1], high: [1.01, 1, 0.98], black: 0.02, curve: 0.5, full: 0, grain: 0.075, edge: 0.35, sw: 'linear-gradient(120deg, #161616, #e4e4e2)' },
};
/** comes last, on the picture as you see it */
export class Film extends Pass {
  constructor() {
    super(); this.enabled = false; this.id = 'none'; const v3 = () => ({ value: new THREE.Vector3(1, 1, 1) });
    this.quad = quad(`uniform sampler2D t; uniform vec3 low, high; uniform float black, curve, full, grain, edge, time, size; varying vec2 v;
      float hash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float noise(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
      void main() {
        vec3 c = texture2D(t, v).rgb; float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, full); c = mix(c, c * c * (3. - 2. * c), curve); c *= mix(low, high, smoothstep(0., .75, l)); c = black + c * (1. - black);
        vec2 q = v - .5; c *= 1. - edge * smoothstep(.12, .62, dot(q, q) * 1.35); vec2 g = gl_FragCoord.xy / size + time * vec2(91.7, 57.3); float n = (noise(g) + .5 * hash(floor(g * 1.7)) - .75); c += n * grain * (1. - .75 * l); // most of it in the dark parts
        gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, low: v3(), high: v3(), black: { value: 0 }, curve: { value: 0 }, full: { value: 1 }, grain: { value: 0 }, edge: { value: 0 }, time: { value: 0 }, size: { value: 1 } });
  }
  set(id) { const f = FILMS[id] || FILMS.none, u = this.quad.material.uniforms; this.id = id; this.enabled = !!f.low; if (!f.low) return; u.low.value.set(...f.low); u.high.value.set(...f.high); for (const k of ['black', 'curve', 'full', 'grain', 'edge']) u[k].value = f[k]; }
  setSize(w, h) { this.quad.material.uniforms.size.value = Math.max(1, h / 1000); }
  render(r, write, read) { const u = this.quad.material.uniforms; u.t.value = read.texture; u.time.value = (Math.floor(performance.now() / 42) % 97) / 97; r.setRenderTarget(this.renderToScreen ? null : write); this.quad.render(r); }
}
