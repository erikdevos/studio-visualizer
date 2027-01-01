// One clock for the whole desk. Every light on every device reads the same position,
// so all sequencers step together. The patterns run in a shader: a device costs one extra draw call.
import * as THREE from 'three';

export const BPM = [40, 240];
/** 1 = the lights and screens of all gear are on, 0 = everything looks switched off */
export const LIT = { value: 1 };
const u = { uT: { value: 0 }, uPlay: { value: 0 }, uLit: LIT };
/** the position in steps (uT, four to a beat) and whether it runs (uPlay), for whatever else moves along */
export const TIME = u;
/** let a material follow that switch. Panels: whatever glows on them turns dark, and daylight on a lit screen counts for less, or its text would drown; plain glowing parts: down to `rest` */
export const follow = (m, rest = 0.02) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.uLit = LIT; s.uniforms.uRest = { value: rest }; s.fragmentShader = 'uniform float uLit, uRest;\n' + s.fragmentShader
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_EMISSIVEMAP\n  diffuseColor.rgb *= 1. - mix(.96, .6, uLit) * smoothstep(.002, .02, max(emissiveColor.r, max(emissiveColor.g, emissiveColor.b))); totalEmissiveRadiance *= uLit;\n#endif')
      .replace('#include <opaque_fragment>', '#ifndef USE_EMISSIVEMAP\n  outgoingLight *= mix(uRest, 1., uLit);\n#endif\n#include <opaque_fragment>');
  };
  return m;
};

/** what a light does while the clock runs */
export const KIND = { steady: 0, chase: 1, beat: 2, lfo: 3, meter: 4 };

/** how bright a light is at position t while the clock runs; the shader below does the same sum */
export function level(k, a, b, rest, c, t) {
  const hash = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }, mod = (x, y) => x - y * Math.floor(x / y);
  if (k > 3.5) return a <= Math.max(0.94 * Math.exp(-mod(t, 4) * 0.55), (0.35 + 0.4 * hash(Math.floor(t) + c)) * Math.exp(-mod(t, 1) * 0.8)) ? 1 : 0;
  if (k > 2.5) return 0.5 + 0.5 * Math.cos(Math.PI * 2 * (t / b + a));
  if (k > 1.5) return Math.max(c, Math.exp(-mod(t - a + b, b) * 0.8));
  if (k > 0.5) { const d = Math.floor(a / 256), i = a - d * 256, p = Math.floor(mod(t / d, b)), q = mod(p + b - 1, b); return p === i ? 1 : Math.max(c, q === i ? 0.55 * Math.exp(-mod(t / d, 1) * d * 5) : 0); }
  return rest;
}

const vert = `
attribute vec3 color; attribute vec4 aL, aU; uniform float uT, uPlay, uLit; varying vec3 vC; varying vec3 vU; varying float vI;
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float k = aL.x, v = aL.w, c = aU.w;
  if (k > 3.5) { // level meter: jumps up on every beat, a little on the steps between
    float b = mod(uT, 4.), s = floor(uT), l = max(.94 * exp(-b * .55), (.35 + .4 * hash(s + c)) * exp(-fract(uT) * .8));
    v = step(aL.y, l);
  } else if (k > 2.5) v = .5 + .5 * cos(6.283185 * (uT / aL.z + aL.y));
  else if (k > 1.5) v = max(c, exp(-mod(uT - aL.y + aL.z, aL.z) * .8));
  else if (k > .5) { // running light: aL.y = place + 256 * steps per place, aL.z = number of places, c = glow of a programmed step
    float d = floor(aL.y / 256.), i = aL.y - d * 256., p = floor(mod(uT / d, aL.z)), q = mod(p + aL.z - 1., aL.z), f = fract(uT / d) * d;
    v = abs(p - i) < .5 ? 1. : max(c, abs(q - i) < .5 ? .55 * exp(-f * 5.) : 0.);
  }
  vI = mix(aL.w, v, uPlay) * uLit; vC = color; vU = aU.xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;
const frag = `
varying vec3 vC; varying vec3 vU; varying float vI;
void main() {
  if (vI < .01) discard;
  float d = length(vU.xy);
  if (vU.z < .5) gl_FragColor = vec4(vC * vI * 1.15, min(1., vI)); // cap of a button
  else if (vU.z < 1.5) { float g = max(0., 1. - d); gl_FragColor = vec4(vC * vI * g * g * .9, 0.); } // light spilling on the panel
  else { float core = smoothstep(1.05, .85, d), g = max(0., 1. - d / 4.2); gl_FragColor = vec4(mix(mix(vec3(1.), vC, .25), vC, smoothstep(.15, .75, d)) * core * vI * 1.5 + vC * vI * vI * g * g * 1.1, core * vI); }
}`;
const make = (uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
export const liveMat = make(u);
/** for the little pictures in the list: always at rest */
export const restMat = make({ uT: { value: 0 }, uPlay: { value: 0 }, uLit: LIT });

/** Mesh with all lights of a device; can't be clicked and is left out of outlines */
export const LAMP_LAYER = 7;
export class Lights extends THREE.Mesh {
  constructor(g, m) { super(g, m); this.isLights = true; this.renderOrder = 1; this.layers.set(LAMP_LAYER); }
  raycast() {}
}

// ---- displays that show the tempo
let shown = 120, timer = 0;
const screens = new Set();
export const tempoText = () => `${shown}.0`;
/** returns how to stop it */
export const onTempo = (paint) => { screens.add(paint); return () => screens.delete(paint); };

export class Clock {
  constructor(studio) { this.st = studio; this.pos = 0; this.last = 0; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; }
  get tempo() { return this.st.state.tempo; }
  /** with "reduce motion" on, nothing moves until play is pressed */
  get playing() { return this.tempo.on && !this.calm; }
  toggle() { const on = !this.playing; this.calm = false; this.tempo.on = on; if (on) this.pos = 0; this.st.stage.touch(); return on; }
  /** move on to now; returns whether the lights are running */
  tick(now) {
    if (this.hold) { this.last = now; return false; } // in photo mode everything stands still
    const on = this.playing, dt = Math.min(250, now - this.last); this.last = now;
    if (on) this.pos = (this.pos + (dt * this.tempo.bpm) / 15000) % 1536;
    if (u.uPlay.value !== +on) { u.uPlay.value = +on; this.st.stage.touch(); }
    u.uT.value = this.pos;
    if (shown !== this.tempo.bpm && !timer) timer = setTimeout(() => { timer = 0; shown = this.tempo.bpm; for (const f of screens) f(); this.st.stage.touch(); }, 120);
    return on;
  }
}
