// The interface, kept off the road in the corners: lap and position top-left,
// the big speedometer top-right, the track minimap bottom-left, countdown
// lights dead centre, and the results table when the race is done.

import { KMH_PER_PXS, PALETTE, TOTAL_LAPS } from './config.js';
import { TRACK_POINTS, TRACK_LENGTH } from './track.js';
import { lapOf, positionOf } from './cars.js';

/** Race time as M:SS.t. */
export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function ordinal(n) {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

/** The whole track, shrunk into a corner box, with a dot per car. */
function drawMinimap(ctx, cars, x, y, w, h) {
  panel(ctx, x, y, w, h);
  const scale = Math.min((w - 16) / 2600, (h - 16) / 1500);
  const ox = x + 8 + ((w - 16) - 2600 * scale) / 2;
  const oy = y + 8 + ((h - 16) - 1500 * scale) / 2;
  ctx.strokeStyle = '#f5f2e8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i < TRACK_POINTS.length; i += 1) {
    const p = TRACK_POINTS[i];
    const px = ox + p.x * scale;
    const py = oy + p.y * scale;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  for (const car of cars) {
    const p = TRACK_POINTS[Math.floor(((car.s % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH / TRACK_LENGTH * TRACK_POINTS.length) % TRACK_POINTS.length];
    ctx.fillStyle = car.isPlayer ? '#ffffff' : car.color;
    ctx.beginPath();
    ctx.arc(ox + p.x * scale, oy + p.y * scale, car.isPlayer ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (car.isPlayer) {
      ctx.strokeStyle = '#e5322b';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('EMBER RIDGE', x + 8, y + 5);
}

/** Three red lights, then green: the start the driver waits for. */
function drawCountdown(ctx, w, h, phase, countdownLeft) {
  if (phase !== 'countdown') return;
  const lit = countdownLeft > 2 ? 1 : countdownLeft > 1 ? 2 : 3;
  const cx = w / 2;
  const cy = h / 2 - 90;
  ctx.fillStyle = 'rgba(12,16,24,0.85)';
  ctx.beginPath();
  ctx.roundRect(cx - 96, cy - 26, 192, 52, 10);
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < lit ? '#ff2e1f' : '#4a2020';
    ctx.beginPath();
    ctx.arc(cx - 56 + i * 56, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(12,16,24,0.85)';
  ctx.beginPath();
  ctx.roundRect(cx - 62, cy + 36, 124, 32, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GET READY', cx, cy + 52);
}

/** Title, pause and results screens, drawn over the world. */
function drawScreens(ctx, w, h, view) {
  const { phase, cars, raceTime, bestLap } = view;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (phase === 'title') {
    ctx.fillStyle = 'rgba(10,14,20,0.72)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.fillText('EMBER RIDGE', w / 2, h / 2 - 110);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('GRAND PRIX', w / 2, h / 2 - 66);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#d7dde6';
    ctx.fillText('3 laps  •  6 cars  •  brake early for the hairpin, carry speed through the S-curves', w / 2, h / 2 - 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('Press SPACE or click to start  •  Arrows / WASD to drive', w / 2, h / 2 + 22);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Up accelerate  •  Down brake  •  Left / Right steer  •  P pause', w / 2, h / 2 + 56);
    return;
  }
  if (phase === 'paused') {
    ctx.fillStyle = 'rgba(10,14,20,0.6)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('PAUSED', w / 2, h / 2 - 10);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('Press P or Space to keep racing', w / 2, h / 2 + 32);
    return;
  }
  if (phase === 'results') {
    ctx.fillStyle = 'rgba(10,14,20,0.78)';
    ctx.fillRect(0, 0, w, h);
    const player = cars.find((c) => c.isPlayer);
    const pos = positionOf(player, cars);
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(pos === 1 ? 'YOU WIN THE RIDGE!' : `FINISHED ${ordinal(pos).toUpperCase()}`, w / 2, 66);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText(`Your time ${formatTime(player.finishTime ?? raceTime)}   •   Best lap ${bestLap ? formatTime(bestLap) : '—'}`, w / 2, 108);
    const ordered = [...cars].sort((a, b) => (a.finishTime ?? 9999) - (b.finishTime ?? 9999));
    ctx.font = '18px system-ui, sans-serif';
    ordered.forEach((car, i) => {
      const y = 150 + i * 32;
      ctx.fillStyle = car.isPlayer ? '#ffd23d' : PALETTE.text;
      ctx.textAlign = 'left';
      ctx.fillText(`${ordinal(i + 1)}`, w / 2 - 220, y);
      ctx.fillText(car.name, w / 2 - 170, y);
      ctx.textAlign = 'right';
      ctx.fillText(car.finishTime ? formatTime(car.finishTime) : `LAP ${lapOf(car)}/3`, w / 2 + 220, y);
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Press SPACE to race again', w / 2, 150 + ordered.length * 32 + 18);
  }
}

export function createHud(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(view) {
    const { cars, phase, raceTime, countdownLeft } = view;
    const w = canvas.width;
    const h = canvas.height;
    const player = cars.find((c) => c.isPlayer);
    const pos = positionOf(player, cars);
    const kmh = Math.round(player.speed * KMH_PER_PXS);

    // Lap, position and time, top-left.
    panel(ctx, 14, 12, 218, 92);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(`LAP ${lapOf(player)}/${TOTAL_LAPS}`, 28, 20);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23d';
    ctx.fillText(`${ordinal(pos)} / 6`, 28, 56);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText(`TIME ${formatTime(raceTime)}`, 118, 60);

    // Speedometer, top-right.
    panel(ctx, w - 212, 12, 198, 92);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(String(kmh), w - 66, 18);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('km/h', w - 28, 62);
    ctx.textAlign = 'left';
    ctx.fillStyle = player.drifting ? '#ff8c1a' : PALETTE.muted;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(player.drifting ? 'DRIFT!' : player.offTrack ? 'OFF TRACK' : 'GRIP', w - 198, 62);

    // Finish line banner when the player crosses it on the last lap.
    if (phase === 'race' && player.lap === TOTAL_LAPS) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd23d';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText('FINAL LAP — bring it home!', w / 2, 24);
    }
    if (phase === 'race' && raceTime < 2.5 && player.s < 60) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('GO!', w / 2, h / 2 - 90);
    }

    drawMinimap(ctx, cars, 14, h - 128, 190, 114);
    drawCountdown(ctx, w, h, phase, countdownLeft);
    drawScreens(ctx, w, h, view);
  }
  return { draw };
}
