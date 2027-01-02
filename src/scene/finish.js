// What things are made of. Every part of a device says how it is finished: textured plastic, rubber, a glossy key, brushed
// metal, wood or see-through plastic. Nothing is a picture: the texture comes from noise in the shader, measured in real
// millimetres, so it is there when you come close and fades into plain roughness from further away.
import * as THREE from 'three';

const PLAIN = 0, BRUSHED = 1, WOOD = 2, CLEAR = 3, BOARD = 4;
/** how used everything looks: 0 = fresh out of the box, 1 = years on the road. All materials share it. */
export const WEAR = { value: 0.3 };
/** [roughness, metal, texture (for see-through parts: how much they hide), kind] */
export const FINISH = {
  case: [0.56, 0, 0.6, PLAIN], satin: [0.4, 0, 0.14, PLAIN], soft: [0.62, 0, 0.1, PLAIN], rubber: [0.84, 0, 0.3, PLAIN], gloss: [0.15, 0, 0, PLAIN],
  metal: [0.24, 0.92, 0, PLAIN], brushed: [0.34, 0.9, 0.6, BRUSHED], wood: [0.42, 0, 0.5, WOOD],
  clear: [0.05, 0, 0.1, CLEAR], board: [0.36, 0, 0.5, BOARD], frost: [0.3, 0, 0.3, CLEAR], smoke: [0.18, 0, 0.44, CLEAR], glass: [0.06, 0, 0.03, CLEAR],
};
/** the same as four bytes per corner, for parts that share one mesh */
export const bytes = (f) => FINISH[f].map((v, i) => Math.round((i === 3 ? v / 8 : v) * 255));
/** does a colour look like wood? */
export const woody = (c) => { const { r, g, b } = new THREE.Color(c); return r > g * 1.3 && g > b * 1.2 && g > r * 0.16 && r < 0.62; };

// How that changes a material. It works on every kind: what shines gets duller, matt plastic gets a shine where it is touched.
const WORN = /* glsl */`float fDull = 0.;
	if ( uWear > .005 ) {
		vec3 wN = normalize( vNormal ), wO = abs( transpose( mat3( normalize( vTurn[ 0 ] ), normalize( vTurn[ 1 ] ), normalize( vTurn[ 2 ] ) ) ) * wN ); vec2 wP = wO.y > max( wO.x, wO.z ) ? vAt.xz : wO.x > wO.z ? vAt.zy + 300. : vAt.xy + 700.;
		float wFar = 1. - smoothstep( .8, 2.6, fWide ), wBig = fNoise( vAt * .02 + 3. ).x, wMid = fNoise( vAt * .13 + 8. ).x;
		// edges: where the surface bends outwards within a few millimetres the finish has been rubbed off
		vec3 wX = dFdx( wN ), wY = dFdy( wN ); float bend = length( vec2( length( wX ), length( wY ) ) ) / max( fWide, .02 ), out_ = dot( wX, dFdx( - vViewPosition ) ) + dot( wY, dFdy( - vViewPosition ) );
		float edge = smoothstep( .1, .45, bend ) * step( 0., out_ ) * ( 1. - smoothstep( .7, 2., fWide ) ) * smoothstep( .75 - 1.1 * uWear, 1.1 - 1.05 * uWear, .5 + .5 * ( wMid * .55 + fNoise( vAt * .5 ).x * .3 + wBig * .4 ) );
		if ( edge > 0. ) { float bare = step( .1, fin.y ) * step( fin.y, .85 ); diffuseColor.rgb = mix( diffuseColor.rgb, bare > .5 ? vec3( .62 ) : fin.w > 1.5 ? min( vec3( 1. ), diffuseColor.rgb * 1.5 + .03 ) : diffuseColor.rgb * 1.25 + .055, edge * .8 ); metalnessFactor = mix( metalnessFactor, .95, edge * bare ); roughnessFactor = mix( roughnessFactor, .3, edge * .7 ); }
		if ( wFar > 0. ) {
			float line = max( wScratch( wP, 46., uWear * .75, fWide ), max( wScratch( wP * mat2( .8, .6, - .6, .8 ) + 19., 23., uWear * uWear * .8, fWide ), wScratch( wP * mat2( .6, - .8, .8, .6 ) + 77., 105., uWear * .8, fWide ) ) ) * wFar;
			diffuseColor.rgb += line * ( .035 + .1 * ( 1. - diffuseColor.rgb ) * ( fin.w > 3.5 ? .3 : 1. ) ) * ( .4 + .6 * uWear ); roughnessFactor = mix( roughnessFactor, .6, line * .6 );
			float print = max( wPrint( wP + 11., 34., uWear * .62, fWide ), wPrint( wP * mat2( .9, .44, - .44, .9 ) + 57., 61., uWear * .8, fWide ) ) * wFar; roughnessFactor = mix( roughnessFactor, fin.x < .3 ? .42 : .27, print * .62 ); fDull += line * .3 + print * .25;
		}
		float touched = smoothstep( .05, .6, wBig * .7 + wMid * .3 ); roughnessFactor = mix( roughnessFactor, mix( .34, roughnessFactor, .45 ), touched * uWear * .75 * step( .3, fin.x ) ); // polished by hands
		float up = smoothstep( .5, .93, dot( wN, ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz ) ), dust = up * uWear * ( .45 + .55 * wMid * wMid - .5 * touched + .25 * fNoise( vAt * .5 + 31. ).x ); // and dust on whatever faces up
		if ( dust > 0. ) { vec2 g = wP / 1.3, c = floor( g ), h = wHash( c + 5. ), d = g - c - .2 - .6 * h; float speck = step( h.y, .05 + .16 * uWear ) * ( 1. - smoothstep( .05, .11 + fWide * .6, length( d * vec2( 1., .5 + h.x ) ) ) ) * ( 1. - smoothstep( .25, 1., fWide ) ); dust = min( 1., max( 0., dust ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .36, .335, .3 ), min( .8, dust * .17 + speck * up * .42 ) ); roughnessFactor = mix( roughnessFactor, .92, dust * .42 ); metalnessFactor *= 1. - dust * .3; fDull += dust * .5; }
		if ( fin.w > 3.5 && uWear > .4 && wO.y > .8 ) { // and someone put a mug down without a coaster
			for ( int i = 0; i < 2; i ++ ) { vec2 q = vAt.xz - ( i == 0 ? vec2( - 395., 265. ) : vec2( 452., 205. ) ); float r = length( q ), a = atan( q.y, q.x ), ring = ( 1. - smoothstep( 1.2, 3., abs( r - 40. - fNoise( vec3( q * .05, float( i ) ) ).x ) ) ) * smoothstep( - .35, .5, sin( a + float( i ) * 2. ) + fNoise( vec3( q * .09, 4. ) ).x * .6 ); diffuseColor.rgb *= 1. - ring * .3 * smoothstep( .4, .8, uWear ) * vec3( .8, 1., 1.15 ); }
		}
		roughnessFactor = clamp( roughnessFactor, .05, 1. );
	}`;

const noise = /* glsl */`
float fHash( vec3 p ) { p = fract( p * .3183099 + .1 ) * 17.; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
vec4 fNoise( vec3 x ) { // value from -1 to 1, and its slope
	vec3 i = floor( x ), w = x - i, u = w * w * ( 3. - 2. * w ), du = 6. * w * ( 1. - w );
	float a = fHash( i ), b = fHash( i + vec3( 1, 0, 0 ) ), c = fHash( i + vec3( 0, 1, 0 ) ), d = fHash( i + vec3( 1, 1, 0 ) ), e = fHash( i + vec3( 0, 0, 1 ) ), f = fHash( i + vec3( 1, 0, 1 ) ), g = fHash( i + vec3( 0, 1, 1 ) ), h = fHash( i + vec3( 1 ) );
	float k1 = b - a, k2 = c - a, k3 = e - a, k4 = a - b - c + d, k5 = a - c - e + g, k6 = a - b - e + f, k7 = - a + b + c - d + e - f - g + h;
	return vec4( 2. * ( a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z ) - 1., 2. * du * vec3( k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z, k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x, k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y ) );
}`;
// Traces of use, in millimetres on the surface itself. Every kind has its own grid of cells with at most one of it in each cell.
const use = /* glsl */`
uniform float uWear;
vec2 wHash( vec2 p ) { vec3 q = fract( p.xyx * vec3( .1031, .1030, .0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.xx + q.yz ) * q.zy ); }
/** hairlines: how much of one there is here */
float wScratch( vec2 p, float size, float many, float wide ) {
	vec2 c = floor( p / size ), h = wHash( c + size ), g = wHash( c * 1.7 + 41. + size ); if ( h.x > many ) return 0.;
	vec2 q = p - ( c + .5 ) * size; float a = ( g.x - .5 ) * 2.2 + step( .7, g.y ) * 1.57, l = size * ( .16 + .28 * h.y ); vec2 d = vec2( cos( a ), sin( a ) ), n = vec2( - d.y, d.x ); float t = dot( q, d ), u = dot( q, n ) - ( g.y - .5 ) * size * .2 + t * t * ( h.y - .5 ) * .5 / size;
	float w = .045 + .06 * g.x; return ( 1. - smoothstep( w, w + max( .04, wide ), abs( u ) ) ) * min( 1., 2.4 * w / max( wide, .01 ) ) * smoothstep( l, l * .5, abs( t ) );
}
/** fingerprints, with their ridges when you are very close */
float wPrint( vec2 p, float size, float many, float wide ) {
	vec2 c = floor( p / size ), h = wHash( c + 7. ), g = wHash( c + 71. ); if ( h.x > many ) return 0.;
	vec2 q = p - ( c + .5 ) * size - ( g - .5 ) * size * .45; float a = h.y * 1.4 - .7; q = vec2( q.x * cos( a ) + q.y * sin( a ), q.y * cos( a ) - q.x * sin( a ) ); float r = length( q / vec2( 7., 10. ) ); if ( r > 1. ) return 0.;
	float ridge = .5 + .5 * sin( length( q * vec2( 1.25, .8 ) + vec2( 0., 2. ) + .5 * sin( q.yx * .7 + g * 6. ) ) * 11. ), near = 1. - smoothstep( .12, .4, wide ); return smoothstep( 1., .55, r ) * mix( .5, ridge, near ) * ( .5 + .5 * g.y );
}`;

/** parts: every corner has its own finish; coat: one finish for all of it; paint: the bare colour of a printed panel, what differs from it is ink; unit: how many millimetres one unit is */
export function finish(m, { parts, coat = 'case', paint, unit = 1, see } = {}) {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey.call(m), F = typeof coat === 'string' ? FINISH[coat] : coat;
  const own = { uCoat: { value: new THREE.Vector4(...F) }, uUnit: { value: unit }, uWear: WEAR, uPaint: { value: new THREE.Vector3(-1, -1, -1) } }; if (paint) { const c = new THREE.Color(paint); own.uPaint.value.set(c.r, c.g, c.b); }
  m.onBeforeCompile = function (s, r) {
    was.call(this, s, r); Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${parts ? 'attribute vec4 fin; varying vec4 vFin;' : ''} uniform float uUnit; varying vec3 vAt; flat varying mat3 vTurn;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${parts ? 'vFin = vec4( fin.xyz, floor( fin.w * 8. + .5 ) );' : ''} vAt = position * uUnit; vTurn = normalMatrix;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${parts ? 'varying vec4 vFin;' : 'uniform vec4 uCoat;'} uniform vec3 uPaint; varying vec3 vAt; flat varying mat3 vTurn; ${noise} ${see ? '' : use}`)
      .replace('#include <metalnessmap_fragment>', /* glsl */`#include <metalnessmap_fragment>
	vec4 fin = ${parts ? 'vFin' : 'uCoat'}; vec3 fSlope = vec3( 0. ); float fWide = length( fwidth( vAt ) ); // millimetres per pixel
	roughnessFactor = fin.x; metalnessFactor = fin.y;
	${paint ? 'vec3 fInk3 = abs( diffuseColor.rgb - uPaint ); float fInk = smoothstep( .006, .05, max( fInk3.x, max( fInk3.y, fInk3.z ) ) ); roughnessFactor = mix( roughnessFactor, .36, fInk ); metalnessFactor *= 1. - fInk; fin.z *= 1. - .8 * fInk;' : ''}
	float fWear = fNoise( vAt * .045 ).x * .65 + fNoise( vAt * .17 + 5. ).x * .35; // where hands have been
	roughnessFactor = clamp( roughnessFactor * ( 1. + .22 * fWear ) + .05 * smoothstep( .1, .7, fWear ), .05, 1. );
	${see ? 'float fDull = 0.;' : WORN}
	if ( fin.w > 3.5 ) { // a desk top: the pictures have the grain, this adds the finest pores and the sawn ends
		roughnessFactor *= diffuseColor.a / .4; float near = 1. - smoothstep( .12, .5, fWide ); vec3 o = transpose( mat3( normalize( vTurn[ 0 ] ), normalize( vTurn[ 1 ] ), normalize( vTurn[ 2 ] ) ) ) * normalize( vNormal );
		if ( abs( o.x ) > .75 ) { vec2 q = vec2( mod( vAt.z, 120. ) - 60., vAt.y * 1. ); float id = floor( vAt.z / 120. ), ring = length( q - vec2( 20. * sin( id * 9. ), - 46. - 20. * cos( id * 5. ) ) ); diffuseColor.rgb *= .72 + .1 * sin( ring * 2.1 + fNoise( vAt * .1 ).x * 2. ); roughnessFactor += .16; }
		else if ( near > 0. ) { vec4 a = fNoise( vAt * vec3( .04, 1.9, 1.9 ) ), b = fNoise( vAt * vec3( .025, .7, .7 ) + 7. ); float pore = smoothstep( .35, .8, a.x ) * near; diffuseColor.rgb *= 1. + ( .05 * b.x + .04 * a.x ) * near - .2 * pore; fSlope += ( a.yzw * vec3( .04, 1.9, 1.9 ) * .03 + b.yzw * vec3( .025, .7, .7 ) * .05 ) * near; roughnessFactor += .1 * pore; }
	} else if ( fin.w < .5 ) { // the fine grain of a mould, and the soft ripple of paint
		float near = fin.z * ( 1. - smoothstep( .09, .32, fWide ) ), mid = fin.z * ( 1. - smoothstep( .35, 1.1, fWide ) );
		if ( near > .01 ) fSlope += fNoise( vAt * 2.3 ).yzw * near * .17; if ( mid > .01 ) fSlope += fNoise( vAt * .8 + 9. ).yzw * mid * .07;
	} else if ( fin.w < 1.5 ) { // brushed: long thin scratches from side to side
		float near = 1. - smoothstep( .08, .3, fWide ), mid = 1. - smoothstep( .5, 1.6, fWide ); vec4 a = fNoise( vAt * vec3( .05, 5., 5. ) ), b = fNoise( vAt * vec3( .02, .9, .9 ) + 4. );
		fSlope += a.yzw * vec3( .02, 1., 1. ) * .16 * fin.z * near + b.yzw * vec3( .02, 1., 1. ) * .05 * fin.z * mid; roughnessFactor = clamp( roughnessFactor + ( a.x * .07 * near + b.x * .09 * mid ) * fin.z, .08, 1. );
	} else if ( fin.w < 2.5 ) { // wood: rings cut lengthwise, darker pores, a coat of lacquer
		float ring = fNoise( vAt * vec3( .3, .3, .012 ) ).x, line = sin( ( vAt.y * .5 + vAt.x * .35 + ring * 5. ) * 2. ), pore = fNoise( vAt * vec3( 2.6, 2.6, .1 ) ).x * ( 1. - smoothstep( .15, .5, fWide ) );
		diffuseColor.rgb *= 1. + fin.z * ( .34 * line + .3 * ring - .5 * max( 0., pore ) ); roughnessFactor += .12 * max( 0., pore ) + .05 * line;
	}`)
      .replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
	if ( fSlope != vec3( 0. ) ) { vec3 g = mat3( normalize( vTurn[ 0 ] ), normalize( vTurn[ 1 ] ), normalize( vTurn[ 2 ] ) ) * fSlope; normal = normalize( normal - g + normal * dot( normal, g ) ); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n\tmaterial.clearcoatRoughness = clamp( material.clearcoatRoughness + fDull * .6, .03, 1. ); material.clearcoat *= 1. - .6 * min( 1., fDull );\n#endif');
    if (see) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', /* glsl */`
	float through = pow( 1. - min( .98, fin.z ), 1. / max( .22, abs( dot( normal, geometryViewDir ) ) ) ); // seen at an angle there is more plastic in the way
	vec3 carried = vec3( 0. ); float edge = smoothstep( .06, .1, fin.z ) * ( 1. - smoothstep( .15, .25, fin.z ) ); // clear plastic leads the light that falls on it to its edges: the sides glow in its own colour
	if ( edge > 0. ) {
		carried = irradiance;
		#if NUM_DIR_LIGHTS > 0
		carried += directionalLights[ 0 ].color * max( 0., dot( normalize( vTurn[ 1 ] ), directionalLights[ 0 ].direction ) ) * sunThrough( geometryPosition ) * .6;
		#endif
		float flat4 = dot( normal, normalize( vTurn[ 1 ] ) ); flat4 *= flat4; carried *= diffuseColor.rgb * RECIPROCAL_PI * edge * ( 1. - flat4 * flat4 ) * .42;
	}
	gl_FragColor = vec4( carried + totalDiffuse * ( 1. - through ) + totalSpecular * ( fin.z < .1 ? .4 : .7 ) + totalEmissiveRadiance, 1. - through );`); // what shines on top is not see-through; the glass of a screen has a coating against that
  };
  m.customProgramCacheKey = () => `${key}|finish ${[parts, !!paint, see].map(Number)}`; return m;
}

/** see-through: hides little of what is behind it, but shines as brightly as any plastic */
export const seeThrough = (o, f) => finish(new THREE.MeshStandardMaterial({ ...o, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), { ...f, see: true });
/** coloured plastic also takes its colour out of the light that comes through: drawn just before the plastic itself */
export const filter = () => {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4( pow( diffuseColor.rgb, vec3( .8 ) ), 1. );'); }; return m;
};
/** see-through plastic gives half a shadow: every other dot of a full one, blurred together. Part of the class, because a copy of a device forgets a material set by hand. */
const shade = new THREE.MeshDepthMaterial(); shade.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('void main() {', 'void main() {\n  if ( mod( floor( gl_FragCoord.x ) + floor( gl_FragCoord.y ), 2. ) < .5 ) discard;'); };
export class Hull extends THREE.Mesh { get isHull() { return true; } get customDepthMaterial() { return shade; } set customDepthMaterial(_) {} }
