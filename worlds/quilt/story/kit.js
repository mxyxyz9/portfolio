/* Small tools every version of the case studies shares. */
import gsap from 'gsap'; import { CASES } from '../data.js'; import { KEYS } from './facts.js';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), span = (p, a, b) => clamp((p - a) / (b - a)), ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
export const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg>';
export const pic = (n) => `/story/s/${n}.webp`, tall = (n) => n[0] === 'r', focus = (n) => ({ 'e-ask': .62, 'e-full': .62, 'e-dark': .62, 'e-rtl': .62, 'e-popup': .5, 'p-create': .5, 'p-received': .8, 'p-code': .5, 'l-card': 1, 'l-voice': 1, 'l-sync': .5, 'l-board': .35, 'p-mail': .15 })[n] ?? 0; /* what to keep in view when a phone crops the sides */
export const links = (c) => c.links.map(([l, h]) => `<a class="btn" href="${h}" target="_blank" rel="noopener"><span>${l}</span>${arrow}</a>`).join('');
/* where you go next: the first project you haven't been through on this visit, and once you have seen them all, All work */
const ALL = { title: 'All work', bg: '#dfe4e6', ink: '#0d0d0c', img: 'windows' }, trail = []; let on = false; export let came = false;
export const walk = (k) => { if (!on) trail.length = 0; came = on; on = false; trail.push(k); }, carry = () => { on = true; };
/* the two jobs lead to each other, then back to About me */ const JOB = { mira: 'ndmatrix', ndmatrix: 'about' }, ABOUT = { title: 'About me', bg: '#e7eef0', ink: '#101112' };
export const after = (k) => { if (JOB[k]) return { k: JOB[k], ...(CASES[JOB[k]] || ABOUT) }; let n = k; for (let i = 0; i < KEYS.length; i++) { n = KEYS[(KEYS.indexOf(n) + 1) % KEYS.length]; if (n !== k && !trail.includes(n)) return { k: n, ...CASES[n] }; } return { k: 'work', ...ALL }; };
export const next = (k) => { const n = after(k); return `<button class="next" data-go="${n.k}" style="--c:${n.bg};--i:${n.ink}"><span>Next</span><b>${n.title}</b></button>`; };
export const obj = (n) => `/story/o/${n}.webp`;
export const film = (c) => (c.film ? `<figure class="b-film"><video src="/quilt/tabs-film.mp4" poster="/quilt/film-poster.webp" controls playsinline preload="none" aria-label="The Tabs film, one minute long"></video></figure>` : '');
export const glide = (box, y, calm, t = 1) => gsap.to(box, { scrollTop: y, duration: calm ? 0 : t, ease: 'power3.inOut', overwrite: true });
export const seen = (box, els, signal, margin = '0px 0px -16% 0px') => { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { root: box, rootMargin: margin }); els.forEach((e) => io.observe(e)); signal.addEventListener('abort', () => io.disconnect()); };

/* ---- WebGL, kept small ---- */
export const program = (gl, vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); U[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } return { p, U }; };
/* the loud flat colours of the wall, and the ink that reads on each */
export const PAINT = { cobalt: '#1531f0', ink: '#101113', lime: '#d8ff3a', pink: '#ff9fd0', yellow: '#ffc21f', mint: '#2fd08c', lilac: '#b8a9ff', red: '#ff4a26', white: '#ffffff', sky: '#8fcbff' };
export const ACCENT = { tabs: 'cobalt', cutroom: 'yellow', throttle: 'red', lumora: 'mint', planner: 'sky', enhancer: 'pink' };
