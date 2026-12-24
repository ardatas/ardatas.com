import { batch, box, group } from "./kit.js";

const pine = "#184c4c",
  leaf = "#397e52",
  moss = "#82ad49";
const sky = "#abc5d9",
  ice = "#dfedfa",
  snow = "#fffefa";
const rock = "#627995",
  shadow = "#465a75",
  stone = "#8fa0ad";
const ink = "#193655",
  blaze = "#e7392d",
  gold = "#ffcb36";
const timber = "#8c4c2b",
  bark = "#663c31",
  dust = "#ecc38a";

function ground(g) {
  // Break the cliff into uneven steps where the trail leaves the meadow.
  const ends = [3.5, 3.5, 3.7, 4.5, 4.25, 4.63, 4.25, 4.66, 4.24, 4.5, 5, 4.5, 4, 3.5, 3];
  const edges = [-3.8, -3.3, -2.8, -2.3, -1.8, -1.3, -0.8, -0.3, 0.2, 0.8, 1.37, 1.94, 2.5, 2.9, 3.35, 3.8];
  for (const [i, end] of ends.entries()) {
    const x = (end - 5) / 2,
      z = (edges[i] + edges[i + 1]) / 2;
    const d = edges[i + 1] - edges[i],
      w = end + 5;
    const path = i >= 9 && i < 12;
    const inset = i === ends.length - 1 ? 0.05 : 0;
    box(g, i % 2 ? shadow : rock, x, -0.44, z - inset / 2, w, 0.32, d - inset);
    box(g, path ? "#b67549" : "#668438", x, -0.22, z, w, 0.12, d);
    box(g, path ? dust : "#9cc156", x, -0.08, z, w, 0.16, d);
    if (!path) {
      for (let j = 0; j < 5; j++) {
        const dx = x + w * (((i * 13 + 19 * j) % 97) / 110 - 0.44);
        box(
          g,
          j % 3 ? moss : "#b6d05a",
          dx,
          0.006,
          z + 0.08 * ((j % 3) - 1),
          0.31 + 0.12 * (j % 3),
          0.018,
          d * 0.48,
        );
      }
    }
  }
  for (let i = 0; i < 14; i++) {
    const x = -4.7 + 0.545 * i;
    box(g, i % 2 ? stone : shadow, x, -0.38, 3.767, 0.26 + 0.105 * (i % 3), 0.25 + 0.06 * (i % 2), 0.065);
  }
  for (let i = 0; i < 58; i++) {
    const z = 0.79 + 1.71 * (i % 2) + 0.061 * ((i % 7) - 3);
    const x = -4.85 + 0.159 * i;
    box(g, [dust, "#c59060", "#f8d8a2"][i % 3], x, 0.011, z, 0.24, 0.026, 0.17);
    box(
      g,
      i % 2 ? "#f5d399" : "#dba569",
      x,
      0.002,
      0.91 + ((i * 37) % 56) * 0.026,
      0.093 + 0.043 * (i % 4),
      0.01,
      0.09,
    );
  }
}

// Two hand-drawn ridgelines with a broken snowline and exposed limestone.
function pinnacles(g) {
  const high = [9, 12, 14, 14, 17, 18, 19, 20, 20, 17, 16, 11, 13, 15, 17, 16, 13, 11, 14, 15, 12, 9, 7];
  const low = [6, 8, 10, 8, 11, 12, 13, 12, 10, 14, 13, 8, 9, 10, 9, 7, 8, 6, 8, 7, 5, 3, 2];
  high.forEach((value, i) => {
    const x = -4.53 + i * 0.355;
    const height = value * 0.245;
    const d = 1.08 + 0.18 * ((i * 5) % 4);
    const cap = 0.24 * Math.max(0, Math.min(5, value - 11 + ((i * 7) % 4)));
    box(g, [rock, stone, "#8296b2"][i % 3], x, (height - cap) / 2, -3.78 + d / 2, 0.355, height - cap, d);
    if (cap > 0) {
      const ledge = 0.77 * d;
      box(g, i % 2 ? sky : ice, x, height - cap * 0.5, -3.78 + ledge / 2, 0.355, cap, ledge);
      box(g, snow, x, height + 0.045, -3.78 + ledge / 2, 0.355, 0.09, ledge);
      box(g, ice, x, height - cap * 0.87, -3.78 + d * 0.8, 0.355, cap * 0.27, 0.47 * d);
      if (cap > 0.7) box(g, snow, x - 0.046, height - cap * 0.24, -3.78 + ledge, 0.26, cap * 0.5, 0.15);
    }
    const ledge = low[i] * 0.215,
      front = -1.83 + 0.1 * ((i * 3) % 5);
    box(g, [shadow, rock, "#556682"][i % 3], x, ledge * 0.5, (front - 2.9) * 0.5, 0.355, ledge, front + 2.9);
    box(g, low[i] > 9 ? ice : leaf, x, ledge + 0.062, (front - 2.9) * 0.5, 0.355, 0.124, front + 2.9);
    box(g, i % 3 ? rock : stone, x - 0.015, ledge * 0.32, front, 0.28, ledge * 0.64, 0.29);
    if (low[i] > 5) {
      box(g, stone, x + 0.032, ledge * 0.82, front, 0.19, 0.08, 0.069);
      box(g, i % 3 ? "#406865" : stone, x, ledge * 0.157, front + 0.15, 0.355, ledge * 0.315, 0.61);
      box(g, i % 3 ? "#60915d" : "#cdd5dc", x, ledge * 0.315, front + 0.15, 0.355, 0.083, 0.61);
    }
  });
}

function falls(g) {
  const water = "#3ba7bd",
    foam = "#c9f8eb";
  const brook = group(g, -0.62, 0, 0);
  box(brook, "#388da7", 0, 0.878, -1.14, 0.52, 1.76, 0.28);
  box(brook, water, 0, 0.887, -0.987, 0.35, 1.77, 0.09);
  box(brook, water, 0, 1.773, -1.52, 0.43, 0.052, 1.12);
  box(brook, water, -0.15, 0.045, -0.59, 2.26, 0.083, 0.76);
  box(brook, water, -0.2, 0.043, -0.18, 1.39, 0.084, 0.51);
  for (let i = 0; i < 5; i++) {
    box(brook, foam, i * 0.085 - 0.17, 0.24 + ((i * 3) % 5) * 0.335, -0.926, 0.049, 0.32, 0.06);
    box(brook, foam, i * 0.133 - 0.28, 0.137, -0.809, 0.146, 0.128, 0.15 + ((i * 3) % 4) * 0.071);
    box(brook, foam, 0.33 - i * 0.255, 0.09, -0.593 + ((i * 3) % 5) * 0.124, 0.148, 0.029, 0.042);
  }
  for (const [x, z, s] of [
    [-1.25, -0.53, 0.58],
    [-0.91, -0.13, 0.32],
    [0.75, -0.27, 0.36],
    [0.98, -0.62, 0.53],
  ]) {
    box(brook, rock, x, 0.24 * s, z, s, 0.56 * s, 0.86 * s);
    box(brook, stone, x, 0.59 * s, z, 0.72 * s, 0.24 * s, 0.65 * s);
  }
}

function cairn(g) {
  const rocks = group(g, -2.29, 0, 3.21);
  for (let i = 0; i < 5; i++) {
    const s = 0.78 - i * 0.122;
    box(
      rocks,
      [shadow, rock, stone, rock, "#b7bdc2"][i],
      (i % 2) * 0.052,
      0.08 + 0.143 * i,
      0,
      s,
      0.151,
      s * 0.75,
    );
  }
  box(rocks, snow, 0.082, 0.247, 0.255, 0.255, 0.154, 0.062);
  box(rocks, blaze, 0.082, 0.247, 0.293, 0.113, 0.154, 0.027);
}

function fir(g, x, z, size) {
  const tree = group(g, x, 0, z);
  tree.scale.setScalar(size);
  box(tree, bark, 0, 0.63, 0, 0.21, 1.26, 0.21);
  for (let j = 0; j < 5; j++) {
    const width = 1.36 - 0.244 * j,
      h = 0.86 + j * 0.39;
    const color = [pine, "#205d53", "#2c775c", "#41895c", "#74ab5e"][j];
    box(tree, color, 0, h, 0, width, 0.46, width * 0.62);
    box(tree, color, 0, h - 0.016, 0, width * 0.62, 0.46, width);
    if (j < 4)
      box(
        tree,
        j % 2 ? "#499563" : leaf,
        -0.19 * width,
        h + 0.14,
        0.44 * width,
        0.27 * width,
        0.21,
        0.18 * width,
      );
  }
  box(tree, "#87b653", 0, 2.76, 0, 0.16, 0.37, 0.16);
}

function flowers(g, x, z, size) {
  const tuft = group(g, x, 0, z);
  tuft.scale.setScalar(size);
  for (let j = 0; j < 5; j++) {
    const dx = (j - 2) * 0.165,
      dz = (((j * 3) % 5) - 2) * 0.11,
      h = 0.25 + ((j * 2) % 3) * 0.105;
    box(tuft, leaf, dx, h * 0.5, dz, 0.055, h, 0.055);
    box(tuft, j % 2 ? "#63a647" : "#408944", dx + 0.045, h * 0.41, dz, 0.18, 0.078, 0.16);
    box(tuft, j % 2 ? "#f85531" : blaze, dx, h, dz, 0.205, 0.135, 0.12);
    box(tuft, "#ec302c", dx, h + 0.014, dz, 0.117, 0.17, 0.205);
    box(tuft, gold, dx, h + 0.105, dz, 0.081, 0.053, 0.081);
  }
}

function waymark(g) {
  const post = group(g, 3.4, 0, 0.2);
  box(post, rock, 0, 0.13, 0, 0.44, 0.26, 0.39);
  box(post, timber, 0, 1.18, 0, 0.186, 2.36, 0.18);
  box(post, bark, 0, 2.395, 0, 0.218, 0.076, 0.21);
  for (let j = 0; j < 3; j++) box(post, j === 1 ? blaze : snow, 0, 0.51 + j * 0.107, 0, 0.21, 0.107, 0.21);
  box(post, gold, 0.22, 1.82, 0.15, 1.36, 0.55, 0.135);
  for (let j = 0; j < 3; j++) box(post, gold, 0.95 + j * 0.1, 1.82, 0.15, 0.1, 0.41 - j * 0.139, 0.135);
  box(post, ink, -0.292, 1.82, 0.222, 0.058, 0.058, 0.027);
  // A single, still unwritten destination.
  for (const [x, y, w, h] of [
    [0, 2.5, 3, 1],
    [-1, 1.5, 1, 1],
    [1, 1, 1, 2],
    [0, -0.5, 1, 1],
    [0, -2.5, 1, 1],
  ]) {
    box(post, ink, 0.35 + x * 0.068, 1.82 + y * 0.068, 0.224, w * 0.068, h * 0.068, 0.02);
  }
}

function mailbox(g) {
  const mail = group(g, 1.25, 0, 0.12);
  const blue = "#1652bf";
  box(mail, ink, 0, 0.066, 0, 0.5, 0.132, 0.42);
  box(mail, "#26499b", 0, 0.47, 0, 0.19, 0.86, 0.19);
  box(mail, ink, 0, 0.81, 0, 0.89, 0.12, 0.76);
  box(mail, blue, 0, 1.14, 0, 0.86, 0.62, 0.73);
  box(mail, "#2174dc", 0, 1.475, 0, 0.74, 0.14, 0.73);
  box(mail, "#529beb", 0, 1.565, 0, 0.55, 0.065, 0.73);
  box(mail, ink, 0, 1.365, 0.368, 0.62, 0.083, 0.032);
  box(mail, snow, 0, 1.074, 0.373, 0.44, 0.249, 0.032);
  for (const side of [-1, 1]) {
    box(mail, blue, side * 0.102, 1.114, 0.394, 0.257, 0.038, 0.015).rotation.z = side * 0.56;
  }
  box(mail, ink, 0.45, 1.21, 0.06, 0.09, 0.18, 0.18);
  box(mail, blaze, 0.47, 1.525, 0.06, 0.09, 0.66, 0.072);
  box(mail, blaze, 0.47, 1.805, -0.05, 0.09, 0.19, 0.3);
}

function cloud(parent, x, y, z, size) {
  const puff = group(parent, x, y, z);
  puff.scale.setScalar(size);
  box(puff, sky, 0, -0.14, 0, 2.48, 0.24, 1.11);
  box(puff, ice, 0, 0, 0, 2.95, 0.18, 0.8);
  box(puff, snow, -0.15, 0.1, 0, 2.21, 0.29, 1.22);
  box(puff, "#edf6fc", 0.18, 0.11, 0.26, 1.44, 0.33, 0.85);
  box(puff, snow, -0.32, 0.36, -0.05, 1.15, 0.38, 0.9);
  box(puff, snow, -0.49, 0.67, -0.05, 0.69, 0.29, 0.69);
  box(puff, snow, 0.63, 0.35, -0.17, 0.55, 0.32, 0.6);
  box(puff, ice, -0.66, 0.22, 0.42, 0.61, 0.38, 0.66);
  batch(puff);
  return (t) => {
    puff.position.x = x + 0.23 * Math.sin(0.36 * t + y);
    puff.position.y = y + 0.083 * Math.sin(0.66 * t + x);
  };
}

function vanishingPath(parent) {
  const tiles = [
    [4.85, 0.01, 2.23, 0.51],
    [5.24, 0.08, 1.09, 0.38],
    [5.56, 0.11, 1.67, 0.44],
    [5.94, 0.08, 2.04, 0.25],
    [6.24, 0.19, 1.46, 0.38],
    [6.74, 0.22, 1.95, 0.27],
    [7.03, 0.38, 1.44, 0.19],
    [7.45, 0.55, 1.7, 0.14],
    [7.8, 0.69, 1.34, 0.075],
  ];
  return tiles.map(([x, y, z, s], i) => {
    const tile = group(parent, x, y, z);
    box(tile, i < 3 ? rock : sky, 0, -0.36 * s, 0, s, 0.56 * s, s);
    box(tile, i < 5 ? dust : snow, 0, 0, 0, s, 0.16 * s, s);
    batch(tile);
    return (t) => {
      tile.position.y = y + 0.015 * (i + 1) * Math.sin(1.38 * t - i * 0.93);
    };
  });
}

export function trail(parent) {
  const land = group(parent);
  ground(land);
  pinnacles(land);
  falls(land);
  cairn(land);
  waymark(land);
  mailbox(land);
  for (const args of [
    [-4.25, -0.53, 0.89],
    [-3.37, -0.94, 0.55],
    [-2.75, -0.37, 0.68],
    [-2.32, -0.88, 0.35],
    [0.62, -0.87, 0.36],
    [1.73, -0.97, 0.68],
    [2.66, -1.16, 1.05],
    [3.59, -0.92, 0.57],
    [4.14, -1.82, 0.46],
  ])
    fir(land, ...args);
  for (const args of [
    [-4.64, 0.36, 0.72],
    [-2.36, 0.36, 0.88],
    [-1.46, 0.36, 0.53],
    [3.83, 0.4, 0.64],
    [-4.18, 3.3, 0.9],
    [-3.4, 3, 0.7],
    [-1.16, 2.92, 0.55],
    [1.95, 3.35, 0.9],
    [2.71, 2.94, 0.67],
  ])
    flowers(land, ...args);
  batch(land);
  const motion = [
    ...vanishingPath(parent),
    cloud(parent, -3.29, 2.79, -0.83, 0.68),
    cloud(parent, 5.46, -0.34, 1.57, 0.61),
    cloud(parent, 6.35, 1.08, -0.34, 0.89),
    cloud(parent, 6.96, -0.31, 2.12, 0.54),
  ];
  return {
    update(t) {
      for (const animate of motion) animate(t);
    },
  };
}
