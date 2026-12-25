/* One loading screen for every project and for the three race classes. The name fills from the bottom up while the number runs to 100,
   and when it is full it goes soft and the page comes into focus through it (melt.js).
   Everything that moves here is a transform handed to the browser's own animation thread, so it keeps moving while the page behind it is busy being built. */
import './load.css'; import { FILES } from './files.js'; import { LOOK } from './look.js'; import { makeMelt } from './melt.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), FONT = '"Host Grotesk Variable", system-ui, sans-serif', LS = -.034, LH = .90;

/* which files have arrived, in this visit */
const here = new Set(), ears = new Set(); const path = (u) => { try { return new URL(u, location.href).pathname.replace('-lite.', '.'); } catch { return u; } };
try { performance.setResourceTimingBufferSize?.(2000); new PerformanceObserver((l) => { for (const e of l.getEntries()) here.add(path(e.name)); ears.forEach((f) => f()); }).observe({ type: 'resource', buffered: true }); } catch { /* the number then goes by time alone */ }

/* k: whose colours (look.js) */
export const markup = (name, k, [b, i, f] = LOOK[k]) => `<div class="ld" style="--b:${b};--i:${i};--f:${f}" data-name="${name}" role="progressbar" aria-label="Loading ${name}" aria-valuemin="0" aria-valuemax="100"><div class="ld-pool"><div class="ld-rise"></div></div><canvas class="ld-cover"></canvas><div class="ld-row" aria-hidden="true"><span>Loading</span><span class="ld-n"><span><b>${Array.from({ length: 100 }, (_, n) => `<i>${n + 1}</i>`).join('')}</b></span>%</span></div></div>`;

/* the name, as big as the screen allows, on as many lines as makes it biggest */
const pen = document.createElement('canvas').getContext('2d'); const wide = (s) => { pen.font = `800 100px ${FONT}`; return pen.measureText(s).width / 100 + LS * (s.length - 1); };
const fit = (name, W, H) => { const w = name.split(' '); let best = null; for (let m = 0; m < 1 << (w.length - 1); m++) { const L = [[w[0]]]; for (let i = 1; i < w.length; i++) (m >> (i - 1)) & 1 ? L.push([w[i]]) : L.at(-1).push(w[i]); const l = L.map((q) => q.join(' ')), s = Math.min(W * (W < 700 ? .88 : .84) / Math.max(...l.map(wide)), H * (l.length > 1 ? .56 : .74) / (l.length * LH)); if (!best || s > best.s * 1.12) best = { l, s }; } return best; };
const write = (x, { l, s }, W, H) => { x.font = `800 ${s}px ${FONT}`; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; let top = 1e9, low = -1e9; const y0 = H * .485 - (l.length * LH * s) / 2 + s * .80; l.forEach((t, n) => { const m = x.measureText(t), y = y0 + n * LH * s; let X = W / 2 - (wide(t) * s) / 2; [...t].forEach((c, i) => x.fillText(c, X + x.measureText(t.slice(0, i + 1)).width - x.measureText(c).width + LS * s * i, y)); top = Math.min(top, y - m.actualBoundingBoxAscent); low = Math.max(low, y + m.actualBoundingBoxDescent); }); return [top, low]; };
const paint = (el, cv, name) => { const W = el.clientWidth || innerWidth, H = el.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.5e6 / (W * H))), x = cv.getContext('2d'), N = fit(name, W, H); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); x.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); x.fillStyle = getComputedStyle(el).getPropertyValue('--b'); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; return { W, H, N, box: write(x, N, W, H) }; };
/* the same screen before anything has loaded: the end of one project shows the next one's name exactly where it is about to fill */
export const peek = (k, name) => `<div class="ld on now peek" style="--b:${LOOK[k][0]};--i:${LOOK[k][1]}" data-name="${name}"><div class="ld-pool"></div><canvas class="ld-cover"></canvas></div>`;
/* the same, painted into someone else's canvas */
export const ghost = (x, k, name, X, Y, W, H) => { const [b, i] = LOOK[k]; x.save(); x.fillStyle = b; x.fillRect(X, Y, W, H); x.translate(X, Y); x.fillStyle = i; const c = document.createElement('canvas'), y = c.getContext('2d'); c.width = Math.round(W); c.height = Math.round(H); y.fillStyle = i; write(y, fit(name, W, H), W, H); x.globalAlpha *= .15; x.drawImage(c, 0, 0); x.restore(); };
export const drawPeek = (el) => paint(el, el.querySelector('canvas'), el.dataset.name);
const been = new Set();
/* el: the .ld above. files: which list in files.js to follow. floor: the least time a full run takes, in ms */
export const loader = (el, { files, calm = false, floor = 1000, share = .84, now = false } = {}) => {
  const name = el.dataset.name, rise = el.querySelector('.ld-rise'), cv = el.querySelector('canvas'), strip = el.querySelector('.ld-n b'), tall = innerWidth / innerHeight < .82, F = FILES[files], list = Object.entries((F && ((tall && F.t) || F.w)) || {}), all = list.reduce((s, [, w]) => s + w, 0);
  if (been.has(name)) floor *= .62; been.add(name);
  let W = 0, H = 0, N = null, out = null, box = [0, 0], amp = 0, a = { v0: 0, v1: 0, t: 0, ms: 1 }, moves = [], timer = 0, over = false, extra = 0, t0 = performance.now(), ro = null; const val = () => a.v0 + (a.v1 - a.v0) * clamp((performance.now() - a.t) / a.ms), int = (v) => 1 + Math.floor(clamp(v) * 99 + 1e-6);

  const size = () => { ({ W, H, N, box } = paint(el, cv, name));
    amp = clamp((box[1] - box[0]) * .042, 6, 17); const w = Math.round(clamp(N.s * 1.9, 260, 620)), h = amp * 2, n = Math.ceil(W / w) + 2, d = (o) => { let p = `M0 ${h + 2}V${amp}`; for (let i = 0; i < n; i++) p += `q${w / 4} ${-amp * 2 * o} ${w / 2} 0t${w / 2} 0`; return `${p}V${h + 2}Z`; };
    rise.style.cssText = `top:${box[0] - h - 2}px;height:${box[1] - box[0] + h}px`; rise.innerHTML = [['b', .8], ['', 1]].map(([c, o]) => `<svg class="ld-wave ${c}" style="--w:${-w}px;width:${n * w}px;height:${h + 2}px" viewBox="0 0 ${n * w} ${h + 2}"><path d="${d(o)}"/></svg>`).join('') + `<i style="top:${h}px"></i>`; };
  /* the way out is made ready while there is still something to wait for */
  const prepare = () => { if (calm || over) return; try { out ||= makeMelt(); out?.set({ W, H, write: (x) => write(x, N, W, H) }); } catch (e) { console.error(e); out?.free(); out = null; } };
  const go = (v, ms) => { const c = val(), n0 = int(c), n1 = int(v), y = (q) => `translateY(${((1 - q) * (box[1] - box[0] + amp * 2)).toFixed(2)}px)`, o = { duration: ms, fill: 'forwards' }, old = moves; a = { v0: c, v1: v, t: performance.now(), ms }; moves = [rise.animate([{ transform: y(c) }, { transform: y(v) }], o), strip.animate([{ transform: `translateY(${1 - n0}%)` }, { transform: `translateY(${1 - n1}%)` }], n1 > n0 ? { ...o, easing: `steps(${n1 - n0},end)` } : o)]; old.forEach((m) => m.cancel()); el.setAttribute('aria-valuenow', n1); };
  /* how much has really arrived; between two files it leans on, a little slower than it has been going */
  const real = () => { const got = all ? list.reduce((s, [p, w]) => s + (here.has(p) ? w : 0), 0) / all : 0; return share * got + (1 - share) * .85 * extra; };
  const plan = () => { clearTimeout(timer); if (over) return; const c = val(), r = real(); let ms; if (r > c + .006) { ms = Math.max(160, (r - c) * floor); go(r, ms); } else { const cap = Math.min(.985, Math.max(c, r) + (.985 - Math.max(c, r)) * .3), pace = clamp(c / Math.max(400, performance.now() - t0), .00003, .0006) * .5; if (cap - c < .004) return; ms = clamp((cap - c) / pace, 500, 12000); go(cap, ms); } timer = setTimeout(plan, ms + 30); };
  const start = async () => { if (now) el.classList.add('now'); if (!document.fonts.check(`800 40px ${FONT}`, name)) await Promise.race([document.fonts.load(`800 40px ${FONT}`, name), new Promise((r) => setTimeout(r, 900))]).catch(() => {}); if (over === 'stop') return; size(); ro = new ResizeObserver(() => { if (over || (el.clientWidth === W && el.clientHeight === H) || !el.clientWidth) return; const v = val(); size(); prepare(); a = { v0: v, v1: v, t: 0, ms: 1 }; plan(); }); ro.observe(el); t0 = performance.now(); el.classList.add('on'); go(0, 1); plan(); setTimeout(prepare, 90); };
  const ready = start(); ears.add(plan);
  /* nothing underneath may scroll or listen to the keys until it can be seen */
  const quiet = new AbortController(); for (const t of ['wheel', 'touchmove']) el.addEventListener(t, (e) => e.preventDefault(), { passive: false, signal: quiet.signal }); addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home$|End$| $)/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); } }, { capture: true, signal: quiet.signal });
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), stop = () => { over = 'stop'; quiet.abort(); clearTimeout(timer); ears.delete(plan); ro?.disconnect(); out?.free(); el.remove(); };

  /* full: hand over to the page. onOpen: it is about to be seen */
  const done = async (onOpen, scene) => { await ready; if (over) return; clearTimeout(timer); ears.delete(plan); const ms = Math.max(220, (1 - val()) * floor); go(1, ms); await nap(ms + 110); if (over) return; if (!out) prepare(); over = 'full'; el.classList.add('full', 'gone'); await nap(130); if (over === 'stop') return; quiet.abort(); onOpen?.();
    for (let i = 0; scene && out && !out.ready() && i < 14; i++) await nap(50); if (over === 'stop') return;
    if (!out?.ready() || !scene) { await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards', easing: 'ease' }).finished.catch(() => {}); stop(); return; }
    el.append(out.cv); out.play.shown = () => el.classList.add('gl'); const css = getComputedStyle(el), v = (q) => css.getPropertyValue(q);
    await out.play({ scene, B: v('--b'), F: v('--f') }); stop(); };
  return { done, stop, step: (q) => { extra = Math.max(extra, q); plan(); }, get value() { return val(); }, el };
};
