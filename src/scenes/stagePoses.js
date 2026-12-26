/*
 * Camera work of the two case studies. One entry per reading step: head, overview, solution,
 * features, build. Units are hundredths of the 950 x 900 frame the devices live in; angles in degrees.
 * screen / phoneScreen are indexes into `screens` and `phone` of the project; lamp is 0 to 1.
 */
export const STAGE_FRAME = [950, 900];

export const STAGE_POSES = {
  'daily-task-manager': [
    // low in the frame, so the name above stays readable; the devices rise as the page moves
    {
      laptop: { pos: [-0.75, -3.75, 0], rot: [18, 20, 0], scale: 2.25, lid: 108 },
      phone: { pos: [3.05, -2.55, 3.2], rot: [87, -6, -18], scale: 2.1 },
      screen: 0,
      phoneScreen: 0,
    },
    {
      laptop: { pos: [-0.55, -2.35, 0], rot: [14, 13, 0], scale: 2.2, lid: 105 },
      phone: { pos: [3.1, -1.75, 3], rot: [88, -4, -22], scale: 1.95 },
      screen: 0,
      phoneScreen: 0,
    },
    {
      laptop: { pos: [-0.15, -3.2, 3], rot: [7, 9, 0], scale: 2.4, lid: 101 },
      phone: { pos: [2.6, -9.5, 3], rot: [80, -8, -40], scale: 2 },
      screen: 1,
      phoneScreen: 0,
    },
    {
      laptop: { pos: [-1.75, -1.2, -2.6], rot: [20, 34, 0], scale: 2.2, lid: 112 },
      phone: { pos: [1.35, -0.35, 5.2], rot: [90, 5, -12], scale: 3.2 },
      screen: 2,
      phoneScreen: 1,
    },
    {
      laptop: { pos: [-0.35, -2.5, -0.6], rot: [21, -21, 0], scale: 2.05, lid: 109 },
      phone: { pos: [-2.55, -2.4, 3.2], rot: [87, 5, 24], scale: 1.75 },
      screen: 3,
      phoneScreen: 1,
    },
  ],
  'unc-itm': [
    {
      laptop: { pos: [1.55, -4.55, -0.8], rot: [19, -24, 0], scale: 2.1, lid: 107 },
      phone: { pos: [-2.55, -2.95, 3.2], rot: [88, 6, 16], scale: 2.75 },
      screen: 0,
      phoneScreen: 0,
      lamp: 0,
    },
    {
      laptop: { pos: [0.5, -2.45, 0], rot: [13, -14, 0], scale: 2.25, lid: 105 },
      phone: { pos: [-3.25, -1.85, 2.6], rot: [88, 4, 26], scale: 1.95 },
      screen: 0,
      phoneScreen: 0,
      lamp: 0,
    },
    {
      laptop: { pos: [0.2, -3.2, 3], rot: [7, -9, 0], scale: 2.4, lid: 101 },
      phone: { pos: [-2.8, -9.5, 3], rot: [80, 8, 40], scale: 2 },
      screen: 1,
      phoneScreen: 0,
      lamp: 0,
    },
    {
      laptop: { pos: [1.75, -1.75, -2.4], rot: [21, -36, 0], scale: 2.25, lid: 110 },
      phone: { pos: [-1.5, -0.25, 4.6], rot: [90, -5, 12], scale: 3.35 },
      screen: 1,
      phoneScreen: 1,
      lamp: 1,
    },
    {
      laptop: { pos: [0.35, -2.5, -0.6], rot: [20, 20, 0], scale: 2.05, lid: 108 },
      phone: { pos: [2.6, -2.3, 3.2], rot: [87, -5, -22], scale: 1.8 },
      screen: 3,
      phoneScreen: 1,
      lamp: 0,
    },
  ],
};
