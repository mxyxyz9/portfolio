/* What the full-screen versions share without any 3D: setting words, fitting pictures, and one way of moving through a story. */
import { clamp, glide, pic } from '../kit.js';
export const FONT = '"Host Grotesk Variable", system-ui, sans-serif';

/* words set to a width; returns where the next line would start. `max` lets a headline grow until it fills its box */
export const lines = (x, text, W) => { const o = []; for (const para of text.split('\n')) { let r = ''; for (const w of para.split(' ')) { const n = r ? `${r} ${w}` : w; if (r && x.measureText(n).width > W) { o.push(r); r = w; } else r = n; } o.push(r); } return o; };
const set = (x, s, wt, ls, fam) => { x.font = `${wt} ${s}px ${fam}`; if ('letterSpacing' in x) x.letterSpacing = `${(ls * s).toFixed(5)}px`; };
export const words = (x, text, X, Y, W, s, { lh = 1.3, wt = 520, ls = -.025, col = '#0d0d0c', align = 'left', fam = FONT, H = 0, even = false } = {}) => {
  /* fonts under 1px are not drawn, so everything is set ten times bigger and scaled down */
  x.save(); x.scale(.01, .01); X *= 100; Y *= 100; W *= 100; s *= 100; H *= 100; set(x, s, wt, ls, fam); let L = lines(x, text, W); if (H) while (s > 4 && (L.length * s * lh > H || L.some((l) => x.measureText(l).width > W))) { s *= .97; set(x, s, wt, ls, fam); L = lines(x, text, W); }
  if (even && L.length > 1) { let w = W, n = L.length; for (let i = 0; i < 24; i++) { const q = lines(x, text, w * .97); if (q.length > n || q.some((l) => x.measureText(l).width > w * .97 + .5)) break; w *= .97; L = q; } }
  x.fillStyle = col; x.textAlign = align; L.forEach((l, i) => x.fillText(l, X, Y + s * .80 + i * s * lh)); x.restore(); return (Y + s * .80 + (L.length - 1) * s * lh + s * .24) / 100; };
export const photo = async (n) => { const i = new Image(); i.src = n[0] === '/' ? n : pic(n); await i.decode(); return i; };
/* a picture cropped to fill a rounded box; f says which part to keep */
export const fill = (x, im, X, Y, W, H, r = 0, fx = .5, fy = 0, zoom = 1) => { x.save(); x.beginPath(); x.roundRect(X, Y, W, H, r); x.clip(); x.imageSmoothingQuality = 'high'; const k = Math.max(W / im.width, H / im.height) * zoom, w = W / k, h = H / k; x.drawImage(im, (im.width - w) * fx, (im.height - h) * fy, w, h, X, Y, W, H); x.restore(); };

/* ---- moving through it ---- scroll, arrow keys and dragging sideways are all the same thing: how far you are, in screens */
export const drive = ({ el, run, view, box, calm, signal, stops, tail = 1, onward, drag = 1.6, follow }) => {
  const on = { signal }, N = stops[stops.length - 1], D = { p: 0, q: 0, tail: 0, H: 1, W: 1, N, down: false, moved: 0, go: (q, t = 1.1) => glide(box, run.offsetTop + q * D.H, calm, t), at: (q) => { box.scrollTop = run.offsetTop + q * D.H; } }; let held = null, seen = 0, still = 0;
  /* opened while another page is still closing, the view can be zero tall for a moment: wait for the real size, then tell everyone */
  D.size = () => { D.W = view.clientWidth || D.W; D.H = view.clientHeight || D.H; run.style.height = `${(N + tail + 1) * D.H}px`; };
  { const ro = new ResizeObserver(() => { if (view.clientHeight && (view.clientHeight !== D.H || view.clientWidth !== D.W)) dispatchEvent(new Event('resize')); }); ro.observe(view); signal.addEventListener('abort', () => ro.disconnect(), { once: true }); }
  D.step = (dt) => { const y = box.scrollTop - run.offsetTop; D.q = clamp(y / D.H, 0, N + tail); if (!Number.isFinite(D.p)) D.p = D.q; D.p = calm ? D.q : follow ? follow(D.p, D.q, dt) : D.p + (D.q - D.p) * (1 - Math.exp(-dt * 9)); D.tail = clamp((D.p - N) / tail); const raw = clamp((D.q - N) / tail); if (Math.abs(y - seen) > .5) { seen = y; still = 0; } else still += dt; if (raw > .97 && D.tail > .95) onward(); else if (raw > .03 && raw < .97 && still > .16 && still - dt <= .16) D.go(raw > .2 ? N + tail : N, .8); };
  D.next = (d) => { const s = [...stops, N + tail], i = d > 0 ? s.findIndex((v) => v > D.q + .04) : s.findLastIndex((v) => v < D.q - .04); if (i >= 0) D.go(s[i]); };
  view.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button,input')) return; held = { x: e.clientX, top: box.scrollTop, id: e.pointerId, t: performance.now() }; D.moved = 0; }, on);
  addEventListener('pointermove', (e) => { if (!held || e.pointerId !== held.id) return; const d = held.x - e.clientX; if (Math.abs(d) > 6 && !D.down) { D.down = true; try { view.setPointerCapture(e.pointerId); } catch {} } if (D.down) { D.moved = Math.max(D.moved, Math.abs(d)); box.scrollTop = Math.min(held.top + d / D.W * drag * D.H, run.offsetTop + (N + tail * .1) * D.H); } }, on);
  const up = (e) => { if (!held || e.pointerId !== held.id) return; if (D.down) { const d = held.x - e.clientX, s = stops, dir = Math.sign(d); if (Math.abs(d) > 30 && performance.now() - held.t < 600) { const i = dir > 0 ? s.findIndex((v) => v > D.q - .02) : s.findLastIndex((v) => v < D.q + .02); if (i >= 0) D.go(s[i], .7); } } held = null; setTimeout(() => { D.down = false; }, 0); }; addEventListener('pointerup', up, on); addEventListener('pointercancel', up, on);
  addEventListener('keydown', (e) => { if (e.target.closest?.('input,textarea,video')) return; const d = ['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key) ? -1 : 0; if (!d || (e.key === ' ' && e.target.closest?.('a,button'))) return; e.preventDefault(); D.next(d); }, on);
  return D;
};
