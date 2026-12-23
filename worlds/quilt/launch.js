/* The start, the way a driver does it: throttle in while the reds are on, revs screaming in neutral, and into gear on green.
   W holds the revs and Space drops the gear. On a phone it is one thumb each. With only a mouse: click to rev, click again to go. */
import './launch.css';
const touch = matchMedia('(pointer:coarse)').matches, KEY = { KeyW: 'rev', ArrowUp: 'rev', Space: 'gear', Enter: 'gear' };
export const WORDS = touch ? { hold: 'Hold Revs', then: 'Then tap Gear when all five go green.', now: 'Tap Gear!', low: 'Keep Revs held next time.', first: 'Revs first.' } : { hold: 'Hold W', then: 'Then hit Space when all five go green.', now: 'Hit Space!', low: 'Keep W held next time.', first: 'Revs first.' };
export const PADS = `<div class="l-pads" aria-hidden="true"><button type="button" tabindex="-1" class="l-pad l-rev"><b><i></i><em>${touch ? 'Revs' : 'W'}</em></b><span>${touch ? '' : 'Revs'}</span></button><button type="button" tabindex="-1" class="l-pad l-gear"><span>${touch ? '' : 'Into gear'}</span><b><em>${touch ? 'Gear' : 'Space'}</em></b></button></div>`;

/* an engine in neutral: it leaps up, hits the limiter and bounces there. In gear it follows the road */
export const revs = () => { let r = .13; return { get r() { return r; }, set r(v) { r = v; }, step: (dt, thr, neutral, road = 0) => { if (neutral) { r += ((thr ? 1.03 : .13) - r) * (1 - Math.exp(-dt * (thr ? 6 : 3.2))); if (thr && r > .955) r = .855; } else r += (road - r) * (1 - Math.exp(-dt * (r > road ? 1.7 : 14))); return r; } }; };

/* who is pressing what. rev(on) and gear(event) are told; press() is for a finger or a click anywhere on the picture */
export const controls = (panel, { rev, gear }) => {
  const box = panel.querySelector('.l-pads'), a = box.querySelector('.l-rev'), b = box.querySelector('.l-gear'); let on = false, thr = false, key = false, pin = false, finger = null, last = -1;
  const show = () => { const t = key || pin || finger !== null; if (t !== thr) { thr = t; a.classList.toggle('down', t); rev(t); } }, drop = (e) => { b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 160); gear(e); };
  const mouse = (e) => { if (thr) drop(e); else { pin = true; show(); } };
  const press = (e, half) => { if (!on) return; if (e.pointerType === 'mouse') return mouse(e); if (half === 'left') { finger = e.pointerId; show(); } else drop(e); }, lift = (e) => { if (finger === e.pointerId) { finger = null; show(); } };
  a.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!on) return; if (e.pointerType === 'mouse') { pin = !pin; show(); return; } finger = e.pointerId; try { a.setPointerCapture(e.pointerId); } catch { /* gone already */ } show(); });
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) a.addEventListener(k, lift); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (on) drop(e); }); box.addEventListener('contextmenu', (e) => e.preventDefault());
  return { press, lift, get thr() { return thr; }, get on() { return on; },
    /* true when the key was one of ours */
    keydown: (e) => { const k = KEY[e.code]; if (!k) return false; /* held since before the lights came up still counts */ if (k === 'rev') { if (!key) { key = true; show(); } } else if (e.repeat) return true; else if (on) drop(e); return true; }, keyup: (e) => { if (KEY[e.code] === 'rev') { key = false; show(); } },
    set: (v) => { on = v; box.classList.toggle('on', v); if (!v) { pin = false; finger = null; show(); } }, reset: () => { key = pin = false; finger = null; show(); }, green: (v) => box.classList.toggle('go', v), nudge: () => { a.classList.remove('nudge'); void a.offsetWidth; a.classList.add('nudge'); },
    level: (r) => { const q = Math.round(r * 40); if (q === last) return; last = q; a.style.setProperty('--r', q / 40); a.dataset.hot = r > .82 ? 2 : r > .5 ? 1 : 0; } };
};
