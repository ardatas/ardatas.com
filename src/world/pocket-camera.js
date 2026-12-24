import { MeshBasicMaterial } from "three";
import { batch, box, group } from "./kit.js";

const black = "#101523";
const graphite = "#282e3c";
const steel = "#475568";
const silver = "#8898a8";
const red = "#ff402f";
const white = "#fff8d8";

// Stepped profiles keep the edges legible against a dark camera body.
function bevel(g, color, x, y, z, w, h, depth, cut) {
  box(g, color, x, y, z, w, h - 2 * cut, depth);
  for (const side of [-1, 1]) {
    box(g, color, x, y + (side * (h - cut)) / 2, z, w - 2 * cut, cut, depth);
  }
}

function tripod(g) {
  for (let i = 0; i < 3; i++) {
    const leg = group(g);
    leg.rotation.y = (i * 2 * Math.PI) / 3;
    box(leg, graphite, 0, 0.23, 0.38, 0.15, 0.125, 0.72).rotation.x = 0.49;
    box(leg, steel, 0, 0.287, 0.414, 0.084, 0.018, 0.62).rotation.x = 0.49;
    box(leg, black, 0, 0.056, 0.69, 0.16, 0.112, 0.16);
  }
  box(g, black, 0, 0.397, 0, 0.36, 0.145, 0.35);
  box(g, silver, 0, 0.469, 0, 0.32, 0.03, 0.31);
}

function transmitter(g) {
  const mic = group(g, 0.54, 0, 0.26);
  mic.rotation.y = -0.3;
  bevel(mic, graphite, 0, 0.143, 0, 0.31, 0.286, 0.144, 0.035);
  box(mic, black, 0, 0.12, -0.102, 0.202, 0.24, 0.07);
  box(mic, "#4bf0b1", 0.08, 0.208, 0.075, 0.065, 0.027, 0.015);
  box(mic, red, 0.16, 0.11, 0, 0.027, 0.075, 0.072);
  // Shaggy windscreen on the clip-on microphone.
  box(mic, steel, 0, 0.338, 0, 0.31, 0.15, 0.217);
  for (let i = 0; i < 9; i++) {
    const angle = 2.4 * i;
    box(
      mic,
      [graphite, steel, "#697785"][i % 3],
      0.13 * Math.sin(angle),
      0.37,
      0.092 * Math.cos(angle),
      0.094,
      0.165 + 0.037 * (i % 3),
      0.092,
    ).rotation.z = -0.31 * Math.sin(angle);
  }
}

function viewfinder(g) {
  const screen = group(g, 0, 1.295, 0.181);
  screen.rotation.x = -0.12;
  bevel(screen, black, 0, 0, 0, 0.908, 0.537, 0.136, 0.042);
  const display = group(screen, 0, 0, 0.073);
  box(display, "#5792dd", 0, 0, 0, 0.804, 0.43, 0.012);
  box(display, "#ffae85", 0, -0.004, 0.009, 0.804, 0.185, 0.01);
  box(display, white, 0.173, 0.073, 0.021, 0.103, 0.103, 0.019);
  const ridge = [3, 5, 6, 8, 10, 7, 5, 4, 3, 4, 6, 5, 7, 6, 5, 4];
  for (const [i, h] of ridge.entries()) {
    const x = (i - 7.5) * 0.05;
    box(display, "#315190", x, -0.214 + 0.015 * h, 0.034, 0.05, 0.03 * h, 0.01);
    if (h >= 7) box(display, white, x, -0.238 + 0.03 * h, 0.043, 0.05, 0.048, 0.01);
  }
  box(display, "#52dedd", 0, -0.178, 0.05, 0.8, 0.072, 0.01);
  box(display, red, -0.328, 0.15, 0.032, 0.072, 0.072, 0.02);
  box(display, white, 0.304, 0.151, 0.032, 0.105, 0.039, 0.02);
  batch(display);
  const pixels = display.children[0];
  pixels.material = new MeshBasicMaterial();
  pixels.castShadow = false;
}

function grip(g) {
  bevel(g, graphite, 0, 1.042, 0, 0.452, 1.12, 0.367, 0.044);
  box(g, black, 0, 0.664, 0, 0.462, 0.026, 0.378);
  for (let i = 0; i < 3; i++) {
    box(g, steel, 0, 0.52 + i * 0.048, 0.188, 0.316, 0.017, 0.012);
  }
  // Zoom and custom keys are exposed when the display flips to landscape.
  for (const side of [-1, 1]) {
    box(g, black, side * 0.101, 0.962, 0.197, 0.153, 0.083, 0.045);
    box(g, silver, side * 0.101, 0.962, 0.222, 0.058, 0.025, 0.01);
  }
  bevel(g, black, -0.098, 0.79, 0.223, 0.154, 0.154, 0.105, 0.033);
  box(g, steel, -0.098, 0.79, 0.277, 0.083, 0.083, 0.014);
  bevel(g, red, 0.099, 0.79, 0.196, 0.147, 0.147, 0.049, 0.031);
  bevel(g, black, 0.099, 0.79, 0.224, 0.089, 0.089, 0.014, 0.02);
  viewfinder(g);
}

export function pocketCamera(parent) {
  const base = group(parent);
  tripod(base);
  transmitter(base);
  grip(base);
  box(base, steel, 0, 1.625, 0, 0.344, 0.073, 0.32);
  batch(base);

  // Each motor turns the parts downstream of it. The arm stays clear of
  // the tilted lens and the magnetic fill light rides on the camera head.
  const pan = group(base, 0, 1.66, 0);
  box(pan, black, 0, 0.045, 0, 0.39, 0.102, 0.36);
  box(pan, graphite, 0, 0.207, -0.217, 0.21, 0.363, 0.165);
  batch(pan);
  const roll = group(pan, 0, 0.345, -0.212);
  box(roll, black, 0.145, 0, -0.05, 0.504, 0.17, 0.125);
  box(roll, graphite, 0.34, 0, 0.084, 0.114, 0.168, 0.349);
  bevel(roll, steel, 0.34, 0, 0.235, 0.135, 0.265, 0.219, 0.029);
  batch(roll);
  const head = group(roll, 0, 0, 0.235);
  bevel(head, graphite, 0, 0, 0, 0.551, 0.431, 0.36, 0.041);
  bevel(head, black, 0, 0, 0.183, 0.495, 0.4, 0.056, 0.04);
  for (const [i, [size, color]] of [
    [0.35, silver],
    [0.303, black],
    [0.226, "#204677"],
    [0.145, "#09112b"],
  ].entries()) {
    bevel(head, color, 0, 0, 0.229 + i * 0.028, size, size, 0.036, size * 0.22);
  }
  box(head, "#91e5ff", -0.055, 0.068, 0.343, 0.082, 0.053, 0.024);
  box(head, "#5e7ee8", 0.063, -0.057, 0.341, 0.042, 0.042, 0.022);
  bevel(head, black, 0, 0.284, 0.02, 0.501, 0.152, 0.219, 0.029);
  bevel(head, white, 0, 0.284, 0.136, 0.44, 0.103, 0.028, 0.018);
  batch(head);
  return (time) => {
    pan.rotation.y = 0.29 * Math.sin(time * 0.71);
    roll.rotation.z = 0.042 * Math.sin(time * 1.12);
    head.rotation.x = -0.185 + 0.058 * Math.cos(time * 0.92);
  };
}
