/* Five showrooms written as light. One function answers "what do you see from p, looking along d?"
   and it is used three times: for the backdrop, for the reflections in the paint, and for the wet floor.
   Metres, z up, the car's nose points to -y. r is how blurry the answer may be (an angle). */
export const SHOWROOMS = ['Racetrack', 'Tunnel'];

export const WORLD = /* glsl */`
uniform float uT, uRun, uV, uHour, uOrb, uF, uLights; uniform int uA, uB; uniform vec3 uGo; uniform sampler2D uAds, uFans; uniform float uK, uTR; /* how hard the track bends, and the tunnel's radius */
const float PI = 3.14159265;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h1(float n){ return fract(sin(n * 91.345) * 47453.545); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbn(vec3 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * vn3(p); p = p * 2.03 + 7.1; a *= .5; } return s + a * .98; }
float fbm3(vec3 p){ return fbn(p, OCT); }
/* a bar of half width h, seen through a blur of half width w */
float bar(float d, float h, float w){ w = max(w, 1e-4); return clamp((min(d + w, h) - max(d - w, -h)) / (2. * w), 0., 1.); }
float rep(float x, float g){ return (fract(x / g) - .5) * g; }
float bars(float x, float g, float h, float w){ return mix(bar(rep(x, g), h, w), 2. * h / g, smoothstep(.35 * g, .9 * g, w)); }
float stars(vec3 d, float n){ vec3 q = d * n, c = floor(q); float s = h3(c), l = length(fract(q) - .5); return s > .955 ? smoothstep(.15, .0, l) * pow((s - .955) * 22., 2.) : 0.; }
vec3 blaze(float t){ return mix(vec3(1., .05, .02), vec3(1., .72, .10), t); }

/* ---- 0. a night race on a wet straight ---- */
vec3 crowd(vec2 q, float w){ q.y -= .22 * pow(max(sin(q.x * .11 - uT * 1.9), 0.), 8.); float r = floor(q.y / .86), f = q.y - r * .86, l = clamp(log2(max(w * 150., 1.)), 0., 7.); vec4 o = vec4(0.);
  for (int i = 0; i < 2; i++) { float k = r - 1. + float(i), h = f + .86 * (1. - float(i)); if (h > 1.26) continue; vec4 s = textureLod(uFans, vec2(q.x / 26. + k * .377, 1. - (mod(k * 5. + 8., 8.) + 1.) / 8. + clamp(h / 1.28, .012, .985) / 8.), l); float a = mix(smoothstep(.28, .62, s.a), s.a, min(l * .5, 1.)); o += vec4(s.rgb * (.55 + .45 * smoothstep(.1, .8, h)), 1.) * a * (1. - o.a); }
  o.rgb = mix(vec3(dot(o.rgb, vec3(.3, .6, .1))), o.rgb, .78); vec3 c = o.rgb * vec3(.60, .54, .52) + vec3(.012, .010, .014) * (1. - o.a); return mix(c, vec3(.17, .10, .085) * (.45 + 1.1 * vn(vec2(q.x * .05, q.y * 2.6))), smoothstep(.6, 2.4, w)); }
/* the first time a ray crosses |x| = W on a road that bends as x = K y^2 / 2 */
float exitT(vec3 p, vec3 d, float W, out float sx){ float A = -.5 * uK * d.y * d.y, B = d.x - uK * p.y * d.y, C = p.x - .5 * uK * p.y * p.y, best = 1e4; sx = d.x > 0. ? 1. : -1.; for (int i = 0; i < 2; i++) { float s = i == 0 ? 1. : -1., c = C - s * W, D = B * B - 4. * A * c; if (D < 0.) continue; D = sqrt(D); float t1 = -2. * c / (B + D), t2 = -2. * c / (B - D); if (t1 > 1e-3 && t1 < best) { best = t1; sx = s; } if (t2 > 1e-3 && t2 < best) { best = t2; sx = s; } } return best; }
float face(vec3 q, vec3 d){ return max(abs(d.x - uK * q.y * d.y), 1e-4); }
vec3 trackSky(vec3 p, vec3 d, float r){
  vec3 c = mix(vec3(.036, .032, .050), vec3(.003, .006, .018), smoothstep(0., .42, d.z)) + vec3(.17, .080, .040) * exp(-max(d.z, 0.) * 14.) * (.55 + .45 * d.y * d.y); if (r < .01) c += vec3(.5, .55, .7) * stars(d, 80.) * smoothstep(.12, .5, d.z); float sx, ax, run = uRun, sp = uV * uV * 5.; if (d.z < 0.) c = vec3(.020, .017, .020);
  float t = exitT(p, d, 27., sx); vec3 q = p + d * t; if (q.z < 15.6 && q.z > 1.6 && t < 700.) { float w = t * r, y = q.y + run; vec3 st = crowd(vec2(y, q.z), w + sp) * (.30 + .9 * exp(-abs(q.z - 7.) * .13)) * (.75 + .5 * vn(vec2(y * .06, 2.))); vec2 g = floor(vec2(y * 1.75, q.z * 1.35)); float ph = h1(g + floor(uT * (1.4 + h1(g.yx) * 2.))); st += vec3(2.2, 2.4, 2.8) * step(.9975, ph) * smoothstep(.32, .1, length(fract(vec2(y * 1.75, q.z * 1.35)) - .5)) * (1. - smoothstep(.1, .5, w + sp));
    float sm = pow(fbm(vec2(y * .045 + uT * .02, q.z * .16 - uT * .10)), 2.2) * smoothstep(.50, .78, vn(vec2(y * .021 + 7., 3.))) * (1. - smoothstep(9., 15.5, q.z)); st = st * (1. - sm * 1.1) + vec3(1., .070, .035) * sm * 1.9; { float fc = floor(y / 31.), fx = (fract(y / 31.) - .5) * 31. - (h1(fc + 2.) - .5) * 18., fz = q.z - 4.2 - 5. * h1(fc + 9.); st += vec3(6., .55, .22) * exp(-(fx * fx + fz * fz) / (.05 + w * w + sp * .1)) * step(.55, h1(fc)) * (.75 + .25 * sin(uT * 19. + fc)); }
    float aisle = bars(y, 24., .75, w + sp); st = mix(st, vec3(.05, .047, .052) + .03 * bars(q.z, .37, .09, w), aisle); st = mix(st, vec3(.75, .70, .62) * 1.5, bar(q.z - 15.4, .13, w + .02)); st = mix(st, vec3(.055), bar(q.z - 1.9, .30, w)); st *= smoothstep(.5, .8, abs(rep(y + 40., 96.)) / 3.); c = mix(c, st, exp(-t * .010)); }
  t = exitT(p, d, 12.5, sx); q = p + d * t; ax = face(q, d); if (t < 700.) { float w = t * r, wy = w / max(.12, ax) + sp, y = q.y + run; float lamp = bars(y, 11., 1.15, wy) * bar(q.z - 8.6, .30, w); c = mix(c, vec3(.02), bars(y, 11., 1.3, wy) * bar(q.z - 8.6, .42, w)); c += vec3(1., .955, .88) * lamp * 20. * exp(-t * .006); c = mix(c, vec3(.030), bars(y + 5.5, 11., .07, wy) * step(q.z, 8.4) * .85); c = mix(c, vec3(.05), bar(q.z - 8.95, .05, w) * .8); }
  t = exitT(p, d, 9.2, sx); q = p + d * t; ax = face(q, d); if (q.z < 1.2 && t < 500.) { float w = t * r, wy = w / max(.12, ax) + sp, y = q.y + run, k = floor(y / 7.), u = fract(y / 7.); u = sx < 0. ? u : 1. - u; float row = floor(mod(k + (sx < 0. ? .5 : 3.5), 6.)), lod = log2(max(max(wy * 146., w * 116.), 1.)); vec3 a = textureLod(uAds, vec2(clamp(u, .004, .996), 1. - (row + clamp((1.12 - q.z) / 1.0, .02, .98)) / 8.), min(lod, 5.)).rgb; a = mix(a, vec3(.62, .16, .10) * (.4 + 1.2 * vn(vec2(y * .04, q.z * 9.))), smoothstep(.7, 3., wy)); a *= 1.05 * bar(q.z - .62, .50, w + .008); c = mix(c, a + vec3(.012), exp(-t * .007)); }
  if (abs(d.y) > .02) { /* overhead: the start lights, then a bridge with my name on it, every 420 m */
    float dir = d.y > 0. ? 1. : -1., m = mod((p.y - (dir > 0. ? 13. : -14.2) + run) * -dir, 420.), m2 = mod((p.y - 223. + run) * -dir, 420.); t = m2 / abs(d.y); q = p + d * t; float w = t * r, x = q.x - .5 * uK * q.y * q.y; if (abs(x) < 14.5 && q.z < 9.5) { float u = clamp(x * dir / 26. + .5, .004, .996); vec3 a = textureLod(uAds, vec2(u, 1. - (5. + clamp((8.9 - q.z) / 3.2, .02, .98)) / 8.), clamp(log2(max(w * 40., 1.)), 0., 5.)).rgb; c = mix(c, a * .95, bar(q.z - 7.3, 1.55, w) * bar(x, 13.2, w) * exp(-t * .004)); c = mix(c, vec3(.05), max(bar(q.z - 8.95, .09, w), bar(q.z - 5.65, .09, w)) * bar(x, 13.4, w)); c = mix(c, vec3(.045), bar(abs(x) - 13.2, .28, w) * step(q.z, 9.)); }
    t = m / abs(d.y); q = p + d * t; w = t * r; x = q.x - .5 * uK * q.y * q.y; if (abs(x) < 12.5 + w) { float tr = bar(q.z - 6.6, .42, w), tz = q.z - 6.6; float g = mix(.010, .075, max(max(bars(x + tz, .84, .035, w), bars(x - tz, .84, .035, w)), max(bar(tz - .38, .045, w), bar(tz + .38, .045, w)))); c = mix(c, vec3(g), tr); if (abs(x) < 3.4 + w * 3.) { vec2 bx = abs(vec2(x, q.z - 5.92)) - vec2(3.05, .40); float bd = max(bx.x, bx.y); c = mix(c, vec3(.012), smoothstep(w + .01, -w, bd)); for (int i = 0; i < 5; i++) { float l = length(vec2(x * dir - (float(i) - 2.) * 1.2, q.z - 5.92)); c = mix(c, vec3(.045, .012, .010), smoothstep(.29 + w, .29 - w, l)); c += uGo * smoothstep(.27 + w, .27 - w, l) * step(float(i) + .5, uLights); } } } }
  return c; }

/* ---- 1. arches of light on a waterline ---- */
#define TR uTR
float wave(float y){ float a = .5 + .5 * cos(6.2831 * (y / 8.05 + uT * .34)); return mix(.07 + 1.35 * a * a * a * a, .30, smoothstep(0., .4, uV)); }
vec3 tunnelSky(vec3 p, vec3 d, float r){
  float a = max(d.x * d.x + d.z * d.z, 1e-5), b = p.x * d.x + p.z * d.z, c0 = min(p.x * p.x + p.z * p.z, TR * TR * .96) - TR * TR, t = (-b + sqrt(max(b * b - a * c0, 0.))) / a, y = p.y + d.y * t; vec3 c; float END = 26.;
  if (y > END) { float te = (END - p.y) / d.y; vec2 q = (p + d * te).xz; float l = length(q) / TR; c = mix(vec3(3.4, 2.7, 2.1), vec3(3.0, .72, .16), smoothstep(.05, 1.0, l)); return c * mix(1., .6, l * l); }
  float w = t * r / max(.10, sqrt(a)) + uV * uV * .34, s = y + uRun, L = bars(s, 1.15, .085, w), k = floor(s / 1.15), wv = wave(k * 1.15 - uRun * .92), red = step(.86, h1(k * 1.7)) * (1. - smoothstep(.5, 1.4, w)); vec3 col = mix(vec3(1., .955, .89) * 11., vec3(4.6, .10, .035), red);
  float an = atan(p.z + d.z * t, p.x + d.x * t), seam = bars(an, PI / 18., .004, w / TR * .6); c = col * L * wv; float side = max(bars(s, 1.15, .26, w * 1.3) - L, 0.); c += col * .035 * side * wv; c += vec3(.030, .027, .027) * (1. - L) * (.4 + wave(y)) * (1. - seam * .8); c += vec3(1., .86, .72) * pow(vn(vec2(an * 34., s * .022)), 9.) * uV * 34.; float hz = 1. - exp(-t * .018); c = mix(c, vec3(.46, .15, .05) * smoothstep(-6., END, y) + vec3(.012), hz * .5); float fa = 1. - exp(-max(-y - 14., 0.) * .011); return mix(c, vec3(1.3, .42, .14), fa * fa); }


/* ---- 2. one giant sun, twenty-four hours ---- */
vec3 sunAt(float h, out float el){ float f = (h - 6.) / 12.; float az = radians(mix(-52., -24., clamp(f, -.1, 1.1))); el = sin(f * PI) * 1.02; float e = el * .44; return normalize(vec3(sin(az) * cos(e), cos(az) * cos(e), sin(e))); }
vec3 sunSky(vec3 p, vec3 d, float r){
  float el, em; float h = mod(uHour, 24.); vec3 S = sunAt(h, el); float hm = mod(h + 12., 24.); vec3 M = sunAt(hm, em); float day = smoothstep(.05, .75, el), dusk = exp(-pow((el - .02) / .30, 2.)), night = smoothstep(.12, -.35, el); float z = clamp(d.z, 0., 1.), toS = max(dot(normalize(d.xy + 1e-5), normalize(S.xy)), 0.);
  vec3 c = mix(vec3(.55, .74, .95) * 1.05, vec3(.06, .19, .55), pow(z, .55)) * day * .8 * (1. - .7 * dusk); vec3 du = mix(mix(vec3(1.25, .30, .07), vec3(1.0, .16, .16), smoothstep(0., .16, z)), mix(vec3(.30, .06, .20), vec3(.045, .025, .12), smoothstep(.25, .8, z)), smoothstep(.04, .40, z)); du *= .30 + .85 * toS * toS; c += du * dusk * .62; c += mix(vec3(.018, .034, .080), vec3(.001, .003, .012), pow(z, .5)) * night;
  if (r < .02) { c += vec3(.9, .95, 1.1) * (stars(d, 90.) + .5 * stars(d.zxy, 170.)) * night * smoothstep(.0, .16, z); } float mw = exp(-pow(dot(d, normalize(vec3(.62, .30, -.55))) * 4.5, 2.)); c += vec3(.10, .12, .20) * mw * pow(fbn(d * 5. + 2., 3), 1.6) * 1.5 * night; float ca = acos(clamp(dot(d, S), -1., 1.)), R = .285, w = max(r, .0015); float disc = smoothstep(R + w, R - w, ca); vec3 dc = mix(mix(vec3(2.3, .10, .030), vec3(3.0, 1.15, .16), smoothstep(-.02, .46, d.z)), vec3(5., 4.7, 4.2), smoothstep(.35, .95, el)); c = mix(c, dc, disc); c += mix(vec3(.72, .13, .045), vec3(.55, .52, .45), day) * exp(-max(ca - R, 0.) * 5.5) * (1. - disc) * smoothstep(-.42, -.05, el);
  ca = acos(clamp(dot(d, M), -1., 1.)); R = .20; disc = smoothstep(R + w, R - w, ca) * night; if (disc > 0.) { vec3 u = normalize(cross(M, vec3(0, 0, 1))), v = cross(u, M); vec2 q = vec2(dot(d, u), dot(d, v)) / R; float m = fbm(q * 2.6 + 4.), cr = fbm(q * 9. + 9.); c = mix(c, vec3(.80, .85, .96) * mix(.26, 1.0, smoothstep(.30, .66, m + (cr - .5) * .35)) * (1. - .35 * dot(q, q)), disc); } c += vec3(.09, .12, .19) * exp(-max(ca - R, 0.) * 6.) * night * (1. - disc) * smoothstep(-.3, .1, em); return c; }

/* ---- 3. parked in orbit ---- */
const float ER = .92; /* how wide the planet looks, in radians */
vec3 orbitSky(vec3 p, vec3 d, float r){
  float o = uOrb; vec3 E = normalize(vec3(-.40, 1., -.98)); float ca = acos(clamp(dot(d, E), -1., 1.)); vec3 X = normalize(cross(E, vec3(0, 0, 1))), Z = cross(X, E); float sa = .62 * sin(o); vec3 lim = normalize(Z * cos(sa * 1.0 + .10) + X * sin(sa + .10)); float up = -.055 + .10 * sin(o * .5 + .5); vec3 S = normalize(E * cos(ER + up - .12) + lim * sin(ER + up - .12));
  vec3 c = vec3(0.); if (r < .02) c += vec3(.95, .97, 1.1) * (stars(d, 70.) * .9 + stars(d.yzx, 130.) * .5); { float mw = exp(-pow(dot(d, normalize(vec3(.50, .25, -.62))) * 4., 2.)); c += vec3(.060, .070, .105) * mw * pow(fbn(d * 6. + 3., 3), 1.8) * 1.4; }
  float w = max(r, .0012); if (ca < ER + w) { float s = clamp(ca / ER, 0., 1.), nz = sqrt(max(1. - s * s, 0.)); vec3 t = normalize(d - E * dot(d, E)); vec3 n = normalize(t * s - E * nz); /* point on the globe */
    float day = dot(n, normalize(S - E * .55)), an = o * .35; vec3 q = vec3(n.x * cos(an) - n.z * sin(an), n.y, n.x * sin(an) + n.z * cos(an)); vec3 col; float lod = smoothstep(.02, .3, r); vec3 wq = q * 9. + vec3(fbn(q * 6. + 4., 2), fbn(q * 6. + 14., 2), fbn(q * 6. + 24., 2)) * 3.4; float land = mix(smoothstep(.505, .535, fbm3(q * 4.2 + 11.)), .4, lod), cf = fbm3(wq), cl = mix(smoothstep(.47, .74, cf) * smoothstep(.36, .58, fbn(q * 3.4 + 31., 2)), .25, lod), sh2 = lod > .2 ? 0. : smoothstep(.47, .74, fbn(wq - normalize(S) * .22, 3)) * (1. - cl); vec3 sea = mix(vec3(.010, .045, .13), vec3(.02, .10, .17), fbn(q * 14., 2)), gr = mix(vec3(.05, .075, .03), vec3(.17, .125, .07), fbn(q * 9. + 5., 2)); float lit = smoothstep(-.10, .50, day); col = vec3(0.); gr *= 1. - .5 * sh2; sea *= 1. - .4 * sh2; col = mix(mix(sea, gr, land), vec3(.80, .85, .92) * (.55 + .75 * smoothstep(.5, .85, cf)), cl) * lit * .80; vec3 hv = normalize(S - d); col += vec3(1., .75, .45) * pow(max(dot(n, hv), 0.), 42.) * (1. - land) * (1. - cl) * 1.6 * lit;
    col = mix(col, col * vec3(1.35, .62, .34), smoothstep(.30, -.02, day) * lit); if (r < .02 && day < .1) { float ct = smoothstep(.60, .86, fbm3(q * 24.)) * smoothstep(.46, .60, fbm3(q * 7. + 1.)); col += vec3(1.7, .92, .34) * ct * land * smoothstep(.08, -.12, day) * (1. - cl * .8) * (.4 + 1.6 * vn3(q * 210.)); } float rim = pow(1. - nz, 3.2); col += vec3(.08, .30, .90) * rim * smoothstep(-.32, .35, day) * .9; c = mix(c, col, smoothstep(ER + w, ER - w, ca)); }
  float g = max(ca - ER, 0.), ds = dot(normalize(d - E * dot(d, E)), lim); float near = exp(-pow(max(1. - ds, 0.) * 3.2, 1.)); if (ca > ER) c += vec3(.07, .27, .95) * (exp(-g * 95.) * (.30 + 1.6 * near) + exp(-g * 24.) * .10 * (.3 + near)) + vec3(1.4, .62, .22) * exp(-g * 150.) * pow(near, 9.) * 5.; float cs = acos(clamp(dot(d, S), -1., 1.)); float vis = smoothstep(-.03, .02, ca - ER + .002); c += vec3(60., 54., 46.) * smoothstep(.026 + w, .026 - min(w, .02), cs) * vis * (r < .05 ? 1. : .0007 / max(r * r, .0007)); c += vec3(1.1, .75, .48) * exp(-cs * 9.) * .85 * smoothstep(-.10, .06, acos(clamp(dot(S, E), -1., 1.)) - ER + .06); return c; }

/* ---- 4. the road climbs, goes over your head and comes back ---- */
const float LR = 40., LF = 9., LP = 42., RW = 12.6; const vec3 LS = vec3(.47, -.56, .68);
vec3 cloudSky(vec3 d, float r){ float z = d.z; vec3 c = mix(vec3(.62, .78, .95), vec3(.055, .22, .66), pow(clamp(abs(z) * 1.15, 0., 1.), .62)); vec2 q = d.xy / (abs(z) + .16); float sd = z > 0. ? 1. : -1.; float f = r > .10 ? .5 : fbm(q * (z > 0. ? .85 : 1.5) + vec2(uT * .006 * sd, sd * 5.)), cov = z > 0. ? smoothstep(.50, .78, f) : smoothstep(.30, .56, f), th = r > .10 ? .5 : fbm(q * 2.6 + 9.); vec3 cl = mix(vec3(.62, .70, .82), vec3(1.25, 1.22, 1.16), smoothstep(.2, .8, th + f * .3)); c = mix(c, cl, cov * smoothstep(.0, .14, abs(z)) * .92); c = mix(c, vec3(.92, .95, .98), exp(-abs(z) * 11.) * .75); float a = max(dot(d, LS), 0.); c += vec3(1., .92, .78) * (pow(a, 900.) * 60. + pow(a, 14.) * .22); return c; }
/* where a ray leaves the loop: distance, how far along the road, and which way the road faces */
float loopHit(vec3 p, vec3 d, out float s, out vec3 n){ float a = max(d.y * d.y + d.z * d.z, 1e-6), sg = d.y > 0. ? 1. : -1.; if (d.z < 0.) { float t = -p.z / d.z, y = p.y + d.y * t; if (abs(y) < LF) { s = y; n = vec3(0., 0., 1.); return t; } } if (d.z > 0.) { float t = (2. * LR - p.z) / d.z, y = p.y + d.y * t; if (abs(y) < LF) { s = LF + PI * LR + (LF - y); n = vec3(0., 0., -1.); return t; } }
  vec2 o = vec2(p.y - LF * sg, p.z - LR); float b = dot(o, d.yz), q = dot(o, o) - LR * LR, t = (-b + sqrt(max(b * b - a * q, 0.))) / a; vec2 g = o + d.yz * t; s = sg * (LF + LR * atan(g.x * sg, -g.y)); n = vec3(0., -g / LR); return t; }
float loopX(float s){ float f = s / (2. * PI * LR + 4. * LF); return LP * (f - sin(f * 2. * PI) / (2. * PI)); }
vec3 roadAlb(float x, float s, float w){ float ax = abs(x), v = s + uRun, ws = w + uV * uV * 3.5; vec3 c = vec3(.105, .107, .115) * (.80 + .40 * vn(vec2(x * 2.2, v * .30))) * (1. - .28 * exp(-pow((ax - 1.0) * 1.6, 2.))); c = mix(c, vec3(.80), bar(ax - 6.2, .10, w)); vec3 kb = mix(vec3(.78), vec3(.70, .018, .012), bars(v, 3.2, .8, ws)); c = mix(c, kb, bar(ax - 6.95, .55, w)); vec3 gr = mix(vec3(.055, .15, .030), vec3(.085, .21, .045), bars(v, 9., 2.25, ws)) * (.8 + .4 * vn(vec2(x, v) * 1.1)); c = mix(c, gr, smoothstep(7.5 - w, 7.5 + w, ax)); c = mix(c, vec3(.78, .78, .76), bar(ax - (RW - .22), .22, w));
  float ck = step(.5, fract((floor(x / .9) + floor(v / .9)) * .5)); c = mix(c, vec3(mix(.03, .8, mix(ck, .5, smoothstep(.3, .9, ws)))), bar(rep(v - 16., 252.), 1.8, ws) * step(ax, 6.1)); float sl = rep(v + 3.35, 9.); c = mix(c, vec3(.74), bar(sl, .07, ws) * step(abs(ax - 2.6), 1.25) + bar(abs(ax - 2.6) - 1.25, .05, w) * step(0., sl) * bar(sl - .6, .6, ws)); float tv = rep(v - 25. + 42., 84.); if (abs(tv) < 6.5 && ax < 5.2) { float m = textureLod(uAds, vec2(.25 + clamp(x / 10.4, -.49, .49) * .5, .125 + clamp(tv / 13., -.49, .49) * .25), clamp(log2(max(w * 50., 1.)), 0., 5.)).r; c = mix(c, vec3(.80, .79, .76), m * .92 * (1. - smoothstep(.4, 2., ws))); } c *= 1. - .5 * smoothstep(.62, .80, vn(vec2(x * 3.1, v * .045))) * step(ax, 6.) * exp(-pow((ax - 1.6) * .8, 2.)); return c; }
vec3 loopSky(vec3 p, vec3 d, float r){ float s; vec3 n; float t = loopHit(p, d, s, n); vec3 g = p + d * t; vec3 c = cloudSky(d, r); float x = rep(g.x - loopX(s) + LP * .5, LP), w = t * r / max(.10, abs(dot(n, d))); if (abs(g.x) < 130.) { vec3 lit = vec3(1.55, 1.45, 1.28) * max(dot(n, LS), 0.) + vec3(.42, .58, .82) * (.62 + .38 * n.z); vec3 rd = roadAlb(x, s, w) * lit; rd = mix(rd, vec3(.66, .80, .96), (1. - exp(-t * .0042))); c = mix(c, rd, smoothstep(RW + w, RW - w, abs(x)) * smoothstep(130., 90., abs(g.x))); } return c; }

/* every room also has its own dedicated program (ONLY), used whenever nothing is changing */
vec3 skyOf(int id, vec3 p, vec3 d, float r){ d.z = abs(d.z);
#ifdef ONLY
  id = ONLY;
#endif
  if (id == 0) return trackSky(p, d, r); if (id == 1) return tunnelSky(p, d, r); if (id == 2) return sunSky(p, d, r); if (id == 3) return orbitSky(p, d, r); return loopSky(vec3(p.x, clamp(p.y, -8.9, 8.9), p.z), d, r); }
/* light on a matt surface facing n */
vec3 softOf(int id, vec3 p, vec3 n){
#ifdef ONLY
  id = ONLY;
#endif
  float u = n.z * .5 + .5;
  if (id == 0) return vec3(1., .93, .82) * (.10 + .62 * u * u + .30 * abs(n.x) * u) + vec3(.16, .05, .03) * (1. - u);
  if (id == 1) return vec3(1., .94, .87) * (.20 + .62 * u) * (.35 + .65 * wave(p.y + n.y * 2.)) + vec3(.9, .45, .2) * max(n.y, 0.) * .35;
  if (id == 2) { float el; vec3 S = sunAt(mod(uHour, 24.), el); float day = smoothstep(.05, .75, el), dusk = exp(-pow((el - .02) / .30, 2.)), night = smoothstep(.12, -.35, el); return vec3(.55, .68, .9) * u * day * .75 + vec3(1.1, 1., .9) * max(dot(n, S), 0.) * day * 1.6 + vec3(1.9, .50, .16) * pow(max(dot(n, S) * .6 + .4, 0.), 1.5) * dusk * .85 + vec3(.30, .10, .20) * u * dusk * .4 + vec3(.10, .14, .24) * (u * .6 + max(dot(n, vec3(-.4, .8, .4)), 0.)) * night * .65; }
  if (id == 3) return vec3(.10, .24, .55) * max(dot(n, normalize(vec3(-.3, .8, -.25))) * .5 + .5, 0.) * .55 + vec3(1.3, .95, .65) * max(dot(n, normalize(vec3(-.2, .9, .25))), 0.) * .55 + .03;
  return vec3(.42, .58, .85) * (.25 + .75 * u) * .85 + vec3(1.55, 1.42, 1.22) * max(dot(n, LS), 0.) + vec3(.10, .12, .07) * (1. - u); }
/* a soft light from the camera's side so the livery always reads */
vec3 fillOf(int id, vec3 n){
#ifdef ONLY
  id = ONLY;
#endif
  float k = id == 0 ? .52 : id == 1 ? .42 : id == 2 ? .40 : id == 3 ? .50 : .22; return vec3(1., .97, .93) * k * pow(max(dot(n, normalize(vec3(.62, -.66, .42))) * .62 + .38, 0.), 1.6); }
vec3 groundLight(int id){
#ifdef ONLY
  id = ONLY;
#endif
  return id == 4 ? vec3(.20, .20, .19) : id == 0 ? vec3(.030, .027, .025) : vec3(.010); }
/* a new showroom arrives from the back: a wall of light crosses the hall from +y to -y */
float turn(vec3 p, vec3 d){ if (uF > 90.) return -99.; float a = dot(d.xy, d.xy) + 1e-4, b = dot(p.xy, d.xy), q = min(dot(p.xy, p.xy), 380.) - 400.; float t = (-b + sqrt(max(b * b - a * q, 0.))) / a; if (d.z < -.001) t = min(t, -p.z / d.z); return p.y + d.y * t - uF; }
vec3 edge(float s){ return uF > 90. ? vec3(0.) : vec3(1., .93, .84) * (exp(-s * s * 5.) * 7. + exp(-abs(s) * .8) * .16); }
#ifdef ONLY
vec3 skyMix(vec3 p, vec3 d, float r){ return skyOf(ONLY, p, d, r); }
vec3 softMix(vec3 p, vec3 n){ return softOf(ONLY, p, n) + fillOf(ONLY, n); }
#else
vec3 skyMix(vec3 p, vec3 d, float r){ float s = turn(p, vec3(d.xy, abs(d.z))); int id = s > 0. ? uB : uA; return skyOf(id, p, d, r) + edge(s); }
vec3 softMix(vec3 p, vec3 n){ float s = uF > 90. ? -99. : p.y - uF; int id = s > 0. ? uB : uA; return softOf(id, p, n) + fillOf(id, n) + edge(s) * .35; }
#endif
`;

/* what the floor is made of: its own colour, how mirror-like it is, and how the surface is disturbed */
export const FLOOR = /* glsl */`
struct Ground { vec3 c; float k; float r; vec2 n; float open; };
vec2 ripple(vec2 q, float t){ float e = .035; float a = vn(q * 1.3 + t * .25) + .5 * vn(q * 3.1 - t * .32), b = vn((q + vec2(e, 0.)) * 1.3 + t * .25) + .5 * vn((q + vec2(e, 0.)) * 3.1 - t * .32), c = vn((q + vec2(0., e)) * 1.3 + t * .25) + .5 * vn((q + vec2(0., e)) * 3.1 - t * .32); return vec2(b - a, c - a) / e; }
Ground groundOf(int id, vec3 g, float dist, float w){
#ifdef ONLY
  id = ONLY;
#endif
  Ground o; o.open = 0.; o.c = vec3(0.); o.k = 1.; o.r = .004; o.n = vec2(0.); float fade = 1. / (1. + dist * .06);
  if (id == 0) { g.x -= .5 * uK * g.y * g.y; vec2 q = vec2(g.x, g.y + uRun); float ax = abs(g.x), gr = mix(vn(q * vec2(95., 80.)), .5, clamp(w * 26. + uV, 0., 1.)), pud = smoothstep(.44, .62, fbm(vec2(q.x * .55, q.y * .16 * (1. - uV * .6)) + 3.)); vec3 a = vec3(.030, .030, .034) * (.62 + .7 * gr) * (.8 + .4 * vn(q * .7)); a *= 1. - .35 * exp(-pow((ax - .85) * 3., 2.)); float ln = bar(ax - 6.3, .09, w), ws = w + uV * uV * 4.; a = mix(a, vec3(.62), ln); float sl = 16., y0 = rep(q.y + sl * .5 + 3.35, sl); float bx = bar(y0, .07, w) * step(ax, 1.32) + bar(ax - 1.32, .055, w) * step(0., y0) * step(y0, 1.25); a = mix(a, vec3(.66), clamp(bx, 0., 1.) * (1. - uV)); float kb = bars(q.y, 2.4, .6, ws); a = mix(a, mix(vec3(.60), vec3(.52, .012, .010), kb), bar(ax - 7.05, .62, w)); a = mix(a, vec3(.012, .035, .016) * (.6 + gr), smoothstep(7.66 - w, 7.68 + w, ax)); o.c = a * vec3(1.25, 1.15, 1.02); o.k = mix(.16, .80, pud) * mix(1., .35, step(7.68, ax)); o.r = mix(.085, .012, pud) + uV * .02; o.n = ripple(q * 2., uT) * .010 * pud ; }
  else if (id == 1) { o.n = ripple(vec2(g.x, g.y + uRun * .4), uT) * .028 * fade; o.k = .92; }
  else if (id == 2) { o.n = ripple(g.xy, uT) * .024 * fade; o.k = .96; }
  else if (id == 3) { float l = length(g.xy); o.open = 1. - smoothstep(4.62 + w, 4.60 - w, l); o.c = vec3(.004) + vec3(1., .97, .92) * bar(l - 4.53, .022, w) * 6. + (bars(g.x, .7, .004, w) + bars(g.y, .7, .004, w)) * .012; o.k = .82; o.r = .006; }
  else { float x = rep(g.x - loopX(g.y) + LP * .5, LP); o.open = smoothstep(RW - w, RW + w, abs(x)); o.c = roadAlb(x, g.y, w) * (vec3(1.55, 1.45, 1.28) * LS.z + vec3(.42, .58, .82)); o.k = .16; o.r = .16; }
  return o; }
`;
