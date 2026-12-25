/* Where each machine comes apart. A model file is a few welded shells; this finds the loose pieces in them, saws the rest where the
   real car has its joints, and gives every point the number of the part it belongs to. Nose is -y, the driver's left is +x, up is z. */

/* name, where it is held (a hinge to hang from), how hard a knock it takes, and which way it bends. Left first; "2" makes the right one too */
export const PARTS = {
  f1: [['body'], ['wing2', [.42, -2.30, .22], .10, 'front wing'], ['nose', [0, -1.98, .36], .34, 'nose'], ['mirror2', [.30, -.62, .68], .20, 'mirror'], ['rear', [0, 1.95, .62], .32, 'rear wing'], ['arm2', [.16, -1.45, .40], 9, ''], ['link2', [.22, 1.62, .34], 9, ''], ['floor2', [.60, .40, .14], .24, 'floor'], ['fin', [0, 1.0, .72], .55, 'engine cover']],
  wec: [['body'], ['corner2', [.55, -1.35, .50], .20, 'front corner'], ['nose', [0, -1.75, .36], .30, 'nose'], ['mirror2', [.80, -.98, .72], .16, 'mirror'], ['rear', [0, 2.10, .72], .34, 'rear wing'], ['tail2', [.55, 1.60, .55], .26, 'rear corner'], ['door2', [.72, -.62, .55], .34, 'door'], ['fin', [0, .95, .80], .50, 'fin']],
  gp: [['body'], ['winglet2', [.17, -.62, .86], .08, 'winglet'], ['screen', [0, -.62, 1.02], .22, 'screen'], ['side2', [.16, -.20, .62], .20, 'fairing'], ['tail', [0, .62, .90], .30, 'tail'], ['nose', [0, -.70, .80], .30, 'nose']],
};
const S = (x) => (x > 0 ? '+' : '-');
/* c: middle of the triangle. b: the box around the loose piece it is in (lo, hi) */
const WHERE = {
  f1: (c, b) => { const x = Math.abs(c[0]), y = c[1], z = c[2], by = (b.lo[1] + b.hi[1]) / 2, bx = Math.min(Math.abs(b.lo[0]), Math.abs(b.hi[0])), one = b.lo[0] * b.hi[0] > 0;
    if (y < -1.99) return x > .36 && z < .5 ? 'wing' + S(c[0]) : 'nose';
    if (one && b.lo[1] > -.75 && b.hi[1] < -.30 && b.lo[2] > .60 && bx > .17) return 'mirror' + S(c[0]);
    if (b.lo[1] > 1.86 && b.hi[2] > .80) return 'rear'; if (y > 1.86 && z > .66) return 'rear';
    if (one && bx > .12 && b.hi[1] < -.90 && b.hi[0] - b.lo[0] > .2) return 'arm' + S(c[0]);
    if (one && by > 1.2 && by < 2.0 && bx > .05 && Math.max(Math.abs(b.lo[0]), Math.abs(b.hi[0])) > .48) return 'link' + S(c[0]);
    if (z < .34 && x > .63 && y > -1.3 && y < 2.05) return 'floor' + S(c[0]);
    if (Math.max(Math.abs(b.lo[0]), b.hi[0]) < .02 && b.lo[1] > .4 && b.hi[2] > .95) return 'fin'; return 'body'; },
  wec: (c, b) => { const x = Math.abs(c[0]), y = c[1], z = c[2];
    if (b.lo[1] > -1.2 && b.hi[1] < -.8 && Math.min(Math.abs(b.lo[0]), Math.abs(b.hi[0])) > .75 && z > .6) return 'mirror' + S(c[0]);
    if (y < -1.12 && x > .56) return 'corner' + S(c[0]); if (y < -1.80) return 'nose';
    if (y > 1.95 && z > .80) return 'rear'; if (y > 1.12 && x > .56 && z < .86) return 'tail' + S(c[0]);
    if (x < .06 && y > .45 && z > .84) return 'fin';
    if (x > .60 && y > -.70 && y < .30 && z > .20) return 'door' + S(c[0]); return 'body'; },
  gp: (c, b, m) => { const x = Math.abs(c[0]), y = c[1], z = c[2], skin = /^(paint|carbon|sticker)$/.test(m); if (m === 'Glass') return 'screen'; if (y > .60 && z > .865 && m !== 'titanium') return 'tail'; if (!skin && m !== 'dark') return 'body';
    if (y < -.50 && z > (skin ? .645 : .78) && (skin || b.hi[1] < -.5)) return x > .168 && z < .92 ? 'winglet' + S(c[0]) : 'nose';
    if ((skin || (b.hi[0] - b.lo[0] > .5 && b.hi[2] < .62)) && y < .40 && x > .085 && z < .80 && b.lo[1] < -.02) return 'side' + S(c[0]); return 'body'; },
};
/* the list with left and right written out, and quick look-ups */
export const partsOf = (name) => { const L = []; for (const [n, at, hold, say] of PARTS[name]) { if (n.endsWith('2')) for (const s of [1, -1]) L.push({ id: n.slice(0, -1) + (s > 0 ? '+' : '-'), at: [at[0] * s, at[1], at[2]], side: s, hold, say }); else L.push({ id: n, at: at || [0, 0, .4], side: 0, hold: hold ?? 99, say }); } return Object.assign(L, { of: Object.fromEntries(L.map((p, i) => [p.id, i])) }); };

/* one mesh, moved into the car's own space and sawn up. A triangle that crosses a joint is split there, a little unevenly, so the
   break looks torn. Points on a cut belong to one side each, and remember the other */
export const saw = (THREE, name, list, geo, M, mat, skip = false) => {
  const pa = geo.attributes.position, n = pa.count, ix0 = geo.index, P = [], v = new THREE.Vector3(), I0 = new Uint32Array(ix0.count); for (let i = 0; i < n; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(M); P.push(v.x, v.y, v.z); } for (let i = 0; i < I0.length; i++) I0[i] = ix0.getX(i);
  /* points in the same place are the same point */
  const id = new Int32Array(n), H = 1 << Math.ceil(Math.log2(n * 2 + 2)), tab = new Int32Array(H).fill(-1), q = (a) => Math.round(a * 500); for (let i = 0; i < n; i++) { const a = q(P[i * 3]), b = q(P[i * 3 + 1]), c = q(P[i * 3 + 2]); let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & (H - 1); for (;;) { const j = tab[h]; if (j < 0) { tab[h] = id[i] = i; break; } if (q(P[j * 3]) === a && q(P[j * 3 + 1]) === b && q(P[j * 3 + 2]) === c) { id[i] = j; break; } h = (h + 1) & (H - 1); } }
  const up = id.slice(), root = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }; for (let k = 0; k < I0.length; k += 3) { const a = root(id[I0[k]]); up[root(id[I0[k + 1]])] = a; up[root(id[I0[k + 2]])] = a; }
  const box = new Map(), where = WHERE[name], ix = [], part = [], made = [], cuts = new Map(); for (let k = 0; k < I0.length; k++) { const r = root(id[I0[k]]); let b = box.get(r); if (!b) box.set(r, b = { lo: [9, 9, 9], hi: [-9, -9, -9] }); for (let e = 0; e < 3; e++) { const x = P[I0[k] * 3 + e]; if (x < b.lo[e]) b.lo[e] = x; if (x > b.hi[e]) b.hi[e] = x; } }
  const c = [0, 0, 0], w = [0, 0, 0], of = (b) => list.of[where(w, b, mat)] ?? 0;
  /* where a joint crosses an edge: the same answer from both triangles that share it */
  const cross = (i, j, b, A) => { const a_ = Math.min(i, j), b_ = Math.max(i, j), key = a_ * 1e6 + b_, had = cuts.get(key); if (had !== undefined) return had; let lo = 0, hi = 1; const at = (t) => { for (let e = 0; e < 3; e++) w[e] = P[a_ * 3 + e] + (P[b_ * 3 + e] - P[a_ * 3 + e]) * t; return of(b); }, first = i === a_ ? A : -1; const A0 = first >= 0 ? first : at(.004); for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; if (at(m) === A0) lo = m; else hi = m; } const L = Math.hypot(P[a_ * 3] - P[b_ * 3], P[a_ * 3 + 1] - P[b_ * 3 + 1], P[a_ * 3 + 2] - P[b_ * 3 + 2]), r = Math.sin(id[a_] * 12.9898 + id[b_] * 78.233) * 43758.5453, t = Math.min(.97, Math.max(.03, lo + (r - Math.floor(r) - .5) * Math.min(.5, .055 / Math.max(L, .001)))), k = n + made.length; made.push([a_, b_, t]); for (let e = 0; e < 3; e++) P.push(P[a_ * 3 + e] + (P[b_ * 3 + e] - P[a_ * 3 + e]) * t); cuts.set(key, k); return k; };
  for (let f = 0; f < I0.length; f += 3) { const T = [I0[f], I0[f + 1], I0[f + 2]]; if (skip) { ix.push(...T); part.push(0); continue; } const b = box.get(root(id[T[0]])); for (let e = 0; e < 3; e++) c[e] = (P[T[0] * 3 + e] + P[T[1] * 3 + e] + P[T[2] * 3 + e]) / 3; const K = T.map((i) => { for (let e = 0; e < 3; e++) w[e] = P[i * 3 + e] * .98 + c[e] * .02; return of(b); });
    if (K[0] === K[1] && K[1] === K[2]) { ix.push(T[0], T[1], T[2]); part.push(K[0]); continue; } const o = K[1] === K[2] ? 0 : K[0] === K[2] ? 1 : K[0] === K[1] ? 2 : -1; if (o < 0) { for (let e = 0; e < 3; e++) w[e] = c[e]; ix.push(T[0], T[1], T[2]); part.push(of(b)); continue; }
    const a = T[o], d = T[(o + 1) % 3], g = T[(o + 2) % 3], x = cross(a, d, b, K[o]), y = cross(a, g, b, K[o]); ix.push(a, x, y, x, d, g, x, g, y); part.push(K[o], K[(o + 1) % 3], K[(o + 1) % 3]); }
  const nt = part.length, n1 = n + made.length, wid = (i) => (i < n ? id[i] : i);
  /* who else touches this point */
  const own = new Uint8Array(n1).fill(255), near = new Map(), first = new Uint8Array(n1).fill(255), extra = [], twin = new Map(); for (let f = 0; f < nt; f++) for (let e = 0; e < 3; e++) { const k = wid(ix[f * 3 + e]); if (first[k] === 255) first[k] = part[f]; else if (first[k] !== part[f]) { let s = near.get(k); if (!s) near.set(k, s = new Set([first[k]])); s.add(part[f]); } }
  for (let f = 0; f < nt; f++) for (let e = 0; e < 3; e++) { const i = ix[f * 3 + e], p = part[f]; if (own[i] === 255) own[i] = p; else if (own[i] !== p) { const key = i * 32 + p; let j = twin.get(key); if (j === undefined) { j = n1 + extra.length; extra.push([i, p]); twin.set(key, j); } ix[f * 3 + e] = j; } }
  const N = n1 + extra.length, g = new THREE.BufferGeometry(), src = (i) => (i < n1 ? i : extra[i - n1][0]), grow = (size, get) => { const o = new Float32Array(N * size); for (let i = 0; i < N; i++) { const s = src(i); if (s < n) for (let e = 0; e < size; e++) o[i * size + e] = get(s, e); else { const [a, b, t] = made[s - n]; for (let e = 0; e < size; e++) { const u = get(a, e); o[i * size + e] = u + (get(b, e) - u) * t; } } } return new THREE.BufferAttribute(o, size); };
  { const o = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const s = src(i) * 3; o[i * 3] = P[s]; o[i * 3 + 1] = P[s + 1]; o[i * 3 + 2] = P[s + 2]; } g.setAttribute('position', new THREE.BufferAttribute(o, 3)); }
  { const na = geo.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(M), F = new Float32Array(n * 3); for (let i = 0; i < n; i++) v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize().toArray(F, i * 3); g.setAttribute('normal', grow(3, (s, e) => F[s * 3 + e])); }
  const G = ['getX', 'getY', 'getZ', 'getW']; for (const a in geo.attributes) if (a !== 'position' && a !== 'normal') { const A = geo.attributes[a]; g.setAttribute(a, grow(A.itemSize, (s, e) => A[G[e]](s))); }
  { const o = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const p = i < n1 ? own[i] : extra[i - n1][1], s = near.get(wid(src(i))); let ot = 0; if (s) for (const x of s) if (x !== p) { ot = x + 1; if (x) break; } o[i * 2] = p === 255 ? 1 : p + 1; o[i * 2 + 1] = ot; } g.setAttribute('_part', new THREE.BufferAttribute(o, 2)); }
  /* triangles in order of their part, so a part can be drawn alone */
  const count = new Uint32Array(list.length + 1); for (let f = 0; f < nt; f++) count[part[f] + 1]++; for (let i = 1; i <= list.length; i++) count[i] += count[i - 1]; const from = count.slice(), I = N > 65535 ? new Uint32Array(ix.length) : new Uint16Array(ix.length); for (let f = 0; f < nt; f++) { const k = count[part[f]]++ * 3; I[k] = ix[f * 3]; I[k + 1] = ix[f * 3 + 1]; I[k + 2] = ix[f * 3 + 2]; } g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData.from = from; g.userData.solo = [];
  for (let p = 0; p < list.length; p++) for (let k = from[p] * 3; k < from[p + 1] * 3; k++) { const L = list[p]; L.lo ??= [9, 9, 9]; L.hi ??= [-9, -9, -9]; for (let e = 0; e < 3; e++) { const x = P[src(I[k]) * 3 + e]; if (x < L.lo[e]) L.lo[e] = x; if (x > L.hi[e]) L.hi[e] = x; } }
  return g;
};
/* just one part of a sawn mesh, sharing its points */
export const solo = (THREE, g, p) => { if (g.userData.solo[p] !== undefined) return g.userData.solo[p]; const a = g.userData.from[p] * 3, b = g.userData.from[p + 1] * 3; if (a === b) return g.userData.solo[p] = null; const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(new THREE.BufferAttribute(g.index.array.slice(a, b), 1)); return g.userData.solo[p] = o; };
