// Sunlight falls in through a window. Nobody sees the window itself: for every spot in the room the sun's rays are followed
// back to it, and it only says how much light comes through there. So the edges stay sharp in a room of any size, and get
// softer the further the light has come. With a window of your own on a wall (models/window.js) it comes through that one. The materials share these values; they only count while the studio itself is drawn.
import * as THREE from 'three';

/** what the sun shines through */
export const WINDOWS = { none: 'Open', panes: 'Window', blinds: 'Blinds', leaves: 'Leaves' };
const KIND = { panes: 1, blinds: 2, leaves: 3 };
/** height of the window, size of a pane, and how far it is from the middle of the desks, in metres */
const HIGH = 2.05, PANE = 0.86, AWAY = 2.6;

// plain arrays of numbers: three.js copies anything else for every material
const HOLES = 4, frame = new Float32Array(16), pane = new Float32Array(4), hole = new Float32Array(HOLES * 4), shared = { sunFrame: { value: frame }, sunPane: { value: pane }, sunHole: { value: hole } };
/** how light it is outside, for what you see through a window: 0 = night, 1 = bright day */
export const SKY = { value: 0.6, scene: null /* the studio itself */ };
for (const k of ['standard', 'physical']) Object.assign(THREE.ShaderLib[k].uniforms, shared);

const C = THREE.ShaderChunk, was = 'getDirectionalLightInfo( directionalLight, directLight );';
/** how much sun gets through the window to a spot, for other shaders too: add `sunlit` to their uniforms and draw between open() and close() */
export const sunlit = shared, THROUGH = /* glsl */`
uniform mat4 sunFrame; // from what the camera sees to: across the window, up the window, metres of sunray in between
uniform vec4 sunPane; // kind, how many windows, size of a pane
uniform vec4 sunHole[ 4 ]; // middle across and up, half the width, half the height
float sunEdge( float x, float h, float s ) { return smoothstep( - s, s, h - abs( x ) ); }
float sunBars( float x, float size, float bar, float s ) { return smoothstep( bar - s, bar + s, ( .5 - abs( fract( x / size ) - .5 ) ) * size ); }
float sunSlats( float x, float s ) { const float P = .075, D = .56; float a = ( x - s ) / P, b = ( x + s ) / P; return ( ( floor( b ) + min( fract( b ) / D, 1. ) ) - ( floor( a ) + min( fract( a ) / D, 1. ) ) ) * P / ( 2. * s ); }
vec2 sunHash( vec2 p ) { vec3 q = fract( p.xyx * vec3( .1031, .1030, .0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.xx + q.yz ) * q.zy ); }
/** a layer of leaves: one in most cells, each turned its own way */
float sunLeaves( vec2 p, float size, float s ) {
	vec2 c = floor( p / size - .5 ); float open = 1.;
	for ( int i = 0; i < 4; i ++ ) {
		vec2 k = c + vec2( i & 1, i >> 1 ), h = sunHash( k + size * 91. ); if ( h.x > .8 ) continue;
		float t = h.y * 6.2832; vec2 d = p / size - k - .5 - .2 * ( h - .5 ); d = vec2( d.x * cos( t ) + d.y * sin( t ), d.y * cos( t ) - d.x * sin( t ) );
		float r = abs( d.y ) - ( .13 + .12 * h.x ) * ( 1. - 3.1 * d.x * d.x ), e = s / size; open *= 1. - ( 1. - smoothstep( - e, e, r ) ) * min( 1., .6 / ( e + .3 ) );
	}
	return open;
}
float sunWindow( vec2 c, vec4 w, float s ) {
	float o = sunEdge( c.x, w.z, s ) * sunEdge( c.y, w.w, s ); if ( o <= 0. ) return 0.; vec2 p = c + w.zw; float a = 2. * w.z / max( 1., floor( 2. * w.z / sunPane.z + .5 ) );
	if ( sunPane.x < 1.5 ) return o * sunBars( p.x, a, .032, s ) * sunBars( p.y, w.w, .032, s );
	if ( sunPane.x < 2.5 ) return o * sunBars( p.x, a * 1.5, .012, s ) * sunSlats( p.y, s * .6 );
	return o * sunLeaves( p, .19, s * .8 ) * sunLeaves( p + 7.3, .15, s ) * sunLeaves( p.yx + 3.1, .3, s * 2.6 );
}
float sunThrough( vec3 at ) {
	if ( sunPane.x < .5 ) return 1.; vec3 q = ( sunFrame * vec4( at, 1. ) ).xyz; float s = .005 + .0042 * max( 0., q.z ), o = 0.;
	for ( int i = 0; i < 4; i ++ ) { if ( float( i ) >= sunPane.y ) break; o = max( o, sunWindow( q.xy - sunHole[ i ].xy, sunHole[ i ], s ) ); }
	return o;
}`;
C.lights_pars_begin += `
#if NUM_DIR_LIGHTS > 0
${THROUGH}
#endif`;
if (!C.lights_fragment_begin.includes(was)) console.warn('The window light needs another look: this version of three.js has another sun.');
C.lights_fragment_begin = C.lights_fragment_begin.replace(was, `${was}
		#if UNROLLED_LOOP_INDEX == 0
		directLight.color *= sunThrough( geometryPosition );
		#endif`);

export class Daylight {
  /** `sun` has to be the first sun in the scene */
  constructor(scene, sun) {
    SKY.scene = scene; this.sun = sun; this.kind = 0; this.aim = new THREE.Vector3(); this.half = [1, HIGH / 2]; const M = new THREE.Matrix4(), d = new THREE.Vector3();
    scene.onBeforeRender = (r, s, camera) => {
      if (!this.kind) return; d.copy(sun.position).sub(sun.target.position); if (this.own) { // along the sunray to the wall the windows are in
        const { n: [nx, nz], u: [ux, uz], far } = this.own; d.normalize(); const c = 1 / Math.max(0.05, d.x * nx + d.z * nz), s = (d.x * ux + d.z * uz) * c, h = d.y * c;
        M.set(ux - s * nx, 0, uz - s * nz, s * far, -h * nx, 1, -h * nz, h * far, -c * nx, 0, -c * nz, c * far, 0, 0, 0, 1).multiply(camera.matrixWorld); frame.set(M.elements); this.open(); return;
      }
      const flat = Math.hypot(d.x, d.z) || 1, hx = d.x / flat, hz = d.z / flat, up = d.y / flat, rise = Math.hypot(1, up), A = this.aim;
      M.set(hz, 0, -hx, A.z * hx - A.x * hz, -hx * up, 1, -hz * up, (A.x * hx + A.z * hz) * up - A.y, -hx * rise, 0, -hz * rise, (AWAY + A.x * hx + A.z * hz) * rise, 0, 0, 0, 1).multiply(camera.matrixWorld);
      frame.set(M.elements); this.open();
    };
    scene.onAfterRender = () => this.close(); // the device viewer and the showroom have a sun of their own
  }
  open() { const L = this.own?.holes || [[0, 0, ...this.half]]; pane.set([this.own?.kind || this.kind, L.length, this.own ? 0.6 : PANE]); hole.set(L.flat()); }
  close() { pane[0] = 0; }
  /** kind: one of WINDOWS; x, z: what the middle of the window shines on; k: how much wider than one desk */
  set(kind, x, z, k = 1) { this.own = null; this.kind = KIND[kind] || 0; this.aim.set(x - 0.1, 0.9, z + 0.05); this.half[0] = (Math.round(3 * k) * PANE) / 2; }
  /** windows of your own, all in one wall. n: which way is out, u: which way x runs along the wall, far: how far out the wall is, holes: [x, height, half the width, half the height] */
  through(own) { this.own = { ...own, holes: own.holes.slice(0, HOLES), kind: KIND[own.kind] }; this.kind = 1; }
}
/** the four walls for through(): out, along, and where they stand in the room sp */
export const FACING = { back: [[0, -1], [1, 0], (sp) => -sp.zw], left: [[-1, 0], [0, -1], (sp) => -sp.l], right: [[1, 0], [0, 1], (sp) => sp.r], front: [[0, 1], [-1, 0], (sp) => sp.f] };
/** where the sun has to be for its light to come through window w and land on the desks at x, z: [x, y, z] from there */
export function sunFor(w, sp, x, z) {
  const [[nx, nz], [ux, uz], at] = FACING[w.wall], far = at(sp) - (x * nx + z * nz), side = w.x - (x * ux + z * uz), a = Math.min(0.95, Math.max(-0.95, Math.atan2(side, Math.max(0.1, far)))), el = Math.min(0.95, Math.max(0.3, Math.atan2(w.y - 0.8, Math.hypot(far, side)))), c = Math.cos(el) * 4.1;
  return [(nx * Math.cos(a) + ux * Math.sin(a)) * c, Math.sin(el) * 4.1, (nz * Math.cos(a) + uz * Math.sin(a)) * c];
}
