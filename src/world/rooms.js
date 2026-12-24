import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshBasicMaterial } from "three";
import { box, group, batch, sign } from "./kit.js";
import { deskChair } from "./desk.js";

export const labSeat = { x: -3.08, z: -0.19, yaw: Math.PI };

const ink = "#162842",
  rubber = "#222638",
  steel = "#8faab9";
const blue = "#1254b9",
  cobalt = "#174284",
  sky = "#88c9ee",
  mint = "#57e4ce";
const ivory = "#fff2d6",
  porcelain = "#eef5f1",
  honey = "#f4ad35";
const coral = "#ff6840",
  timber = "#d69152",
  oak = "#975431";

// Draw stepped silhouettes in a single plane, combining adjacent pixels into strips.
function mosaic(g, x, y, z, step, depth, lines, colors) {
  const x0 = x - (lines[0].length * step) / 2;
  const y0 = y + ((lines.length - 1) * step) / 2;
  lines.forEach((line, i) => {
    for (let j = 0; j < line.length; ) {
      const key = line[j];
      let end = j + 1;
      while (line[end] === key) end++;
      if (colors[key]) {
        box(g, colors[key], x0 + ((j + end) * step) / 2, y0 - i * step, z, (end - j) * step, step, depth);
      }
      j = end;
    }
  });
}

function pot(g, x, y, z, s) {
  const p = group(g, x, y, z);
  p.scale.setScalar(s);
  box(p, "#c55430", 0, 0.23, 0, 0.49, 0.46, 0.49);
  box(p, "#f88049", 0, 0.49, 0, 0.59, 0.12, 0.59);
  box(p, "#5f4437", 0, 0.56, 0, 0.5, 0.04, 0.5);
  for (let i = 0; i < 7; i++) {
    const branch = group(p, 0, 0.54, 0);
    branch.rotation.y = i * 2.4;
    const h = 1.17 - 0.12 * i,
      r = 0.1 + 0.057 * i;
    const color = ["#388775", "#639d48", "#8cbe45"][i % 3];
    box(branch, "#397758", r / 2, h / 2, 0, 0.05, Math.hypot(r, h), 0.05).rotation.z = -Math.atan(r / h);
    box(branch, color, r, h, 0, 0.25, 0.48, 0.16).rotation.z = -0.18 - 0.14 * i;
  }
}

function keys(g, x, y, z) {
  box(g, ink, x, y + 0.035, z, 1.15, 0.07, 0.39);
  for (let row = -1; row <= 1; row++) {
    for (let i = -4; i <= 4; i++) {
      box(
        g,
        row === 1 && i === 4 ? coral : steel,
        x + 0.12 * i,
        y + 0.08,
        z + 0.11 * row,
        0.095,
        0.03,
        0.078,
      );
    }
  }
  box(g, ink, x + 0.88, y + 0.055, z, 0.19, 0.11, 0.26);
}

// A two-link inverse-kinematic arm scans a stationary sample. The tool stays
// vertical as its wrist rises and the base pans over the worktable.
function robot(parent) {
  const orange = "#ff7315",
    yellow = "#ffac24";
  const base = group(parent, 2.8, 0, -1.05);
  const foot = group(base);
  box(foot, ink, 0, 0.1, 0, 1.57, 0.2, 1.48);
  box(foot, steel, 0, 0.23, 0, 1.43, 0.09, 1.34);
  box(foot, orange, 0, 0.4, 0, 1.16, 0.26, 1.09);
  box(foot, rubber, 0, 0.56, 0, 1.04, 0.1, 1);
  for (const x of [-0.61, 0.61])
    for (const z of [-0.55, 0.55]) {
      box(foot, ink, x, 0.31, z, 0.12, 0.08, 0.11);
    }
  batch(foot);
  const turn = group(base, 0, 0.82, 0);
  box(turn, orange, 0, -0.07, 0, 0.94, 0.29, 0.92);
  const upper = 1.67,
    lower = 1.83;
  const shoulder = group(turn);
  const elbow = group(shoulder, 0, upper, 0);
  const wrist = group(elbow, 0, lower, 0);
  function arm(link, length, size) {
    const metal = group(link);
    box(metal, orange, 0, length / 2, 0, size, length, size);
    box(metal, yellow, 0, length / 2, size * 0.5, size * 0.65, length * 0.6, 0.05);
    box(metal, rubber, -size * 0.56, length / 2, 0, 0.087, length * 0.86, 0.18);
    for (const r of [0.22, 0.78]) box(metal, steel, -size * 0.56, length * r, 0, 0.11, 0.075, 0.22);
    // Opposed plates make the gearbox joints legible even when the arm swings.
    box(metal, orange, 0, 0, 0, size * 1.52, size, size * 1.43);
    box(metal, orange, 0, 0, 0, size, size * 1.52, size * 1.43);
    box(metal, rubber, 0, 0, 0, size, size, size * 1.62);
    box(metal, steel, 0, 0, 0, size * 0.63, size * 0.63, size * 1.74);
    box(metal, ink, 0, 0, 0, size * 0.28, size * 0.28, size * 1.83);
    batch(metal);
  }
  arm(shoulder, upper, 0.53);
  arm(elbow, lower, 0.42);
  box(wrist, orange, 0, 0, 0, 0.45, 0.45, 0.52);
  box(wrist, ink, 0, 0, 0.27, 0.27, 0.27, 0.08);
  box(wrist, steel, 0, -0.33, 0, 0.3, 0.25, 0.34);
  box(wrist, ink, 0, -0.51, 0, 0.76, 0.2, 0.4);
  box(wrist, mint, 0, -0.52, 0.21, 0.5, 0.05, 0.02);
  for (const x of [-0.32, 0.32]) box(wrist, steel, x, -0.72, 0, 0.1, 0.32, 0.19);
  batch(wrist);
  return (t) => {
    const lift = 0.5 - 0.5 * Math.cos(t * 1.55);
    turn.rotation.y = -0.12 + 0.52 * lift;
    const reach = 1.63 - 0.35 * lift,
      height = 1.12 + 0.87 * lift;
    const bend = Math.acos((reach ** 2 + height ** 2 - upper ** 2 - lower ** 2) / (2 * upper * lower));
    const angle =
      Math.atan2(reach, height) - Math.atan2(lower * Math.sin(bend), upper + lower * Math.cos(bend));
    shoulder.rotation.z = angle;
    elbow.rotation.z = bend;
    wrist.rotation.z = -angle - bend;
  };
}

function consoleBench(g) {
  const bench = group(g, labSeat.x, 0, -1.27);
  for (const x of [-1.12, 1.12]) {
    box(bench, cobalt, x, 0.46, 0, 0.79, 0.92, 1.23);
    for (let i = 0; i < 3; i++) {
      box(bench, blue, x, 0.2 + 0.28 * i, 0.63, 0.69, 0.245, 0.04);
      box(bench, porcelain, x, 0.25 + 0.28 * i, 0.67, 0.35, 0.038, 0.06);
    }
  }
  box(bench, porcelain, 0, 0.98, 0, 3.25, 0.15, 1.45);
  box(bench, ink, 0, 1.2, -0.43, 0.24, 0.38, 0.2);
  box(bench, ink, 0, 1.93, -0.43, 2.97, 1.28, 0.22);
  box(bench, "#11395b", 0, 1.93, -0.31, 2.78, 1.08, 0.03);
  for (let i = 0; i < 4; i++) box(bench, "#205178", -0.44, 1.61 + i * 0.21, -0.29, 1.72, 0.021, 0.01);
  let previous = 0;
  for (let i = 0; i < 31; i++) {
    const value = 0.24 * Math.sin(i * 0.68) + 0.11 * Math.sin(i * 1.76);
    box(
      bench,
      mint,
      -1.26 + 0.055 * i,
      1.96 + (previous + value) / 2,
      -0.26,
      0.056,
      0.05 + Math.abs(value - previous),
      0.035,
    );
    previous = value;
  }
  for (let i = 0; i < 6; i++) {
    const h = 0.46 + 0.25 * Math.sin(i * 1.4);
    box(bench, [sky, honey, coral][i % 3], 0.64 + 0.115 * i, 1.57 + h / 2, -0.27, 0.083, h, 0.04);
  }
  // Status LEDs, time axis and a raised keyboard within reach of both hands.
  box(bench, cobalt, 0, 2.4, -0.29, 2.77, 0.13, 0.021);
  for (let i = 0; i < 3; i++)
    box(bench, [coral, honey, mint][i], -1.28 + i * 0.095, 2.4, -0.27, 0.054, 0.054, 0.019);
  for (let i = 0; i < 16; i++)
    box(bench, steel, -1.26 + 0.11 * i, 1.52, -0.28, 0.018, i % 5 ? 0.035 : 0.075, 0.02);
  const keyboard = group(bench, 0, 1.155, 0.16);
  keyboard.rotation.x = 0.17;
  box(bench, steel, 0.17, 1.103, 0.16, 1.69, 0.096, 0.44);
  keys(keyboard, 0, 0, 0);
  box(bench, cobalt, -1.21, 1.17, 0.24, 0.4, 0.23, 0.42);
  box(bench, coral, -1.21, 1.36, 0.24, 0.25, 0.15, 0.25);
}

export function lab(parent) {
  const g = group(parent);
  // Steel frame, high windows and a travelling crane rail in the Garching hall.
  box(g, "#c6d9db", 0, 2, -3.67, 10, 4, 0.26);
  box(g, ivory, -4.89, 1.94, -1.5, 0.22, 3.88, 4.2);
  for (let i = 0; i < 6; i++) {
    const x = -1.1 + i * 1.06;
    box(g, i % 2 ? "#87bddd" : "#acd6ea", x, 2.64, -3.51, 1, 2.16, 0.1);
    box(g, porcelain, x - 0.52, 2.64, -3.44, 0.06, 2.22, 0.12);
  }
  for (const y of [1.53, 2.77, 3.72]) box(g, porcelain, 1.56, y, -3.4, 6.42, 0.08, 0.12);
  for (const x of [-4.81, -1.69, 4.69]) {
    box(g, steel, x, 2, -3.4, 0.24, 4, 0.36);
    box(g, cobalt, x, 0.59, -3.38, 0.33, 1.18, 0.4);
  }
  box(g, ink, 0, 3.97, -3.49, 10, 0.17, 0.51);
  box(g, honey, 0, 4.13, -3.33, 10, 0.24, 0.29);
  box(g, "#c76d20", 0, 4.08, -3.17, 10, 0.05, 0.055);
  for (const z of [-2.9, -1.7, -0.5, 0.5]) box(g, steel, -4.81, 2, z, 0.23, 4, 0.14);
  box(g, cobalt, -4.8, 0.53, -1.43, 0.27, 1.06, 4.06);
  box(g, ink, -4.82, 3.97, -1.43, 0.35, 0.16, 4.18);
  // Cable ducts and a breaker panel on the return wall.
  box(g, steel, -4.64, 3.12, -1.44, 0.11, 0.13, 3.25);
  box(g, steel, -4.64, 2.94, -0.16, 0.11, 0.47, 0.13);
  box(g, "#56697c", -4.61, 2.36, -0.16, 0.23, 0.9, 0.88);
  box(g, porcelain, -4.47, 2.36, -0.16, 0.08, 0.78, 0.76);
  for (let i = 0; i < 3; i++) box(g, i === 1 ? coral : ink, -4.41, 2.36, -0.39 + 0.22 * i, 0.07, 0.27, 0.14);
  // A suspended strip light over the robot bench.
  for (const x of [1.71, 3.8]) {
    box(g, steel, x, 4.02, -2.92, 0.08, 0.08, 0.75);
    box(g, ink, x, 3.81, -2.57, 0.05, 0.43, 0.05);
  }
  box(g, ink, 2.76, 3.59, -2.57, 2.53, 0.13, 0.33);
  box(g, "#fffad8", 2.76, 3.48, -2.57, 2.4, 0.11, 0.27);
  box(g, blue, -3.25, 3.12, -3.29, 2.77, 1.04, 0.26);
  sign(parent, "TUM AIS", -3.25, 3.12, -3.15, 2.67, 0.93, blue, porcelain);
  consoleBench(g);
  // Instrument rack with status lamps and a tower beacon.
  box(g, ink, -0.64, 1.23, -2.52, 1.19, 2.46, 1.09);
  for (let i = 0; i < 7; i++) {
    const y = 0.28 + 0.306 * i;
    box(g, "#354967", -0.64, y, -1.94, 1.02, 0.25, 0.1);
    box(g, ink, -0.78, y, -1.86, 0.61, 0.09, 0.08);
    box(g, i === 4 ? coral : mint, -0.28, y, -1.86, 0.1, 0.1, 0.08);
  }
  box(g, steel, -0.64, 2.61, -2.43, 0.1, 0.3, 0.12);
  [mint, honey, coral].forEach((color, i) => box(g, color, -0.64, 2.79 + i * 0.18, -2.43, 0.18, 0.15, 0.19));

  // Robot work cell and a real target just below the end effector.
  box(g, "#abc6cc", 2.53, 0.032, -1.23, 4.67, 0.064, 3.51);
  box(g, ink, 1.18, 0.46, -1.24, 1.05, 0.83, 1.14);
  box(g, steel, 1.18, 0.9, -1.24, 1.22, 0.13, 1.27);
  box(g, blue, 1.18, 1.04, -1.24, 0.7, 0.15, 0.62);
  box(g, mint, 1.18, 1.2, -1.24, 0.44, 0.22, 0.44);
  for (let i = 0; i < 24; i++)
    box(g, i % 2 ? rubber : "#ffc52a", 0.23 + i * 0.2, 0.064, 0.55, 0.202, 0.05, 0.27);
  for (const z of [-2.65, -1.32, 0.33]) {
    box(g, honey, 4.6, 0.78, z, 0.12, 1.56, 0.12);
    box(g, rubber, 4.6, 0.2, z, 0.27, 0.4, 0.27);
  }
  for (const y of [0.68, 1.48]) box(g, honey, 4.6, y, -1.16, 0.12, 0.11, 3.1);
  // Flight case on the opposite lip of the walkway.
  box(g, cobalt, -3.94, 0.31, 3.14, 1.46, 0.62, 0.83);
  box(g, steel, -3.94, 0.53, 3.14, 1.49, 0.06, 0.87);
  for (const x of [-4.43, -3.45]) box(g, ivory, x, 0.51, 3.59, 0.12, 0.2, 0.055);
  box(g, rubber, -3.94, 0.68, 3.14, 0.56, 0.13, 0.14);
  // Test leads run through a covered conduit between the computer and the rack.
  box(g, steel, -1.41, 0.07, -2.44, 1.08, 0.14, 0.25);
  box(g, steel, -1.92, 0.07, -2.05, 0.25, 0.14, 0.78);
  for (let i = 0; i < 8; i++) box(g, ink, -1.95 + i * 0.115, 0.142, -2.44, 0.04, 0.016, 0.2);
  batch(g);
  const scan = robot(parent);
  const rollChair = deskChair(parent, labSeat);
  const cursor = box(parent, porcelain, 0, 1.93, -1.49, 0.018, 0.84, 0.014);
  function update(time, seated = 0) {
    scan(time);
    rollChair(seated);
    cursor.position.x = labSeat.x - 0.44 + 0.82 * Math.sin(time * 1.55);
  }
  update(0);
  return { update };
}

function munichClock(parent) {
  const clock = group(parent, -3.3, 2.63, -3.17);
  const dial = group(clock);
  // A toothed brass surround, with a second hand running on Munich time.
  for (let i = 0; i < 12; i++) {
    const angle = (2 * Math.PI * i) / 12;
    const tooth = group(dial);
    tooth.rotation.z = angle;
    box(tooth, honey, 0, 1.14, 0, 0.26, 0.28, 0.32);
    box(tooth, ink, 0, 0.79, 0.258, i % 3 ? 0.045 : 0.095, 0.14, 0.035);
  }
  for (const [radius, color, depth] of [
    [8.5, honey, 0.34],
    [7.6, ink, 0.42],
    [7.1, ivory, 0.48],
  ]) {
    for (let i = -Math.floor(radius); i <= radius; i++) {
      const w = Math.round(Math.sqrt(radius * radius - i * i));
      box(dial, color, 0, 0.132 * i, 0, 0.264 * w, 0.132, depth);
    }
  }
  box(dial, honey, 0, 0, 0.405, 0.18, 0.18, 0.09);
  batch(dial);
  const hands = [
    [0.49, 0.12, ink],
    [0.7, 0.083, blue],
    [0.84, 0.045, coral],
  ].map(([length, width, color], i) => {
    const hand = group(clock, 0, 0, 0.292 + i * 0.04);
    box(hand, color, 0, (length - 0.15) / 2, 0, width, length + 0.15, 0.035);
    return hand;
  });
  const locale = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    timeStyle: "medium",
    hourCycle: "h23",
  });
  let last;
  return () => {
    const now = Math.floor(Date.now() / 1000);
    if (last === now) return;
    last = now;
    const [h, m, s] = locale
      .format(now * 1000)
      .split(":")
      .map(Number);
    const seconds = h * 3600 + m * 60 + s;
    hands[0].rotation.z = (-seconds * Math.PI) / 21600;
    hands[1].rotation.z = (-seconds * Math.PI) / 1800;
    hands[2].rotation.z = (-s * Math.PI) / 30;
  };
}

function workstation(g) {
  const d = group(g, 2.6, 0, -1.32);
  for (const x of [-1.57, 1.57]) {
    box(d, ink, x, 0.51, 0, 0.12, 1.02, 0.44);
    box(d, ink, x, 0.07, 0, 0.19, 0.14, 1.51);
  }
  box(d, oak, 0, 0.99, 0, 3.9, 0.18, 1.67);
  box(d, "#f1be76", 0, 1.09, 0, 3.94, 0.08, 1.69);
  box(d, steel, 0, 1.175, -0.48, 0.82, 0.09, 0.43);
  box(d, steel, 0, 1.47, -0.48, 0.14, 0.6, 0.18);
  for (const x of [-0.78, 0.78]) {
    const screen = group(d, x, 1.97, -0.43);
    screen.rotation.y = -x * 0.16;
    box(screen, rubber, 0, 0, 0, 1.57, 1.03, 0.14);
    box(screen, "#152140", 0, 0, 0.077, 1.46, 0.92, 0.025);
    if (x < 0) {
      for (let i = 0; i < 8; i++) {
        const w = 0.47 + ((i * 37) % 55) / 100;
        box(
          screen,
          [sky, mint, honey, porcelain, coral][i % 5],
          -0.62 + w / 2 + (i % 3) * 0.09,
          0.35 - 0.1 * i,
          0.1,
          w,
          0.05,
          0.02,
        );
      }
    } else {
      box(screen, porcelain, -0.045, 0, 0.107, 1.2, 0.035, 0.02);
      box(screen, porcelain, 0.25, 0, 0.107, 0.035, 0.56, 0.02);
      for (const row of [-1, 1]) {
        box(screen, porcelain, 0.41, row * 0.28, 0.107, 0.32, 0.035, 0.02);
        box(screen, row === 1 ? mint : coral, 0.53, row * 0.28, 0.12, 0.23, 0.17, 0.03);
      }
      box(screen, blue, -0.53, 0, 0.127, 0.23, 0.24, 0.04);
      box(screen, honey, -0.1, 0, 0.127, 0.35, 0.29, 0.04);
    }
  }
  keys(d, 0, 1.13, 0.39);
  box(d, porcelain, 1.48, 1.3, 0.24, 0.27, 0.33, 0.29);
  box(d, oak, 1.48, 1.47, 0.24, 0.22, 0.015, 0.24);
  box(d, porcelain, 1.66, 1.3, 0.24, 0.13, 0.19, 0.09);
  pot(d, -1.56, 1.13, 0.24, 0.58);
  // A swivel chair is pulled out to leave the terminal visible.
  const chair = group(d, 1.07, 0, 1.39);
  chair.rotation.y = -0.54;
  box(chair, ink, 0, 0.38, 0, 0.14, 0.76, 0.14);
  for (let i = 0; i < 5; i++) {
    const spoke = group(chair);
    spoke.rotation.y = (2 * Math.PI * i) / 5;
    box(spoke, ink, 0, 0.16, 0.21, 0.086, 0.08, 0.51);
    box(spoke, rubber, 0, 0.08, 0.46, 0.17, 0.16, 0.12);
  }
  box(chair, blue, 0, 0.69, 0, 0.89, 0.19, 0.83);
  box(chair, ink, 0, 0.95, 0.37, 0.22, 0.57, 0.15);
  box(chair, cobalt, 0, 1.31, 0.38, 0.82, 0.61, 0.2);
  box(chair, blue, 0, 1.65, 0.38, 0.68, 0.12, 0.2);
  for (const x of [-0.31, 0.31]) box(chair, blue, x, 1.36, 0.49, 0.05, 0.45, 0.05);
}

function television(parent) {
  const stand = group(parent, -3.76, 0, -0.08);
  stand.rotation.y = 2.42;
  for (const x of [-0.77, 0.77]) {
    for (const z of [-0.2, 0.2]) box(stand, oak, x, 0.12, z, 0.11, 0.24, 0.11);
    box(stand, timber, x, 0.4, 0, 0.36, 0.4, 0.56);
    box(stand, honey, x, 0.455, 0.29, 0.13, 0.044, 0.042);
  }
  box(stand, oak, 0, 0.225, 0, 1.91, 0.085, 0.58);
  box(stand, "#643951", 0, 0.425, -0.23, 1.19, 0.36, 0.05);
  box(stand, "#ffd08b", 0, 0.63, 0, 1.99, 0.115, 0.68);
  for (let i = 0; i < 6; i++)
    box(stand, [sky, ink, coral][i % 3], 0.07 + 0.09 * i, 0.425, 0.07, 0.078, 0.31, 0.35);
  box(stand, ink, -0.29, 0.36, 0.06, 0.49, 0.17, 0.41);
  box(stand, mint, -0.42, 0.36, 0.274, 0.105, 0.04, 0.025);
  box(stand, rubber, -0.37, 0.715, 0, 1.14, 0.054, 0.35);
  batch(stand);

  const tv = group(stand, 0, 1.43, 0);
  box(tv, ink, 0, -0.618, 0, 0.18, 0.18, 0.14);
  box(tv, rubber, 0, 0, 0, 2.03, 1.2, 0.2);
  box(tv, ink, 0, 0.024, 0.1, 1.93, 1.104, 0.048);
  box(tv, mint, 0.87, -0.562, 0.11, 0.073, 0.023, 0.026);
  box(tv, steel, 0, -0.562, 0.11, 0.21, 0.023, 0.026);
  batch(tv);

  // Two independent pixel layers let the gondola ride above the sunset.
  const sunset = group(tv, 0, 0.024, 0.13);
  mosaic(
    sunset,
    0,
    0,
    0,
    0.058,
    0.012,
    [
      "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvvvvvsssvvvvvvvvvv",
      "pppppwwwwpppppppppsssssppppppppp",
      "pppwwwwwwwwppppppssssssspppppppp",
      "ooooooooooooooooosssssssoooooooo",
      "oooooooooooooooooosssssooooooooo",
      "gggggggggggggggggggsssgggggwwggg",
      "ggggggggggwgggggggggggggggwwwwgg",
      "gggggggggwwwggggwggggggggwwwwmwg",
      "wgggggggwwwmwggwwwggggggwmwmmmmw",
      "mwgggggwmwmmmwwmmwwggggwmmmmmmmm",
      "mmwgggwmmmmmmmmmmmmwggwmmmmmmmbb",
      "mmmmgwmmmmmmmmmmmmmmbbmmmmmmbbbb",
      "bmmmbbmmmmmmmbbmmmbbbbbbbmbbbbnn",
      "bbbmbbbbbmmmbbbbbbbbbbbbbbbbnnnn",
      "nbbbbbbbbbbbbbbbbbbbbbbbnnnnnnnn",
      "nnnnbbbbbbbbbnnnnnnnnnnnnnnnnnnn",
      "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    ],
    {
      v: "#9964cb",
      p: "#f5899e",
      o: "#ff9761",
      g: "#ffd27a",
      s: "#fff8b6",
      w: ivory,
      m: "#917bbe",
      b: "#494f95",
      n: ink,
    },
  );
  box(sunset, ink, 0, 0.298, 0.012, 1.89, 0.02, 0.008).rotation.z = 0.17;
  const cabin = group(tv, 0, 0, 0.161);
  box(cabin, rubber, 0, -0.056, 0, 0.025, 0.112, 0.012);
  mosaic(
    cabin,
    0,
    -0.208,
    0,
    0.038,
    0.016,
    ["..kkk..", "rrrrrrr", "rwwkwwr", "rbbkbbr", "rrrrrrr", ".rrrrr.", "..kkk.."],
    { k: ink, r: "#ec3837", w: ivory, b: sky },
  );
  const light = new MeshBasicMaterial();
  for (const layer of [sunset, cabin]) {
    batch(layer);
    const panel = layer.children[0];
    panel.material = light;
    panel.castShadow = false;
  }
  return (time, seated) => {
    // Slide and swivel the display from the aisle towards the couch.
    tv.position.x = -0.74 * seated;
    tv.rotation.y = -0.98 * (1 - seated);
    const x = 0.778 * Math.sin(time * 0.45);
    cabin.position.set(x, 0.322 + x * Math.tan(0.17), 0.161);
    cabin.rotation.z = 0.037 * Math.sin(time * 2.3);
  };
}

export function office(parent) {
  // Cut away the reverse side of the room as the camera passes the desk.
  const reverse = group(parent);
  const g = group(reverse);
  const lounge = group(parent);
  box(g, cobalt, 0, 2.08, -3.66, 10, 4.16, 0.26);
  box(lounge, ivory, -4.87, 2, -1.5, 0.26, 4, 4.12);
  box(lounge, timber, -4.84, 4.06, -1.5, 0.32, 0.16, 4.14);
  box(g, timber, 0, 4.2, -3.63, 10, 0.12, 0.34);

  // The return wall comes into view behind the screen in the reverse shot.
  const alcove = group(parent);
  box(alcove, ivory, -4.87, 2, 2.06, 0.26, 4, 3);
  box(alcove, timber, -4.84, 4.06, 2.07, 0.32, 0.16, 3);
  box(alcove, oak, -4.51, 2.01, 1.12, 0.49, 0.1, 2.35);
  for (const z of [0.23, 2]) box(alcove, timber, -4.62, 1.855, z, 0.25, 0.21, 0.12);
  for (let i = 0; i < 6; i++) {
    const h = 0.39 + 0.06 * ((i * 3) % 4);
    box(
      alcove,
      [blue, honey, coral, cobalt, mint, ink][i],
      -4.5,
      2.06 + h / 2,
      0.13 + i * 0.136,
      0.28,
      h,
      0.13,
    );
    box(alcove, ivory, -4.35, 2.15, 0.13 + i * 0.136, 0.02, 0.035, 0.094);
  }
  pot(alcove, -4.51, 2.06, 1.69, 0.67);
  batch(alcove);

  // A framed print of a mountain trail over the reading corner.
  const print = group(lounge, -4.68, 2.77, -1.65);
  print.rotation.y = Math.PI / 2;
  box(print, oak, 0, 0, 0, 2.04, 1.57, 0.13);
  box(print, porcelain, 0, 0, 0.08, 1.92, 1.46, 0.06);
  mosaic(
    print,
    0,
    0,
    0.13,
    0.108,
    0.05,
    [
      "ssssssssssssssss",
      "sssssssssssoosss",
      "ssssswsssssoosss",
      "sssswwwsswssssss",
      "ssswbbwwwwwsssss",
      "ssbbbbbwbbrwssss",
      "sbbrrbbbbbrrwsss",
      "bbrrrrbbbrrrrwss",
      "rrrgrrrgrrrrrrrr",
      "gggggggggrgggggr",
      "pppppggggggppppp",
    ],
    { s: sky, w: porcelain, b: blue, r: cobalt, g: "#39815c", p: "#1c5340", o: honey },
  );

  // A miniature skyline behind the office window.
  box(g, sky, 2.28, 2.24, -3.49, 4.92, 3.21, 0.1);
  box(g, "#ffe399", 3.83, 3.18, -3.38, 0.56, 0.58, 0.08);
  for (let i = 0; i < 14; i++) {
    const h = 1.04 + 0.14 * ((i * 3) % 7),
      x = 0.02 + i * 0.35;
    box(g, i % 2 ? "#5387b3" : "#6b9dc2", x, h / 2 + 0.63, -3.31, 0.35, h, 0.09);
    for (let j = 0; j < 3; j++) box(g, ivory, x - 0.06, h + 0.47 - 0.21 * j, -3.26, 0.08, 0.09, 0.035);
  }
  for (const x of [-0.15, 1.48, 3.11, 4.7]) box(g, ink, x, 2.24, -3.14, 0.093, 3.29, 0.18);
  for (const y of [0.65, 2.95, 3.84]) box(g, ink, 2.28, y, -3.13, 4.99, 0.1, 0.2);
  for (const y of [2.91, 3.16, 3.41, 3.66]) box(g, ivory, 2.28, y, -2.97, 4.96, 0.082, 0.19);

  // The workshop's nameplate hangs above a narrow bookcase.
  box(g, ink, -0.46, 3.13, -2.89, 3.01, 0.87, 0.21);
  sign(reverse, "Uhrwerk.AI", -0.46, 3.13, -2.77, 2.95, 0.73, ink, ivory);
  for (const x of [-1.86, 0.39]) box(g, honey, x, 3.81, -2.96, 0.04, 0.69, 0.04);
  box(g, oak, -1.05, 0.93, -2.94, 1.72, 1.86, 0.59);
  for (let j = 0; j < 3; j++) {
    const y = j * 0.6 + 0.09;
    box(g, timber, -1.05, y, -2.61, 1.72, 0.09, 0.81);
    for (let i = 0; i < 9; i++) {
      const h = 0.32 + 0.045 * ((j + i * 3) % 5);
      box(
        g,
        [blue, honey, ivory, mint, coral, cobalt][(i + j) % 6],
        -1.75 + i * 0.17,
        y + h / 2 + 0.04,
        -2.43,
        0.14,
        h,
        0.36,
      );
    }
  }
  box(g, timber, -1.05, 1.89, -2.65, 1.72, 0.1, 0.8);
  pot(g, -1.37, 1.94, -2.66, 0.39);

  const couch = group(lounge, -3.24, 0, -1.93);
  box(couch, "#b94c32", 0, 0.44, 0, 2.98, 0.62, 1.41);
  for (const x of [-1.36, 1.36]) {
    box(couch, "#f88448", x, 0.6, 0, 0.32, 0.8, 1.41);
    for (const z of [-0.53, 0.53]) box(couch, ink, x, 0.11, z, 0.13, 0.22, 0.13);
  }
  for (const x of [-0.6, 0.6]) {
    box(couch, "#ff995a", x, 0.78, 0, 1.17, 0.21, 1.28);
    box(couch, "#e65f35", x, 1.08, -0.5, 1.17, 0.85, 0.29);
    box(couch, x < 0 ? honey : ivory, x * 1.58, 1.14, -0.2, 0.49, 0.49, 0.21).rotation.z = x * 0.44;
  }

  box(lounge, "#568b96", -2.96, 0.019, -0.4, 3.37, 0.038, 2.24);
  for (const z of [0.48, 0.57]) box(lounge, ivory, -2.96, 0.04, z, 3.36, 0.008, 0.038);
  batch(lounge);
  const watch = television(parent);
  pot(g, -0.49, 0, -0.62, 1.04);
  workstation(g);
  // Small planter by the walkway.
  box(g, oak, 3.7, 0.23, 3.17, 1.95, 0.46, 0.75);
  for (let i = 0; i < 3; i++) pot(g, 3.07 + 0.62 * i, 0.15, 3.17, [0.38, 0.33, 0.42][i]);
  batch(g);
  const tick = munichClock(reverse);
  function update(time, seated = 0) {
    reverse.visible = seated < 0.51;
    alcove.visible = !reverse.visible;
    if (reverse.visible) tick();
    watch(time, seated);
  }
  update(0);
  return { update };
}

function trophy(g) {
  const cup = group(g, 3.25, 0, -0.5);
  box(cup, "#6c42bf", 0, 0.85, 0, 1.21, 1.05, 1.04);
  box(cup, "#bb8bf4", 0, 1.4, 0, 1.33, 0.1, 1.15);
  box(cup, ink, 0, 1.52, 0, 0.74, 0.15, 0.72);
  box(cup, honey, 0, 1.53, 0.36, 0.51, 0.08, 0.03);
  box(cup, "#e69020", 0, 1.73, 0, 0.21, 0.31, 0.23);
  box(cup, honey, 0, 1.9, 0, 0.46, 0.14, 0.43);
  box(cup, honey, 0, 2.19, 0, 0.75, 0.53, 0.58);
  box(cup, "#ffda50", 0, 2.51, 0, 0.92, 0.16, 0.69);
  box(cup, "#af5422", 0, 2.6, 0, 0.71, 0.04, 0.52);
  box(cup, "#fff69d", -0.18, 2.25, 0.31, 0.11, 0.33, 0.04);
  for (const side of [-1, 1]) {
    box(cup, honey, side * 0.53, 2.35, 0, 0.35, 0.107, 0.16);
    box(cup, honey, side * 0.69, 2.19, 0, 0.11, 0.39, 0.16);
    box(cup, honey, side * 0.53, 2.03, 0, 0.35, 0.107, 0.16);
  }
  sign(cup, "3RD", 0, 0.92, 0.538, 0.95, 0.53, "#6c42bf", ivory);
}

function speaker(g, x) {
  const cabinet = group(g, x, 0.36, -1.6);
  box(cabinet, ink, 0, 1.06, 0, 0.97, 2.12, 0.89);
  box(cabinet, "#121626", 0, 1.06, 0.46, 0.86, 2, 0.07);
  for (const y of [0.57, 1.52]) {
    for (let i = -3; i <= 3; i++) {
      const w = Math.round(Math.sqrt(12.25 - i * i));
      box(cabinet, "#455273", 0, y + 0.1 * i, 0.535, w * 0.2, 0.1, 0.085);
    }
    box(cabinet, rubber, 0, y, 0.58, 0.48, 0.47, 0.11);
    box(cabinet, "#866cf0", 0, y, 0.655, 0.21, 0.21, 0.06);
  }
  for (const y of [0.23, 1.86]) box(cabinet, steel, 0.49, y, 0, 0.04, 0.12, 0.45);
}

function stageTruss(g) {
  const metal = "#556384";
  for (const side of [-1, 1]) {
    for (const offset of [-0.16, 0.16]) box(g, metal, 4.52 * side + offset, 2.26, -2.72, 0.095, 3.86, 0.16);
    for (let i = 0; i < 8; i++)
      box(g, steel, 4.52 * side, 0.6 + 0.46 * i, -2.72, 0.068, 0.56, 0.075).rotation.z = i % 2 ? 0.63 : -0.63;
  }
  for (const y of [3.99, 4.32]) box(g, metal, 0, y, -2.71, 9.44, 0.1, 0.16);
  for (let i = 0; i < 20; i++)
    box(g, steel, -4.46 + 0.47 * i, 4.16, -2.71, 0.076, 0.57, 0.08).rotation.z = i % 2 ? 0.97 : -0.97;
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 1.5;
    const light = group(g, x, 4.01, -2.5);
    light.rotation.y = -x * 0.09;
    light.rotation.x = 0.99;
    box(light, ink, 0, 0, 0, 0.41, 0.4, 0.46);
    box(light, [mint, "#ff87ac", "#ffd26d"][i % 3], 0, 0, 0.26, 0.32, 0.32, 0.07);
  }
}

export function club(parent) {
  const g = group(parent);
  const led = "#7649e3";
  box(g, ink, 0, 0.18, -1.62, 9.74, 0.36, 4.16);
  box(g, led, 0, 0.27, 0.47, 9.74, 0.07, 0.06);
  box(g, "#3d4965", 0.12, 0.09, 0.61, 2.72, 0.18, 0.34);
  box(g, "#1c1647", 0, 2.19, -3.49, 9.54, 3.66, 0.39);
  box(g, "#392f89", 0, 2.23, -3.23, 8.91, 3.39, 0.16);
  box(g, ink, 0, 2.24, -3.115, 8.65, 3.12, 0.12);
  sign(g, "TUM BLOCKCHAIN CLUB", 0.53, 2.89, -3.035, 6.56, 0.69, ink, porcelain);
  sign(g, "CONFERENCE  +  HACKATHON", 0.49, 2.2, -3.035, 6.25, 0.44, ink, mint);
  mosaic(
    g,
    -3.51,
    2.51,
    -2.99,
    0.097,
    0.08,
    [
      ".......wwww...",
      "......w....ww.",
      ".....wwwww..w.",
      "....w.w...ww.w",
      "....w..w..w..w",
      "....w..w...ww.",
      "...w.www..w...",
      "..ww..w.ww....",
      ".w..w..w.w....",
      "w...wwww.w....",
      "w..w....ww....",
      ".w.w....w.....",
      ".www...w......",
      "....www.......",
    ],
    { w: porcelain },
  );
  stageTruss(g);
  speaker(g, -4.19);
  speaker(g, 4.19);
  trophy(g);

  // Gooseneck microphone, lectern, and a small stack of event passes.
  const lectern = group(g, -3.1, 0, -0.31);
  box(lectern, ink, 0, 0.47, 0, 1.14, 0.22, 0.82);
  box(lectern, cobalt, 0, 1.11, 0, 0.89, 1.14, 0.61);
  box(lectern, mint, -0.39, 1.11, 0.307, 0.06, 1.1, 0.04);
  box(lectern, blue, 0, 1.69, 0, 1.29, 0.15, 0.83);
  box(lectern, ink, 0.23, 1.92, 0, 0.055, 0.39, 0.06);
  box(lectern, ink, 0.16, 2.12, 0, 0.225, 0.055, 0.06).rotation.z = -0.49;
  box(lectern, rubber, 0.01, 2.2, 0, 0.23, 0.12, 0.14).rotation.z = -0.49;
  box(lectern, steel, -0.1, 2.25, 0, 0.16, 0.18, 0.18);
  box(lectern, ivory, -0.28, 1.78, -0.05, 0.42, 0.04, 0.53).rotation.y = -0.12;
  sign(lectern, "TBC", 0, 1.22, 0.328, 0.69, 0.34, cobalt, ivory);
  for (let i = 0; i < 5; i++) {
    box(g, ink, i * 1.03 - 2.06, 0.52, -2.21, 0.42, 0.32, 0.33);
    box(g, i % 2 ? mint : led, i * 1.03 - 2.06, 0.69, -2.21, 0.33, 0.06, 0.25);
  }
  for (const x of [-3.61, 3.61]) {
    box(g, rubber, x, 0.31, 3.17, 1.55, 0.62, 0.83);
    for (const dx of [-0.56, 0.56]) box(g, steel, x + dx, 0.33, 3.17, 0.082, 0.66, 0.87);
    for (let i = 0; i < 3; i++) {
      box(g, [mint, led, honey][i], x + (i - 1) * 0.4, 0.733, 3.17, 0.33, 0.2, 0.44);
      box(g, ivory, x + (i - 1) * 0.4, 0.84, 3.17, 0.24, 0.025, 0.17);
    }
  }
  batch(g);

  // LED columns run across the bottom of the display in two travelling waves.
  const lights = new InstancedMesh(new BoxGeometry(0.215, 1, 0.067), new MeshBasicMaterial(), 25);
  lights.position.set(0, 0.82, -3);
  parent.add(lights);
  const colors = [mint, sky, led, "#ff69a2", honey].map((c) => new Color(c));
  const matrix = new Matrix4();
  for (let i = 0; i < lights.count; i++) lights.setColorAt(i, colors[Math.floor(i / 5)]);
  const update = (t) => {
    for (let i = 0; i < lights.count; i++) {
      const h = 0.43 + 0.19 * Math.sin(i * 0.65 + t * 1.6) + 0.13 * Math.sin(i * 1.31 - t * 2.7);
      lights.setMatrixAt(i, matrix.makeScale(1, h, 1).setPosition((i - 12) * 0.29, h / 2, 0));
    }
    lights.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { update };
}
