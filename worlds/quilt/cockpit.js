/* The steering wheel: carbon body, rubber grips, knobs, and a display that shows what the car is doing. */
export const steering = (THREE, dress, [px, py, pz, a] = [0, -.435, .628, .42], num = '44') => {
  const mat = (name, col, rough, metal = 0) => { const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(col).convertSRGBToLinear(), roughness: rough, metalness: metal }); m.name = name; return dress(m, 'f1'); };
  const ready = (g) => { const n = g.attributes.position.count; g.setAttribute('_ao', new THREE.BufferAttribute(new Float32Array(n).fill(.9), 1)); return g; };
  const spin = new THREE.Group(), add = (g, m, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const e = new THREE.Mesh(ready(g), m); e.position.set(x, y, z); e.rotation.set(rx, 0, rz); e.frustumCulled = false; spin.add(e); return e; };
  const carbon = mat('carbon', '#1b1b1e', .32, .2), rubber = mat('grip', '#101012', .82), black = mat('knob', '#0b0b0d', .4), metal = mat('hub', '#8f9094', .3, 1);
  /* body: one outline, a finger hole each side */
  const b = new THREE.Shape(), P = [[-.118, .076], [-.060, .083], [0, .080], [.060, .083], [.118, .076], [.143, .048], [.143, -.036], [.122, -.074], [.070, -.080], [.044, -.064], [-.044, -.064], [-.070, -.080], [-.122, -.074], [-.143, -.036], [-.143, .048]], N = P.length, mid = (i) => [(P[i % N][0] + P[(i + 1) % N][0]) / 2, (P[i % N][1] + P[(i + 1) % N][1]) / 2]; b.moveTo(...mid(N - 1)); for (let i = 0; i < N; i++) b.quadraticCurveTo(...P[i], ...mid(i));
  for (const s of [-1, 1]) { const h = new THREE.Path(), x = s * .101; h.absellipse(x, -.004, .013, .043, 0, Math.PI * 2, true); b.holes.push(h); }
  add(new THREE.ExtrudeGeometry(b, { depth: .014, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 3, curveSegments: 20 }), carbon, 0, 0, -.018);
  for (const s of [-1, 1]) { add(new THREE.CapsuleGeometry(.0165, .078, 8, 20), rubber, s * .130, .003, -.008, 0, s * .06); add(new THREE.BoxGeometry(.046, .024, .004), carbon, s * .082, .052, -.040, .15); }
  add(new THREE.CylinderGeometry(.034, .042, .09, 28), metal, 0, 0, -.068, Math.PI / 2);
  add(new THREE.BoxGeometry(.118, .078, .006), black, 0, .022, .001);
  const B = [[-.071, .048, '#ff2a1a'], [.071, .048, '#1f7bff'], [-.071, .024, '#ffc814'], [.071, .024, '#19b24b'], [-.071, 0, '#f4f4f2'], [.071, 0, '#ff7a12'], [-.060, -.026, '#19b24b'], [.060, -.026, '#ff2a1a'], [-.076, -.054, '#1f7bff'], [.076, -.054, '#ffc814']]; for (const [x, y, c] of B) { add(new THREE.CylinderGeometry(.0078, .0078, .004, 20), black, x, y, .001, Math.PI / 2); add(new THREE.CylinderGeometry(.0056, .0056, .007, 20), mat('button', c, .35), x, y, .003, Math.PI / 2); }
  for (const [x, c] of [[-.034, '#ff2a1a'], [0, '#ffc814'], [.034, '#1f7bff']]) { add(new THREE.CylinderGeometry(.0105, .0125, .012, 14), black, x, -.042, .003, Math.PI / 2); add(new THREE.BoxGeometry(.002, .010, .0015), mat('mark', c, .4), x, -.040, .0098); }
  /* the display */
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 512; const x = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const sm = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: .22, emissiveMap: tex }); sm.name = 'display'; const dm = dress(sm, 'f1'); dm.uniforms.uEm.value.setRGB(1.5, 1.5, 1.5); add(new THREE.PlaneGeometry(.108, .072), dm, 0, .022, .0046);
  const font = getComputedStyle(document.body).fontFamily, t = (s, px, py, size, col = '#fff', al = 'center', w = 800) => { x.fillStyle = col; x.font = `${w} ${size}px ${font}`; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(s, px, py); }; let key = '';
  const draw = ({ kmh, gear, rev, lap, best }) => { const lit = Math.round(rev * 15), k = `${kmh}|${gear}|${lit}|${Math.floor(lap * 10)}`; if (k === key) return; key = k; x.fillStyle = '#050506'; x.fillRect(0, 0, 768, 512); for (let i = 0; i < 15; i++) { x.fillStyle = i < lit ? (i < 5 ? '#21ff5a' : i < 10 ? '#ff2a18' : '#3f7dff') : '#17171a'; x.beginPath(); x.roundRect(22 + i * 48.6, 18, 42, 40, 10); x.fill(); }
    t(gear || 'N', 384, 350, 300); t(String(kmh), 128, 236, 112); t('km/h', 128, 290, 40, '#9a9aa2', 'center', 600); const m = Math.floor(lap / 60), sec = (lap % 60).toFixed(1).padStart(4, '0'); t(`${m}:${sec}`, 642, 236, 84); t('lap', 642, 290, 40, '#9a9aa2', 'center', 600); x.fillStyle = '#e3170a'; x.beginPath(); x.roundRect(22, 390, 210, 96, 16); x.fill(); t(num, 127, 466, 84, '#ffd21a'); x.fillStyle = '#1c1c20'; x.beginPath(); x.roundRect(252, 390, 494, 96, 16); x.fill(); x.fillStyle = '#21ff5a'; x.beginPath(); x.roundRect(260, 398, Math.max(24, 478 * best), 80, 12); x.fill(); tex.needsUpdate = true; };
  const group = new THREE.Group(); group.matrixAutoUpdate = false; group.matrix.makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, -Math.sin(a), Math.cos(a)), new THREE.Vector3(0, Math.cos(a), Math.sin(a))).setPosition(px, py, pz); group.add(spin);
  return { group, spin, draw, mats: [], free: () => { tex.dispose(); } };
};

/* The bike's dash: its own screen, wide and low, with the same live numbers. */
export const dashboard = (THREE, dress) => {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 572; const x = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; const m = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: .3, emissiveMap: tex }); m.name = 'display'; const mat = dress(m, 'gp'); mat.uniforms.uEm.value.setRGB(1.25, 1.25, 1.25);
  const font = getComputedStyle(document.body).fontFamily, t = (s, px, py, size, col = '#fff', al = 'center', w = 800) => { x.fillStyle = col; x.font = `${w} ${size}px ${font}`; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(s, px, py); }; let key = '';
  const draw = ({ kmh, gear, rev, lap }) => { const lit = Math.round(rev * 32), k = `${kmh}|${gear}|${lit}|${Math.floor(lap * 10)}`; if (k === key) return; key = k; x.fillStyle = '#07080a'; x.fillRect(0, 0, 1024, 572); const g = Math.min(gear, 6);
    for (let i = 0; i < 32; i++) { x.fillStyle = i < lit ? (i < 18 ? '#3ddc5c' : i < 26 ? '#ffd21a' : '#ff2a1a') : '#1a1c21'; x.fillRect(32 + i * 30.2, 34 - i * .4, 23, 52 + i * .8); }
    t(g || 'N', 512, 400, 330); t(String(kmh), 200, 282, 128); t('km/h', 200, 334, 40, '#9aa0ac', 'center', 600); const mi = Math.floor(lap / 60), sec = (lap % 60).toFixed(1).padStart(4, '0'); t(`${mi}:${sec}`, 822, 282, 96); t('lap', 822, 334, 40, '#9aa0ac', 'center', 600);
    x.fillStyle = '#d3121b'; x.fillRect(0, 470, 1024, 102); t('DUCATI CORSE', 36, 542, 54, '#fff', 'left'); t('93', 988, 546, 72, '#fff', 'right', 900); tex.needsUpdate = true; };
  return { mat, draw, free: () => tex.dispose() };
};
