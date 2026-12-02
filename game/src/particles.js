// Skid marks, tyre smoke, wall sparks and speed lines: the marks a race
// leaves on the road. All of them are spawned by the physics step, so a
// screenshot scene staged from a seed shows the same marks every time.

import { carPose } from './cars.js';

/** Create the empty particle stores for one race. */
export function createParticles() {
  return { skids: [], smoke: [], sparks: [], lines: [] };
}

/** Rear-wheel world spots, where a skid mark and smoke start. */
function rearWheels(car) {
  const pose = carPose(car);
  const bx = Math.cos(pose.angle);
  const by = Math.sin(pose.angle);
  const nx = -Math.sin(pose.angle);
  const ny = Math.cos(pose.angle);
  return [
    { x: pose.x - bx * 18 + nx * 9, y: pose.y - by * 18 + ny * 9 },
    { x: pose.x - bx * 18 - nx * 9, y: pose.y - by * 18 - ny * 9 },
  ];
}

/** Turn one physics event into marks on the road or puffs in the air. */
export function addEventParticles(store, event) {
  const car = event.car;
  if (event.kind === 'skid') {
    const pose = carPose(car);
    for (const w of rearWheels(car)) {
      store.skids.push({ x: w.x, y: w.y, angle: pose.angle, life: 1 });
      if (store.skids.length > 900) store.skids.shift();
    }
  } else if (event.kind === 'smoke') {
    const wheels = rearWheels(car);
    const w = wheels[car.smoke % 2];
    store.smoke.push({ x: w.x, y: w.y, r: 5, life: 1 });
    if (store.smoke.length > 120) store.smoke.shift();
  } else if (event.kind === 'spark') {
    const pose = carPose(car);
    store.sparks.push({ x: pose.x, y: pose.y, life: 1 });
    if (store.sparks.length > 60) store.sparks.shift();
  }
}

/** Fade smoke and sparks; skid marks stay until the cap trims them. */
export function ageParticles(store, dt) {
  for (const p of store.smoke) {
    p.life -= dt * 1.4;
    p.r += dt * 22;
  }
  store.smoke = store.smoke.filter((p) => p.life > 0);
  for (const p of store.sparks) p.life -= dt * 3;
  store.sparks = store.sparks.filter((p) => p.life > 0);
}

/** Speed lines streaking past the player at high speed, in screen space. */
export function speedLines(speed, width, height, frame) {
  const lines = [];
  if (speed < 300) return lines;
  const count = Math.min(14, Math.floor((speed - 300) / 22));
  for (let i = 0; i < count; i += 1) {
    const seed = (frame * 7 + i * 137) % 997;
    const y = ((seed * 53) % height);
    const x = ((seed * 91 + frame * 31) % (width + 200)) - 100;
    const len = 26 + ((seed * 13) % 40);
    lines.push({ x, y, len });
  }
  return lines;
}
