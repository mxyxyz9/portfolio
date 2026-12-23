/* What the live 3D versions share: a photo studio with soft shadows, things printed on paper, and one way of moving through them. */
import * as THREE from 'three'; import { studio, block } from './studio.js';
export { THREE, block };
export { FONT, lines, words, photo, fill, drive } from './kit2.js';

/* ---- the studio ---- the main light is five small ones side by side, so a shadow is sharp where a thing touches and soft where it floats */
export const stage3 = (cv, { dim = .6, env = 1, key = 3.2, from = [-4, 5, 9], size = .9, map = 1024, reach = 4, lights = 5, fov = 26, far = 60, exposure = 1 } = {}) => {
  let gl; try { gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = exposure; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .05, far), E = studio(gl, dim), sun = new THREE.Group(), lamps = []; scene.environment = E; scene.environmentIntensity = env; scene.add(sun);
  for (let i = 0; i < lights; i++) { const l = new THREE.DirectionalLight('#fffaf2', key / lights), a = i * 2.4, r = size * Math.sqrt((i + .5) / lights); l.position.set(from[0] + r * Math.cos(a) * 1.5, from[1] + r * Math.sin(a) * 1.5, from[2]); l.castShadow = true; l.shadow.mapSize.set(map, map); Object.assign(l.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: .5, far: 30 }); l.shadow.bias = -.0006; l.shadow.normalBias = .012; l.shadow.radius = 5; sun.add(l, l.target); lamps.push(l); }
  const size_ = (w, h, max = 2) => { gl.setPixelRatio(Math.min(devicePixelRatio || 1, max)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  /* how far back the camera stands so that w by h units fill the screen */
  const back = (w, h) => { const t = Math.tan(cam.fov * Math.PI / 360) * 2; return Math.max(h / t, w / (t * cam.aspect)); };
  const end = () => { const seen = new Set(), drop = (m) => { if (!m || seen.has(m)) return; seen.add(m); for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose?.(); }; scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach(drop); }); E.dispose(); gl.dispose(); gl.forceContextLoss(); };
  return { gl, scene, cam, sun, lamps, env: E, size: size_, back, end, draw: () => gl.render(scene, cam) };
};

/* ---- print ---- a sheet w by h units, drawn at `px` pixels to the unit; `draw` can be called again when a picture arrives */
export const print = (gl, w, h, px, draw) => { const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); t.redraw = () => { x.setTransform(px, 0, 0, px, 0, 0); x.clearRect(0, 0, w, h); x.textBaseline = 'alphabetic'; draw(x, w, h); t.needsUpdate = true; }; t.redraw(); return t; };
/* what the pointer is on; `find` walks up to the thing that has an `act` */
export const picker = (view, cam) => { const r = new THREE.Raycaster(), v = new THREE.Vector2(); return (e, list) => { const b = view.getBoundingClientRect(); v.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); r.setFromCamera(v, cam); const h = r.intersectObjects(list, true)[0]; if (!h) return null; let o = h.object; while (o && !o.userData.act) o = o.parent; return o ? { o, act: o.userData.act, uv: h.uv, hit: h } : null; }; };
