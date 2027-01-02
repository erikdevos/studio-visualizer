// Reflections on the floor, for High quality and photo mode. The room is drawn once more, as seen from below the floor, and the
// floor shows that picture: sharp where something touches it and softer the further away it is, as on real lacquer.
import * as THREE from 'three';

export class Gloss {
  constructor() {
    this.rt = null; this.cam = new THREE.PerspectiveCamera(); this.M = new THREE.Matrix4(); this.uniforms = { gloss: { value: 0 }, glossAt: { value: this.M }, glossy_: { value: null }, glossDeep: { value: null }, glossEye: { value: new THREE.Vector4() }, glossWide: { value: 1 } };
    this.glsl = /* glsl */`
uniform float gloss; uniform mat4 glossAt; uniform sampler2D glossy_; uniform highp sampler2D glossDeep; uniform float glossWide; uniform vec4 glossEye; // near, far, size on screen, another pattern of samples
vec3 glossy( vec3 at, vec3 n, vec3 v, float rough ) {
	vec4 q = glossAt * vec4( at, 1. ); vec2 p = q.xy / q.w; float r2 = rough * rough;
	float deep = texture2D( glossDeep, p ).r, far = glossEye.x * glossEye.y / ( glossEye.y - deep * ( glossEye.y - glossEye.x ) ), away = clamp( ( far - q.w ) / far, 0., 1. ); // how far the thing in the mirror is from the floor
	vec3 eye = inverseTransformDirection( v, viewMatrix ), go = reflect( - eye, inverseTransformDirection( n, viewMatrix ) ); q = glossAt * vec4( at + go * max( 0., far - q.w ) * length( at - cameraPosition ) / q.w, 1. ); p = q.xy / max( .01, q.w ); // the relief of the floor bends it a little
	float wide = r2 * 1.1 * away * glossEye.z + .0006, turn = 6.2832 * fract( glossEye.w + 52.9829 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ), lod = log2( max( 1., wide * float( textureSize( glossy_, 0 ).y ) * .45 ) );
	vec3 sum = vec3( 0. ); for ( int i = 0; i < 10; i ++ ) { float k = sqrt( ( float( i ) + .5 ) / 10. ), a = turn + float( i ) * 2.39996; vec2 o = vec2( cos( a ) * glossWide, sin( a ) ) * k * wide; sum += min( textureLod( glossy_, clamp( p + o, .001, .999 ), lod ).rgb, vec3( 6. ) ); }
	float f = .04 + ( max( .04, 1. - rough ) - .04 ) * pow( 1. - max( 0., dot( n, v ) ), 5. ); return sum * .15 * f * gloss; // a bit more than real, or you would miss it on a light floor
}`;
  }
  spin(k) { this.uniforms.glossEye.value.w = k % 1; }
  off() { this.uniforms.gloss.value = 0; }
  /** w, h: size of the picture it is for */
  render(r, scene, camera, floor, w, h) {
    const a = Math.max(4, w >> 1), b = Math.max(4, h >> 1), c = this.cam, U = this.uniforms; if (!this.rt) this.rt = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthTexture: new THREE.DepthTexture(a, b, THREE.UnsignedIntType) }); this.rt.setSize(a, b);
    // the camera below the floor: its picture is the other way around, so what is off-centre goes to the other side too
    camera.updateMatrixWorld(); const e = camera.matrixWorld.elements, m = c.matrixWorld.set(-e[0], e[4], e[8], e[12], e[1], -e[5], -e[9], -e[13], -e[2], e[6], e[10], e[14], 0, 0, 0, 1); c.matrixAutoUpdate = c.matrixWorldAutoUpdate = false; c.matrixWorldInverse.copy(m).invert(); c.position.setFromMatrixPosition(m);
    c.near = camera.near; c.far = camera.far; c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrix.elements[8] *= -1; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.M.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); U.glossEye.value.set(c.near, c.far, c.projectionMatrix.elements[5] * 0.5, U.glossEye.value.w); U.glossWide.value = c.projectionMatrix.elements[0] / c.projectionMatrix.elements[5];
    const was = floor.visible, auto = r.autoClear; this.off(); floor.visible = false; r.autoClear = true; r.setRenderTarget(this.rt); r.render(scene, c); floor.visible = was; r.autoClear = auto;
    U.glossy_.value = this.rt.texture; U.glossDeep.value = this.rt.depthTexture; U.gloss.value = 1;
  }
}
