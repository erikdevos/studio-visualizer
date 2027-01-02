// Small previews rendered from the same 3D models that land on the desk.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { REG } from '../registry.js';
import { LAMP_LAYER, LIT } from '../scene/clock.js';
import { WEAR } from '../scene/finish.js';

const W = 264, H = 168; let r, scene, cam; const queue = []; let busy = false; const done = new Map();
function init() {
  r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.toneMapping = THREE.NeutralToneMapping;
  scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.6;
  const k = new THREE.DirectionalLight('#fff', 1.9); k.position.set(-1, 2.4, 1.6); scene.add(k); cam = new THREE.PerspectiveCamera(22, W / H, 0.01, 40); cam.layers.enable(LAMP_LAYER);
}
function shoot(id, cv) {
  if (!r) init(); let src = done.get(id);
  if (!src) {
    const reg = REG.get(id), b = reg.preview ? reg.preview(reg.opt) : reg.build(reg.opt); b.group.traverse((o) => { if (o.isLight) o.visible = false; });
    scene.add(b.group); const s = new THREE.Box3().setFromObject(b.group), c = s.getCenter(new THREE.Vector3()), flat = reg.cat === 'device', dir = flat ? new THREE.Vector3(-0.22, 1, 0.85) : reg.cat === 'wall' ? new THREE.Vector3(-0.06, 1, 0.22) : reg.cat === 'rug' ? new THREE.Vector3(-0.1, 1, 0.5) : new THREE.Vector3(-0.55, 0.5, 1); dir.normalize();
    cam.position.copy(c).add(dir); cam.lookAt(c); cam.updateMatrixWorld(); let m = 0; const inv = cam.matrixWorldInverse, v = new THREE.Vector3(), tv = Math.tan((cam.fov * Math.PI) / 360);
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? s.max.x : s.min.x, i & 2 ? s.max.y : s.min.y, i & 4 ? s.max.z : s.min.z).applyMatrix4(inv); m = Math.max(m, Math.abs(v.y) / tv + v.z + 1, Math.abs(v.x) / (tv * cam.aspect) + v.z + 1); }
    cam.position.copy(c).addScaledVector(dir, m * 1.06); const lit = LIT.value, worn = WEAR.value; LIT.value = 1; WEAR.value = 0; r.render(scene, cam); LIT.value = lit; WEAR.value = worn; scene.remove(b.group);
    src = document.createElement('canvas'); src.width = r.domElement.width; src.height = r.domElement.height; src.getContext('2d').drawImage(r.domElement, 0, 0); done.set(id, src); b.dispose?.();
  }
  cv.width = src.width; cv.height = src.height; cv.getContext('2d').drawImage(src, 0, 0);
}
const pump = () => { const j = queue.shift(); if (!j) { busy = false; return; } if (j[1].isConnected) shoot(...j); setTimeout(pump, 0); };
const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); queue.push([e.target.dataset.id, e.target]); if (!busy) { busy = true; setTimeout(pump, 0); } } }, { rootMargin: '200px' });
export function thumb(id) { const c = document.createElement('canvas'); c.dataset.id = id; c.width = W; c.height = H; c.setAttribute('aria-hidden', 'true'); if (done.has(id)) shoot(id, c); else io.observe(c); return c; }
