// Sunlight falls in through a window. Nobody sees the window itself: for every spot in the room the sun's rays are followed
// back to it, and it only says how much light comes through there. So the edges stay sharp in a room of any size, and get
// softer the further the light has come. The materials share these values; they only count while the studio itself is drawn.
import * as THREE from 'three';

/** what the sun shines through */
export const WINDOWS = { none: 'Open', panes: 'Window', blinds: 'Blinds', leaves: 'Leaves' };
const KIND = { panes: 1, blinds: 2, leaves: 3 };
/** height of the window, size of a pane, and how far it is from the middle of the desks, in metres */
const HIGH = 2.05, PANE = 0.86, AWAY = 2.6;

// plain arrays of numbers: three.js copies anything else for every material
const frame = new Float32Array(16), pane = new Float32Array(4), shared = { sunFrame: { value: frame }, sunPane: { value: pane } };
for (const k of ['standard', 'physical']) Object.assign(THREE.ShaderLib[k].uniforms, shared);

const C = THREE.ShaderChunk, was = 'getDirectionalLightInfo( directionalLight, directLight );';
/** how much sun gets through the window to a spot, for other shaders too: add `sunlit` to their uniforms and draw between open() and close() */
export const sunlit = shared, THROUGH = /* glsl */`
uniform mat4 sunFrame; // from what the camera sees to: across the window, up the window, metres of sunray in between
uniform vec4 sunPane; // kind, half the width, half the height, size of a pane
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
float sunThrough( vec3 at ) {
	if ( sunPane.x < .5 ) return 1.;
	vec3 q = ( sunFrame * vec4( at, 1. ) ).xyz; float s = .005 + .0042 * max( 0., q.z ), o = sunEdge( q.x, sunPane.y, s ) * sunEdge( q.y, sunPane.z, s ); if ( o <= 0. ) return 0.;
	vec2 p = q.xy + sunPane.yz;
	if ( sunPane.x < 1.5 ) return o * sunBars( p.x, sunPane.w, .032, s ) * sunBars( p.y, sunPane.z, .032, s );
	if ( sunPane.x < 2.5 ) return o * sunBars( p.x, sunPane.w * 1.5, .012, s ) * sunSlats( p.y, s * .6 );
	return o * sunLeaves( p, .19, s * .8 ) * sunLeaves( p + 7.3, .15, s ) * sunLeaves( p.yx + 3.1, .3, s * 2.6 );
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
    this.sun = sun; this.kind = 0; this.aim = new THREE.Vector3(); this.half = [1, HIGH / 2]; const M = new THREE.Matrix4(), d = new THREE.Vector3();
    scene.onBeforeRender = (r, s, camera) => {
      if (!this.kind) return; d.copy(sun.position).sub(sun.target.position); const flat = Math.hypot(d.x, d.z) || 1, hx = d.x / flat, hz = d.z / flat, up = d.y / flat, rise = Math.hypot(1, up), A = this.aim;
      M.set(hz, 0, -hx, A.z * hx - A.x * hz, -hx * up, 1, -hz * up, (A.x * hx + A.z * hz) * up - A.y, -hx * rise, 0, -hz * rise, (AWAY + A.x * hx + A.z * hz) * rise, 0, 0, 0, 1).multiply(camera.matrixWorld);
      frame.set(M.elements); this.open();
    };
    scene.onAfterRender = () => this.close(); // the device viewer and the showroom have a sun of their own
  }
  open() { pane.set([this.kind, ...this.half, PANE]); }
  close() { pane[0] = 0; }
  /** kind: one of WINDOWS; x, z: what the middle of the window shines on; k: how much wider than one desk */
  set(kind, x, z, k = 1) { this.kind = KIND[kind] || 0; this.aim.set(x - 0.1, 0.9, z + 0.05); this.half[0] = (Math.round(3 * k) * PANE) / 2; }
}
