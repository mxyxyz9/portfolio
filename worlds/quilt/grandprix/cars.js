/* The three machines: where the wheels sit in metres (front y, z, rear y, z, tyre radius), where the driver's eyes are,
   where the steering wheel goes, and which parts are shiny paint. */
export const CARS = {
  f1: { wheels: [-1.70, .349, 1.697, .349, .354], coat: /paint/, seat: [0, -.085, .800, -.165], rig: [0, -.435, .628, .42], turn: .44, track: .72 },
  wec: { wheels: [-1.558, .3875, 1.54, .3564, .355], coat: /^Body$|Body-lights/, seat: [.14, -.205, .842, -.125], rig: [.14, -.655, .640, .36], no: '50', hide: /^(sw_|963)/, turn: .34, track: .70 },
  gp: { wheels: [-.791, .300, .791, .345, .345], coat: /^paint$/, seat: [0, .06, 1.165, -.20], bike: true, turn: .17, track: 0, head: [0, -.485, .97], fork: [0, .410, .912] },
};
