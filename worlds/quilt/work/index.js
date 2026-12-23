/* All work: a block of glossy slabs standing in a table, one for each thing I made. Run over the names and they rise out of it like organ keys. */
import './work.css';
const q = (n) => `/quilt/${n}.webp`;
export const WORK = [
  { go: 'tabs', name: 'Tabs IDE', kind: 'Desktop app', line: 'Every project in its own tab.', img: q('laptop') },
  { go: 'cutroom', name: 'Cutroom', kind: 'Video studio', line: 'Six creative tools in one window.', img: q('scissors') },
  { go: 'throttle', name: 'ThrottleClan', kind: 'Riding app', line: 'It finds the road with all the bends.', img: q('ride') },
  { go: 'lumora', name: 'Lumora', kind: 'Desktop app', line: 'A board whose cards do some of the work.', img: q('cards') },
  { go: 'planner', name: 'Vignan Task Planner', kind: 'Web platform', line: 'Who has it, and is it done yet?', img: q('phone') },
  { go: 'enhancer', name: 'Prompt Enhancer', kind: 'Chrome extension', line: 'Half a thought in. A proper prompt out.', img: q('cursor') },
  { go: 'garage', name: 'Race at Spa', kind: '3D racing game', line: 'My favourite cars, two real tracks and a grid of rivals.', img: '/work/race.webp', rgb: [20, 84, 50] },
  { go: 'https://race-to-reaction.vercel.app', name: 'Race to Reaction', kind: 'Browser game', line: 'Five lights go out. How fast are you?', img: '/work/lights.webp' },
];
export const markup = () => `<div class="wk"><canvas aria-hidden="true"></canvas><h2 tabindex="-1">All work</h2><ul>${WORK.map((w, i) => `<li><button data-i="${i}"><b>${w.name}</b><span>${w.kind}</span></button></li>`).join('')}</ul></div>`;

/* the 3D part arrives only when this page is opened */
export const mount = (page, o) => { let alive = true, stop = null; import('./slabs.js').then((m) => { if (alive) stop = m.mount(page, o); }).catch((e) => { console.error(e); page.querySelector('.wk')?.classList.add('plain'); }); return () => { alive = false; stop?.(); }; };
