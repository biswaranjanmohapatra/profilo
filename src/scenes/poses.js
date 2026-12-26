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

export const HERO = {
  view: [680, 720],
  scale: 1.44,
  pos: [-0.13, -1.2, 1.6],
  rot: [54, 19, -8],
  lid: 95,
  shadow: '/textures/shadow-hero.webp',
  keys: {
    BracketLeft: { pos: [-1.503, 0.315, 7.4], rot: [74, -14, 14] },
    BracketRight: { pos: [1.338, -0.055, 8.4], rot: [70, 16, -14] },
    Semicolon: { pos: [-1.935, -1.046, 5.4], rot: [66, 20, -16] },
    Comma: { pos: [-0.861, -1.363, 8.6], rot: [76, -12, 10] },
    Period: { pos: [1.612, 1.895, 6], rot: [74, 12, 8] },
    Slash: { pos: [1.132, -1.189, 9.2], rot: [74, -16, -14] },
    Equal: { pos: [-0.978, 2.16, 5], rot: [68, 18, 12] },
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
