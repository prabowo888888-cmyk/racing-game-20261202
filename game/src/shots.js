// The screenshot scenes behind ?shot=start|play|overtake|end. Each one plays
// the real race forward from a fresh grid for a fixed number of steps, the
// player's car steered by the same autopilot the rivals use, so the frame is
// what a real race looks like and the same seed always gives the same frame.

import { STEP } from './config.js';
import { autopilotDrive } from './ai.js';
import { stepRace } from './race.js';

const PLAY_SECONDS = 18;
const OVERTAKE_SECONDS = 41;
const END_LIMIT_SECONDS = 300;

/**
 * Set `race` to the named scene and return the phase to draw. Start shows the
 * grid under the countdown lights; play is mid-race; overtake is a late
 * straight fight; end is the results table after the player finishes.
 */
export function stageShot(name, race) {
  race.reset();
  if (name !== 'play' && name !== 'overtake' && name !== 'end') {
    race.phase = 'countdown';
    race.countdownLeft = 1.4;
    return { phase: 'countdown' };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'overtake' ? OVERTAKE_SECONDS : PLAY_SECONDS;
  race.phase = 'race';
  race.countdownLeft = 0;
  const player = race.cars.find((c) => c.isPlayer);
  for (let i = 0; i < limit / STEP; i += 1) {
    stepRace(race, STEP, autopilotDrive(player, STEP), null);
    if (race.phase === 'results') break;
  }
  return { phase: race.phase };
}
