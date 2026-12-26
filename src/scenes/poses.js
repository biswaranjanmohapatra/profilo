/*
 * Where the machine stands in the hero. The pre-rendered stills (design/3d) use these same
 * numbers, so the live scene can take over from the picture without a jump.
 *
 * Space: the web page is the plane z = 0, one unit is 100 px of the design frame, the camera
 * looks straight at it. Rotations are in degrees, order XYZ.
 */
export const FOV = 26;
export const rad = (deg) => (deg * Math.PI) / 180;
export const cameraDistance = (view) => view[1] / 200 / Math.tan(rad(FOV / 2));

export const WIDE = {
  view: [1440, 900],
  scale: 1.8,
  pos: [2.55, -1.62, 2],
  rot: [54, 19, -8],
  lid: 95,
  letterZ: 5.2,
  shadow: '/textures/shadow-wide.webp',
  keys: {
    BracketLeft: { pos: [-0.693, 0.525, 8.6], rot: [74, -14, 14] },
    BracketRight: { pos: [3.207, 0.65, 9.6], rot: [70, 16, -14] },
    Semicolon: { pos: [-1.066, -1.011, 6], rot: [66, 20, -16] },
    Comma: { pos: [0.996, -1.023, 9], rot: [76, -12, 10] },
    Period: { pos: [3.192, 1.628, 7], rot: [74, 12, 8] },
    Slash: { pos: [2.789, -0.998, 10.4], rot: [74, -16, -14] },
    Equal: { pos: [1.787, 2.015, 6.4], rot: [68, 18, 12] },
  },
};

export const PHONE = {
  view: [390, 520],
  scale: 1,
  pos: [0.1, -0.99, 1.15],
  rot: [55, 17, -9],
  lid: 95,
  letterZ: 2.95,
  shadow: '/textures/shadow-phone.webp',
  keys: {
    BracketLeft: { pos: [-0.944, -0.378, 4.4], rot: [74, -14, 14] },
    BracketRight: { pos: [0.958, -0.23, 4.8], rot: [72, 16, -14] },
    Semicolon: { pos: [-0.901, -1.145, 3.4], rot: [68, 20, -16] },
    Comma: { pos: [0.228, -1.068, 5], rot: [76, -12, 10] },
    Period: { pos: [0.815, 0.49, 3.8], rot: [74, 12, 8] },
    Slash: { pos: [0.789, -1.016, 5.6], rot: [74, -16, -14] },
    Equal: { pos: [-0.161, 0.377, 3.4], rot: [70, 18, 12] },
  },
};

/* The machine taken apart, for the skills section. Layers move along the machine's own height. */
export const EXPLODED = {
  view: [1000, 960],
  scale: 1.62,
  pos: [0, -0.2, 0],
  rot: [29, -31, 0],
  layers: {
    display: { open: [0, 2.08, 0], shut: [0, 0.102, 0] },
    case: { open: [0, 1, 0], shut: [0, 0, 0] },
    board: { open: [0, 0.16, 0.02], shut: [0, 0.01, 0.02] },
    ssd: { open: [0.62, -0.4, 0.4], shut: [0.62, 0.01, 0.4] },
    battery: { open: [0, -0.86, 0.35], shut: [0, 0.01, 0.35] },
    bottom: { open: [0, -1.62, 0], shut: [0, -0.027, 0] },
  },
};
