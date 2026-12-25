/* The trackside boards. Every sponsor is something Rushil worked on. */
const ROWS = [['Tabs IDE', '#e3170a', '#ffffff'], ['Prompt Enhancer', '#f2efe9', '#0d0d0c'], ['Vignan Task Planner', '#ffb800', '#0d0d0c'], ['nDMatrix', '#101014', '#ffffff'], ['Mira Labs AI', '#f2efe9', '#e3170a'], ['ThrottleClan', '#e3170a', '#ffd21a']];
/* who you race against */
export const RIVALS = [['ThrottleClan', '#b7ee1c'], ['Tabs IDE', '#1464ff'], ['Prompt Enhancer', '#f3f1ec'], ['Vignan Task Planner', '#ffb100'], ['nDMatrix', '#17181c'], ['Mira Labs AI', '#00b98e'], ['Race to Reaction', '#ff5a00']];
export const boards = (THREE) => {
  const c = document.createElement('canvas'), W = 1024, H = 128; c.width = W; c.height = 1024; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c);
  const draw = () => { ROWS.forEach(([s, bg, ink], i) => { x.fillStyle = bg; x.fillRect(0, i * H, W, H); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; const f = getComputedStyle(document.body).fontFamily; x.font = `800 92px ${f}`; x.letterSpacing = '-4px'; x.fillText(s, W / 2, i * H + H * .53, W - 90); }); x.fillStyle = '#000'; x.fillRect(0, 768, W, 256); x.fillStyle = '#fff'; x.font = `800 330px ${getComputedStyle(document.body).fontFamily}`; x.letterSpacing = '-16px'; x.fillText('44', 248, 912, 480); t.needsUpdate = true; };
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; draw(); document.fonts?.load('800 92px "Host Grotesk Variable"').then(draw).catch(() => {}); return t;
};
