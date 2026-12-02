// Every tuning number, colour and car identity in one place. The world is a
// fixed 2600x1500 circuit; the camera shows a 1280x480 window of it, so no
// rule below depends on the browser window size.

export const WORLD = { width: 2600, height: 1500 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Laps that decide the race. */
export const TOTAL_LAPS = 3;

/** Half the drivable asphalt width, in world pixels. */
export const ROAD_HALF = 52;
/** How far past the asphalt the dusty runoff still lets a car roll, before the wall. */
export const RUNOFF = 46;

/** Player top speed, in world pixels per second (shown as km/h x 0.55). */
export const PLAYER = {
  topSpeed: 560,
  accel: 300,
  brake: 620,
  offTrackGrip: 0.45,
  steerRate: 2.6,
};

/** One rival's character: name, colour, silhouette, pace and racing line. */
export const RIVALS = [
  { name: 'Dune Falcon', color: '#ff8c1a', dark: '#b35c00', shape: 'coupe', topSpeed: 548, accel: 285, line: -22, skill: 0.92 },
  { name: 'Harbor Gull', color: '#2f7fe0', dark: '#174a8f', shape: 'hatch', topSpeed: 536, accel: 295, line: 20, skill: 0.88 },
  { name: 'Stone Badger', color: '#3fae5a', dark: '#1f6b34', shape: 'pickup', topSpeed: 528, accel: 275, line: -8, skill: 0.85 },
  { name: 'Night Moth', color: '#9b59d0', dark: '#5e2f86', shape: 'van', topSpeed: 520, accel: 270, line: 12, skill: 0.82 },
  { name: 'Solar Kite', color: '#f2c94c', dark: '#a8871a', shape: 'openwheel', topSpeed: 556, accel: 290, line: 2, skill: 0.95 },
];

export const PLAYER_CAR = { name: 'Ember Comet', color: '#e5322b', dark: '#8f130d', shape: 'openwheel' };

export const PALETTE = {
  grass: '#3d7a34',
  grassDark: '#356b2d',
  sand: '#c9a86a',
  asphalt: '#3a3d44',
  asphaltEdge: '#2b2e34',
  kerbRed: '#d43d2f',
  kerbWhite: '#f2ede2',
  lineWhite: '#f5f2e8',
  chevron: '#ffd23d',
  panel: 'rgba(12, 16, 24, 0.82)',
  panelEdge: '#ffd23d',
  text: '#f5f2e8',
  muted: '#b9c0c9',
  gantry: '#20242c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Pixels per second shown as one km/h on the speedometer. */
export const KMH_PER_PXS = 0.55;
