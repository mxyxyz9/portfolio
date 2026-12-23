/* Everything the garage needs, fetched once. Called as soon as someone points at the tile, so it's here by the time the page is. */
export const lite = () => innerWidth / innerHeight < .82 || matchMedia('(pointer:coarse)').matches;
const got = new Map(); const grab = (u, as) => { if (!got.has(u)) got.set(u, fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r[as](); }).catch((e) => { got.delete(u); throw e; })); return got.get(u); };
export const buf = (u) => grab(u, 'arrayBuffer'), json = (u) => grab(u, 'json'), pic = (u) => grab(u, 'blob');
let on = false; export const warm = () => { if (on) return; on = true; const T = lite() ? '-lite' : '', no = () => {}; import('./scene.js').catch(no); [`/pit/room.bin`, `/pit/parts${T}.bin`, `/pit/open${T}.bin`, `/garage/f1${T}.glb`].forEach((u) => buf(u).catch(no)); ['/pit/room.json', `/pit/parts${T}.json`].forEach((u) => json(u).catch(no)); ['/pit/led.webp', '/pit/day.webp', '/garage/f1-ground.webp'].forEach((u) => pic(u).catch(no)); };
/* the big ones aren't kept once they've been used */ export const drop = () => { got.clear(); on = false; };
