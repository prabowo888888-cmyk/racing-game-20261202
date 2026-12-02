// The race itself, apart from any screen: the cars, the clock, the countdown
// and the finish. Both the live game loop and the screenshot stager step the
// same race, so a staged frame is a real race, not a pose.

import { STEP, TOTAL_LAPS } from './config.js';
import { TRACK_LENGTH } from './track.js';
import { createCars, finishDistance, lapOf, positionOf } from './cars.js';
import { separateCars, stepCar } from './physics.js';
import { aiDrive } from './ai.js';
import { addEventParticles, ageParticles, createParticles } from './particles.js';

/** A fresh race: cars on the grid, clock at zero, waiting on the title screen. */
export function createRace() {
  const race = {
    cars: createCars(),
    particles: createParticles(),
    phase: 'title',
    raceTime: 0,
    countdownLeft: 3,
    bestLap: null,
    frame: 0,
    lapStartTime: 0,
    lastLapShown: 1,
    resultsAt: 0,
  };
  race.reset = () => {
    const fresh = createRace();
    race.cars = fresh.cars;
    race.particles = fresh.particles;
    race.phase = fresh.phase;
    race.raceTime = 0;
    race.countdownLeft = 3;
    race.bestLap = null;
    race.frame = 0;
    race.lapStartTime = 0;
    race.lastLapShown = 1;
    race.resultsAt = 0;
  };
  return race;
}

/**
 * Advance the race one fixed step. `playerDrive` steers the player's car;
 * rivals steer themselves. `audio` (or null) gets the engine and skid levels.
 * The countdown ticks down first, then the cars run.
 */
export function stepRace(race, dt, playerDrive, audio) {
  race.frame += 1;
  if (race.phase === 'countdown') {
    const before = Math.ceil(race.countdownLeft);
    race.countdownLeft -= dt;
    if (audio && Math.ceil(race.countdownLeft) < before && race.countdownLeft > 0) audio.countdownBeep(false);
    if (race.countdownLeft <= 0) {
      race.countdownLeft = 0;
      race.phase = 'race';
      race.raceTime = 0;
      race.lapStartTime = 0;
      if (audio) audio.countdownBeep(true);
    }
    return;
  }
  if (race.phase !== 'race') return;

  race.raceTime += dt;
  const player = race.cars.find((c) => c.isPlayer);
  const events = [];
  for (const car of race.cars) {
    const drive = car.isPlayer ? playerDrive : aiDrive(car, player.s, dt);
    const finished = stepCar(car, drive, dt, events);
    if (finished) {
      car.finishTime = race.raceTime;
      if (car.isPlayer) race.resultsAt = race.raceTime;
    }
  }
  separateCars(race.cars);
  for (const event of events) addEventParticles(race.particles, event);
  ageParticles(race.particles, dt);

  // Best lap: the player's lap time when a new lap starts.
  const lap = lapOf(player);
  if (lap > race.lastLapShown && lap <= TOTAL_LAPS) {
    const lapTime = race.raceTime - race.lapStartTime;
    if (race.bestLap === null || lapTime < race.bestLap) race.bestLap = lapTime;
    race.lapStartTime = race.raceTime;
    race.lastLapShown = lap;
  }

  if (audio) audio.update(player.speed, player.topSpeed, player.drifting);
  if (player.finished && race.raceTime - race.resultsAt > 1.2) {
    race.phase = 'results';
    if (audio) audio.stop();
  }
}

export { STEP, TRACK_LENGTH, finishDistance, positionOf };
