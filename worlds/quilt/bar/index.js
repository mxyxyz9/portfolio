/* One piece of liquid glass at the top right: my name and the menu button.
   Behind it a full-screen menu in two halves, my work and me. Names swell under the pointer, and the wall glides until
   the thing you are on is the only thing in focus. My two jobs share one timeline. */
import gsap from 'gsap'; import './bar.css';
import { TILES, HI } from '../data.js';

const months = () => { const d = new Date(), n = (d.getFullYear() - 2026) * 12 + d.getMonth() + 1; return Math.max(12, n); };
const GROUPS = [
  ['My work', 0, [['Tabs IDE'], ['Vignan Task Planner'], ['Prompt Enhancer'], ['ThrottleClan'], ['All work']]],
  ['My experience', 0, [['Mira Labs AI', [0, 4], 'January to April 2026'], ['nDMatrix', [2, null], 'March 2026 to now']]],
  ['Me', 1, [['About me'], ['Off duty'], ['Got an idea?']]],
];
export const ITEMS = GROUPS.flatMap(([g, side, it]) => it.map(([n, span, when]) => ({ n, g, side, span, when, tile: TILES.findIndex((t) => t.name === n && !t.minor) })));
const LINKS = [['Email', '#contact'], ...HI.links], small = () => innerWidth < 821;
const LETTERS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const markup = () => { let i = 0; const n = months(), pc = (m) => `${m / n * 100}%`;
  return `<div class="mm">${GROUPS.map(([g, side, it]) => `<h2 data-s="${side}"><span>${g}</span></h2>${it.map(([name]) => `<button data-i="${i}" data-s="${side}"${ITEMS[i++].span ? ' aria-describedby="mt-w"' : ''}><b>${name}</b></button>`).join('')}`).join('')}</div>
  <div class="mt" aria-hidden="true"><div class="mt-in">${ITEMS.map((o, k) => o.span ? `<div class="mt-bar" data-i="${k}" style="left:${pc(o.span[0])};right:${pc(n - (o.span[1] ?? n))}"><i></i><b>${o.when}</b><b class="mt-s">${o.when.replace('January', 'Jan').replace('April', 'Apr').replace('March', 'Mar').replace(' 2026', '')}</b></div>` : '').join('')}<ol>${Array.from({ length: n }, (_, m) => `<li>${LETTERS[m % 12].slice(0, 3)}</li>`).join('')}</ol></div></div>
  <p class="sr" id="mt-w">Mira Labs AI, January to April 2026. nDMatrix, March 2026 to now.</p>
  <nav class="mn-links" aria-label="Contact">${LINKS.map(([l, h]) => `<a href="${h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${l}</a>`).join('')}</nav>`; };

export const mountBar = (w) => {
  const $ = (s) => document.querySelector(s), root = document.documentElement, bar = $('#bar'), menu = $('#menu'), { S, M, calm, near, light, fly, base } = w;
  bar.innerHTML = '<button class="glass" aria-controls="menu"><b>Rushil</b><span class="bg" aria-hidden="true"><i></i><i></i></span></button>'; menu.innerHTML = markup();
  const btn = bar.firstChild, tl = $('.mt'), bars = [...menu.querySelectorAll('.mt-bar')], links = $('.mn-links');
  let on = false, cur = -1, going = false, enter = null, raf = 0;
  const say = () => { btn.setAttribute('aria-expanded', on); btn.setAttribute('aria-label', on ? 'Close menu' : 'Rushil. Open menu'); }; say();

  /* ---- the glass: drawn by the wall's shader. This says where it is, lets a drop reach for the pointer and keeps the words readable ---- */
  const swell = { v: 0 }, drop = [0, 0, 0]; let pale = null, seen = 0;
  btn.addEventListener('pointerenter', () => gsap.to(swell, { v: 1, duration: .7, ease: 'elastic.out(1.1,.45)' })); btn.addEventListener('pointerleave', () => gsap.to(swell, { v: 0, duration: .6, ease: 'power3.out' })); btn.addEventListener('pointerdown', () => gsap.fromTo(swell, { v: -1.2 }, { v: 1, duration: .9, ease: 'elastic.out(1.2,.4)' }));
  const glass = (t) => { requestAnimationFrame(glass); if (S.open > .99) return; const r = btn.getBoundingClientRect(), cx = r.left + r.width / 2 - innerWidth / 2, cy = r.top + r.height / 2 - innerHeight / 2, g = swell.v * 4; S.pill = [cx, cy, r.width / 2 + g, r.height / 2 + g];
    const mx = M.tx, my = M.ty, dx = Math.max(Math.abs(mx - cx) - r.width / 2, 0), dy = Math.max(Math.abs(my - cy) - r.height / 2, 0), k = matchMedia('(hover:hover)').matches && !calm && M.seen ? Math.min(1, Math.max(0, 1 - Math.hypot(dx, dy) / 90) * 1.4) : 0, px = cx + Math.max(-r.width / 2 + 20, Math.min(r.width / 2 - 20, mx - cx)), py = cy + Math.max(-6, Math.min(6, my - cy));
    drop[0] += (px + (mx - px) * .62 - drop[0]) * .2; drop[1] += (py + (my - py) * .62 - drop[1]) * .2; drop[2] += (k * 25 - drop[2]) * .16; S.drop = drop;
    if (t - seen > 120) { seen = t; let l = 0; for (let i = 0; i < 6; i++) l += w.bright(r.left + r.width * (.12 + i * .15), r.top + r.height * (i % 2 ? .35 : .65)); l /= 6; const was = pale; if (on) pale = false; else if (pale === null || pale && l < .5 || !pale && l > .58) pale = l > .54; if (was !== pale) { btn.classList.toggle('on-light', pale); gsap.to(S, { pale: pale ? 1 : 0, duration: .35 }); } } };
  addEventListener('pointermove', () => { M.seen = 1; }, { once: true }); requestAnimationFrame(glass); const show = () => gsap.to(S, { pillA: 1, duration: calm ? 0 : .9, ease: 'power2.out' });

  /* ---- the names. Each has a fixed slot; the ones near the pointer grow and push the rest away, with the spot under the pointer staying put ---- */
  const rows = [...menu.querySelectorAll('.mm > *')].map((el) => ({ el, s: +el.dataset.s, i: el.dataset.i === undefined ? -1 : +el.dataset.i, k: 0 })), cols = [0, 1].map(() => ({ rows: [], y: 0, at: 0, live: 0, x: 0 }));
  let F = 40;
  const measure = () => { const one = small(), H = innerHeight; F = one ? Math.min(30, Math.max(20, H * .031)) : Math.min(56, Math.max(24, Math.min(innerWidth * .029, H * .052))); menu.style.setProperty('--f', `${F}px`); const limit = one ? innerWidth - 2 * 20 : innerWidth * .345;
    cols.forEach((c, s) => { c.rows = rows.filter((r) => (one ? 0 : r.s) === s); let y = 0; c.rows.forEach((r, n) => { r.h = r.i < 0 ? (n ? (one ? 12 : F * .95) : 0) + (one ? 26 : 34) : F * (one ? 1.26 : 1.2); r.top = y; y += r.h; if (r.i >= 0) r.max = Math.min(one ? 1.45 : 1.95, (s && !one ? innerWidth * .235 : limit) / r.el.firstChild.offsetWidth); }); c.h = y; c.y = one ? H - y - 66 : (H - y) / 2 + (s ? -28 : 10); c.live = c.live || 0; }); };
  const place = () => { raf = requestAnimationFrame(place); const one = small(), f = calm ? 1 : .2;
    cols.forEach((c, s) => { if (!c.rows.length) return; const has = cur >= 0 && (one || ITEMS[cur].side === s), row = has && c.rows.find((r) => r.i === cur); let want = null; if (has) want = c.over ? Math.min(c.h, Math.max(0, M.ty + innerHeight / 2 - c.y)) : row.top + row.h / 2; if (want !== null) { if (c.live < .02) c.at = want; c.at += (want - c.at) * (calm ? 1 : .32); } c.live += ((has ? 1 : 0) - c.live) * f;
      let y = 0, shift = 0; for (const r of c.rows) { const d = (r.top + r.h / 2 - c.at) / (F * 1.5), g = r.i < 0 ? 0 : Math.exp(-d * d) * c.live * (r.i === cur ? 1 : .5); r.k += (g - r.k) * (calm ? 1 : .34); r.z = 1 + r.k * ((r.max || 1) - 1); const hh = r.h * r.z; if (c.at >= r.top && c.at < r.top + r.h + .01) shift = c.at - (y + (c.at - r.top) * r.z); r.y = y; y += hh; }
      for (const r of c.rows) { const Y = c.y + r.y + shift * c.live + (r.i < 0 ? r.h - (one ? 22 : 28) : 0); r.el.style.transform = `translate3d(0,${Y.toFixed(2)}px,0) scale(${r.z.toFixed(4)})`; if (r.i >= 0) r.el.style.opacity = (.5 + .5 * Math.min(1, r.k * 1.25)).toFixed(3); } }); };
  /* which name the pointer means: its slot, not its letters, so nothing ever slips away */
  const pointAt = (x, y) => { const one = small(), s = one ? 0 : x < innerWidth * .36 ? 0 : x > innerWidth * .70 ? 1 : -1; cols.forEach((c, k) => { c.over = k === s; }); if (s < 0) return -1; const c = cols[s], Y = y - c.y; if (Y < -14 || Y > c.h + 14) { c.over = false; return -1; } let best = -1, bd = 1e9; for (const r of c.rows) if (r.i >= 0) { const d = Math.max(r.top - Y, Y - r.top - r.h, 0); if (d < bd) { bd = d; best = r.i; } } return best; };

  /* ---- focus: glide the wall until the right tile is in the middle, sharp, with everything else falling away ---- */
  const go = (i, t = .9) => { const it = ITEMS[i], [, , tw, th] = TILES[it.tile].at, one = small(), job = !!it.span, bw = innerWidth * (one ? .88 : .335), bh = innerHeight * (one ? job ? .205 : .27 : job ? .56 : .66), c = near(it.tile); light(c); fly(c, { z: Math.min(2.8, bw / (tw * base()), bh / (th * base())), to: one ? [0, innerHeight * (job ? -.292 : -.265)] : [innerWidth * .06, job ? -innerHeight * .07 : 0], t: calm ? 0 : t, ease: 'power3.inOut' }); };
  const hover = (i, t) => { if (i === cur || i < 0 || !on || going) return; cur = i; rows.forEach((r) => r.i >= 0 && r.el.classList.toggle('on', r.i === i)); const job = ITEMS[i].span; tl.classList.toggle('show', !!job); bars.forEach((b) => b.classList.toggle('on', +b.dataset.i === i)); go(i, t); };

  const gone = () => { root.classList.remove('menu-on'); cancelAnimationFrame(raf); cur = -1; going = false; tl.classList.remove('show'); rows.forEach((r) => { r.k = 0; r.el.classList.remove('on'); }); cols.forEach((c) => { c.live = 0; c.over = false; }); };
  const open = () => { if (on || w.mode() !== 'wall') return; on = true; going = false; w.mode('menu'); menu.inert = false; root.classList.add('menu-on'); btn.classList.remove('on-light'); pale = false; gsap.to(S, { pale: 0, duration: .35 }); say(); measure(); cancelAnimationFrame(raf); place(); gsap.killTweensOf(S, 'focus,press,flat'); gsap.to(S, { press: 0, duration: .3 }); gsap.to(S, { focus: 1, flat: 1, duration: calm ? 0 : .8, ease: 'power2.inOut' }); hover(0, 1.1);
    enter?.kill(); enter = gsap.timeline({ onReverseComplete: gone }).fromTo(rows.map((r) => r.el.firstChild), { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, stagger: .03, ease: 'expo.out' }, .12).fromTo([links, tl], { opacity: 0 }, { opacity: 1, duration: .4 }, .5); if (calm) enter.progress(1); };
  const close = (now) => { if (!on) { if (now && root.classList.contains('menu-on')) { enter?.progress(0).kill(); gone(); } return; } on = false; menu.inert = true; if (w.mode() === 'menu') w.mode('wall'); say(); gsap.killTweensOf(S, 'focus,press,flat'); if (now || calm) { enter?.progress(0).kill(); Object.assign(S, { focus: 0, flat: 0 }); if (!now) fly(null, { z: 1, t: 0 }); gone(); return; } gsap.to(S, { focus: 0, flat: 0, press: .12, duration: .7, ease: 'power2.inOut' }); fly(null, { z: 1, t: .8 }); enter.timeScale(1.7).reverse(); };
  const choose = async (i) => { if (going || !on || i < 0) return; if (i !== cur) { hover(i, .5); await new Promise((r) => setTimeout(r, calm ? 0 : 260)); if (!on) return; } going = true; gsap.to(menu, { opacity: 0, duration: calm ? 0 : .28, ease: 'power2.out' }); await w.openTile(ITEMS[i].tile, btn); gsap.set(menu, { opacity: 1 }); };

  btn.addEventListener('click', () => (on ? close() : open()));
  menu.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { const b = e.target.closest('.mt-bar'); hover(b ? +b.dataset.i : pointAt(e.clientX, e.clientY)); } });
  /* a finger can slide over the names; letting go opens the one it is on */
  let slid = 0, y0 = 0, x0 = 0; menu.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; slid = 0; x0 = e.clientX; y0 = e.clientY; if (e.target.closest('a')) return; e.target.releasePointerCapture?.(e.pointerId); hover(pointAt(x0, y0)); });
  menu.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || !e.isPrimary) return; if (Math.hypot(e.clientX - x0, e.clientY - y0) > 12) slid = 1; if (slid) hover(pointAt(e.clientX, e.clientY), .6); });
  for (const k of ['pointerup', 'pointercancel']) menu.addEventListener(k, (e) => { if (e.pointerType === 'mouse') return; cols.forEach((c) => { c.over = false; }); if (k === 'pointerup' && slid && pointAt(e.clientX, e.clientY) >= 0) { cols[0].over = false; choose(cur); } });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) return; const key = e.detail === 0 && e.target.closest('[data-i]'); if (key) { choose(+key.dataset.i); return; } if (slid) return; const b = e.target.closest('.mt-bar'), i = b ? +b.dataset.i : pointAt(e.clientX, e.clientY); if (i >= 0) choose(i); else { const r = w.where(ITEMS[cur].tile); if (e.clientX > r.x && e.clientX < r.x + r.w && e.clientY > r.y && e.clientY < r.y + r.h) choose(cur); } });
  menu.addEventListener('focusin', (e) => { const b = e.target.closest('button[data-i]'); if (b?.matches(':focus-visible')) { cols.forEach((c) => { c.over = false; }); hover(+b.dataset.i); } });
  let acc = 0, gate = 0; const step = (d) => { cols.forEach((c) => { c.over = false; }); hover((Math.max(0, cur) + d + ITEMS.length) % ITEMS.length); };
  menu.addEventListener('wheel', (e) => { e.preventDefault(); const t = performance.now(); acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (t < gate || Math.abs(acc) < 12) return; gate = t + 380; step(Math.sign(acc)); acc = 0; }, { passive: false });
  addEventListener('keydown', (e) => { if (!on || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Escape') { close(); btn.focus({ preventScroll: true }); return; } const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } if (e.key === 'Enter' && !document.activeElement.closest('#menu, #bar')) choose(cur); });
  addEventListener('resize', () => { if (on) { measure(); go(Math.max(0, cur), 0); } });
  return { show, close, open, hover, choose, get on() { return on; }, get button() { return btn; } };
};
