// Boot and the one loop: input is read every frame, the race advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// plus the HUD paint what is there. The game moves between five phases:
// title, countdown, race, paused and results.
//
// ?seed=N fixes the rivals' variation. ?shot=start|play|overtake|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createRace, stepRace } from './race.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createHud } from './hud.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
void createRandom(seed);

const canvas = document.getElementById('game');
const status = document.getElementById('status');

function fitCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const race = createRace();
const renderer = createRenderer(canvas);
const hud = createHud(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, race);
  race.phase = scene.phase;
  let painted = 0;
  function paint() {
    renderer.draw(race);
    hud.draw(race);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startRace() {
    race.reset();
    race.phase = 'countdown';
    race.countdownLeft = 3;
    accumulator = 0;
    audio.unlock();
    announce('Ember Ridge Grand Prix. Lights out in three seconds.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (race.phase === 'title' || race.phase === 'results') startRace();
      else if (race.phase === 'paused') {
        race.phase = 'race';
        announce('Racing.');
      }
    }
    if (actions & ACTION_PAUSE) {
      if (race.phase === 'race') {
        race.phase = 'paused';
        audio.stop();
        announce('Paused.');
      } else if (race.phase === 'paused') {
        race.phase = 'race';
        announce('Racing.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (race.phase === 'countdown' || race.phase === 'race') {
      while (accumulator >= STEP && (race.phase === 'countdown' || race.phase === 'race')) {
        stepRace(race, STEP, input.drive(), audio);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
      if (race.phase === 'title') audio.stop();
    }
    renderer.draw(race);
    hud.draw(race);
  }

  // Leaving the tab pauses a running race rather than letting rivals pull away unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && race.phase === 'race') {
      race.phase = 'paused';
      audio.stop();
      announce('Paused.');
    }
  });

  announce('Ember Ridge Grand Prix. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
