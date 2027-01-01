// Square softboxes on the ceiling, like the top light on a film set.
// A panel is an area light: what makes a shadow soft is its size. That is imitated with one or two lights
// per panel: close together = hard shadows, spread out and blurred = soft ones.
import * as THREE from 'three';

/** more samples for wide shadow blurs, so they stay smooth; small ones are drawn as before */
const chunk = 'shadowmap_pars_fragment', find = /shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( 0, 5, phi \)[\s\S]*?\) \* 0\.2;/;
THREE.ShaderChunk[chunk] = THREE.ShaderChunk[chunk].replace(find, (few) => `if ( shadowRadius > 2.5 ) { shadow = 0.; for ( int i = 0; i < 8; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 8, phi ) * radius, shadowCoord.z ) ) * 0.125; } else { ${few} }`);

/** how wide a panel shines, how wide of that its shadows are worked out (radians, from straight down), and in how much detail */
const WIDE = 1.36, CAST = 0.98, MAP = 2048;

export const PANELS = [1, 2, 3, 4];
/** what the ceiling light can do: [lowest, highest]; size and height in cm, temp in kelvin */
export const BOX = { power: [0.05, 1], temp: [2700, 7500], size: [50, 180], height: [190, 320], soft: [0, 1] };
/** how far a panel hangs below the ceiling at least, in metres */
export const LOW = 0.38;
export const TEMPS = { 3200: 'Warm', 4300: 'Neutral', 5600: 'Daylight' };
export const defaultBox = () => ({ on: false, n: 1, power: 0.6, temp: 5600, size: 120, height: 240, soft: 0.75 });

/** colour of white light at a temperature, for a camera set to daylight */
export function kelvin(T) {
  const raw = (K) => { const t = K / 100, c = (v) => Math.min(255, Math.max(0, v)) / 255; return [t <= 66 ? 1 : c(329.7 * (t - 60) ** -0.1332), t <= 66 ? c(99.47 * Math.log(t) - 161.12) : c(288.12 * (t - 60) ** -0.0755), t >= 66 ? 1 : c(138.52 * Math.log(t - 10) - 305.04)]; };
  const a = raw(T), b = raw(5600), q = a.map((v, i) => v / b[i]), m = Math.max(...q);
  return new THREE.Color().setRGB(...q.map((v) => v / m), THREE.SRGBColorSpace).lerp(new THREE.Color('#fff'), 0.25);
}

const face = () => new THREE.ShaderMaterial({
  uniforms: { col: { value: new THREE.Color() }, soft: { value: 1 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  // hard: the rows of LEDs show; soft: one even white cloth
  fragmentShader: `uniform vec3 col; uniform float soft; varying vec2 v;
void main() { vec2 q = fract(v * 14.) - .5; float led = smoothstep(.36, .14, length(q)), mid = 1. - .35 * length(v - .5);
  gl_FragColor = vec4(col * mix(.3 + 1.5 * led, mid, smoothstep(0., .45, soft)), 1.); }`,
});

/** middles of the panels above the space the desks take up */
export function spread({ n, size }, e, zWall) {
  const s = size / 100, w = e.x1 - e.x0, d = e.z1 - e.z0, x = (e.x0 + e.x1) / 2, z = (e.z0 + e.z1) / 2, along = w >= d, L = Math.max(w, d), out = [];
  if (n === 4 && Math.min(w, d) > 1.6) { const a = Math.max(w / 4, s / 2 + 0.05), b = Math.max(d / 4, s / 2 + 0.05); for (const i of [-1, 1]) for (const k of [-1, 1]) out.push([x + i * a, z + k * b]); }
  else { const step = Math.max(L / n, s + 0.1); for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * step; out.push(along ? [x + q, z] : [x, z + q]); } }
  const push = Math.max(0, zWall + 0.06 + s / 2 - Math.min(...out.map((p) => p[1]))); return out.map(([a, b]) => [a, b + push]);
}

export class Softboxes {
  constructor(scene) { this.scene = scene; this.group = new THREE.Group(); this.lights = []; this.y = 9; scene.add(this.group); this.mat = new THREE.MeshStandardMaterial({ color: '#17181a', roughness: 0.85 }); this.steel = new THREE.MeshStandardMaterial({ color: '#8d9092', metalness: 0.8, roughness: 0.35 }); this.face = face(); }
  /** `high` is the height of the ceiling, 0 when there is none */
  set(o, e, zWall, high) {
    const on = !!o?.on, per = o?.n === 1 ? 2 : 1, want = on ? o.n * per : 0;
    while (this.lights.length > want) { const l = this.lights.pop(); this.scene.remove(l, l.target); l.shadow.map?.dispose(); l.dispose(); }
    while (this.lights.length < want) { const l = new THREE.SpotLight('#fff', 1, 0, WIDE, 1, 2); l.castShadow = true; l.shadow.mapSize.set(MAP, MAP); l.shadow.focus = CAST / WIDE; Object.assign(l.shadow.camera, { near: 0.3, far: 8 }); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.008; this.lights.push(l); this.scene.add(l, l.target); }
    const key = on ? [o.n, o.size].join() : ''; if (key !== this.key) { this.key = key; this.build(on ? o : null); }
    this.y = on ? (high ? Math.min(o.height / 100, high - LOW) : o.height / 100) : 9; if (!on) return;
    const col = kelvin(o.temp), s = o.size / 100, at = spread(o, e, zWall), I = (14.5 * o.power) / o.n ** 0.55 / per, D = this.y - 0.74, texel = (2 * D * Math.tan(CAST)) / MAP, blur = (0.002 + o.soft * s * (per === 2 ? 0.032 : 0.04)) / texel;
    at.forEach(([x, z], i) => {
      const g = this.group.children[i], pole = g.children.at(-1), len = high ? Math.max(0.02, high - this.y - 0.36) : 2.4; g.position.set(x, this.y, z); pole.scale.y = len; pole.position.y = 0.36 + len / 2;
      for (let k = 0; k < per; k++) { // spots on the panel the light comes from
        const l = this.lights[i * per + k], q = s * 0.27 * o.soft, a = per === 2 ? [k ? 1 : -1, k ? 1 : -1] : [0, 0];
        l.position.set(x + a[0] * q, this.y, z + a[1] * q); l.target.position.set(x + a[0] * q, 0, z + a[1] * q); l.color.copy(col); l.intensity = I; l.shadow.radius = Math.max(1, blur);
      }
    });
    this.face.uniforms.col.value.copy(col).multiplyScalar(0.75 + o.power * 0.9); this.face.uniforms.soft.value = o.soft;
  }
  build(o) {
    for (const g of [...this.group.children]) { g.traverse((m) => m.geometry?.dispose()); g.removeFromParent(); } if (!o) return; const s = o.size / 100, r = Math.SQRT1_2;
    for (let i = 0; i < o.n; i++) {
      const g = new THREE.Group(), put = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; };
      const cloth = new THREE.CylinderGeometry(s * 0.42 * r, s * r, 0.2, 4, 1).toNonIndexed(); cloth.computeVertexNormals(); cloth.rotateY(Math.PI / 4); put(cloth, this.mat, 0, 0.14, 0);
      for (const [w, d, x, z] of [[s, 0.018, 0, -1], [s, 0.018, 0, 1], [0.018, s, -1, 0], [0.018, s, 1, 0]]) put(new THREE.BoxGeometry(w, 0.05, d), this.mat, (x * (s - 0.018)) / 2, 0.02, (z * (s - 0.018)) / 2);
      put(new THREE.PlaneGeometry(s - 0.03, s - 0.03).rotateX(Math.PI / 2), this.face, 0, 0.006, 0);
      put(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 20), this.mat, 0, 0.3, 0); put(new THREE.CylinderGeometry(0.011, 0.011, 1, 12), this.steel, 0, 1.55, 0); this.group.add(g);
    }
  }
  /** seen from above the panels would hide the desk, so then they are left out; their light stays */
  see(camera, room) { const on = room && camera.position.y < this.y - 0.03; if (this.group.visible !== on) this.group.visible = on; }
}
