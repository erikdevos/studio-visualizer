// An LED strip shines as one even line, not as a row of bulbs. Three.js sends its area lights to the shaders as a middle
// with two half sides; here the long side is the line and the short one its thickness, and the sum below is that of a line.
// The diffuse part is exact (Heitz and Hill, "Linear-Light Shading with Linearly Transformed Cosines"), the shine is the
// spot on the line that reflects towards you. No lookup tables. Its shadows are worked out from boxes: the desk tops, and the
// gear, speakers and furniture as large as they are. That is exact enough for light this soft, and it needs no shadow map.
import * as THREE from 'three';

/** how far a strip reaches in metres */
const REACH = 2.6, BLOCKS = 20;
const blockAt = new Float32Array(BLOCKS * 4), blockBig = new Float32Array(BLOCKS * 4); for (const k of ['standard', 'physical']) Object.assign(THREE.ShaderLib[k].uniforms, { blockAt: { value: blockAt }, blockBig: { value: blockBig } });
/** what stands in the light: [x, y, z, turn, width, height, depth], the middle in metres, the ones that matter most first */
export const setBlocks = (list) => { blockBig.fill(0); list.slice(0, BLOCKS).forEach(([x, y, z, r, w, h, d], i) => { blockAt.set([x, y, z, r], i * 4); blockBig.set([w / 2, h / 2, d / 2, 1], i * 4); }); };
const C = THREE.ShaderChunk, was = '#define RE_Direct_RectArea		RE_Direct_RectArea_Physical', glsl = /* glsl */`
#if NUM_RECT_AREA_LIGHTS > 0
uniform vec4 blockAt[ ${BLOCKS} ], blockBig[ ${BLOCKS} ]; // middle and turn, half the size and whether it counts
/** how much of the line from a to b you see from P; all in the view */
float lineSeen( vec3 P, vec3 a, vec3 b ) {
	if ( blockBig[ 0 ].w < .5 ) return 1.; mat3 W = mat3( viewMatrix ); vec3 p = ( P - viewMatrix[ 3 ].xyz ) * W, from = a * W, to = b * W; float sum = 0., all = 0.;
	for ( int k = 0; k < 6; k ++ ) {
		vec3 d = mix( from, to, ( float( k ) + .5 ) / 6. ); float far = length( d ), weight = 1. / ( far * far + .01 ), shut = 0.;
		for ( int i = 0; i < ${BLOCKS}; i ++ ) { if ( blockBig[ i ].w < .5 ) break;
			float c = cos( blockAt[ i ].w ), s = sin( blockAt[ i ].w ); vec3 o = p - blockAt[ i ].xyz, r = blockBig[ i ].xyz; o.xz = vec2( c * o.x - s * o.z, s * o.x + c * o.z ); vec3 q = d; q.xz = vec2( c * q.x - s * q.z, s * q.x + c * q.z );
			vec3 in_ = abs( o ) - r; if ( max( in_.x, max( in_.y, in_.z ) ) < .004 ) continue; // a box does not shade itself
			vec3 m = 1. / ( q + vec3( 1e-5 ) ), n = m * o, w = abs( m ) * r, lo = - n - w, hi = - n + w; float t0 = max( max( lo.x, max( lo.y, lo.z ) ), .0 ), t1 = min( min( hi.x, min( hi.y, hi.z ) ), .985 );
			shut = max( shut, smoothstep( 0., .012 + .05 * t0, ( t1 - t0 ) * far ) ); if ( shut > .99 ) break;
		}
		sum += weight * ( 1. - shut ); all += weight;
	}
	return sum / all;
}
float lineA( float d, float l ) { return l / ( d * ( d * d + l * l ) ) + atan( l, d ) / ( d * d ); }
float lineB( float d, float l ) { return l * l / ( d * ( d * d + l * l ) ); }
void RE_Direct_Line( const in RectAreaLight light, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 Nc, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 a = light.position - light.halfWidth - P, b = light.position + light.halfWidth - P, ab = b - a, w = normalize( ab );
	float thick = length( light.halfHeight ), za = dot( a, N ), zb = dot( b, N );
	if ( za <= 0. && zb <= 0. ) return; // all of it is behind the surface
	vec3 near = a + ab * clamp( - dot( a, ab ) / dot( ab, ab ), 0., 1. ); float far = length( near ), fade = 1. - pow2( pow2( min( 1., far / ${REACH.toFixed(2)} ) ) ); if ( fade <= 0. ) return;
	vec3 color = light.color * fade * fade * lineSeen( P, a, b ), p = za < 0. ? mix( a, b, za / ( za - zb ) ) : a, q = zb < 0. ? mix( a, b, za / ( za - zb ) ) : b; // only the part above the surface
	float lp = dot( p, w ), lq = dot( q, w ); vec3 o = p - lp * w; float d = max( length( o ), thick );
	float sum = max( 0., ( lineA( d, lq ) - lineA( d, lp ) ) * dot( o, N ) + ( lineB( d, lq ) - lineB( d, lp ) ) * dot( w, N ) );
	reflectedLight.directDiffuse += color * sum * BRDF_Lambert( material.diffuseContribution );
	vec3 R = reflect( - V, N ); float rab = dot( R, ab ), t = clamp( ( dot( R, a ) * rab - dot( a, ab ) ) / max( 1e-5, dot( ab, ab ) - rab * rab ), 0., 1. );
	vec3 c = a + ab * t; float e = max( length( c ), thick ), k = pow2( material.roughness ), wide = min( length( ab ), 3.14 * e ); c = normalize( c );
	reflectedLight.directSpecular += color * saturate( dot( N, c ) ) * ( wide / ( e * e ) ) * ( k / ( k + .5 * wide / e ) ) * BRDF_GGX( c, V, N, material );
}
#endif
#define RE_Direct_RectArea		RE_Direct_Line`;
if (!C.lights_physical_pars_fragment.includes(was)) console.warn('The LED strip needs another look: this version of three.js has other area lights.');
C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace(was, glsl);

/** a line of light along x, `power` is per metre */
export const line = (color, power, length, thick = 0.02) => new THREE.RectAreaLight(color, power, length, thick);
