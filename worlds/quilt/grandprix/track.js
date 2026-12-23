/* The two tracks, at their real size. Everything is in metres.
   Shapes, stands, woods and gravel: OpenStreetMap. Hills: US Geological Survey (Austin), Service public de Wallonie laser survey (Spa).
   Spa is the real place: its road, land and every tree come from the 2026 aerial photos and the laser survey of the Service public de Wallonie (CC BY 4.0). */
const T = { f4: Float32Array, i2: Int16Array, u2: Uint16Array, u1: Uint8Array };
export const PLACES = [
  { id: 'spa', name: 'Spa', full: 'Spa-Francorchamps', where: 'Belgium', km: '7.0 km' },
  { id: 'cota', name: 'Austin', full: 'Circuit of the Americas', where: 'Texas', km: '5.5 km' },
];
export const loadTrack = async (which) => {
  const r = await fetch(`/race/${which}.bin`); if (!r.ok) throw new Error('track');
  const buf = await r.arrayBuffer(), hl = new DataView(buf).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl)));
  const get = (n) => { const a = H.arrays.find((q) => q[0] === n); if (!a) return null; const [, t, at, len] = a; return new T[t](buf, 8 + hl + at, len); };
  const N = H.n, ds = H.len / N, x = get('x'), y = get('y'), z = get('z'), line = get('line'), kr = get('kr'), k = get('k'), wall = get('wall'), kerb = get('kerb'), hgt = get('hgt'), near = get('near'), wood = get('wood'), gr = get('grav');
  const tx = new Float32Array(N), ty = new Float32Array(N), run = [new Float32Array(N), new Float32Array(N)];
  for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, b = (i + 1) % N, dx = x[b] - x[a], dy = y[b] - y[a], l = Math.hypot(dx, dy); tx[i] = dx / l; ty[i] = dy / l; }
  /* painted run-off on the outside of every corner, and for a while after it */
  for (let i = 0; i < N; i++) { const c = kr[i]; if (Math.abs(c) < 1 / 260) continue; const side = c > 0 ? 1 : 0; for (let j = -14; j < 26; j++) run[side][(i + j + N) % N] = 1; }
  const wrap = (s) => ((s % H.len) + H.len) % H.len, lerp = (a, s) => { const f = wrap(s) / ds, i = Math.floor(f) % N, t = f - Math.floor(f); return a[i] + (a[(i + 1) % N] - a[i]) * t; };
  const at = (s, d = 0, o = {}) => { const px = lerp(x, s), py = lerp(y, s), ux = lerp(tx, s), uy = lerp(ty, s), l = Math.hypot(ux, uy); o.tx = ux / l; o.ty = uy / l; o.x = px - o.ty * d; o.y = py + o.tx * d; o.z = lerp(z, s); return o; };
  /* where on the lap is this point? starts from the last answer */
  const find = (px, py, hint) => { let best = 1e9, bi = 0; const look = hint === undefined ? N : 40, from = hint === undefined ? 0 : hint - 20; for (let j = 0; j < look; j++) { const i = (from + j + N * 2) % N, e = (px - x[i]) ** 2 + (py - y[i]) ** 2; if (e < best) { best = e; bi = i; } } if (hint !== undefined && best > 90 * 90) return find(px, py); const ax = px - x[bi], ay = py - y[bi]; return { i: bi, s: wrap(bi * ds + ax * tx[bi] + ay * ty[bi]), d: -ax * ty[bi] + ay * tx[bi] }; };
  const ground = (px, py) => { const fx = Math.min(H.nx - 1.001, Math.max(0, (px - H.ox) / H.cell)), fy = Math.min(H.ny - 1.001, Math.max(0, (py - H.oy) / H.cell)), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, q = j * H.nx + i; return ((hgt[q] * (1 - u) + hgt[q + 1] * u) * (1 - v) + (hgt[q + H.nx] * (1 - u) + hgt[q + H.nx + 1] * u) * v) / 100; };
  const gap = (px, py) => near[Math.min(H.ny - 1, Math.max(0, Math.round((py - H.oy) / H.cell))) * H.nx + Math.min(H.nx - 1, Math.max(0, Math.round((px - H.ox) / H.cell)))];
  /* how far the tarmac reaches before the wall. Beside the pits the wall comes in close */
  const pitAt = new Uint8Array(N * 2); for (const pit of H.stands.filter((b) => b.k === 'pit')) for (let i = 0; i < N; i++) for (const p of pit.p) { const q = [(p[0] - x[i]), (p[1] - y[i])]; const f = q[0] * tx[i] + q[1] * ty[i], d = -q[0] * ty[i] + q[1] * tx[i]; if (Math.abs(f) < 60 && Math.abs(d) < 75) for (let j = -9; j < 10; j++) pitAt[((i + j + N) % N) + (d > 0 ? 0 : N)] = 1; }
  const edge = (i, left) => { if (pitAt[left ? i : N + i]) return H.w + 3.6; const c = k[i], w = Math.min(wall[left ? i : N + i], 34) + 1.2, inner = (left ? c : -c) > 1 / 60 ? .90 / Math.abs(c) : 99; return Math.max(H.w + 2.4, Math.min(w, inner)); };
  const woods = H.nt ? { n: H.nt, x: get('tx'), y: get('ty'), h: get('th'), k: get('tk') } : null;
  return { ...H, woods, N, ds, x, y, z, tx, ty, line, kr, k, run, hgt, ls: get('ls'), kl: (i) => kerb[i], krr: (i) => kerb[N + i], edge, pitAt, START: H.start ?? 430, grav: (i, left, o = 0) => (gr ? gr[((left ? 0 : 2) + o) * N + i] / 4 : 0), trees: (px, py) => (wood ? wood[Math.min(H.ny - 1, Math.max(0, Math.round((py - H.oy) / H.cell))) * H.nx + Math.min(H.nx - 1, Math.max(0, Math.round((px - H.ox) / H.cell)))] : -1), wood, wrap, lerp, at, find, ground, gap, corners: H.corners };
};
/* how fast each machine can take every metre of the lap */
export const pace = (t, spec) => { const { N, ds } = t, v = new Float32Array(N); for (let i = 0; i < N; i++) v[i] = Math.min(spec.top, Math.sqrt(spec.lat / Math.max(Math.abs(t.kr[i]) - spec.down, 1e-5))); const acc = (u) => Math.min(spec.acc, spec.pow / Math.max(u, 10)) * (1 - (u / (spec.top * 1.03)) ** 2.6);
  for (let r = 0; r < 2; r++) { for (let i = 0; i < N; i++) { const j = (i + 1) % N; v[j] = Math.min(v[j], Math.sqrt(v[i] * v[i] + 2 * ds * Math.max(acc(v[i]), 0))); } for (let i = N - 1; i >= 0; i--) { const j = (i + 1) % N; v[i] = Math.min(v[i], Math.sqrt(v[j] * v[j] + 2 * ds * (spec.brk + spec.bd * v[j] * v[j]) * .82)); } } return v; };
