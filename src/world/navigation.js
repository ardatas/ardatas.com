export const gap = 13.6;
export const padCenter = 4.72;
const trail = 7;
export const leapPeak = 1.94;
export const lunaPeak = 1.42;

export function isLeap(from, to) {
  return Math.min(from, to) === trail - 1 && Math.max(from, to) === trail;
}

// Anchor takeoff and landing to the two pads. The arc stays continuous
// across the halfway stop change, regardless of frame rate or travel speed.
export function leapPhase(x, direction) {
  const across = 0.5 + (direction * (x - (trail - 0.5) * gap)) / (gap - 2 * padCenter);
  return Math.max(0, Math.min(1, 0.1 + 0.76 * across));
}

export function jumpHeight(phase, peak) {
  // Reserve the first and last part of the pose for bending the knees.
  const air = (phase - 0.1) / 0.76;
  return Math.max(0, 4 * peak * air * (1 - air));
}

// Only Istanbul and Munich have air gates. Munich and the TUM lab
// share the first walkable bridge, followed by the other stops.
export function isFlight(from, to) {
  return (from === 0 && to === 1) || (from === 1 && to === 0);
}

// Footprints in stop order, each [left, back, right, front] in local x,z.
// Group fixed scenery together, leaving the aisles and the rugs walkable.
const plots = [
  // Galata, school, tram and the quay
  [
    [-5, -3.8, 5, -0.52],
    [-5, -0.52, -3.1, 0.58],
    [-2.17, -0.52, -1.83, 0.65],
    [-1.7, -0.52, 0.64, 0.51],
    [0.34, -0.52, 2.57, 0.25],
    [2.57, -0.52, 4.52, 0.7],
    [-5, 2.52, 5, 3.8],
  ],
  // Munich square, lamps, flower beds and bench
  [
    [-5, -3.8, 5, -0.5],
    [-5, -0.5, -4.2, 0.15],
    [-4.16, 0.33, -3.81, 0.68],
    [-3.6, -0.5, -2.6, 0],
    [-1.91, -0.5, -0.52, 0.6],
    [-0.5, -0.5, 2.55, 0],
    [2.59, 0.35, 2.94, 0.69],
    [3.1, -0.5, 4.82, 0.45],
    [-5, 2.66, -3.15, 3.8],
    [-1.34, 2.66, 1.65, 3.8],
    [1.73, 2.86, 3.71, 3.34],
    [3.84, 2.66, 5, 3.8],
  ],
  // Lab console, rack, striped robot cell and flight case
  [
    [-5, -3.8, 5, -3.16],
    [-5, -3.8, -4.37, 0.6],
    [-4.74, -2, -1.45, -0.54],
    [-1.28, -3.16, 0, -1.8],
    [0.14, -3, 4.92, 0.65],
    [-4.68, 2.7, -3.19, 3.6],
  ],
  // Office lounge, plant, workstation, chair and window box
  [
    [-5, -3.8, 5, -2.88],
    [-5, -3.8, -4.52, 0.56],
    [-4.75, -2.7, -1.72, -1.22],
    [-1.91, -3, -0.19, -2.2],
    [-4.75, -1.05, -2.8, 0.85],
    [-1.1, -1.36, 0.13, -0.12],
    [0.63, -2.17, 4.57, -0.47],
    [3.06, -0.48, 4.27, 0.69],
    [2.72, 2.79, 4.68, 3.55],
  ],
  // Raised conference stage, step and cases
  [
    [-5, -3.8, 5, 0.5],
    [-1.24, 0.44, 1.48, 0.78],
    [-4.39, 2.74, -2.83, 3.6],
    [2.83, 2.74, 4.39, 3.6],
  ],
  // Clothes rail, plant and desk
  [
    [-5, -3.8, 5, -3.07],
    [-5, -3.8, -4.78, 0.55],
    [-4.8, -2.27, -1.36, -1.17],
    [-4.8, -0.54, -3.67, 0.52],
    [-0.5, -2.39, 4.5, 0.21],
  ],
  // Studio lights, backdrop, director's chair, cases and slate
  [
    [-5, -3.8, 5, -2.79],
    [-5, -3.8, -4.48, 0.62],
    [-4.29, -2.69, -3.13, -1.53],
    [-4.02, -0.73, -2.28, 0.64],
    [-1.03, -2.73, -0.19, -1.91],
    [0.59, -2.44, 2.06, -1.12],
    [0.91, -0.86, 3.39, 0.59],
    [3.17, -2.65, 3.92, -2],
    [3.71, -1.51, 4.9, -0.38],
    [-4.39, 2.76, -3.16, 3.64],
    [3.87, 2.75, 4.5, 3.4],
  ],
  // Fir trees, stream, mailbox, waymark, cairn and stepped cliff
  [
    [-5, -3.8, 5, -0.4],
    [-5, -0.45, -2.26, 0.13],
    [-1.9, -0.45, -0.12, 0.08],
    [0.8, -0.45, 1.76, 0.51],
    [2.94, -0.02, 4.6, 0.44],
    [-2.68, 2.92, -1.9, 3.5],
    [4.23, -0.45, 5, 0.8],
    [4.5, 0.8, 5, 2.5],
    [4, 2.5, 5, 2.9],
    [3.5, 2.9, 5, 3.35],
    [3, 3.35, 5, 3.8],
  ],
];

const solids = plots.flatMap((plot, i) =>
  plot.map(([left, back, right, front]) => [i * gap + left, back, i * gap + right, front]),
);
export const lane = 1.65;
const epsilon = 1e-8;
const rim = 5;
const rail = 0.7;
const playerRadius = 0.4;
export const clearEdge = rim - playerRadius;
for (let i = 0; i < plots.length - 1; i++) {
  const left = i * gap + rim;
  const right = (i + 1) * gap - rim;
  if (isFlight(i, i + 1)) solids.push([left, -3.8, right, 3.8]);
  else solids.push([left, -3.8, right, lane - rail], [left, lane + rail, right, 3.8]);
}

// Only an outward step onto the first plank or the center of the launch
// pad commits to travel. Walking along the rim leaves the player in control.
export function bridgeEntrance(index, x, z, dx) {
  const local = x - index * gap;
  const side = Math.sign(local);
  const to = index + side;
  if (side * dx <= 0 || Math.abs(z - lane) > rail - playerRadius + epsilon) return;
  if (!plots[to] || isFlight(index, to)) return;
  const entrance = isLeap(index, to) ? padCenter : rim;
  if (Math.abs(local) >= entrance - epsilon) return to;
}

// Sweep one axis at a time against the expanded footprints. Stopping only
// the blocked component lets a diagonal input slide along a wall or rail.
function slide(axis, from, across, delta, radius) {
  if (!delta) return from;
  const other = 1 - axis;
  let end = from + delta;
  for (const rect of solids) {
    if (across <= rect[other] - radius + epsilon || across >= rect[other + 2] + radius - epsilon) continue;
    const near = rect[axis] - radius;
    const far = rect[axis + 2] + radius;
    if (from <= near + epsilon) end = Math.min(end, near);
    if (from >= far - epsilon) end = Math.max(end, far);
  }
  return end;
}

export function move(x, z, dx, dz, radius = playerRadius) {
  // Subdivide long diagonals so they follow the same corners as short frames.
  const steps = Math.max(1, Math.ceil(Math.min(Math.abs(dx), Math.abs(dz)) / 0.12));
  const direction = Math.sign(dx);
  const edge = rim - radius;
  for (let i = 0; i < steps; i++) {
    x = Math.max(-edge, Math.min((plots.length - 1) * gap + edge, slide(0, x, z, dx / steps, radius)));
    z = Math.max(-3.8 + radius, Math.min(3.8 - radius, slide(1, z, x, dz / steps, radius)));
    const from = Math.round(x / gap);
    const to = from + direction;
    if (isFlight(from, to) && direction * (x - from * gap) >= edge - epsilon && Math.abs(z - lane) <= 0.5) {
      return { x, z, flight: to };
    }
  }
  return { x, z };
}

// Probe far enough ahead of the rider to stop the front wheel at walls.
// The air gate still needs the rider's center to reach the boarding line.
export function cycle(x, z, dx, dz) {
  if (!dx && !dz) return { x, z };
  const extra = (0.9 - playerRadius) / Math.hypot(dx, dz);
  const front = move(x, z, dx * (1 + extra), dz * (1 + extra));
  if (front.flight !== undefined) return move(x, z, dx, dz);
  function clear(delta, room) {
    const available = Math.max(0, Math.abs(room) - Math.abs(delta) * extra);
    return Math.sign(delta) * Math.min(Math.abs(delta), available);
  }
  return move(x, z, clear(dx, front.x - x), clear(dz, front.z - z));
}
