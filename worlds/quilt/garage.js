/* Off duty: a race that is always on. Watch it, change class like you change channel, or press one button and drive the car you are watching. */
import gsap from 'gsap'; import './garage.css'; import { jelly } from './jelly.js'; import { OUTLINE } from './grandprix/outline.js'; import { LOOK } from './load/look.js'; import { loader, markup as loading } from './load/index.js';

const CARS = [
  { id: 'f1', name: 'F1', title: 'I\'m a motorsport guy.', text: 'F1, WEC and MotoGP are what I watch, so in here there\'s always a race on. Finance comes second.', go: 'Race it', col: '#e3170a', ink: '#fff' },
  { id: 'wec', name: 'WEC', title: 'The 24 hour one.', text: 'This is the Ferrari 499P. In WEC it races through the day, the night and the morning after.', go: 'Race it', col: '#ffc21f', ink: '#0d0d0c' },
  { id: 'gp', name: 'MotoGP', title: 'The brave one.', text: 'Marc Marquez\'s number 93 Ducati. Two wheels, and far too much power.', go: 'Ride it', col: '#1531f0', ink: '#fff' },
];
const CREDITS = [
  ['2026 Formula 1 Car', 'https://sketchfab.com/3d-models/2026-formula-1-car-900b2d93db1b4fd7bfce436067e25287', 'Abu Saif', 'repainted, with new wheels, tyres and lights'],
  ['Ferrari 499p', 'https://sketchfab.com/3d-models/ferrari-499p-wwwvecarzcom-f87c672819f34a759ee171733284c53c', 'vecarz, credit MattDoesBlender', 'made lighter for the web, livery unchanged'],
  ['motorcycle helmet', 'https://sketchfab.com/3d-models/motorcycle-helmet-89e54fa7d81d484482e22bbe5bd1e772', 'zybau', 'repainted in Marc\'s design'],
  ['Alpinestars Boot', 'https://sketchfab.com/3d-models/alpinestars-boot-d8f84f7401c04be3a8a88abb7b48add1', 'daniel', 'bent to the foot peg and repainted'],
];
const TRACKS = [['spa', 'Spa', 'Belgium, 7.0 km'], ['cota', 'Austin', 'Texas, 5.5 km']], GAME = 'https://race-to-reaction.vercel.app';
const cc = '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>', touch = matchMedia('(pointer:coarse)').matches;

/* the colour the page opens in */
export const tone = (id) => (LOOK[id] && CARS.some((c) => c.id === id) ? LOOK[id] : LOOK[CARS[0].id])[0];
export const markup = () => `<div class="garage">
  <div class="g-tv"><canvas aria-label="A live race. ${touch ? 'Tap' : 'Click'} for another camera."></canvas>${CARS.map((c) => `<img class="g-still" data-still="${c.id}" alt="" decoding="async">`).join('')}</div>
  <div class="g-top"><nav class="g-cars" aria-label="What's on">${CARS.map((c, i) => `<button data-car="${i}">${c.name}</button>`).join('')}</nav><p class="g-live"><i></i>Live from <b>Spa</b></p></div>
  <div class="g-bar">
    <div class="g-say" aria-live="polite"><h2 tabindex="-1"></h2><p></p><button class="g-who" type="button" popovertarget="g-cred">Credits</button></div>
    <div class="g-side"><p class="g-tip" aria-hidden="true">${touch ? 'Tap' : 'Click'} the picture for another camera</p><button class="g-go"><span class="g-lamps" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><b></b></button><button class="g-grid">Or start from the grid</button></div>
  </div>
  <section class="g-setup" aria-label="Set up your race" hidden>
    <div class="s-where" role="radiogroup" aria-label="Track">${TRACKS.map(([id, n, w], i) => { const o = OUTLINE[id]; return `<button role="radio" aria-checked="${!i}" data-place="${id}"><svg viewBox="-14 -14 ${o.w + 28} ${o.h + 28}" aria-hidden="true"><path class="a" d="${o.d}" pathLength="100"/><path class="b" d="${o.d}" pathLength="100"/></svg><b>${n}</b><span>${w}</span></button>`; }).join('')}</div>
    <div class="s-laps"><h3>How many laps?</h3><div>${[1, 2, 3].map((n) => `<button data-laps="${n}" aria-label="Race ${n} lap${n > 1 ? 's' : ''}">${n}</button>`).join('')}</div></div>
    <p class="s-else">Only here for the lights? <a href="${GAME}" target="_blank" rel="noopener">Play Race to Reaction</a></p>
  </section>
  <section class="g-race" aria-label="The race"></section>
  <button class="g-back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>Back to watching</button>
  <div class="g-wipe" aria-hidden="true"><i></i><i></i><i><b></b></i></div>
  <div class="g-cred" id="g-cred" popover><h3>The 3D models</h3><ul>${CREDITS.map(([t, h, who, ch]) => `<li><a href="${h}" target="_blank" rel="noopener">${t}</a> by ${who}, ${cc}, ${ch}.</li>`).join('')}</ul><p>The Ducati, and Marc in his leathers, were modelled from scratch for this site, by eye from photos and from <a href="https://sketchfab.com/3d-models/ducati-gp23-f1cd771c3026468fa7b68e08ab4cd5a8" target="_blank" rel="noopener">FG's Ducati GP23</a>.</p><h3>The two tracks</h3><p>Built from real photographs taken from the air and laser-measured heights. Spa photos: <a href="https://geodata.wallonie.be/id/0757bc5d-d918-47f4-8e70-8600c9286be5" target="_blank" rel="noopener">Service public de Wallonie, Orthophotos 2026 Printemps</a>, ${cc}, cropped and recoloured, with heights from the same service. Austin photos: Texas Geographic Information Office and U.S. Geological Survey, both free to use, with heights from the U.S. Geological Survey. Track maps © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>. Trees: <a href="https://polyhaven.com/models" target="_blank" rel="noopener">Poly Haven</a>, free to use.</p></div>
</div>`;

export const mount = (root, { calm = false, aim = null } = {}) => {
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)], box = $('.garage'), shell = root.closest('.case'), stop = new AbortController(), on = (t, e, f, o) => t.addEventListener(e, f, { signal: stop.signal, ...o }), nap = (ms) => new Promise((r) => setTimeout(r, ms)), frames = (n) => new Promise((r) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : r()); f(); setTimeout(r, 240); });
  let alive = true, show = null, live = false, at = Math.max(0, CARS.findIndex((c) => c.id === aim)), mode = '', where = 'spa', unplay = null, busy = false, want = null, tries = 0, told = false, moved = 0;

  const words = (i, quick) => { const h = $('.g-say h2'), p = $('.g-say p'), put = () => { unplay?.(); unplay = null; delete h.dataset.j; h.removeAttribute('aria-label'); h.innerHTML = CARS[i].title.split(' ').map((w) => `<span><i>${w}</i></span>`).join(' '); p.textContent = CARS[i].text; $('.g-go b').textContent = CARS[i].go; }, play = () => { h.querySelectorAll('span').forEach((s) => { s.style.overflow = 'visible'; }); unplay = jelly([h], { calm }); };
    if (calm) return put(); const T = gsap.timeline(); if (!quick) T.to([h, p], { opacity: 0, y: -12, duration: .2, ease: 'power2.in' }); T.add(put).add(() => { gsap.set([h, p], { opacity: 1, y: 0 }); gsap.from(h.querySelectorAll('i'), { yPercent: 112, duration: .8, ease: 'expo.out', stagger: .05, onComplete: play }); gsap.from(p, { y: 24, opacity: 0, duration: .7, ease: 'expo.out', delay: .1 }); }, quick ? 0 : '+=.12'); };
  /* the name of what is coming, filling up while it loads. files: which list to follow */
  let ld = null; const fill = (name, k, files, floor) => { ld?.stop(); box.insertAdjacentHTML('beforeend', loading(name, k)); return ld = loader(box.lastElementChild, { files, calm, floor }); };
  const mark = () => $$('[data-car]').forEach((b) => (+b.dataset.car === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  const tip = () => $('.g-tip').classList.toggle('on', live && !told && !mode);

  /* a still of each class, ready before the 3D is. It covers any wait, and it is all you see on a computer that can't draw the race */
  const src = (id) => `/race/tv-${id}${innerWidth < innerHeight ? '-tall' : ''}.webp?2`, still = (id) => $$('[data-still]').forEach((e) => { if (e.dataset.still === id && !e.src) e.src = src(id); e.classList.toggle('on', e.dataset.still === id); });

  /* the cut between two classes, the way television does it: coloured blades cross the screen and the picture behind them has changed */
  const wipe = async (mid, { word = '', col = '#e3170a', ink = '#fff' } = {}) => { if (calm) return mid(); const w = $('.g-wipe'), b = w.children, set = b[2]; w.style.setProperty('--c', col); w.style.setProperty('--k', ink); set.firstElementChild.textContent = word; w.classList.add('on'); gsap.killTweensOf([...b, set.firstElementChild]);
    gsap.fromTo(set.firstElementChild, { xPercent: -24 }, { xPercent: 0, duration: .55, ease: 'expo.out', delay: .12 }); await gsap.fromTo(b, { xPercent: -112 }, { xPercent: 0, duration: .27, ease: 'power2.inOut', stagger: .045 }).then(); if (!alive) return; mid(); await frames(2); await nap(word ? 210 : 40); if (!alive) return;
    await gsap.timeline().to(set.firstElementChild, { xPercent: 26, duration: .34, ease: 'power2.in' }, 0).to([...b].reverse(), { xPercent: 112, duration: .36, ease: 'power2.inOut', stagger: .05 }, 0).then(); w.classList.remove('on'); };

  /* change class: the blades bring its colour across, its name fills, goes soft, and the race comes into focus */
  const tune = async (i, n) => { const id = CARS[i].id, w = $('.g-wipe'), b = w.children, off = () => !alive || n !== moved;
    if (!calm) { gsap.killTweensOf([...b]); w.style.setProperty('--c', LOOK[id][0]); b[2].firstElementChild.textContent = ''; w.classList.add('on'); await gsap.fromTo(b, { xPercent: -112 }, { xPercent: 0, duration: .3, ease: 'power2.inOut', stagger: .05 }).then(); if (off()) return; }
    const have = show.has(id), l = fill(CARS[i].name, id, id, have ? 620 : 1000); await frames(2); w.classList.remove('on'); $('.g-say').style.visibility = 'hidden';
    try { if (!show.cut(id)) { l.step(.4); await show.bring(id).up; if (off()) return; if (!show.cut(id)) throw new Error('class'); } still(null); await frames(3); } catch (e) { console.error(e); if (off()) return; still(id); } if (off()) return;
    await l.done(() => { $('.g-say').style.visibility = ''; words(i, true); }, $('canvas')); };
  const car = (i) => { if (i === at || mode) return; at = i; const n = ++moved; mark(); if (show && live) return void tune(i, n); words(i); wipe(() => still(CARS[at].id), { word: CARS[i].name, col: CARS[i].col, ink: CARS[i].ink }); };

  const deep = (d) => { shell?.classList.toggle('deep', d); box.classList.toggle('racing', d); };
  const mood = (m) => { mode = m; $('.g-setup').hidden = m !== 'setup'; box.dataset.mode = m; tip(); if (m === 'setup') $(`[data-place=${where}]`).focus({ preventScroll: true }); if (m === 'gp') { const r = $('.g-race'); r.tabIndex = -1; r.focus({ preventScroll: true }); /* not the close button, or Space would leave the race */ } };
  const ready = () => live && show && show.car === CARS[at].id;
  /* the red button: the car you were watching is yours, there and then */
  const go = () => { if (mode) return; if (!ready()) { want = go; $('.g-go').classList.add('wait'); return; } want = null; $('.g-go').classList.remove('wait'); deep(true); mood('gp'); wipe(() => show?.take(), { word: 'You\'re in', col: CARS[at].col, ink: CARS[at].ink }); };
  /* or a race of your own: pick a track, pick 1, 2 or 3 laps, and you are on the grid */
  const setup = () => { if (mode === 'setup') return; if (!mode && !ready()) { want = setup; $('.g-go').classList.add('wait'); return; } want = null; $('.g-go').classList.remove('wait'); told = true; deep(true); mood('setup'); early(); };
  const early = () => { if (where !== show?.place) import('./grandprix/play.js').then((m) => m.fetchTrack(where)).catch(() => {}); };
  const place = (id) => { where = id; $$('[data-place]').forEach((b) => b.setAttribute('aria-checked', b.dataset.place === id)); early(); };
  const play = async (laps) => { if (mode !== 'setup') return; mood('gp'); const far = where !== show.place, l = far && fill(TRACKS.find(([q]) => q === where)[1], CARS[at].id, where, 1000); try { await show.race(where, laps, l && (() => new Promise((ok) => l.done(ok, $('canvas'))))); } catch (e) { console.error(e); ld?.stop(); home(); } };
  const home = () => { if (!mode) return; const was = mode; mood(''); deep(false); $('.g-live b').textContent = TRACKS.find(([k]) => k === show?.place)?.[1] || 'Spa'; if (was === 'gp') wipe(() => show?.back(), { word: '', col: CARS[at].col }); $('.g-go').focus({ preventScroll: true }); };
  const hear = (what) => { if (what === 'camera') { told = true; tip(); } if (what === 'leave') home(); if (what === 'setup') { wipe(() => { show?.back(); mood('setup'); }, { col: CARS[at].col }); } };

  on(root, 'wheel', (e) => { if (!e.target.closest('.g-cred')) e.preventDefault(); }, { passive: false }); on(box, 'contextmenu', (e) => e.preventDefault());
  const plain = () => !/BUTTON|^A$/.test(document.activeElement.tagName);
  on(window, 'keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const c = $('#g-cred'); if (e.key === 'Escape' && c.matches(':popover-open')) { e.stopPropagation(); return c.hidePopover(); } if (e.key === 'Escape' && mode) { e.stopImmediatePropagation(); return home(); }
    if (mode === 'setup') { const q = +e.key; if (q >= 1 && q <= 3) play(q); if (/^Arrow/.test(e.key) && document.activeElement.dataset.place) { e.preventDefault(); place(where === 'spa' ? 'cota' : 'spa'); $(`[data-place=${where}]`).focus(); } return; } if (mode) return;
    if (e.key === ' ' && plain() && !e.repeat) { e.preventDefault(); return go(); } if (e.code === 'KeyC' && !e.repeat) { show?.next(); hear('camera'); } const d = { ArrowLeft: 2, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); car((at + d) % 3); } }, { capture: true });
  on(root, 'click', (e) => { const f = (k) => e.target.closest(`[data-${k}]`)?.dataset[k], a = f('car'), w = f('place'), l = f('laps'); if (a) car(+a); if (e.target.closest('.g-go')) go(); if (e.target.closest('.g-grid')) setup(); if (w) place(w); if (l) play(+l); if (e.target.closest('.g-back')) home(); });

  /* ---- switching the television on. The five lamps on the button are how far along it is ---- */
  const lamps = (n) => $$('.g-lamps i').forEach((e, i) => e.classList.toggle('lit', i < n));
  const boot = async () => { live = false; lamps(0); $('.g-go').classList.add('warm'); const first = CARS[at].id, l = fill(CARS[at].name, first, first, 1000), cv = $('canvas');
    try { const { createShow } = await import('./grandprix/play.js'); if (!alive) return; const mine = show = createShow({ cv, box, panel: $('.g-race'), calm, onMode: hear, onStep: (n) => { if (alive) { lamps(n); l.step(n / 5); } }, onLost: lost }); if (import.meta.env.DEV) window.__g = { get show() { return show; }, car, go, setup, play, place, home, wipe, get mode() { return mode; }, get live() { return live; } };
      await mine.open(first); if (!alive || show !== mine) return; live = true; still(null); lamps(0); $('.g-go').classList.remove('warm'); await l.done(() => words(at, true), cv); if (!alive || show !== mine) return; tip(); if (want) { const w = want; (async () => { for (let i = 0; i < 120 && alive && !ready(); i++) await nap(100); if (alive && want === w) w(); })(); }
      mine.rest(CARS.map((c) => c.id).filter((id) => id !== first)).catch(() => {});
    } catch (e) { console.error(e); flat(); } };
  /* the graphics card gave up. Start again with the light version once; after that, the pictures will do */
  const lost = () => { if (!alive) return; const old = show; show = null; live = false; want = null; if (mode) { mood(''); deep(false); } still(CARS[at].id); const cv = $('canvas'), next = cv.cloneNode(false); setTimeout(() => { old?.close(); cv.replaceWith(next); if (!alive) return; if (tries++) flat(); else boot(); }, 60); };
  const flat = () => { if (!alive) return; const old = show; show = null; live = false; want = null; try { old?.close(); } catch { /* already gone */ } if (mode) { mood(''); deep(false); } still(CARS[at].id); ld?.stop(); lamps(0); box.classList.add('flat'); $('.g-tip').textContent = 'This computer can\'t draw the live race, so here are the pictures.'; };

  words(at, true); mark(); boot();
  return () => { alive = false; ld?.stop(); stop.abort(); deep(false); unplay?.(); gsap.killTweensOf([...$('.g-wipe').children]); show?.close(); show = null; };
};
