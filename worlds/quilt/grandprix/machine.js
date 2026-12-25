/* The machines. One light model per class is loaded once and shared by the whole grid: your car keeps its real livery,
   the others are the same car sprayed another colour. */
import { bringRider, dayRider } from '../rider.js'; import { RIVALS } from '../boards.js'; import { CARS } from './cars.js'; import { steering, dashboard } from '../cockpit.js';
/* grip in m/s2 (standing, plus what the wings add), top speed, pull, brakes, size */
export const SPEC = {
  f1: { lat: 17, down: .0062, top: 92, acc: 13, pow: 900, brk: 18, bd: .006, len: 5.3, wid: 2.0, turnR: 9, gears: [0, 82, 118, 152, 186, 220, 254, 290, 335], behind: [7.4, 2.05, 7], fov: 60 },
  wec: { lat: 15, down: .0031, top: 89, acc: 10, pow: 620, brk: 15, bd: .003, len: 4.9, wid: 2.05, turnR: 9, gears: [0, 90, 135, 180, 222, 262, 296, 330], behind: [7.4, 2.15, 7], fov: 58 },
  gp: { lat: 16.2, down: .0004, top: 96, acc: 10.5, pow: 820, brk: 12, bd: .0006, len: 2.2, wid: .95, turnR: 9, gears: [0, 104, 152, 198, 242, 288, 350], behind: [4.9, 1.72, 5], fov: 60 },
};
export { RIVALS };

/* smaller pictures for smaller computers */
const shrink = async (x, most) => { const im = x?.image; if (!im || !im.width || Math.max(im.width, im.height) <= most) return; const k = most / Math.max(im.width, im.height); try { x.image = await createImageBitmap(im, { resizeWidth: Math.max(1, Math.round(im.width * k)), resizeHeight: Math.max(1, Math.round(im.height * k)), resizeQuality: 'high' }); im.close?.(); x.needsUpdate = true; } catch { /* the full size then */ } };
const maps = (m) => [m.map, m.metalnessMap, m.roughnessMap, m.normalMap, m.emissiveMap].filter(Boolean);

export const loadClass = async (THREE, { loader, texs, white, weak }, name, { rivals }) => {
  const C = CARS[name], W = C.wheels, HD = C.head, bike = !!C.bike, made = [], bin = new Set(), cabin = { value: 0 }, fork = bike ? new THREE.Vector3(...C.fork).normalize() : null, group = new THREE.Group(); group.visible = false;
  const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  /* shade in the corners, and the red parts can be sprayed another colour */
  const hook = (m, paint, key, more) => { const u = { uPaint: { value: new THREE.Color(paint || '#ff0000') }, uTint: { value: paint ? 1 : 0 }, uCabin: cabin }; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); if (more) more(s); else s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float _ao; varying float vAo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo = _ao;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo; uniform vec3 uPaint; uniform float uTint, uCabin;').replace('#include <map_fragment>', '#include <map_fragment>\n{ float k = smoothstep(.025, .16, diffuseColor.r - max(diffuseColor.g, diffuseColor.b) * 1.35); diffuseColor.rgb = mix(diffuseColor.rgb, uPaint * (.10 + diffuseColor.r * 1.25), k * uTint); }').replace('#include <aomap_fragment>', 'float ao_ = clamp(vAo * 1.06, 0., 1.); float cab_ = uCabin * (1. - smoothstep(1.0, 1.7, length(vViewPosition))); ao_ = max(ao_, cab_ * .85); reflectedLight.indirectDiffuse *= ao_; reflectedLight.indirectSpecular *= mix(.22, 1., ao_); reflectedLight.directDiffuse *= mix(.62, 1., ao_); reflectedLight.directSpecular *= mix(.35, 1., ao_);\n#ifdef USE_CLEARCOAT\n clearcoatSpecularIndirect *= mix(.30, 1., ao_);\n#endif'); }; m.customProgramCacheKey = () => `car-${key || 'x'}`; made.push(m); return u; };
  const coated = (n) => C.coat.test(n) || (bike && /^(rim|black|blue|red|gold)$/.test(n));
  const glass = () => { const m = new THREE.MeshPhysicalMaterial({ color: 0x0b0d10, roughness: .03, metalness: 0, transparent: true, opacity: bike ? .22 : .42, depthWrite: false, envMapIntensity: 1.5, side: THREE.DoubleSide }); m.userData.glass = true; made.push(m); return m; };
  const std = (n, o, paint) => { const c = coated(n), m = new THREE[c ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({ side: THREE.DoubleSide, ...o, ...(c ? { clearcoat: 1, clearcoatRoughness: .035 } : {}) }); m.name = n; hook(m, paint, ''); if (/Light_Front/.test(n)) { m.emissive.set(0xfff1d8); m.emissiveIntensity = 14; } if (/rain|Endplate/.test(n)) { m.emissive.set(0xff1008); m.emissiveIntensity = 2.4; m.userData.brake = true; } return m; };
  const copy = (k) => ({ color: k.color.clone(), map: k.map, roughness: Math.max(k.roughness, .08), metalness: k.metalness, roughnessMap: k.roughnessMap, metalnessMap: k.metalnessMap, normalMap: k.normalMap });

  /* one model file, taken apart: wheels that roll, front wheels that steer, handlebars that turn */
  const parts = (scene) => { scene.updateMatrixWorld(true); const base = { root: new THREE.Group(), ax: [], steer: [], bars: null }, list = []; scene.traverse((o) => o.isMesh && list.push(o)); if (HD) { base.bars = new THREE.Group(); base.bars.position.set(...HD); base.root.add(base.bars); }
    const F = new THREE.Group(), R = new THREE.Group(); R.position.set(0, W[2], W[3]); base.root.add(R); if (HD) { F.position.set(-HD[0], W[0] - HD[1], W[1] - HD[2]); base.bars.add(F); base.ax.push(F, R); } else base.ax.push(R);
    for (const o of list) { const n = o.material.name || ''; for (const x of maps(o.material)) bin.add(x); bin.add(o.geometry); if (C.hide?.test(n) || (weak && /key|knob|stand/.test(n))) continue; let kind = ''; for (let p = o; p; p = p.parent) if (/^(wf|wr|fk|stand)$/.test(p.name)) kind = p.name; if (kind === 'stand') continue; if (!o.geometry.attributes._ao) o.geometry.setAttribute('_ao', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count).fill(1), 1)); const e = new THREE.Mesh(o.geometry, o.material), M = o.matrixWorld.clone(); e.matrixAutoUpdate = false; e.frustumCulled = false;
      if (kind === 'wf' && !HD) { /* one mesh holds both front wheels: cut it down the middle */ const ix = o.geometry.index, pa = o.geometry.attributes.position, v = new THREE.Vector3(), L = [[], []]; for (let i = 0; i < ix.count; i += 3) { v.fromBufferAttribute(pa, ix.getX(i)).applyMatrix4(M); L[v.x > 0 ? 0 : 1].push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)); } L.forEach((l, i) => { const X = (i ? -1 : 1) * .78, g2 = new THREE.BufferGeometry(); for (const k in o.geometry.attributes) g2.setAttribute(k, o.geometry.attributes[k]); g2.setIndex(l); bin.add(g2); if (!base.steer[i]) { const st = new THREE.Group(), ro = new THREE.Group(); st.position.set(X, W[0], W[1]); st.add(ro); base.root.add(st); base.steer[i] = st; base.ax.push(ro); st.ro_ = ro; } const e2 = new THREE.Mesh(g2, o.material); e2.matrixAutoUpdate = false; e2.matrix.copy(T(-X, -W[0], -W[1]).multiply(M)); e2.frustumCulled = false; base.steer[i].ro_.add(e2); }); continue; }
      if (kind === 'wf') { e.matrix.copy(T(0, -W[0], -W[1]).multiply(M)); F.add(e); } else if (kind === 'wr') { e.matrix.copy(T(0, -W[2], -W[3]).multiply(M)); R.add(e); } else if (kind === 'fk') { e.matrix.copy(T(-HD[0], -HD[1], -HD[2]).multiply(M)); base.bars.add(e); } else { e.matrix.copy(M); base.root.add(e); } }
    return base; };
  const twin = (c) => { const R = c.root.clone(true), a = [], b = []; c.root.traverse((o) => a.push(o)); R.traverse((o) => b.push(o)); const of = (o) => (o ? b[a.indexOf(o)] : null); return { root: R, ax: c.ax.map(of), steer: c.steer.map(of), bars: of(c.bars) }; };

  /* a finished car. mine: the real livery, a steering wheel and a live dash */
  const build = (base, colour, kit, mine) => { const r = twin(base), mats = new Map(); let dash = null;
    const mat = (k) => { const n = k.name || ''; if (!mats.has(k)) { if (mine && bike && n === 'display') { dash ??= dashboard(THREE, (m) => { hook(m, null, ''); return m; }); mats.set(k, dash.mat); } else mats.set(k, /Glass/.test(n) ? glass() : std(n, { ...copy(k), ...(name === 'wec' && n === 'Body' ? { roughness: Math.min(k.roughness, .42) } : {}), ...(n === 'sticker' ? { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 } : {}) }, colour)); } return mats.get(k); };
    r.root.traverse((o) => { if (o.isMesh) { o.material = mat(o.material); o.castShadow = !o.material.transparent; o.receiveShadow = true; o.renderOrder = o.material.transparent ? 5 : 0; } });
    if (mine && C.rig) { const w = steering(THREE, (m) => (coated(m.name) ? std(m.name, { color: m.color, roughness: m.roughness, metalness: m.metalness }, null) : (hook(m, null, ''), m)), C.rig, C.no); r.rig = w; r.wheel = w.spin; w.group.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; bin.add(o.geometry); } }); r.root.add(w.group); } if (dash) r.rig = dash;
    if (bike) { r.man = dayRider(THREE, kit, hook, colour); r.root.add(r.man.group); r.fork = fork; }
    r.out = new THREE.Group(); r.out.rotation.order = 'ZXY'; r.out.add(r.root); r.rear = bike ? 1 : 0;
    const L = new Set(), G = new Set(); r.casts = []; r.root.traverse((o) => { if (!o.isMesh) return; if (o.material.userData.brake) L.add(o.material); if (o.material.userData.glass) G.add(o.material); if (o.castShadow) r.casts.push(o); }); r.lamps = [...L]; r.glass = [...G]; return r; };

  const man = (lite) => bringRider(THREE, { lite, U: {}, vs: 'void main(){}', fs: 'void main(){}', white, texs, hub: HD, fork: fork.toArray() });
  const [g, marc] = await Promise.all([loader.loadAsync(`/race/${name}.glb`), bike ? man(true) : null]); let kits = marc ? [marc] : [];
  { const S = new Set(), Y = new Set(); g.scene.traverse((o) => { if (o.isMesh) { for (const x of maps(o.material)) (x === o.material.map ? S : Y).add(x); } }); for (const x of [...S, ...Y]) x.anisotropy = weak ? 2 : 8; if (weak) await Promise.all([...S].map((x) => shrink(x, 1024)).concat([...Y].filter((x) => !S.has(x)).map((x) => shrink(x, 512)))); }
  const base = parts(g.scene), me = build(base, null, marc?.kit, true), others = RIVALS.slice(0, rivals).map(([who, colour]) => Object.assign(build(base, colour, marc?.kit, false), { who, colour })); for (const r of [me, ...others]) group.add(r.out);

  return { me, others, bike, name, cabin, group, spec: SPEC[name], def: C,
    /* every picture this class needs, so it can be sent to the graphics card before anyone sees the car */
    pictures: () => { const l = new Set(); group.traverse((o) => { if (o.isMesh) for (const x of maps(o.material)) l.add(x); }); return [...l]; },
    /* strong computers get a finer model of your own car, a little later */
    finer: async () => { const [f, m2] = await Promise.all([loader.loadAsync(`/garage/${name}-lite.glb`), bike ? man(false) : null]); if (m2) kits.push(m2); f.scene.traverse((o) => { if (o.isMesh) for (const x of maps(o.material)) x.anisotropy = 8; }); return build(parts(f.scene), null, m2?.kit, true); },
    free: () => { made.forEach((m) => m.dispose()); bin.forEach((x) => { x.dispose(); x.image?.close?.(); }); for (const m of kits) { m.free(); for (const k of ['col', 'nor', 'lid', 'lidm']) m.kit[k].dispose(); } me.rig?.free?.(); } };
};
