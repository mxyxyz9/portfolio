/* One button starts it all: burnout, roll to the grid, five red lights, green, and you drive.
   Hold W for revs, hit Space on green. The reaction rules and score levels are from my own game,
   github.com/PanicMako/race-start-reaction-time */
import { controls, PADS, WORDS } from './launch.js'; import { engine, wanted } from './grandprix/sound.js';
const GAME = 'https://race-to-reaction.vercel.app', CODE = 'https://github.com/PanicMako/race-start-reaction-time';
export const secs = (ms) => `${(ms / 1000).toFixed(3)} s`;
const level = (ms) => (ms < 200 ? 'Perfect. That\'s F1 level.' : ms < 300 ? 'Great start. F2 level.' : ms < 400 ? 'Good start. F3 level.' : ms < 500 ? 'Not bad for an amateur.' : 'Awake now?');
const touch = matchMedia('(pointer:coarse)').matches, half = (e) => (e.clientX < innerWidth / 2 ? 'left' : 'right');

/* beat: a friend's time to beat. share: what the "Challenge a friend" button does. Both are only on the game's own site */
export const createRace = ({ panel, box, st, calm, beat = 0, share = null, before = () => {}, after }) => {
  let on = false, phase = '', green = 0, run = 0, best = 0, taught = false, tick = 0, mine = 0, ready = null, eng = null, told = 0; try { best = +localStorage.getItem('reaction-best') || 0; } catch { /* private window */ }
  panel.innerHTML = `<div class="r-lamps" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="r-say" role="status"><h3></h3><p></p></div>
    <p class="r-kmh" aria-hidden="true"><b>0</b> km/h</p>${PADS}
    <button class="r-snd" aria-pressed="false">Sound off</button>
    <div class="r-do"><button class="r-view">See it from outside</button>${share ? '<button class="r-share">Challenge a friend</button>' : ''}<button class="r-again">Race again</button></div>
    ${share ? '' : `<p class="r-link">From my game <a href="${GAME}" target="_blank" rel="noopener">Race to Reaction</a>. <a href="${CODE}" target="_blank" rel="noopener">See the code</a></p>`}`;
  const $ = (s) => panel.querySelector(s), S = st.S, nap = (ms) => new Promise((r) => setTimeout(r, ms)), set = (p) => { phase = p; panel.dataset.phase = p; box.dataset.race = p; };
  const lamps = (n, g = false) => { S.lights = n; S.green = g ? 1 : 0; panel.querySelectorAll('.r-lamps i').forEach((e, i) => { e.className = i < n ? (g ? 'green' : 'red') : ''; }); if (n && !g) eng?.beep(330); if (g) eng?.beep(880); };
  const say = (h, p = '') => { const e = $('.r-say'); e.classList.toggle('off', !h && !p); if (h || p) { $('h3').textContent = h; $('.r-say p').textContent = p; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } };
  const go = (d) => { S.hold = d && phase === 'drive' ? 1 : 0; panel.classList.toggle('held', !!S.hold); };
  const sound = () => { eng ??= engine(st.car); label(eng.toggle()); }, label = (y) => { const o = $('.r-snd'); o.setAttribute('aria-pressed', y); o.innerHTML = `${touch ? '' : '<b>M</b>'}Sound ${y ? 'on' : 'off'}`; };

  /* what the two keys mean at each moment */
  const C = controls(panel, { rev: (d) => { S.thr = d ? 1 : 0; if (d && phase === 'ready') ready?.(); if (phase === 'drive') go(d); }, gear: (e) => { if (phase === 'ready') { C.nudge(); $('h3').textContent = WORDS.first; } else if (phase === 'red') early(); else if (phase === 'green') { const ms = Math.round(e.timeStamp - (green || e.timeStamp)); if (ms < 100) early('You guessed!', 'Nobody reacts in under a tenth of a second. Here come the lights again.'); else away(ms); } } });
  /* the lights wait until your revs are up. Then five reds, a pause nobody can guess, green */
  const lights = async (id) => { const live = () => on && id === run; set('ready'); lamps(0); S.neutral = 1; S.thr = C.thr ? 1 : 0; C.green(false); C.set(true); say(WORDS.hold, WORDS.then); await nap(450); if (!live()) return; if (!C.thr) await new Promise((r) => { ready = r; }); ready = null; if (!live()) return; await nap(650); if (!live()) return; set('red'); say(''); for (let i = 1; i <= 5; i++) { lamps(i); await nap(780); if (!live()) return; } await nap(500 + Math.random() * 2300); if (!live()) return;
    requestAnimationFrame(() => { if (!live()) return; lamps(5, true); set('green'); C.green(true); say('GO!', ''); requestAnimationFrame((t) => { green = t; }); nap(1500).then(() => { if (live() && phase === 'green') say(WORDS.now, ''); }); }); };
  const again = async () => { const id = ++run; go(false); S.park = true; set('ready'); say(''); lamps(0); C.set(false); await st.grid(); names(); if (id === run && on) lights(id); };
  const start = async () => { const id = ++run; set('film'); lamps(0); say('', calm ? '' : `${touch ? 'Tap' : 'Click'} to skip`); before(); await st.film(); names(); if (id === run && on) lights(id); };
  const away = (ms) => { const id = ++run, good = st.drop(); mine = ms; best = best ? Math.min(best, ms) : ms; try { localStorage.setItem('reaction-best', best); } catch { /* fine */ } const key = C.thr; C.set(false); C.green(false); set('drive'); S.cruise = calm ? 0 : .46; go(key); eng?.clunk();
    say(secs(ms), beat ? (ms < beat ? `You beat ${secs(beat)} by ${secs(beat - ms)}.` : ms === beat ? 'A dead heat. Go again.' : `${secs(ms - beat)} too slow to beat ${secs(beat)}.`) : good ? `${level(ms)}${best < ms ? ` Your best is ${secs(best)}.` : ''}` : `Quick hands, but no revs. ${WORDS.low}`);
    nap(900).then(() => { if (id === run) lamps(0); }); nap(3400).then(() => { if (id !== run) return; if (taught) say(''); else { say('', touch ? 'Press and hold to go faster. Let go to slow down.' : 'Hold W to go faster. Let go to slow down.'); taught = true; nap(4200).then(() => id === run && say('')); } }); };
  const early = async (h = 'Too soon!', p = 'Wait for green. Here come the lights again.') => { const id = ++run; lamps(0); C.set(false); set('jump'); say(h, p); await nap(h === 'Too soon!' ? 1900 : 2600); if (id === run && on) lights(id); };
  const names = () => { $('.r-view').textContent = st.view === 2 ? 'See it from outside' : 'Get back in'; };

  /* a finger, or a click anywhere on the picture. True when the press belonged to the race */
  const down = (e) => { if (!on) return false; if (phase === 'film') st.skip(); else if (phase === 'drive') go(true); else C.press(e, half(e)); return true; };
  const up = (e, more = 0) => { if (!on) return; C.lift(e); if (phase === 'drive' && !C.thr && !more) go(false); };
  const key = (e, d) => { if (!on) return false; if (!d) { C.keyup(e); if (phase === 'drive' && (e.code === 'Space' || e.code === 'Enter')) go(C.thr); return false; } if (e.code === 'KeyM' && !e.repeat) { sound(); return true; } if (phase === 'film' && /Space|Enter|KeyW/.test(e.code)) { if (!e.repeat) st.skip(); return true; } if (phase === 'drive' && (e.code === 'Space' || e.code === 'Enter')) { go(true); return true; } return C.keydown(e); };
  const leave = async () => { if (!on) return; run++; on = false; go(false); C.set(false); C.reset(); lamps(0); cancelAnimationFrame(tick); eng?.end(); eng = null; panel.hidden = true; delete box.dataset.race; await after(); };
  const read = () => { tick = requestAnimationFrame(read); const k = String(Math.round(S.v * 331)), e = $('.r-kmh b'); if (e.textContent !== k) e.textContent = k; C.level(S.neutral ? S.rpm : 0); const g = st.gauge(); eng?.set({ rev: phase === 'film' ? (S.slip > .1 ? .88 : .2) : g.rev || .13, v: S.v * 92, thr: phase === 'film' ? (S.slip > .1 ? 1 : 0) : S.neutral ? S.thr : S.hold || S.launch ? 1 : .25, off: 0 }); };
  const click = async (e) => { const t = e.target; if (t.closest('.r-again')) again(); else if (t.closest('.r-snd')) { sound(); t.closest('.r-snd').blur(); } else if (t.closest('.r-share')) share(mine, t.closest('.r-share')); else if (t.closest('.r-view')) { await st.flip(); names(); } }; panel.addEventListener('click', click);
  return { get on() { return on; }, get phase() { return phase; }, get best() { return best; }, down, up, key, leave, open: () => { if (on) return; on = true; panel.hidden = false; label(false); if (wanted()) sound(); read(); start(); }, blur: () => { C.reset(); go(false); }, destroy: () => { run++; on = false; cancelAnimationFrame(tick); eng?.end(); panel.removeEventListener('click', click); } };
};
