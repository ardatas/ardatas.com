import { batch, box, group } from "./kit.js";

const white = "#fffdf4";
const frost = "#dce9f3";
const alloy = "#8eaac2";
const cobalt = "#1557c8";
const navy = "#173986";
const gold = "#ffb326";
const glass = "#123354";
const sky = "#75c7ee";

// Octagonal cross sections keep the same stepped profile at every scale.
function section(g, color, x, y, length, radius, depth) {
  box(g, color, x, y, 0, length, radius * 2, depth * 0.62);
  for (const side of [-1, 1]) {
    box(g, color, x, y, side * depth * 0.405, length, radius * 1.24, depth * 0.19);
  }
}

function cabin(g) {
  section(g, white, 0.055, 0, 2.71, 0.38, 0.8);
  section(g, frost, -1.44, 0.035, 0.28, 0.305, 0.675);
  section(g, frost, -1.71, 0.09, 0.26, 0.205, 0.5);
  section(g, cobalt, -1.92, 0.12, 0.16, 0.125, 0.285);
  section(g, white, 1.525, -0.035, 0.23, 0.335, 0.736);
  section(g, white, 1.735, -0.075, 0.19, 0.245, 0.601);
  section(g, white, 1.89, -0.08, 0.12, 0.157, 0.408);
  section(g, frost, 1.975, -0.075, 0.05, 0.083, 0.256);

  for (const side of [-1, 1]) {
    box(g, cobalt, 0.055, -0.106, side * 0.402, 2.71, 0.097, 0.018);
    box(g, gold, 0.055, -0.031, side * 0.403, 2.71, 0.035, 0.016);
    box(g, cobalt, -1.44, -0.042, side * 0.34, 0.28, 0.1, 0.017);
    box(g, cobalt, -1.71, 0.046, side * 0.25, 0.26, 0.094, 0.017);
    box(g, cobalt, 1.525, -0.106, side * 0.368, 0.23, 0.097, 0.018);
    for (let i = -5; i <= 5; i++) {
      const x = 0.055 + i * 0.19;
      box(g, glass, x, 0.119, side * 0.402, 0.109, 0.135, 0.025);
      box(g, sky, x, 0.161, side * 0.416, 0.079, 0.026, 0.009);
    }
    for (const x of [-1.12, 1.23]) {
      box(g, alloy, x, 0.012, side * 0.418, 0.182, 0.393, 0.018);
      box(g, white, x, 0.012, side * 0.429, 0.144, 0.35, 0.01);
      box(g, glass, x, 0.105, side * 0.438, 0.083, 0.093, 0.01);
    }
    // Wraparound cockpit glazing with a pale centre pillar.
    box(g, glass, 1.533, 0.111, side * 0.366, 0.199, 0.132, 0.028);
    box(g, glass, 1.734, 0.115, side * 0.16, 0.192, 0.127, 0.285);
    box(g, sky, 1.777, 0.184, side * 0.13, 0.062, 0.014, 0.148);
  }
  box(g, "#fa4932", -0.32, 0.407, 0, 0.082, 0.054, 0.073);
  box(g, frost, 0.77, 0.401, 0, 0.23, 0.042, 0.17);
}

function turbine(g, side) {
  const engine = group(g, 0.41, -0.404, side * 0.96);
  box(engine, alloy, -0.13, 0.247, 0, 0.396, 0.2, 0.105);
  section(engine, alloy, -0.339, 0, 0.18, 0.145, 0.29);
  section(engine, navy, -0.239, 0, 0.134, 0.188, 0.376);
  section(engine, cobalt, 0.025, 0, 0.416, 0.22, 0.44);
  section(engine, gold, 0.26, 0, 0.054, 0.22, 0.44);
  section(engine, frost, 0.326, 0, 0.078, 0.22, 0.44);
  section(engine, "#12243d", 0.37, 0, 0.017, 0.17, 0.34);
  section(engine, alloy, 0.393, 0, 0.052, 0.063, 0.126);
}

function wing(g, side) {
  // Swept planform, shallow dihedral and upright winglets.
  for (let i = 0; i < 9; i++) {
    const z = side * (0.454 + i * 0.183);
    const y = -0.14 + i * 0.024;
    const x = -0.043 - i * 0.094;
    const chord = 1.13 - i * 0.095;
    box(g, frost, x, y, z, chord, 0.106, 0.183);
    box(g, alloy, x + chord / 2 - 0.026, y + 0.015, z, 0.054, 0.086, 0.183);
    box(g, i > 5 ? cobalt : white, x - 0.012, y + 0.06, z, chord - 0.143, 0.014, 0.183);
  }
  box(g, cobalt, -0.834, 0.155, side * 2.004, 0.326, 0.173, 0.068);
  box(g, cobalt, -0.886, 0.287, side * 2.004, 0.221, 0.092, 0.068);
  box(g, gold, -0.922, 0.366, side * 2.004, 0.149, 0.066, 0.068);
  box(g, side === 1 ? "#149752" : "#fc3b27", -0.656, 0.124, side * 2.004, 0.07, 0.07, 0.071);

  for (let i = 0; i < 4; i++) {
    box(
      g,
      i === 3 ? cobalt : white,
      -1.555 - i * 0.089,
      0.124,
      side * (0.31 + i * 0.183),
      0.57 - i * 0.093,
      0.093,
      0.183,
    );
  }
}

function fin(g) {
  for (let i = 0; i < 7; i++) {
    const width = 0.866 - i * 0.097;
    box(g, i === 6 ? gold : cobalt, -1.936 + width / 2, 0.3 + i * 0.125, 0, width, 0.125, 0.147);
  }
  // A tiny four-point navigation star on either side of the fin.
  box(g, gold, -1.668, 0.647, 0, 0.103, 0.368, 0.157);
  box(g, gold, -1.668, 0.647, 0, 0.315, 0.109, 0.159);
  box(g, white, -1.668, 0.647, 0, 0.094, 0.093, 0.165);
}

export function makePlane(parent) {
  const jet = group(parent);
  cabin(jet);
  fin(jet);
  for (const side of [-1, 1]) {
    wing(jet, side);
    turbine(jet, side);
  }
  return batch(jet);
}

// Two tapered streams behind the engine nacelles. Parent them to the live
// jet so they follow its roll, independently of the miniature on the map.
export function makeTrails(jet) {
  const trails = [];
  for (const side of [-1, 1]) {
    const trail = group(jet, -0.13, -0.394, side * 0.96);
    for (let i = 0; i < 32; i++) {
      const t = i / 32;
      const r = 0.086 - t * 0.065;
      box(trail, "#f7fcff", -0.115 - 0.22 * i, 0, side * t * t * 0.21, 0.23 - 0.18 * t * t, r, r);
    }
    batch(trail);
    const mesh = trail.children[0];
    mesh.castShadow = mesh.receiveShadow = false;
    trails.push(trail);
  }
  return (amount) => {
    for (const trail of trails) {
      trail.visible = amount > 0;
      trail.scale.set(amount, amount, 1);
    }
  };
}
