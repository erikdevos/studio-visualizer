// Outer space around the desk: a nebula, stars, a planet with a record for a ring, and rocks and crystals drifting by.
// It is a picture of its own behind the desk, so it can keep moving while the heavy picture of the gear is used again.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { TIME } from './clock.js';
import { FROM, blackHole } from './hole.js';

/** the skies. deep: the dark in between, clouds: three colours of nebula, planet: three bands, key / rim / low: light on the desk from the star, from behind and from below */
export const SKIES = {
  nebula: { name: 'Nebula', deep: '#070318', clouds: ['#b02a9a', '#2479d8', '#ff8f6b'], planet: ['#2b1c6b', '#c44fb4', '#ffb59a'], air: '#8f7bff', crystal: '#ff5fd0', key: '#ffe9dc', rim: '#ff58c8', low: '#3a5cff' },
  ember: { name: 'Ember', deep: '#0d0407', clouds: ['#d9481c', '#7c1f58', '#ffc15a'], planet: ['#3b1420', '#c9532a', '#ffd08a'], air: '#ff8a4a', crystal: '#ffae3d', key: '#ffe2bd', rim: '#ff6a2e', low: '#8a2a66' },
  aurora: { name: 'Aurora', deep: '#020a14', clouds: ['#16b58c', '#1e55d6', '#a8ffd0'], planet: ['#0e2f52', '#2f9fb8', '#d8fff2'], air: '#5fe6ff', crystal: '#5cffc9', key: '#eafaff', rim: '#35f0b8', low: '#2450d8' },
  // dark: a black hole instead of the planet, a dimmer nebula (mist), less light from the front (front) and more from behind (back)
  hole: { name: 'Black hole', deep: '#020207', clouds: ['#5c1a2c', '#141c5c', '#b0481a'], planet: ['#111018', '#1d1a26', '#332a38'], air: '#4b3a80', crystal: '#ff7a2e', key: '#ffd8c2', rim: '#ff6a2a', low: '#35205e', hole: true, mist: 0.42, front: 0.5, back: 2.3 },
};
const V = (x, y, z) => new THREE.Vector3(x, y, z), col = (c) => new THREE.Color(c);
/** where the star is that lights the planet and the rocks */
const SUN = V(-0.78, 0.42, 0.46).normalize();
const PLANET = { at: V(64, 7, -128), r: 24.5, ring: [1.32, 2.25], tilt: [1.22, 0.1, 0.42] };

const NOISE = `
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p) { float s = 0., a = .5; for (int i = 0; i < OCT; i++) { s += a * noise(p); p = p * 2.03 + vec3(3.1, 1.7, 5.3); a *= .5; } return s; }`;

/** always the same "random" numbers, so the sky looks the same every time */
const dice = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

export class Cosmos {
  constructor(renderer) {
    this.r = renderer; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(36, 1, 0.5, 900); this.camera.matrixAutoUpdate = true; this.skies = new Map(); this.t = 40; this.last = 0; this.glow = 1;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.root = new THREE.Group(); this.far = new THREE.Group(); this.scene.add(this.root, this.far); // far: what is so far away that it travels along with you
    this.sun = new THREE.DirectionalLight('#fff', 3.2); this.sun.position.copy(SUN); this.hemi = new THREE.HemisphereLight('#fff', '#fff', 0.28); this.scene.add(this.sun, this.hemi);
    this.u = { t: { value: 0 }, beat: { value: 0.4 }, px: { value: 1 }, sun: { value: SUN.clone() }, a: { value: col('#fff') }, b: { value: col('#fff') }, c: { value: col('#fff') }, air: { value: col('#fff') } };
    this.stars(); this.planet(); this.hole = blackHole(NOISE, { t: this.u.t, beat: this.u.beat }); this.hole.visible = false; this.root.add(this.hole); this.rocks(); this.comet();
  }
  shader(o) { return new THREE.ShaderMaterial({ ...o, uniforms: { ...this.u, ...o.uniforms } }); }

  // ------------------------------------------------------------ what there is
  stars() {
    const n = 4200, rnd = dice(7), P = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n * 2), c = col('#fff'), v = V(0, 0, 0), band = V(0.35, 0.9, 0.25).normalize();
    for (let i = 0; i < n; i++) {
      do v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); while (v.lengthSq() > 1 || v.lengthSq() < 0.01); v.normalize(); if (i % 2) v.addScaledVector(band, -v.dot(band) * (0.5 + rnd() * 0.45)).normalize(); // half of them in a band, like the Milky Way
      v.multiplyScalar(500).toArray(P, i * 3); c.setHSL(rnd() < 0.3 ? 0.07 : 0.6, 0.55 * rnd(), 0.8).toArray(C, i * 3); S[i * 2] = i < 46 ? 9 + 9 * rnd() : 1.3 + 2.4 * rnd() ** 4; S[i * 2 + 1] = rnd() * 6.28;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 2));
    const m = new THREE.Points(g, this.shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec3 color; attribute vec2 s; uniform float t, px; varying vec3 vC; varying float big;
      void main() { big = step(6., s.x); vC = color * (.72 + .28 * sin(t * (.6 + fract(s.y * 7.) * 1.6) + s.y)) * (big > .5 ? 1.5 : .35 + .3 * s.x); gl_PointSize = s.x * px; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 vC; varying float big; void main() { vec2 p = gl_PointCoord * 2. - 1.; float d = length(p), a = big > .5 ? exp(-d * d * 34.) * 1.6 + max(0., 1. - d) * (.02 / (abs(p.x) + .03) + .02 / (abs(p.y) + .03)) * .7 : smoothstep(1., .1, d); gl_FragColor = vec4(vC * a, 1.); }` }));
    m.frustumCulled = false; this.far.add(m);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { map: { value: null } }, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform samplerCube map; varying vec3 d; void main() { gl_FragColor = vec4(textureCube(map, vec3(-d.x, d.yz)).rgb, 1.); }' }));
    this.sky.renderOrder = -1; this.far.add(this.sky);
  }
  planet() {
    const g = (this.globe = new THREE.Group()), R = PLANET.r, vertexShader = 'varying vec3 n, o, w; void main() { o = position; n = normalize(mat3(modelMatrix) * normal); w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }';
    g.position.copy(PLANET.at); g.rotation.set(...PLANET.tilt); this.root.add(g);
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), this.shader({ defines: { OCT: 5 }, vertexShader, fragmentShader: `${NOISE} uniform vec3 a, b, c, air, sun; varying vec3 n, o, w;
      void main() { vec3 p = normalize(o), N = normalize(n), E = normalize(cameraPosition - w); float q = fbm(p * vec3(2.2, 2.2, 5.) + 3.), y = p.z * 5.5 + (q - .5) * 2.6, k = .5 + .5 * sin(y * 1.7), f = fbm(vec3(p.xy * 3. + q * 2., p.z * 16.));
        vec3 C = mix(mix(a, b, smoothstep(.15, .8, k)), c, smoothstep(.62, .98, k * .7 + f * .5)); C *= .75 + .6 * f;
        float l = dot(N, sun), day = smoothstep(-.18, .75, l), rim = pow(1. - max(0., dot(N, E)), 3.);
        gl_FragColor = vec4(C * (day * 1.25 + .02) + air * rim * (smoothstep(-.5, .6, l) * 1.5 + .08), 1.); }` }));
    const halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.13, 64, 40), this.shader({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader, fragmentShader: 'uniform vec3 air, sun; varying vec3 n, w; void main() { float e = max(0., -dot(normalize(n), normalize(cameraPosition - w))); gl_FragColor = vec4(air * pow(e * 2., 3.2) * .8 * smoothstep(-.7, .7, dot(normalize(n), sun)), 1.); }' }));
    // the ring is a record: grooves, songs, and the two fans of light you see on vinyl
    this.disc = new THREE.Mesh(new THREE.RingGeometry(R * PLANET.ring[0], R * PLANET.ring[1], 160, 1), this.shader({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { ball: { value: g.position } }, vertexShader, fragmentShader: `uniform vec3 air, b, c, sun, ball; uniform float t, beat; varying vec3 o, w;
      void main() { float r = length(o.xy) / ${R.toFixed(1)}, k = (r - ${PLANET.ring[0]}) / ${(PLANET.ring[1] - PLANET.ring[0]).toFixed(3)}, an = atan(o.y, o.x), fw = fwidth(r * 260.);
        float groove = mix(.5 + .5 * sin(r * 260.), .5, smoothstep(1.2, 3.2, fw)), song = 0.; for (int i = 1; i < 6; i++) song = max(song, 1. - smoothstep(.004, .009, abs(k - float(i) * .168 - .01 * sin(float(i) * 9.))));
        float fan = pow(abs(cos(an - 1.1)), 14.) + .55 * pow(abs(cos(an + .55)), 26.), wob = .5 + .5 * sin(an * 3. + r * 40. - t * .25);
        vec3 C = vec3(.012) + mix(air, b, k) * (.05 + .07 * groove) + mix(c, air, wob) * fan * (.35 + .65 * groove) * .85; C += air * song * (.1 + .25 * beat); C *= 1. - .55 * song * (1. - fan);
        vec3 q = w - ball; float s = dot(q, sun), d = length(q - sun * s); C *= mix(.12, 1., max(step(0., s), smoothstep(${(R * 0.96).toFixed(2)}, ${(R * 1.04).toFixed(2)}, d)));
        float A = smoothstep(0., .012, k) * smoothstep(1., .985, k); gl_FragColor = vec4(C, A * .93); }` }));
    this.disc.renderOrder = 1; halo.renderOrder = 2; g.add(this.ball, this.disc, halo);
    this.moon = new THREE.Mesh(this.craters(new THREE.IcosahedronGeometry(5.2, 40), 5.2), new THREE.MeshStandardMaterial({ color: '#9d95b0', roughness: 1 })); this.root.add(this.moon);
  }
  /** a moon full of craters, each with a raised edge */
  craters(ball, r) {
    const rnd = dice(33), pits = Array.from({ length: 90 }, () => [V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), 0.06 + 0.3 * rnd() ** 3.5]); ball.deleteAttribute('normal'); ball.deleteAttribute('uv'); const g = mergeVertices(ball, r * 1e-4), p = g.attributes.position, v = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let h = 0.006 * Math.sin(v.x * 5 + 1) * Math.sin(v.y * 6) * Math.sin(v.z * 4 + 2); for (const [c, a] of pits) { const d = Math.acos(Math.min(1, v.dot(c))) / a; if (d < 1.5) h += a * (d < 1 ? 0.16 * d * d - 0.11 : 0.05 * (1 - (d - 1) * 2) ** 2); } v.multiplyScalar(r * (1 + h)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g;
  }
  /** dents in a ball */
  bump(ball, r, k, f) { ball.deleteAttribute('normal'); ball.deleteAttribute('uv'); const g = mergeVertices(ball, r * 1e-4), p = g.attributes.position, v = V(0, 0, 0), h = (v, n) => Math.sin(v.x * 1.7 * n + 1.3) * Math.sin(v.y * 1.9 * n + 0.7) * Math.sin(v.z * 1.5 * n + 2.1); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.multiplyScalar(r * (1 + k * (2.4 * h(v, 2.1 * f) + 1.1 * h(v, 4.3 * f) + 0.45 * h(v, 8.7 * f)))); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
  rocks() {
    const rnd = dice(21), sets = [[1, 24], [1.35, 24], [0.8, 22]].map(([f, n]) => { const m = new THREE.InstancedMesh(this.bump(new THREE.IcosahedronGeometry(1, 7), 1, 0.1, f), new THREE.MeshStandardMaterial({ color: '#4d4459', roughness: 0.9 }), n); return m; });
    this.shine = this.shader({ uniforms: { tint: { value: col('#fff') } }, vertexShader: 'varying vec3 w; varying float y; void main() { y = position.y; vec4 q = modelMatrix * instanceMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader: `uniform vec3 tint, sun; uniform float beat; varying vec3 w; varying float y;
      void main() { vec3 n = normalize(cross(dFdx(w), dFdy(w))), e = normalize(cameraPosition - w); float f = 1. - abs(dot(n, e)), l = max(0., dot(n, sun)), core = pow(1. - abs(y), 2.); // every facet catches the light in its own way
        gl_FragColor = vec4(tint * (.1 + .55 * l + .75 * f * f + core * (.15 + 1.5 * beat)) + vec3(1.) * pow(max(0., dot(reflect(-sun, n), e)), 18.) * 1.4, 1.); }` }); sets.push(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0).scale(0.34, 1, 0.34), this.shine, 26));
    this.drift = sets.map((m, s) => { m.frustumCulled = false; this.root.add(m); return { m, list: Array.from({ length: m.count }, (_, i) => { // spread all around, a little below and above eye height
      const a = ((i + rnd() * 0.9) / m.count) * 6.283 + s, d = 15 + 52 * rnd() ** 1.3; return { a, d, y: (rnd() * 0.75 - 0.42) * d, k: s === 3 ? 0.35 + 0.9 * rnd() : (0.25 + 1.7 * rnd() ** 2.6) * (0.5 + d / 40), q: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), w: (rnd() - 0.5) * 0.24, f: rnd() * 6.28 }; }) }; });
  }
  comet() {
    this.tail = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.shader({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float k; uniform vec3 air; varying vec2 v; void main() { float e = 1. - abs(v.y * 2. - 1.); gl_FragColor = vec4(mix(air, vec3(1.), v.x) * pow(v.x, 3.) * e * e * k * 2.2, 1.); }' })); this.tail.visible = false; this.far.add(this.tail);
  }

  // ------------------------------------------------------------ the sky you choose
  /** the nebula is worked out once per sky and kept as a picture all around; the reflections on the gear come from it too */
  paint(id) {
    if (this.skies.has(id)) return this.skies.get(id); const s = SKIES[id], r = this.r, rt = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const C = s.clouds.map(col), m = new THREE.ShaderMaterial({ side: THREE.BackSide, defines: { OCT: 6 }, uniforms: { mist: { value: s.mist ?? 1 }, z: { value: col(s.deep) }, a: { value: C[0] }, b: { value: C[1] }, c: { value: C[2] } }, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `${NOISE} uniform vec3 z, a, b, c; uniform float mist; varying vec3 d;
      void main() { vec3 p = normalize(d), q = vec3(fbm(p * 1.6 + 1.), fbm(p * 1.6 + 7.2), fbm(p * 1.6 + 13.7)); float n = fbm(p * 2.3 + q * 2.4), m = fbm(p * 3.1 - q * 1.7 + 21.), dust = fbm(p * 6. + q * 3. + 40.), band = exp(-pow(dot(p, normalize(vec3(.35, .9, .25))), 2.) * 5.);
        float A = smoothstep(.42, .82, n) * (.35 + .9 * band), B = smoothstep(.4, .85, m) * (.45 + .6 * band), G = smoothstep(.6, .9, n * .62 + m * .5) * band;
        vec3 C = z * (.6 + .9 * n) + (a * A * 1.05 + b * B * .8 + c * G * 1.15) * mist; C *= mix(1., smoothstep(.72, .36, dust), .72 * band); gl_FragColor = vec4(C, 1.); }` });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m), sc = new THREE.Scene(); sc.add(ball); const was = r.getRenderTarget(); new THREE.CubeCamera(0.1, 20, rt).update(r, sc);
    // reflections: the same sky, with the star and two coloured glows strong enough to draw a line along knobs and metal
    const glow = (c, k, at, w, h) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide })); q.position.set(...at); q.lookAt(0, 0, 0); sc.add(q); };
    const f = s.front ?? 1; glow(s.key, 9 * f, [-5, 5, 4], 5, 3); glow(s.rim, 7 * (s.back ? 1.6 : 1), [6, 1.5, -5], 3, 6); glow(s.low, 5, [-6, -2, -4], 4, 5); glow('#ffffff', 5 * f, [0, 8, 3], 8, 5);
    const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(sc, 0.03).texture; pm.dispose(); r.setRenderTarget(was); sc.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); const out = { cube: rt.texture, env }; this.skies.set(id, out); return out;
  }
  /** choose a sky; light 0..1 makes it a little brighter */
  set(id, light) {
    const s = SKIES[id] || SKIES.nebula, { cube, env } = this.paint(SKIES[id] ? id : 'nebula'), u = this.u; this.env = env; this.sky.material.uniforms.map.value = cube; [u.a, u.b, u.c].forEach((q, i) => q.value.set(s.planet[i])); u.air.value.set(s.air);
    const dark = !!s.hole; this.hole.visible = dark; this.globe.visible = !dark; this.dark = dark; u.sun.value.copy(dark ? FROM : SUN); if (dark) u.sun.value.y += 0.35; u.sun.value.normalize(); this.sun.position.copy(u.sun.value); this.sun.intensity = dark ? 4.5 : 3.2; this.hemi.intensity = dark ? 0.1 : 0.28; this.moon.material.color.set(dark ? '#4a4048' : '#9d95b0'); this.moon.scale.setScalar(dark ? 0.62 : 1); if (dark) this.hole.material.uniforms.sky.value = cube;
    this.sun.color.set(dark ? s.rim : s.key); this.hemi.color.set(s.rim); this.hemi.groundColor.set(s.low); this.shine.uniforms.tint.value.set(s.crystal); this.glow = 0.75 + 0.5 * light; return s;
  }

  // ------------------------------------------------------------ every frame
  setSize(w, h, px) { const k = px > 1 ? 0.5 : 1; this.rt.setSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); this.u.px.value = Math.max(1, px * k) * 1.05; }
  /** for a picture of w x h pixels, k times as sharp as the screen */
  exact(w, h, k) { this.rt.setSize(w, h); this.u.px.value = Math.max(1, k) * 1.05; }
  render(camera, moving) {
    const now = performance.now(), dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; if (moving) this.t += dt; const t = (this.u.t.value = this.t), c = this.camera, r = this.r;
    this.u.beat.value = TIME.uPlay.value ? Math.exp(-(TIME.uT.value % 4) * 0.8) : 0.35;
    c.position.copy(camera.position); c.quaternion.copy(camera.quaternion); c.fov = camera.fov; c.aspect = camera.aspect; c.view = camera.view; c.updateProjectionMatrix();
    // the desk floats: everything around it sways and bobs slowly, as if you drift along with it
    this.root.rotation.set(Math.sin(t * 0.13) * 0.02, Math.sin(t * 0.08) * 0.045, Math.sin(t * 0.1 + 1) * 0.026); this.root.position.y = Math.sin(t * 0.42) * 0.3; this.far.rotation.set(this.root.rotation.x, this.root.rotation.y + t * 0.0016, this.root.rotation.z); this.far.position.copy(c.position);
    this.ball.rotation.z = t * 0.012; this.disc.rotation.z = -t * 0.05; this.moon.position.set(PLANET.at.x - 66 - 5 * Math.cos(t * 0.02), 27, -118 + 6 * Math.sin(t * 0.02)); this.moon.rotation.y = t * 0.02;
    if (this.dark) { this.moon.position.set(8 - 4 * Math.cos(t * 0.02), 15, -118); this.hole.material.uniforms.turn.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(this.far.rotation).invert()); }
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(0, 0, 0), s = V(0, 0, 0); for (const { m, list } of this.drift) { list.forEach((o, i) => { const a = o.a + t * 0.0035 * (20 / o.d); p.set(Math.sin(a) * o.d, o.y + Math.sin(t * 0.22 + o.f) * 0.35, Math.cos(a) * o.d); q.setFromAxisAngle(o.q, o.f + t * o.w); m.setMatrixAt(i, M.compose(p, q, s.setScalar(o.k))); }); m.instanceMatrix.needsUpdate = true; }
    const lap = t % 11, n = Math.floor(t / 11), k = lap / 1.3; this.tail.visible = k < 1; if (k < 1) { const rnd = dice(n * 7919 + 5); rnd(); const a = (rnd() - 0.5) * 2.4, e = 0.1 + rnd() * 0.3, at = V(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)), dir = V(rnd() < 0.5 ? -1 : 1, -0.25 - 0.4 * rnd(), 0.2).projectOnPlane(at).normalize(); this.tail.position.copy(at).multiplyScalar(400).addScaledVector(dir, (k - 0.5) * 190); this.tail.quaternion.setFromRotationMatrix(M.makeBasis(dir, at.clone().cross(dir), at)); this.tail.scale.set(70, 1.5, 1); this.tail.material.uniforms.k.value = Math.sin(k * Math.PI); }
    const auto = r.autoClear, sh = r.shadowMap.autoUpdate; r.autoClear = true; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.rt); r.render(this.scene, c); r.autoClear = auto; r.shadowMap.autoUpdate = sh;
  }
}
