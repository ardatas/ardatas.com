import { box, group, sign } from "./kit.js";

// Düyûn-ı Umûmiye, Cağaloğlu. Compress the long wings for the island while
// keeping the entrance, lookout and four higher corner pavilions distinct.
// https://istanbulerkeklisesi.meb.k12.tr/icerikler/okulbinamiz_125845.html
const limestone = "#e7c89e",
  ashlar = "#c8a47f",
  cream = "#fff1cd";
const lintel = "#967053",
  bronze = "#6b4934",
  teak = "#874225";
const glass = "#325773",
  night = "#142939",
  light = "#80b2ba";
const lead = "#536777",
  silver = "#8394a0",
  terra = "#b8462a",
  clay = "#ce6040";
const yellow = "#ffca22",
  black = "#222532";
const sides = [-1, 1];

// The roof edge and upper floor carry a row of small corbels.
function eaves(g, y, w, d, cap) {
  box(g, lintel, 0, y - 0.11, 0, w - 0.2, 0.091, d - 0.2);
  box(g, bronze, 0, y - 0.031, 0, w, 0.074, d);
  for (let i = 0; i < 4; i++) {
    const inset = Math.min(w, d) * 0.19 * i;
    const hue = cap === lead ? silver : clay;
    box(g, i % 2 ? hue : cap, 0, y + 0.038 + i * 0.071, 0, w - inset, 0.074, d - inset);
  }
  for (const s of sides) {
    for (let i = -2; i <= 2; i++) {
      box(g, bronze, i * w * 0.154, y - 0.151, s * (d / 2 - 0.127), 0.076, 0.207, 0.128);
    }
  }
}

function windows(g, x, z, tower) {
  for (let floor = 0; floor < 3; floor++) {
    const y = 0.477 + 0.748 * floor;
    const h = floor === 1 ? 0.493 : 0.438;
    box(g, ashlar, x, y, z, 0.283, h + 0.064, 0.052);
    box(g, night, x, y, z + 0.032, 0.212, h, 0.044);
    box(g, glass, x, y + 0.028, z + 0.062, 0.161, h - 0.102, 0.028);
    box(g, light, x, y + 0.131, z + 0.074, 0.161, 0.102, 0.016);
    box(g, bronze, x, y + 0.074, z + 0.088, 0.212, 0.032, 0.026);
    box(g, cream, x, y - h / 2 - 0.024, z + 0.04, 0.299, 0.054, 0.131);
    if (floor !== 1) {
      box(g, night, x, y + h / 2 + 0.019, z + 0.056, 0.147, 0.056, 0.04);
      box(g, cream, x, y + h / 2 + 0.073, z + 0.05, 0.228, 0.052, 0.08);
    }
  }
  if (tower) {
    box(g, bronze, x, 2.571, z, 0.217, 0.227, 0.065);
    box(g, night, x, 2.571, z + 0.035, 0.159, 0.177, 0.045);
  }
}

function pavilion(g, x, z) {
  const corner = group(g, x, 0, z);
  box(corner, limestone, 0, 1.445, 0, 1.083, 2.89, 1.013);
  box(corner, limestone, 0, 1.445, 0, 0.963, 2.89, 1.136);
  for (const y of [0.093, 0.851, 1.599, 2.356]) {
    box(corner, lintel, 0, y, 0, 1.153, 0.08, 1.199);
    box(corner, cream, 0, y + 0.049, 0, 1.178, 0.052, 1.229);
  }
  for (let i = 0; i < 4; i++) {
    const face = group(corner);
    face.rotation.y = (Math.PI / 2) * i;
    const front = i % 2 ? 0.543 : 0.569;
    for (const s of sides) {
      box(face, cream, s * 0.437, 1.233, front + 0.018, 0.07, 2.213, 0.089);
      windows(face, s * 0.194, front, true);
    }
  }
  eaves(corner, 2.985, 1.42, 1.421, lead);
}

// Stacked strips create a pointed arch over a recessed pair of timber doors.
function portal(g) {
  const gate = group(g, 0, 0, 1.762);
  box(gate, limestone, 0, 1.641, -0.395, 1.774, 3.282, 0.786);
  for (let i = 0; i < 4; i++) {
    box(
      gate,
      i % 2 ? cream : ashlar,
      0,
      0.039 + i * 0.082,
      0.246 - i * 0.077,
      1.813 - i * 0.122,
      0.083,
      0.576,
    );
  }
  for (const s of sides) {
    box(gate, ashlar, s * 0.757, 1.638, 0.002, 0.236, 3.28, 0.155);
    box(gate, cream, s * 0.781, 1.684, 0.088, 0.071, 2.937, 0.069);
    for (let i = 0; i < 7; i++) {
      box(gate, limestone, s * 0.764, 0.395 + i * 0.383, 0.117, 0.217, 0.283, 0.061);
    }
    box(gate, bronze, s * 0.606, 1.068, 0.04, 0.098, 1.567, 0.119);
    box(gate, cream, s * 0.643, 1.07, 0.099, 0.072, 1.566, 0.122);
    box(gate, lintel, s * 0.646, 1.821, 0.108, 0.198, 0.105, 0.152);
    box(gate, night, s * 0.792, 1.243, 0.178, 0.167, 0.213, 0.139);
    box(gate, yellow, s * 0.792, 1.252, 0.199, 0.13, 0.121, 0.139);
  }

  box(gate, night, 0, 1.049, 0.029, 1.141, 1.598, 0.069);
  const widths = [1.124, 1.091, 1.021, 0.938, 0.84, 0.723, 0.596, 0.438, 0.269, 0.092];
  for (const [i, w] of widths.entries()) {
    const y = 1.856 + 0.08 * i;
    box(gate, bronze, 0, y, 0.039, w + 0.279, 0.081, 0.101);
    box(gate, i % 2 ? cream : ashlar, 0, y, 0.081, w + 0.218, 0.081, 0.114);
    box(gate, night, 0, y, 0.122, w, 0.081, 0.071);
    for (const s of sides) {
      if (w > 0.37) box(gate, glass, (w / 4) * s, y, 0.164, w * 0.39, 0.061, 0.016);
    }
  }
  for (const s of sides) {
    const door = group(gate, 0.273 * s, 0.334, 0.084);
    box(door, bronze, 0, 0.715, 0, 0.519, 1.43, 0.068);
    for (let i = 0; i < 3; i++) {
      box(door, teak, 0, 0.259 + 0.456 * i, 0.042, 0.437, 0.384, 0.043);
      box(door, lintel, 0, 0.259 + 0.456 * i, 0.076, 0.338, 0.287, 0.031);
    }
    box(door, yellow, -0.173 * s, 0.686, 0.111, 0.078, 0.137, 0.061);
  }

  box(gate, cream, 0, 2.683, 0.043, 1.765, 0.091, 0.218);
  box(gate, yellow, 0, 2.91, 0.062, 1.72, 0.351, 0.187);
  sign(gate, "İSTANBUL ERKEK LİSESİ", 0, 2.909, 0.162, 1.649, 0.262, black, yellow);
  eaves(group(gate, 0, 0, -0.355), 3.344, 2.18, 1.431, terra);
}

// The Bosphorus-facing octagonal lookout at the other end of the central axis.
function lookout(g) {
  const tower = group(g, 0, 0, -0.77);
  for (let i = 0; i < 8; i++) {
    const face = group(tower);
    face.rotation.y = (Math.PI / 4) * i;
    box(face, limestone, 0, 1.701, 0.565, 0.565, 3.402, 0.205);
    box(face, bronze, 0, 2.97, 0.68, 0.419, 0.541, 0.069);
    box(face, glass, 0, 2.97, 0.724, 0.305, 0.464, 0.031);
    box(face, cream, 0, 2.97, 0.747, 0.047, 0.469, 0.024);
    box(face, lintel, 0, 2.632, 0.661, 0.601, 0.103, 0.13);
    for (let n = 0; n < 4; n++) {
      const r = 0.882 - 0.176 * n;
      box(face, n % 2 ? silver : lead, 0, 3.431 + n * 0.082, r / 2, 0.829 * r, 0.083, r);
    }
  }
  box(tower, bronze, 0, 3.806, 0, 0.105, 0.257, 0.105);
  box(tower, yellow, 0, 3.962, 0, 0.122, 0.122, 0.122);
}

export function school(street) {
  const g = group(street, 1.525, 0, -2.135);
  box(g, limestone, 0, 1.227, 0, 5.377, 2.454, 2.255);
  for (const y of [0.093, 0.851, 1.599, 2.356]) {
    box(g, lintel, 0, y, 0, 5.481, 0.071, 2.331);
    box(g, cream, 0, y + 0.048, 0, 5.527, 0.051, 2.386);
  }
  for (const s of sides) {
    const wing = group(g, 0, 0, 0);
    wing.rotation.y = s === 1 ? 0 : Math.PI;
    for (let i = 0; i < 3; i++) {
      const x = 1.087 + i * 0.389;
      for (const side of sides) windows(wing, side * x, 1.138, false);
    }
    pavilion(g, 2.683 * s, 0.895);
    pavilion(g, 2.683 * s, -0.895);
    box(g, limestone, s * 2.983, 1.215, 0, 0.496, 2.43, 1.033);
    box(g, ashlar, s * 3.249, 1.215, 0, 0.132, 2.43, 0.731);
    const bay = group(g, s * 3.317, 0, 0);
    bay.rotation.y = (s * Math.PI) / 2;
    for (const d of sides) windows(bay, 0.175 * d, 0, false);
    eaves(bay, 2.605, 0.887, 0.229, lead);

    // Gold and black school pennants flank the entrance.
    box(g, black, s * 1.469, 1.558, 1.279, 0.341, 1.489, 0.075);
    box(g, yellow, s * 1.469, 1.547, 1.33, 0.179, 1.463, 0.036);
    box(g, bronze, s * 1.469, 2.335, 1.271, 0.516, 0.075, 0.134);
    box(g, black, s * 1.469, 1.842, 1.352, 0.165, 0.165, 0.054).rotation.z = Math.PI / 4;

    eaves(group(g, s * 1.361, 0, 0), 2.519, 1.748, 2.535, terra);
    box(g, ashlar, s * 1.637, 2.796, -0.364, 0.163, 0.916, 0.204);
    box(g, bronze, s * 1.637, 3.238, -0.364, 0.214, 0.106, 0.25);
  }
  // Glazed strip over the circulation hall between the entrance and lookout.
  box(g, lead, 0, 2.507, 0.414, 1.503, 0.138, 1.493);
  for (let i = -2; i <= 2; i++) {
    box(g, light, i * 0.273, 2.602, 0.414, 0.231, 0.056, 1.426);
  }
  portal(g);
  lookout(g);
}
