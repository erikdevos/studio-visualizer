// A black hole. For every pixel the path of the light is followed backwards while gravity bends it,
// so the far side of the glowing disc shows up above and below the shadow. Sizes are in radii of the hole itself.
import * as THREE from 'three';

const REACH = 15; // how far out the disc and the bending go
const AT = new THREE.Vector3(54, 8, -139), SIZE = 5.9;
/** tipped towards you (so you see a little of the top) and leaning to the left, in radians */
const TIP = 0.135, LEAN = 0.27;

/** noise: shader code with fbm(); uniforms: shared ones of the sky (t, beat). Returns the mesh; give it `sky` (the cube picture) and `turn` (rotation of the sky) */
export function blackHole(noise, uniforms) {
  const f = AT.clone().negate().normalize(), side = new THREE.Vector3(0, 1, 0).cross(f).normalize(), up = f.clone().cross(side).applyAxisAngle(f, LEAN).multiplyScalar(Math.cos(TIP)).addScaledVector(f, Math.sin(TIP)).normalize(), x = up.clone().cross(f).normalize();
  const m = new THREE.Mesh(new THREE.SphereGeometry(REACH, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, defines: { OCT: 4 }, uniforms: { ...uniforms, sky: { value: null }, turn: { value: new THREE.Matrix3() } },
    vertexShader: 'varying vec3 o, c; void main() { o = position; c = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `${noise} uniform samplerCube sky; uniform mat3 turn; uniform mat4 modelMatrix; uniform float t, beat; varying vec3 o, c;
      const float OUT = ${REACH.toFixed(1)};
      float streaks(float r, float a, float s) { return fbm(vec3(cos(a) * 1.9 + s, sin(a) * 1.9, r * 3.6)) * .62 + .38 * fbm(vec3(cos(a) * 5. + s, sin(a) * 5., r * 11.)); }
      // light and thickness of the disc at a point on it; from = direction to the viewer
      vec4 disc(vec3 p, vec3 from, vec3 ray) {
        float r = length(p.xz); if (r < 2.5 || r > OUT) return vec4(0.); float a = atan(p.z, p.x), w = 2.2 * pow(r, -1.5);
        float P = 46., q = t / P, k = fract(q), l = fract(q + .5), n = mix(streaks(r, a + w * k * P * .5, floor(q) * 3.7), streaks(r, a + w * l * P * .5, floor(q + .5) * 3.7 + 9.), abs(2. * k - 1.)); // gas closer in goes round faster; two layers take turns, so it never winds up
        float near = smoothstep(-.15, .5, dot(normalize(p), from)), x = (r - 2.5) / (OUT - 2.5), hard = mix(.75, 2.5, smoothstep(.12, .5, x) * .6 + near * .4), s = clamp((n - .5) * 2.6 * hard + .52, 0., 1.6);
        vec3 C = mix(vec3(2.5, 2.05, 2.1), vec3(2.1, 1.08, .46), smoothstep(.07, .2, x)); C = mix(C, vec3(1.25, .25, .035), smoothstep(.18, .33, x)); C = mix(C, vec3(.34, .035, .025), smoothstep(.33, .62, x)); C = mix(C, vec3(.07, .012, .035), smoothstep(.58, .9, x));
        C = mix(C, C * vec3(.8, .24, .09) + vec3(.16, .018, .002) * s * s, near * .92); // the front is fire, what is bent around the hole is nearly white
        float speed = dot(normalize(vec3(p.z, 0., -p.x)), -ray) * .62 * pow(r, -.35); C *= pow(1. / (1. - speed), 2.3); // gas coming at you is brighter
        float A = smoothstep(2.5, 3.05, r) * smoothstep(1., .5, x) * mix(.97, .55, smoothstep(.15, .6, x)) * clamp(mix(.3, .72, near) + s, 0., 1.); return vec4(C * s * (1. + .1 * beat), A);
      }
      void main() {
        vec3 from = normalize(c), d = normalize(o - c), p, v = d, sum = vec3(0.); float through = 1., b = length(cross(c, d)), B = dot(c, d), e = B * B - dot(c, c) + OUT * OUT; if (e < 0.) discard;
        p = c + d * max(0., -B - sqrt(e)); float h = dot(cross(p, v), cross(p, v)); bool gone = false; int laps = 0; float rim = smoothstep(9.4, 6.5, b); float j = hash(vec3(gl_FragCoord.xy, 1.));
        for (int i = 0; i < 110; i++) {
          float r = length(p), s = clamp(r * .1, .05, .9); if (i == 0) s *= .4 + .6 * j; if (r < 1.02) { gone = true; break; } if (r > OUT + .2 && dot(p, v) > 0.) break;
          v -= 1.5 * h * p / pow(r, 5.) * s; vec3 n = p + v * s;
          if (p.y * n.y < 0. && laps < 2) { laps++; vec4 q = disc(mix(p, n, p.y / (p.y - n.y)), from, normalize(v)); sum += through * q.rgb * q.a; through *= 1. - q.a; if (through < .02) break; }
          float R = length(p.xz), g = exp(-abs(p.y) * 5.5 / (.35 + .12 * R)) * smoothstep(2.3, 3.4, R) * smoothstep(OUT, 4., R); sum += through * vec3(.1, .016, .006) * g * s * rim; // glow of hot dust just above the disc
          p = n;
        }
        v = normalize(v); float ring = exp(-abs(b - 2.66) * 34.) * 1.6 + exp(-abs(b - 2.66) * 7.) * .22; sum += through * vec3(1., .84, .86) * ring;
        vec3 W = turn * normalize(mat3(modelMatrix) * v), back = gone ? vec3(.085, .03, .12) * pow(smoothstep(.9, 2.7, b), 2.) : textureCube(sky, vec3(-W.x, W.yz)).rgb; // the sky behind it is bent too
        float veil = gone ? 1. : smoothstep(9., 4.5, b), halo = exp(-max(0., b - 2.6) * .5) * .07 * smoothstep(13., 6., b); sum += vec3(.5, .12, .26) * halo * (gone ? 0. : 1.) * through;
        float A = 1. - through * (1. - veil); gl_FragColor = vec4(sum + back * through * veil, A);
      }`, // the colour already has its thickness in it
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  }));
  m.position.copy(AT); m.scale.setScalar(SIZE); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, x.clone().cross(up))); m.renderOrder = 1; return m;
}
/** the direction its light comes from */
export const FROM = AT.clone().normalize();
