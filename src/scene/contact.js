// Contact shadows: the soft darkening where things meet, such as gear on the desk or knobs on a panel.
// Worked out from the depth of the picture, at half size, and only when the scene itself is drawn again.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const vertexShader = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const VIEW = `uniform highp sampler2D depth; uniform mat4 back; uniform vec2 px; varying vec2 v;
vec3 at(vec2 p) { p = (floor(p / px) + .5) * px; /* the middle of a pixel, or flat surfaces get stripes */ vec4 q = back * vec4(vec3(p, texture2D(depth, p).r) * 2. - 1., 1.); return q.xyz / q.w; }`;
const quad = (fragmentShader, uniforms) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending }));

export class Contact {
  constructor() {
    const o = { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, t = (o) => new THREE.WebGLRenderTarget(4, 4, o);
    this.raw = t(o); this.half = t(o); this.out = t({ depthBuffer: false }); this.px = new THREE.Vector2();
    this.find = quad(`${VIEW} uniform mat4 proj;
      const float R = .16; uniform float spin;
      void main() {
        if (texture2D(depth, v).r >= 1.) { gl_FragColor = vec4(1., 99., 0., 1.); return; }
        vec3 p = at(v + px * .1), l = p - at(v + px * .1 - vec2(px.x, 0.)), r = at(v + px * .1 + vec2(px.x, 0.)) - p, d = p - at(v + px * .1 - vec2(0., px.y)), u = at(v + px * .1 + vec2(0., px.y)) - p;
        vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u));
        float turn = 6.2832 * fract(spin + 52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), size = min(.3, R * proj[1][1] * .5 / -p.z), asp = px.x / px.y, sum = 0.;
        for (int i = 0; i < N; i++) {
          float k = (float(i) + .5) / float(N), a = turn + k * 6.2832 * 5.; vec2 q = v + vec2(cos(a) * asp, sin(a)) * size * k * k;
          vec3 w = at(q) - p; float dd = dot(w, w), h = max(0., dot(w, n) - .0012 * -p.z) / sqrt(dd + 1e-7); sum += h * max(0., 1. - dd / (R * R));
        }
        gl_FragColor = vec4(1. - min(1., sum * 2. / float(N)), -p.z, 0., 1.); }`, { depth: { value: null }, back: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, px: { value: this.px }, spin: { value: 0 } }); this.find.material.defines = { N: 18 };
    const blur = (full) => quad(`${VIEW} uniform sampler2D t; uniform vec2 dir;
      void main() { float z = ${full ? '-at(v).z' : 'texture2D(t, v).g'}, s = 0., n = 1e-4;
        for (int i = -4; i <= 4; i++) { vec2 a = texture2D(t, v + dir * float(i)).rg; float w = exp(-float(i * i) * .09) * max(0., 1. - abs(a.g - z) / (.012 * z + .002)); s += a.r * w; n += w; }
        ${full ? 'float o = n < .01 ? 1. : s / n; gl_FragColor = vec4(vec3(pow(o, 1.35)), 1.);' : 'gl_FragColor = vec4(n < .01 ? 1. : s / n, z, 0., 1.);'} }`, { t: { value: null }, depth: { value: null }, back: { value: new THREE.Matrix4() }, dir: { value: new THREE.Vector2() }, px: { value: this.px } });
    this.x = blur(false); this.y = blur(true);
  }
  setSize(w, h) { const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1); this.raw.setSize(a, b); this.half.setSize(a, b); this.out.setSize(w, h); this.px.set(1 / w, 1 / h); this.x.material.uniforms.dir.value.set(1 / a, 0); this.y.material.uniforms.dir.value.set(0, 1 / b); }
  samples(n) { const m = this.find.material; if (m.defines.N !== n) { m.defines.N = n; m.needsUpdate = true; } }
  /** another pattern of samples, for averaging several pictures */
  spin(k) { this.find.material.uniforms.spin.value = k; }
  dispose() { for (const t of [this.raw, this.half, this.out]) t.dispose(); for (const q of [this.find, this.x, this.y]) q.material.dispose(); }
  render(r, depth, camera) {
    for (const q of [this.find, this.x, this.y]) { q.material.uniforms.depth.value = depth; q.material.uniforms.back.value.copy(camera.projectionMatrixInverse); } this.find.material.uniforms.proj.value.copy(camera.projectionMatrix);
    r.setRenderTarget(this.raw); this.find.render(r); this.x.material.uniforms.t.value = this.raw.texture; r.setRenderTarget(this.half); this.x.render(r); this.y.material.uniforms.t.value = this.half.texture; r.setRenderTarget(this.out); this.y.render(r);
  }
}
