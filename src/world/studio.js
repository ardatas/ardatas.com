import { batch, box, group } from "./kit.js";

const navy = "#193761",
  ink = "#142339",
  graphite = "#242938";
const blue = "#2068bd",
  sky = "#84bcda",
  silver = "#becdd5";
const paper = "#fff4da",
  cream = "#ffdda3",
  gold = "#ffb537";
const red = "#df4531",
  clay = "#c95b36",
  turquoise = "#27ae99";
const leaf = "#45894b",
  lime = "#9bcb54",
  fir = "#22665d";
const wood = "#975134",
  honey = "#d9904e",
  dark = "#5c362f";
const both = [-1, 1];
const slate = "#536e8a",
  brass = "#da9633";

// A sunset over the mountains, built up in successive planes behind the mullions.
function windowView(g) {
  const view = group(g, 1.83, 2.384, -3.49);
  box(view, "#f59862", 0, 0, 0, 4.93, 2.77, 0.12);
  for (const [i, hue] of ["#ffb573", "#ffcc83", "#ffd88b"].entries()) {
    box(view, hue, 0, 0.666 - 0.387 * i, 0.077, 4.903, 0.387, 0.04);
  }
  box(view, paper, 1.122, 0.617, 0.126, 0.531, 0.779, 0.035);
  box(view, paper, 1.122, 0.617, 0.129, 0.778, 0.521, 0.035);
  for (const [x, y, w] of [
    [-1.42, 0.952, 1.016],
    [-1.85, 0.813, 0.923],
    [1.89, 0.829, 0.931],
    [0.222, 0.588, 0.7],
  ]) {
    box(view, "#fff3bb", x, y, 0.169, w, 0.127, 0.06);
  }
  const ridge = [
    5, 7, 9, 10, 7, 6, 9, 12, 15, 12, 11, 14, 10, 9, 8, 7, 8, 9, 8, 6, 7, 8, 10, 11, 12, 8, 9, 7, 6, 4,
  ];
  for (const [i, h] of ridge.entries()) {
    const x = (i - 14.5) * 0.162;
    const base = h * 0.129;
    const cap = Math.max(0, h - 9) * 0.087;
    box(view, i % 4 === 1 ? "#8575ab" : "#887db7", x, base * 0.5 - 1.36, 0.194, 0.162, base, 0.053);
    if (cap) box(view, "#f8ead9", x, base - 0.5 * cap - 1.36, 0.231, 0.162, cap, 0.052);
    const foot = 0.311 + 0.524 * Math.pow(Math.sin(i * 0.15), 2) + (i % 3) * 0.095;
    box(view, "#496492", x, foot / 2 - 1.36, 0.253, 0.162, foot, 0.051);
    if (i % 2 === 0) {
      for (let n = 0; n < 3; n++) {
        box(view, ink, x, -1.26 + 0.154 * n + 0.064 * (i % 5), 0.298, 0.318 - n * 0.088, 0.207, 0.063);
      }
    }
  }
  for (const x of [-2.442, -1.221, 0, 1.221, 2.442]) box(view, dark, x, 0, 0.342, 0.107, 2.854, 0.197);
  for (const y of [-1.374, 0.716, 1.374]) box(view, dark, 0, y, 0.343, 4.975, 0.116, 0.196);
  box(view, honey, 0, -1.412, 0.394, 5.267, 0.157, 0.564);
  for (const side of both) {
    for (let i = 0; i < 4; i++) {
      box(
        view,
        i % 2 ? "#0d598c" : "#207cb5",
        side * (2.189 + 0.129 * i),
        0.097,
        0.502 + (i % 2) * 0.082,
        0.144,
        3.071,
        0.169,
      );
    }
    box(view, gold, side * 2.363, -0.296, 0.648, 0.545, 0.11, 0.129);
  }
  box(view, honey, 0, 1.681, 0.484, 5.692, 0.091, 0.105);
}

function shell(g) {
  box(g, navy, 0, 2.086, -3.684, 10, 4.172, 0.232);
  box(g, "#eab675", -4.878, 2.074, -1.47, 0.244, 4.148, 4.176);
  for (let i = 0; i < 15; i++) {
    box(g, i % 2 ? "#ffdc9b" : "#f7d094", -4.749, 2.042, -3.408 + 0.273 * i, 0.083, 4.08, 0.257);
  }
  box(g, honey, -4.834, 4.158, -1.471, 0.331, 0.166, 4.213);
  box(g, honey, 0, 4.182, -3.635, 10, 0.161, 0.322);
  box(g, wood, 0, 0.115, -3.541, 10, 0.236, 0.219);
  box(g, wood, -4.698, 0.114, -1.473, 0.179, 0.228, 4.152);
  box(g, honey, 4.911, 2.078, -3.614, 0.178, 4.158, 0.228);
  windowView(g);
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

function archive(g) {
  const rack = group(g, -2.804, 0, -2.949);
  box(rack, dark, 0, 1.366, -0.406, 3.093, 2.731, 0.176);
  for (const side of [-1, 0, 1]) box(rack, wood, side * 1.487, 1.357, 0, 0.139, 2.715, 0.926);
  for (let row = 0; row < 4; row++) {
    box(rack, honey, 0, 0.081 + row * 0.874, 0, 3.112, 0.124, 0.981);
    if (row === 3) continue;
    for (const side of both) {
      const section = group(rack, side * 0.744, 0.151 + row * 0.874, 0.085);
      if ((row === 1 && side === -1) || (row === 0 && side === 1)) {
        box(section, row ? "#37679c" : clay, 0, 0.233, 0, 1.205, 0.466, 0.779);
        box(section, row ? sky : red, 0, 0.466, 0, 1.279, 0.135, 0.841);
        box(section, cream, 0, 0.281, 0.4, 0.363, 0.187, 0.063);
        box(section, ink, 0, 0.281, 0.436, 0.197, 0.038, 0.028);
        continue;
      }
      for (let i = 0; i < 8; i++) {
        const x = (i - 3.5) * 0.158;
        const h = 0.46 + 0.057 * ((i * 3 + row) % 5);
        const hue = [paper, navy, red, blue, gold, turquoise][(i + 2 * row + side + 1) % 6];
        box(section, hue, x, h * 0.5, 0, 0.146, h, 0.606);
        box(section, i % 2 ? cream : ink, x, h - 0.123, 0.309, 0.103, 0.061, 0.031);
        box(section, i % 2 ? cream : ink, x, 0.092, 0.31, 0.128, 0.033, 0.029);
      }
    }
  }
  plant(rack, -1.033, 2.768, 0.036, 0.523);

  // A pair of framed hiking prints above the book spines.
  for (const side of both) {
    const frame = group(rack, 0.411 + side * 0.483, 3.135, -0.131);
    frame.rotation.z = side * -0.034;
    box(frame, wood, 0, 0, 0, 0.858, 0.768, 0.133);
    box(frame, paper, 0, 0, 0.078, 0.781, 0.713, 0.055);
    box(frame, sky, 0, 0.046, 0.111, 0.632, 0.472, 0.029);
    box(frame, cream, side * 0.138, 0.164, 0.139, 0.144, 0.129, 0.038);
    for (let i = -3; i <= 3; i++) {
      const h = 0.103 + 0.07 * (3 - Math.abs(i));
      box(frame, side > 0 ? fir : blue, i * 0.09, -0.185 + h * 0.5, 0.15, 0.09, h, 0.049);
    }
  }
  for (let i = 0; i < 11; i++) {
    const x = -4.535 + 0.352 * i;
    const y = 3.958 - 0.288 * Math.sin((i * Math.PI) / 10);
    box(g, ink, x, y, -3.294, 0.362, 0.039, 0.035).rotation.z = -0.252 * Math.cos((i * Math.PI) / 10);
    if (i % 2) {
      box(g, ink, x, y - 0.085, -3.294, 0.061, 0.138, 0.061);
      box(g, "#ffd054", x, y - 0.194, -3.294, 0.136, 0.17, 0.157);
      box(g, paper, x, y - 0.183, -3.211, 0.071, 0.098, 0.031);
    }
  }
}

function rug(g) {
  const mat = group(g, 0.207, 0.01, 1.732);
  mat.scale.y = 0.3;
  box(mat, clay, 0, 0, 0, 5.804, 0.016, 2.954);
  box(mat, navy, 0, 0.011, 0, 5.419, 0.016, 2.606);
  for (const side of both) {
    for (let n = -7; n <= 7; n++) {
      box(mat, cream, side * 2.977, 0, n * 0.186, 0.135, 0.018, 0.087);
    }
    for (let n = -11; n <= 11; n++) {
      box(mat, gold, n * 0.247, 0.01, side * 1.387, 0.129, 0.015, 0.043);
    }
  }
  for (let n = -2; n <= 2; n++) {
    for (let j = -4; j <= 4; j++) {
      const width = 0.188 + (4 - Math.abs(j)) * 0.206;
      box(mat, n % 2 ? sky : "#ed7955", n * 1.046, 0.024, j * 0.21, width, 0.012, 0.208);
      if (Math.abs(j) < 3) box(mat, navy, n * 1.046, 0.032, j * 0.21, width - 0.42, 0.012, 0.208);
    }
    box(mat, paper, n * 1.046, 0.041, 0, 0.176, 0.016, 0.26);
  }
}

function camera(g) {
  const rig = group(g, -3.15, 0, 0.05);
  rig.rotation.y = 1.155;
  for (let n = 0; n < 3; n++) {
    const leg = group(rig, 0, 1.278, 0);
    leg.rotation.y = (n * Math.PI * 2) / 3;
    const brace = group(leg);
    brace.rotation.z = 0.434;
    box(brace, ink, 0, -0.668, 0, 0.102, 1.328, 0.102);
    box(brace, silver, 0, -0.831, 0, 0.117, 0.642, 0.117);
    box(brace, red, 0, -0.521, 0, 0.142, 0.069, 0.142);
    box(leg, graphite, 0.559, -1.234, 0, 0.21, 0.088, 0.193);
  }
  box(rig, graphite, 0, 1.265, 0, 0.413, 0.151, 0.457);
  box(rig, silver, 0, 1.405, 0, 0.271, 0.173, 0.329);
  box(rig, ink, -0.078, 1.726, -0.024, 0.612, 0.565, 1.016);
  box(rig, silver, -0.09, 1.855, 0.025, 0.631, 0.119, 0.947);
  box(rig, graphite, -0.116, 1.805, -0.617, 0.291, 0.249, 0.289);
  box(rig, red, -0.379, 1.846, 0.395, 0.129, 0.11, 0.108);
  box(rig, graphite, 0.622, 1.217, -0.324, 0.977, 0.064, 0.074).rotation.z = 0.296;
  for (const [z, w, color] of [
    [0.527, 0.423, graphite],
    [0.61, 0.393, silver],
    [0.701, 0.493, ink],
    [0.776, 0.371, blue],
    [0.824, 0.231, navy],
    [0.863, 0.122, sky],
  ]) {
    box(rig, color, -0.068, 1.733, z, w, w, 0.104);
  }
  // Twin rotating reels, hinged around the horizontal axle on the film body.
  const reels = both.map((d) => {
    const wheel = group(rig, -0.098, 2.24, d * 0.317);
    for (let n = 0; n < 4; n++) {
      box(wheel, graphite, 0, 0, 0, 0.191, 0.589, 0.255).rotation.x = (n * Math.PI) / 4;
      box(wheel, silver, 0, 0, 0, 0.251, 0.509, 0.212).rotation.x = (n * Math.PI) / 4;
    }
    for (let n = 0; n < 4; n++) {
      const a = (n * Math.PI) / 2;
      box(wheel, ink, 0, 0.157 * Math.cos(a), 0.157 * Math.sin(a), 0.293, 0.104, 0.104);
    }
    box(wheel, gold, 0, 0, 0, 0.304, 0.102, 0.101);
    batch(wheel);
    return wheel;
  });
  return (t) => {
    for (const reel of reels) reel.rotation.x = -0.99 * t;
  };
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

function desk(g) {
  for (const x of [0.48, 3.753]) {
    for (const z of [-1.089, 0.346]) box(g, dark, x, 0.472, z, 0.161, 0.944, 0.152);
    box(g, wood, x, 0.21, -0.37, 0.168, 0.118, 1.411);
  }
  box(g, wood, 2.116, 0.862, -0.406, 3.398, 0.121, 1.732);
  box(g, honey, 2.116, 0.966, -0.406, 3.801, 0.152, 1.869);
  for (let i = 0; i < 3; i++) {
    box(g, wood, 2.12, 1.04, -0.849 + 0.469 * i, 3.768, 0.008, 0.015);
  }
  notebook(g);
  phone(g);
  box(g, navy, 0.614, 1.18, -0.384, 0.274, 0.276, 0.274);
  box(g, dark, 0.614, 1.323, -0.384, 0.199, 0.025, 0.199);
  box(g, navy, 0.784, 1.184, -0.384, 0.126, 0.163, 0.067);
  for (const [i, hue] of [navy, paper, red].entries()) {
    const stack = group(g, 1.281, 1.109 + 0.131 * i, -0.952);
    stack.rotation.y = (i - 1) * 0.137;
    box(stack, hue, 0, 0, 0, 0.714, 0.131, 0.47);
    box(stack, cream, 0.334, 0, 0, 0.058, 0.078, 0.395);
  }
  // Articulated reading lamp on the right corner.
  box(g, blue, 3.531, 1.086, -0.998, 0.443, 0.107, 0.39);
  box(g, brass, 3.628, 1.625, -0.998, 0.073, 1.045, 0.074).rotation.z = -0.203;
  box(g, brass, 3.287, 2.308, -0.998, 0.937, 0.065, 0.074).rotation.z = -0.394;
  box(g, navy, 3.718, 2.121, -0.998, 0.158, 0.158, 0.132);
  const shade = group(g, 2.866, 2.38, -0.998);
  shade.rotation.z = -0.334;
  box(shade, blue, 0, 0, 0, 0.325, 0.287, 0.347);
  box(shade, blue, 0, -0.133, 0, 0.478, 0.131, 0.452);
  box(shade, paper, 0, -0.202, 0, 0.389, 0.096, 0.384);
  for (const d of both)
    for (const k of both) box(g, dark, 1.752 + d * 0.411, 0.317, -1.933 + k * 0.351, 0.101, 0.637, 0.102);
  box(g, "#176975", 1.752, 0.627, -1.933, 1.046, 0.184, 0.943);
  box(g, "#21959a", 1.752, 1.037, -2.359, 1.047, 0.863, 0.143);
}

export function studio(parent) {
  const room = group(parent);
  shell(room);
  archive(room);
  lunaPrint(room);
  rug(room);
  desk(room);
  clapper(room);
  plant(room, 4.206, 0, -2.107, 1.292);
  plant(room, -4.396, 0, 0.063, 0.697);
  plant(room, 4.206, 0, 3.092, 0.604);
  const update = camera(room);
  batch(room);
  return { update };
}
