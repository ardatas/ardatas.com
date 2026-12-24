import { batch, box, group } from "./kit.js";
import { lane, padCenter } from "./navigation.js";
import { makePlane } from "./plane.js";

const navy = "#203d62";
const gold = "#ffb433";
const cream = "#fff4ba";

function boardwalk(root, length) {
  const wood = ["#d88b48", "#e7a65b", "#d89350", "#efb568", "#de9752"];
  const count = Math.round(length / 0.24);
  const step = length / count;
  const edge = length / 2 - 0.15;
  box(root, "#7b4330", 0, -0.15, 0, length, 0.09, 1.65);
  for (let i = 0; i < count; i++) {
    const x = step * (i + 0.5) - length / 2;
    box(root, wood[i % wood.length], x, -0.063, 0, step - 0.014, 0.126, 1.72);
    for (const z of [-0.62, 0.62]) box(root, "#855035", x, 0.005, z, 0.047, 0.01, 0.047);
  }

  // Keep the near curb below Luna's paws in the usual camera projection.
  for (const z of [-0.8, 0.8]) {
    box(root, navy, 0, -0.228, z, length, 0.196, 0.16);
    box(root, "#44698e", 0, -0.32, z, length, 0.065, 0.18);
    box(root, "#94512f", 0, 0.04, z, length, 0.08, 0.12);
    for (const x of [-edge, 0, edge]) {
      box(root, navy, x, -0.152, z, 0.16, 0.52, 0.218);
      box(root, gold, x, 0.127, z, 0.18, 0.055, 0.21);
    }
  }

  // Two loops of rope between the lamps and the centre bollard.
  box(root, navy, 0, 0.355, -0.8, 0.115, 0.48, 0.115);
  box(root, gold, 0, 0.62, -0.8, 0.16, 0.07, 0.16);
  for (const side of [-1, 1]) {
    const x = side * edge;
    box(root, navy, x, 0.456, -0.8, 0.12, 0.62, 0.12);
    box(root, gold, x, 0.775, -0.8, 0.22, 0.07, 0.22);
    box(root, cream, x, 0.93, -0.8, 0.18, 0.24, 0.18);
    box(root, navy, x, 1.09, -0.8, 0.26, 0.08, 0.26);
    box(root, "#39628c", x, 1.16, -0.8, 0.14, 0.06, 0.14);
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      const y = 0.53 + 0.15 * t - 0.72 * t * (1 - t);
      const dy = (1.44 * t - 0.57) / 6;
      const rope = box(root, "#ffda88", x * t, y, -0.8, Math.hypot(edge / 6, dy) + 0.01, 0.057, 0.057);
      rope.rotation.z = side * Math.atan2(dy, edge / 6);
    }
  }
}

function airRoute(root, length) {
  const span = length / 2 + 0.12;
  const plane = makePlane(root);
  plane.position.y = 1.51;
  plane.scale.setScalar(0.32);
  plane.rotation.z = 0.16;
  for (const side of [-1, 1]) {
    const x = side * span;
    // Short, striped runway thresholds sit just inside the island rims.
    box(root, navy, x, 0.019, 0, 0.41, 0.038, 1.43);
    for (let i = -3; i <= 3; i++) {
      box(root, "#fffcf2", x, 0.045, i * 0.16, 0.26, 0.014, 0.082);
    }
    for (const z of [-0.68, 0.68]) {
      box(root, gold, x, 0.083, z, 0.19, 0.096, 0.18);
      box(root, cream, x, 0.17, z, 0.13, 0.08, 0.13);
    }

    // Quadratic route, with every dash pitched along its tangent.
    const count = Math.round((span - 0.68) / 0.25);
    const step = (span - 0.68) / count;
    for (let i = 0; i < count; i++) {
      const u = 1 - ((i + 0.5) * step) / span;
      const slope = (-2.72 * u) / span;
      const width = 0.61 * step * Math.hypot(1, slope);
      const dash = box(root, "#2162c1", x * u, 1.46 - 1.36 * u * u, 0, width, 0.104, 0.104);
      dash.rotation.z = side * Math.atan(slope);
    }
  }
}

export function jumpPad(root, direction) {
  const pad = group(root, direction * padCenter, 0, lane);
  pad.rotation.y = direction === 1 ? 0 : Math.PI;
  box(pad, navy, 0, -0.024, 0, 1.02, 0.13, 1.64);
  for (const z of [-0.74, 0.74]) {
    box(pad, gold, 0, 0.061, z, 0.98, 0.05, 0.085);
    box(pad, cream, 0.44, 0.1, z, 0.14, 0.13, 0.14);
  }
  for (const x of [-0.17, 0.2]) {
    for (const wing of [-1, 1])
      box(pad, "#75fade", x, 0.052, wing * 0.271, 0.14, 0.02, 0.62).rotation.y = -wing * 0.46;
  }
  return batch(pad);
}

function jumpArc(root, length) {
  // A dotted arc between the takeoff arrows, just behind the jump.
  for (let i = -4; i <= 4; i++) {
    const u = i / 5;
    const star = group(root, u * length * 0.47, 1.35 - 1.05 * u * u, -0.52);
    star.rotation.z = Math.PI / 4;
    box(star, "#df7725", 0, 0, 0, 0.16, 0.16, 0.1);
    box(star, "#ffda50", 0, 0.02, 0.065, 0.13, 0.13, 0.05);
  }
}

export function crossing(parent, x, gap, flight, leap) {
  const root = group(parent, x + gap / 2, 0, 1.65);
  const length = gap - 10;
  if (flight) airRoute(root, length);
  else if (leap) jumpArc(root, length);
  else boardwalk(root, length);
  return batch(root);
}
