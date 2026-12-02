// The Ember Ridge circuit: one closed loop with a long start straight, a tight
// hairpin, an S-curve and a climbing ridge sweep. The centreline is a closed
// Catmull-Rom spline through the control points below, sampled into a dense
// polyline; every car races by distance along that line, so laps, positions
// and off-track checks all read from the same numbers.

import { WORLD } from './config.js';

/** Control points of the ridge loop, in world pixels. The first point is the start line. */
export const CONTROL_POINTS = [
  [400, 1250],
  [1100, 1250],
  [1900, 1250],
  [2380, 1180],
  [2520, 880],
  [2380, 640],
  [2050, 600],
  [1780, 760],
  [1560, 520],
  [1180, 560],
  [940, 380],
  [620, 460],
  [420, 760],
  [330, 1010],
];

const SAMPLES_PER_SPAN = 42;

/** One sampled point on the centreline, with its tangent and distance from the start. */
function sampleSpline(points) {
  const out = [];
  const n = points.length;
  for (let i = 0; i < n; i += 1) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    for (let j = 0; j < SAMPLES_PER_SPAN; j += 1) {
      const t = j / SAMPLES_PER_SPAN;
      const t2 = t * t;
      const t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push({ x, y, angle: 0, dist: 0 });
    }
  }
  // Tangents from neighbours, then arc-length along the loop.
  for (let i = 0; i < out.length; i += 1) {
    const a = out[(i - 1 + out.length) % out.length];
    const b = out[(i + 1) % out.length];
    out[i].angle = Math.atan2(b.y - a.y, b.x - a.x);
  }
  let total = 0;
  for (let i = 0; i < out.length; i += 1) {
    const a = out[i];
    const b = out[(i + 1) % out.length];
    a.dist = total;
    total += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return { points: out, length: total };
}

const SPLINE = sampleSpline(CONTROL_POINTS);
export const TRACK_LENGTH = SPLINE.length;
export const TRACK_POINTS = SPLINE.points;

/** Centreline point at distance `s` along the loop (wraps). */
export function pointAt(s) {
  const len = TRACK_LENGTH;
  let d = ((s % len) + len) % len;
  const pts = TRACK_POINTS;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (pts[mid].dist <= d) lo = mid;
    else hi = mid - 1;
  }
  const a = pts[lo];
  const b = pts[(lo + 1) % pts.length];
  const span = (b.dist - a.dist + len) % len || 1;
  const f = Math.min(1, Math.max(0, (d - a.dist) / span));
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    angle: a.angle + (b.angle - a.angle) * f,
  };
}

/** Signed curvature ahead: how sharply the road bends `ahead` pixels past distance `s`. */
export function curvatureAt(s, ahead) {
  const a = pointAt(s + ahead * 0.4).angle;
  const b = pointAt(s + ahead).angle;
  let turn = b - a;
  while (turn > Math.PI) turn -= 2 * Math.PI;
  while (turn < -Math.PI) turn += 2 * Math.PI;
  return turn;
}

/** The nearest centreline sample to (x, y): distance along the loop and sideways offset. */
export function nearestOnTrack(x, y) {
  const pts = TRACK_POINTS;
  let best = 0;
  let bestD2 = Infinity;
  for (let i = 0; i < pts.length; i += 1) {
    const dx = pts[i].x - x;
    const dy = pts[i].y - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) {
      bestD2 = d2;
      best = i;
    }
  }
  const p = pts[best];
  const nx = -Math.sin(p.angle);
  const ny = Math.cos(p.angle);
  const lateral = (x - p.x) * nx + (y - p.y) * ny;
  return { s: p.dist, lateral, dist: Math.sqrt(bestD2) };
}

/**
 * Braking zones: stretches where the road ahead bends hard, so a driver who
 * brakes before them carries more speed through. Each zone is a distance
 * along the loop plus how sharp the corner after it is.
 */
export function findBrakingZones() {
  const zones = [];
  let inZone = false;
  let zoneStart = 0;
  let zoneSharp = 0;
  for (let d = 0; d < TRACK_LENGTH; d += 12) {
    const bend = Math.abs(curvatureAt(d, 170));
    if (bend > 0.55 && !inZone) {
      inZone = true;
      zoneStart = d - 260;
      zoneSharp = bend;
    } else if (bend > 0.55) {
      zoneSharp = Math.max(zoneSharp, bend);
    } else if (inZone) {
      inZone = false;
      zones.push({ s: Math.max(0, zoneStart), sharp: zoneSharp });
    }
  }
  if (inZone) zones.push({ s: Math.max(0, zoneStart), sharp: zoneSharp });
  return zones;
}

export const BRAKING_ZONES = findBrakingZones();

/** World bounds, for clamping the camera. */
export function worldBounds() {
  return { width: WORLD.width, height: WORLD.height };
}
