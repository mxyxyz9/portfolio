/* Handwriting made of pen strokes, not a font: every letter is the path a pen takes, so it can write itself with a pen following.
   Each letter: how wide it is, then its strokes. A stroke is points along a curve; a point ending in ! is a sharp turn. Small letters are 5 high. */
const RAW = `a 5.5 4.5,4.2 3.2,5 1.4,4.4 .5,2.4 1.2,.5 2.7,.2 4.1,1.6 4.6,4.6! 4.5,1.6 4.9,.3 5.6,.5
b 5.2 .9,8.4 .8,4 .8,.4! .9,2.8 2.2,4.9 4,4.5 4.6,2.5 3.7,.5 2,.1 .8,1.1
c 4.6 4.2,4.1 3,5 1.3,4.4 .5,2.4 1.2,.5 2.9,.1 4.4,1
d 5.7 4.5,4.2 3.1,5 1.3,4.3 .5,2.3 1.2,.4 2.8,.2 4.2,1.7 4.9,8.4! 4.6,3 4.8,.6 5.6,.4
e 4.9 .7,2.4 2.8,2.6 4.2,3.4 3.9,4.6 2.6,5.05 1.1,4.2 .5,2.2 1.3,.4 2.9,.1 4.6,1.1
f 3.6 4,7.5 3,8.5 1.9,7.6 1.6,5 1.5,0/.2,4.7 3.4,4.9
g 5.4 4.5,4.2 3.1,5 1.3,4.3 .5,2.5 1.3,.8 2.8,.6 4.2,2 4.6,4.7! 4.5,.5 4,-2.4 2.3,-3.2 .6,-2.4
h 5.2 .9,8.4 .8,4 .8,.1! 1,2.8 2.4,4.8 3.9,4.6 4.3,3 4.3,1 4.8,.2
i 2.1 .9,4.9 .8,2 1,.4 1.7,.3/.95,7 1.1,7.2
j 2.4 1.6,4.9 1.6,0 1.2,-2.4 -.2,-3/1.65,7 1.8,7.2
k 4.8 .9,8.4 .8,4 .8,.1/4.1,4.9 2.4,3.2 .9,2.5! 2.4,2.1 3.4,.7 4.7,.2
l 2.1 .9,8.4 .8,4 .9,.8 1.7,.3
m 7.8 .7,4.9 .8,2.4 .7,.1! 1,3 2.1,4.9 3.4,4.5 3.8,2.6 3.7,.1! 4,3 5.2,4.9 6.5,4.5 6.9,2.6 6.9,.9 7.4,.2
n 5.2 .7,4.9 .8,2.4 .7,.1! 1,3 2.4,4.9 3.9,4.6 4.3,3 4.3,1 4.8,.2
o 5.2 2.9,5 1.2,4.4 .5,2.4 1.2,.5 2.8,.1 4.3,1.2 4.6,3 3.9,4.6 2.6,5.1
p 5.2 .8,4.9 .8,1 .7,-3.1! .9,2.6 2.2,4.8 3.9,4.5 4.6,2.6 3.7,.6 2.1,.2 .9,1.2
q 5.6 4.5,4.2 3.1,5 1.3,4.3 .5,2.4 1.3,.6 2.8,.4 4.2,1.9 4.6,4.7! 4.5,0 4.5,-3.1! 5.5,-2.2
r 3.6 .7,4.9 .8,2.4 .7,.1! .9,2.9 2,4.7 3.5,4.7
s 4.2 3.7,4.3 2.4,5.1 1,4.4 1.2,3.2 2.8,2.4 3.6,1.3 2.6,.1 .5,.7
t 3.6 1.7,7.2 1.5,3 1.7,.8 2.7,.1 3.5,.6/.2,4.7 3.3,4.9
u 5.4 .7,4.9 .7,1.9 1.5,.2 3,.3 4.2,1.9 4.4,4.9! 4.4,1.3 4.8,.3 5.4,.4
v 4.7 .4,4.9 1.4,2.4 2.3,.1! 3.3,2.6 4.4,4.9
w 6.9 .4,4.9 1.1,2.2 1.9,.1! 2.8,2.4 3.5,4.3! 4.2,2 5,.1! 5.8,2.6 6.6,4.9
x 4.6 .5,4.9 2.4,2.4 4.3,.1/4.1,4.9 2.2,2.4 .3,.1
y 5 .6,4.9 .9,2.4 2,1.1 3.4,1.8 4.4,4.9! 4,.6 3,-2.2 1.6,-3.1 .4,-2.7
z 4.4 .5,4.7 4,4.8! 2.2,2.5 .4,.2! 2.4,.3 4.2,.2
A 6.6 .3,0 1.9,4.4 3.4,8.2! 4.8,4 6.2,0/1.4,2.9 5.2,3
B 5.7 .9,8 .9,4 .8,.1/.8,7.9 3,8.2 4.6,6.9 3.6,4.8 1,4.4! 3.9,4.3 5.2,2.4 3.8,.3 .8,.1
C 5.9 5.5,6.8 4,8.2 1.8,7.4 .6,4.2 1.5,1 3.5,0 5.6,1.1
D 6.1 .9,8 .8,0/.7,8 3.4,7.7 5.4,5.4 5.4,2.8 3.4,.4 .7,.1
E 5.2 4.8,8 .9,7.9! .8,4 .8,.1! 4.9,.2/.9,4.3 4,4.4
F 4.8 4.9,8 .9,7.9! .9,4 .8,0/.9,4.2 4.1,4.3
G 6.2 5.4,6.9 4,8.2 1.8,7.4 .6,4.2 1.5,.9 3.6,.1 5.4,1.4 5.6,3.6! 3.5,3.6
H 6.2 .9,8.1 .8,0/5.3,8.2 5.3,0/.9,4.2 5.3,4.3
I 2.3 1.2,8.1 1.2,4 1.1,0
J 4.4 3.6,8.1 3.6,2.4 2.6,.2 .9,.3 .3,1.6
K 5.6 .9,8.1 .8,0/5,8 2.8,5 .9,3.9! 3,3 5.3,0
L 4.7 .9,8.1 .8,4 .8,.1! 4.5,.2
M 7.3 .7,0 1,8! 3.6,2.8! 6.2,8.1! 6.6,0
N 6.1 .8,0 .8,8! 3,4 5.2,.1! 5.3,8.2
O 6.5 3.4,8.2 1.3,7 .6,4 1.6,.8 3.6,0 5.6,1.4 6.1,4.4 5.1,7.2 3.1,8.3
P 5.2 .9,8 .8,0/.8,7.9 3.3,8.2 4.9,6.6 4,4.4 .9,3.8
Q 6.6 3.4,8.2 1.3,7 .6,4 1.6,.8 3.6,0 5.6,1.4 6.1,4.4 5.1,7.2 3.1,8.3/4,2 6.4,-.8
R 5.6 .9,8 .8,0/.8,7.9 3.3,8.2 4.8,6.6 3.9,4.6 .9,4! 3,3.2 5.2,0
S 5.4 4.9,7 3.4,8.3 1.4,7.5 1.3,5.6 3.5,4.3 5,2.6 4,.4 2,0 .5,1.3
T 5.7 .3,8 5.9,8.1/3.1,8 3.1,4 3,0
U 6.1 .8,8.1 .8,3 1.9,.3 4,.2 5.2,2.6 5.3,8.2
V 6 .3,8.1 1.7,4 3,0! 4.5,4.2 5.9,8.2
W 8.4 .3,8.1 1.3,4 2.3,0! 3.4,3.6 4.3,6.6! 5.2,3.4 6.2,0! 7.3,4.2 8.2,8.2
X 5.9 .5,8.1 3,4 5.6,0/5.3,8.1 2.8,4 .3,0
Y 5.7 .4,8.1 2.9,4.2 5.5,8.1/2.9,4.2 2.8,0
Z 5.4 .5,8 5.1,8.1! 2.7,4 .4,.1! 5.2,.2
0 5.4 2.9,8 1.1,6.8 .6,3.8 1.4,.7 2.9,.1 4.5,1.6 4.8,4.4 4.1,7.2 2.7,8.1
1 3.2 .5,6.4 1.9,8.1! 1.9,4 1.8,0
2 5 .7,6.6 2,8.1 3.9,7.4 4,5.6 2.4,2.8 .5,.2! 2.6,.4 4.7,.2
3 4.9 .8,7.3 2.4,8.2 4,7.1 3.4,5 1.8,4.4! 3.9,4 4.5,2.2 3,.2 .6,.9
4 5.3 3.4,8.1 1.8,5 .4,2.6! 2.8,2.6 4.9,2.8/3.7,5 3.6,0
5 5 4.3,8 1.3,7.9! .9,4.8! 2.6,5.1 4.3,4 4.3,1.8 2.7,.1 .6,.8
6 5 3.7,8 1.8,6.2 .7,3 1.4,.5 3,.1 4.4,1.4 4.1,3.4 2.6,4.1 .9,2.9
7 4.8 .5,8 4.4,8! 2.8,4 1.7,0
8 5 2.7,4.4 1,5.8 1.4,7.7 3,8.1 4.2,6.8 3.4,4.9 1.4,3.4 .8,1.6 2,.2 3.8,.6 4.4,2.4 2.7,4.4
9 5 4.3,6.2 3,8 1.3,7.4 .8,5.6 2,4.2 3.8,5 4.3,6.8! 4,3 3.2,0
. 2.2 .9,.15 1.1,.35
, 2.2 1.2,.4 1.1,-.6 .5,-1.6
' 1.8 1,8.3 .8,6.8
" 3 1,8.3 .8,6.8/2.2,8.3 2,6.8
? 4.6 .6,6.6 1.7,8.2 3.6,7.7 3.8,5.8 2.4,4.2 2.2,2.4/2.1,.15 2.3,.35
! 2.2 1.1,8.2 1,2.4/.95,.15 1.15,.35
: 2.2 1,3.9 1.15,4.1/.95,.3 1.1,.5
- 4 .6,3 3.4,3.1
+ 5 .6,3.2 4.4,3.3/2.5,5.2 2.5,1.3
/ 4.4 4,8.6 .4,-1
& 6.4 5.9,.2 3.6,2.8 1.6,5.8 2,7.8 3.4,8 3.9,6.6 2.6,4.6 .8,2.8 .9,.7 2.6,.1 4.4,1.4 5.6,3.4
( 3 2.4,9 1,6 .9,2.4 2.3,-1.4
) 3 .6,9 2,6 2.1,2.4 .7,-1.4`;
const G = {}; for (const l of RAW.split('\n')) { const i = l.indexOf(' ', 1), j = l.indexOf(' ', i + 1); G[l.slice(0, i)] = { w: +l.slice(i + 1, j), s: l.slice(j + 1).split('/').map((s) => s.trim().split(' ').map((q) => { const c = q.endsWith('!'), [x, y] = q.replace('!', '').split(','); return [+x, +y, c]; })) }; }
/* the lonely slash is its own separator, so it is written out here */ G['/'] = { w: 4.4, s: [[[4, 8.6], [.4, -1]]] };
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* a smooth curve through the points, in small steps */
export const curve = (P, step = .35) => { const out = []; let a = 0; for (let k = 1; k < P.length; k++) if (P[k][2] || k === P.length - 1) { const Q = P.slice(a, k + 1), n = Q.length; a = k; for (let i = 0; i < n - 1; i++) { const p0 = Q[i - 1] || Q[i], p1 = Q[i], p2 = Q[i + 1], p3 = Q[i + 2] || p2, d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), m = Math.max(1, Math.ceil(d / step)); for (let q = i || out.length ? 1 : 0; q <= m; q++) { const t = q / m, f = (b) => { const m1 = (p2[b] - p0[b]) * .5, m2 = (p3[b] - p1[b]) * .5, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p1[b] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[b] + (t3 - t2) * m2; }; out.push([f(0), f(1)]); } } } return out; };

/* ---- setting it ---- text runs in a box; s is the size of a small letter. Gives back strokes [{ p: [[x, y]...], line }] with y going down */
export const write = (text, X, Y, W, s, { lh = 2.35, seed = 7, slant = .10, wild = 1 } = {}) => {
  const u = s / 5, r = rng(seed * 7919 + 13), wide = (w) => [...w].reduce((n, c) => n + (G[c]?.w ?? 3) + .55, 0) * u, sp = 3.3 * u, L = []; for (const para of text.split('\n')) { let row = [], n = 0; for (const w of para.split(' ')) { const k = wide(w); if (row.length && n + sp + k > W) { L.push(row); row = []; n = 0; } n += (row.length ? sp : 0) + k; row.push(w); } L.push(row); }
  const out = []; let y = Y; L.forEach((row, li) => { let x = X + (r() - .3) * 1.2 * u * wild; const lean = (r() - .5) * .006 * wild; for (const w of row) { const up = (r() - .5) * .45 * wild; for (const c of w) { const g = G[c]; if (!g) { x += 3 * u; continue; } const k = 1 + (r() - .5) * .07 * wild, sl = slant + (r() - .5) * .05 * wild, dy = up + (r() - .5) * .35 * wild; for (const q of g.s) { const jig = q.map(([a, b, z]) => [a + (r() - .5) * .22 * wild, b + (r() - .5) * .22 * wild, z]); out.push({ line: li, p: curve(jig).map(([a, b]) => { const h = b * k + dy; return [x + (a * k + h * sl) * u, y - h * u + (x - X) * lean]; }) }); } x += (g.w + .55) * u; } x += sp; } y += s * lh; });
  return { strokes: out, bottom: y - s * lh + s * .7, lines: L.length };
};
/* a drawing: strokes given straight as points, y going down */
export const draw = (list, line = 0) => list.map((p) => ({ line, p: curve(p.map((q) => [q[0], q[1], q[2]]), .02) }));

/* ---- ink that knows when it was written ---- red is how much ink, green which part it belongs to, blue how far through that part the pen was.
   A shader can then show the page at any moment, so writing it costs nothing */
export const ink = (parts, w, h, px, pen) => {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.lineCap = x.lineJoin = 'round'; const track = []; let T = 0; const groups = new Map(); parts.forEach((s) => { if (!groups.has(s.line)) groups.set(s.line, []); groups.get(s.line).push(s); }); const keys = [...groups.keys()], n = keys.length;
  keys.forEach((key, gi) => { const S = groups.get(key), len = (p) => p.reduce((a, q, i) => a + (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0); let tot = 0, last = null; const info = S.map((s) => { const hop = last ? Math.hypot(s.p[0][0] - last[0], s.p[0][1] - last[1]) * .45 : 0, l = Math.max(len(s.p), .0005); last = s.p[s.p.length - 1]; const a = tot + hop; tot = a + l; return [a, l]; });
    S.forEach((s, i) => { const [a, l] = info[i]; let d = a; track.push([T + a, s.p[0][0], s.p[0][1], 0]); for (let k = 1; k < s.p.length; k++) { const p = s.p[k - 1], q = s.p[k], e = d + Math.hypot(q[0] - p[0], q[1] - p[1]), f = (d - a) / l, press = .86 + .26 * Math.sin(Math.min(1, f * 1.1) * Math.PI) - .10 * f; x.strokeStyle = `rgb(255,${Math.round((gi + .5) / n * 255)},${Math.round(1 + (e / tot) * 253)})`; x.lineWidth = (s.w || pen) * px * press; x.beginPath(); x.moveTo(p[0] * px, p[1] * px); x.lineTo(q[0] * px, q[1] * px); x.stroke(); track.push([T + e, q[0], q[1], 1]); d = e; } }); groups.get(key).t0 = T; groups.get(key).t1 = T + tot; T += tot + (last ? .02 : 0); });
  const spans = keys.map((k) => [groups.get(k).t0 / T, groups.get(k).t1 / T]); let at = 0;
  return { canvas: c, n, spans, total: T, /* where the pen is at t, 0 to 1 */ pen: (t) => { const q = t * T; if (at >= track.length || track[at][0] > q) at = 0; while (at < track.length - 2 && track[at + 1][0] < q) at++; const a = track[at], b = track[Math.min(at + 1, track.length - 1)], f = Math.min(1, Math.max(0, (q - a[0]) / Math.max(1e-6, b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, b[3] ? 0 : Math.sin(f * Math.PI)]; }, /* which part, and how far through it */ where: (t) => { let i = spans.findIndex((s) => t <= s[1]); if (i < 0) i = n - 1; return [i, Math.min(1, Math.max(0, (t - spans[i][0]) / (spans[i][1] - spans[i][0])))]; } };
};
