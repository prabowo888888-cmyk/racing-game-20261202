// Everything the eye sees of the race: grass and sand, the asphalt ribbon with
// its kerbs and braking chevrons, the checkered start line under its gantry,
// six distinct cars, and the marks they leave. The camera follows the player.

import { PALETTE, ROAD_HALF, WORLD } from './config.js';
import { BRAKING_ZONES, TRACK_POINTS, pointAt } from './track.js';
import { carPose } from './cars.js';

/** Sand runoff patches beside the corners, fixed at build time so they never move. */
const SAND_PATCHES = [];
for (let i = 0; i < BRAKING_ZONES.length; i += 1) {
  const z = BRAKING_ZONES[i];
  const p = pointAt(z.s + 120);
  const side = i % 2 === 0 ? 1 : -1;
  SAND_PATCHES.push({ x: p.x - Math.sin(p.angle) * 95 * side, y: p.y + Math.cos(p.angle) * 95 * side, r: 70 + (i * 37) % 50 });
}

/** Offset polyline points, `d` pixels to the side of the centreline. */
function offsetPoints(d) {
  return TRACK_POINTS.map((p) => ({
    x: p.x - Math.sin(p.angle) * d,
    y: p.y + Math.cos(p.angle) * d,
  }));
}

function strokePath(ctx, points, close) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  if (close) ctx.closePath();
  ctx.stroke();
}

/** The checkered start/finish band across the road at distance zero. */
function drawStartLine(ctx) {
  const p = pointAt(0);
  const cols = 8;
  const rows = 2;
  const w = (ROAD_HALF * 2) / cols;
  const h = 14;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#111111' : '#f5f2e8';
      ctx.fillRect(-ROAD_HALF + c * w, -h + r * h, w, h);
    }
  }
  ctx.restore();
}

/** The gantry over the start line: two posts and a banner naming the race. */
function drawGantry(ctx) {
  const p = pointAt(0);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.fillStyle = PALETTE.gantry;
  ctx.fillRect(-ROAD_HALF - 12, -16, 10, 32);
  ctx.fillRect(ROAD_HALF + 2, -16, 10, 32);
  ctx.fillStyle = '#e5322b';
  ctx.fillRect(-ROAD_HALF - 12, -26, ROAD_HALF * 2 + 24, 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EMBER RIDGE', 0, -19);
  ctx.restore();
}

/** Yellow chevrons on the road before each sharp corner: brake here, carry speed. */
function drawBrakingChevrons(ctx) {
  ctx.fillStyle = PALETTE.chevron;
  for (const zone of BRAKING_ZONES) {
    for (let k = 0; k < 3; k += 1) {
      const p = pointAt(zone.s + k * 46);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = 0.9 - k * 0.22;
      ctx.beginPath();
      ctx.moveTo(-8, -16);
      ctx.lineTo(10, 0);
      ctx.lineTo(-8, 16);
      ctx.lineTo(-2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

/** One car, drawn from above: silhouette, cockpit, wheels, wing and number. */
function drawCar(ctx, car, pose) {
  ctx.save();
  ctx.translate(pose.x, pose.y);
  ctx.rotate(pose.angle);
  ctx.fillStyle = '#14161a';
  if (car.shape === 'openwheel') {
    ctx.fillRect(-24, -15, 10, 6);
    ctx.fillRect(-24, 9, 10, 6);
    ctx.fillRect(10, -15, 10, 6);
    ctx.fillRect(10, 9, 10, 6);
  } else {
    ctx.fillRect(-18, -14, 12, 6);
    ctx.fillRect(-18, 8, 12, 6);
    ctx.fillRect(8, -14, 12, 6);
    ctx.fillRect(8, 8, 12, 6);
  }
  ctx.fillStyle = car.color;
  ctx.strokeStyle = car.dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (car.shape === 'openwheel') {
    ctx.moveTo(26, 0);
    ctx.lineTo(16, -6);
    ctx.lineTo(-12, -8);
    ctx.lineTo(-22, -5);
    ctx.lineTo(-22, 5);
    ctx.lineTo(-12, 8);
    ctx.lineTo(16, 6);
  } else if (car.shape === 'coupe') {
    ctx.moveTo(24, -4);
    ctx.quadraticCurveTo(26, 0, 24, 4);
    ctx.lineTo(14, 10);
    ctx.lineTo(-18, 10);
    ctx.lineTo(-24, 5);
    ctx.lineTo(-24, -5);
    ctx.lineTo(-18, -10);
    ctx.lineTo(14, -10);
  } else if (car.shape === 'hatch') {
    ctx.moveTo(20, -6);
    ctx.lineTo(20, 6);
    ctx.lineTo(10, 10);
    ctx.lineTo(-20, 10);
    ctx.lineTo(-20, -10);
    ctx.lineTo(10, -10);
  } else if (car.shape === 'pickup') {
    ctx.moveTo(24, -5);
    ctx.lineTo(24, 5);
    ctx.lineTo(6, 9);
    ctx.lineTo(-24, 9);
    ctx.lineTo(-24, -9);
    ctx.lineTo(6, -9);
  } else if (car.shape === 'van') {
    ctx.moveTo(24, -8);
    ctx.lineTo(24, 8);
    ctx.lineTo(-24, 10);
    ctx.lineTo(-24, -10);
  } else {
    ctx.moveTo(24, 0);
    ctx.lineTo(14, -8);
    ctx.lineTo(-20, -8);
    ctx.lineTo(-20, 8);
    ctx.lineTo(14, 8);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Cockpit and wing, so the nose reads at a glance.
  ctx.fillStyle = '#10131a';
  if (car.shape === 'openwheel') {
    ctx.beginPath();
    ctx.ellipse(2, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = car.dark;
    ctx.fillRect(-26, -11, 4, 22);
  } else {
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = car.dark;
    ctx.fillRect(-25, -11, 4, 22);
  }
  if (car.isPlayer) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('1', -2, 0);
  }
  ctx.restore();
}

/** The camera window over the world, centred on the player and clamped inside it. */
export function cameraFor(player, viewW, viewH) {
  const pose = carPose(player);
  const x = Math.max(viewW / 2, Math.min(WORLD.width - viewW / 2, pose.x));
  const y = Math.max(viewH / 2, Math.min(WORLD.height - viewH / 2, pose.y));
  return { x, y, px: pose.x, py: pose.y };
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const kerbOuter = offsetPoints(ROAD_HALF + 2);
  const kerbInner = offsetPoints(-ROAD_HALF - 2);

  function draw(view) {
    const { cars, particles, frame } = view;
    const w = canvas.width;
    const h = canvas.height;
    const player = cars.find((c) => c.isPlayer);
    const cam = cameraFor(player, w, h);
    const left = cam.x - w / 2;
    const top = cam.y - h / 2;

    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(-left, -top);

    // Mown grass stripes across the whole infield, for texture at speed.
    ctx.fillStyle = PALETTE.grassDark;
    for (let y = 0; y < WORLD.height; y += 120) ctx.fillRect(0, y, WORLD.width, 60);

    // Sand runoff beside the corners.
    ctx.fillStyle = PALETTE.sand;
    for (const patch of SAND_PATCHES) {
      ctx.beginPath();
      ctx.ellipse(patch.x, patch.y, patch.r, patch.r * 0.55, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Asphalt ribbon.
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = PALETTE.asphalt;
    ctx.lineWidth = ROAD_HALF * 2;
    strokePath(ctx, TRACK_POINTS, true);
    ctx.strokeStyle = PALETTE.asphaltEdge;
    ctx.lineWidth = 3;
    strokePath(ctx, TRACK_POINTS, true);

    // Red and white kerbs on both edges.
    ctx.lineWidth = 7;
    for (const [points, dash, color] of [
      [kerbOuter, 0, PALETTE.kerbRed],
      [kerbOuter, 18, PALETTE.kerbWhite],
      [kerbInner, 0, PALETTE.kerbRed],
      [kerbInner, 18, PALETTE.kerbWhite],
    ]) {
      ctx.strokeStyle = color;
      ctx.setLineDash([18, 18]);
      ctx.lineDashOffset = dash;
      strokePath(ctx, points, true);
    }
    ctx.setLineDash([]);
    // Dashed centre line.
    ctx.strokeStyle = 'rgba(245,242,232,0.5)';
    ctx.lineWidth = 3;
    ctx.setLineDash([26, 34]);
    strokePath(ctx, TRACK_POINTS, true);
    ctx.setLineDash([]);

    drawBrakingChevrons(ctx);
    drawStartLine(ctx);
    drawGantry(ctx);

    // Skid marks the cars left behind.
    ctx.strokeStyle = 'rgba(15,15,18,0.55)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const mark of particles.skids) {
      ctx.beginPath();
      ctx.moveTo(mark.x, mark.y);
      ctx.lineTo(mark.x + Math.cos(mark.angle) * 9, mark.y + Math.sin(mark.angle) * 9);
      ctx.stroke();
    }

    // Cars, furthest first so nearer ones overlap.
    const ordered = [...cars].sort((a, b) => carPose(a).y - carPose(b).y);
    for (const car of ordered) drawCar(ctx, car, carPose(car));

    // Smoke puffs and wall sparks.
    for (const puff of particles.smoke) {
      ctx.fillStyle = `rgba(230,230,230,${0.45 * puff.life})`;
      ctx.beginPath();
      ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const spark of particles.sparks) {
      ctx.fillStyle = `rgba(255,210,61,${spark.life})`;
      ctx.fillRect(spark.x - 2, spark.y - 2, 4, 4);
    }
    ctx.restore();

    // Speed lines streaking past in screen space.
    if (player.speed > 300) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      const count = Math.min(12, Math.floor((player.speed - 300) / 24));
      for (let i = 0; i < count; i += 1) {
        const seed = (frame * 7 + i * 137) % 997;
        const y = (seed * 53) % h;
        const x = ((seed * 91 + frame * 31) % (w + 200)) - 100;
        const len = 26 + ((seed * 13) % 40);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y);
        ctx.stroke();
      }
    }
    return cam;
  }

  return { draw };
}
