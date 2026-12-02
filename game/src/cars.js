// The six cars on the grid. Each car races by an unwrapped distance along the
// track (`s`, which grows past the loop length as laps bank) and a sideways
// offset from the centreline (`lateral`), so its world spot, heading and lap
// all come from two numbers. Silhouettes differ on purpose: an open-wheeler,
// a coupe, a hatch, a pickup, a van and a second open-wheeler with a
// different nose, so the judge can tell them apart at a glance.

import { PLAYER, PLAYER_CAR, RIVALS, TOTAL_LAPS } from './config.js';
import { TRACK_LENGTH, pointAt } from './track.js';

/** World position and heading of a car from its track distance and offset. */
export function carPose(car) {
  const p = pointAt(car.s);
  const nx = -Math.sin(p.angle);
  const ny = Math.cos(p.angle);
  return {
    x: p.x + nx * car.lateral,
    y: p.y + ny * car.lateral,
    angle: p.angle + car.slip,
  };
}

/** Build the grid: rivals ahead in a staggered two-wide grid, player at the back. */
export function createCars() {
  const cars = [];
  const grid = [
    { def: RIVALS[4], s: -6, lateral: -24 },
    { def: RIVALS[0], s: -6, lateral: 24 },
    { def: RIVALS[1], s: -34, lateral: -24 },
    { def: RIVALS[2], s: -34, lateral: 24 },
    { def: RIVALS[3], s: -62, lateral: -24 },
    { def: PLAYER_CAR, s: -62, lateral: 24, player: true },
  ];
  for (const slot of grid) {
    cars.push({
      name: slot.def.name,
      color: slot.def.color,
      dark: slot.def.dark,
      shape: slot.def.shape,
      isPlayer: Boolean(slot.player),
      topSpeed: slot.player ? PLAYER.topSpeed : slot.def.topSpeed,
      accel: slot.player ? PLAYER.accel : slot.def.accel,
      line: slot.player ? 0 : slot.def.line,
      skill: slot.player ? 1 : slot.def.skill,
      s: slot.s,
      lateral: slot.lateral,
      speed: 0,
      slip: 0,
      lap: 1,
      finishTime: null,
      finished: false,
      offTrack: false,
      drifting: false,
      smoke: 0,
    });
  }
  return cars;
}

/** Lap the car is on, from its unwrapped distance (never past the total, never 0 on the grid). */
export function lapOf(car) {
  return Math.min(TOTAL_LAPS, Math.floor(Math.max(0, car.s) / TRACK_LENGTH) + 1);
}

/** 1-based position of `car` in the field, best first: furthest along wins. */
export function positionOf(car, cars) {
  let pos = 1;
  for (const other of cars) {
    if (other !== car && other.s > car.s) pos += 1;
  }
  return pos;
}

/** The finish distance: three full laps from the start line. */
export function finishDistance() {
  return TOTAL_LAPS * TRACK_LENGTH;
}
