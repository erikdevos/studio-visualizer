// The floors. Each one is drawn once by the graphics card, from a few rules: where the planks or tiles lie, how high every spot
// is and how rough. That gives a picture with relief that repeats without a seam. Close by, the shader adds the finest grain,
// so a floor stays sharp when you walk over it. The sheen comes from the room around it, and with reflections on from gloss.js.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const H = 2.545584; // 18 blocks of 10 cm, laid at 45 degrees: after this the herringbone repeats
/** c: light and dark colour, kind: how it is laid, tile: size in metres after which it repeats, sw: the picture on its button */
const wood = (c, deg = 90) => `repeating-linear-gradient(${deg}deg, ${c[0]} 0 5px, ${c[1]} 5px 6px)`;
export const FLOORS = {
  oak: { name: 'Oak', kind: 'planks', c: ['#b08a5e', '#7b5735'], tile: [3.5, 2.4], rough: 0.44 },
  grey: { name: 'Grey', kind: 'planks', c: ['#a19c94', '#6d6862'], tile: [3.5, 2.4], rough: 0.5 },
  dark: { name: 'Dark', kind: 'planks', c: ['#4a3a30', '#221a16'], tile: [3.5, 2.4], rough: 0.38 },
  herring: { name: 'Herringbone', kind: 'herring', c: ['#b98f5f', '#7d5733'], tile: [H, H], rough: 0.4 },
  smoked: { name: 'Smoked', kind: 'herring', c: ['#6d4c37', '#33221a'], tile: [H, H], rough: 0.36 },
  concrete: { name: 'Concrete', kind: 'concrete', c: ['#a9a7a1', '#77756f'], tile: [3, 3], rough: 0.36 },
  terrazzo: { name: 'Terrazzo', kind: 'terrazzo', c: ['#dcd6ca', '#8d8377'], tile: [1.6, 1.6], rough: 0.24 },
  checker: { name: 'Checkered', kind: 'checker', c: ['#dedbd2', '#232426'], tile: [1.6, 1.6], rough: 0.22 },
  terra: { name: 'Terracotta', kind: 'terra', c: ['#bd7350', '#8a4a33'], tile: [2.4, 2.4], rough: 0.6 },
};
for (const f of Object.values(FLOORS)) f.sw = { planks: wood(f.c), herring: `${wood(f.c, 45)} 0 0/50% 100%, ${wood(f.c, 135)} 100% 0/50% 100%; background-repeat: no-repeat`, concrete: `linear-gradient(135deg, ${f.c})`, terrazzo: `radial-gradient(circle at 30% 35%, #8a4f3d 0 2px, transparent 2.5px), radial-gradient(circle at 68% 30%, #3e4a4a 0 1.5px, transparent 2px), radial-gradient(circle at 55% 72%, #b99a5c 0 2px, transparent 2.5px), ${f.c[0]}`, checker: `conic-gradient(${f.c[1]} 25%, ${f.c[0]} 0 50%, ${f.c[1]} 0 75%, ${f.c[0]} 0)`, terra: `repeating-linear-gradient(0deg, transparent 0 8px, #d8c6ae 8px 9px), repeating-linear-gradient(90deg, transparent 0 8px, #d8c6ae 8px 9px), ${f.c[0]}` }[f.kind];
/** the colour of a floor as a whole */
export const shade = (id) => { const [a, b] = (FLOORS[id] || FLOORS.oak).c.map((c) => new THREE.Color(c)); return a.lerp(b, id === 'checker' ? 0.5 : 0.4); };

const COMMON = /* glsl */`
uniform vec2 tile; uniform vec3 A, B; uniform float gloss, contrast; varying vec2 v;
float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec2 x, float s) { vec2 i = floor(x), f = x - i; f = f * f * (3. - 2. * f); return mix(mix(hash(vec3(i, s)), hash(vec3(i + vec2(1, 0), s)), f.x), mix(hash(vec3(i + vec2(0, 1), s)), hash(vec3(i + 1., s)), f.x), f.y); }
/* the same, but it repeats after n cells */
float loop(vec2 x, vec2 n, float s) { vec2 i = floor(x), f = x - i; f = f * f * (3. - 2. * f); vec2 a = mod(i, n), b = mod(i + 1., n); return mix(mix(hash(vec3(a, s)), hash(vec3(b.x, a.y, s)), f.x), mix(hash(vec3(a.x, b.y, s)), hash(vec3(b, s)), f.x), f.y); }
float cloud(vec2 u, float n, float s) { return loop(u * n, vec2(n), s) * .5 + loop(u * n * 2., vec2(n * 2.), s + 1.) * .27 + loop(u * n * 5., vec2(n * 5.), s + 2.) * .15 + loop(u * n * 13., vec2(n * 13.), s + 3.) * .08; }
/* one piece of wood. q: along and across, in metres, size: of the piece, id: which one. Gives how dark it is, and the relief of the grain */
vec2 timber(vec2 q, vec2 size, float id) {
  float bend = (noise(vec2(q.x * 2.1 + id * 31., q.y * 9. + id * 7.), 1.) - .5) * .05, y = q.y + bend, heart = (id - .2) * size.y * 1.6;
  float ring = .5 + .5 * sin((y - heart) * (y - heart) * 5200. * (.6 + .8 * fract(id * 7.)) + noise(vec2(q.x * 1.6 + id * 50., y * 20.), 2.) * 7.);
  float vein = noise(vec2(q.x * 5.1 + id * 90., y * 114.), 3.), fine = noise(vec2(q.x * 13. + id * 41., y * 420.), 4.), broad = noise(vec2(q.x * 1.7 + id * 9., y * 20.), 5.), pore = smoothstep(.72, .95, noise(vec2(q.x * 22. + id * 60., y * 640.), 6.));
  return vec2(vein * .34 + fine * .16 + broad * .24 + ring * .14 + (id - .5) * .42 + pore * .16 - .02, - ring * .35 - vein * .25 - pore * .6);
}
struct Spot { vec3 c; float high, rough, way; }; /* way: 0 = the grain runs along x, 1 = along y, .5 = no grain */
vec3 tone(float t) { return mix(A, B, clamp(t, 0., 1.)); }
float gap(float e, float w) { return smoothstep(w * .35, w, e); }
Spot piece(vec2 q, vec2 size, float id, float way) {
  vec2 e2 = min(q, size - q); float e = min(e2.x, e2.y), g = gap(e, .0026), lift = smoothstep(0., .006, e); vec2 t = timber(q, size, id), m = q / size - .5; Spot s;
  s.c = tone(t.x) * mix(.42, 1., g); s.way = way; s.rough = gloss * (.86 + .28 * fract(id * 13.)) * (1. + .22 * t.x) + .3 * (1. - g);
  s.high = lift * .0009 + t.y * .00007 + (fract(id * 17.) - .5) * .0011 * m.y * size.y / .2 + (fract(id * 23.) - .5) * .0011 * m.x - .0004 * m.y * m.y; /* no two pieces lie exactly level */
  return s;
}
Spot at(vec2 p) {
  Spot s; s.way = .5; vec2 u = p / tile;
#if KIND == 0
  float r = p.y / .2, row = mod(floor(r), 12.), x = p.x + hash(vec3(row, 3., 1.)) * 1.75, n = mod(floor(x / 1.75), 2.);
  return piece(vec2(mod(x, 1.75), fract(r) * .2), vec2(1.75, .2), hash(vec3(row, n, 5.)), 0.);
#elif KIND == 1
  vec2 g = vec2(p.x - p.y, p.x + p.y) * .70710678 / .1, c = floor(g), f = g - c; float d = mod(c.x - c.y, 12.); bool flat_ = d < 6.; float k = flat_ ? d : 11. - d;
  vec2 b = flat_ ? c - vec2(k, 0.) : c - vec2(0., k); float id = hash(vec3(mod(b.x + b.y, 36.), mod(b.x - b.y, 36.), flat_ ? 2. : 8.));
  return piece(flat_ ? vec2((k + f.x) * .1, f.y * .1) : vec2((k + f.y) * .1, f.x * .1), vec2(.6, .1), id, flat_ ? .25 : .75);
#elif KIND == 2
  float a = cloud(u, 4., 1.), b = cloud(u + .37, 9., 11.), grit = loop(u * 900., vec2(900.), 21.), pit = smoothstep(.93, .97, loop(u * 420., vec2(420.), 23.)) * step(.5, b); vec2 e2 = min(u, 1. - u) * tile; float cut = gap(min(e2.x, e2.y), .0035);
  float warp = (cloud(u, 5., 31.) - .5) * .16, line = abs(u.y - .31 - .1 * sin(u.x * 6.2832 + 1.) - warp), crack = (1. - smoothstep(.0002, .0009, line)) * smoothstep(.45, .6, loop(u * 3., vec2(3.), 37.));
  s.c = tone(.45 + (a - .5) * 1.05 + (b - .5) * .45) * (1. + (grit - .5) * .05) * mix(.45, 1., cut) * (1. - .22 * pit) * (1. - .35 * crack);
  s.rough = gloss * (.75 + 1. * b * a * 2.) + .35 * (1. - cut) + .2 * pit; s.high = cut * .003 - pit * .0003 - crack * .0004 + a * .0016 + b * .0003; return s;
#elif KIND == 3
  s.c = tone(.12 + .2 * cloud(u, 12., 3.)); s.rough = gloss;
  for (int l = 0; l < 3; l++) { float n = l == 0 ? 130. : l == 1 ? 62. : 30.; vec2 g = u * n, c = floor(g); float far = 9., next = 9., id = 0.;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), k = mod(c + o, n); vec2 d = c + o + vec2(hash(vec3(k, 1. + float(l))), hash(vec3(k, 4. + float(l)))) - g; float q = max(abs(d.x + d.y * .4), abs(d.y - d.x * .5)) + .25 * length(d); if (q < far) { next = far; far = q; id = hash(vec3(k, 7. + float(l))); } else next = min(next, q); }
    float show = step(l == 2 ? .62 : .45, id) * smoothstep(.05, .1, next - far) * (1. - smoothstep(.4, .46, far)); float w = fract(id * 57.);
    vec3 chip = w < .3 ? vec3(.93, .91, .87) : w < .5 ? vec3(.42, .4, .38) : w < .66 ? vec3(.57, .36, .28) : w < .82 ? vec3(.76, .66, .5) : w < .92 ? vec3(.3, .38, .37) : vec3(.18); s.c = mix(s.c, chip * (.92 + .16 * fract(id * 91.)), show); s.rough *= 1. - .12 * show; }
  s.high = cloud(u, 3., 9.) * .0007; return s;
#elif KIND == 4
  vec2 g = p / .4, c = mod(floor(g), 4.), f = fract(g); float odd = mod(c.x + c.y, 2.), id = hash(vec3(c, 2.)); vec2 e2 = min(f, 1. - f) * .4; float cut = gap(min(e2.x, e2.y), .0024), w = noise(f * 3. + id * 40., 3.) * 2. + noise(f * 7. + id * 20., 4.), turn = id * 6.28, along = f.x * cos(turn) + f.y * sin(turn), show = smoothstep(.3, .75, noise(f * 4. + id * 70., 8.)), vein = pow(1. - abs(sin((along + w * .2 + noise(f * 22. + id * 30., 9.) * .035 + id * 5.) * 5.)), 9.) * show * .8 + pow(1. - abs(sin((along * .6 - f.y * .5 + w * .28 + id * 9.) * 9.)), 16.) * (1. - show) * .5;
  s.c = odd > .5 ? B * (1. + .25 * noise(f * 9. + id * 9., 6.)) + vein * .2 : A * (.95 + .08 * noise(f * 5. + id * 9., 6.)) - vein * vec3(.16, .15, .13); s.c = mix(vec3(.38, .37, .35), s.c, cut);
  s.rough = gloss * (.85 + .3 * id) + .4 * (1. - cut); s.high = cut * .0012 + ((id - .5) * (f.x - .5) + (fract(id * 9.) - .5) * (f.y - .5)) * .0016; return s;
#elif KIND == 6
  float r = p.y / .12, row = floor(r), id = hash(vec3(row, 7., 3.)), shift = hash(vec3(row, 9., 2.)) * 2.4, x = mod(p.x + shift, 2.4); // a desk top: long staves glued side by side, hardly a seam
  vec2 q = vec2(x, fract(r) * .12); float ends = .5 - abs(x / 2.4 - .5), e = min(q.y, .12 - q.y), glue = smoothstep(.0001, .0009, e), fade = smoothstep(0., .06, ends); vec2 a = timber(q, vec2(2.4, .12), id), b = timber(q + vec2(2.4, 0.), vec2(2.4, .12), id), t = mix(mix(a, b, .5), x < 1.2 ? b : a, fade); // both ends run into each other
  float line = noise(vec2(q.x * 7. + id * 77., q.y * 760.), 8.), pore = smoothstep(.68, .92, noise(vec2(q.x * 13. + id * 33., q.y * 560.), 9.)) * fade; t += vec2((line - .5) * .3 * fade + pore * .3, - pore * .9 - line * .3); // fine lines and open pores
  s.c = tone((t.x - .24) * contrast + .3) * mix(.84, 1., glue); s.way = 0.; s.rough = gloss * (.82 + .5 * t.x) + .12 * (1. - glue); s.high = t.y * .00009 + (fract(id * 17.) - .5) * .00035 * (q.y / .12 - .5) - (1. - glue) * .00006; return s;
#else
  vec2 g = p / .3, c = mod(floor(g), 8.), f = fract(g); float id = hash(vec3(c, 2.)), edge = (noise(g * 9., 3.) - .5) * .003; vec2 e2 = min(f, 1. - f) * .3; float round_ = length(max(.014 - e2, 0.)), e = min(min(e2.x, e2.y), .014 - round_) + edge, cut = smoothstep(.0035, .0065, e);
  float a = cloud(u, 16., 5.), b = cloud(u, 7., 15.); s.c = mix(vec3(.78, .71, .61) * (.9 + .2 * a), tone(.35 + (id - .5) * .7 + (a - .5) * .9 + (b - .5) * .6), cut); s.rough = mix(.95, gloss * (.85 + .4 * a), cut);
  s.high = smoothstep(.003, .016, e) * .0026 + a * .0007 + ((id - .5) * (f.x - .5) + (fract(id * 9.) - .5) * (f.y - .5)) * .0016; return s;
#endif
}`;
const KINDS = ['planks', 'herring', 'concrete', 'terrazzo', 'checker', 'terra', 'board'], made = new Map(), SIZE = 2048;
/** the two pictures of a floor: its colour with how rough it is, and which way it faces with how the grain runs */
export const floorMaps = (r, id) => bake(r, id, FLOORS[id]);
/** the same for a desk top, from its light and dark colour; 2.4 m long and 1.2 m deep before it repeats */
let card = null; export const useCard = (r) => { card = r; };
export const boardMaps = ([a, b, contrast]) => bake(card, `board${a}${b}`, { kind: 'board', c: [a, b], tile: [2.4, 1.2], rough: 0.36, contrast, size: [4096, 2048] });
function bake(r, id, f) {
  if (made.has(id)) return made.get(id); const [SX, SY] = f.size || [SIZE, SIZE], raw = (c) => { const q = new THREE.Color(c).convertLinearToSRGB(); return new THREE.Vector3(q.r, q.g, q.b); }, was = r.getRenderTarget();
  const draw = (main) => {
    const t = new THREE.WebGLRenderTarget(SX, SY, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 16 });
    const q = new FullScreenQuad(new THREE.ShaderMaterial({ defines: { KIND: KINDS.indexOf(f.kind) }, uniforms: { tile: { value: new THREE.Vector2(...f.tile) }, A: { value: raw(f.c[0]) }, B: { value: raw(f.c[1]) }, gloss: { value: f.rough }, contrast: { value: f.contrast || 1 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `${COMMON} void main() { vec2 p = v * tile; ${main} }`, depthTest: false, depthWrite: false, blending: THREE.NoBlending }));
    r.setRenderTarget(t); q.render(r); q.material.dispose(); q.dispose(); t.texture.repeat.set(1 / f.tile[0], 1 / f.tile[1]); return t.texture;
  };
  const o = { map: draw('Spot s = at(p); gl_FragColor = vec4(pow(max(s.c, 0.), vec3(2.2)), clamp(s.rough, .08, 1.));'), normalMap: draw(`vec2 e = tile / vec2(${SX}., ${SY}.); float way = at(p).way; vec2 g = vec2(at(p + vec2(e.x, 0.)).high - at(p - vec2(e.x, 0.)).high, at(p + vec2(0., e.y)).high - at(p - vec2(0., e.y)).high) / (2. * e); gl_FragColor = vec4(normalize(vec3(-g, 1.)) * .5 + .5, way);`) };
  r.setRenderTarget(was); made.set(id, o); return o;
}

/** the material of the floor; `m` already has vRoom, its place in the room. gloss: see gloss.js */
export function floorMaterial(m, gloss) {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey.call(m);
  m.onBeforeCompile = function (s, r) {
    was.call(this, s, r); Object.assign(s.uniforms, gloss.uniforms);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${gloss.glsl}
float gHash( vec2 p ) { vec3 q = fract( p.xyx * vec3( .1031, .1030, .0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
vec3 gNoise( vec2 x ) { vec2 i = floor( x ), f = x - i, u = f * f * ( 3. - 2. * f ), d = 6. * f * ( 1. - f ); float a = gHash( i ), b = gHash( i + vec2( 1, 0 ) ), c = gHash( i + vec2( 0, 1 ) ), e = gHash( i + 1. ); return vec3( mix( mix( a, b, u.x ), mix( c, e, u.x ), u.y ), d * ( vec2( b - a, c - a ) + ( a - b - c + e ) * u.yx ) ); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = diffuseColor.a; // kept in the alpha of the picture')
      .replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
	{ // the finest grain, only when you are close
		vec2 q = vec2( vRoom.x, - vRoom.y ) * 1000.; float wide = length( fwidth( q ) ), way = texture2D( normalMap, vNormalMapUv ).a; vec2 g = vec2( 0. ); float n = 0.;
		if ( abs( way - .5 ) < .1 ) { float k = 1. - smoothstep( .3, 1.1, wide ); if ( k > 0. ) { vec3 a = gNoise( q * .9 ), b = gNoise( q * .31 + 7. ); g = ( a.yz * .9 + b.yz * .31 ) * .02 * k; n = ( a.x - .5 ) * .05 * k; } }
		else { float k = 1. - smoothstep( .25, .9, wide ), t = way * 3.14159265; if ( k > 0. ) { vec2 x = vec2( cos( t ), sin( t ) ), y = vec2( - x.y, x.x ), z = vec2( dot( q, x ) * .035, dot( q, y ) * 1.5 ); vec3 a = gNoise( z ), b = gNoise( z * vec2( .6, .37 ) + 9. ); g = y * ( a.z * 1.5 + b.z * .55 ) * .028 * k; n = - ( .5 * a.x + .5 * b.x - .5 ) * .2 * k; roughnessFactor += .12 * ( a.x - .5 ) * k; } }
		diffuseColor.rgb *= 1. + n; normal = normalize( normal - mat3( viewMatrix ) * vec3( g.x, 0., - g.y ) );
	}`)
      .replace('#include <opaque_fragment>', '\toutgoingLight += ( gloss > 0. ? glossy( vec3( vRoom.x, 0., vRoom.y ), normal, geometryViewDir, roughnessFactor ) : vec3( 0. ) ) - reflectedLight.indirectSpecular * ( gloss > 0. ? gloss : clamp( 1.1 - roughnessFactor, .4, .85 ) ); // without a real reflection the floor shines less, or it looks milky under the furniture\n\toutgoingLight += min( reflectedLight.directSpecular, vec3( 1.1 ) ) - reflectedLight.directSpecular; // the sun on lacquer is a glow, not a blinding spot\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => `${key}|floor`; return m;
}
/** lay the pictures in the room, so the pattern stays where it is when the room grows. l: left side, f: front side, w, d: size of the floor */
export const lay = (m, l, f, w, d) => { for (const t of [m.map, m.normalMap]) if (t) { const [a, b] = t.userData.tile ||= [t.repeat.x, t.repeat.y]; t.repeat.set(w * a, d * b); t.offset.set(l * a, -f * b); } };
