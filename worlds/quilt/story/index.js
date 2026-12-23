/* The case studies. Every project has one page, with a place and a story of its own. */
import './story.css'; import { CASES } from '../data.js'; import { FACTS, KEYS } from './facts.js'; import { pic, tall, links, next, after, walk, carry } from './kit.js'; import gsap from 'gsap'; import { day, ride, station, belt, cut, villa, exam, plane } from './looks/covers.js';
const PAGE = { tabs: day, throttle: ride, lumora: station, planner: belt, cutroom: cut, enhancer: villa, ndmatrix: exam, mira: plane }, now = (k) => PAGE[k], src = (n) => `/quilt/${n}.webp`, split = (t) => t.split(' ').map((w) => `<span class="w">${[...w].map((c) => `<i>${c}</i>`).join('')}</span>`).join(' '), isApp = (k) => k in PAGE;
/* the two jobs keep a short page */
const job = (k) => { const c = CASES[k], n = CASES[c.next]; return `<header class="top"><div><h2 tabindex="-1">${split(c.title)}</h2><p class="k">${c.kind}</p></div><figure class="main"><img src="${src(c.img)}" alt=""></figure></header>
  <section class="t-issue on"><h3>The work</h3><p>${c.lead}</p></section><div class="t-pics">${c.pics.map((p) => `<img src="${src(p)}" alt="" loading="lazy">`).join('')}</div>
  ${c.swaps ? `<section class="t-swap"><h3>Why it's better</h3><ul>${c.swaps.map(([x, y]) => `<li class="on"><s><span>${x}</span></s><b>${y}</b></li>`).join('')}</ul></section>` : ''}
  <section class="t-made on"><div><h3>How I built it</h3><p>${c.build}</p>${c.more ? `<p>${c.more}</p>` : ''}</div></section>
  <button class="next" data-go="${c.next}" style="--c:${n ? n.bg : '#e7eef0'};--i:${n ? n.ink : '#101112'}"><span>Next</span><b>${n ? n.title : 'About me'}</b></button>`; };
/* no 3D on this machine: the same story as a plain page, still with the real screens */
const plain = (k) => { const C = CASES[k], F = FACTS[k], t = F.hero && tall(F.hero) ? ' class="t"' : ''; return `<div class="s-plain"><header><h2 tabindex="-1">${C.title}</h2><p>${F.line}</p></header><section><h3>${F.problem[0]}</h3><p>${F.problem[1]}</p></section><section${t}><h3>${F.build[0]}</h3><p>${F.build[1]}</p>${F.hero ? `<img src="${pic(F.hero)}" alt="">` : ''}</section>${F.parts.map((p) => `<section${t}><h3>${p[1]}</h3><p>${p[2]}</p>${p[3] ? `<img src="${pic(p[3])}" alt="" loading="lazy">` : ''}</section>`).join('')}<section><h3>${F.end[0]}</h3><p>${F.end[1]}</p><nav>${links(C)}</nav><p class="cr">${F.credit}</p></section>${next(k)}</div>`; };
const body = (k) => `<div class="cs cs-${now(k).name.toLowerCase().replace(/ /g, '-')}">${now(k).markup(k, FACTS[k], CASES[k])}</div>`;
export const markup = (k) => { if (!isApp(k)) return job(k); walk(k); return body(k); };
const hush = (box) => { const t0 = performance.now(); let last = t0; box.style.overflowY = 'hidden'; const f = (e) => { const n = performance.now(); if (n - t0 > 1800 || (n - last > 170 && n - t0 > 450)) return off(); last = n; e.preventDefault(); }, off = () => box.removeEventListener('wheel', f); box.addEventListener('wheel', f, { passive: false }); setTimeout(() => { box.style.overflowY = ''; }, 420); setTimeout(off, 1900); };
/* these pages fill the whole screen, so the picture on the wall melts into them instead of landing somewhere */
export const full = isApp;
export const tone = (k) => (isApp(k) ? now(k).tone(k) : [CASES[k].bg, CASES[k].ink]);
export const mount = (k, page, { calm, box, go, aim }) => {
  if (!isApp(k)) return () => {};
  /* scrolling past the end opens the next project; what is left of that scroll must not run through its page */
  let stop = null, gone = false; const outer = new AbortController(), onward = () => { if (gone) return; gsap.killTweensOf(box); carry(); if (go(after(k).k) === false) return; gone = true; hush(box); }, run = () => { stop?.(); const c = new AbortController(), host = page.querySelector('.cs'); let end = null; try { end = now(k).mount(host, { k, F: FACTS[k], C: CASES[k], calm, box, signal: c.signal, onward, aim }); } catch (e) { console.error(e); host.classList.add('flat'); } const flat = () => { if (!host.classList.contains('flat')) return; eye.disconnect(); c.abort(); end?.(); end = null; host.className = 'cs flat'; host.innerHTML = plain(k); box.scrollTop = 0; }, eye = new MutationObserver(flat); eye.observe(host, { attributes: true, attributeFilter: ['class'] }); flat(); stop = () => { eye.disconnect(); c.abort(); end?.(); }; };
  page.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) carry(); }, { signal: outer.signal });
  run(); return () => { outer.abort(); stop?.(); };
};
