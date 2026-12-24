import { batch, box, group, sign } from "./kit.js";
import { pocketCamera } from "./pocket-camera.js";

const navy = "#20385a",
  ink = "#10172c",
  graphite = "#282b40",
  slate = "#536e8a";
const blue = "#2068bd",
  sky = "#84bcda",
  silver = "#becdd5";
const paper = "#fff4da",
  cream = "#ffdda3",
  gold = "#ffb537";
const turquoise = "#27ae99",
  red = "#df4531",
  clay = "#c95b36",
  brass = "#da9633";
const leaf = "#45894b",
  lime = "#9bcb54",
  fir = "#22665d";
const wood = "#975134",
  honey = "#d9904e",
  dark = "#5c362f";
const both = [-1, 1];

// A stepped enamel play button stands proud of the acoustic slats.
function playBadge(g) {
  const badge = group(g, -1.72, 2.64, -3.12);
  for (let i = -7; i <= 7; i++) {
    const line = Math.abs(i);
    const w = 2.68 - [0, 0, 0, 0, 0, 0.06, 0.19, 0.47][line];
    box(badge, "#851632", 0, i * 0.121, 0, w + 0.06, 0.121, 0.29);
    box(badge, "#ff1425", 0, i * 0.121, 0.172, w, 0.121, 0.094);
  }
  for (let i = 0; i < 9; i++)
    box(badge, "#ffffff", -0.31 + i * 0.095, 0, 0.236, 0.095, 1.01 - 0.111 * i, 0.055);
}

function shell(g) {
  box(g, ink, 0, 2.1, -3.68, 10, 4.2, 0.24);
  box(g, navy, -4.87, 2.1, -1.46, 0.26, 4.2, 4.21);
  // Sound treatment behind the hanging sign and on the side wall.
  for (let i = 0; i < 19; i++)
    box(g, i % 2 ? "#41386a" : "#34305d", -4.64 + 0.25 * i, 2.02, -3.48, 0.17, 4.04, 0.2);
  for (let i = 0; i < 18; i++)
    box(g, i % 3 ? "#304c74" : "#375784", -4.71, 2.06, -3.35 + i * 0.224, 0.16, 4.12, 0.173);
  box(g, "#9574fe", -4.57, 2.04, -3.25, 0.08, 4, 0.08);
  box(g, ink, -4.84, 4.16, -1.47, 0.36, 0.16, 4.24);
  box(g, ink, 0, 4.16, -3.55, 10, 0.16, 0.4);
  box(g, "#ad86ff", -2.17, 4, -3.32, 4.84, 0.06, 0.07);
  box(g, "#fa5c77", -4.59, 2.06, 0.47, 0.07, 3.99, 0.07);
  playBadge(g);

  // A roll of teal seamless paper curves onto the floor of the set.
  box(g, "#1c7586", 2.43, 2.21, -3.44, 4.62, 3.69, 0.22);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 12;
    box(
      g,
      "#2a99a0",
      2.43,
      0.61 - 0.58 * Math.sin(a),
      -2.73 - 0.58 * Math.cos(a),
      4.62,
      0.21,
      0.11,
    ).rotation.x = -a;
  }
  box(g, "#43afb1", 2.43, 0.014, -1.04, 4.62, 0.028, 3.6);
  box(g, ink, 2.43, 3.88, -3.24, 5.09, 0.13, 0.16);
  box(g, "#4ebdc0", 2.43, 3.88, -3.22, 4.62, 0.25, 0.27);
  for (const x of [0.09, 4.77]) {
    box(g, ink, x, 1.95, -3.18, 0.107, 3.9, 0.16);
    box(g, "#7bffed", x, 2.01, -3.08, 0.074, 3.42, 0.05);
  }
  box(g, ink, 2.46, 3.18, -3.18, 2.02, 0.73, 0.185);
  box(g, "#f0243d", 2.46, 3.18, -3.067, 1.89, 0.604, 0.07);
  sign(g, "ON AIR", 2.46, 3.18, -3.025, 1.65, 0.51, "#f0243d", "#ffffff");
}

// Octagonal diffuser, black skirt and collapsible light stand.
function softbox(g, x, z, yaw, height) {
  const stand = group(g, x, 0, z);
  stand.rotation.y = yaw;
  for (let i = 0; i < 3; i++) {
    const leg = group(stand);
    leg.rotation.y = (i * 2 * Math.PI) / 3;
    box(leg, ink, 0, 0.21, 0.27, 0.08, 0.09, 0.65).rotation.x = 0.56;
    box(leg, graphite, 0, 0.048, 0.54, 0.13, 0.09, 0.15);
  }
  box(stand, ink, 0, height / 2, 0, 0.09, height, 0.09);
  box(stand, silver, 0, height * 0.58, 0, 0.11, height * 0.28, 0.11);
  for (const y of [0.39, height * 0.69]) box(stand, graphite, 0, y, 0, 0.22, 0.12, 0.16);
  const lamp = group(stand, 0, height, 0);
  lamp.rotation.x = 0.16;
  box(lamp, graphite, 0, 0, -0.24, 0.53, 0.58, 0.57);
  box(lamp, red, 0, 0, -0.52, 0.3, 0.12, 0.05);
  for (const [size, z, color] of [
    [0.88, 0.07, ink],
    [1.17, 0.22, graphite],
    [1.42, 0.36, ink],
    [1.27, 0.405, "#ffeabc"],
    [1.16, 0.444, "#fffdf0"],
  ]) {
    for (let i = -4; i <= 4; i++)
      box(
        lamp,
        color,
        0,
        (i * size) / 9,
        z,
        size * (1 - Math.max(0, Math.abs(i) - 2) * 0.16),
        size / 9,
        0.185,
      );
  }
}

function directorChair(g) {
  const chair = group(g, 1.32, 0.03, -1.78);
  chair.rotation.y = -0.31;
  for (const side of both) {
    for (const z of [-0.39, 0.39])
      box(chair, honey, 0, 0.43, z + side * 0.055, 0.118, 1.28, 0.1).rotation.z = side * 0.91;
    box(chair, wood, side * 0.542, 0.11, 0, 0.12, 0.12, 0.97);
    box(chair, honey, side * 0.56, 1.31, -0.397, 0.11, 1.22, 0.1);
    box(chair, honey, side * 0.56, 1.02, 0.39, 0.11, 0.61, 0.1);
    box(chair, cream, side * 0.56, 1.31, 0, 0.17, 0.111, 1);
  }
  box(chair, "#e95923", 0, 0.831, 0, 1.18, 0.12, 0.9);
  box(chair, "#fc7630", 0, 1.66, -0.366, 1.18, 0.48, 0.12);
  for (const y of [1.47, 1.85]) box(chair, gold, 0, y, -0.297, 1.12, 0.031, 0.029);
  box(chair, ink, 0, 0.4, 0.539, 0.16, 0.16, 0.08);
}

function boom(g) {
  const rig = group(g, 3.54, 0, -2.33);
  box(rig, ink, 0, 1.55, 0, 0.085, 3.1, 0.085);
  box(rig, ink, 0, 0.075, 0, 0.71, 0.15, 0.63);
  box(rig, graphite, -0.89, 2.77, 0.08, 2.67, 0.087, 0.09).rotation.z = 0.151;
  box(rig, silver, 0, 2.92, 0, 0.21, 0.2, 0.19);
  const mic = group(rig, -2.11, 2.51, 0.08);
  mic.rotation.z = -0.28;
  box(mic, ink, 0, -0.062, 0, 0.161, 0.41, 0.157);
  box(mic, "#46506b", 0, -0.25, 0, 0.238, 0.36, 0.236);
  box(mic, red, 0, -0.104, 0, 0.248, 0.07, 0.244);
}

function flightCase(g, x, z, width, height, depth) {
  const rack = group(g, x, 0, z);
  box(rack, navy, 0, height / 2, 0, width, height, depth);
  for (const y of [0.044, height * 0.77, height - 0.045])
    box(rack, slate, 0, y, 0, width + 0.035, 0.083, depth + 0.03);
  for (const side of both) {
    box(rack, silver, side * (width / 2 - 0.049), height / 2, 0, 0.1, height, depth + 0.042);
    box(rack, ink, side * width * 0.26, height * 0.715, depth / 2 + 0.039, 0.22, 0.27, 0.054);
    box(rack, silver, side * width * 0.26, height * 0.735, depth / 2 + 0.07, 0.111, 0.162, 0.035);
  }
  box(rack, ink, 0, height * 0.37, depth / 2 + 0.02, width * 0.23, 0.125, 0.05);
  box(rack, silver, 0, height * 0.37, depth / 2 + 0.05, width * 0.19, 0.041, 0.027);
}

function plant(g, x, y, z, size) {
  const pot = group(g, x, y, z);
  pot.scale.setScalar(size);
  box(pot, clay, 0, 0.217, 0, 0.487, 0.434, 0.487);
  box(pot, "#eb8450", 0, 0.441, 0, 0.61, 0.132, 0.61);
  box(pot, dark, 0, 0.502, 0, 0.51, 0.065, 0.51);
  for (let i = 0; i < 7; i++) {
    const stem = group(pot, 0, 0.524, 0);
    stem.rotation.y = 2.396 * i;
    const height = 1.085 - 0.12 * i;
    const color = [lime, leaf, fir][i % 3];
    box(stem, fir, 0.136, 0.5 * height, 0, 0.051, height, 0.055).rotation.z = -0.24;
    box(stem, color, 0.258, height, 0, 0.441, 0.248, 0.224).rotation.z = 0.461;
    box(stem, color, 0.438, height + 0.159, 0, 0.218, 0.241, 0.198);
  }
}

function lunaPrint(g) {
  const poster = group(g, -4.63, 2.546, -1.134);
  poster.rotation.y = Math.PI / 2;
  box(poster, dark, 0, 0, 0, 1.915, 2.203, 0.147);
  box(poster, paper, 0, 0, 0.086, 1.778, 2.073, 0.03);
  box(poster, "#2da6ac", 0, 0, 0.107, 1.554, 1.828, 0.029);
  const colors = { b: graphite, s: clay, c: cream, w: paper, l: "#bad74e" };
  const mask = [
    ".b.........b.",
    ".bs.......bb.",
    ".bcb.....bcb.",
    ".bbsbbbbbbbb.",
    ".sbsbbbsbbbb.",
    ".lbllbbllblb.",
    ".bbbbbbbbbbb.",
    "..sbbcbbbbb..",
    "...sbbwbb....",
    "..bbwcscbbb..",
    "..bbwwccbsb..",
    "..bsbwbbbbb..",
  ];
  mask.forEach((row, i) =>
    [...row].forEach((pixel, j) => {
      if (colors[pixel])
        box(poster, colors[pixel], 0.119 * (j - 6), 0.571 - 0.126 * i, 0.129, 0.119, 0.126, 0.034);
    }),
  );
}

function clapper(g) {
  const slate = group(g, -3.777, 0, 3.2);
  slate.scale.setScalar(0.74);
  slate.rotation.y = 0.274;
  box(slate, dark, 0, 0.122, 0, 1.478, 0.244, 0.785);
  box(slate, honey, 0, 0.21, 0, 1.49, 0.067, 0.812);
  box(slate, brass, 0, 0.172, 0.423, 0.186, 0.138, 0.043);
  box(slate, graphite, 0, 0.524, -0.061, 1.113, 0.568, 0.084);
  for (const y of [0.431, 0.568]) box(slate, paper, 0, y, -0.01, 0.957, 0.041, 0.06);
  for (let i = -1; i <= 1; i++) box(slate, paper, i * 0.278, 0.481, -0.009, 0.034, 0.249, 0.055);
  for (const n of [0, 1]) {
    const stick = group(slate, -0.563, 0.79 + 0.083 * n, -0.065);
    stick.rotation.z = 0.265 * n;
    for (let j = 0; j < 8; j++)
      box(stick, j % 2 ? paper : graphite, j * 0.139 + 0.069, 0, 0, 0.139, 0.111, 0.125);
  }
}

function notebook(g) {
  const book = group(g, 1.65, 1.058, -0.15);
  book.rotation.y = 0.168;
  box(book, red, 0, 0, 0, 1.381, 0.106, 1.052);
  for (const side of both) {
    const page = group(book, 0, 0.073, 0);
    page.rotation.z = 0.069 * side;
    box(page, paper, 0.323 * side, 0, 0, 0.639, 0.087, 0.956);
    for (let n = 0; n < 8; n++) {
      const len = n % 3 ? 0.485 : 0.324;
      box(
        page,
        n ? slate : clay,
        0.323 * side + len * 0.5 - 0.241,
        0.047,
        -0.333 + 0.086 * n,
        len,
        0.018,
        0.024,
      );
    }
  }
  box(book, blue, 0, 0.144, 0.203, 0.066, 0.029, 0.728);
  box(book, gold, 0.397, 0.2, 0.298, 0.539, 0.059, 0.062).rotation.y = 0.307;
  box(book, ink, 0.118, 0.199, 0.388, 0.075, 0.057, 0.059);
}

function phone(g) {
  const dock = group(g, 2.96, 1.041, -0.4);
  dock.rotation.y = 0.211;
  box(dock, silver, 0, 0.024, 0, 0.468, 0.048, 0.414);
  box(dock, slate, 0, 0.161, -0.118, 0.26, 0.278, 0.116);
  const screen = group(dock, 0, 0.407, 0);
  screen.rotation.x = -0.225;
  box(screen, "#15171e", 0, 0, 0, 0.353, 0.723, 0.086);
  box(screen, "#0f3771", 0, 0, 0.047, 0.313, 0.659, 0.031);
  box(screen, ink, 0, 0.272, 0.067, 0.115, 0.052, 0.017);
  box(screen, paper, 0, 0.141, 0.067, 0.228, 0.097, 0.022);
  for (const i of both) {
    box(screen, i > 0 ? turquoise : gold, i * 0.074, -0.126, 0.068, 0.092, 0.093, 0.029);
    box(screen, i > 0 ? red : sky, i * 0.074, -0.239, 0.068, 0.092, 0.079, 0.029);
  }
  for (const d of both) {
    box(screen, ink, -0.061 + d * 0.041, 0.248 + d * 0.037, -0.057, 0.094, 0.092, 0.041);
  }
}

export function studio(parent) {
  const room = group(parent);
  shell(room);
  lunaPrint(room);
  directorChair(room);
  boom(room);
  softbox(room, -3.71, -2.11, 0.89, 2.74);
  softbox(room, 4.31, -0.94, -0.65, 2.28);
  plant(room, -0.61, 0, -2.32, 0.86);
  plant(room, 4.206, 0, 3.092, 0.604);
  flightCase(room, -3.15, -0.07, 1.7, 0.58, 1.29);
  flightCase(room, 2.15, -0.15, 2.44, 1.04, 1.36);
  phone(room);
  notebook(room);
  clapper(room);
  // Tape marks the presenter's position in the open floor.
  for (const s of both) {
    for (const d of both) {
      box(room, gold, -0.3 + s * 0.68, 0.012, 1.65 + d * 0.61, 0.34, 0.022, 0.084);
      box(room, gold, -0.3 + s * 0.81, 0.013, 1.65 + d * 0.46, 0.084, 0.024, 0.3);
    }
  }
  batch(room);
  const rig = group(parent, -3.15, 0.58, -0.07);
  rig.rotation.y = 0.69;
  rig.scale.setScalar(0.83);
  const update = pocketCamera(rig);
  update(0);
  return { update };
}
