// The rivals' brains: follow the racing line, brake for the bend ahead, and
// stay close to the player so the field never strings out. The same steering
// drives the player in screenshot scenes (the autopilot), so a staged frame
// is a real race, not a pose.

import { curvatureAt } from './track.js';
import { cornerSpeedLimit } from './physics.js';

/**
 * Steering and pedals for one car. `playerS` is the player's track distance,
 * used only for rubber-banding: a rival far ahead eases off, one far behind
 * finds a little extra pace, so the pack stays within sight all race.
 */
export function aiDrive(car, playerS, dt) {
  const ahead = car.s + 150;
  const bend = curvatureAt(car.s, 170);
  // Aim at the racing line, leaning into the bend: inside on entry, wide on exit.
  const lean = Math.max(-1, Math.min(1, bend * 2.2)) * 14;
  const target = car.line + lean;
  const steer = Math.max(-1, Math.min(1, (target - car.lateral) / 26));
  const limit = cornerSpeedLimit(car, 130) * car.skill;
  const farAhead = car.s - playerS;
  const banded = farAhead > 320 ? limit * 0.88 : farAhead < -320 ? limit * 1.07 : limit;
  const throttle = car.speed < banded ? 1 : 0;
  const brake = car.speed > banded * 1.06 ? 1 : 0;
  return { throttle, brake, steer };
}

/** Autopilot for the player's car in screenshot scenes: same rules, player pace. */
export function autopilotDrive(car, dt) {
  const bend = curvatureAt(car.s, 170);
  const lean = Math.max(-1, Math.min(1, bend * 2.2)) * 14;
  const target = lean;
  const steer = Math.max(-1, Math.min(1, (target - car.lateral) / 26));
  const limit = cornerSpeedLimit(car, 130);
  return {
    throttle: car.speed < limit ? 1 : 0,
    brake: car.speed > limit * 1.06 ? 1 : 0,
    steer,
  };
}
