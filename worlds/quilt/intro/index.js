/* Good morning: while the pictures load, one little tile is asleep in an empty room. When everything is ready it wakes, looks round, jumps,
   and the rest of the wall bursts out around it. It ends as the wall itself, so there is no cut. Click or press any key to hurry it along. */
import './intro.css';
export const mountIntro = (w) => {
  const { S, M, TILES, gsap, off, star } = w, root = document.documentElement, i = TILES.findIndex((t) => t.face === 1), [tx, ty, tw, th] = TILES[i].at; let tl = null, zz = null, alive = false;
  const over = () => { if (!alive) return; alive = false; tl?.kill(); zz?.remove(); star[0] = 1e6; w.zoom(1); [off[0], off[1]] = w.home(); w.still(...off); Object.assign(S, { in: 1, sleep: 0, wow: 0, flat: 0, drift: 1 }); gsap.to(S, { press: .12, duration: .6 }); root.classList.remove('intro'); w.mode('wall'); w.bar.show(); };
  const play = () => {
    alive = true; root.classList.add('intro'); w.mode('intro'); const t0 = performance.now(), k = w.near(i), z0 = Math.min(3.1, Math.min(innerWidth, innerHeight) * .52 / w.base()), cam = { z: z0, x: tx + tw / 2, y: ty + th / 2, hop: 0, awake: false }, eyes = { x: 0, y: 0 };
    const put = () => { w.zoom(cam.z); off[0] = cam.x * w.base() * cam.z; off[1] = (cam.y + cam.hop) * w.base() * cam.z; w.still(...off); }, look = () => { M.tx = M.x = eyes.x; M.ty = M.y = eyes.y; };
    star.splice(0, 3, ...k); Object.assign(S, { in: 0, sleep: 1, press: 0, flat: 1, drift: 0 }); put();
    const s = w.base() * z0; zz = document.createElement('div'); zz.className = 'zz'; zz.setAttribute('aria-hidden', 'true'); zz.innerHTML = '<i>z</i><i>z</i><i>z</i>'; Object.assign(zz.style, { marginLeft: `${s * .30}px`, marginTop: `${-s * .50}px`, fontSize: `${s * .15}px` }); document.body.append(zz);
    const far = Math.min(innerWidth, innerHeight) * .6, H = w.home().map((v) => v / w.base());
    /* it sleeps until every picture is here, and for two seconds at least */
    const nap = () => { if (!alive) return; S.sleep = cam.awake ? 0 : 1; requestAnimationFrame(nap); if (cam.awake || tl || w.loaded() < 1 || performance.now() - t0 < 2000) return; w.drawn.then(wake); tl = gsap.timeline(); }; nap();
    const wake = () => { if (!alive) return; tl.add(() => { cam.awake = true; zz.remove(); S.wow = 1; }).to(cam, { hop: .07, duration: .13, ease: 'power2.out' }).to(cam, { hop: 0, duration: .5, ease: 'elastic.out(1,.35)' }).to(S, { wow: 0, duration: .2 }, .5)
      .to(eyes, { x: -far, y: -20, duration: .22, ease: 'power3.inOut', onUpdate: look }, .62).to(eyes, { x: far, y: -20, duration: .3, ease: 'power3.inOut', onUpdate: look }, 1.0).to(eyes, { x: 0, y: -far, duration: .24, ease: 'power3.inOut', onUpdate: look }, 1.42)
      .to(cam, { hop: -.06, duration: .2, ease: 'power2.inOut' }, 1.5).to(cam, { hop: .40, duration: .26, ease: 'power2.out' }, 1.7).to(cam, { hop: 0, duration: .2, ease: 'power2.in' }, 1.96).add(() => { S.wow = 1; w.ripple(0, 0); }, 2.16)
      .to(S, { in: 1, duration: 1.5, ease: 'power2.out' }, 2.14).to(cam, { z: 1, x: H[0], y: H[1], duration: 1.5, ease: 'power3.inOut' }, 2.14).to(S, { flat: 0, duration: .6 }, 3.0).to(S, { wow: 0, duration: .2 }, 3.1).add(over, 3.66); tl.eventCallback('onUpdate', () => alive && put()); };
    const hurry = () => { if (alive && cam.awake) tl.timeScale(3.5); }; addEventListener('pointerdown', hurry); addEventListener('keydown', hurry);
  };
  return { play, get on() { return alive; } };
};
