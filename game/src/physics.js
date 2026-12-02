// Arcade driving: throttle and brake move the car along the track, steering
// moves it sideways and tilts it into a drift. Off the asphalt the car loses
// grip and speed; hard steering at speed throws up smoke and skid marks.
// Cars that touch push apart instead of passing through each other.

import { PLAYER, ROAD_HALF, RUNOFF, STEP } from './config.js';
import { curvatureAt, TRACK_LENGTH } from './track.js';
import { finishDistance, lapOf } from './cars.js';

/** Speed the road ahead allows: slow for the bend coming, fast on a straight. */
export function cornerSpeedLimit(car, lookAhead) {
  const bend = Math.abs(curvatureAt(car.s, lookAhead));
  if (bend < 0.18) return car.topSpeed;
  if (bend < 0.45) return car.topSpeed * 0.72;
  if (bend < 0.8) return car.topSpeed * 0.55;
  return car.topSpeed * 0.42;
}

/**
 * Advance one car one fixed step. `drive` is { throttle, brake, steer } with
 * steer in [-1, 1]; `events` collects skid and smoke the renderer draws.
 * Returns true when this step crosses the finish line.
 */
export function stepCar(car, drive, dt, events) {
  if (car.finished) {
    car.speed = Math.max(0, car.speed - car.accel * dt);
    car.s += car.speed * dt;
    return false;
  }
  const limit = Math.min(car.topSpeed, cornerSpeedLimit(car, 130) * 1.12);
  const onRoad = Math.abs(car.lateral) <= ROAD_HALF;
  car.offTrack = !onRoad;
  const grip = onRoad ? 1 : PLAYER.offTrackGrip;

  if (drive.throttle > 0) car.speed += car.accel * grip * drive.throttle * dt;
  if (drive.brake > 0) car.speed -= PLAYER.brake * drive.brake * dt;
  if (drive.throttle <= 0 && drive.brake <= 0) car.speed -= 60 * dt;
  const cap = onRoad ? limit : limit * 0.55;
  car.speed = Math.max(0, Math.min(cap, car.speed));

  // Steering: sideways speed grows with road speed, and at high speed with a
  // hard lock the rear steps out into a visible drift.
  const steerPower = 150 * (0.35 + 0.65 * Math.min(1, car.speed / 300));
  car.lateral += drive.steer * steerPower * grip * dt;
  const maxLateral = ROAD_HALF + RUNOFF;
  if (car.lateral > maxLateral) {
    car.lateral = maxLateral;
    if (events) events.push({ kind: 'spark', car });
  } else if (car.lateral < -maxLateral) {
    car.lateral = -maxLateral;
    if (events) events.push({ kind: 'spark', car });
  }
  const wantSlip = drive.steer * 0.42 * Math.min(1, car.speed / 320);
  car.slip += (wantSlip - car.slip) * Math.min(1, dt * 6);
  car.drifting = Math.abs(car.slip) > 0.24 && car.speed > 240;
  if (car.drifting && events) {
    events.push({ kind: 'skid', car });
    car.smoke += 1;
    if (car.smoke % 2 === 0) events.push({ kind: 'smoke', car });
  }

  car.s += car.speed * dt;
  car.lap = lapOf(car);
  if (car.s >= finishDistance()) {
    car.finished = true;
    return true;
  }
  return false;
}

/** Push apart any two cars whose bodies overlap, so the field stays physical. */
export function separateCars(cars) {
  for (let i = 0; i < cars.length; i += 1) {
    for (let j = i + 1; j < cars.length; j += 1) {
      const a = cars[i];
      const b = cars[j];
      if (Math.abs(a.s - b.s) > 34) continue;
      const gap = b.lateral - a.lateral;
      if (Math.abs(gap) < 30) {
        const push = (30 - Math.abs(gap)) / 2 + 1;
        const dir = gap >= 0 ? 1 : -1;
        a.lateral -= dir * push;
        b.lateral += dir * push;
      }
    }
  }
}

export { STEP, TRACK_LENGTH };
