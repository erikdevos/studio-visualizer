// Light that comes back from the room. A wall, the floor and the ceiling each give off some of the daylight that falls on them,
// in their own colour: a red wall makes what stands next to it a little red. Strongest close by and on the side that faces it.
// The materials share these values; they only count while the studio itself is drawn.
import * as THREE from 'three';

const now = new Float32Array(24), set = new Float32Array(24); // for left, right, floor, ceiling, back and front: the colour of the light, and where it stands
for (const k of ['standard', 'physical']) THREE.ShaderLib[k].uniforms.roomLight = { value: now };
const C = THREE.ShaderChunk, was = 'vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );';
if (!C.lights_fragment_begin.includes(was)) console.warn('The light from the walls needs another look: this version of three.js adds its light up in another way.');
C.lights_pars_begin += /* glsl */`
uniform vec4 roomLight[ 6 ];
vec3 fromRoom( vec3 at, vec3 n ) {
	vec3 p = ( at - viewMatrix[ 3 ].xyz ) * mat3( viewMatrix ), N = inverseTransformDirection( n, viewMatrix ), sum = vec3( 0. ); // in the room itself
	for ( int i = 0; i < 6; i ++ ) { int a = i / 2; float d = abs( p[ a ] - roomLight[ i ].w ), to = ( i % 2 == 0 ? - .5 : .5 ) * N[ a ] + .5; sum += roomLight[ i ].rgb * to * to / ( 1. + 1.1 * d * d ); }
	return sum;
}`;
C.lights_fragment_begin = C.lights_fragment_begin.replace(was, `${was}\n\tirradiance += fromRoom( geometryPosition, geometryNormal );`);

/** sides: for each of the six [colour or null, where it stands]; light: colour of the daylight, k: how much there is */
export const setBounce = (sides, light, k) => sides.forEach(([c, at], i) => set.set(c ? [c.r * light.r * k, c.g * light.g * k, c.b * light.b * k, at] : [0, 0, 0, at], i * 4));
export const openBounce = () => now.set(set), closeBounce = () => now.fill(0);
