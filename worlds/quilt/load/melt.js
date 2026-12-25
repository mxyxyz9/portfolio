/* Out of the loading screen and into the page. The full name goes soft, the page comes up through the softness, letters first,
   and then all of it pulls into focus. A true Gaussian blur, done in light rather than in colour values, so bright things glow as they do through a lens. */
const LONG = 1.72, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sp = (t, a, b) => clamp((t - a) / (b - a)), ss = (t, a, b) => { const x = sp(t, a, b); return x * x * (3 - 2 * x); }, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.trim().slice(i, i + 2), 16) / 255);
const VS = `#version 300 es
out vec2 u; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); u = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
/* the two pictures laid over each other: the name on its ground, and the page as it is this moment */
const LAY = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D S, M; uniform vec3 B, F; uniform float k, zn, zs, lod, asp;
void main(){ vec2 p = vec2(u.x, 1. - u.y), n = .5 + (p - .5) / zn, s = .5 + (p - .5) / zs; float c = textureLod(M, n, lod).a, f = 0.; for (int i = 0; i < 12; i++) { float r = sqrt((float(i) + .5) / 12.), a = float(i) * 2.39996; f += textureLod(M, n + r * vec2(cos(a), sin(a) * asp) * .075, 5.).a / 12.; }
  float q = length((p - .5) * vec2(1., 1. / asp)), w = clamp(k * 2.5 - 1. + (1. - k) * (f * 1.15 - q * .45), 0., 1.); w = w * w * (3. - 2. * w); vec3 g = mix(B, F, c), v = textureLod(S, s, lod).rgb; o = vec4(mix(g * g, v * v, w), 1.); }`;
/* one direction of the blur. sg: how wide, in the pixels it is working in */
const BLUR = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D T; uniform vec2 d; uniform float sg;
void main(){ vec4 c = textureLod(T, u, 0.); float w = 1.; if (sg > .05) for (int i = 1; i < 64; i += 2) { float a = float(i), b = a + 1.; if (a > sg * 3.1) break; float wa = exp(-a * a / (2. * sg * sg)), wb = exp(-b * b / (2. * sg * sg)), s = wa + wb, x = (a * wa + b * wb) / s; c += (textureLod(T, u + d * x, 0.) + textureLod(T, u - d * x, 0.)) * s; w += 2. * s; } o = c / w; }`;
const SHOW = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D T; uniform float a;
void main(){ vec3 c = sqrt(max(textureLod(T, u, 0.).rgb, 0.)); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5; o = vec4((c + n / 255.) * a, a); }`;
const make = (gl, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); let U = null; const use = (o) => { if (!U) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((h) => gl.getShaderInfoLog(h)).join(' ')); U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); U[a.name] = [gl.getUniformLocation(p, a.name), a.type]; } } gl.useProgram(p); for (const k in o) { const u = U[k], v = o[k]; if (!u) continue; if (u[1] === gl.SAMPLER_2D) gl.uniform1i(u[0], v); else if (Array.isArray(v)) gl[`uniform${v.length}f`](u[0], ...v); else gl.uniform1f(u[0], v); } gl.drawArrays(gl.TRIANGLES, 0, 3); }; use.p = p; return use; };

/* Made early, while things still load, so nothing has to be built at the moment it plays */
export const makeMelt = () => {
  const cv = document.createElement('canvas'); cv.className = 'ld-gl'; const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) return null; const fine = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
  const lay = make(gl, LAY), blur = make(gl, BLUR), show = make(gl, SHOW), tex = (i, min = gl.LINEAR) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }; tex(0, gl.LINEAR_MIPMAP_LINEAR); tex(1, gl.LINEAR_MIPMAP_LINEAR);
  const par = gl.getExtension('KHR_parallel_shader_compile'); gl.flush(); let W = 0, H = 0, dpr = 1, dead = false, pair = {};
  /* asking too early would freeze the page until the graphics card has built them */
  const ready = () => !dead && !gl.isContextLost() && (!par || [lay, blur, show].every((u) => gl.getProgramParameter(u.p, par.COMPLETION_STATUS_KHR)));
  /* the wider the blur, the smaller the picture it can be worked out on without anyone seeing */
  const room = (n) => { if (pair[n]) return pair[n]; const w = Math.max(1, Math.round(cv.width / n)), h = Math.max(1, Math.round(cv.height / n)), one = () => { const t = tex(2); gl.texImage2D(gl.TEXTURE_2D, 0, fine ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, fine ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; }; return pair[n] = { w, h, a: one(), b: one() }; };
  /* write(ctx) draws the name */
  const set = ({ W: w, H: h, write }) => { W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (W * H))); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); for (const p of Object.values(pair)) for (const q of [p.a, p.b]) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); } pair = {}; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = cv.width; c.height = cv.height; x.scale(c.width / W, c.height / H); write(x); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); room(8); room(4); };
  const free = () => { if (dead) return; dead = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); };
  /* scene: the page's own canvas */
  const play = ({ scene, B, F }) => new Promise((ok) => { let t0 = 0, first = true; const end = () => { ok(); free(); }; B = rgb(B); F = rgb(F);
    const frame = (now) => { if (dead) return ok(); if (!cv.isConnected) return end(); if (!t0) t0 = now; let t = (now - t0) / 1000; if (import.meta.env.DEV && window.__wt != null) { t = window.__wt; t0 = now - t * 1000; } if (t >= LONG) return end(); requestAnimationFrame(frame);
      try { gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene); gl.generateMipmap(gl.TEXTURE_2D);
        const wide = Math.min(W, H) * .082 * ss(t, 0, .54) ** 1.5 * (1 - ss(t, .60, 1.54)) ** 1.7 * dpr, n = wide > 44 ? 8 : wide > 13 ? 4 : wide > 5.5 ? 2 : 1, R = room(n), pass = (to, f) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? R.w : cv.width, to ? R.h : cv.height); f(); }, from = (q) => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, q.t); }, sg = wide / n;
        from({ t: null }); pass(R.a, () => lay({ S: 0, M: 1, B, F, k: ss(t, .32, .80), zn: 1 + .05 * ss(t, 0, .9), zs: 1 + .055 * (1 - ss(t, .36, 1.60)), lod: Math.log2(n), asp: W / H }));
        if (sg > .12) { from(R.a); pass(R.b, () => blur({ T: 2, d: [1 / R.w, 0], sg })); from({ t: null }); from(R.b); pass(R.a, () => blur({ T: 2, d: [0, 1 / R.h], sg })); }
        from(R.a); pass(null, () => show({ T: 2, a: 1 - ss(t, 1.52, 1.70) })); } catch (e) { console.error(e); return end(); }
      if (first) { first = false; cv.classList.add('on'); play.shown?.(); } if (import.meta.env.DEV) window.__shot?.(scene, cv, t); };
    requestAnimationFrame(frame); });
  return { cv, set, play, free, ready };
};
