/* Off duty: the showroom page around the live stage. Drag to turn the car, press one button to race it. */
import gsap from 'gsap'; import './garage.css'; import { SHOWROOMS } from './showrooms.js'; import { createRace } from './race.js'; import { jelly } from './jelly.js'; import { OUTLINE } from './grandprix/outline.js';

const CARS = [
  { id: 'f1', name: 'F1', title: 'I\'m a motorsport guy.', text: 'F1, WEC and MotoGP are what I watch, so here they are for you to play with. Finance comes second.', go: 'Race it' },
  { id: 'wec', name: 'WEC', title: 'The 24 hour one.', text: 'This is the Ferrari 499P. In WEC it races through the day, the night and the morning after.', go: 'Race it' },
  { id: 'gp', name: 'MotoGP', title: 'The brave one.', text: 'Marc Marquez\'s number 93 Ducati. Two wheels, and far too much power.', go: 'Ride it' },
];
const CREDITS = [
  ['2026 Formula 1 Car', 'https://sketchfab.com/3d-models/2026-formula-1-car-900b2d93db1b4fd7bfce436067e25287', 'Abu Saif', 'repainted, with new wheels, tyres and lights'],
  ['Ferrari 499p', 'https://sketchfab.com/3d-models/ferrari-499p-wwwvecarzcom-f87c672819f34a759ee171733284c53c', 'vecarz, credit MattDoesBlender', 'made lighter for the web, livery unchanged'],
  ['motorcycle helmet', 'https://sketchfab.com/3d-models/motorcycle-helmet-89e54fa7d81d484482e22bbe5bd1e772', 'zybau', 'repainted in Marc\'s design'],
  ['Alpinestars Boot', 'https://sketchfab.com/3d-models/alpinestars-boot-d8f84f7401c04be3a8a88abb7b48add1', 'daniel', 'bent to the foot peg and repainted'],
];
const TRACKS = [['spa', 'Spa', 'Belgium, 7.0 km'], ['cota', 'Austin', 'Texas, 5.5 km']];
const cc = '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>', touch = matchMedia('(pointer:coarse)').matches;

export const markup = () => `<div class="garage">
  <canvas aria-label="A 3D showroom. Drag to turn the view."></canvas>
  <div class="g-top"><nav class="g-cars" aria-label="Cars">${CARS.map((c, i) => `<button data-car="${i}">${c.name}</button>`).join('')}</nav><nav class="g-rooms" aria-label="Places">${SHOWROOMS.map((n, i) => `<button data-room="${i}">${n}</button>`).join('')}</nav></div>
  <div class="g-bar">
    <div class="g-say" aria-live="polite"><h2 tabindex="-1"></h2><p></p><button class="g-who" type="button" popovertarget="g-cred">Credits</button></div>
    <div class="g-side"><p class="g-tip" aria-hidden="true">Drag to turn it</p><button class="g-go"><span class="g-lamps" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><b></b></button></div>
  </div>
  <section class="g-setup" aria-label="Set up your race" hidden>
    <div class="s-where" role="radiogroup" aria-label="Track">${TRACKS.map(([id, n, w], i) => { const o = OUTLINE[id]; return `<button role="radio" aria-checked="${!i}" data-place="${id}"><svg viewBox="-14 -14 ${o.w + 28} ${o.h + 28}" aria-hidden="true"><path class="a" d="${o.d}" pathLength="100"/><path class="b" d="${o.d}" pathLength="100"/></svg><b>${n}</b><span>${w}</span></button>`; }).join('')}</div>
    <div class="s-laps"><h3>How many laps?</h3><div>${[1, 2, 3].map((n) => `<button data-laps="${n}" aria-label="Race ${n} lap${n > 1 ? 's' : ''}">${n}</button>`).join('')}</div></div>
    <p class="s-else"><button data-react>Just test your reaction at the start</button></p>
  </section>
  <p class="g-skip" aria-hidden="true">${touch ? 'Tap' : 'Click'} to skip</p>
  <section class="g-race" aria-label="The race" hidden></section>
  <button class="g-back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>Back to the showroom</button>
  <div class="g-cred" id="g-cred" popover><h3>The 3D models</h3><ul>${CREDITS.map(([t, h, who, ch]) => `<li><a href="${h}" target="_blank" rel="noopener">${t}</a> by ${who}, ${cc}, ${ch}.</li>`).join('')}</ul><p>The Ducati, and Marc in his leathers, were modelled from scratch for this site, by eye from photos and from <a href="https://sketchfab.com/3d-models/ducati-gp23-f1cd771c3026468fa7b68e08ab4cd5a8" target="_blank" rel="noopener">FG's Ducati GP23</a>.</p><h3>The two tracks</h3><p>Built from real photographs taken from the air and laser-measured heights. Spa photos: <a href="https://geodata.wallonie.be/id/0757bc5d-d918-47f4-8e70-8600c9286be5" target="_blank" rel="noopener">Service public de Wallonie, Orthophotos 2026 Printemps</a>, ${cc}, cropped and recoloured, with heights from the same service. Austin photos: Texas Geographic Information Office and U.S. Geological Survey, both free to use, with heights from the U.S. Geological Survey. Track maps © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>. Trees: <a href="https://polyhaven.com/models" target="_blank" rel="noopener">Poly Haven</a>, free to use.</p></div>
</div>`;

export const mount = (root, { calm = false, aim = null } = {}) => {
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)], box = $('.garage'), shell = root.closest('.case'), cv = $('canvas'), stop = new AbortController(), on = (t, e, f, o) => t.addEventListener(e, f, { signal: stop.signal, ...o });
  let alive = true, st = null, at = Math.max(0, CARS.findIndex((c) => c.id === aim)), room = 0, spun = false, busy = true, race = null, unplay = null, gp = null, mode = '', where = 'spa'; const queue = [];
  const words = (i, quick) => { const h = $('.g-say h2'), p = $('.g-say p'), put = () => { unplay?.(); unplay = null; delete h.dataset.j; h.removeAttribute('aria-label'); h.innerHTML = CARS[i].title.split(' ').map((w) => `<span><i>${w}</i></span>`).join(' '); p.textContent = CARS[i].text; $('.g-go b').textContent = CARS[i].go; }, play = () => { h.querySelectorAll('span').forEach((s) => { s.style.overflow = 'visible'; }); unplay = jelly([h], { calm }); };
    if (calm) return put(); const T = gsap.timeline(); if (!quick) T.to([h, p], { opacity: 0, y: -12, duration: .25, ease: 'power2.in' }); T.add(put).set([h, p], { opacity: 1, y: 0 }).add(() => { gsap.from(h.querySelectorAll('i'), { yPercent: 112, duration: .9, ease: 'expo.out', stagger: .05, onComplete: play }); gsap.from(p, { y: 24, opacity: 0, duration: .8, ease: 'expo.out', delay: .15 }); }, quick ? 0 : '+=.35'); };
  const pick = (k, i) => $$(`[data-${k}]`).forEach((b) => (+b.dataset[k] === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))), mark = () => { pick('car', at); pick('room', room); }, tips = () => $('.g-tip').classList.toggle('on', !spun && !busy && !race?.on);
  /* one move at a time, in the order they were asked for */
  const run = async (f) => { queue.push(f); if (busy || !st) return; busy = true; tips(); while (queue.length && alive) await queue.shift()(); if (alive) { busy = false; tips(); } };
  const car = (i) => { if (i === at) return; at = i; words(i); mark(); return run(() => st.car(CARS[i].id)); };
  const showroom = (i) => { if (i === room || !st) return; room = i; mark(); return st.world(i); };
  const deep = (d) => { shell?.classList.toggle('deep', d); box.classList.toggle('racing', d); };
  /* the red button: pick a track, pick 1, 2 or 3 laps, and you are on the grid */
  const show = (m) => { mode = m; $('.g-setup').hidden = m !== 'setup'; $('.g-skip').classList.toggle('on', m === 'film'); box.dataset.mode = m; if (m === 'setup') $(`[data-place=${where}]`).focus({ preventScroll: true }); };
  const go = () => { if (!st || !race || race.on || mode) return; spun = true; tips(); run(async () => { deep(true); show('setup'); early(); }); };
  const early = () => import('./grandprix/play.js').then((m) => alive && mode === 'setup' && m.fetchRace(st, where)).catch(() => {});
  const place = (id) => { where = id; $$('[data-place]').forEach((b) => b.setAttribute('aria-checked', b.dataset.place === id)); if (mode === 'setup') early(); };
  const toRoom = async () => { gp = null; show(''); $('.g-race').hidden = true; deep(false); await st.show(room); tips(); $('.g-go').focus({ preventScroll: true }); };
  const play = async (laps) => { if (mode !== 'setup') return; show('gp'); try { const { createGrandPrix } = await import('./grandprix/play.js'); if (!alive || mode !== 'gp' || gp) return; { const r = $('.g-race'); r.hidden = false; r.tabIndex = -1; r.focus({ preventScroll: true }); /* not the close button, or Space would leave the race */ } gp = createGrandPrix({ st, box, panel: $('.g-race'), place: where, laps, calm, onLeave: toRoom, onSetup: async () => { gp = null; $('.g-race').hidden = true; show('wait'); await st.show(room); if (alive) show('setup'); } }); await gp.open(); } catch (e) { console.error(e); gp?.close(); toRoom(); } };
  const react = () => { if (mode !== 'setup') return; show(''); race.open(); $('.g-back').focus({ preventScroll: true }); };
  const home = async () => { if (gp) return gp.leave(); if (mode === 'film') { show(''); st.skip(); return toRoom(); } if (mode) return toRoom(); if (!race?.on) return; await race.leave(); };

  /* ---- pointers: drag to turn, two fingers or the wheel to get closer. In the race, press and hold anywhere to go ---- */
  const P = new Map(); let gap = 0; const inside = () => st.view === 2, nearer = (k) => { if (st && !inside()) st.S.reach = Math.min(1.12, Math.max(.58, st.S.reach * k)); };
  on(cv, 'pointerdown', (e) => { if (e.button || !st || gp) return; if (mode === 'film') return st.skip(); if (mode) return; cv.setPointerCapture(e.pointerId); race?.down(e); P.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); gap = 0; st.S.drag = true; st.S.vaz = 0; box.classList.add('held'); });
  on(cv, 'pointermove', (e) => { if (!st || gp) return; const r = cv.getBoundingClientRect(), S = st.S; if (e.pointerType === 'mouse') { S.tx = (e.clientX / r.width - .5) * 2; S.ty = -(e.clientY / r.height - .5) * 2; } const p = P.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y, dt = Math.max(4, e.timeStamp - p.t); p.x = e.clientX; p.y = e.clientY; p.t = e.timeStamp; if (P.size > 1) { const [a, b] = [...P.values()], g = Math.hypot(a.x - b.x, a.y - b.y); if (gap) nearer(gap / g); gap = g; return; }
    const k = Math.PI * 1.55 / Math.max(320, Math.min(r.width, 1100)); p.v = Math.max(-.11, Math.min(.11, (p.v || 0) * .6 + dx * k * 16.7 / dt * .4)); if (!spun && Math.abs(dx) > 2) { spun = true; tips(); }
    if (!inside()) { S.az -= dx * k; S.vaz = -p.v; S.el = Math.min(.66, Math.max(-.03, S.el + dy * .0042)); } else { S.lx = Math.min(1.9, Math.max(-1.9, S.lx + dx * .0042)); S.ly = Math.min(.5, Math.max(-.6, S.ly + dy * .003)); } });
  const up = (e) => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); gap = 0; race?.up(e, P.size); if (P.size) return; if (e.timeStamp - p.t > 90) st.S.vaz = 0; st.S.drag = false; box.classList.remove('held'); }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) on(cv, k, up); on(cv, 'contextmenu', (e) => e.preventDefault());
  on(root, 'wheel', (e) => { if (e.target.closest('.g-cred')) return; e.preventDefault(); nearer(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .0016)); }, { passive: false });
  const plain = () => !/BUTTON|^A$/.test(document.activeElement.tagName) || document.activeElement.matches('.g-back');
  on(window, 'keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const c = $('#g-cred'); if (e.key === 'Escape' && c.matches(':popover-open')) { e.stopPropagation(); return c.hidePopover(); } if (gp) return; if (e.key === 'Escape' && mode) { e.stopImmediatePropagation(); return home(); } if (mode === 'film' && (e.key === ' ' || e.key === 'Enter') && plain()) { e.preventDefault(); return st.skip(); } if (mode) { const q = +e.key; if (mode === 'setup' && q >= 1 && q <= 3) play(q); if (mode === 'setup' && /^Arrow/.test(e.key) && document.activeElement.dataset.place) { e.preventDefault(); place(where === 'spa' ? 'cota' : 'spa'); $(`[data-place=${where}]`).focus(); } return; } if (e.key === 'Escape' && race?.on) { e.stopImmediatePropagation(); return home(); }
    if (race?.on && (/KeyW|ArrowUp|KeyM/.test(e.code) || (plain() && !(e.key === 'Enter' && document.activeElement.matches('.g-back')))) && race.key(e, true)) { e.preventDefault(); return; }
    if ((e.key === ' ' || e.key === 'Enter' && !document.activeElement.matches('.g-back')) && plain()) { e.preventDefault(); if (!race?.on && !e.repeat && e.key === ' ') go(); return; } const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && st) { e.preventDefault(); spun = true; tips(); const S = st.S; gsap.to(S, { ...(inside() ? { lx: S.lx + d * .5 } : { az: S.az - d * .5, idle: -3 }), duration: calm ? 0 : .5, ease: 'power2.out', overwrite: 'auto' }); } }, { capture: true });
  on(window, 'keyup', (e) => { if (!race?.on) return; race.key(e, false); if (e.key === ' ' && plain()) e.preventDefault(); }); on(window, 'blur', () => race?.blur());
  on(root, 'click', (e) => { const f = (k) => e.target.closest(`[data-${k}]`)?.dataset[k], a = f('car'), b = f('room'); if (a) car(+a); if (b) showroom(+b); if (e.target.closest('.g-go')) go(); const w = f('place'), l = f('laps'); if (w) place(w); if (l) play(+l); if (e.target.closest('[data-react]')) react(); if (e.target.closest('.g-back')) home(); });

  words(at, true); mark(); const nap = (ms) => new Promise((r) => { if (queue.length || room) return r(); setTimeout(r, ms); }), ro = new ResizeObserver(() => st?.size(cv.clientWidth, cv.clientHeight));
  (async () => { try { const { createStage } = await import('./stage.js'); if (!alive) return; const lite = Math.min(innerWidth, innerHeight) < 600 || touch, first = CARS[at].id; st = createStage(cv, { lite, calm }); st.size(cv.clientWidth, cv.clientHeight); ro.observe(cv); st.start(); box.classList.add('live');
    race = createRace({ panel: $('.g-race'), box, st, calm, before: () => {}, after: async () => { if (gp || mode) return; deep(false); await st.show(room); tips(); $('.g-go').focus({ preventScroll: true }); } }); if (import.meta.env.DEV) window.__g = { st, car, showroom, go, home, race, get busy() { return busy; }, get gp() { return gp; }, get mode() { return mode; }, play, place };
    /* five red lights while the car loads, then lights out and it drives in from the back */
    st.light(true, 1.2); if (first === 'gp') st.S.near = .32; const car1 = st.bring(first); if (!calm) { for (let i = 1; i <= 5; i++) { await nap(i === 1 ? 350 : 300); if (!alive) return; st.S.lights = i; } await car1; await nap(650); if (!alive) return; st.S.lights = 0; } await st.first(first); if (!alive) return;
    busy = false; tips(); if (queue.length) run(async () => {}); let next = Promise.resolve(); for (const c of CARS) if (c.id !== first) next = next.then(() => st?.bring(c.id)); next.then(() => st?.tune()).catch(() => {}); } catch (e) { console.error(e); box.classList.add('flat'); } })();
  return () => { alive = false; stop.abort(); gp?.close(); gp = null; mode = ''; deep(false); unplay?.(); race?.destroy(); ro.disconnect(); st?.destroy(); st = null; };
};
