/* How the station hall is lit: the sun finds its way through the ribs by exact geometry, and everything it bounces off was measured once, for a whole day, and stored. */
import * as THREE from 'three'; import { clamp, mix } from '../../kit.js'; import { SKY } from '../ride/air.js';
export const BAY = 2, NB = 8;
/* where the sun was when each measurement was taken: [round the compass, up] */
const SUN = [[-58, 7], [-64, 18], [-75, 34], [-90, 58], [0, 88], [80, 58], [66, 34], [58, 16], [52, 5]].map(([a, e]) => { a *= Math.PI / 180; e *= Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)); });
/* one row for every stop: which sun, how strong, the sky, and the lamps */
export const DAY = [
  { k: .35, c: [6.6, 3.25, 1.45], zen: [.115, .215, .46], hor: [.62, .47, .56], hot: [1.75, .92, .50], lamp: .55, expo: .74, fog: .0044 },
  { k: 1.15, c: [8.2, 5.00, 2.75], zen: [.150, .330, .66], hor: [.74, .70, .74], hot: [1.65, 1.15, .78], lamp: .12, expo: .54, fog: .0030 },
  { k: 2.10, c: [8.6, 6.60, 4.70], zen: [.190, .430, .86], hor: [.78, .88, 1.00], hot: [1.40, 1.22, 1.02], lamp: 0, expo: .43, fog: .0016 },
  { k: 3.20, c: [8.8, 7.70, 6.30], zen: [.210, .480, .98], hor: [.82, .98, 1.14], hot: [1.20, 1.18, 1.12], lamp: 0, expo: .375, fog: .0011 },
  { k: 4.85, c: [8.8, 7.70, 6.20], zen: [.210, .480, .98], hor: [.82, .98, 1.14], hot: [1.20, 1.16, 1.08], lamp: 0, expo: .375, fog: .0011 },
  { k: 6.10, c: [8.8, 6.50, 4.10], zen: [.185, .410, .84], hor: [.84, .86, .92], hot: [1.55, 1.20, .84], lamp: 0, expo: .43, fog: .0018 },
  { k: 7.35, c: [8.8, 4.30, 1.75], zen: [.135, .260, .58], hor: [.84, .60, .62], hot: [2.10, 1.05, .50], lamp: .15, expo: .58, fog: .0038 },
  { k: 8.00, c: [1.5, .46, .16], zen: [.045, .080, .24], hor: [.30, .20, .38], hot: [1.05, .38, .30], lamp: 1.0, expo: .92, fog: .0044 },
  { k: 8.00, c: [0, 0, 0], zen: [.016, .030, .100], hor: [.060, .070, .190], hot: [.12, .08, .18], lamp: 1.25, expo: 1.05, fog: .0044 },
];
export const LAMPC = [1.30, .92, .58];
export const LIGHT = `${SKY}
uniform highp sampler2DArray uRib, uFlo; uniform vec4 uKey; uniform vec3 uSkyL, uLampC, uCube[6]; uniform vec4 uBox[${NB}]; uniform float uBoxY[${NB}], uEnd;
const float CX = 1.7, AX = 9.6, BZ = 15.2, BAY = ${BAY}.0, TH = .24, DP = .95;
/* how much of the sun gets to a point: out through the gap between two ribs, or through the slot along the top, unless a board is in the way */
float sunAt(vec3 p){ vec3 L = uSunD; if (uSunC.r < .002) return 0.; float sg = L.x < 0. ? -1. : 1., lx = abs(L.x), px = p.x * sg, ox = (px - CX) / AX, oz = p.z / BZ, dx = lx / AX, dz = L.z / BZ, a = dx * dx + dz * dz, b = ox * dx + oz * dz, c = ox * ox + oz * oz - 1., t = (-b + sqrt(max(b * b - a * c, 0.))) / a, xe = px + lx * t, v, ye, hw, s;
  if (xe < CX) { t = max((BZ - p.z) / max(L.z, 1e-3), 0.); ye = p.y + L.y * t; hw = .07 / BAY; }
  else { vec2 n = normalize(vec2((xe - CX) / (AX * AX), (p.z + L.z * t) / (BZ * BZ))); float nl = max(dot(vec2(lx, L.z), n), .06), dp = DP; if (t < 0.) { dp = max(DP + t * nl, 0.); t = 0.; } float dy = L.y * dp / nl; ye = p.y + L.y * t + dy * .5; hw = (abs(dy) + TH) * .5 / BAY; }
  s = .006 + max(t, 0.) * .0026; float d = abs(fract(ye / BAY + .5) - .5); v = smoothstep(hw - s, hw + s, d) * smoothstep(.40, .52, p.z + L.z * t); if (ye > uEnd) v = 1.;
  if (v > .001 && abs(L.y) > .001) for (int i = 0; i < ${NB}; i++) { float q = (uBoxY[i] - p.y) / L.y; if (q < .06) continue; vec2 e = abs(p.xz + L.xz * q - uBox[i].xy) - uBox[i].zw; float w = .012 + q * .005; v *= 1. - smoothstep(w, -w, e.x) * smoothstep(w, -w, e.y); }
  return v; }
vec3 bounce(highp sampler2DArray t, vec2 q){ return texture(t, vec3(q, 0.)).r * uSkyL + 3.14159 * uSunC * uKey.w * mix(texture(t, vec3(q, uKey.x)).r, texture(t, vec3(q, uKey.y)).r, uKey.z) + texture(t, vec3(q, 10.)).r * uLampC; }
vec3 cube(vec3 n){ vec3 k = n * n; return k.x * (n.x > 0. ? uCube[0] : uCube[1]) + k.y * (n.y > 0. ? uCube[2] : uCube[3]) + k.z * (n.z > 0. ? uCube[4] : uCube[5]); }
/* what a shiny thing sees: the ribs, the sky between them, and the floor */
vec3 hallAt(vec3 p, vec3 R, float rough){ if (R.z < -.002) { float t = p.z / -R.z; vec3 q = p + R * t; if (abs(q.x) < 11.) return bounce(uFlo, vec2(q.x / 22.6 + .5, .5)) * .62 + uSunC * .5 * max(uSunD.z, 0.) * uKey.w * .32; } float sg = R.x < 0. ? -1. : 1., lx = abs(R.x) + 1e-4, px = p.x * sg, ox = (px - CX) / AX, oz = p.z / BZ, dx = lx / AX, dz = R.z / BZ, a = dx * dx + dz * dz, b = ox * dx + oz * dz, c = ox * ox + oz * oz - 1., t = (-b + sqrt(max(b * b - a * c, 0.))) / a, xe = px + lx * t, hw, ye; vec2 n = vec2(0., 1.); vec3 f;
  if (xe < CX) { t = (BZ - p.z) / max(R.z, .01); ye = p.y + R.y * t; hw = .05; f = uCube[5] * .8; } else { n = normalize(vec2((xe - CX) / (AX * AX), max(p.z + R.z * t, 0.) / (BZ * BZ))); float nl = max(dot(vec2(lx, R.z), n), .05), dy = R.y * DP / nl; ye = p.y + R.y * t + dy * .5; hw = min((abs(dy) + TH) * .5 / BAY, .5); f = mix(uCube[sg > 0. ? 1 : 0], uCube[3], .5) * .8; }
  float s = .02 + rough * .5 + t * .002, d = abs(fract(ye / BAY + .5) - .5), m = 1. - smoothstep(hw - s, hw + s, d); return mix(air(vec3(R.xy, max(R.z, .02))), f, m); }`;

export const makeLight = async (S) => {
  const b = new DataView(await (await fetch('/story/hall.bin')).arrayBuffer()), rd = (o, w, h, n) => { const a = new Uint16Array(b.buffer.slice(o, o + w * h * n * 2)), t = new THREE.DataArrayTexture(a, w, h, n); t.format = THREE.RedFormat; t.type = THREE.HalfFloatType; t.internalFormat = 'R16F'; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.ClampToEdgeWrapping; t.unpackAlignment = 2; t.needsUpdate = true; return t; };
  const rib = rd(0, 128, 48, 11), flo = rd(128 * 48 * 11 * 2, 128, 16, 11); flo.wrapT = THREE.RepeatWrapping; const pr = new Float32Array(b.buffer.slice((128 * 48 + 128 * 16) * 11 * 2));
  const U = { ...S, uRib: { value: rib }, uFlo: { value: flo }, uKey: { value: new THREE.Vector4(1, 2, 0, 1) }, uSkyL: { value: new THREE.Color() }, uLampC: { value: new THREE.Color() }, uCube: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, uBox: { value: Array.from({ length: NB }, () => new THREE.Vector4(0, -99, .01, .01)) }, uBoxY: { value: new Float32Array(NB).fill(-999) }, uEnd: { value: 1e5 } }, now = { lamp: 0, expo: 1, fog: .01, night: 0 }, v3 = new THREE.Vector3();
  const day = (p) => { const q = clamp(p, 0, DAY.length - 1), i = Math.min(Math.floor(q), DAY.length - 2), f = q - i, A = DAY[i], B = DAY[i + 1], m = (n) => mix(A[n], B[n], f), m3 = (n, to) => to.setRGB(...A[n].map((v, j) => mix(v, B[n][j], f))); const k = m('k'), ki = Math.min(Math.floor(k), 7), kf = k - ki;
    S.uSunD.value.copy(v3.copy(SUN[ki]).lerp(SUN[ki + 1], kf).normalize()); m3('c', S.uSunC.value); m3('zen', S.uZen.value); m3('hor', S.uHor.value); m3('hot', S.uHot.value); U.uKey.value.set(ki + 1, ki + 2, kf, 1); const z = S.uZen.value, h = S.uHor.value, g = S.uHot.value; U.uSkyL.value.setRGB(z.r * .42 + h.r * .46 + g.r * .12, z.g * .42 + h.g * .46 + g.g * .12, z.b * .42 + h.b * .46 + g.b * .12); now.lamp = m('lamp'); U.uLampC.value.setRGB(...LAMPC).multiplyScalar(now.lamp * 3.4); now.expo = m('expo'); now.fog = m('fog'); now.night = clamp(1 - Math.max(S.uSunC.value.r / 5, 0));
    const sk = U.uSkyL.value, su = S.uSunC.value, la = U.uLampC.value, P = (l, j) => pr[l * 6 + j]; for (let j = 0; j < 6; j++) { const a = P(0, j), s = 3.14159 * mix(P(ki + 1, j), P(ki + 2, j), kf), w = P(10, j); U.uCube.value[j].set(a * sk.r + s * su.r + w * la.r, a * sk.g + s * su.g + w * la.g, a * sk.b + s * su.b + w * la.b); } return now; };
  return { U, day, now, free: () => { rib.dispose(); flo.dispose(); } };
};
